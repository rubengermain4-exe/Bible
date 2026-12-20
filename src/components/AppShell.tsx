import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen, Bookmark, Compass, Home, ListChecks, LogIn,
  Menu, Moon, NotebookPen, Search, Settings, Sun, Trophy, UserRound, Users, X,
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
  { label: 'Amis', to: '/friends', icon: Users },
  { label: 'Classement', to: '/leaderboard', icon: Trophy },
  { label: 'Profil', to: '/profile', icon: UserRound },
  { label: 'Paramètres', to: '/settings', icon: Settings },
];

function CloverMark() {
  return (
    <svg className="clover-mark" viewBox="0 0 36 36" role="img" aria-label="Clover">
      <path d="M18 17.5C11 18 8.7 12.3 11.8 9.2c2.7-2.8 6.7-.9 6.2 8.3Z" />
      <path d="M18.5 18C18 11 23.7 8.7 26.8 11.8c2.8 2.7.9 6.7-8.3 6.2Z" />
      <path d="M18 18.5c7-.5 9.3 5.2 6.2 8.3-2.7 2.8-6.7.9-6.2-8.3Z" />
      <path d="M17.5 18c.5 7-5.2 9.3-8.3 6.2-2.8-2.7-.9-6.7 8.3-6.2Z" />
      <circle cx="18" cy="18" r="2.1" />
    </svg>
  );
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, setTheme } = usePreferences();
  const { user, profile } = useAuth();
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
      <span className="sr-only" aria-live="polite">{menuOpen ? 'Menu de navigation ouvert' : 'Menu de navigation fermé'}</span>
    </div>
  );
}
