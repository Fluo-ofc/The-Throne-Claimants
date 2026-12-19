# The Throne Claimants

Projet d'outils web indépendants pour le forum Forumactif The Throne Claimants (TTC).

## Course de Noël

La page principale est `index.html`. Elle charge automatiquement :

- `assets/css/course.css` : identité visuelle et animations.
- `assets/js/race.js` : tirage déterministe, classement et bouton Recommencer.
- `integration/forumactif.html` : exemple d'intégration dans un message Forumactif.

## Résultat identique pour tous les visiteurs

L'adresse de la course doit contenir l'identifiant unique du message Forumactif dans le paramètre `post`.

Exemple :

```
https://fluo-ofc.github.io/The-Throne-Claimants/?post=123456
```

Le script transforme cet identifiant en graine pseudo-aléatoire. Le résultat est calculé une seule fois au chargement. Le bouton Recommencer relance uniquement les animations et conserve les mêmes durées, le même classement et le même gagnant.

Chaque nouvelle publication doit utiliser son propre identifiant Forumactif. Ne réutilisez pas le même identifiant pour deux courses différentes.

## Installation GitHub Pages

1. Ouvrir Settings dans le dépôt GitHub.
2. Aller dans Pages.
3. Dans Build and deployment, choisir Deploy from a branch.
4. Choisir la branche `main` et le dossier `/ (root)`.
5. Enregistrer et attendre la publication.
6. Tester l'URL GitHub Pages avec un identifiant de publication.

URL prévue : https://fluo-ofc.github.io/The-Throne-Claimants/

## Intégration dans Forumactif

Copier le contenu de `integration/forumactif.html` dans le message et remplacer `123456` par l'identifiant réel de la publication.

Forumactif doit autoriser les iframes dans les messages. Si l'éditeur supprime la balise iframe, il faudra activer ou adapter les permissions HTML correspondantes dans le panneau d'administration.

## Limites

- Le tirage est pseudo-aléatoire et déterministe, pas un tirage cryptographique.
- L'identifiant `post` doit être unique et identique chez tous les visiteurs.
- La page est statique : elle ne stocke aucune donnée sur un serveur.
- Les visiteurs ne peuvent pas modifier le résultat en cliquant sur Recommencer.
- Les illustrations de rennes sont actuellement représentées par des emojis. Des illustrations PNG/SVG pourront être ajoutées ensuite dans `assets/images/`.
