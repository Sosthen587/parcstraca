/*
# Create Parc Control stage one operational schema

1. New tables
- `users`: fictive fleet users with role, contact, language, activation and protected PIN hash metadata.
- `vehicles`: tractors and rigid trucks with current odometer and vehicle identity.
- `trailers`: active trailers tracked independently from tractors.
- `cab_images`: cabin image references by make and model.
- `assignments`: driver-to-vehicle assignments with effective dates.
- `missions`: planned, validated, outbound, returned and closed missions.
- `gate_events`: immutable-style gate passage records for exit, return and plate differences.
- `checkins`: beginning and ending daily photo check-ins with raw and corrected readings.
- `audit_log`: administrative history of changes without delete access.

2. Security
- Enable Row Level Security on every operational table.
- Drivers can only read and create their own check-ins and see their own active mission.
- Security can read mission and gate information, but no check-in photos.
- Administrators can manage operational data but cannot delete history through the API.
- Role checks use immutable auth app metadata, never editable profile metadata.
- PIN hashes are excluded from authenticated column grants and are intended for a server-side verification function.

3. Access grants
- Grant only the operations used by each authenticated role.
- Grant service_role access to the operational tables for trusted server functions.
- No anonymous access is granted because the product includes sign-in.

4. Important notes
- This migration creates structure only; the prototype continues to use fictional UI fixtures until the phone/PIN edge function is connected.
- No historical rows are removed or modified.
*/

CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  phone text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('driver', 'security', 'admin')),
  code_hash text,
  language text NOT NULL DEFAULT 'français' CHECK (language IN ('français', 'fon')),
  photo_url text,
  active boolean NOT NULL DEFAULT true,
  failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  blocked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration text NOT NULL UNIQUE,
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('porteur', 'tracteur')),
  make text NOT NULL,
  model text NOT NULL,
  current_mileage integer NOT NULL DEFAULT 0 CHECK (current_mileage >= 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.trailers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration text NOT NULL UNIQUE,
  trailer_type text NOT NULL DEFAULT 'remorque',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cab_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  make text NOT NULL,
  model text NOT NULL,
  image_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (make, model)
);

