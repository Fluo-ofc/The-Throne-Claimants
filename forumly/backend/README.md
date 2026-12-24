# Forumly, liaison du compte TTC

Ce dossier contient le Worker Cloudflare de liaison du profil Searys (TTC, profil u8).

## Configuration

- Nom du Worker : `the-throne-claimants`
- Base D1 : `forumly-db`
- Binding D1 : `DB`
- Configuration : `wrangler.toml`

L'identifiant de la base D1 est déjà renseigné. Ne recréez pas la base.

## Déploiement automatique depuis GitHub

Le dépôt contient le workflow `.github/workflows/deploy-forumly-worker.yml`. Il déploie automatiquement le Worker à chaque modification de `forumly/backend/` sur la branche `main`.

Pour autoriser ce déploiement, ajoutez deux secrets dans GitHub :

1. Ouvrez le dépôt GitHub, puis Settings.
2. Dans Secrets and variables, ouvrez Actions.
3. Cliquez sur New repository secret.
4. Ajoutez `CLOUDFLARE_API_TOKEN`, avec un jeton Cloudflare autorisé à modifier les Workers.
5. Ajoutez `CLOUDFLARE_ACCOUNT_ID`, avec l'identifiant du compte Cloudflare.

Après l'ajout des secrets, ouvrez l'onglet Actions du dépôt et lancez le workflow « Deploy Forumly Worker » avec Run workflow. Les prochains changements sur `forumly/backend/` seront déployés automatiquement.

## Vérification

L'adresse du service est :

`https://the-throne-claimants.christa-vanaerschot-pro.workers.dev`

Ouvrez cette adresse avec `/api/health` à la fin. Une réponse JSON contenant `"ok":true` confirme que le Worker répond.

## Routes disponibles

- `GET /api/health`
- `POST /api/link/start`
- `POST /api/link/verify`
- `GET /api/link/status`

## Liaison Searys

Dans Forumly, ouvrez Gestion du forum, puis Connexion Forumactif. L'adresse du service est préremplie. La liaison demande un code temporaire dans la signature Forumactif et un message public où cette signature apparaît.

## Limites actuelles

Cette liaison est un prototype limité au profil Searys et au navigateur utilisé. Elle ne constitue pas encore un système de comptes Forumly multi-utilisateurs. Elle ne lit pas les RP privés et ne crée pas encore de notifications. La vérification du profil doit être renforcée avant une ouverture à d'autres membres.
