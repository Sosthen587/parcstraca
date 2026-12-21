/*
# Harden Parc Control API grants

1. Scope
- Remove inherited anonymous and broad authenticated table privileges from every Parc Control table.
- Re-apply only the column and table privileges required by the authenticated application and trusted server functions.

2. Security changes
- Anonymous clients have no access to operational data.
- Authenticated clients receive only the privileges already covered by the role-aware RLS policies.
- PIN hash and lockout columns remain outside the authenticated column grants.
- Service role remains available for trusted server-side verification and synchronization.

3. Important notes
- No rows, columns, or historical data are removed.
- This migration only tightens API reachability; RLS policies remain the source of row-level decisions.
*/

REVOKE ALL ON TABLE public.users, public.vehicles, public.trailers, public.cab_images, public.assignments, public.missions, public.gate_events, public.checkins, public.audit_log FROM anon;
REVOKE ALL ON TABLE public.users, public.vehicles, public.trailers, public.cab_images, public.assignments, public.missions, public.gate_events, public.checkins, public.audit_log FROM authenticated;

GRANT SELECT (id, auth_user_id, full_name, phone, role, language, photo_url, active, created_at) ON public.users TO authenticated;
GRANT INSERT (auth_user_id, full_name, phone, role, language, photo_url, active) ON public.users TO authenticated;
GRANT UPDATE (full_name, phone, role, language, photo_url, active) ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.vehicles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.trailers TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.cab_images TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.assignments TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.missions TO authenticated;
GRANT SELECT, INSERT ON public.gate_events TO authenticated;
GRANT SELECT, INSERT ON public.checkins TO authenticated;
GRANT SELECT, INSERT ON public.audit_log TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.users, public.vehicles, public.trailers, public.cab_images, public.assignments, public.missions, public.gate_events, public.checkins, public.audit_log TO service_role;
