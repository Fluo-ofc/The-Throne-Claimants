# Forumly, liaison du compte TTC

Ce dossier contient le backend et l'interface de liaison du profil Searys (TTC, profil u8).

## État

- L'interface Forumly contient maintenant le panneau de connexion Searys.
- Le backend génère un code valable 20 minutes.
- La preuve est vérifiée à partir d'un message public où la signature Searys apparaît.
- Le backend accepte uniquement le profil TTC `/u8`.
- Aucun mot de passe ni cookie Forumactif n'est demandé.

La connexion ne sera utilisable qu'après le déploiement Cloudflare et la configuration de son adresse dans le panneau Forumly.

## Déploiement Cloudflare

À faire depuis le dossier `forumly/backend` sur votre ordinateur.

1. Créez un compte Cloudflare et installez Node.js.
2. Ouvrez un terminal dans ce dossier.
3. Installez Wrangler : `npm install -g wrangler`.
4. Connectez-vous : `wrangler login`.
5. Créez la base : `wrangler d1 create forumly-ttc-link`.
6. Copiez le `database_id` retourné dans `wrangler.toml`, à la place de `A_REMPLACER_PAR_ID_D1`.
7. Créez la table : `wrangler d1 execute forumly-ttc-link --remote --file=schema.sql`.
8. Déployez : `wrangler deploy`.
9. Cloudflare affichera une adresse se terminant par `.workers.dev`.

Dans Forumly, ouvrez Gestion du forum, puis Connexion Forumactif. Collez cette adresse dans « Adresse du service de connexion ».

## Connexion de Searys

1. Dans Forumly, cliquez sur « Commencer la connexion ».
2. Copiez le code généré.
3. Connectez-vous à TTC avec le compte Searys.
4. Dans Profil, onglet Signature, ajoutez temporairement le code, par exemple `FORUMLY-1234ABCD`.
5. Publiez un message dans un sujet public où les signatures sont visibles.
6. Copiez l'URL de ce message et collez-la dans Forumly.
7. Cliquez sur « Vérifier le compte Searys ».
8. Une fois la vérification réussie, retirez le code de votre signature.

Le message doit être accessible aux invités et afficher la signature. Si TTC masque les signatures aux invités, la preuve échouera.

## Routes du service

- `GET /api/health`
- `POST /api/link/start`
- `POST /api/link/verify`
- `GET /api/link/status`

## Limites

Ce prototype vérifie le contrôle du profil Searys depuis ce navigateur. Il ne constitue pas encore un système de comptes Forumly sécurisé pour plusieurs membres. Il ne lit pas les RP privés et ne crée pas encore de notifications. Une authentification Forumly réelle, des limites de requêtes et une méthode autorisée de lecture des sujets privés restent nécessaires avant une ouverture à d'autres utilisateurs.
