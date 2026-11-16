-- BookNest Stripe payments: payment statuses, payment columns on bookings, RPCs.

-- 1. Extend payment_status enum (additive, safe for existing data)
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'Unpaid';
ALTER TYPE public.payment_status ADD VALUE IF NOT EXISTS 'Failed';

-- 2. Payment columns on bookings
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS stripe_session_id TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS amount_paid NUMERIC(10,2);
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS booking_fee NUMERIC(10,2) NOT NULL DEFAULT 0;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS receipt_no TEXT;

CREATE INDEX IF NOT EXISTS idx_bookings_stripe_session ON public.bookings(stripe_session_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_receipt_no ON public.bookings(receipt_no) WHERE receipt_no IS NOT NULL;

-- 3. create_booking now starts every booking as Unpaid (customer pays through Stripe Checkout)
CREATE OR REPLACE FUNCTION public.create_booking(
    p_service_id UUID, p_slot_date DATE, p_slot_time TEXT, p_note TEXT, p_provider_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_user public.user_profiles%ROWTYPE;
    v_service public.services%ROWTYPE;
    v_provider UUID;
    v_booking public.bookings%ROWTYPE;
BEGIN
    SELECT * INTO v_user FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
    IF v_user.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
    END IF;
    IF v_user.status <> 'Active' THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'account_inactive');
    END IF;
    SELECT * INTO v_service FROM public.services WHERE id = p_service_id LIMIT 1;
    IF v_service.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'service_not_found');
    END IF;
    v_provider := COALESCE(p_provider_id, v_service.provider_id);

    BEGIN
        INSERT INTO public.bookings (service_id, provider_id, customer_id, customer_name, customer_email,
            slot_date, slot_time, duration_min, price, booking_fee, status, payment, note)
        VALUES (p_service_id, v_provider, v_user.id, v_user.full_name, v_user.email,
            p_slot_date, p_slot_time, v_service.duration_min, v_service.price, 4,
            'Pending'::public.booking_status, 'Unpaid'::public.payment_status, COALESCE(p_note, ''))
        RETURNING * INTO v_booking;
    EXCEPTION WHEN unique_violation THEN
        PERFORM public.write_audit('System', 'system', 'Blocked double-booking attempt',
            v_provider::TEXT || ' · ' || p_slot_date::TEXT || ' · ' || p_slot_time, 'Booking', 'warning');
        RETURN jsonb_build_object('ok', false, 'reason', 'slot_taken');
    END;

    PERFORM public.write_audit(v_user.full_name, 'customer', 'Created booking request', v_booking.code, 'Booking', 'info');
    RETURN jsonb_build_object('ok', true, 'id', v_booking.id, 'code', v_booking.code);
END;
$func$;

-- 4. Called only by edge functions (service role) after verifying the Stripe session
CREATE OR REPLACE FUNCTION public.mark_booking_paid(
    p_booking_id UUID,
    p_session_id TEXT,
    p_payment_intent_id TEXT,
    p_customer_id TEXT,
    p_amount NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_b public.bookings%ROWTYPE;
    v_receipt TEXT;
BEGIN
    SELECT * INTO v_b FROM public.bookings WHERE id = p_booking_id LIMIT 1;
    IF v_b.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
    END IF;
    IF v_b.payment = 'Paid' THEN
        RETURN jsonb_build_object('ok', true, 'already', true, 'receipt_no', v_b.receipt_no);
    END IF;
    v_receipt := 'RCT-' || upper(substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 10));
    UPDATE public.bookings
    SET payment = 'Paid'::public.payment_status,
        stripe_session_id = p_session_id,
        stripe_payment_intent_id = p_payment_intent_id,
        stripe_customer_id = p_customer_id,
        amount_paid = p_amount,
        paid_at = CURRENT_TIMESTAMP,
        receipt_no = v_receipt
    WHERE id = p_booking_id;
    PERFORM public.write_audit(v_b.customer_name, 'customer', 'Payment received', v_b.code, 'Booking', 'info');
    RETURN jsonb_build_object('ok', true, 'receipt_no', v_receipt);
END;
$func$;

CREATE OR REPLACE FUNCTION public.mark_booking_payment_failed(p_booking_id UUID, p_session_id TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
BEGIN
    UPDATE public.bookings
    SET payment = 'Failed'::public.payment_status, stripe_session_id = p_session_id
    WHERE id = p_booking_id AND payment <> 'Paid';
    RETURN jsonb_build_object('ok', true);
END;
$func$;

REVOKE ALL ON FUNCTION public.mark_booking_paid(UUID, TEXT, TEXT, TEXT, NUMERIC) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_booking_payment_failed(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_booking_paid(UUID, TEXT, TEXT, TEXT, NUMERIC) TO service_role;
GRANT EXECUTE ON FUNCTION public.mark_booking_payment_failed(UUID, TEXT) TO service_role;
