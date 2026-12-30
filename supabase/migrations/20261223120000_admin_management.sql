/*
  # Gestion administrateur : unicité et affectations

  1. Contraintes
  - Un chauffeur, un véhicule ou une remorque ne peut avoir qu'une seule mission active
    (statuts prévue, validée, sortie).
  - Un chauffeur et un véhicule n'ont qu'une affectation ouverte à la fois.

  2. Fonction `assign_vehicle`
  - Réservée aux administrateurs. Clôt les affectations ouvertes du chauffeur et du véhicule,
    puis crée la nouvelle, en une seule opération.
*/
CREATE UNIQUE INDEX IF NOT EXISTS missions_one_active_per_driver
  ON public.missions (driver_id) WHERE status IN ('prévue', 'validée', 'sortie');
CREATE UNIQUE INDEX IF NOT EXISTS missions_one_active_per_vehicle
  ON public.missions (vehicle_id) WHERE status IN ('prévue', 'validée', 'sortie');
CREATE UNIQUE INDEX IF NOT EXISTS missions_one_active_per_trailer
  ON public.missions (trailer_id) WHERE trailer_id IS NOT NULL AND status IN ('prévue', 'validée', 'sortie');

CREATE UNIQUE INDEX IF NOT EXISTS assignments_one_open_per_driver
  ON public.assignments (driver_id) WHERE ends_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS assignments_one_open_per_vehicle
  ON public.assignments (vehicle_id) WHERE ends_at IS NULL;

CREATE OR REPLACE FUNCTION public.assign_vehicle(p_driver_id uuid, p_vehicle_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (auth.jwt() -> 'app_metadata' ->> 'role') IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  UPDATE public.assignments
  SET ends_at = now()
  WHERE ends_at IS NULL AND (driver_id = p_driver_id OR vehicle_id = p_vehicle_id) AND starts_at < now();

  INSERT INTO public.assignments (driver_id, vehicle_id, starts_at)
  VALUES (p_driver_id, p_vehicle_id, now());
END;
$$;

REVOKE ALL ON FUNCTION public.assign_vehicle(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assign_vehicle(uuid, uuid) TO authenticated;
