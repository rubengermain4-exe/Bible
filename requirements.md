# Exigences — Bible, Clover Collection (étape 1)

## Produit

Créer une application web française soignée et responsive de la collection Clover. Elle doit offrir un mode invité et une préparation explicite à Supabase Auth et PostgreSQL. Aucun faux compte ni aucune activité personnelle fictive ne doivent apparaître.

## Fonctionnalités livrées

- Navigation vers Accueil, Lire la Bible, Recherche, Plans de lecture, Favoris, Notes, Amis, Classement, Profil et Paramètres.
- Accueil : verset réellement référencé (Louis Segond 1910), reprise de lecture explicitement vide, objectif et activité non enregistrés, série non calculée, plans vides, favoris locaux réels et communauté en préparation.
- Recherche dans la collection d’extraits bibliques incluse, sans prétendre interroger toute la Bible.
- Favoris utilisables et persistants localement en mode invité.
- Thème clair/sombre immédiat, mémorisé sur l’appareil; objectif quotidien réglable et mémorisé.
- Pages temporaires clairement marquées pour les modules hors périmètre.
- Authentification réelle par Supabase lorsque configurée : inscription, connexion, récupération de mot de passe, changement d’état de session et déconnexion; aucun contournement de développement.
- Fondations SQL pour profil et préférences, avec RLS par utilisateur.

## Contraintes

- Le lecteur avancé et le classement réel ne sont pas dans cette étape.
- Les clés Supabase ne sont pas fournies : tant qu’elles manquent, les actions d’authentification sont désactivées avec une explication visible; le mode invité fonctionne.
- L’aperçu du classement et les données personnelles affichent des états vides explicites, jamais des données de démonstration.
- Les préférences/favoris invités vivent dans le navigateur; ils ne sont pas synchronisés entre appareils.
