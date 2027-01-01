# PARC CONTROL — étape 1

PWA d'entrées, sorties et pointages. React + TypeScript + Vite, Supabase.

## Structure

```
src/
  app/            coque de l'application (AppShell)
  components/     composants partagés (Header, LanguageModal, EmptyState)
  features/
    auth/         connexion par code, AuthProvider
    driver/       espace chauffeur
    security/     espace sécurité
    admin/        espace administration
  lib/            client Supabase, types, formatage, données de démo
  styles/         feuille de style globale
supabase/
  migrations/     schéma, droits, stockage
  functions/      pin-login, set-pin (Edge Functions)
```

## Démarrage

1. `cp .env.example .env` puis renseigner l'URL et la clé `anon` du projet Supabase.
2. Appliquer les migrations (`supabase db push`).
3. Déployer : `supabase functions deploy pin-login set-pin`.
4. Créer le premier administrateur : ajouter une ligne dans `users` (téléphone en chiffres seuls, rôle `admin`, `code_hash` obtenu avec `deno run scripts/hash-pin.ts 1234`). Les autres codes se définissent ensuite avec `set-pin`.
5. `npm install && npm run dev`.

## État

- Lot 1 : architecture, connexion par code (blocage après 5 erreurs), rôles.
- Lot 2 : missions en direct ; la sécurité confirme sorties et retours (trigger qui refuse les transitions invalides) ; l'administrateur valide.
- Lot 3 : l'administrateur crée utilisateurs (avec code), véhicules, remorques, affectations et missions depuis l'appli. La base refuse deux missions actives pour le même chauffeur, véhicule ou remorque.
- Lot 4 : import et export Excel (flotte, conducteurs, missions), champs complets de la flotte conservés pour la future liaison Odoo, génération des codes en masse, recherche, kilométrage initial fixé au premier relevé.
- À faire : demande de sortie imprévue, pointage photo avec GPS, lecture du kilométrage, file hors ligne, audio, alertes, péages, chefs de chantier.
- Les suppressions sont volontairement impossibles depuis l'appli (traçabilité) : on désactive.
