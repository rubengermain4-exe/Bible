# Architecture — Bible, Clover Collection

## Direction produit et design

Trois directions distinctes ont été envisagées : étude éditoriale crème et encre (p = 0,05), bibliothèque contemporaine en bleu nuit et laiton (p = 0,04), carnet de méditation aux teintes de pierre (p = 0,03). La direction retenue combine l’éditorial crème/encre à une signature bleu nuit et or doux, conformément au brief.

- **Mouvement** : édition littéraire contemporaine — une bibliothèque de lecture calme plutôt qu’un tableau de bord SaaS.
- **Principes** : hiérarchie typographique lisible; espaces généreux; actions explicites; aucune statistique personnelle inventée.
- **Couleurs** : ivoire, crème et anthracite en mode clair; bleu nuit profond et noir en mode sombre; or patiné pour guider le regard sans dominer.
- **Mise en page** : rail de navigation latéral stable, zone de contenu éditoriale aérée et composition en deux colonnes qui devient une seule colonne sur mobile.
- **Signatures** : marque Clover en pétales géométriques, références bibliques en petite capitale et accent doré fin sur les actions principales.
- **Interactions** : retour visuel immédiat, boutons étiquetés, préférences mémorisées localement en invité; les fonctions distantes restent indisponibles avant configuration Supabase.
- **Animations** : transitions d’opacité/décalage très courtes, sans mouvement continu; respect de `prefers-reduced-motion`.
- **Typographie** : sans-serif système pour navigation et contrôles, empattements de lecture pour les citations et titres éditoriaux.
- **Essence de marque** : un espace de lecture biblique recueilli, clair et personnel; personnalité : sereine, soignée, honnête.
- **Voix** : chaleureuse, précise, sans pression. Exemples : « Un instant pour la Parole. » / « Votre lecture commencera ici. »
- **Marque** : le mot Bible accompagné d’un trèfle à quatre pétales abstrait, construit en SVG.
- **Couleur signature** : or doux, utilisé avec parcimonie.

## Architecture technique

- **Client** : React + TypeScript strict, Vite, Tailwind CSS v4, Lucide React, Framer Motion et React Router.
- **Structure** : `src/components` (shell et navigation), `src/pages` (vues), `src/contexts` (session, préférences, favoris), `src/data` (extraits bibliques), `src/lib` (client Supabase et utilitaires).
- **Authentification** : Supabase Auth client-side, activée seulement avec `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`; aucune identité invitée simulée. L’invité utilise l’interface sans session.
- **Données** : migration PostgreSQL dans `supabase/migrations`; tables `profiles` et `user_preferences`, isolées par RLS. Aucun secret service-role dans le navigateur.
- **Persistance invité** : thème, objectif quotidien et favoris sur l’appareil via `localStorage`. Les favoris du navigateur ne sont pas présentés comme une synchronisation cloud.
- **Runtime** : Vite sur le port 3000, aperçu géré par Manus; routes client consignées dans `public/manus-routes.json`.
- **Limites assumées** : le lecteur avancé, les données complètes des Écritures, les notes, les plans et les fonctionnalités sociales ne sont pas implémentés dans cette étape.
