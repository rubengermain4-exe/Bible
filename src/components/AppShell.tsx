import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  Bookmark,
  Compass,
  Home,
  Megaphone,
  LogIn,
  Menu,
  Moon,
  NotebookPen,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePreferences } from '../contexts/PreferencesContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { EASE_EDITORIAL, SPRING_SILK } from './Motion';

type NavItem = { label: string; to: string; icon: LucideIcon; end?: boolean };
type NavGroup = { title: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    title: 'Lecture',
    items: [
      { label: 'Accueil', to: '/', icon: Home, end: true },
      { label: 'Lire la Bible', to: '/read', icon: BookOpen },
      { label: 'Recherche', to: '/search', icon: Search },
      { label: 'Annonce', to: '/plans', icon: Megaphone },
    ],
  },
  {
    title: 'Étude',
    items: [
      { label: 'Favoris', to: '/favorites', icon: Bookmark },
      { label: 'Notes', to: '/notes', icon: NotebookPen },
      { label: 'Progression', to: '/stats', icon: BarChart3 },
    ],
  },
  {
    title: 'Espace',
    items: [
      { label: 'Amis', to: '/friends', icon: Users },
      { label: 'Classement', to: '/leaderboard', icon: Trophy },
      { label: 'Profil', to: '/profile', icon: UserRound },
      { label: 'Paramètres', to: '/settings', icon: Settings },
    ],
  },
];

const routeMeta: Record<string, { label: string; sub: string }> = {
  '/': { label: 'Accueil', sub: 'Un espace pour lire, à votre rythme' },
  '/read': { label: 'Lecteur', sub: 'Louis Segond 1910 · 66 livres' },
  '/search': { label: 'Recherche', sub: 'Explorer les 31 170 versets' },
  '/plans': { label: 'Annonce', sub: 'Nouveautés et informations de Bible by Clover' },
  '/favorites': { label: 'Favoris', sub: 'Votre bibliothèque personnelle' },
  '/notes': { label: 'Notes', sub: 'Vos réflexions et annotations' },
  '/stats': { label: 'Progression', sub: 'Votre régularité de lecture' },
  '/friends': { label: 'Amis', sub: 'Espace communautaire' },
  '/leaderboard': { label: 'Classement', sub: 'Espace communautaire' },
  '/profile': { label: 'Profil', sub: 'Informations de compte' },
  '/settings': { label: 'Paramètres', sub: 'Apparence et préférences' },
  '/auth': { label: 'Compte', sub: 'Synchronisation Clover' },
};

