# Project memory

## Product intent & audience

- **Parc Control** : application de gestion de parc automobile (flotte) avec trois profils utilisateurs : chauffeur, agent de sécurité, administrateur.
- Fonctionnalités livrées (prototype) :
  - Connexion de démonstration par rôle (sélection de rôle, sans authentification réelle).
  - Écran chauffeur : mission courante, saisie kilométrage, niveau gasoil, pointage par photo, demande de sortie de véhicule.
  - Écran sécurité : gestion des sorties et retours, recherche, confirmation à deux étapes.
  - Tableau de bord admin : compteurs, liste des missions, parc roulant, alertes.
- PWA installable, mode hors ligne simulé.

## Brand personality & voice

- Contexte opérationnel/terrain : ton fonctionnel et clair, orienté utilisation rapide par des chauffeurs et agents.
- Interface en français.

## Visual design & UX direction

- Interface responsive, adaptée à l'usage mobile sur le terrain.
- Flux de sécurité avec confirmation en deux étapes (pattern à conserver pour les actions sensibles).
- Pointage photo comme moyen de preuve visuel.

## Decisions, constraints & rationale

- Stack : Vite + React.
- Backend : Supabase avec 3 migrations déjà en place — rôles, historique protégé, stockage photo privé (sécurité au niveau base).
- Authentification prévue par téléphone/code (à brancher) — garder les références d'authentification et le stockage sécurisé ; ne jamais stocker de codes ou identifiants dans le code ou la mémoire.
- File d'attente hors ligne prévue via IndexedDB.
- Retours audio prévus via fichiers audio.

## Open questions & assumptions

- Données actuellement fictives ; reste à brancher :
  - Connexion réelle par téléphone/code.
  - Synchronisation effective avec Supabase.
  - File IndexedDB pour le mode hors ligne réel.
  - Fichiers audio.
- À confirmer : règles précises par rôle côté UI (permissions visibles), volumétrie du parc, stratégie de résolution de conflit pour la synchro hors ligne.