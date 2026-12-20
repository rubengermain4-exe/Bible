# Configurer Supabase

Cette première version utilise directement Supabase Auth et Supabase PostgreSQL. Aucun identifiant de projet n’ayant été fourni, l’application démarre en mode invité et désactive les formulaires de compte jusqu’à la configuration. Elle ne fabrique pas de compte de démonstration.

## Étapes

1. Créez un projet Supabase. Dans **Project Settings → API**, relevez l’URL du projet et sa clé publique `anon`/`publishable` (jamais la clé `service_role`).
2. Pour le développement local, copiez `.env.example` vers `.env.local` et renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Redémarrez Vite après modification.
3. Appliquez dans l'ordre les migrations `202612200001_profiles_preferences.sql` puis `202612200002_user_favorites.sql` dans Supabase (éditeur SQL du tableau de bord, ou CLI après initialisation et association du projet).
4. Dans la configuration Auth de Supabase, activez l’inscription e-mail/mot de passe, définissez l’URL du site et ajoutez les URL de redirection utilisées (local, aperçu et URL publiée) avec le chemin `/auth`.
5. Pour Google : dans **Authentication → Providers → Google**, activez Google et renseignez le **Client ID** et le **Client Secret** créés dans Google Cloud Console. Dans Google Cloud, ajoutez comme URI de redirection autorisée l’URL de rappel affichée par Supabase (format `https://<project-ref>.supabase.co/auth/v1/callback`). Dans Supabase, conservez l’URL de votre site et les URL autorisées de l’application terminées par `/auth`.
6. Dans **Authentication → URL Configuration**, définissez l'URL du site et autorisez l'URL exacte de l'application suivie de `/auth` comme URL de redirection. Le lien de récupération renvoie vers `/auth`, où l'utilisateur peut choisir son nouveau mot de passe.
7. Pour un déploiement, définissez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans l’environnement runtime du conteneur. `server.mjs` les injecte dans le document HTML au démarrage. Seules ces valeurs client publiques sont exposées au navigateur; ne fournissez jamais de clé privilégiée.
8. Testez l’inscription, la connexion et la récupération avec un compte contrôlé. La confirmation et le courriel de récupération dépendent de la configuration Auth/SMTP du projet Supabase.

## Portée des données

La migration crée `profiles` et `user_preferences`, ajoute les politiques RLS d'accès individuel et crée automatiquement un profil à l'inscription. Elle répare également les profils des comptes existants. Le client peut uniquement insérer ou modifier la ligne dont l'identifiant correspond à `auth.uid()`. Les formulaires ne sont pas utilisables tant que la configuration Supabase n’est pas présente.

Les favoris en mode invité sont enregistrés localement. À la connexion, ils sont fusionnés avec les favoris du compte puis synchronisés dans `user_favorites`. Les réglages de thème et d’objectif sont synchronisés dans `user_preferences`. Le dernier livre et chapitre consultés sont enregistrés localement et synchronisés dans `user_reading_progress` pour reprendre la lecture sur un autre appareil. Les notes et les plans de lecture ne sont pas encore implémentés.