function CloverMark() {
  return (
    <motion.span
      className="brand-emblem"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING_SILK}
    >
      <img
        className="clover-mark"
        src="/logo.png"
        alt="Bible by Clover"
        draggable={false}
      />
      <span className="brand-emblem-halo" aria-hidden="true" />
    </motion.span>
  );
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = usePreferences();
  const { user, profile, loading } = useAuth();
  const { ids } = useFavorites();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const isGoogleUser = Boolean(
    user &&
      (user.app_metadata?.provider === 'google' ||
        user.identities?.some((identity) => identity.provider === 'google')),
  );

  useEffect(() => {
    if (loading) return;
    if (!user || !isGoogleUser) {
      try {
        const lastSeen = Number(localStorage.getItem('clover-bible-privacy-last-seen-v1') || 0);
        if (!lastSeen || Date.now() - lastSeen >= 7 * 24 * 60 * 60 * 1000) setPrivacyOpen(true);
      } catch {
        setPrivacyOpen(true);
      }
    } else {
      setPrivacyOpen(false);
    }
  }, [loading, user?.id, isGoogleUser]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Global quick-search shortcut (Ctrl+K / Cmd+K)
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        navigate('/search');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  function dismissPrivacy() {
    try {
      localStorage.setItem('clover-bible-privacy-last-seen-v1', String(Date.now()));
    } catch {
      /* stockage local indisponible */
    }
    setPrivacyOpen(false);
  }

  const displayName =
    profile?.display_name || user?.user_metadata?.display_name || user?.email || 'Mode invité';
  const initials = user ? (String(displayName).trim()[0]?.toLocaleUpperCase('fr') ?? 'B') : 'B';
  const currentMeta = routeMeta[location.pathname] ?? routeMeta['/']!;

  function renderSidebarContent(scope: 'desktop' | 'mobile') {
    return (
      <>
        <Link to="/" className="brand-lockup" aria-label="Bible by Clover — Accueil">
          <CloverMark />
          <div className="brand-wordmark">
            <span className="brand-name">
              Bible<span className="brand-period">.</span>
            </span>
            <span className="collection-label">CLOVER COLLECTION</span>
          </div>
        </Link>

        <nav className="side-nav" aria-label="Navigation principale">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.title}>
              <div className="nav-group-label">{group.title}</div>
              {group.items.map(({ label, to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <>
                          <motion.span
                            layoutId={`${scope}-nav-pill`}
                            className="nav-active-pill"
                            transition={SPRING_SILK}
                          />
                          <motion.span
                            layoutId={`${scope}-nav-bar`}
                            className="nav-active-bar"
                            transition={SPRING_SILK}
                          />
                        </>
                      )}
                      <span className="nav-icon-wrap">
                        <Icon size={17} strokeWidth={isActive ? 2.1 : 1.7} aria-hidden="true" />
                      </span>
                      <span className="nav-label">{label}</span>
                      {to === '/favorites' && ids.length > 0 && (
                        <motion.span
                          key={ids.length}
                          className="nav-count"
                          initial={{ scale: 0.65, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={SPRING_SILK}
                        >
                          {ids.length}
                        </motion.span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Link to={user ? '/profile' : '/auth'} className="sidebar-profile">
            <span className="avatar avatar-small">{initials}</span>
            <span className="sidebar-profile-text">
              <strong>{user ? String(displayName).split('@')[0] : 'Mode invité'}</strong>
              <small>{user ? 'Compte connecté' : 'Découverte libre'}</small>
            </span>
            <Compass size={15} className="profile-chevron" aria-hidden="true" />
          </Link>
          <div className="sidebar-signature">Bible — A Clover Collection Product</div>
        </div>
      </>
    );
  }

  return (
    <div className="app-shell">
      {/* Subtle sacred ambient light */}
      <div className="ambient-backdrop" aria-hidden="true">
        <span className="ambient-orb ambient-orb-1" />
        <span className="ambient-orb ambient-orb-2" />
      </div>

      <aside className="sidebar desktop-sidebar">{renderSidebarContent('desktop')}</aside>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              type="button"
              className="sidebar-scrim"
              aria-label="Fermer le menu"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            />
            <motion.aside
              className="sidebar mobile-sidebar mobile-open"
              aria-label="Menu mobile"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.34, ease: EASE_EDITORIAL }}
            >
              <button
                type="button"
                className="mobile-close icon-button"
                onClick={() => setMenuOpen(false)}
                aria-label="Fermer le menu"
              >
                <X size={20} />
              </button>
              {renderSidebarContent('mobile')}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-label="Ouvrir le menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="topbar-context">
            <span className="topbar-dot" aria-hidden="true" />
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                className="topbar-context-copy"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
              >
                <span className="topbar-route-label">{currentMeta.label}</span>
                <span className="topbar-sep" aria-hidden="true">·</span>
                <span className="topbar-note">{currentMeta.sub}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="topbar-actions">
            <Link to="/search" className="topbar-search-pill" aria-label="Rechercher des versets">
              <Search size={14} aria-hidden="true" />
              <span>Rechercher…</span>
              <kbd>Ctrl K</kbd>
            </Link>

            <button
              type="button"
              className="icon-button theme-toggle-btn"
              aria-label={
                theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'
              }
              title={theme === 'light' ? 'Passer en sombre' : 'Passer en clair'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  className="theme-icon-slot"
                  initial={{ rotate: -65, scale: 0.55, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 65, scale: 0.55, opacity: 0 }}
                  transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                >
                  {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
                </motion.span>
              </AnimatePresence>
            </button>

            <Link to={user ? '/profile' : '/auth'} className="topbar-account">
              {user ? (
                <>
                  <span className="avatar avatar-tiny">{initials}</span>
                  <span>Mon compte</span>
                </>
              ) : (
                <>
                  <LogIn size={15} />
                  <span>Se connecter</span>
                </>
              )}
            </Link>
          </div>
        </header>

        <div className="page-frame">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="mobile-signature">Bible — A Clover Collection Product</footer>
      </main>

      <AnimatePresence>
        {privacyOpen && (
          <motion.div
            className="privacy-overlay"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            <motion.section
              className="privacy-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="privacy-title"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
            >
              <div className="privacy-dialog-icon">
                <ShieldCheck size={22} />
              </div>
              <div className="eyebrow">BIBLE BY CLOVER · CONFIDENTIALITÉ</div>
              <h2 id="privacy-title">Votre confidentialité</h2>
              <p>
                Cette application peut enregistrer sur cet appareil vos préférences, favoris,
                notes, surlignages et votre progression de lecture. Si vous créez un compte, les
                informations de compte et certaines données de profil, préférences, favoris et
                position de lecture peuvent être traitées par Supabase pour permettre la connexion
                et la synchronisation.
              </p>
              <p>La connexion Google est facultative. Vous pouvez continuer en mode invité.</p>
              <div className="privacy-full-text">
                <h3>1. Données enregistrées sur cet appareil</h3>
                <p>
                  En mode invité, l’application conserve localement vos préférences, favoris,
                  notes, surlignages, chapitres lus, statistiques, progression des plans de lecture
                  et votre dernier passage consulté. Ces données ne sont pas synchronisées
                  automatiquement et peuvent être perdues si les données de l’application sont
                  effacées ou si vous changez d’appareil.
                </p>
                <h3>2. Données de compte</h3>
                <p>
                  Si vous créez un compte, Supabase Auth traite les informations nécessaires à la
                  connexion, notamment votre identifiant et votre adresse e-mail. Le nom affiché et
                  l’image de profil peuvent également être utilisés lorsqu’ils sont fournis. Les
                  profils, préférences, favoris et la dernière position de lecture peuvent être
                  stockés dans Supabase pour assurer les fonctions de compte et de synchronisation.
                  Les notes, surlignages et plans restent locaux dans cette version.
                </p>
                <h3>3. Services tiers</h3>
                <p>
                  Supabase fournit l’authentification et le stockage distant. Google intervient
                  uniquement si vous choisissez la connexion Google. GitHub est contacté uniquement
                  lorsque vous cliquez sur le bouton de vérification des mises à jour afin de
                  consulter les versions publiques du projet.
                </p>
                <h3>4. Utilisation et partage</h3>
                <p>
                  Les données servent au fonctionnement des fonctions décrites. Le projet ne
                  prévoit pas de vendre vos données ni de les utiliser à des fins publicitaires.
                  Les données nécessaires aux fonctions en ligne sont transmises aux prestataires
                  techniques indiqués ci-dessus.
                </p>
                <h3>5. Conservation et suppression</h3>
                <p>
                  Les données locales restent sur votre appareil jusqu’à leur suppression ou à
                  l’effacement des données de l’application. Les données du compte restent dans le
                  projet Supabase tant que le compte et les enregistrements existent. La
                  déconnexion ne supprime pas le compte. Pour demander sa suppression, contactez
                  l’éditeur via les coordonnées indiquées dans le dépôt GitHub.
                </p>
                <h3>6. Sécurité et changements</h3>
                <p>
                  Les tables de compte prévues utilisent les règles d’accès Supabase (RLS) pour
                  limiter l’accès aux données à leur propriétaire. Aucun système ne peut garantir
                  une sécurité absolue. Cette politique peut évoluer avec les fonctionnalités et
                  les services de l’application.
                </p>
                <p>
                  Éditeur : Ruben Germain, développeur indépendant. Dernière mise à jour : 20
                  décembre 2026.
                </p>
              </div>
              <a
                className="text-link"
                href="https://github.com/rubengermain4-exe/Bible/blob/main/PRIVACY.md"
                target="_blank"
                rel="noreferrer"
              >
                Ouvrir la politique complète <Compass size={14} />
              </a>
              <button
                type="button"
                className="button button-primary privacy-dismiss"
                onClick={dismissPrivacy}
              >
                J’ai lu et compris
              </button>
              <small>
                Ce rappel réapparaît tous les 7 jours tant qu’aucun compte Google n’est connecté.
              </small>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <span className="sr-only" aria-live="polite">
        {menuOpen ? 'Menu de navigation ouvert' : 'Menu de navigation fermé'}
      </span>
    </div>
  );
}
