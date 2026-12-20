# Politique de confidentialité de Bible by Clover

**Dernière mise à jour : 20 décembre 2026**  
**Éditeur : Ruben Germain, développeur indépendant**  
**Contact :** utilisez l’adresse e-mail indiquée dans le dépôt GitHub du projet.

Cette politique décrit les données utilisées par Bible by Clover, une application de lecture et d’étude biblique pour Windows. Elle concerne l’application de bureau et les services en ligne qu’elle utilise.

## 1. Utilisation sans compte

Vous pouvez utiliser Bible by Clover sans créer de compte. Dans ce mode, l’application enregistre certaines informations dans le stockage local de l’application sur votre appareil, notamment :

- le thème et l’objectif quotidien ;
- les favoris bibliques ;
- les notes et les surlignages ;
- les chapitres marqués comme lus et les données locales de progression ;
- le dernier livre et le dernier chapitre consultés ;
- l’avancement de vos plans de lecture ;
- la date du dernier affichage du rappel de confidentialité.

Ces données locales ne sont pas envoyées à Supabase par les fonctions actuellement implémentées pour les notes, les surlignages et les plans de lecture. Elles peuvent être perdues si vous effacez les données de l’application, désinstallez l’application ou changez d’appareil.

## 2. Création et connexion à un compte

La création d’un compte est facultative. L’application utilise Supabase Auth pour gérer les sessions et propose une connexion par e-mail et mot de passe ainsi qu’une authentification Google lorsque cette option est activée dans la configuration du service.

Lorsqu’un compte est utilisé, les informations suivantes peuvent être traitées :

- l’identifiant du compte et l’adresse e-mail nécessaires à l’authentification ;
- le nom affiché et l’URL de l’image de profil, lorsqu’ils sont fournis par le fournisseur d’identité ;
- les préférences de thème et l’objectif quotidien ;
- les identifiants des versets ajoutés aux favoris ;
- le dernier livre et le dernier chapitre consultés.

Les données de profil, préférences, favoris et position de lecture sont gérées par les tables Supabase prévues dans le projet. Les notes, surlignages et plans de lecture restent enregistrés localement dans la version décrite par cette politique.

## 3. Services tiers

Bible by Clover s’appuie sur les services suivants :

- **Supabase** : authentification et stockage des données de compte décrites ci-dessus. Les données sont hébergées selon la configuration du projet Supabase ;
- **Google** : uniquement si vous choisissez la connexion Google. Google traite alors les informations conformément à ses propres règles de confidentialité ;
- **GitHub** : l’application contacte l’API publique GitHub lorsque vous cliquez sur « Vérifier les mises à jour » dans les paramètres. Cette vérification récupère les informations des versions publiées et leurs liens de téléchargement.

Les politiques de ces fournisseurs s’appliquent à leurs propres services. Consultez leurs sites officiels pour en savoir plus.

## 4. Finalités

Les données sont utilisées pour fournir les fonctions de l’application : conserver vos préférences, afficher vos favoris, restaurer votre dernière position de lecture, gérer votre compte et, pour les données prises en charge, synchroniser certaines informations entre appareils.

## 5. Partage et vente des données

Le projet ne prévoit pas de vendre les données personnelles ni de les utiliser à des fins publicitaires. Les données nécessaires aux fonctions en ligne sont transmises aux prestataires techniques mentionnés dans cette politique. Elles ne sont pas destinées à être rendues publiques.

## 6. Conservation et suppression

Les données locales restent sur votre appareil jusqu’à leur suppression par vous-même ou à la suppression des données de l’application. Les données liées au compte sont conservées dans le projet Supabase tant que le compte et les enregistrements correspondants existent, sous réserve des règles et sauvegardes du fournisseur.

Vous pouvez vous déconnecter depuis votre profil. La déconnexion ne supprime pas le compte ni les données déjà enregistrées côté serveur. Pour demander la suppression du compte et des données associées, contactez l’éditeur à l’adresse de contact publiée sur le dépôt GitHub. La suppression locale peut être effectuée en effaçant les données de l’application depuis Windows.

## 7. Sécurité

L’application utilise Supabase Auth pour les sessions. Les tables de profil, de préférences, de favoris et de progression prévues dans les migrations du projet utilisent des règles Row Level Security afin de limiter l’accès aux données au compte propriétaire. Aucun système informatique ne peut toutefois garantir une sécurité absolue.

## 8. Enfants

Bible by Clover n’est pas conçue pour collecter intentionnellement des informations personnelles auprès d’enfants. Les mineurs doivent utiliser les services en ligne avec l’autorisation et l’accompagnement d’un parent ou représentant légal lorsque la loi l’exige.

## 9. Modifications de cette politique

Cette politique peut être mise à jour lorsque les fonctionnalités, les services utilisés ou les obligations applicables évoluent. La date de dernière mise à jour sera modifiée en conséquence. L’application peut afficher un rappel de cette politique périodiquement.

## 10. Contact

Pour toute question relative à cette politique ou à vos données, contactez l’éditeur via les coordonnées publiées dans le dépôt : https://github.com/rubengermain4-exe/Bible.

---

Cette politique est un document d’information pour le projet. Elle ne remplace pas un avis juridique adapté aux pays dans lesquels l’application est distribuée.
