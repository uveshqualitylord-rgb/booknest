-- BookNest core schema: auth profiles, providers, categories, services, availability,
-- bookings, reviews, reported content, audit log. Includes RLS, RPCs and seed data.

-- 1. TYPES
DROP TYPE IF EXISTS public.app_role CASCADE;
CREATE TYPE public.app_role AS ENUM ('customer', 'provider', 'admin');

DROP TYPE IF EXISTS public.account_status CASCADE;
CREATE TYPE public.account_status AS ENUM ('Active', 'Suspended', 'Pending Approval');

DROP TYPE IF EXISTS public.booking_status CASCADE;
CREATE TYPE public.booking_status AS ENUM ('Pending', 'Confirmed', 'In Progress', 'Completed', 'Rejected', 'Cancelled', 'No-show');

DROP TYPE IF EXISTS public.payment_status CASCADE;
CREATE TYPE public.payment_status AS ENUM ('Paid', 'Pay at venue', 'Refunded');

DROP TYPE IF EXISTS public.moderation_state CASCADE;
CREATE TYPE public.moderation_state AS ENUM ('Live', 'Hidden', 'Flagged');

DROP TYPE IF EXISTS public.report_status CASCADE;
CREATE TYPE public.report_status AS ENUM ('Open', 'Resolved', 'Dismissed');

-- 2. TABLES
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL DEFAULT '',
    role public.app_role NOT NULL DEFAULT 'customer'::public.app_role,
    status public.account_status NOT NULL DEFAULT 'Active'::public.account_status,
    phone TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    zip TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT '',
    avatar_alt TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    user_id UUID UNIQUE REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    headline TEXT NOT NULL DEFAULT '',
    business TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '',
    image_alt TEXT NOT NULL DEFAULT '',
    rating NUMERIC(3,2) NOT NULL DEFAULT 0,
    review_count INT NOT NULL DEFAULT 0,
    years_experience INT NOT NULL DEFAULT 0,
    bookings_done INT NOT NULL DEFAULT 0,
    reply_minutes INT NOT NULL DEFAULT 30,
    bio TEXT NOT NULL DEFAULT '',
    categories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    work_days INT[] NOT NULL DEFAULT ARRAY[1,2,3,4,5]::INT[],
    buffer_minutes INT NOT NULL DEFAULT 15,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.provider_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    enabled BOOLEAN NOT NULL DEFAULT true,
    start_time TEXT NOT NULL DEFAULT '09:00',
    end_time TEXT NOT NULL DEFAULT '17:00',
    UNIQUE (provider_id, day_of_week)
);

CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    provider_id UUID NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price NUMERIC(10,2) NOT NULL DEFAULT 0,
    duration_min INT NOT NULL DEFAULT 60,
    image_url TEXT NOT NULL DEFAULT '',
    image_alt TEXT NOT NULL DEFAULT '',
    rating NUMERIC(3,2) NOT NULL DEFAULT 0,
    review_count INT NOT NULL DEFAULT 0,
    next_available TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    featured BOOLEAN NOT NULL DEFAULT false,
    tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    is_active BOOLEAN NOT NULL DEFAULT true,
    moderation public.moderation_state NOT NULL DEFAULT 'Live'::public.moderation_state,
    flag_reason TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE SEQUENCE IF NOT EXISTS public.booking_code_seq START 4900;

CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE DEFAULT ('bk-' || nextval('public.booking_code_seq')::TEXT),
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    provider_id UUID NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL DEFAULT '',
    customer_email TEXT NOT NULL DEFAULT '',
    slot_date DATE NOT NULL,
    slot_time TEXT NOT NULL,
    duration_min INT NOT NULL DEFAULT 60,
    price NUMERIC(10,2) NOT NULL DEFAULT 0,
    status public.booking_status NOT NULL DEFAULT 'Pending'::public.booking_status,
    payment public.payment_status NOT NULL DEFAULT 'Pay at venue'::public.payment_status,
    reviewed BOOLEAN NOT NULL DEFAULT false,
    note TEXT NOT NULL DEFAULT '',
    cancel_reason TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID UNIQUE REFERENCES public.bookings(id) ON DELETE SET NULL,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    provider_id UUID NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
    author_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    author_name TEXT NOT NULL DEFAULT '',
    author_image TEXT NOT NULL DEFAULT '',
    author_alt TEXT NOT NULL DEFAULT '',
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body TEXT NOT NULL DEFAULT '',
    helpful INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.reported_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_type TEXT NOT NULL CHECK (target_type IN ('service', 'review', 'user')),
    target_id UUID NOT NULL,
    reporter_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    reason TEXT NOT NULL DEFAULT '',
    status public.report_status NOT NULL DEFAULT 'Open'::public.report_status,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL DEFAULT '',
    at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actor_name TEXT NOT NULL DEFAULT 'System',
    actor_role TEXT NOT NULL DEFAULT 'system',
    action TEXT NOT NULL,
    target TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Settings',
    severity TEXT NOT NULL DEFAULT 'info',
    ip TEXT NOT NULL DEFAULT '—'
);

