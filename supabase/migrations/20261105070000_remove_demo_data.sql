-- Removes all seeded demo content so the app only shows real data.
-- Keeps: categories (platform configuration) and the single admin account used to run the platform.

DO $$
DECLARE
    v_demo_emails TEXT[] := ARRAY[
        'sofia.reyes@gmail.com',
        'amara@okaforwellness.co',
        'tomas@greenhaven.clean',
        'jamal@whitfieldcuts.com',
        'viktor.h@protonmail.com',
        'imani.brooks@gmail.com'
    ];
BEGIN
    -- Child rows first
    DELETE FROM public.reported_content;
    DELETE FROM public.reviews;
    DELETE FROM public.bookings;
    DELETE FROM public.audit_log;

    -- Seeded catalogue: services, availability and providers (cascades from providers)
    DELETE FROM public.services
    WHERE code IN ('svc-001','svc-002','svc-003','svc-004','svc-005','svc-006',
                   'svc-007','svc-008','svc-009','svc-010','svc-011','svc-012');
    DELETE FROM public.provider_availability
    WHERE provider_id IN (
        SELECT id FROM public.providers
        WHERE code IN ('prov-001','prov-002','prov-003','prov-004','prov-005','prov-006',
                       'prov-007','prov-008','prov-009','prov-010','prov-011','prov-012')
    );
    DELETE FROM public.providers
    WHERE code IN ('prov-001','prov-002','prov-003','prov-004','prov-005','prov-006',
                   'prov-007','prov-008','prov-009','prov-010','prov-011','prov-012');

    -- Seeded demo accounts (user_profiles cascade from auth.users)
    DELETE FROM public.providers
    WHERE user_id IN (SELECT id FROM public.user_profiles WHERE email = ANY(v_demo_emails));
    DELETE FROM auth.users WHERE email = ANY(v_demo_emails);

    -- Keep one admin account but remove the placeholder persona name
    UPDATE public.user_profiles
    SET full_name = 'Administrator', avatar_url = '', avatar_alt = ''
    WHERE email = 'ops@booknest.app';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Demo data cleanup failed: %', SQLERRM;
END $$;
