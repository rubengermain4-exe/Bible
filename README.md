# Bible by Clover

**Une application de lecture et d’étude biblique pour Windows.**

Bible by Clover est une application de bureau gratuite et open source qui propose une interface de lecture de la Bible Louis Segond 1910, des outils personnels d’étude et, en option, un compte pour synchroniser certaines données.

- **Système cible :** Windows 10/11, x64
- **Version actuelle du projet :** 0.1.0
- **Licence du code :** MIT (voir [`LICENSE`](LICENSE))
- **Collection :** Clover Collection

## Fonctionnalités

### Lecture biblique

- Corpus Louis Segond 1910 intégré.
- 66 livres, 1 189 chapitres et 31 170 versets.
- Navigation par livre et chapitre.
- Recherche dans le texte biblique.
- Verset du jour.
- Mode plein écran du lecteur.
- Taille du texte ajustable et menu contextuel des versets.

### Étude personnelle

- Favoris bibliques.
- Notes liées aux versets.
- Surlignage avec plusieurs couleurs.
- Marquage des chapitres lus.
- Objectif quotidien et statistiques de lecture.
- Plans de lecture guidés avec progression locale.

### Compte facultatif

- Mode invité utilisable sans compte.
- Authentification par e-mail et mot de passe.
- Connexion Google, si OAuth est configuré dans Supabase.
- Profil et préférences utilisateur.
- Synchronisation Supabase des données prises en charge par l’application : profil, préférences, favoris et dernière position de lecture.

Les notes, surlignages et plans de lecture sont actuellement stockés localement et ne sont pas synchronisés entre appareils.

### Paramètres et mises à jour

- Thème clair ou sombre.
- Objectif quotidien personnalisable.
- Vérification manuelle des versions GitHub depuis les paramètres.
- Aucun téléchargement ni aucune installation de mise à jour ne se déclenche automatiquement.

## Captures d’écran

Les captures d’écran seront ajoutées ici au fil du développement.

## Télécharger l’application

Les installateurs Windows sont publiés dans la section [GitHub Releases](https://github.com/rubengermain4-exe/Bible/releases).

Téléchargez le fichier `.exe` correspondant à Windows x64, puis lancez-le pour installer l’application. Windows peut afficher un avertissement SmartScreen pour une application qui ne possède pas encore une réputation de téléchargement suffisante ou une signature reconnue.

## Prérequis de développement

- Node.js 22 ou version compatible avec les dépendances du projet.
- pnpm 11.25.0 (version déclarée dans `package.json`).
- Rust stable.
- Microsoft C++ Build Tools et le SDK Windows pour compiler la cible Tauri MSVC.

## Installation locale

```bash
git clone https://github.com/rubengermain4-exe/Bible.git
cd Bible
pnpm install
```

Créer un fichier `.env` à la racine si les fonctions Supabase doivent être activées :

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Sans ces variables, l’application reste utilisable en mode invité. Ne placez jamais une clé `service_role` ou un secret serveur dans les variables `VITE_`.

Démarrer l’interface web de développement :

```bash
pnpm dev
```

Construire et vérifier le frontend :

```bash
pnpm build
```

Lancer les tests :

```bash
pnpm test
```

## Construire l’application Windows

Installer les dépendances, puis exécuter :

```bash
pnpm install
pnpm build
pnpm dlx @tauri-apps/cli@2 build --bundles nsis --target x86_64-pc-windows-msvc
```

L’installateur NSIS est généré dans :

```text
src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/
```

Le dépôt contient également un workflow GitHub Actions dans `.github/workflows/release-windows.yml` pour compiler l’installateur et publier un artefact / une release selon sa configuration.

## Configuration Supabase

Pour activer les comptes et la synchronisation :

1. Créez un projet Supabase.
2. Ajoutez les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans `.env` pour le développement et dans les secrets de l’environnement de build.
3. Exécutez les migrations SQL présentes dans `supabase/migrations/` dans l’ordre.
4. Configurez les URL de redirection de l’authentification Supabase.
5. Activez le fournisseur Google dans Supabase et configurez les identifiants OAuth Google si vous souhaitez proposer cette méthode de connexion.

Consultez [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md) pour les détails disponibles.

## Confidentialité

La connexion est facultative. Certaines données restent sur l’appareil ; les données de compte prises en charge sont traitées par Supabase. L’application contacte GitHub uniquement lorsque l’utilisateur lance la vérification manuelle des mises à jour.

Consultez la [politique de confidentialité](PRIVACY.md).

## Structure du projet

```text
.
├── .github/workflows/       # Automatisation GitHub Actions
├── public/                  # Ressources statiques
├── src/
│   ├── components/          # Coquille et composants d’interface
│   ├── contexts/            # Authentification, favoris, préférences
│   ├── data/                # Corpus biblique et métadonnées des livres
│   ├── lib/                 # Supabase, stockage local et étude
│   └── pages/               # Pages de l’application
├── src-tauri/               # Application desktop Tauri 2
├── supabase/migrations/     # Schéma et règles RLS
├── PRIVACY.md               # Politique de confidentialité
└── README.md
```

## Limites connues

- Les notes, surlignages, statistiques locales et plans de lecture ne sont pas encore synchronisés avec un compte.
- Les fonctions Amis et Classement sont des sections préparatoires et ne proposent pas encore de service communautaire actif.
- La disponibilité de Google OAuth dépend de la configuration du projet Supabase.
- La signature numérique Windows et la réputation SmartScreen dépendent du processus de signature et de la distribution.

## Licence

Le code source du projet est distribué sous licence MIT. Consultez [`LICENSE`](LICENSE).

La licence du code ne s’étend pas automatiquement aux textes bibliques, polices, bibliothèques ou ressources tierces éventuellement intégrés. Chaque ressource conserve sa propre licence.

## Auteur

**Ruben Germain**  
Développé dans le cadre de **Clover Collection**.

Dépôt : https://github.com/rubengermain4-exe/Bible
