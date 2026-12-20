import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, BookOpen, Bookmark, CalendarDays, Check, Copy,
  ChevronRight, ChevronDown, CircleHelp, Clock3, Flame, Heart, Layers3, LockKeyhole,
  Moon, Search, ShieldCheck, Sparkles, Sun, Trophy, UserRound, Users, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { usePreferences } from '../contexts/PreferencesContext';
import { supabase } from '../lib/supabase';
import { getVerseOfDay, searchVerses, VERSES } from '../data/verses';
import type { Verse } from '../data/verses';
import { BIBLE_BOOKS } from '../data/bibleBooks';

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>;
}

function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return <div className="section-title-row"><h2>{title}</h2>{action}</div>;
}

function VerseCard({ verse, compact = false }: { verse: Verse; compact?: boolean }) {
  const { has, toggle } = useFavorites();
  const [copied, setCopied] = useState(false);
  const favorite = has(verse.id);
  async function copyVerse() {
    try {
      await navigator.clipboard.writeText(`« ${verse.text} » — ${verse.reference} (${verse.translation})`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <motion.article className={`verse-card${compact ? ' verse-card-compact' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="verse-mark" aria-hidden="true">“</div>
      <div className="verse-copy">
        <p className="verse-reference">{verse.reference}<span> · </span>{verse.translation}</p>
        <blockquote>{verse.text}</blockquote>
      </div>
      <div className="verse-actions">
        <button className={`icon-button verse-action${favorite ? ' is-favorite' : ''}`} onClick={() => toggle(verse.id)} aria-label={favorite ? `Retirer ${verse.reference} des favoris` : `Ajouter ${verse.reference} aux favoris`} title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
          <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <button className="icon-button verse-action" onClick={() => void copyVerse()} aria-label={`Copier ${verse.reference}`} title={copied ? 'Copié' : 'Copier'}>
          {copied ? <Check size={17} /> : <Copy size={17} />}
        </button>
      </div>
    </motion.article>
  );
}

export function DashboardPage() {
  const verse = getVerseOfDay();
  const { ids } = useFavorites();
  const { dailyGoalMinutes } = usePreferences();
  const { user, profile } = useAuth();
  const name = profile?.display_name || user?.user_metadata?.display_name;
  const favorites = ids.map((id) => VERSES.find((item) => item.id === id)).filter((item): item is Verse => Boolean(item)).slice(0, 2);
  const date = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <motion.div className="dashboard-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <div className="welcome-row">
        <div><div className="eyebrow">{date}</div><h1>{name ? `Bonjour, ${String(name).split(' ')[0]}.` : 'Bienvenue dans votre espace.'}</h1><p>Un instant pour la Parole, à votre rythme.</p></div>
        <Link to="/read" className="button button-primary"><BookOpen size={17} /> Ouvrir la lecture <ArrowRight size={16} /></Link>
      </div>

      <section className="daily-verse-section" aria-labelledby="verse-of-day-heading">
        <div className="verse-section-head"><span className="eyebrow"><Sparkles size={13} /> POUR AUJOURD’HUI</span><span className="verse-source-note">Extrait biblique · Louis Segond 1910</span></div>
        <h2 id="verse-of-day-heading" className="sr-only">Verset du jour</h2>
        <VerseCard verse={verse} />
      </section>

      <section className="dashboard-section" aria-labelledby="progress-heading">
        <SectionTitle title="Votre rythme" action={<Link className="text-link" to="/settings">Définir mon objectif <ArrowRight size={14} /></Link>} />
        <div className="rhythm-grid">
          <article className="rhythm-card rhythm-progress">
            <div className="rhythm-icon"><Clock3 size={17} /></div><div className="eyebrow">PROGRESSION DU JOUR</div>
            <div className="rhythm-primary">— <span>min</span></div><p>Aucune session enregistrée</p>
            <div className="progress-track" role="progressbar" aria-label="Progression de lecture quotidienne" aria-valuemin={0} aria-valuemax={dailyGoalMinutes} aria-valuenow={0}><span style={{ width: '0%' }} /></div>
            <div className="progress-caption"><span>En attente du lecteur</span><span>Objectif : {dailyGoalMinutes} min</span></div>
          </article>
          <article className="rhythm-card rhythm-streak">
            <div className="rhythm-icon"><Flame size={17} /></div><div className="eyebrow">SÉRIE DE LECTURE</div>
            <div className="rhythm-primary">— <span>jour</span></div><p>Pas encore de série enregistrée</p>
            <div className="quiet-note"><CircleHelp size={14} /> Calculée lorsque le lecteur sera disponible</div>
          </article>
          <Link to="/settings" className="rhythm-card rhythm-goal">
            <div className="rhythm-icon"><CalendarDays size={17} /></div><div className="eyebrow">MON OBJECTIF</div>
            <div className="rhythm-primary">{dailyGoalMinutes} <span>min / jour</span></div><p>Un objectif personnel, modifiable à tout moment</p>
            <span className="text-link">Ajuster <ArrowRight size={14} /></span>
          </Link>
        </div>
      </section>

      <div className="dashboard-lower-grid">
        <section className="dashboard-section lower-panel" aria-labelledby="resume-heading">
          <SectionTitle title="Reprendre ma lecture" />
          <div className="empty-state compact-empty">
            <span className="empty-icon"><BookOpen size={20} /></span>
            <div><h3 id="resume-heading">Votre lecture commencera ici.</h3><p>Aucun passage n’a encore été enregistré. Le lecteur biblique arrive dans une prochaine étape.</p></div>
            <Link to="/read" className="text-link">Découvrir <ArrowRight size={14} /></Link>
          </div>
        </section>
        <section className="dashboard-section lower-panel" aria-labelledby="plans-heading">
          <SectionTitle title="Plans de lecture" action={<Link className="text-link" to="/plans">Explorer <ArrowRight size={14} /></Link>} />
          <div className="empty-state compact-empty">
            <span className="empty-icon"><CalendarDays size={20} /></span>
            <div><h3>Aucun plan en cours</h3><p>Les plans guidés seront proposés dans une prochaine étape.</p></div>
          </div>
        </section>
      </div>

      <div className="dashboard-lower-grid bottom-grid">
        <section className="dashboard-section lower-panel" aria-labelledby="recent-favorites-heading">
          <SectionTitle title="Favoris récents" action={<Link className="text-link" to="/favorites">Tout voir <ArrowRight size={14} /></Link>} />
          {favorites.length ? <div className="favorite-preview-list">{favorites.map((item) => <Link className="favorite-preview" key={item.id} to="/favorites"><Bookmark size={16} /><div><strong>{item.reference}</strong><span>{item.text}</span></div><ChevronRight size={16} /></Link>)}</div> : <div className="empty-state compact-empty">
            <span className="empty-icon"><Bookmark size={20} /></span><div><h3>Vos versets conservés apparaîtront ici</h3><p>Ajoutez un extrait à vos favoris avec l’icône cœur.</p></div>
          </div>}
        </section>
        <section className="dashboard-section lower-panel community-panel" aria-labelledby="friends-heading">
          <SectionTitle title="Avec vos amis" action={<Link className="text-link" to="/leaderboard">Voir plus <ArrowRight size={14} /></Link>} />
          <div className="community-preview"><div className="community-icon"><Users size={20} /></div><div><h3>Un espace à construire ensemble</h3><p>Aucun classement n’est affiché : la communauté n’est pas encore connectée à des données réelles.</p><Link to="/friends" className="text-link">Découvrir l’espace amis <ArrowRight size={14} /></Link></div></div>
        </section>
      </div>
    </motion.div>
  );
}

export function SearchPage() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchVerses(query), [query]);
  return <div className="page-content">
    <PageHeading eyebrow="EXPLORER" title="Recherche" description="Retrouvez un mot, une phrase ou une référence dans les 66 livres." />
    <label className="search-field"><Search size={19} /><span className="sr-only">Rechercher parmi les extraits disponibles</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Un mot, une référence…" autoComplete="off" /></label>
    <div className="search-footnote">Recherche dans les {VERSES.length.toLocaleString('fr-FR')} versets de la Louis Segond 1910.</div>
    {query.trim() ? <div className="search-results"><div className="results-label">{results.length} résultat{results.length > 1 ? 's' : ''}</div>{results.length ? results.map((verse) => <VerseCard key={verse.id} verse={verse} compact />) : <div className="empty-state"><Search size={22} /><h3>Aucun extrait correspondant</h3><p>Essayez une référence ou un autre terme.</p></div>}</div> : <div className="search-hint"><span className="empty-icon"><BookOpen size={20} /></span><p>Par exemple : « paix », « Psaume 23 » ou « espérance ».</p></div>}
  </div>;
}

export function FavoritesPage() {
  const { ids } = useFavorites();
  const saved = ids.map((id) => VERSES.find((verse) => verse.id === id)).filter((verse): verse is Verse => Boolean(verse));
  return <div className="page-content">
    <PageHeading eyebrow="VOTRE BIBLIOTHÈQUE" title="Favoris" description="Les versets que vous souhaitez garder à portée de main." />
    <div className="local-notice"><LockKeyhole size={15} /> En mode invité, vos favoris restent enregistrés sur cet appareil.</div>
    {saved.length ? <div className="verse-list">{saved.map((verse) => <VerseCard key={verse.id} verse={verse} compact />)}</div> : <div className="empty-state large-empty"><span className="empty-icon"><Heart size={22} /></span><h3>Votre sélection commence ici</h3><p>Ajoutez un extrait avec l’icône cœur, depuis le verset du jour ou la recherche.</p><Link to="/search" className="button button-secondary"><Search size={16} /> Explorer les extraits</Link></div>}
  </div>;
}

export function ReadPage() {
  const { user } = useAuth();
  const [bookId, setBookId] = useState(() => { try { return localStorage.getItem('clover-bible-last-book-v1') || 'GEN'; } catch { return 'GEN'; } });
  const [chapterNumber, setChapterNumber] = useState(() => { try { const value = Number(localStorage.getItem('clover-bible-last-chapter-v1')); return Number.isInteger(value) && value > 0 ? value : 1; } catch { return 1; } });
  const [positionReady, setPositionReady] = useState(false);
  const skipPositionSave = useRef(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<'books' | 'chapters'>('books');
  const [bookQuery, setBookQuery] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);
  const selectedMeta = BIBLE_BOOKS.find((book) => book.id === bookId) ?? BIBLE_BOOKS[0]!;
  const selectedChapter = VERSES.filter((verse) => verse.book === selectedMeta.name && verse.reference.startsWith(`${selectedMeta.name === 'Psaumes' ? 'Psaume' : selectedMeta.name} ${chapterNumber}:`));
  const filteredBooks = BIBLE_BOOKS.filter((book) => book.name.toLocaleLowerCase('fr').includes(bookQuery.trim().toLocaleLowerCase('fr')));

  useEffect(() => {
    let active = true;

    if (!user || !supabase) {
      skipPositionSave.current = false;
      setPositionReady(true);
      return;
    }

    skipPositionSave.current = true;
    setPositionReady(false);

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('user_reading_progress')
          .select('book_id, chapter_number')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!active) return;

        if (error) {
          console.warn('Reading position could not be restored:', error.message);
        }

        if (data && BIBLE_BOOKS.some((book) => book.id === data.book_id)) {
          const meta = BIBLE_BOOKS.find((book) => book.id === data.book_id)!;
          setBookId(meta.id);
          setChapterNumber(Math.min(Math.max(1, data.chapter_number), meta.chapters));
        }
      } catch (error) {
        if (!active) return;
        console.warn('Reading position restoration failed:', error);
      } finally {
        if (active) {
          skipPositionSave.current = false;
          setPositionReady(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!positionReady || skipPositionSave.current) return;
    try {
      localStorage.setItem('clover-bible-last-book-v1', bookId);
      localStorage.setItem('clover-bible-last-chapter-v1', String(chapterNumber));
    } catch { /* La lecture reste disponible sans stockage local. */ }
    if (user && supabase) {
      void supabase.from('user_reading_progress').upsert({ user_id: user.id, book_id: bookId, chapter_number: chapterNumber, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
        .then(({ error }) => { if (error) console.warn('Reading position could not be synchronized:', error.message); });
    }
  }, [bookId, chapterNumber, positionReady, user?.id]);

  useEffect(() => {
    if (!pickerOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) setPickerOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setPickerOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pickerOpen]);

  function chooseBook(id: string) {
    setBookId(id);
    setChapterNumber(1);
    setPickerTab('chapters');
    setBookQuery('');
  }

  function chooseChapter(chapter: number) {
    setChapterNumber(chapter);
    setPickerOpen(false);
  }

  return <div className="page-content">
    <PageHeading eyebrow="LECTURE" title="Lire la Bible" description="Parcourez les livres, choisissez un chapitre et retrouvez chaque verset." />
    <div className="bible-reader-toolbar">
      <div className="bible-picker-anchor" ref={pickerRef}>
        <button type="button" className={`bible-picker-trigger${pickerOpen ? ' is-open' : ''}`} onClick={() => setPickerOpen((open) => !open)} aria-expanded={pickerOpen} aria-haspopup="dialog">
          <span className="bible-picker-trigger-icon"><BookOpen size={18} /></span>
          <span className="bible-picker-trigger-copy"><small>LIRE UN PASSAGE</small><strong>{selectedMeta.name} <span>·</span> Chapitre {chapterNumber}</strong></span>
          <ChevronDown size={17} className="bible-picker-chevron" />
        </button>
        {pickerOpen && <div className="bible-picker-popover" role="dialog" aria-label="Choisir un livre et un chapitre">
          <div className="bible-picker-popover-head"><div><span className="eyebrow">NAVIGATION BIBLIQUE</span><h3>Où souhaitez-vous lire ?</h3></div><button type="button" className="icon-button" onClick={() => setPickerOpen(false)} aria-label="Fermer"><X size={17} /></button></div>
          <div className="bible-picker-tabs" role="tablist" aria-label="Type de sélection">
            <button type="button" role="tab" aria-selected={pickerTab === 'books'} className={pickerTab === 'books' ? 'active' : ''} onClick={() => setPickerTab('books')}>Livres</button>
            <button type="button" role="tab" aria-selected={pickerTab === 'chapters'} className={pickerTab === 'chapters' ? 'active' : ''} onClick={() => setPickerTab('chapters')}>Chapitres <span>{selectedMeta.name}</span></button>
          </div>
          {pickerTab === 'books' ? <div className="bible-picker-books-panel">
            <label className="bible-picker-search"><Search size={16} /><input autoFocus type="search" value={bookQuery} onChange={(event) => setBookQuery(event.target.value)} placeholder="Rechercher un livre…" /></label>
            {['Ancien Testament', 'Nouveau Testament'].map((testament) => {
              const books = filteredBooks.filter((book) => book.testament === testament);
              if (!books.length) return null;
              return <section className="bible-picker-testament" key={testament}><div className="bible-picker-section-title">{testament}<span>{books.length} livres</span></div><div className="bible-picker-book-grid">{books.map((book) => <button type="button" key={book.id} className={book.id === bookId ? 'selected' : ''} onClick={() => chooseBook(book.id)}>{book.name}{book.id === bookId && <Check size={14} />}</button>)}</div></section>;
            })}
            {!filteredBooks.length && <p className="bible-picker-empty">Aucun livre trouvé.</p>}
          </div> : <div className="bible-picker-chapters-panel"><div className="bible-picker-current-book"><span className="eyebrow">{selectedMeta.testament.toUpperCase()}</span><strong>{selectedMeta.name}</strong><button type="button" onClick={() => setPickerTab('books')}>Changer de livre</button></div><p>Sélectionnez un chapitre</p><div className="bible-picker-chapter-grid">{Array.from({ length: selectedMeta.chapters }, (_, index) => index + 1).map((chapter) => <button type="button" key={chapter} className={chapter === chapterNumber ? 'selected' : ''} onClick={() => chooseChapter(chapter)}>{chapter}</button>)}</div></div>}
          <div className="bible-picker-footer"><span>Louis Segond 1910</span><span>66 livres · 1 189 chapitres</span></div>
        </div>}
      </div>
      <span className="bible-translation-label">Louis Segond 1910</span>
    </div>
    <div className="bible-reader-card">
      <div className="bible-reader-heading"><span className="eyebrow">{selectedMeta.testament.toUpperCase()}</span><h2>{selectedMeta.name}</h2><p>Chapitre {chapterNumber}</p></div>
      {selectedChapter.length ? <div className="bible-verses">{selectedChapter.map((verse) => <p className="bible-verse" key={verse.id}><sup>{verse.reference.split(':').at(-1)}</sup>{verse.text}</p>)}</div> : <div className="bible-import-notice"><BookOpen size={23} /><h3>Chapitre introuvable</h3><p>Ce chapitre n’a pas été trouvé dans le corpus Louis Segond 1910 intégré.</p></div>}
      <div className="bible-chapter-navigation"><button type="button" className="button button-secondary" disabled={chapterNumber <= 1} onClick={() => setChapterNumber((value) => value - 1)}>Chapitre précédent</button><span>{chapterNumber} / {selectedMeta.chapters}</span><button type="button" className="button button-secondary" disabled={chapterNumber >= selectedMeta.chapters} onClick={() => setChapterNumber((value) => value + 1)}>Chapitre suivant</button></div>
    </div>
  </div>;
}

export function PlansPage() {
  return <ModulePage icon={CalendarDays} eyebrow="ACCOMPAGNEMENT" title="Plans de lecture" description="Les parcours et leur suivi quotidien ne sont pas encore activés. Aucun plan fictif n’est affiché." />;
}
export function NotesPage() {
  return <ModulePage icon={Layers3} eyebrow="VOTRE ESPACE" title="Notes" description="La prise de notes et l’association aux passages seront ajoutées dans une prochaine étape." />;
}
export function FriendsPage() {
  return <ModulePage icon={Users} eyebrow="COMMUNAUTÉ" title="Amis" description="Les invitations et le partage d’activité ne sont pas encore disponibles. Aucun profil fictif n’est présenté." />;
}
export function LeaderboardPage() {
  return <ModulePage icon={Trophy} eyebrow="COMMUNAUTÉ" title="Classement" description="Le classement réel nécessite le module communautaire, qui n’est pas dans cette première étape." />;
}

function ModulePage({ icon: Icon, eyebrow, title, description }: { icon: LucideIcon; eyebrow: string; title: string; description: string }) {
  return <div className="page-content"><PageHeading eyebrow={eyebrow} title={title} description={description} /><div className="module-placeholder"><span className="module-icon"><Icon size={23} /></span><span className="status-pill"><span /> À venir</span><h2>Cette section est en préparation</h2><p>{description}</p><Link to="/" className="text-link">Retour à l’accueil <ArrowRight size={15} /></Link></div></div>;
}

export function SettingsPage() {
  const { theme, setTheme, dailyGoalMinutes, setDailyGoalMinutes, syncError } = usePreferences();
  const { user } = useAuth();
  return <div className="page-content">
    <PageHeading eyebrow="VOTRE ESPACE" title="Paramètres" description="Ajustez l’apparence et le rythme de votre espace de lecture." />
    <section className="settings-card"><div className="settings-heading"><span className="settings-icon"><Sun size={18} /></span><div><h2>Apparence</h2><p>Choisissez votre ambiance de lecture.</p></div></div>
      <div className="theme-choices" role="group" aria-label="Thème de l’application">
        <button type="button" className={`theme-choice${theme === 'light' ? ' selected' : ''}`} onClick={() => setTheme('light')} aria-pressed={theme === 'light'}><Sun size={18} /><span><strong>Clair</strong><small>Ivoire et encre</small></span>{theme === 'light' && <Check size={17} />}</button>
        <button type="button" className={`theme-choice${theme === 'dark' ? ' selected' : ''}`} onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'}><Moon size={18} /><span><strong>Sombre</strong><small>Bleu nuit et or</small></span>{theme === 'dark' && <Check size={17} />}</button>
      </div>
      <p className="settings-footnote"><LockKeyhole size={14} /> Préférence enregistrée{user ? ' sur votre profil et sur cet appareil' : ' sur cet appareil'}.</p>
    </section>
    <section className="settings-card"><div className="settings-heading"><span className="settings-icon"><CalendarDays size={18} /></span><div><h2>Objectif quotidien</h2><p>Définissez le temps que vous souhaitez consacrer à la lecture.</p></div></div>
      <div className="goal-options" role="group" aria-label="Objectif quotidien en minutes">{[5, 10, 15, 20, 30].map((goal) => <button type="button" key={goal} className={`goal-option${goal === dailyGoalMinutes ? ' selected' : ''}`} aria-pressed={goal === dailyGoalMinutes} onClick={() => setDailyGoalMinutes(goal)}>{goal}<span> min</span></button>)}</div>
      <p className="settings-footnote"><Clock3 size={14} /> La progression sera calculée lorsque le lecteur sera disponible.</p>
      {syncError && <p className="inline-error" role="status">{syncError}</p>}
    </section>
    <section className="settings-card account-settings"><div className="settings-heading"><span className="settings-icon"><ShieldCheck size={18} /></span><div><h2>Compte et confidentialité</h2><p>{user ? 'Votre session Supabase est active.' : 'Vous utilisez l’application sans compte.'}</p></div></div><Link to={user ? '/profile' : '/auth'} className="button button-secondary">{user ? 'Gérer mon profil' : 'Connexion et compte'} <ArrowRight size={15} /></Link></section>
  </div>;
}

export function ProfilePage() {
  const { user, profile, profileLoading, updateProfile, signOut } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (profile) setDisplayName(profile.display_name ?? '');
    else if (user) setDisplayName(String(user.user_metadata?.display_name ?? ''));
  }, [profile?.display_name, user?.id]);

  if (!user) return <div className="page-content"><PageHeading eyebrow="VOTRE ESPACE" title="Profil" description="Un profil personnel, lorsque vous déciderez de créer un compte." /><div className="module-placeholder profile-guest"><span className="module-icon"><UserRound size={23} /></span><h2>Vous découvrez Bible en mode invité</h2><p>Aucune session n’est active. Vous pouvez explorer l’application sans créer de compte.</p><Link to="/auth" className="button button-primary">Se connecter ou s’inscrire <ArrowRight size={16} /></Link></div></div>;

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('');
    const trimmed = displayName.trim();
    if (trimmed.length < 2 || trimmed.length > 60) {
      setStatus('Le nom doit contenir entre 2 et 60 caractères.');
      return;
    }
    setSaving(true);
    try {
      const result = await updateProfile(trimmed);
      setStatus(result.error ? `Le profil n’a pas pu être enregistré : ${result.error}` : 'Votre profil a été mis à jour.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Une erreur inattendue est survenue.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const result = await signOut();
      setStatus(result.error ? 'La déconnexion a échoué. Réessayez.' : 'Vous êtes déconnecté.');
    } finally {
      setSigningOut(false);
    }
  }

  const effectiveName = profile?.display_name || String(user.user_metadata?.display_name ?? '');

  return <div className="page-content"><PageHeading eyebrow="VOTRE ESPACE" title="Profil" description="Gérez les informations liées à votre compte." />
    <section className="settings-card profile-card"><div className="profile-identity"><span className="avatar avatar-large">{(effectiveName.trim()[0] || user.email?.[0] || 'B').toLocaleUpperCase('fr')}</span><div><span className="status-pill status-connected"><span /> Session active</span><p>{user.email}</p>{profileLoading && <small className="profile-loading">Chargement du profil…</small>}</div></div>
      <form className="profile-form" onSubmit={(event) => void saveProfile(event)}><label htmlFor="displayName">Nom affiché</label><input id="displayName" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={60} minLength={2} required placeholder="Votre nom" /><button className="button button-primary" type="submit" disabled={saving || profileLoading}>{saving ? 'Enregistrement…' : 'Enregistrer le profil'}</button></form>
      {status && <p className="form-status" role="status">{status}</p>}
      <div className="profile-divider" /><button className="button button-danger" type="button" onClick={() => void handleSignOut()} disabled={signingOut}>{signingOut ? 'Déconnexion…' : 'Se déconnecter'}</button>
    </section>
  </div>;
}
