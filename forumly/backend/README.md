# Forumly, liaison du compte TTC

Ce dossier contient le Worker Cloudflare et la liaison expérimentale du profil Searys (TTC, profil u8).

## Ressources configurées

- Worker : `forumly-auth`
- Base D1 : `forumly-db`
- Binding D1 : `DB`
- Fichier de configuration : `wrangler.toml`
- Schéma SQL : `schema.sql`

L'identifiant D1 est déjà renseigné dans `wrangler.toml`. Ne recréez pas la base.

## Déploiement depuis GitHub avec Cloudflare

Le dépôt contient plusieurs projets. Le Worker doit utiliser uniquement le sous-dossier `forumly/backend`.

Dans Cloudflare, dans les paramètres de build du Worker connecté au dépôt :

1. Repository : `Fluo-ofc/The-Throne-Claimants`.
2. Production branch : `main`.
3. Root directory (répertoire racine) : `forumly/backend`.
4. Build command : laisser vide.
5. Deploy command : `npx wrangler deploy`.

Le fichier `wrangler.toml` se trouve dans ce répertoire. Il indique le nom du Worker, le fichier d'entrée et le binding D1.

Si le Worker est déjà créé, vérifiez que son nom est exactement `forumly-auth` et que son binding D1 utilise la variable `DB` associée à `forumly-db`.

Après le déploiement, l'adresse du Worker doit ressembler à :

`https://forumly-auth.<votre-sous-domaine>.workers.dev`

Testez ensuite cette adresse en ajoutant `/api/health`. Le service doit répondre avec un JSON contenant `"ok":true`.

## Connexion de Searys

1. Dans Forumly, ouvrez Gestion du forum, puis Connexion Forumactif.
2. Collez l'adresse du Worker dans « Adresse du service de connexion ».
3. Cliquez sur « Commencer la connexion ».
4. Copiez le code généré.
5. Connectez-vous à TTC avec le compte Searys.
6. Dans Profil, onglet Signature, ajoutez temporairement le code.
7. Publiez un message dans un sujet public où les signatures sont visibles.
8. Copiez l'URL de ce message et collez-la dans Forumly.
9. Cliquez sur « Vérifier le compte Searys ».
10. Une fois la vérification réussie, retirez le code de votre signature.

Le message doit être accessible publiquement et afficher la signature.

## Routes du service

- `GET /api/health`
- `POST /api/link/start`
- `POST /api/link/verify`
- `GET /api/link/status`

## Limites actuelles

Cette liaison est un prototype limité au profil Searys et au navigateur utilisé. Elle ne constitue pas encore un système de comptes Forumly multi-utilisateurs. Elle ne lit pas les RP privés et ne crée pas encore de notifications. La vérification du profil doit encore être renforcée avant une ouverture à d'autres membres.
