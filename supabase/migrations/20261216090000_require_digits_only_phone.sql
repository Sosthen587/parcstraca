/*
  # Téléphones normalisés

  1. Changement
  - Les numéros sont stockés en chiffres seuls (8 à 15), car la fonction `pin-login`
    compare le numéro saisi après avoir retiré espaces et signes.
*/
ALTER TABLE public.users
  ADD CONSTRAINT users_phone_digits_only CHECK (phone ~ '^[0-9]{8,15}$') NOT VALID;