-- 3. INDEXES (double-booking protection: a slot is unique per provider while not released)
CREATE INDEX IF NOT EXISTS idx_providers_user_id ON public.providers(user_id);
CREATE INDEX IF NOT EXISTS idx_services_provider_id ON public.services(provider_id);
CREATE INDEX IF NOT EXISTS idx_services_category ON public.services(category);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_provider_id ON public.bookings(provider_id);
CREATE INDEX IF NOT EXISTS idx_bookings_service_id ON public.bookings(service_id);
CREATE INDEX IF NOT EXISTS idx_reviews_service_id ON public.reviews(service_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_at ON public.audit_log(at DESC);
CREATE INDEX IF NOT EXISTS idx_availability_provider ON public.provider_availability(provider_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_slot_unique
    ON public.bookings (provider_id, slot_date, slot_time)
    WHERE status NOT IN ('Cancelled', 'Rejected');

-- 4. FUNCTIONS (before policies)
CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $func$
    SELECT role::TEXT FROM public.user_profiles WHERE id = auth.uid() LIMIT 1
$func$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $func$
    SELECT COALESCE((SELECT role = 'admin'::public.app_role FROM public.user_profiles WHERE id = auth.uid() LIMIT 1), false)
$func$;

CREATE OR REPLACE FUNCTION public.my_provider_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $func$
    SELECT id FROM public.providers WHERE user_id = auth.uid() LIMIT 1
$func$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_role public.app_role;
    v_name TEXT;
    v_prov_id UUID;
BEGIN
    v_role := CASE
        WHEN NEW.raw_user_meta_data->>'role' = 'provider' THEN 'provider'::public.app_role
        WHEN NEW.raw_user_meta_data->>'role' = 'admin' THEN 'admin'::public.app_role
        ELSE 'customer'::public.app_role
    END;
    v_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1));

    INSERT INTO public.user_profiles (id, email, full_name, role, status, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        v_name,
        v_role,
        CASE WHEN v_role = 'provider' AND COALESCE(NEW.raw_user_meta_data->>'seed', '') <> 'true'
             THEN 'Pending Approval'::public.account_status
             ELSE 'Active'::public.account_status END,
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    )
    ON CONFLICT (id) DO NOTHING;

    IF v_role = 'provider' THEN
        SELECT id INTO v_prov_id FROM public.providers WHERE user_id = NEW.id LIMIT 1;
        IF v_prov_id IS NULL THEN
            INSERT INTO public.providers (code, user_id, name, headline, business)
            VALUES ('prov-' || substr(replace(NEW.id::TEXT, '-', ''), 1, 8), NEW.id, v_name, 'New provider', v_name)
            ON CONFLICT (code) DO NOTHING;
        END IF;
    END IF;
    RETURN NEW;
END;
$func$;

CREATE OR REPLACE FUNCTION public.write_audit(
    p_actor_name TEXT, p_actor_role TEXT, p_action TEXT, p_target TEXT, p_category TEXT, p_severity TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
BEGIN
    INSERT INTO public.audit_log (code, actor_name, actor_role, action, target, category, severity)
    VALUES ('au-' || substr(replace(gen_random_uuid()::TEXT, '-', ''), 1, 6), p_actor_name, p_actor_role, p_action, p_target, p_category, p_severity);
END;
$func$;

CREATE OR REPLACE FUNCTION public.refresh_service_rating(p_service_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_avg NUMERIC;
    v_cnt INT;
BEGIN
    SELECT COALESCE(AVG(rating), 0), COUNT(*) INTO v_avg, v_cnt FROM public.reviews WHERE service_id = p_service_id;
    IF v_cnt > 0 THEN
        UPDATE public.services SET rating = ROUND(v_avg, 2), review_count = v_cnt WHERE id = p_service_id;
    END IF;
END;
$func$;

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
            slot_date, slot_time, duration_min, price, status, payment, note)
        VALUES (p_service_id, v_provider, v_user.id, v_user.full_name, v_user.email,
            p_slot_date, p_slot_time, v_service.duration_min, v_service.price,
            'Pending'::public.booking_status, 'Pay at venue'::public.payment_status, COALESCE(p_note, ''))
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

CREATE OR REPLACE FUNCTION public.set_booking_status(p_booking_id UUID, p_status public.booking_status, p_reason TEXT DEFAULT '')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_user public.user_profiles%ROWTYPE;
    v_b public.bookings%ROWTYPE;
    v_allowed BOOLEAN := false;
    v_role TEXT;
BEGIN
    SELECT * INTO v_user FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
    SELECT * INTO v_b FROM public.bookings WHERE id = p_booking_id LIMIT 1;
    IF v_user.id IS NULL OR v_b.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
    END IF;

    v_role := v_user.role::TEXT;
    IF v_user.role = 'admin' THEN
        v_allowed := true;
    ELSIF v_user.role = 'provider' AND v_b.provider_id = public.my_provider_id() THEN
        v_allowed := true;
    ELSIF v_user.role = 'customer' AND v_b.customer_id = v_user.id AND p_status = 'Cancelled'::public.booking_status THEN
        v_allowed := true;
    END IF;
    IF NOT v_allowed THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;

    BEGIN
        UPDATE public.bookings
        SET status = p_status,
            payment = CASE WHEN p_status IN ('Cancelled', 'Rejected') AND payment = 'Paid' THEN 'Refunded'::public.payment_status ELSE payment END,
            cancel_reason = CASE WHEN p_status = 'Cancelled' THEN COALESCE(p_reason, '') ELSE cancel_reason END
        WHERE id = p_booking_id;
    EXCEPTION WHEN unique_violation THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'slot_taken');
    END;

    PERFORM public.write_audit(
        v_user.full_name, v_role,
        CASE WHEN p_status = 'Cancelled' AND v_role = 'customer' THEN 'Cancelled booking' ELSE 'Set booking status to ' || p_status::TEXT END,
        v_b.code, 'Booking',
        CASE WHEN p_status IN ('Cancelled', 'Rejected') THEN 'warning' ELSE 'info' END);
    RETURN jsonb_build_object('ok', true);
END;
$func$;

CREATE OR REPLACE FUNCTION public.set_user_status(p_user_id UUID, p_status public.account_status, p_is_approval BOOLEAN DEFAULT false)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_target public.user_profiles%ROWTYPE;
    v_actor public.user_profiles%ROWTYPE;
BEGIN
    IF NOT public.is_admin() THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;
    SELECT * INTO v_actor FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
    SELECT * INTO v_target FROM public.user_profiles WHERE id = p_user_id LIMIT 1;
    IF v_target.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
    END IF;
    UPDATE public.user_profiles SET status = p_status WHERE id = p_user_id;
    PERFORM public.write_audit(
        v_actor.full_name, 'admin',
        CASE WHEN p_is_approval THEN (CASE WHEN p_status = 'Active' THEN 'Approved provider application' ELSE 'Declined provider application' END)
             ELSE (CASE WHEN p_status = 'Suspended' THEN 'Suspended account' ELSE 'Reactivated account' END) END,
        v_target.full_name || ' (' || substr(v_target.id::TEXT, 1, 8) || ')',
        CASE WHEN p_is_approval THEN 'Provider' ELSE 'User' END,
        CASE WHEN p_status = 'Suspended' THEN 'warning' ELSE 'info' END);
    RETURN jsonb_build_object('ok', true);
END;
$func$;

