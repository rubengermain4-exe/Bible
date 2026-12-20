# Configurer Supabase

Cette première version utilise directement Supabase Auth et Supabase PostgreSQL. Aucun identifiant de projet n’ayant été fourni, l’application démarre en mode invité et désactive les formulaires de compte jusqu’à la configuration. Elle ne fabrique pas de compte de démonstration.

## Étapes

1. Créez un projet Supabase. Dans **Project Settings → API**, relevez l’URL du projet et sa clé publique `anon`/`publishable` (jamais la clé `service_role`).
2. Pour le développement local, copiez `.env.example` vers `.env.local` et renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Redémarrez Vite après modification.
3. Appliquez `supabase/migrations/202612200001_profiles_preferences.sql` dans Supabase (éditeur SQL du tableau de bord, ou CLI après initialisation et association du projet).
4. Dans la configuration Auth de Supabase, activez l’inscription e-mail/mot de passe, définissez l’URL du site et ajoutez les URL de redirection utilisées (local, aperçu et URL publiée) avec le chemin `/auth`.
5. Dans **Authentication → URL Configuration**, définissez l'URL du site et autorisez l'URL exacte de l'application suivie de `/auth` comme URL de redirection. Le lien de récupération renvoie vers `/auth`, où l'utilisateur peut choisir son nouveau mot de passe.\n6. Pour un déploiement, définissez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans l’environnement runtime du conteneur. `server.mjs` les injecte dans le document HTML au démarrage. Seules ces valeurs client publiques sont exposées au navigateur; ne fournissez jamais de clé privilégiée.
6. Testez l’inscription, la connexion et la récupération avec un compte contrôlé. La confirmation et le courriel de récupération dépendent de la configuration Auth/SMTP du projet Supabase.

## Portée des données

La migration crée `profiles` et `user_preferences`, ajoute les politiques RLS d'accès individuel et crée automatiquement un profil à l'inscription. Elle répare également les profils des comptes existants. Le client peut uniquement insérer ou modifier la ligne dont l'identifiant correspond à `auth.uid()`. Les formulaires ne sont pas utilisables tant que la configuration Supabase n’est pas présente.

Les favoris et préférences en mode invité sont enregistrés dans le stockage local du navigateur et ne sont pas envoyés à Supabase. Les réglages de thème et d’objectif d’un compte connecté sont synchronisés sur `user_preferences`; les erreurs de synchronisation sont signalées dans les paramètres.
