import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, BookOpen, Bookmark, CalendarDays, Check, Copy,
  ChevronRight, ChevronDown, CircleHelp, Clock3, Flame, Heart, LockKeyhole,
  Moon, Search, ShieldCheck, Sparkles, Sun, Trophy, UserRound, Users, X, Pencil, Highlighter, BarChart3, Trash2, NotebookPen, Maximize2, Minimize2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { usePreferences } from '../contexts/PreferencesContext';
import { supabase } from '../lib/supabase';
import { getVerseOfDay, searchVerses, VERSES } from '../data/verses';
import type { Verse } from '../data/verses';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import { deleteStudyNote, getStudyStats, markChapterRead, readStudyData, saveStudyNote, setVerseHighlight, updateStudyNote } from '../lib/study';
import type { HighlightColor, StudyNote } from '../lib/study';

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
  const studyStats = getStudyStats();
  const lastBookId = (() => { try { return localStorage.getItem('clover-bible-last-book-v1') || 'GEN'; } catch { return 'GEN'; } })();
  const lastChapter = (() => { try { return Number(localStorage.getItem('clover-bible-last-chapter-v1')) || 1; } catch { return 1; } })();
  const lastBook = BIBLE_BOOKS.find(book => book.id === lastBookId) || BIBLE_BOOKS[0]!;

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
        <SectionTitle title="Votre rythme" action={<Link className="text-link" to="/stats">Voir mes statistiques <ArrowRight size={14} /></Link>} />
        <div className="rhythm-grid">
          <article className="rhythm-card rhythm-progress">
            <div className="rhythm-icon"><Clock3 size={17} /></div><div className="eyebrow">PROGRESSION DU JOUR</div>
            <div className="rhythm-primary">{studyStats.todayMinutes} <span>min</span></div><p>Temps de lecture enregistré aujourd’hui</p>
            <div className="progress-track" role="progressbar" aria-label="Progression de lecture quotidienne" aria-valuemin={0} aria-valuemax={dailyGoalMinutes} aria-valuenow={Math.min(dailyGoalMinutes, studyStats.todayMinutes)}><span style={{ width: `${Math.min(100, studyStats.todayMinutes / dailyGoalMinutes * 100)}%` }} /></div>
            <div className="progress-caption"><span>{Math.min(100, Math.round(studyStats.todayMinutes / dailyGoalMinutes * 100))}% atteint</span><span>Objectif : {dailyGoalMinutes} min</span></div>
          </article>
          <article className="rhythm-card rhythm-streak">
            <div className="rhythm-icon"><Flame size={17} /></div><div className="eyebrow">SÉRIE DE LECTURE</div>
            <div className="rhythm-primary">{studyStats.streak} <span>jour{studyStats.streak === 1 ? '' : 's'}</span></div><p>{studyStats.chaptersRead} chapitre(s) marqué(s) comme lu(s)</p>
            <div className="quiet-note"><CircleHelp size={14} /> Série calculée à partir de vos jours de lecture</div>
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
            <div><h3 id="resume-heading">{lastBook.name}, chapitre {lastChapter}</h3><p>Reprenez au dernier passage consulté.</p></div>
            <Link to="/read" className="text-link">Reprendre <ArrowRight size={14} /></Link>
          </div>
        </section>
        <section className="dashboard-section lower-panel" aria-labelledby="plans-heading">
          <SectionTitle title="Plans de lecture" action={<Link className="text-link" to="/plans">Explorer <ArrowRight size={14} /></Link>} />
          <div className="empty-state compact-empty">
            <span className="empty-icon"><CalendarDays size={20} /></span>
            <div><h3>Choisissez votre prochain parcours</h3><p>Des lectures guidées vous attendent dans les plans de lecture.</p></div>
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
  const [selectedVerseId, setSelectedVerseId] = useState<string | null>(null);
  const [verseMenu, setVerseMenu] = useState<{ x: number; y: number; verseId: string } | null>(null);
  const verseMenuRef = useRef<HTMLDivElement>(null);
  const [highlights, setHighlights] = useState(() => readStudyData().highlights);
  const [completedChapters, setCompletedChapters] = useState(() => readStudyData().completedChapters);
  const [readerFontSize, setReaderFontSize] = useState(17);
  const { has: hasFavorite, toggle: toggleFavorite } = useFavorites();
  const pickerRef = useRef<HTMLDivElement>(null);
  const readingStageRef = useRef<HTMLDivElement>(null);
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);
  const selectedMeta = BIBLE_BOOKS.find((book) => book.id === bookId) ?? BIBLE_BOOKS[0]!;
  const selectedChapter = VERSES.filter((verse) => verse.book === selectedMeta.name && verse.reference.startsWith(`${selectedMeta.name === 'Psaumes' ? 'Psaume' : selectedMeta.name} ${chapterNumber}:`));
  const filteredBooks = BIBLE_BOOKS.filter((book) => book.name.toLocaleLowerCase('fr').includes(bookQuery.trim().toLocaleLowerCase('fr')));

  useEffect(() => { setSelectedVerseId(null); setVerseMenu(null); }, [bookId, chapterNumber]);

  useEffect(() => {
    if (!verseMenu) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (verseMenuRef.current && !verseMenuRef.current.contains(event.target as Node)) setVerseMenu(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setVerseMenu(null);
    };
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [verseMenu]);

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
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const today = new Date().toLocaleDateString('en-CA');
      try {
        const raw = localStorage.getItem('clover-bible-study-v1');
        const data = raw ? JSON.parse(raw) : { notes: [], highlights: {}, minutesByDay: {}, completedChapters: [] };
        data.minutesByDay = data.minutesByDay || {};
        data.minutesByDay[today] = (data.minutesByDay[today] || 0) + 1;
        localStorage.setItem('clover-bible-study-v1', JSON.stringify(data));
      } catch { /* statistiques locales facultatives */ }
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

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

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsReaderFullscreen(document.fullscreenElement === readingStageRef.current);
    };
    document.addEventListener('fullscreenchange', syncFullscreenState);
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
  }, []);

  async function toggleReaderFullscreen() {
    const stage = readingStageRef.current;
    if (!stage) return;
    try {
      if (document.fullscreenElement === stage) {
        await document.exitFullscreen();
      } else {
        await stage.requestFullscreen();
      }
    } catch (error) {
      console.warn('Le plein écran n’est pas disponible dans cet environnement :', error);
    }
  }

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
    <div className="bible-reading-stage" ref={readingStageRef}>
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
      <button
        type="button"
        className="bible-fullscreen-button"
        onClick={() => void toggleReaderFullscreen()}
        aria-label={isReaderFullscreen ? 'Quitter le plein écran' : 'Lire en plein écran'}
        title={isReaderFullscreen ? 'Quitter le plein écran (Échap)' : 'Lire en plein écran'}
      >
        {isReaderFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        <span>{isReaderFullscreen ? 'Quitter' : 'Plein écran'}</span>
      </button>
      <span className="bible-translation-label">Louis Segond 1910</span>
    </div>
    <div className="bible-reader-card">
      <div className="bible-reader-heading"><span className="eyebrow">{selectedMeta.testament.toUpperCase()}</span><h2>{selectedMeta.name}</h2><p>Chapitre {chapterNumber}</p></div>
      {verseMenu && (() => {
        const verse = VERSES.find(item => item.id === verseMenu.verseId);
        if (!verse) return null;
        const menuWidth = 264;
        const menuHeight = 390;
        const x = Math.max(8, Math.min(verseMenu.x, window.innerWidth - menuWidth - 8));
        const y = Math.max(8, Math.min(verseMenu.y, window.innerHeight - menuHeight - 8));
        return <div
          ref={verseMenuRef}
          className="verse-context-menu"
          role="menu"
          aria-label={`Actions pour ${verse.reference}`}
          style={{ left: x, top: y }}
          onContextMenu={event => event.preventDefault()}
        >
          <div className="verse-context-menu-heading"><span>{verse.reference}</span><button type="button" aria-label="Fermer le menu" onClick={() => setVerseMenu(null)}><X size={15}/></button></div>
          <button type="button" role="menuitem" onClick={() => { const text = window.prompt(`Ajouter une note pour ${verse.reference} :`); if (text?.trim()) saveStudyNote(verse, text); setVerseMenu(null); }}><Pencil size={15}/> Ajouter une note</button>
          <button type="button" role="menuitem" onClick={() => { toggleFavorite(verse.id); setVerseMenu(null); }}><Bookmark size={15}/> {hasFavorite(verse.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}</button>
          <button type="button" role="menuitem" onClick={() => { void navigator.clipboard?.writeText(`« ${verse.text} » — ${verse.reference} (${verse.translation})`); setVerseMenu(null); }}><Copy size={15}/> Copier le verset</button>
          <div className="verse-context-menu-divider"/>
          <div className="verse-context-menu-label">Taille du texte</div>
          <div className="verse-context-menu-font"><button type="button" onClick={() => setReaderFontSize(value => Math.max(14, value - 1))}>A−</button><span>{readerFontSize}px</span><button type="button" onClick={() => setReaderFontSize(value => Math.min(24, value + 1))}>A+</button></div>
          <div className="verse-context-menu-divider"/>
          <div className="verse-context-menu-label">Surligner le verset</div>
          <div className="verse-context-menu-colors">{(['gold', 'blue', 'green', 'rose'] as HighlightColor[]).map(color => <button key={color} type="button" className={`highlight-choice highlight-choice-${color}`} aria-label={`Surligner en ${color}`} title={`Surligner en ${color}`} onClick={() => { setHighlights(setVerseHighlight(verse.id, color)); setVerseMenu(null); }}/>)}</div>
          <button type="button" role="menuitem" disabled={!highlights[verse.id]} onClick={() => { setHighlights(setVerseHighlight(verse.id, null)); setVerseMenu(null); }}><Highlighter size={15}/> Retirer le surlignage</button>
          <div className="verse-context-menu-divider"/>
          <button type="button" role="menuitem" onClick={() => { const key = `${bookId}:${chapterNumber}`; const next = markChapterRead(bookId, chapterNumber, !completedChapters.includes(key)); setCompletedChapters(next); setVerseMenu(null); }}>{completedChapters.includes(`${bookId}:${chapterNumber}`) ? <Check size={15}/> : <BookOpen size={15}/>} {completedChapters.includes(`${bookId}:${chapterNumber}`) ? 'Chapitre déjà lu ✓' : 'Marquer le chapitre comme lu'}</button>
        </div>;
      })()}
      {selectedChapter.length ? <div className="bible-verses" style={{ fontSize: `${readerFontSize}px` }}>{selectedChapter.map((verse) => <button type="button" style={{ fontSize: `${readerFontSize}px` }} className={`bible-verse${selectedVerseId === verse.id ? ' is-selected' : ''}${highlights[verse.id] ? ` highlight-${highlights[verse.id]}` : ''}`} key={verse.id} onClick={() => setSelectedVerseId(verse.id)} onContextMenu={event => { event.preventDefault(); setSelectedVerseId(verse.id); setVerseMenu({ x: event.clientX, y: event.clientY, verseId: verse.id }); }} aria-pressed={selectedVerseId === verse.id}><sup>{verse.reference.split(':').at(-1)}</sup>{verse.text}{readStudyData().notes.some(n => n.verseId === verse.id) && <span className="verse-note-indicator" title="Note associée">✎</span>}</button>)}</div> : <div className="bible-import-notice"><BookOpen size={23} /><h3>Chapitre introuvable</h3><p>Ce chapitre n’a pas été trouvé dans le corpus Louis Segond 1910 intégré.</p></div>}
      <div className="bible-chapter-navigation"><button type="button" className="button button-secondary" disabled={chapterNumber <= 1} onClick={() => setChapterNumber((value) => value - 1)}>Chapitre précédent</button><span>{chapterNumber} / {selectedMeta.chapters}</span><button type="button" className="button button-secondary" disabled={chapterNumber >= selectedMeta.chapters} onClick={() => setChapterNumber((value) => value + 1)}>Chapitre suivant</button></div>
    </div>
    </div>
  </div>;
}

type ReadingPlan = { id: string; title: string; description: string; duration: number; category: string; days: { title: string; reference: string; book: string; chapter: number }[] };
const READING_PLANS: ReadingPlan[] = [
  { id: 'creation-7', title: 'Les origines', description: 'Parcourez les premiers récits de la Genèse et les fondements de la foi.', duration: 7, category: 'Découverte', days: [
    { title: 'La création', reference: 'Genèse 1', book: 'GEN', chapter: 1 }, { title: 'Le repos et le jardin', reference: 'Genèse 2', book: 'GEN', chapter: 2 }, { title: 'La chute', reference: 'Genèse 3', book: 'GEN', chapter: 3 }, { title: 'Caïn et Abel', reference: 'Genèse 4', book: 'GEN', chapter: 4 }, { title: 'Noé', reference: 'Genèse 6', book: 'GEN', chapter: 6 }, { title: 'L’alliance', reference: 'Genèse 9', book: 'GEN', chapter: 9 }, { title: 'La promesse', reference: 'Genèse 12', book: 'GEN', chapter: 12 },
  ] },
  { id: 'psaumes-7', title: '7 jours avec les Psaumes', description: 'Des textes de prière, de confiance et d’espérance pour chaque jour.', duration: 7, category: 'Méditation', days: [
    { title: 'Le bonheur véritable', reference: 'Psaume 1', book: 'PSA', chapter: 1 }, { title: 'Le Seigneur, mon berger', reference: 'Psaume 23', book: 'PSA', chapter: 23 }, { title: 'La grandeur de Dieu', reference: 'Psaume 8', book: 'PSA', chapter: 8 }, { title: 'Un cœur pur', reference: 'Psaume 51', book: 'PSA', chapter: 51 }, { title: 'La confiance', reference: 'Psaume 27', book: 'PSA', chapter: 27 }, { title: 'La reconnaissance', reference: 'Psaume 103', book: 'PSA', chapter: 103 }, { title: 'La louange', reference: 'Psaume 150', book: 'PSA', chapter: 150 },
  ] },
  { id: 'jesus-14', title: 'Découvrir la vie de Jésus', description: 'Lisez une sélection de passages de l’Évangile selon Marc.', duration: 14, category: 'Évangile', days: [
    { title: 'Le commencement', reference: 'Marc 1', book: 'MRK', chapter: 1 }, { title: 'L’appel des disciples', reference: 'Marc 2', book: 'MRK', chapter: 2 }, { title: 'Les enseignements', reference: 'Marc 3', book: 'MRK', chapter: 3 }, { title: 'La tempête apaisée', reference: 'Marc 4', book: 'MRK', chapter: 4 }, { title: 'La foi', reference: 'Marc 5', book: 'MRK', chapter: 5 }, { title: 'La compassion', reference: 'Marc 6', book: 'MRK', chapter: 6 }, { title: 'La confession de Pierre', reference: 'Marc 8', book: 'MRK', chapter: 8 }, { title: 'La transfiguration', reference: 'Marc 9', book: 'MRK', chapter: 9 }, { title: 'Le service', reference: 'Marc 10', book: 'MRK', chapter: 10 }, { title: 'L’entrée à Jérusalem', reference: 'Marc 11', book: 'MRK', chapter: 11 }, { title: 'Veiller', reference: 'Marc 13', book: 'MRK', chapter: 13 }, { title: 'Le dernier repas', reference: 'Marc 14', book: 'MRK', chapter: 14 }, { title: 'La crucifixion', reference: 'Marc 15', book: 'MRK', chapter: 15 }, { title: 'La résurrection', reference: 'Marc 16', book: 'MRK', chapter: 16 },
  ] },
];
type PlanProgress = Record<string, { startedAt: string; completed: number[] }>;
const PLAN_STORAGE_KEY = 'clover-bible-reading-plans-v1';
function readPlanProgress(): PlanProgress { try { return JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY) || '{}') as PlanProgress; } catch { return {}; } }
function savePlanProgress(value: PlanProgress) { try { localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(value)); } catch { /* stockage local indisponible */ } }
export function PlansPage() {
  const [progress, setProgress] = useState<PlanProgress>(readPlanProgress);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const activePlan = selectedPlan ? READING_PLANS.find(plan => plan.id === selectedPlan) : null;
  function updatePlan(planId: string, completed: number[]) { const next = { ...progress, [planId]: { startedAt: progress[planId]?.startedAt || new Date().toISOString(), completed } }; setProgress(next); savePlanProgress(next); }
  function openDay(book: string, chapter: number) { try { localStorage.setItem('clover-bible-last-book-v1', book); localStorage.setItem('clover-bible-last-chapter-v1', String(chapter)); } catch { /* stockage local indisponible */ } window.location.href = '/read'; }
  return <div className="page-content"><PageHeading eyebrow="ACCOMPAGNEMENT" title="Plans de lecture" description="Choisissez un parcours, avancez à votre rythme et cochez chaque lecture terminée." />
    {activePlan ? <><button className="text-link plan-back" onClick={() => setSelectedPlan(null)}><ArrowRight size={14} className="plan-back-icon"/> Tous les plans</button><section className="settings-card plan-detail"><div className="plan-card-topline"><span className="plan-category">{activePlan.category}</span><span>{activePlan.duration} jours</span></div><h2>{activePlan.title}</h2><p>{activePlan.description}</p><div className="progress-track plan-progress"><span style={{ width: `${(progress[activePlan.id]?.completed.length || 0) / activePlan.days.length * 100}%` }}/></div><div className="plan-progress-label">{progress[activePlan.id]?.completed.length || 0} / {activePlan.days.length} lectures terminées</div><div className="plan-day-list">{activePlan.days.map((day, index) => { const done = progress[activePlan.id]?.completed.includes(index) || false; return <article className={`plan-day${done ? ' is-complete' : ''}`} key={`${activePlan.id}-${index}`}><button type="button" className="plan-day-check" aria-label={done ? 'Marquer comme non terminé' : 'Marquer comme terminé'} onClick={() => { const current = progress[activePlan.id]?.completed || []; updatePlan(activePlan.id, done ? current.filter(item => item !== index) : [...current, index]); }}>{done && <Check size={15}/>}</button><div className="plan-day-copy"><span>JOUR {index + 1}</span><strong>{day.title}</strong><small>{day.reference}</small></div><button type="button" className="button button-secondary plan-read-button" onClick={() => openDay(day.book, day.chapter)}>Lire <ArrowRight size={14}/></button></article>; })}</div>{progress[activePlan.id]?.completed.length === activePlan.days.length && <p className="plan-finished"><Check size={16}/> Vous avez terminé ce parcours.</p>}</section></> : <><div className="plans-intro"><span><Check size={15}/> Progression enregistrée sur cet appareil</span><span>{Object.values(progress).filter(item => item.completed.length).length} plan(s) commencé(s)</span></div><div className="reading-plan-grid">{READING_PLANS.map(plan => { const count = progress[plan.id]?.completed.length || 0; return <article className="reading-plan-card" key={plan.id}><div className="plan-card-topline"><span className="plan-category">{plan.category}</span><span>{plan.duration} jours</span></div><div className="plan-card-icon"><CalendarDays size={21}/></div><h2>{plan.title}</h2><p>{plan.description}</p><div className="progress-track"><span style={{ width: `${count / plan.days.length * 100}%` }}/></div><div className="plan-progress-label">{count} / {plan.days.length} lectures terminées</div><button type="button" className="button button-primary" onClick={() => setSelectedPlan(plan.id)}>{count ? 'Continuer le plan' : 'Commencer'} <ArrowRight size={15}/></button></article>; })}</div></>}
  </div>;
}
export function NotesPage() {
  const [notes, setNotes] = useState<StudyNote[]>(() => readStudyData().notes);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const filtered = notes.filter(note => `${note.reference} ${note.text}`.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr')));
  return <div className="page-content"><PageHeading eyebrow="VOTRE ESPACE" title="Notes bibliques" description="Retrouvez vos réflexions et annotations associées aux versets." />
    <label className="search-field"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher dans mes notes…" /></label>
    {filtered.length ? <div className="study-note-list">{filtered.map(note => <article className="study-note-card" key={note.id}><div className="study-note-meta"><strong>{note.reference}</strong><time>{new Date(note.updatedAt).toLocaleDateString('fr-FR')}</time></div>{editing === note.id ? <><textarea value={draft} onChange={e => setDraft(e.target.value)} rows={4}/><div className="study-note-actions"><button className="button button-primary" onClick={() => { if (draft.trim()) setNotes(updateStudyNote(note.id, draft)); setEditing(null); }}>Enregistrer</button><button className="button button-secondary" onClick={() => setEditing(null)}>Annuler</button></div></> : <><p>{note.text}</p><div className="study-note-actions"><button className="text-link" onClick={() => { setEditing(note.id); setDraft(note.text); }}><Pencil size={14}/> Modifier</button><button className="text-link danger-link" onClick={() => setNotes(deleteStudyNote(note.id))}><Trash2 size={14}/> Supprimer</button></div></>}</article>)}</div> : <div className="empty-state large-empty"><span className="empty-icon"><NotebookPen size={22}/></span><h3>Aucune note pour le moment</h3><p>Dans le lecteur, sélectionnez un verset puis choisissez « Note » pour y associer votre réflexion.</p><Link to="/read" className="button button-primary"><BookOpen size={16}/> Ouvrir le lecteur</Link></div>}
  </div>;
}
export function StatsPage() {
  const stats = getStudyStats();
  const { dailyGoalMinutes } = usePreferences();
  const percent = Math.min(100, Math.round((stats.todayMinutes / dailyGoalMinutes) * 100));
  return <div className="page-content"><PageHeading eyebrow="VOTRE PARCOURS" title="Progression" description="Suivez votre régularité et votre activité de lecture biblique." />
    <div className="stats-overview"><article><span>Lecture aujourd’hui</span><strong>{stats.todayMinutes} min</strong><small>Objectif : {dailyGoalMinutes} min</small><div className="progress-track"><span style={{width: `${percent}%`}}/></div></article><article><span>Temps cumulé</span><strong>{stats.totalMinutes} min</strong><small>Depuis cet appareil</small></article><article><span>Série actuelle</span><strong>{stats.streak} jour{stats.streak > 1 ? 's' : ''}</strong><small>Jours consécutifs avec lecture</small></article><article><span>Chapitres terminés</span><strong>{stats.chaptersRead}</strong><small>Marqués comme lus</small></article></div>
    <section className="settings-card weekly-stats"><div className="settings-heading"><span className="settings-icon"><BarChart3 size={18}/></span><div><h2>Cette semaine</h2><p>Minutes de lecture enregistrées sur cet appareil.</p></div></div><div className="week-bars">{stats.week.map(day => <div key={day.label}><div className="week-bar-track"><span style={{height: `${Math.max(3, Math.min(100, day.minutes * 4))}%`}}/></div><strong>{day.minutes}</strong><small>{day.label}</small></div>)}</div></section>
    <div className="stats-secondary"><article><strong>{stats.notes}</strong><span>Notes personnelles</span><Link to="/notes">Voir mes notes <ArrowRight size={14}/></Link></article><article><strong>{stats.highlights}</strong><span>Versets surlignés</span><Link to="/read">Continuer l’étude <ArrowRight size={14}/></Link></article></div>
  </div>;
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
  const [updateStatus, setUpdateStatus] = useState('');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [releaseUrl, setReleaseUrl] = useState('');
  async function checkForUpdates() {
    setCheckingUpdate(true); setUpdateStatus('Recherche de la dernière version…'); setReleaseUrl('');
    try {
      const response = await fetch('https://api.github.com/repos/rubengermain4-exe/Bible/releases?per_page=10', { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error(`GitHub a répondu ${response.status}.`);
      const releases = await response.json() as { tag_name?: string; html_url?: string; assets?: { name: string; browser_download_url: string }[] }[];
      const release = releases.find(item => item.assets?.some(asset => asset.name.toLowerCase().endsWith('.exe')));
      const installer = release?.assets?.find(asset => asset.name.toLowerCase().endsWith('.exe'));
      if (!release || !installer) { setUpdateStatus('Aucun installateur Windows n’est actuellement disponible dans les versions GitHub.'); return; }
      const current = '0.1.0';
      const assetVersion = installer.name.match(/(?:_|-|v)(\d+\.\d+\.\d+)/i)?.[1];
      const releaseVersion = String(release.tag_name || '').replace(/^v/, '');
      const latest = /^\d+\.\d+\.\d+$/.test(releaseVersion) ? releaseVersion : assetVersion;
      if (latest && latest.localeCompare(current, undefined, { numeric: true, sensitivity: 'base' }) > 0) setUpdateStatus(`La version ${latest} est disponible. Téléchargez-la pour installer la mise à jour.`);
      else if (latest === current) setUpdateStatus(`Vous utilisez la version ${current}, identique à celle de l’installateur publié.`);
      else setUpdateStatus('Un installateur Windows est disponible. Ouvrez les téléchargements GitHub pour vérifier la version proposée.');
      setReleaseUrl(installer.browser_download_url || release.html_url || 'https://github.com/rubengermain4-exe/Bible/releases');
    } catch (error) { setUpdateStatus(error instanceof Error ? `Vérification impossible : ${error.message}` : 'Vérification impossible. Vérifiez votre connexion.'); }
    finally { setCheckingUpdate(false); }
  }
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
    <section className="settings-card"><div className="settings-heading"><span className="settings-icon"><ArrowRight size={18}/></span><div><h2>Mises à jour</h2><p>Recherchez une nouvelle version de Bible by Clover. Rien ne se télécharge sans votre action.</p></div></div><button type="button" className="button button-primary" onClick={() => void checkForUpdates()} disabled={checkingUpdate}>{checkingUpdate ? 'Vérification…' : 'Vérifier les mises à jour'} <ArrowRight size={15}/></button>{updateStatus && <p className="update-status" role="status">{updateStatus}</p>}{releaseUrl && <a className="button button-secondary update-download" href={releaseUrl} target="_blank" rel="noreferrer">Télécharger la mise à jour <ArrowRight size={14}/></a>}<p className="settings-footnote">La vérification contacte l’API publique des versions GitHub. L’installation reste manuelle.</p></section>
    <section className="settings-card account-settings"><div className="settings-heading"><span className="settings-icon"><ShieldCheck size={18} /></span><div><h2>Compte et confidentialité</h2><p>{user ? 'Votre session Supabase est active.' : 'Vous utilisez l’application sans compte.'}</p></div></div><Link to={user ? '/profile' : '/auth'} className="button button-secondary">{user ? 'Gérer mon profil' : 'Connexion et compte'} <ArrowRight size={15} /></Link><a className="text-link privacy-settings-link" href="https://github.com/rubengermain4-exe/Bible/blob/main/PRIVACY.md" target="_blank" rel="noreferrer">Consulter la politique de confidentialité <ArrowRight size={14}/></a></section>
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