CREATE OR REPLACE FUNCTION public.submit_review(p_booking_id UUID, p_rating INT, p_body TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_user public.user_profiles%ROWTYPE;
    v_b public.bookings%ROWTYPE;
    v_prov_avg NUMERIC;
    v_prov_cnt INT;
BEGIN
    SELECT * INTO v_user FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
    SELECT * INTO v_b FROM public.bookings WHERE id = p_booking_id LIMIT 1;
    IF v_user.id IS NULL OR v_b.id IS NULL OR v_b.customer_id <> v_user.id THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;
    IF v_b.status <> 'Completed' THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_completed');
    END IF;
    IF v_b.reviewed THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'already_reviewed');
    END IF;
    INSERT INTO public.reviews (booking_id, service_id, provider_id, author_id, author_name, author_image, rating, body)
    VALUES (v_b.id, v_b.service_id, v_b.provider_id, v_user.id, v_user.full_name, v_user.avatar_url, p_rating, COALESCE(p_body, ''));
    UPDATE public.bookings SET reviewed = true WHERE id = v_b.id;
    PERFORM public.refresh_service_rating(v_b.service_id);
    SELECT COALESCE(AVG(rating), 0), COUNT(*) INTO v_prov_avg, v_prov_cnt FROM public.reviews WHERE provider_id = v_b.provider_id;
    UPDATE public.providers SET rating = ROUND(v_prov_avg, 2), review_count = v_prov_cnt WHERE id = v_b.provider_id;
    PERFORM public.write_audit(v_user.full_name, 'customer', 'Posted review', v_b.code, 'Booking', 'info');
    RETURN jsonb_build_object('ok', true);
END;
$func$;

