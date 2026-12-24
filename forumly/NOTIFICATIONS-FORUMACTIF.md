# Forumly - Liaison Forumactif et notifications RP

## Objectif

Permettre à chaque membre de relier son compte Forumactif à son compte Forumly afin de suivre les réponses dans les sujets RP auxquels il a accès, puis de recevoir une notification dans Forumly.

Première cible : The Throne Claimants (TTC).
Le système devra ensuite pouvoir fonctionner avec d'autres forums Forumactif.

## Parcours envisagé pour le membre

1. Dans les paramètres de son forum sur Forumly, le membre choisit « Connecter mon compte Forumactif ».
2. Forumly crée un code de liaison temporaire, aléatoire, à usage unique et associé au compte Forumly connecté.
3. Le membre ouvre TTC et publie ce code dans un emplacement de vérification prévu à cet effet, ou le saisit dans une page de liaison officielle si Forumactif permet cette vérification.
4. Un service serveur vérifie que le code a bien été publié par le compte Forumactif attendu et que ce compte est bien celui que le membre souhaite associer.
5. Le membre confirme les personnages Forumly qui lui appartiennent. Chaque personnage reste associé à son propre profil Forumactif.
6. Le code temporaire est invalidé. Forumly affiche le compte comme « lié ».

Le mécanisme exact de preuve de propriété doit être validé avant développement. Un simple nom de profil ou une URL de profil ne prouve pas à lui seul que le membre contrôle ce compte.

## Suivi des RP

Pour chaque RP suivi, conserver au minimum :
- l'URL du sujet Forumactif ;
- le personnage Forumly concerné ;
- le profil Forumactif de ce personnage ;
- le partenaire ou les partenaires ;
- le dernier message connu (identifiant ou URL, auteur, date) ;
- le tour actuel : « Moi » ou « Partenaire » ;
- la date de dernière vérification.

Lorsqu'un nouveau message est détecté :
1. Identifier son auteur Forumactif.
2. Comparer cet auteur au profil Forumactif du personnage lié au RP.
3. Si l'auteur est le personnage du membre, passer le tour à « Partenaire ».
4. Si l'auteur est un partenaire, passer le tour à « Moi » et créer une notification pour le bon compte Forumly.
5. Ignorer les messages déjà traités pour éviter les doublons.

Prévoir les RP à plusieurs partenaires, les messages supprimés ou édités, les sujets verrouillés et les membres qui n'ont pas lié leur compte.

## Architecture nécessaire

- Un backend sécurisé pour les comptes Forumly, les codes temporaires, les associations et les notifications.
- Une tâche planifiée côté serveur pour vérifier les sujets suivis à intervalles raisonnables.
- Un adaptateur de lecture Forumactif qui respecte les droits d'accès du membre et les règles du service.
- Une base de données partagée. Ne pas utiliser localStorage comme source de vérité pour les comptes et les notifications.
- Une interface de notifications dans Forumly.
- Les notifications navigateur (Web Push) pourront être ajoutées en complément, après consentement explicite du membre.

GitHub Pages héberge uniquement l'interface statique. Il ne peut pas exécuter seul une surveillance périodique ni distribuer des notifications lorsque le membre a fermé l'application.

## Sécurité et limites

- Ne jamais demander ni stocker le mot de passe Forumactif du membre.
- Ne jamais demander au membre de copier ses cookies de session.
- Ne pas contourner les permissions des forums ou des catégories privées.
- Ne pas supposer que Forumactif propose OAuth ou une API publique donnant accès aux messages privés. Cette capacité doit être vérifiée.
- La liaison d'identité et l'autorisation de lecture sont deux choses distinctes. Même après liaison, le service doit prouver qu'il peut lire les sujets concernés avec une méthode autorisée.
- Si aucune méthode d'accès autorisée n'existe, proposer un mode manuel ou une intégration limitée aux contenus accessibles, sans prétendre fournir une synchronisation complète.

## Étapes de réalisation

1. Étudier les possibilités réelles de lecture des sujets TTC privés et les conditions d'utilisation de Forumactif.
2. Choisir et tester un mécanisme de liaison de compte qui prouve le contrôle du profil Forumactif.
3. Créer le backend et la base de données.
4. Ajouter l'écran de liaison et l'association des personnages.
5. Développer et tester la détection des nouveaux messages sur un sujet de test autorisé.
6. Ajouter la mise à jour automatique du tour Moi/Partenaire.
7. Ajouter les notifications dans l'application, puis les notifications navigateur facultatives.
8. Étendre le système aux autres forums configurés dans Forumly.

## État actuel

Cette fonctionnalité est une spécification de projet. Elle n'est pas encore activée.
Les champs de profil Forumactif et le choix de tour Moi/Partenaire déjà présents dans l'interface ne réalisent pas la liaison, la lecture automatique ou l'envoi de notifications.