CREATE TABLE IF NOT EXISTS public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES public.users(id),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at IS NULL OR ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS public.missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id),
  trailer_id uuid REFERENCES public.trailers(id),
  driver_id uuid NOT NULL REFERENCES public.users(id),
  destination text NOT NULL,
  mission_date date NOT NULL,
  status text NOT NULL DEFAULT 'prévue' CHECK (status IN ('prévue', 'validée', 'sortie', 'rentrée', 'clôturée', 'annulée')),
  validated_by uuid REFERENCES public.users(id),
  validated_at timestamptz,
  closed_by uuid REFERENCES public.users(id),
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.gate_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id uuid NOT NULL REFERENCES public.missions(id),
  event_type text NOT NULL CHECK (event_type IN ('sortie', 'retour', 'écart_plaque')),
  observed_trailer_id uuid REFERENCES public.trailers(id),
  photo_url text,
  agent_id uuid NOT NULL REFERENCES public.users(id),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id uuid NOT NULL REFERENCES public.users(id),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id),
  checkin_type text NOT NULL CHECK (checkin_type IN ('début', 'fin')),
  photo_url text,
  raw_mileage integer CHECK (raw_mileage IS NULL OR raw_mileage >= 0),
  corrected_mileage integer CHECK (corrected_mileage IS NULL OR corrected_mileage >= 0),
  raw_fuel_level integer CHECK (raw_fuel_level IS NULL OR raw_fuel_level BETWEEN 0 AND 100),
  corrected_fuel_level integer CHECK (corrected_fuel_level IS NULL OR corrected_fuel_level BETWEEN 0 AND 100),
  latitude numeric(9,6),
  longitude numeric(9,6),
  device_recorded_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES public.users(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS assignments_current_driver_idx ON public.assignments (driver_id, starts_at, ends_at);
CREATE INDEX IF NOT EXISTS missions_date_status_idx ON public.missions (mission_date, status);
CREATE INDEX IF NOT EXISTS missions_driver_idx ON public.missions (driver_id, mission_date);
CREATE INDEX IF NOT EXISTS gate_events_mission_idx ON public.gate_events (mission_id, occurred_at);
CREATE INDEX IF NOT EXISTS checkins_driver_date_idx ON public.checkins (driver_id, device_recorded_at);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trailers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cab_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gate_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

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

DROP POLICY IF EXISTS "users_select_role_scoped" ON public.users;
CREATE POLICY "users_select_role_scoped" ON public.users FOR SELECT TO authenticated
USING (auth.uid() = auth_user_id OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security'));
DROP POLICY IF EXISTS "users_insert_admin" ON public.users;
CREATE POLICY "users_insert_admin" ON public.users FOR INSERT TO authenticated
WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "users_update_admin" ON public.users;
CREATE POLICY "users_update_admin" ON public.users FOR UPDATE TO authenticated
USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "users_delete_blocked" ON public.users;
CREATE POLICY "users_delete_blocked" ON public.users FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "vehicles_select_roles" ON public.vehicles;
CREATE POLICY "vehicles_select_roles" ON public.vehicles FOR SELECT TO authenticated
USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security') OR EXISTS (SELECT 1 FROM public.assignments a JOIN public.users u ON u.id = a.driver_id WHERE a.vehicle_id = vehicles.id AND u.auth_user_id = auth.uid() AND a.ends_at IS NULL));
DROP POLICY IF EXISTS "vehicles_insert_admin" ON public.vehicles;
CREATE POLICY "vehicles_insert_admin" ON public.vehicles FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "vehicles_update_admin" ON public.vehicles;
CREATE POLICY "vehicles_update_admin" ON public.vehicles FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "vehicles_delete_blocked" ON public.vehicles;
CREATE POLICY "vehicles_delete_blocked" ON public.vehicles FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "trailers_select_roles" ON public.trailers;
CREATE POLICY "trailers_select_roles" ON public.trailers FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security') OR EXISTS (SELECT 1 FROM public.missions m JOIN public.users u ON u.id = m.driver_id WHERE m.trailer_id = trailers.id AND u.auth_user_id = auth.uid() AND m.status IN ('prévue', 'validée', 'sortie')));
DROP POLICY IF EXISTS "trailers_insert_admin" ON public.trailers;
CREATE POLICY "trailers_insert_admin" ON public.trailers FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "trailers_update_admin" ON public.trailers;
CREATE POLICY "trailers_update_admin" ON public.trailers FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "trailers_delete_blocked" ON public.trailers;
CREATE POLICY "trailers_delete_blocked" ON public.trailers FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "cab_images_select_roles" ON public.cab_images;
CREATE POLICY "cab_images_select_roles" ON public.cab_images FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "cab_images_insert_admin" ON public.cab_images;
CREATE POLICY "cab_images_insert_admin" ON public.cab_images FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "cab_images_update_admin" ON public.cab_images;
CREATE POLICY "cab_images_update_admin" ON public.cab_images FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "cab_images_delete_blocked" ON public.cab_images;
CREATE POLICY "cab_images_delete_blocked" ON public.cab_images FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "assignments_select_roles" ON public.assignments;
CREATE POLICY "assignments_select_roles" ON public.assignments FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security') OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = assignments.driver_id AND u.auth_user_id = auth.uid()));
DROP POLICY IF EXISTS "assignments_insert_admin" ON public.assignments;
CREATE POLICY "assignments_insert_admin" ON public.assignments FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "assignments_update_admin" ON public.assignments;
CREATE POLICY "assignments_update_admin" ON public.assignments FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "assignments_delete_blocked" ON public.assignments;
CREATE POLICY "assignments_delete_blocked" ON public.assignments FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "missions_select_roles" ON public.missions;
CREATE POLICY "missions_select_roles" ON public.missions FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security') OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = missions.driver_id AND u.auth_user_id = auth.uid()));
DROP POLICY IF EXISTS "missions_insert_admin" ON public.missions;
CREATE POLICY "missions_insert_admin" ON public.missions FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "missions_update_roles" ON public.missions;
CREATE POLICY "missions_update_roles" ON public.missions FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "missions_delete_blocked" ON public.missions;
CREATE POLICY "missions_delete_blocked" ON public.missions FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "gate_events_select_roles" ON public.gate_events;
CREATE POLICY "gate_events_select_roles" ON public.gate_events FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security'));
DROP POLICY IF EXISTS "gate_events_insert_roles" ON public.gate_events;
CREATE POLICY "gate_events_insert_roles" ON public.gate_events FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security'));
DROP POLICY IF EXISTS "gate_events_update_blocked" ON public.gate_events;
CREATE POLICY "gate_events_update_blocked" ON public.gate_events FOR UPDATE TO authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "gate_events_delete_blocked" ON public.gate_events;
CREATE POLICY "gate_events_delete_blocked" ON public.gate_events FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "checkins_select_own_or_admin" ON public.checkins;
CREATE POLICY "checkins_select_own_or_admin" ON public.checkins FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' OR EXISTS (SELECT 1 FROM public.users u WHERE u.id = checkins.driver_id AND u.auth_user_id = auth.uid()));
DROP POLICY IF EXISTS "checkins_insert_own" ON public.checkins;
CREATE POLICY "checkins_insert_own" ON public.checkins FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.users u WHERE u.id = checkins.driver_id AND u.auth_user_id = auth.uid()));
DROP POLICY IF EXISTS "checkins_update_admin" ON public.checkins;
CREATE POLICY "checkins_update_admin" ON public.checkins FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "checkins_delete_blocked" ON public.checkins;
CREATE POLICY "checkins_delete_blocked" ON public.checkins FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "audit_log_select_admin" ON public.audit_log;
CREATE POLICY "audit_log_select_admin" ON public.audit_log FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
DROP POLICY IF EXISTS "audit_log_insert_roles" ON public.audit_log;
CREATE POLICY "audit_log_insert_roles" ON public.audit_log FOR INSERT TO authenticated WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'security'));
DROP POLICY IF EXISTS "audit_log_update_blocked" ON public.audit_log;
CREATE POLICY "audit_log_update_blocked" ON public.audit_log FOR UPDATE TO authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "audit_log_delete_blocked" ON public.audit_log;
CREATE POLICY "audit_log_delete_blocked" ON public.audit_log FOR DELETE TO authenticated USING (false);
