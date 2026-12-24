# Forumly, liaison du compte TTC (prototype)

Ce dossier contient le premier backend de liaison pour le personnage Searys.

## Ce que fait ce prototype

- Génère un code temporaire valable 20 minutes.
- Vérifie que le code apparaît dans une page de message public de TTC.
- Enregistre la vérification pour le navigateur qui a demandé le code.
- Refuse les URLs qui ne pointent pas vers the-throne-claimants.forumactif.com.

Il ne lit aucun RP privé, ne récupère aucun mot de passe ni cookie et ne fournit pas encore de notifications. Le code confirme uniquement que la personne a pu publier la preuve depuis le compte Forumactif associé.

## Déploiement Cloudflare nécessaire

1. Créer un compte Cloudflare.
2. Installer Wrangler : `npm install -g wrangler`.
3. Dans ce dossier, créer la base : `wrangler d1 create forumly-ttc-link`.
4. Copier le `database_id` retourné dans `wrangler.toml`.
5. Initialiser la table : `wrangler d1 execute forumly-ttc-link --remote --file=schema.sql`.
6. Déployer : `wrangler deploy`.
7. Copier l'adresse Worker retournée. Elle sera nécessaire pour activer le bouton dans l'interface Forumly.

## Routes

- `GET /api/health`
- `POST /api/link/start` avec `deviceId`, `characterId`, `profileUrl`
- `POST /api/link/verify` avec `challengeId`, `deviceId`, `proofUrl`
- `GET /api/link/status?challengeId=...&deviceId=...`

## Étape de vérification Searys

Quand l'interface sera branchée au Worker :

1. Lancer la liaison depuis Forumly.
2. Copier le code affiché.
3. Depuis le compte Searys, ajouter temporairement le code dans la signature du profil.
4. Publier un message dans un sujet public où la signature est affichée.
5. Copier l'URL de ce message dans Forumly et lancer la vérification.
6. Retirer le code de la signature après validation.

La signature doit être visible par les invités. Si TTC masque les signatures aux invités, cette méthode ne fonctionnera pas.

## Limites importantes

- Le Worker est un prototype. Il faut ajouter une authentification Forumly réelle, des limites de requêtes et une politique de confidentialité avant d'ouvrir la fonctionnalité à d'autres membres.
- Le `deviceId` identifie uniquement une installation du navigateur. Il ne remplace pas un compte utilisateur.
- La vérification dépend de la présence du code dans le HTML public du message. Certains réglages du forum ou protections anti-robot peuvent empêcher la lecture.
- Cette liaison ne donne aucun droit de lire des sujets privés. Une méthode autorisée distincte sera nécessaire pour les notifications RP.
