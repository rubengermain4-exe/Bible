# Revue et modifications

## Lecteur biblique
- Catalogue de 66 livres (39 Ancien Testament, 27 Nouveau Testament) avec nombres de chapitres.
- Interface de lecture avec sélection du livre et du chapitre, navigation précédent/suivant.
- Format d'importation local des textes Louis Segond 1910 via fichiers USFM d'eBible.org.
- Le lecteur ne présente aucun texte inventé : tant que le corpus USFM n'a pas été importé, il affiche une instruction explicite.
- Voir `BIBLE_IMPORT.md` pour importer les versets complets.

## Correctifs compilation Cloudflare
- Remplacement de la chaîne `PromiseLike.then(...).catch(...)` dans `AuthContext.tsx` par une fonction `async` avec `try/catch/finally`.
- L'import `supabase` inutilisé signalé dans `Pages.tsx` n'est pas présent dans cette version.
- Activation de `resolveJsonModule` pour charger le fichier de corpus généré.

## Validation
- Vérification syntaxique TypeScript/TSX : OK sur `AuthContext.tsx`, `Pages.tsx` et `bibleBooks.ts`.
- `node --check scripts/import-usfm.mjs` : OK.
- Le build complet `tsc -b && vite build` n'a pas été exécuté : les dépendances du projet ne sont pas installées dans cet environnement.
- Important : le catalogue des livres et le lecteur sont intégrés, mais les 31 000+ versets ne sont pas encore embarqués. Il faut télécharger le corpus officiel USFM et lancer `pnpm bible:import` comme indiqué dans `BIBLE_IMPORT.md`.
