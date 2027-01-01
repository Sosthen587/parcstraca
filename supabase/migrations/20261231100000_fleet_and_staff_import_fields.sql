/*
  # Champs de la flotte et du personnel (import Excel / futur lien Odoo)

  1. Véhicules et remorques
  - Toutes les colonnes du fichier flotte STRACA sont conservées : catégorie, type, modèle carte grise,
    dates, moteur, poids, provenance, essieux, châssis, état, emplacement, structure utilisatrice.
  - `source` garde la ligne d'origine telle qu'importée ; `odoo_id` est réservé à la future liaison Odoo.
  - Le kilométrage devient facultatif : le premier relevé d'un chauffeur fixera la valeur de départ.
  - Types de véhicules élargis : leger, bus, engin, installation.

  2. Utilisateurs
  - N° d'ordre, nom, prénoms, qualification, et `has_code` (indique si un code est défini, sans l'exposer).
*/

ALTER TABLE public.vehicles DROP CONSTRAINT IF EXISTS vehicles_vehicle_type_check;
ALTER TABLE public.vehicles ADD CONSTRAINT vehicles_vehicle_type_check
  CHECK (vehicle_type IN ('tracteur', 'porteur', 'leger', 'bus', 'engin', 'installation'));
ALTER TABLE public.vehicles ALTER COLUMN make DROP NOT NULL;
ALTER TABLE public.vehicles ALTER COLUMN model DROP NOT NULL;
ALTER TABLE public.vehicles ALTER COLUMN current_mileage DROP NOT NULL;
ALTER TABLE public.vehicles ALTER COLUMN current_mileage DROP DEFAULT;

ALTER TABLE public.trailers ADD COLUMN IF NOT EXISTS make text;
ALTER TABLE public.trailers ADD COLUMN IF NOT EXISTS model text;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['vehicles', 'trailers'] LOOP
    EXECUTE format($f$
      ALTER TABLE public.%I
        ADD COLUMN IF NOT EXISTS fleet_no integer,
        ADD COLUMN IF NOT EXISTS category text,
        ADD COLUMN IF NOT EXISTS type_label text,
        ADD COLUMN IF NOT EXISTS card_model text,
        ADD COLUMN IF NOT EXISTS first_registration_date date,
        ADD COLUMN IF NOT EXISTS registration_date date,
        ADD COLUMN IF NOT EXISTS engine_number text,
        ADD COLUMN IF NOT EXISTS engine_power numeric,
        ADD COLUMN IF NOT EXISTS empty_weight_kg integer,
        ADD COLUMN IF NOT EXISTS payload_kg integer,
        ADD COLUMN IF NOT EXISTS origin text,
        ADD COLUMN IF NOT EXISTS axle_count smallint,
        ADD COLUMN IF NOT EXISTS chassis_number text,
        ADD COLUMN IF NOT EXISTS condition_status text
          CHECK (condition_status IN ('operationnel', 'en_panne', 'a_vendre', 'en_panne_a_vendre')),
        ADD COLUMN IF NOT EXISTS location text,
        ADD COLUMN IF NOT EXISTS structure text,
        ADD COLUMN IF NOT EXISTS source jsonb NOT NULL DEFAULT '{}'::jsonb,
        ADD COLUMN IF NOT EXISTS odoo_id integer
    $f$, t);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (chassis_number) WHERE chassis_number IS NOT NULL', t || '_chassis_idx', t);
  END LOOP;
END $$;

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS employee_no text UNIQUE,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS first_names text,
  ADD COLUMN IF NOT EXISTS qualification text,
  ADD COLUMN IF NOT EXISTS odoo_id integer,
  ADD COLUMN IF NOT EXISTS has_code boolean GENERATED ALWAYS AS (code_hash IS NOT NULL) STORED;

GRANT SELECT (employee_no, last_name, first_names, qualification, odoo_id, has_code) ON public.users TO authenticated;
GRANT INSERT (employee_no, last_name, first_names, qualification) ON public.users TO authenticated;
GRANT UPDATE (employee_no, last_name, first_names, qualification) ON public.users TO authenticated;
