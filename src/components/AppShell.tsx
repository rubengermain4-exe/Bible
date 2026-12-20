import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen, Bookmark, Compass, Home, ListChecks, LogIn,
  Menu, Moon, NotebookPen, Search, Settings, Sun, Trophy, UserRound, Users, X, BarChart3, ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePreferences } from '../contexts/PreferencesContext';

const navigation = [
  { label: 'Accueil', to: '/', icon: Home, end: true },
  { label: 'Lire la Bible', to: '/read', icon: BookOpen },
  { label: 'Recherche', to: '/search', icon: Search },
  { label: 'Plans de lecture', to: '/plans', icon: ListChecks },
  { label: 'Favoris', to: '/favorites', icon: Bookmark },
  { label: 'Notes', to: '/notes', icon: NotebookPen },
  { label: 'Progression', to: '/stats', icon: BarChart3 },
  { label: 'Amis', to: '/friends', icon: Users },
  { label: 'Classement', to: '/leaderboard', icon: Trophy },
  { label: 'Profil', to: '/profile', icon: UserRound },
  { label: 'Paramètres', to: '/settings', icon: Settings },
];

function CloverMark() {
  return (
    <img
      className="clover-mark"
      src="/logo.png"
      alt="Bible by Clover"
      draggable={false}
    />
  );
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, setTheme } = usePreferences();
  const { user, profile, loading } = useAuth();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const isGoogleUser = Boolean(user && (user.app_metadata?.provider === 'google' || user.identities?.some(identity => identity.provider === 'google')));

  useEffect(() => {
    if (loading) return;
    if (!user || !isGoogleUser) {
      try {
        const lastSeen = Number(localStorage.getItem('clover-bible-privacy-last-seen-v1') || 0);
        if (!lastSeen || Date.now() - lastSeen >= 7 * 24 * 60 * 60 * 1000) setPrivacyOpen(true);
      } catch { setPrivacyOpen(true); }
    } else {
      setPrivacyOpen(false);
    }
  }, [loading, user?.id, isGoogleUser]);

  function dismissPrivacy() {
    try { localStorage.setItem('clover-bible-privacy-last-seen-v1', String(Date.now())); } catch { /* stockage local indisponible */ }
    setPrivacyOpen(false);
  }
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const displayName = profile?.display_name || user?.user_metadata?.display_name || user?.email || 'Mode invité';
  const initials = user ? (String(displayName).trim()[0]?.toLocaleUpperCase('fr') ?? 'B') : 'B';
  const sidebar = (
    <>
      <div className="brand-lockup">
        <CloverMark />
        <span className="brand-name">Bible<span className="brand-period">.</span></span>
      </div>
      <div className="collection-label">CLOVER COLLECTION</div>
      <nav className="side-nav" aria-label="Navigation principale">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
            <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
            <span>{label}</span>
            {to === '/favorites' && <span className="nav-spark" aria-hidden="true">·</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <Link to={user ? '/profile' : '/auth'} className="sidebar-profile">
          <span className="avatar avatar-small">{initials}</span>
          <span className="sidebar-profile-text"><strong>{user ? String(displayName).split('@')[0] : 'Mode invité'}</strong><small>{user ? 'Compte connecté' : 'Découverte libre'}</small></span>
          <Compass size={16} className="profile-chevron" aria-hidden="true" />
        </Link>
        <div className="sidebar-signature">Bible — A Clover Collection Product</div>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar desktop-sidebar">{sidebar}</aside>
      {menuOpen && <button className="sidebar-scrim" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar mobile-sidebar${menuOpen ? ' mobile-open' : ''}`} aria-label="Menu mobile" aria-hidden={!menuOpen} inert={!menuOpen}>
        <button className="mobile-close icon-button" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu"><X size={20} /></button>
        {sidebar}
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" aria-label="Ouvrir le menu" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <div className="topbar-note"><span className="topbar-dot" /> Un espace pour lire, à votre rythme</div>
          <div className="topbar-actions">
            <Link to="/search" className="icon-button" aria-label="Rechercher des versets" title="Recherche"><Search size={18} /></Link>
            <button className="icon-button" aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'} title="Changer de thème" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <Link to={user ? '/profile' : '/auth'} className="topbar-account">
              {user ? <><span className="avatar avatar-tiny">{initials}</span><span>Mon compte</span></> : <><LogIn size={16} /><span>Se connecter</span></>}
            </Link>
          </div>
        </header>
        <div className="page-frame"><Outlet /></div>
        <footer className="mobile-signature">Bible — A Clover Collection Product</footer>
      </main>
      {privacyOpen && <div className="privacy-overlay" role="presentation"><section className="privacy-dialog" role="dialog" aria-modal="true" aria-labelledby="privacy-title"><div className="privacy-dialog-icon"><ShieldCheck size={21}/></div><div className="eyebrow">BIBLE BY CLOVER · CONFIDENTIALITÉ</div><h2 id="privacy-title">Votre confidentialité</h2><p>Cette application peut enregistrer sur cet appareil vos préférences, favoris, notes, surlignages et votre progression de lecture. Si vous créez un compte, les informations de compte et certaines données de profil, préférences, favoris et position de lecture peuvent être traitées par Supabase pour permettre la connexion et la synchronisation.</p><p>La connexion Google est facultative. Vous pouvez continuer en mode invité.</p><div className="privacy-full-text"><h3>1. Données enregistrées sur cet appareil</h3><p>En mode invité, l’application conserve localement vos préférences, favoris, notes, surlignages, chapitres lus, statistiques, progression des plans de lecture et votre dernier passage consulté. Ces données ne sont pas synchronisées automatiquement et peuvent être perdues si les données de l’application sont effacées ou si vous changez d’appareil.</p><h3>2. Données de compte</h3><p>Si vous créez un compte, Supabase Auth traite les informations nécessaires à la connexion, notamment votre identifiant et votre adresse e-mail. Le nom affiché et l’image de profil peuvent également être utilisés lorsqu’ils sont fournis. Les profils, préférences, favoris et la dernière position de lecture peuvent être stockés dans Supabase pour assurer les fonctions de compte et de synchronisation. Les notes, surlignages et plans restent locaux dans cette version.</p><h3>3. Services tiers</h3><p>Supabase fournit l’authentification et le stockage distant. Google intervient uniquement si vous choisissez la connexion Google. GitHub est contacté uniquement lorsque vous cliquez sur le bouton de vérification des mises à jour afin de consulter les versions publiques du projet.</p><h3>4. Utilisation et partage</h3><p>Les données servent au fonctionnement des fonctions décrites. Le projet ne prévoit pas de vendre vos données ni de les utiliser à des fins publicitaires. Les données nécessaires aux fonctions en ligne sont transmises aux prestataires techniques indiqués ci-dessus.</p><h3>5. Conservation et suppression</h3><p>Les données locales restent sur votre appareil jusqu’à leur suppression ou à l’effacement des données de l’application. Les données du compte restent dans le projet Supabase tant que le compte et les enregistrements existent. La déconnexion ne supprime pas le compte. Pour demander sa suppression, contactez l’éditeur via les coordonnées indiquées dans le dépôt GitHub.</p><h3>6. Sécurité et changements</h3><p>Les tables de compte prévues utilisent les règles d’accès Supabase (RLS) pour limiter l’accès aux données à leur propriétaire. Aucun système ne peut garantir une sécurité absolue. Cette politique peut évoluer avec les fonctionnalités et les services de l’application.</p><p>Éditeur : Ruben Germain, développeur indépendant. Dernière mise à jour : 20 décembre 2026.</p></div><a className="text-link" href="https://github.com/rubengermain4-exe/Bible/blob/main/PRIVACY.md" target="_blank" rel="noreferrer">Ouvrir la politique complète <Compass size={14}/></a><button type="button" className="button button-primary privacy-dismiss" onClick={dismissPrivacy}>J’ai lu</button><small>Ce rappel réapparaît tous les 7 jours tant qu’aucun compte Google n’est connecté.</small></section></div>}
      <span className="sr-only" aria-live="polite">{menuOpen ? 'Menu de navigation ouvert' : 'Menu de navigation fermé'}</span>
    </div>
  );
}
