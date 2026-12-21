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

- Lot 1 : architecture, connexion réelle par code (blocage après 5 erreurs), rôles.
- Lot 2 : missions lues depuis la vue `mission_board` avec mise à jour en direct ; la sécurité confirme sorties et retours (table `gate_events`, statut mis à jour par un trigger qui refuse les transitions invalides) ; l'administrateur valide les missions prévues.
- Pas encore fait : création de mission dans l'appli (à saisir en base pour l'instant), demande de sortie du chauffeur, pointage photo, file hors ligne, audio, lecture automatique des photos.
- Le pointage du chauffeur est une démonstration jusqu'au lot 3. Les pages Parc roulant et Alertes sont vides volontairement.
