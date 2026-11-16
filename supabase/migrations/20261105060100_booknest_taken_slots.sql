-- Public slot occupancy (no personal data) so guests and customers see taken slots.

CREATE OR REPLACE FUNCTION public.get_taken_slots(p_from DATE, p_to DATE)
RETURNS TABLE(provider_code TEXT, slot_date DATE, slot_time TEXT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $func$
    SELECT p.code, b.slot_date, b.slot_time
    FROM public.bookings b
    JOIN public.providers p ON p.id = b.provider_id
    WHERE b.status NOT IN ('Cancelled', 'Rejected')
      AND b.slot_date BETWEEN p_from AND p_to
$func$;

GRANT EXECUTE ON FUNCTION public.get_taken_slots(DATE, DATE) TO anon, authenticated;
