import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Highlighter,
  Maximize2,
  Minimize2,
  NotebookPen,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { supabase } from '../lib/supabase';
import { VERSES } from '../data/verses';
import type { Verse } from '../data/verses';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import {
  markChapterRead,
  readStudyData,
  saveStudyNote,
  setVerseHighlight,
} from '../lib/study';
import type { HighlightColor } from '../lib/study';
import { EASE_EDITORIAL, OrnamentalRule, SPRING_SILK, SPRING_TACTILE } from '../components/Motion';
import { NoteModal } from '../components/NoteModal';
import { useToast } from '../components/Toast';

const chapterVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 28 : direction < 0 ? -28 : 0,
    filter: 'blur(2px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -22 : direction < 0 ? 22 : 0,
    filter: 'blur(2px)',
  }),
};

const HIGHLIGHT_OPTIONS: { color: HighlightColor; label: string }[] = [
  { color: 'gold', label: 'Or' },
  { color: 'blue', label: 'Azuré' },
  { color: 'green', label: 'Sauge' },
  { color: 'rose', label: 'Rose' },
];

export function ReadPage() {
  const { user } = useAuth();
  const { show } = useToast();
  const { has: hasFavorite, toggle: toggleFavorite } = useFavorites();

  const [bookId, setBookId] = useState(() => {
    try {
      return localStorage.getItem('clover-bible-last-book-v1') || 'GEN';
    } catch {
      return 'GEN';
    }
  });
  const [chapterNumber, setChapterNumber] = useState(() => {
    try {
      const value = Number(localStorage.getItem('clover-bible-last-chapter-v1'));
      return Number.isInteger(value) && value > 0 ? value : 1;
    } catch {
      return 1;
    }
  });
  const [direction, setDirection] = useState(0);
  const [positionReady, setPositionReady] = useState(false);
  const skipPositionSave = useRef(false);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<'books' | 'chapters'>('books');
  const [bookQuery, setBookQuery] = useState('');

  const [selectedVerseId, setSelectedVerseId] = useState<string | null>(null);
  const [verseMenu, setVerseMenu] = useState<{ x: number; y: number; verseId: string } | null>(
    null,
  );
  const [noteModalVerse, setNoteModalVerse] = useState<Verse | null>(null);

  const [highlights, setHighlights] = useState(() => readStudyData().highlights);
  const [completedChapters, setCompletedChapters] = useState(
    () => readStudyData().completedChapters,
  );
  const [noteVersion, setNoteVersion] = useState(0);
  const [readerFontSize, setReaderFontSize] = useState(18);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);

  const verseMenuRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const readingStageRef = useRef<HTMLDivElement>(null);

  const selectedMeta = BIBLE_BOOKS.find((book) => book.id === bookId) ?? BIBLE_BOOKS[0]!;
  const chapterKey = `${bookId}:${chapterNumber}`;
  const isChapterRead = completedChapters.includes(chapterKey);

  const selectedChapter = useMemo(() => {
    const prefix = `${selectedMeta.name === 'Psaumes' ? 'Psaume' : selectedMeta.name} ${chapterNumber}:`;
    return VERSES.filter(
      (verse) => verse.book === selectedMeta.name && verse.reference.startsWith(prefix),
    );
  }, [selectedMeta.name, chapterNumber]);

  const selectedVerse = useMemo(
    () => (selectedVerseId ? selectedChapter.find((v) => v.id === selectedVerseId) ?? null : null),
    [selectedVerseId, selectedChapter],
  );

  const noteVerseIds = useMemo(() => {
    void noteVersion;
    return new Set(readStudyData().notes.map((n) => n.verseId));
  }, [noteVersion, bookId, chapterNumber]);

  const filteredBooks = useMemo(() => {
    const needle = bookQuery.trim().toLocaleLowerCase('fr');
    if (!needle) return BIBLE_BOOKS;
    return BIBLE_BOOKS.filter((book) => book.name.toLocaleLowerCase('fr').includes(needle));
  }, [bookQuery]);

  useEffect(() => {
    setSelectedVerseId(null);
    setVerseMenu(null);
    setScrollProgress(0);
  }, [bookId, chapterNumber]);

  // Smooth reading scroll progress bar
  useEffect(() => {
    const updateProgress = () => {
      const stage = readingStageRef.current;
      if (document.fullscreenElement === stage && stage) {
        const max = stage.scrollHeight - stage.clientHeight;
        setScrollProgress(max > 0 ? Math.min(100, (stage.scrollTop / max) * 100) : 0);
        return;
      }
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    const stage = readingStageRef.current;
    stage?.addEventListener('scroll', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      stage?.removeEventListener('scroll', updateProgress);
    };
  }, [bookId, chapterNumber, isReaderFullscreen]);

  // Keyboard arrow navigation between chapters
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (noteModalVerse || pickerOpen) return;
      const tag = (event.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (event.key === 'Escape') {
        setSelectedVerseId(null);
        setVerseMenu(null);
        return;
      }
      if (event.key === 'ArrowLeft' && chapterNumber > 1) {
        goChapter(chapterNumber - 1);
      } else if (event.key === 'ArrowRight' && chapterNumber < selectedMeta.chapters) {
        goChapter(chapterNumber + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chapterNumber, selectedMeta.chapters, noteModalVerse, pickerOpen]);

  useEffect(() => {
    if (!verseMenu) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (verseMenuRef.current && !verseMenuRef.current.contains(event.target as Node)) {
        setVerseMenu(null);
      }
    };
    document.addEventListener('pointerdown', closeOnOutside);
    return () => document.removeEventListener('pointerdown', closeOnOutside);
  }, [verseMenu]);

  // Restore remote reading position if authenticated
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
        if (error) console.warn('Reading position could not be restored:', error.message);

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

  // Save reading position locally and to Supabase
  useEffect(() => {
    if (!positionReady || skipPositionSave.current) return;
    try {
      localStorage.setItem('clover-bible-last-book-v1', bookId);
      localStorage.setItem('clover-bible-last-chapter-v1', String(chapterNumber));
    } catch {
      /* La lecture reste disponible sans stockage local. */
    }
    if (user && supabase) {
      void supabase
        .from('user_reading_progress')
        .upsert(
          {
            user_id: user.id,
            book_id: bookId,
            chapter_number: chapterNumber,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' },
        )
        .then(({ error }) => {
          if (error) console.warn('Reading position could not be synchronized:', error.message);
        });
    }
  }, [bookId, chapterNumber, positionReady, user?.id]);

  // Reading time tracker (1 min intervals)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const today = new Date().toLocaleDateString('en-CA');
      try {
        const raw = localStorage.getItem('clover-bible-study-v1');
        const data = raw
          ? JSON.parse(raw)
          : { notes: [], highlights: {}, minutesByDay: {}, completedChapters: [] };
        data.minutesByDay = data.minutesByDay || {};
        data.minutesByDay[today] = (data.minutesByDay[today] || 0) + 1;
        localStorage.setItem('clover-bible-study-v1', JSON.stringify(data));
      } catch {
        /* statistiques locales facultatives */
      }
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Picker outside click / Escape
  useEffect(() => {
    if (!pickerOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setPickerOpen(false);
      }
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

  function goChapter(target: number) {
    if (target < 1 || target > selectedMeta.chapters || target === chapterNumber) return;
    setDirection(target > chapterNumber ? 1 : -1);
    setChapterNumber(target);
    if (document.fullscreenElement === readingStageRef.current) {
      readingStageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function chooseBook(id: string) {
    setDirection(1);
    setBookId(id);
    setChapterNumber(1);
    setPickerTab('chapters');
    setBookQuery('');
  }

  function chooseChapter(chapter: number) {
    setDirection(chapter >= chapterNumber ? 1 : -1);
    setChapterNumber(chapter);
    setPickerOpen(false);
  }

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

  function toggleChapterRead() {
    const next = markChapterRead(bookId, chapterNumber, !isChapterRead);
    setCompletedChapters(next);
    show(
      !isChapterRead
        ? `${selectedMeta.name} ${chapterNumber} marqué comme lu`
        : `${selectedMeta.name} ${chapterNumber} retiré des chapitres lus`,
      !isChapterRead ? 'success' : 'info',
    );
  }

  function handleSaveNote(verse: Verse, text: string) {
    saveStudyNote(verse, text);
    setNoteVersion((v) => v + 1);
    show(`Note enregistrée pour ${verse.reference}`, 'success');
  }

  function handleCopyVerse(verse: Verse) {
    void navigator.clipboard
      ?.writeText(`« ${verse.text} » — ${verse.reference} (${verse.translation})`)
      .then(() => show(`${verse.reference} copié`, 'success'))
      .catch(() => show('Copie impossible', 'info'));
  }

  function handleHighlight(verse: Verse, color: HighlightColor | null) {
    setHighlights(setVerseHighlight(verse.id, color));
    show(color ? `${verse.reference} surligné` : 'Surlignage retiré', 'gold');
  }

  return (
    <div className="page-content reader-page">
      <div className="page-heading reader-heading-compact">
        <div className="eyebrow">LECTURE · {selectedMeta.testament.toUpperCase()}</div>
        <h1>Lire la Bible</h1>
        <p>Parcourez les 66 livres, sélectionnez un verset pour l’annoter ou le surligner.</p>
      </div>

      <div className="bible-reading-stage" ref={readingStageRef}>
        <div className="bible-reader-toolbar">
          <div className="bible-picker-anchor" ref={pickerRef}>
            <button
              type="button"
              className={`bible-picker-trigger${pickerOpen ? ' is-open' : ''}`}
              onClick={() => setPickerOpen((open) => !open)}
              aria-expanded={pickerOpen}
              aria-haspopup="dialog"
            >
              <span className="bible-picker-trigger-icon">
                <BookOpen size={17} />
              </span>
              <span className="bible-picker-trigger-copy">
                <small>PASSAGE EN COURS</small>
                <strong>
                  {selectedMeta.name} <span>·</span> Chapitre {chapterNumber}
                </strong>
              </span>
              <ChevronDown size={16} className="bible-picker-chevron" />
            </button>

            <AnimatePresence>
              {pickerOpen && (
                <motion.div
                  className="bible-picker-popover"
                  role="dialog"
                  aria-label="Choisir un livre et un chapitre"
                  initial={{ opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                >
                  <div className="bible-picker-popover-head">
                    <div>
                      <span className="eyebrow">NAVIGATION BIBLIQUE</span>
                      <h3>Où souhaitez-vous lire ?</h3>
                    </div>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setPickerOpen(false)}
                      aria-label="Fermer"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <div className="bible-picker-tabs" role="tablist" aria-label="Type de sélection">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={pickerTab === 'books'}
                      className={pickerTab === 'books' ? 'active' : ''}
                      onClick={() => setPickerTab('books')}
                    >
                      Livres
                      {pickerTab === 'books' && (
                        <motion.span
                          layoutId="picker-tab-line"
                          className="picker-tab-underline"
                          transition={SPRING_SILK}
                        />
                      )}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={pickerTab === 'chapters'}
                      className={pickerTab === 'chapters' ? 'active' : ''}
                      onClick={() => setPickerTab('chapters')}
                    >
                      Chapitres <span>{selectedMeta.name}</span>
                      {pickerTab === 'chapters' && (
                        <motion.span
                          layoutId="picker-tab-line"
                          className="picker-tab-underline"
                          transition={SPRING_SILK}
                        />
                      )}
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {pickerTab === 'books' ? (
                      <motion.div
                        key="books"
                        className="bible-picker-books-panel"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                      >
                        <label className="bible-picker-search">
                          <Search size={15} />
                          <input
                            autoFocus
                            type="search"
                            value={bookQuery}
                            onChange={(event) => setBookQuery(event.target.value)}
                            placeholder="Rechercher un livre…"
                          />
                        </label>
                        {(['Ancien Testament', 'Nouveau Testament'] as const).map((testament) => {
                          const books = filteredBooks.filter((book) => book.testament === testament);
                          if (!books.length) return null;
                          return (
                            <section className="bible-picker-testament" key={testament}>
                              <div className="bible-picker-section-title">
                                {testament}
                                <span>{books.length} livres</span>
                              </div>
                              <div className="bible-picker-book-grid">
                                {books.map((book) => (
                                  <button
                                    type="button"
                                    key={book.id}
                                    className={book.id === bookId ? 'selected' : ''}
                                    onClick={() => chooseBook(book.id)}
                                  >
                                    <span>{book.name}</span>
                                    {book.id === bookId && <Check size={13} />}
                                  </button>
                                ))}
                              </div>
                            </section>
                          );
                        })}
                        {!filteredBooks.length && (
                          <p className="bible-picker-empty">Aucun livre trouvé.</p>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="chapters"
                        className="bible-picker-chapters-panel"
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                      >
                        <div className="bible-picker-current-book">
                          <span className="eyebrow">{selectedMeta.testament.toUpperCase()}</span>
                          <strong>{selectedMeta.name}</strong>
                          <button type="button" onClick={() => setPickerTab('books')}>
                            Changer
                          </button>
                        </div>
                        <p>Sélectionnez un chapitre</p>
                        <div className="bible-picker-chapter-grid">
                          {Array.from({ length: selectedMeta.chapters }, (_, i) => i + 1).map(
                            (chapter) => {
                              const done = completedChapters.includes(`${bookId}:${chapter}`);
                              return (
                                <button
                                  type="button"
                                  key={chapter}
                                  className={`${chapter === chapterNumber ? 'selected' : ''}${
                                    done && chapter !== chapterNumber ? ' is-read' : ''
                                  }`}
                                  onClick={() => chooseChapter(chapter)}
                                >
                                  {chapter}
                                </button>
                              );
                            },
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="bible-picker-footer">
                    <span>Louis Segond 1910</span>
                    <span>66 livres · 1 189 chapitres</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="reader-toolbar-group">
            <div className="reader-step-nav" role="group" aria-label="Navigation entre chapitres">
              <button
                type="button"
                className="icon-button"
                disabled={chapterNumber <= 1}
                onClick={() => goChapter(chapterNumber - 1)}
                aria-label="Chapitre précédent"
                title="Chapitre précédent (←)"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="reader-step-count">
                {chapterNumber}/{selectedMeta.chapters}
              </span>
              <button
                type="button"
                className="icon-button"
                disabled={chapterNumber >= selectedMeta.chapters}
                onClick={() => goChapter(chapterNumber + 1)}
                aria-label="Chapitre suivant"
                title="Chapitre suivant (→)"
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="reader-font-controls" role="group" aria-label="Taille du texte">
              <button
                type="button"
                onClick={() => setReaderFontSize((v) => Math.max(14, v - 1))}
                aria-label="Réduire la police"
              >
                A−
              </button>
              <span className="reader-font-value">{readerFontSize}</span>
              <button
                type="button"
                onClick={() => setReaderFontSize((v) => Math.min(26, v + 1))}
                aria-label="Agrandir la police"
              >
                A+
              </button>
            </div>

            <motion.button
              type="button"
              className={`bible-read-toggle${isChapterRead ? ' is-done' : ''}`}
              onClick={toggleChapterRead}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_TACTILE}
            >
              <Check size={15} />
              <span>{isChapterRead ? 'Lu' : 'Marquer lu'}</span>
            </motion.button>

            <button
              type="button"
              className="bible-fullscreen-button"
              onClick={() => void toggleReaderFullscreen()}
              aria-label={isReaderFullscreen ? 'Quitter le plein écran' : 'Lire en plein écran'}
              title={isReaderFullscreen ? 'Quitter le plein écran (Échap)' : 'Lire en plein écran'}
            >
              {isReaderFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              <span>{isReaderFullscreen ? 'Quitter' : 'Focus'}</span>
            </button>
          </div>
        </div>

        <article className="bible-reader-card">
          <div className="reader-progress-track" aria-hidden="true">
            <motion.span
              className="reader-progress-fill"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={`${bookId}-${chapterNumber}`}
              custom={direction}
              variants={chapterVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
            >
              <header className="bible-reader-heading">
                <span className="eyebrow">{selectedMeta.testament.toUpperCase()}</span>
                <h2>{selectedMeta.name}</h2>
                <div className="reader-chapter-meta">
                  <span>Chapitre {chapterNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedChapter.length} versets</span>
                  <span aria-hidden="true">·</span>
                  <span>LSG 1910</span>
                </div>
                <OrnamentalRule className="reader-ornament" />
              </header>

              {selectedChapter.length ? (
                <div className="bible-verses" style={{ fontSize: `${readerFontSize}px` }}>
                  {selectedChapter.map((verse) => {
                    const isSelected = selectedVerseId === verse.id;
                    const highlight = highlights[verse.id];
                    const hasNote = noteVerseIds.has(verse.id);
                    const verseNum = verse.reference.split(':').at(-1);
                    return (
                      <button
                        type="button"
                        style={{ fontSize: `${readerFontSize}px` }}
                        className={`bible-verse${isSelected ? ' is-selected' : ''}${
                          highlight ? ` highlight-${highlight}` : ''
                        }`}
                        key={verse.id}
                        onClick={() => setSelectedVerseId(isSelected ? null : verse.id)}
                        onContextMenu={(event) => {
                          event.preventDefault();
                          setSelectedVerseId(verse.id);
                          setVerseMenu({ x: event.clientX, y: event.clientY, verseId: verse.id });
                        }}
                        aria-pressed={isSelected}
                      >
                        <sup className="verse-num">{verseNum}</sup>
                        <span className="verse-body">{verse.text}</span>
                        {hasNote && (
                          <span className="verse-note-indicator" title="Note associée">
                            <NotebookPen size={12} aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="bible-import-notice">
                  <BookOpen size={24} />
                  <h3>Chapitre introuvable</h3>
                  <p>
                    Ce chapitre n’a pas été trouvé dans le corpus Louis Segond 1910 intégré.
                  </p>
                </div>
              )}

              <footer className="bible-chapter-navigation">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={chapterNumber <= 1}
                  onClick={() => goChapter(chapterNumber - 1)}
                >
                  <ChevronLeft size={15} />
                  Précédent
                </button>
                <div className="chapter-nav-center">
                  <strong>
                    {selectedMeta.name} {chapterNumber}
                  </strong>
                  <span>
                    {chapterNumber} sur {selectedMeta.chapters}
                  </span>
                </div>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={chapterNumber >= selectedMeta.chapters}
                  onClick={() => goChapter(chapterNumber + 1)}
                >
                  Suivant
                  <ChevronRight size={15} />
                </button>
              </footer>
            </motion.div>
          </AnimatePresence>
        </article>

        {/* Floating Quick Verse Action Dock */}
        <AnimatePresence>
          {selectedVerse && !verseMenu && (
            <motion.div
              className="verse-action-dock"
              role="toolbar"
              aria-label={`Actions pour ${selectedVerse.reference}`}
              initial={{ opacity: 0, y: 26, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.94 }}
              transition={SPRING_SILK}
            >
              <span className="dock-ref">{selectedVerse.reference}</span>
              <span className="dock-divider" aria-hidden="true" />
              <div className="dock-colors" role="group" aria-label="Surligner">
                {HIGHLIGHT_OPTIONS.map(({ color, label }) => (
                  <motion.button
                    key={color}
                    type="button"
                    className={`highlight-choice highlight-choice-${color}${
                      highlights[selectedVerse.id] === color ? ' is-current' : ''
                    }`}
                    aria-label={`Surligner en ${label}`}
                    title={`Surligner en ${label}`}
                    whileHover={{ scale: 1.18 }}
                    whileTap={{ scale: 0.88 }}
                    onClick={() =>
                      handleHighlight(
                        selectedVerse,
                        highlights[selectedVerse.id] === color ? null : color,
                      )
                    }
                  />
                ))}
              </div>
              <span className="dock-divider" aria-hidden="true" />
              <button
                type="button"
                className="dock-btn"
                onClick={() => setNoteModalVerse(selectedVerse)}
                title="Ajouter une note"
              >
                <Pencil size={15} />
                <span>Note</span>
              </button>
              <button
                type="button"
                className={`dock-btn${hasFavorite(selectedVerse.id) ? ' is-active' : ''}`}
                onClick={() => {
                  const next = !hasFavorite(selectedVerse.id);
                  toggleFavorite(selectedVerse.id);
                  show(
                    next
                      ? `${selectedVerse.reference} ajouté aux favoris`
                      : `${selectedVerse.reference} retiré des favoris`,
                    next ? 'gold' : 'info',
                  );
                }}
                title={hasFavorite(selectedVerse.id) ? 'Retirer des favoris' : 'Favori'}
              >
                <Bookmark
                  size={15}
                  fill={hasFavorite(selectedVerse.id) ? 'currentColor' : 'none'}
                />
                <span>Favori</span>
              </button>
              <button
                type="button"
                className="dock-btn"
                onClick={() => handleCopyVerse(selectedVerse)}
                title="Copier le verset"
              >
                <Copy size={15} />
                <span>Copier</span>
              </button>
              <button
                type="button"
                className="icon-button dock-close"
                aria-label="Fermer la barre d’actions"
                onClick={() => setSelectedVerseId(null)}
              >
                <X size={15} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right-click context menu */}
        <AnimatePresence>
          {verseMenu &&
            (() => {
              const verse = VERSES.find((item) => item.id === verseMenu.verseId);
              if (!verse) return null;
              const menuWidth = 264;
              const menuHeight = 390;
              const x = Math.max(8, Math.min(verseMenu.x, window.innerWidth - menuWidth - 8));
              const y = Math.max(8, Math.min(verseMenu.y, window.innerHeight - menuHeight - 8));
              return (
                <motion.div
                  ref={verseMenuRef}
                  className="verse-context-menu"
                  role="menu"
                  aria-label={`Actions pour ${verse.reference}`}
                  style={{ left: x, top: y }}
                  onContextMenu={(event) => event.preventDefault()}
                  initial={{ opacity: 0, scale: 0.94, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                >
                  <div className="verse-context-menu-heading">
                    <span>{verse.reference}</span>
                    <button
                      type="button"
                      aria-label="Fermer le menu"
                      onClick={() => setVerseMenu(null)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setNoteModalVerse(verse);
                      setVerseMenu(null);
                    }}
                  >
                    <Pencil size={15} /> Ajouter une note
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      const next = !hasFavorite(verse.id);
                      toggleFavorite(verse.id);
                      show(
                        next
                          ? `${verse.reference} ajouté aux favoris`
                          : `${verse.reference} retiré des favoris`,
                        next ? 'gold' : 'info',
                      );
                      setVerseMenu(null);
                    }}
                  >
                    <Bookmark size={15} />{' '}
                    {hasFavorite(verse.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      handleCopyVerse(verse);
                      setVerseMenu(null);
                    }}
                  >
                    <Copy size={15} /> Copier le verset
                  </button>
                  <div className="verse-context-menu-divider" />
                  <div className="verse-context-menu-label">Taille du texte</div>
                  <div className="verse-context-menu-font">
                    <button
                      type="button"
                      onClick={() => setReaderFontSize((value) => Math.max(14, value - 1))}
                    >
                      A−
                    </button>
                    <span>{readerFontSize}px</span>
                    <button
                      type="button"
                      onClick={() => setReaderFontSize((value) => Math.min(26, value + 1))}
                    >
                      A+
                    </button>
                  </div>
                  <div className="verse-context-menu-divider" />
                  <div className="verse-context-menu-label">Surligner le verset</div>
                  <div className="verse-context-menu-colors">
                    {HIGHLIGHT_OPTIONS.map(({ color, label }) => (
                      <button
                        key={color}
                        type="button"
                        className={`highlight-choice highlight-choice-${color}`}
                        aria-label={`Surligner en ${label}`}
                        title={`Surligner en ${label}`}
                        onClick={() => {
                          handleHighlight(verse, color);
                          setVerseMenu(null);
                        }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!highlights[verse.id]}
                    onClick={() => {
                      handleHighlight(verse, null);
                      setVerseMenu(null);
                    }}
                  >
                    <Highlighter size={15} /> Retirer le surlignage
                  </button>
                  <div className="verse-context-menu-divider" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      toggleChapterRead();
                      setVerseMenu(null);
                    }}
                  >
                    {isChapterRead ? <Check size={15} /> : <BookOpen size={15} />}{' '}
                    {isChapterRead ? 'Chapitre déjà lu' : 'Marquer le chapitre comme lu'}
                  </button>
                </motion.div>
              );
            })()}
        </AnimatePresence>

        <NoteModal
          verse={noteModalVerse}
          onClose={() => setNoteModalVerse(null)}
          onSave={handleSaveNote}
        />
      </div>
    </div>
  );
}
