/*
  # Tableau des missions et confirmations de portail

  1. Vue `mission_board`
  - Donne à chaque rôle la liste de missions qu'il a le droit de voir, avec nom du chauffeur,
    immatriculations et kilométrage (sans exposer la table `users`).
  - admin : toutes ; sécurité : missions validées ou sorties ; chauffeur : les siennes.

  2. Trigger `apply_gate_event`
  - La sécurité ne peut pas modifier `missions`. Chaque confirmation de portail est insérée
    dans `gate_events` ; ce trigger vérifie la transition et met le statut à jour :
    validée → sortie (event `sortie`), sortie → rentrée (event `retour`).

  3. Temps réel
  - Publication de `missions` pour les mises à jour en direct.
*/
CREATE OR REPLACE VIEW public.mission_board AS
SELECT
  m.id,
  m.mission_date,
  m.destination,
  m.status,
  m.validated_at,
  m.driver_id,
  d.full_name AS driver_name,
  v.registration AS vehicle_registration,
  v.make AS vehicle_make,
  v.model AS vehicle_model,
  v.current_mileage,
  t.registration AS trailer_registration
FROM public.missions m
JOIN public.users d ON d.id = m.driver_id
JOIN public.vehicles v ON v.id = m.vehicle_id
LEFT JOIN public.trailers t ON t.id = m.trailer_id
WHERE
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  OR ((auth.jwt() -> 'app_metadata' ->> 'role') = 'security' AND m.status IN ('validée', 'sortie'))
  OR m.driver_id = (SELECT u.id FROM public.users u WHERE u.auth_user_id = auth.uid());

REVOKE ALL ON public.mission_board FROM anon, public;
GRANT SELECT ON public.mission_board TO authenticated;

CREATE OR REPLACE FUNCTION public.apply_gate_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_status text;
BEGIN
  SELECT status INTO current_status FROM public.missions WHERE id = NEW.mission_id FOR UPDATE;

  IF NEW.event_type = 'sortie' THEN
    IF current_status IS DISTINCT FROM 'validée' THEN
      RAISE EXCEPTION 'Sortie impossible : la mission n''est pas validée';
    END IF;
    UPDATE public.missions SET status = 'sortie' WHERE id = NEW.mission_id;
  ELSIF NEW.event_type = 'retour' THEN
    IF current_status IS DISTINCT FROM 'sortie' THEN
      RAISE EXCEPTION 'Retour impossible : le camion n''est pas sorti';
    END IF;
    UPDATE public.missions SET status = 'rentrée' WHERE id = NEW.mission_id;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_gate_event() FROM PUBLIC;

DROP TRIGGER IF EXISTS gate_events_apply ON public.gate_events;
CREATE TRIGGER gate_events_apply
  BEFORE INSERT ON public.gate_events
  FOR EACH ROW EXECUTE FUNCTION public.apply_gate_event();

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.missions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