CREATE OR REPLACE FUNCTION public.report_content(p_target_type TEXT, p_target_id UUID, p_reason TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_user public.user_profiles%ROWTYPE;
BEGIN
    SELECT * INTO v_user FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
    IF v_user.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
    END IF;
    INSERT INTO public.reported_content (target_type, target_id, reporter_id, reason)
    VALUES (p_target_type, p_target_id, v_user.id, COALESCE(p_reason, ''));
    IF p_target_type = 'service' THEN
        UPDATE public.services
        SET moderation = 'Flagged'::public.moderation_state,
            flag_reason = COALESCE(NULLIF(p_reason, ''), flag_reason)
        WHERE id = p_target_id AND moderation = 'Live'::public.moderation_state;
    END IF;
    PERFORM public.write_audit(v_user.full_name, v_user.role::TEXT, 'Reported ' || p_target_type, p_target_id::TEXT, 'Service', 'warning');
    RETURN jsonb_build_object('ok', true);
END;
$func$;

CREATE OR REPLACE FUNCTION public.moderate_service(p_service_id UUID, p_state public.moderation_state)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_actor public.user_profiles%ROWTYPE;
    v_svc public.services%ROWTYPE;
BEGIN
    IF NOT public.is_admin() THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
    END IF;
    SELECT * INTO v_actor FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
    SELECT * INTO v_svc FROM public.services WHERE id = p_service_id LIMIT 1;
    IF v_svc.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
    END IF;
    UPDATE public.services
    SET moderation = p_state,
        flag_reason = CASE WHEN p_state = 'Live' THEN '' ELSE flag_reason END
    WHERE id = p_service_id;
    IF p_state = 'Live' THEN
        UPDATE public.reported_content SET status = 'Resolved'::public.report_status
        WHERE target_type = 'service' AND target_id = p_service_id AND status = 'Open'::public.report_status;
    END IF;
    PERFORM public.write_audit(v_actor.full_name, 'admin',
        CASE WHEN p_state = 'Hidden' THEN 'Hid service from marketplace'
             WHEN p_state = 'Flagged' THEN 'Flagged service for review'
             ELSE 'Restored service' END,
        v_svc.code, 'Service', CASE WHEN p_state = 'Live' THEN 'info' ELSE 'warning' END);
    RETURN jsonb_build_object('ok', true);
END;
$func$;

CREATE OR REPLACE FUNCTION public.analytics_daily_bookings()
RETURNS TABLE(day TEXT, bookings BIGINT, cancelled BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $func$
    SELECT to_char(d::DATE, 'Mon FMDD') AS day,
           COUNT(b.id) AS bookings,
           COUNT(b.id) FILTER (WHERE b.status IN ('Cancelled', 'Rejected')) AS cancelled
    FROM generate_series(CURRENT_DATE - 15, CURRENT_DATE, INTERVAL '1 day') AS d
    LEFT JOIN public.bookings b ON b.slot_date = d::DATE
    GROUP BY d
    ORDER BY d
$func$;

CREATE OR REPLACE FUNCTION public.analytics_category_volume()
RETURNS TABLE(category TEXT, bookings BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $func$
    SELECT s.category, COUNT(b.id) AS bookings
    FROM public.services s
    LEFT JOIN public.bookings b ON b.service_id = s.id
    GROUP BY s.category
    ORDER BY COUNT(b.id) DESC, s.category
$func$;

-- 5. ENABLE RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- 6. POLICIES
-- user_profiles: own row; admin reads all (via definer helper, no recursion); providers/customers see basic info of booking counterparts via RPC-free reads below
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.user_profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.user_profiles
FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.user_profiles;
CREATE POLICY "profiles_update_own" ON public.user_profiles
FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_admin_update" ON public.user_profiles;
CREATE POLICY "profiles_admin_update" ON public.user_profiles
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- categories: public read, admin manage
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "categories_admin_insert" ON public.categories;
CREATE POLICY "categories_admin_insert" ON public.categories FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_admin_update" ON public.categories;
CREATE POLICY "categories_admin_update" ON public.categories FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_admin_delete" ON public.categories;
CREATE POLICY "categories_admin_delete" ON public.categories FOR DELETE TO authenticated USING (public.is_admin());

-- providers: public read; owner updates own; admin all
DROP POLICY IF EXISTS "providers_public_read" ON public.providers;
CREATE POLICY "providers_public_read" ON public.providers FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "providers_owner_update" ON public.providers;
CREATE POLICY "providers_owner_update" ON public.providers
FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "providers_admin_all" ON public.providers;
CREATE POLICY "providers_admin_all" ON public.providers
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- availability: public read; owner manages
DROP POLICY IF EXISTS "availability_public_read" ON public.provider_availability;
CREATE POLICY "availability_public_read" ON public.provider_availability FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "availability_owner_all" ON public.provider_availability;
CREATE POLICY "availability_owner_all" ON public.provider_availability
FOR ALL TO authenticated USING (provider_id = public.my_provider_id()) WITH CHECK (provider_id = public.my_provider_id());

-- services: public sees Live + active; owner sees/manages own; admin all
DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read" ON public.services
FOR SELECT TO public USING (is_active = true AND moderation <> 'Hidden'::public.moderation_state);

DROP POLICY IF EXISTS "services_owner_select" ON public.services;
CREATE POLICY "services_owner_select" ON public.services
FOR SELECT TO authenticated USING (provider_id = public.my_provider_id());

DROP POLICY IF EXISTS "services_owner_insert" ON public.services;
CREATE POLICY "services_owner_insert" ON public.services
FOR INSERT TO authenticated WITH CHECK (provider_id = public.my_provider_id());

DROP POLICY IF EXISTS "services_owner_update" ON public.services;
CREATE POLICY "services_owner_update" ON public.services
FOR UPDATE TO authenticated USING (provider_id = public.my_provider_id()) WITH CHECK (provider_id = public.my_provider_id());

DROP POLICY IF EXISTS "services_owner_delete" ON public.services;
CREATE POLICY "services_owner_delete" ON public.services
FOR DELETE TO authenticated USING (provider_id = public.my_provider_id());

DROP POLICY IF EXISTS "services_admin_all" ON public.services;
CREATE POLICY "services_admin_all" ON public.services
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- bookings: customer own, provider own, admin all. Writes go through RPCs.
DROP POLICY IF EXISTS "bookings_customer_select" ON public.bookings;
CREATE POLICY "bookings_customer_select" ON public.bookings
FOR SELECT TO authenticated USING (customer_id = auth.uid());

DROP POLICY IF EXISTS "bookings_provider_select" ON public.bookings;
CREATE POLICY "bookings_provider_select" ON public.bookings
FOR SELECT TO authenticated USING (provider_id = public.my_provider_id());

DROP POLICY IF EXISTS "bookings_admin_select" ON public.bookings;
CREATE POLICY "bookings_admin_select" ON public.bookings
FOR SELECT TO authenticated USING (public.is_admin());

-- reviews: public read; authors write through RPC; admin can delete
DROP POLICY IF EXISTS "reviews_public_read" ON public.reviews;
CREATE POLICY "reviews_public_read" ON public.reviews FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "reviews_admin_delete" ON public.reviews;
CREATE POLICY "reviews_admin_delete" ON public.reviews FOR DELETE TO authenticated USING (public.is_admin());

-- reported content: reporter inserts/reads own; admin manages
DROP POLICY IF EXISTS "reports_insert_own" ON public.reported_content;
CREATE POLICY "reports_insert_own" ON public.reported_content
FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid());

DROP POLICY IF EXISTS "reports_select_own" ON public.reported_content;
CREATE POLICY "reports_select_own" ON public.reported_content
FOR SELECT TO authenticated USING (reporter_id = auth.uid());

DROP POLICY IF EXISTS "reports_admin_all" ON public.reported_content;
CREATE POLICY "reports_admin_all" ON public.reported_content
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- audit log: admin read only
DROP POLICY IF EXISTS "audit_admin_select" ON public.audit_log;
CREATE POLICY "audit_admin_select" ON public.audit_log FOR SELECT TO authenticated USING (public.is_admin());

-- 7. TRIGGERS
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. GRANTS FOR RPCS
GRANT EXECUTE ON FUNCTION public.create_booking(UUID, DATE, TEXT, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_booking_status(UUID, public.booking_status, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_user_status(UUID, public.account_status, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_review(UUID, INT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.report_content(TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.moderate_service(UUID, public.moderation_state) TO authenticated;
GRANT EXECUTE ON FUNCTION public.analytics_daily_bookings() TO authenticated;
GRANT EXECUTE ON FUNCTION public.analytics_category_volume() TO authenticated;

-- 9. SEED: categories
INSERT INTO public.categories (name, sort_order) VALUES
    ('Massage & Spa', 1),
    ('Home Cleaning', 2),
    ('Tutoring', 3),
    ('Personal Training', 4),
    ('Hair & Beauty', 5),
    ('Pet Care', 6),
    ('Photography', 7)
ON CONFLICT (name) DO NOTHING;

-- 10. SEED: demo auth users (profiles are created by the trigger)
DO $$
DECLARE
    cust_uuid UUID := gen_random_uuid();
    prov_uuid UUID := gen_random_uuid();
    admin_uuid UUID := gen_random_uuid();
    tomas_uuid UUID := gen_random_uuid();
    jamal_uuid UUID := gen_random_uuid();
    viktor_uuid UUID := gen_random_uuid();
    imani_uuid UUID := gen_random_uuid();
BEGIN
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    )
    SELECT v.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           v.email, crypt(v.pw, gen_salt('bf', 10)), now(), now(), now(),
           jsonb_build_object('full_name', v.full_name, 'role', v.role, 'seed', 'true'),
           jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
           false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
    FROM (VALUES
        (cust_uuid, 'sofia.reyes@gmail.com', 'Nest#Cust2026', 'Sofia Reyes', 'customer'),
        (prov_uuid, 'amara@okaforwellness.co', 'Nest#Prov2026', 'Amara Okafor', 'provider'),
        (admin_uuid, 'ops@booknest.app', 'Nest#Admin2026', 'Marguerite Dubois', 'admin'),
        (tomas_uuid, 'tomas@greenhaven.clean', 'Nest#Prov2026', 'Tomás Herrera', 'provider'),
        (jamal_uuid, 'jamal@whitfieldcuts.com', 'Nest#Prov2026', 'Jamal Whitfield', 'provider')
    ) AS v(id, email, pw, full_name, role)
    WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.email = v.email);

    -- pending provider applications (trigger sets Pending Approval because seed flag is absent)
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    )
    SELECT v.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
           v.email, crypt('Nest#Prov2026', gen_salt('bf', 10)), now(), now(), now(),
           jsonb_build_object('full_name', v.full_name, 'role', 'provider'),
           jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
           false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
    FROM (VALUES
        (viktor_uuid, 'viktor.h@protonmail.com', 'Viktor Hallström'),
        (imani_uuid, 'imani.brooks@gmail.com', 'Imani Brooks')
    ) AS v(id, email, full_name)
    WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.email = v.email);
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Demo user seed failed: %', SQLERRM;
END $$;

-- 11. SEED: providers, services, availability, reviews, bookings, audit
DO $$
DECLARE
    amara_user UUID;
    tomas_user UUID;
    jamal_user UUID;
    sofia_user UUID;
    p_amara UUID;
    p_tomas UUID;
    p_jamal UUID;
    p_priya UUID;
    p_marcus UUID;
    p_naomi UUID;
    p_sana UUID;
    p_diego UUID;
    p_elliot UUID;
    p_lucia UUID;
    s_deep UUID;
    s_swedish UUID;
    s_clean UUID;
    s_sat UUID;
    s_pt UUID;
    s_cut UUID;
    s_beard UUID;
    s_yoga UUID;
    s_photo UUID;
    s_move UUID;
    s_dog UUID;
    s_span UUID;
BEGIN
    SELECT id INTO amara_user FROM public.user_profiles WHERE email = 'amara@okaforwellness.co' LIMIT 1;
    SELECT id INTO tomas_user FROM public.user_profiles WHERE email = 'tomas@greenhaven.clean' LIMIT 1;
    SELECT id INTO jamal_user FROM public.user_profiles WHERE email = 'jamal@whitfieldcuts.com' LIMIT 1;
    SELECT id INTO sofia_user FROM public.user_profiles WHERE email = 'sofia.reyes@gmail.com' LIMIT 1;

    IF EXISTS (SELECT 1 FROM public.providers WHERE code = 'prov-001' AND user_id IS NOT NULL) THEN
        -- trigger-created placeholder for Amara: promote to the full seeded profile
        NULL;
    END IF;

    -- remove trigger-created placeholder provider rows for seeded provider users so the full profiles can own them
    DELETE FROM public.providers WHERE user_id IN (
        SELECT id FROM public.user_profiles WHERE email IN ('amara@okaforwellness.co', 'tomas@greenhaven.clean', 'jamal@whitfieldcuts.com')
    ) AND code NOT IN ('prov-001', 'prov-002', 'prov-009');

    INSERT INTO public.providers (code, user_id, name, headline, business, location, image_url, image_alt, rating, review_count, years_experience, bookings_done, reply_minutes, bio, categories, work_days) VALUES
    ('prov-001', amara_user, 'Amara Okafor', 'Licensed massage therapist', 'Okafor Wellness', 'Brooklyn, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_11a1f225a-1777822881937.png', 'Smiling woman with braided hair wearing a white spa uniform', 4.9, 370, 8, 1420, 12, 'Sports-recovery and relaxation specialist with eight years of clinic experience. Sessions are tailored to your goals — from desk-worker tension to marathon recovery.', ARRAY['Massage & Spa'], ARRAY[1,2,3,4,5,6]),
    ('prov-011', NULL, 'Dana Whitaker', 'Licensed massage therapist', 'Stillwater Bodywork', 'Manhattan, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_11a1f225a-1777822881937.png', 'Smiling therapist with braided hair in a white uniform', 4.7, 142, 5, 640, 20, 'Calm, unhurried deep-tissue and prenatal massage in a quiet Midtown studio.', ARRAY['Massage & Spa'], ARRAY[2,3,4,5,6]),
    ('prov-012', NULL, 'Ravi Menon', 'Sports massage specialist', 'Kinetic Recovery', 'Queens, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_1b6fe26dd-1780128700123.png', 'Man with light beard and glasses in a casual jacket', 4.8, 98, 6, 510, 15, 'Former athletic trainer focused on injury prevention and mobility work.', ARRAY['Massage & Spa'], ARRAY[1,3,4,5]),
    ('prov-002', tomas_user, 'Tomás Herrera', 'Eco cleaning professional', 'GreenHaven Clean', 'Queens, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_18a706d97-1784018455487.png', 'Man in green work shirt holding cleaning supplies and smiling', 4.7, 463, 9, 2100, 25, 'Insured, eco-certified cleaning crews for apartments and move-outs across Queens and Brooklyn.', ARRAY['Home Cleaning'], ARRAY[1,2,3,4,5,6]),
    ('prov-003', NULL, 'Priya Venkataraman', 'SAT & AP Math tutor', 'Venkataraman Tutoring', 'Online', 'https://img.rocket.new/generatedImages/rocket_gen_img_1564c5f30-1781457484032.png', 'Woman with glasses and dark hair smiling in a bright study room', 4.95, 127, 7, 880, 10, 'Ivy-trained tutor helping students raise SAT math scores by 120 points on average.', ARRAY['Tutoring'], ARRAY[1,2,3,4,5,0]),
    ('prov-008', NULL, 'Diego Salazar', 'Native Spanish tutor', 'Salazar Languages', 'Online', 'https://img.rocket.new/generatedImages/rocket_gen_img_1d2c67af4-1766987819329.png', 'Man with a beard and warm smile wearing a navy sweater', 4.7, 203, 6, 950, 18, 'Conversation-first Spanish lessons for travellers and professionals.', ARRAY['Tutoring'], ARRAY[1,2,3,4,5,6]),
    ('prov-004', NULL, 'Marcus Webb', 'NASM certified personal trainer', 'Webb Strength', 'Manhattan, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_1b06b4f1a-1774642195656.png', 'Muscular man in athletic shirt standing in a gym with arms crossed', 4.8, 301, 10, 1650, 14, 'Strength fundamentals coaching for beginners and returning lifters.', ARRAY['Personal Training'], ARRAY[1,2,3,4,5,6]),
    ('prov-010', NULL, 'Sana Iqbal', 'RYT-500 yoga teacher', 'Flow with Sana', 'Brooklyn, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_1e51753b7-1773127937808.png', 'Woman in athletic wear holding a yoga mat and smiling in a studio', 4.97, 88, 8, 420, 9, 'Private mobility and yoga sessions designed around your body.', ARRAY['Personal Training'], ARRAY[1,2,3,4,5,0]),
    ('prov-005', NULL, 'Naomi Fairweather', 'Textured hair specialist', 'Crown & Curl', 'Brooklyn, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_16c2b8ddf-1772175298627.png', 'Stylist with short curly hair holding scissors in a salon', 4.85, 448, 11, 3100, 22, 'Cut, shape and style for curls, coils and waves.', ARRAY['Hair & Beauty'], ARRAY[2,3,4,5,6]),
    ('prov-009', jamal_user, 'Jamal Whitfield', 'Master barber', 'Whitfield Cuts', 'Jersey City, NJ', 'https://images.unsplash.com/photo-1717838608465-5758cb7da6c2', 'Barber in a black apron smiling in a vintage barbershop', 4.4, 511, 12, 4800, 30, 'Classic cuts, beard sculpting and hot towel shaves.', ARRAY['Hair & Beauty'], ARRAY[1,2,3,4,5,6]),
    ('prov-006', NULL, 'Elliot Brandt', 'Pet care specialist', 'Paws & Trails', 'Hoboken, NJ', 'https://images.unsplash.com/photo-1668458349604-4e463e877846', 'Young man in a rain jacket kneeling next to a golden retriever', 4.6, 92, 4, 760, 16, 'GPS-tracked dog walks and drop-in visits.', ARRAY['Pet Care'], ARRAY[1,2,3,4,5,6,0]),
    ('prov-007', NULL, 'Lucía Ferreira', 'Portrait photographer', 'Ferreira Studio', 'Manhattan, NY', 'https://img.rocket.new/generatedImages/rocket_gen_img_141b2e2e6-1772099316024.png', 'Photographer with a camera around her neck smiling outdoors', 4.92, 66, 9, 380, 35, 'Natural-light portraits and mini-sessions around the city.', ARRAY['Photography'], ARRAY[3,4,5,6,0])
    ON CONFLICT (code) DO NOTHING;

    SELECT id INTO p_amara FROM public.providers WHERE code = 'prov-001' LIMIT 1;
    SELECT id INTO p_tomas FROM public.providers WHERE code = 'prov-002' LIMIT 1;
    SELECT id INTO p_priya FROM public.providers WHERE code = 'prov-003' LIMIT 1;
    SELECT id INTO p_marcus FROM public.providers WHERE code = 'prov-004' LIMIT 1;
    SELECT id INTO p_naomi FROM public.providers WHERE code = 'prov-005' LIMIT 1;
    SELECT id INTO p_elliot FROM public.providers WHERE code = 'prov-006' LIMIT 1;
    SELECT id INTO p_lucia FROM public.providers WHERE code = 'prov-007' LIMIT 1;
    SELECT id INTO p_diego FROM public.providers WHERE code = 'prov-008' LIMIT 1;
    SELECT id INTO p_jamal FROM public.providers WHERE code = 'prov-009' LIMIT 1;
    SELECT id INTO p_sana FROM public.providers WHERE code = 'prov-010' LIMIT 1;

    INSERT INTO public.services (code, provider_id, title, category, description, price, duration_min, image_url, image_alt, rating, review_count, next_available, location, featured, tags, moderation, flag_reason) VALUES
    ('svc-001', p_amara, 'Deep Tissue Massage — 60 min', 'Massage & Spa', 'Focused deep tissue session tailored to your needs, with a short consultation beforehand.', 85, 60, 'https://img.rocket.new/generatedImages/rocket_gen_img_1a0b22349-1774421114447.png', 'Therapist applying pressure to a client''s back in a calm spa room with candles', 4.9, 214, 'Today, 4:30 PM', 'Brooklyn, NY', true, ARRAY['Licensed','Sports recovery'], 'Live', ''),
    ('svc-002', p_tomas, 'Eco Apartment Deep Clean', 'Home Cleaning', 'Top-to-bottom eco-friendly apartment clean with insured crews.', 120, 180, 'https://images.unsplash.com/photo-1721613885533-4d2001d636f9', 'Bright living room with freshly cleaned wooden floors and sunlight through windows', 4.7, 389, 'Tomorrow, 9:00 AM', 'Queens, NY', false, ARRAY['Eco products','Insured'], 'Live', ''),
    ('svc-003', p_priya, 'SAT Math Tutoring (1:1)', 'Tutoring', 'One-on-one SAT math coaching with practice tests and a personal study plan.', 55, 60, 'https://img.rocket.new/generatedImages/rocket_gen_img_42656ad36-1789063538117.png', 'Tutor and student reviewing math problems on a notebook at a wooden desk', 4.95, 127, 'Today, 6:00 PM', 'Online', true, ARRAY['Online','Ivy-trained'], 'Live', ''),
    ('svc-004', p_marcus, 'Strength Foundations PT Session', 'Personal Training', 'Beginner-friendly strength coaching focused on form and progression.', 70, 45, 'https://img.rocket.new/generatedImages/rocket_gen_img_14b4fa80e-1769370958228.png', 'Personal trainer coaching a client through a barbell deadlift in a modern gym', 4.8, 301, 'Tomorrow, 7:15 AM', 'Manhattan, NY', false, ARRAY['NASM certified'], 'Live', ''),
    ('svc-005', p_naomi, 'Cut & Style — Textured Hair', 'Hair & Beauty', 'Cut, shape and style for curls, coils and waves.', 95, 90, 'https://images.unsplash.com/photo-1648548332632-1164cab175aa', 'Stylist cutting and shaping curly hair of a seated client in a bright salon', 4.85, 448, 'Thu, Nov 5 · 11:00 AM', 'Brooklyn, NY', false, ARRAY['Specialist'], 'Flagged', '2 customer reports: price differs from listing'),
    ('svc-006', p_elliot, 'Dog Walking — 45 min Adventure', 'Pet Care', 'GPS-tracked neighbourhood adventure walk with photo updates.', 28, 45, 'https://images.unsplash.com/photo-1639618536381-da9b85dfcdb3', 'Golden retriever walking on a leash through an autumn park with fallen leaves', 4.6, 92, 'Today, 5:15 PM', 'Hoboken, NJ', false, ARRAY['GPS tracked'], 'Live', ''),
    ('svc-007', p_lucia, 'Portrait Mini-Session (30 min)', 'Photography', 'Natural-light portrait mini-session with 10 edited photos.', 150, 30, 'https://img.rocket.new/generatedImages/rocket_gen_img_11d773afa-1773082717405.png', 'Photographer adjusting a camera while framing a portrait shot in warm afternoon light', 4.92, 66, 'Sat, Nov 7 · 10:00 AM', 'Manhattan, NY', false, ARRAY['10 edited photos'], 'Live', ''),
    ('svc-008', p_amara, 'Swedish Relaxation Massage — 90 min', 'Massage & Spa', 'Slow, flowing full-body relaxation massage in a quiet room.', 125, 90, 'https://images.unsplash.com/photo-1656570788684-5b1b01709fc1', 'Massage table with folded towels, stones, and an orchid in a quiet spa room', 4.88, 156, 'Tomorrow, 2:00 PM', 'Brooklyn, NY', false, ARRAY['Licensed'], 'Live', ''),
    ('svc-009', p_tomas, 'Move-out Cleaning — 2BR', 'Home Cleaning', 'Full move-out clean for two-bedroom apartments with deposit-back guarantee.', 210, 240, 'https://img.rocket.new/generatedImages/rocket_gen_img_10229d9d5-1769552410867.png', 'Empty clean kitchen with white cabinets and polished countertops', 4.5, 74, 'Fri, Nov 6 · 8:00 AM', 'Queens, NY', false, ARRAY['Deposit-back guarantee'], 'Hidden', ''),
    ('svc-010', p_diego, 'Spanish Conversation Practice', 'Tutoring', 'Conversation-first Spanish practice with a native speaker.', 40, 50, 'https://images.unsplash.com/photo-1559163206-6615672fad34', 'Two people chatting over coffee with open notebooks on a cafe table', 4.7, 203, 'Today, 7:30 PM', 'Online', false, ARRAY['Native speaker','Online'], 'Live', ''),
    ('svc-011', p_jamal, 'Beard Trim & Hot Towel Shave', 'Hair & Beauty', 'Classic beard trim and hot towel shave.', 45, 40, 'https://img.rocket.new/generatedImages/rocket_gen_img_41808440d-1788969921722.png', 'Barber trimming a client''s beard with clippers in a classic barbershop chair', 4.4, 511, 'Today, 3:45 PM', 'Jersey City, NJ', false, ARRAY['Walk-ins welcome'], 'Flagged', '1 report: photos do not match provider'),
    ('svc-012', p_sana, 'Yoga 1:1 — Mobility Flow', 'Personal Training', 'Private mobility and yoga flow designed around your body.', 60, 60, 'https://img.rocket.new/generatedImages/rocket_gen_img_12582a26c-1772263952678.png', 'Woman in a seated yoga stretch on a mat in a bright wooden studio', 4.97, 88, 'Wed, Nov 4 · 5:45 PM', 'Brooklyn, NY', false, ARRAY['RYT-500'], 'Live', '')
    ON CONFLICT (code) DO NOTHING;

    SELECT id INTO s_deep FROM public.services WHERE code = 'svc-001' LIMIT 1;
    SELECT id INTO s_clean FROM public.services WHERE code = 'svc-002' LIMIT 1;
    SELECT id INTO s_sat FROM public.services WHERE code = 'svc-003' LIMIT 1;
    SELECT id INTO s_pt FROM public.services WHERE code = 'svc-004' LIMIT 1;
    SELECT id INTO s_cut FROM public.services WHERE code = 'svc-005' LIMIT 1;
    SELECT id INTO s_photo FROM public.services WHERE code = 'svc-007' LIMIT 1;
    SELECT id INTO s_swedish FROM public.services WHERE code = 'svc-008' LIMIT 1;
    SELECT id INTO s_beard FROM public.services WHERE code = 'svc-011' LIMIT 1;
    SELECT id INTO s_yoga FROM public.services WHERE code = 'svc-012' LIMIT 1;

    -- weekly availability for every provider derived from work_days
    INSERT INTO public.provider_availability (provider_id, day_of_week, enabled, start_time, end_time)
    SELECT p.id, d.dow, d.dow = ANY(p.work_days),
           '09:00',
           CASE WHEN d.dow = 6 THEN '13:00' ELSE '18:00' END
    FROM public.providers p
    CROSS JOIN (SELECT generate_series(0, 6) AS dow) d
    ON CONFLICT (provider_id, day_of_week) DO NOTHING;

    -- reviews for Deep Tissue Massage
    INSERT INTO public.reviews (service_id, provider_id, author_name, author_image, author_alt, rating, body, helpful, created_at)
    SELECT s_deep, p_amara, v.author, v.img, v.alt, v.rating, v.body, v.helpful, v.at
    FROM (VALUES
        ('Hannah Lindqvist', 'https://images.unsplash.com/photo-1732061905006-4c3eec05b759', 'Blonde woman with a relaxed smile outdoors', 5, 'Amara found the exact knot I''ve been dealing with for months. Left feeling like I had a new back. Booked my next two sessions before I even left.', 18, now() - INTERVAL '8 days'),
        ('Rafael Mendoza', 'https://images.unsplash.com/photo-1640053666478-37c1959b6920', 'Man with short dark hair and a navy t-shirt', 5, 'Punctual, professional, and the room was spotless. Pressure was firm without being painful — exactly what I asked for after marathon training.', 11, now() - INTERVAL '17 days'),
        ('Chloe Beaumont', 'https://images.unsplash.com/flagged/photo-1575829218075-dde1f3794a86', 'Woman with auburn hair wearing a cream sweater', 4, 'Great session. Docking one star only because the studio is a little hard to find — buzz #3B. Otherwise fantastic.', 6, now() - INTERVAL '29 days'),
        ('Devon Kline', 'https://images.unsplash.com/photo-1688247428578-3a2946ff9fdf', 'Athletic man with a short beard looking at the camera', 5, 'Third visit. Consistently excellent. The booking flow on BookNest made it painless to lock in a recurring Tuesday slot.', 4, now() - INTERVAL '36 days'),
        ('Mei-Ling Zhao', 'https://img.rocket.new/generatedImages/rocket_gen_img_1e2c8ddd7-1772402438589.png', 'Woman with straight black hair and a warm smile', 3, 'Good technique but we started 15 minutes late which ate into my hour. Would try again, hopefully with an on-time start.', 9, now() - INTERVAL '54 days')
    ) AS v(author, img, alt, rating, body, helpful, at)
    WHERE s_deep IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM public.reviews r WHERE r.service_id = s_deep AND r.author_name = v.author);

    -- bookings for Sofia (customer), relative to today so the dashboards always look alive
    IF sofia_user IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.bookings WHERE customer_id = sofia_user) THEN
        INSERT INTO public.bookings (service_id, provider_id, customer_id, customer_name, customer_email, slot_date, slot_time, duration_min, price, status, payment, reviewed, note) VALUES
        (s_deep, p_amara, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE + 1, '4:30 PM', 60, 85, 'Confirmed', 'Paid', false, ''),
        (s_sat, p_priya, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE + 3, '6:00 PM', 60, 55, 'Pending', 'Pay at venue', false, ''),
        (s_yoga, p_sana, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE + 6, '10:00 AM', 60, 60, 'Confirmed', 'Paid', false, ''),
        (s_cut, p_naomi, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE - 11, '11:00 AM', 90, 95, 'Completed', 'Paid', false, ''),
        (s_clean, p_tomas, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE - 22, '9:00 AM', 180, 120, 'Completed', 'Paid', true, ''),
        (s_pt, p_marcus, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE - 34, '7:15 AM', 45, 70, 'Completed', 'Paid', false, ''),
        (s_photo, p_lucia, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE - 45, '10:00 AM', 30, 150, 'Cancelled', 'Refunded', false, ''),
        (s_beard, p_jamal, sofia_user, 'Sofia Reyes', 'sofia.reyes@gmail.com', CURRENT_DATE - 54, '3:45 PM', 40, 45, 'Rejected', 'Refunded', false, '');
    END IF;

    -- guest bookings for Amara so her queue and schedule are populated (no auth account needed)
    IF NOT EXISTS (SELECT 1 FROM public.bookings WHERE customer_email = 'hannah.l@outlook.com') THEN
        INSERT INTO public.bookings (service_id, provider_id, customer_id, customer_name, customer_email, slot_date, slot_time, duration_min, price, status, payment, note) VALUES
        (s_deep, p_amara, NULL, 'Hannah Lindqvist', 'hannah.l@outlook.com', CURRENT_DATE + 2, '10:00 AM', 60, 85, 'Pending', 'Paid', 'Lower back tension from desk work. Prefer lighter pressure on shoulders.'),
        (s_swedish, p_amara, NULL, 'Rafael Mendoza', 'rafa.mendoza@proton.me', CURRENT_DATE + 2, '11:30 AM', 90, 125, 'Pending', 'Pay at venue', 'Birthday treat for my partner — can we get a quiet room?'),
        (s_deep, p_amara, NULL, 'Chloe Beaumont', 'chloe.b@gmail.com', CURRENT_DATE + 3, '1:00 PM', 60, 85, 'Pending', 'Paid', ''),
        (s_deep, p_amara, NULL, 'Devon Kline', 'devon.k@gmail.com', CURRENT_DATE, '9:00 AM', 60, 85, 'Completed', 'Paid', ''),
        (s_swedish, p_amara, NULL, 'Mei-Ling Zhao', 'meiling.z@gmail.com', CURRENT_DATE, '11:00 AM', 90, 125, 'Completed', 'Paid', ''),
        (s_deep, p_amara, NULL, 'Oluwaseun Adeyemi', 'seun.adeyemi@gmail.com', CURRENT_DATE, '2:30 PM', 60, 85, 'In Progress', 'Paid', ''),
        (s_swedish, p_amara, NULL, 'Grace Nakamura', 'grace.nakamura@yahoo.com', CURRENT_DATE, '6:00 PM', 90, 125, 'Confirmed', 'Pay at venue', '');
    END IF;

    -- audit seed
    IF NOT EXISTS (SELECT 1 FROM public.audit_log) THEN
        INSERT INTO public.audit_log (code, at, actor_name, actor_role, action, target, category, severity, ip) VALUES
        ('au-1012', now() - INTERVAL '2 hours', 'Marguerite Dubois', 'admin', 'Suspended account', 'Brianna Castellano', 'User', 'warning', '72.14.201.18'),
        ('au-1011', now() - INTERVAL '3 hours', 'System', 'system', 'Flagged service after 2 customer reports', 'svc-005', 'Service', 'warning', '—'),
        ('au-1010', now() - INTERVAL '5 hours', 'Amara Okafor', 'provider', 'Updated weekly availability', 'prov-001', 'Settings', 'info', '98.211.4.77'),
        ('au-1009', now() - INTERVAL '7 hours', 'Marguerite Dubois', 'admin', 'Approved provider application', 'Jamal Whitfield', 'Provider', 'info', '72.14.201.18'),
        ('au-1008', now() - INTERVAL '9 hours', 'System', 'system', 'Blocked double-booking attempt', 'prov-001 · 2:30 PM', 'Booking', 'warning', '—'),
        ('au-1006', now() - INTERVAL '1 day', 'Unknown', 'system', '5 failed sign-in attempts', 'ops@booknest.app', 'Security', 'critical', '185.220.101.4'),
        ('au-1005', now() - INTERVAL '1 day 6 hours', 'Marguerite Dubois', 'admin', 'Hid service from marketplace', 'svc-009', 'Service', 'warning', '72.14.201.18'),
        ('au-1002', now() - INTERVAL '3 days', 'Marguerite Dubois', 'admin', 'Changed platform fee to $4.00', 'Platform settings', 'Settings', 'critical', '72.14.201.18');
    END IF;

    -- reported content seed (two open reports against flagged services)
    IF NOT EXISTS (SELECT 1 FROM public.reported_content) THEN
        INSERT INTO public.reported_content (target_type, target_id, reporter_id, reason, status)
        SELECT 'service', s_cut, sofia_user, 'Price differs from listing', 'Open'::public.report_status WHERE s_cut IS NOT NULL
        UNION ALL
        SELECT 'service', s_beard, sofia_user, 'Photos do not match provider', 'Open'::public.report_status WHERE s_beard IS NOT NULL;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Seed data failed: %', SQLERRM;
END $$;
