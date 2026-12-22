import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bookmark,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Flame,
  Heart,
  Highlighter,
  LockKeyhole,
  Moon,
  NotebookPen,
  Pencil,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { usePreferences } from '../contexts/PreferencesContext';
import { getVerseOfDay, searchVerses, VERSES } from '../data/verses';
import type { Verse } from '../data/verses';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import { deleteStudyNote, getStudyStats, readStudyData, updateStudyNote } from '../lib/study';
import type { StudyNote } from '../lib/study';
import {
  AnimatedNumber,
  EASE_EDITORIAL,
  OrnamentalRule,
  ProgressRing,
  Reveal,
  SPRING_SILK,
  SPRING_TACTILE,
  SpotlightCard,
} from '../components/Motion';
import { VerseCard } from '../components/VerseCard';
import { useToast } from '../components/Toast';

export { ReadPage } from './ReadPage';

function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <Reveal className="page-heading" y={10}>
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </Reveal>
  );
}

function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="section-title-row">
      <h2>{title}</h2>
      {action}
    </div>
  );
}

const SEARCH_SUGGESTIONS = ['Paix', 'Psaume 23', 'Espérance', 'Amour', 'Foi', 'Lumière'];

type ReadingPlan = {
  id: string;
  title: string;
  description: string;
  duration: number;
  category: string;
  days: { title: string; reference: string; book: string; chapter: number }[];
};

const READING_PLANS: ReadingPlan[] = [
  {
    id: 'creation-7',
    title: 'Les origines',
    description: 'Parcourez les premiers récits de la Genèse et les fondements de la foi.',
    duration: 7,
    category: 'Découverte',
    days: [
      { title: 'La création', reference: 'Genèse 1', book: 'GEN', chapter: 1 },
      { title: 'Le repos et le jardin', reference: 'Genèse 2', book: 'GEN', chapter: 2 },
      { title: 'La chute', reference: 'Genèse 3', book: 'GEN', chapter: 3 },
      { title: 'Caïn et Abel', reference: 'Genèse 4', book: 'GEN', chapter: 4 },
      { title: 'Noé', reference: 'Genèse 6', book: 'GEN', chapter: 6 },
      { title: 'L’alliance', reference: 'Genèse 9', book: 'GEN', chapter: 9 },
      { title: 'La promesse', reference: 'Genèse 12', book: 'GEN', chapter: 12 },
    ],
  },
  {
    id: 'psaumes-7',
    title: '7 jours avec les Psaumes',
    description: 'Des textes de prière, de confiance et d’espérance pour chaque jour.',
    duration: 7,
    category: 'Méditation',
    days: [
      { title: 'Le bonheur véritable', reference: 'Psaume 1', book: 'PSA', chapter: 1 },
      { title: 'Le Seigneur, mon berger', reference: 'Psaume 23', book: 'PSA', chapter: 23 },
      { title: 'La grandeur de Dieu', reference: 'Psaume 8', book: 'PSA', chapter: 8 },
      { title: 'Un cœur pur', reference: 'Psaume 51', book: 'PSA', chapter: 51 },
      { title: 'La confiance', reference: 'Psaume 27', book: 'PSA', chapter: 27 },
      { title: 'La reconnaissance', reference: 'Psaume 103', book: 'PSA', chapter: 103 },
      { title: 'La louange', reference: 'Psaume 150', book: 'PSA', chapter: 150 },
    ],
  },
  {
    id: 'jesus-14',
    title: 'Découvrir la vie de Jésus',
    description: 'Lisez une sélection de passages de l’Évangile selon Marc.',
    duration: 14,
    category: 'Évangile',
    days: [
      { title: 'Le commencement', reference: 'Marc 1', book: 'MRK', chapter: 1 },
      { title: 'L’appel des disciples', reference: 'Marc 2', book: 'MRK', chapter: 2 },
      { title: 'Les enseignements', reference: 'Marc 3', book: 'MRK', chapter: 3 },
      { title: 'La tempête apaisée', reference: 'Marc 4', book: 'MRK', chapter: 4 },
      { title: 'La foi', reference: 'Marc 5', book: 'MRK', chapter: 5 },
      { title: 'La compassion', reference: 'Marc 6', book: 'MRK', chapter: 6 },
      { title: 'La confession de Pierre', reference: 'Marc 8', book: 'MRK', chapter: 8 },
      { title: 'La transfiguration', reference: 'Marc 9', book: 'MRK', chapter: 9 },
      { title: 'Le service', reference: 'Marc 10', book: 'MRK', chapter: 10 },
      { title: 'L’entrée à Jérusalem', reference: 'Marc 11', book: 'MRK', chapter: 11 },
      { title: 'Veiller', reference: 'Marc 13', book: 'MRK', chapter: 13 },
      { title: 'Le dernier repas', reference: 'Marc 14', book: 'MRK', chapter: 14 },
      { title: 'La crucifixion', reference: 'Marc 15', book: 'MRK', chapter: 15 },
      { title: 'La résurrection', reference: 'Marc 16', book: 'MRK', chapter: 16 },
    ],
  },
];

type PlanProgress = Record<string, { startedAt: string; completed: number[] }>;
const PLAN_STORAGE_KEY = 'clover-bible-reading-plans-v1';

function readPlanProgress(): PlanProgress {
  try {
    return JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY) || '{}') as PlanProgress;
  } catch {
    return {};
  }
}

function savePlanProgress(value: PlanProgress) {
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* stockage local indisponible */
  }
}

export function DashboardPage() {
  const verse = useMemo(() => getVerseOfDay(), []);
  const { ids } = useFavorites();
  const { dailyGoalMinutes } = usePreferences();
  const { user, profile } = useAuth();
  const name = profile?.display_name || user?.user_metadata?.display_name;
  const favorites = ids
    .map((id) => VERSES.find((item) => item.id === id))
    .filter((item): item is Verse => Boolean(item))
    .slice(0, 3);
  const date = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  const studyStats = useMemo(() => getStudyStats(), []);
  const goalPercent = Math.min(100, Math.round((studyStats.todayMinutes / dailyGoalMinutes) * 100));
  const lastBookId = (() => {
    try {
      return localStorage.getItem('clover-bible-last-book-v1') || 'GEN';
    } catch {
      return 'GEN';
    }
  })();
  const lastChapter = (() => {
    try {
      return Number(localStorage.getItem('clover-bible-last-chapter-v1')) || 1;
    } catch {
      return 1;
    }
  })();
  const lastBook = BIBLE_BOOKS.find((book) => book.id === lastBookId) || BIBLE_BOOKS[0]!;
  return (
    <div className="dashboard-page">
      <Reveal className="welcome-row" y={12}>
        <div>
          <div className="eyebrow">
            <span className="eyebrow-pulse" aria-hidden="true" />
            {date}
          </div>
          <h1>{name ? `Bonjour, ${String(name).split(' ')[0]}.` : 'Bienvenue dans votre espace.'}</h1>
          <p>Un instant pour la Parole, dans le calme et à votre rythme.</p>
        </div>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={SPRING_TACTILE}>
          <Link to="/read" className="button button-primary button-cta">
            <BookOpen size={16} />
            <span>Ouvrir la lecture</span>
            <ArrowRight size={15} className="cta-arrow" />
          </Link>
        </motion.div>
      </Reveal>

      <Reveal className="daily-verse-section" delay={0.07} y={16}>
        <div className="verse-section-head">
          <span className="eyebrow">
            <Sparkles size={13} /> VERSET DU JOUR
          </span>
          <span className="verse-source-note">Louis Segond 1910</span>
        </div>
        <h2 id="verse-of-day-heading" className="sr-only">
          Verset du jour
        </h2>
        <VerseCard verse={verse} featured />
      </Reveal>

      <Reveal className="dashboard-section" delay={0.14} y={16}>
        <SectionTitle
          title="Votre rythme"
          action={
            <Link className="text-link" to="/stats">
              Voir mes statistiques <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="rhythm-grid">
          <SpotlightCard className="rhythm-card rhythm-progress" intensity={0.1}>
            <div className="rhythm-top">
              <div>
                <div className="rhythm-icon">
                  <Clock3 size={16} />
                </div>
                <div className="eyebrow">PROGRESSION DU JOUR</div>
                <div className="rhythm-primary">
                  <AnimatedNumber value={studyStats.todayMinutes} /> <span>min</span>
                </div>
              </div>
              <ProgressRing percent={goalPercent} size={66} stroke={4.5} label={`${goalPercent}%`} />
            </div>
            <p>Temps de lecture enregistré aujourd’hui</p>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Progression de lecture quotidienne"
              aria-valuemin={0}
              aria-valuemax={dailyGoalMinutes}
              aria-valuenow={Math.min(dailyGoalMinutes, studyStats.todayMinutes)}
            >
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: `${goalPercent}%` }}
                transition={{ duration: 0.9, delay: 0.2, ease: EASE_EDITORIAL }}
              />
            </div>
            <div className="progress-caption">
              <span>{goalPercent}% atteint</span>
              <span>Objectif : {dailyGoalMinutes} min</span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="rhythm-card rhythm-streak" intensity={0.1}>
            <div className={`rhythm-icon${studyStats.streak > 0 ? ' is-lit' : ''}`}>
              <Flame size={16} />
            </div>
            <div className="eyebrow">SÉRIE DE LECTURE</div>
            <div className="rhythm-primary">
              <AnimatedNumber value={studyStats.streak} />{' '}
              <span>jour{studyStats.streak === 1 ? '' : 's'}</span>
            </div>
            <p>
              <AnimatedNumber value={studyStats.chaptersRead} /> chapitre
              {studyStats.chaptersRead > 1 ? 's' : ''} marqué
              {studyStats.chaptersRead > 1 ? 's' : ''} comme lu
              {studyStats.chaptersRead > 1 ? 's' : ''}
            </p>
            <div className="quiet-note">
              <CircleHelp size={13} /> Série calculée à partir de vos jours de lecture
            </div>
          </SpotlightCard>

          <Link to="/settings" className="rhythm-card rhythm-goal">
            <div className="rhythm-icon">
              <CalendarDays size={16} />
            </div>
            <div className="eyebrow">MON OBJECTIF</div>
            <div className="rhythm-primary">
              <AnimatedNumber value={dailyGoalMinutes} /> <span>min / jour</span>
            </div>
            <p>Un rythme personnel, modifiable à tout moment</p>
            <span className="text-link">
              Ajuster mon objectif <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      </Reveal>

      <Reveal className="dashboard-lower-grid" delay={0.21} y={16}>
        <section className="dashboard-section lower-panel resume-folio" aria-labelledby="resume-heading">
          <div className="resume-folio-watermark" aria-hidden="true">
            <img src="/logo.png" alt="" draggable={false} />
          </div>
          <div className="eyebrow resume-eyebrow">REPRENDRE MA LECTURE</div>
          <div className="resume-folio-body">
            <div>
              <h3 id="resume-heading">{lastBook.name}</h3>
              <p>
                Chapitre {lastChapter} sur {lastBook.chapters} · {lastBook.testament}
              </p>
            </div>
            <Link to="/read" className="resume-folio-btn">
              <span>Reprendre</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

      </Reveal>

      <Reveal className="dashboard-lower-grid bottom-grid" delay={0.27} y={16}>
        <section className="dashboard-section lower-panel" aria-labelledby="recent-favorites-heading">
          <SectionTitle
            title="Favoris récents"
            action={
              <Link className="text-link" to="/favorites">
                Tout voir <ArrowRight size={14} />
              </Link>
            }
          />
          {favorites.length ? (
            <div className="favorite-preview-list">
              {favorites.map((item) => (
                <Link className="favorite-preview" key={item.id} to="/favorites">
                  <Bookmark size={15} />
                  <div>
                    <strong>{item.reference}</strong>
                    <span>{item.text}</span>
                  </div>
                  <ChevronRight size={15} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state compact-empty">
              <span className="empty-icon">
                <Bookmark size={18} />
              </span>
              <div>
                <h3 id="recent-favorites-heading">Vos versets conservés apparaîtront ici</h3>
                <p>Ajoutez un extrait à vos favoris avec l’icône cœur.</p>
              </div>
            </div>
          )}
        </section>

        <section
          className="dashboard-section lower-panel community-panel"
          aria-labelledby="friends-heading"
        >
          <SectionTitle
            title="Avec vos amis"
            action={
              <Link className="text-link" to="/leaderboard">
                Voir plus <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="community-preview">
            <div className="community-icon">
              <Users size={19} />
            </div>
            <div>
              <h3 id="friends-heading">Un espace à construire ensemble</h3>
              <p>
                Aucun classement n’est affiché : la communauté n’est pas encore connectée à des
                données réelles.
              </p>
              <Link to="/friends" className="text-link">
                Découvrir l’espace amis <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}

export function AnnouncementPage() {
  return (
    <div className="page-content">
      <PageHeading
        eyebrow="INFORMATIONS"
        title="Annonce"
        description="Les nouveautés de Bible by Clover et un mot tout particulier."
      />

      <Reveal className="announcement-panel" delay={0.05} y={12}>
        <section className="announcement-updates" aria-labelledby="announcement-heading">
          <div className="announcement-heading-row">
            <span className="announcement-icon"><Sparkles size={17} /></span>
            <div>
              <span className="eyebrow">À VENIR</span>
              <h3 id="announcement-heading">Les prochaines mises à jour</h3>
            </div>
          </div>
          <p>
            Retrouvez ici les nouveautés de Bible by Clover : les améliorations,
            les nouvelles fonctionnalités et les contenus qui seront ajoutés au fil du temps.
          </p>
          <div className="announcement-placeholder">
            <span className="announcement-status-dot" />
            <span>Les prochaines nouveautés seront annoncées ici.</span>
          </div>
        </section>

        <section className="mother-dedication" aria-labelledby="mother-dedication-heading">
          <div className="mother-portrait-wrap">
            <img
              className="mother-portrait"
              src="/maman-dedicace.webp"
              alt="Portrait de Avore Békalé Marie-clarisse"
            />
          </div>
          <div className="mother-dedication-copy">
            <span className="eyebrow">UN MOT DU CŒUR</span>
            <h3 id="mother-dedication-heading">Dédicace 💌 à ma maman,</h3>
            <h4>Avore Békalé Marie-clarisse</h4>
            <p>
              Mon être vivant préférer 💞, celle qui m'a sorti des ténèbres et de la solitude social.
              Que le seigneur perdure avec toi, comme il l'a toujours fait.
              Je t'aime Maman.
            </p>
          </div>
        </section>
      </Reveal>
    </div>
  );
}

export function SearchPage() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchVerses(query), [query]);

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="EXPLORER"
        title="Recherche"
        description="Retrouvez instantanément un mot, une phrase ou une référence dans les 66 livres."
      />

      <Reveal delay={0.05} y={10}>
        <label className="search-field">
          <Search size={19} />
          <span className="sr-only">Rechercher parmi les extraits disponibles</span>
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Un mot, une référence, un thème…"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="icon-button search-clear-btn"
              onClick={() => setQuery('')}
              aria-label="Effacer la recherche"
            >
              <X size={16} />
            </button>
          )}
        </label>

        <div className="search-meta-bar">
          <span className="search-footnote">
            {VERSES.length.toLocaleString('fr-FR')} versets indexés · Louis Segond 1910
          </span>
          <div className="search-chips" aria-label="Suggestions rapides">
            {SEARCH_SUGGESTIONS.map((term) => (
              <motion.button
                key={term}
                type="button"
                className={`search-chip${query === term ? ' is-active' : ''}`}
                onClick={() => setQuery(term)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_TACTILE}
              >
                {term}
              </motion.button>
            ))}
          </div>
        </div>
      </Reveal>

      <AnimatePresence mode="wait">
        {query.trim() ? (
          <motion.div
            key="results"
            className="search-results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
          >
            <div className="results-label">
              <strong>{results.length}</strong> résultat{results.length > 1 ? 's' : ''}
              {results.length === 100 ? ' (les 100 premiers affichés)' : ''}
            </div>
            {results.length ? (
              results.map((verse, idx) => (
                <VerseCard
                  key={verse.id}
                  verse={verse}
                  compact
                  highlightQuery={query}
                  index={idx}
                />
              ))
            ) : (
              <div className="empty-state large-empty">
                <span className="empty-icon">
                  <Search size={21} />
                </span>
                <h3>Aucun extrait correspondant</h3>
                <p>Essayez une référence (ex. Psaume 23) ou un autre mot-clé.</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="hint"
            className="search-hint-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
          >
            <span className="empty-icon">
              <BookOpen size={20} />
            </span>
            <div>
              <h3>Recherche insensible aux accents</h3>
              <p>
                Tapez « coeur », « Psaume 23 », « espérance » ou choisissez l’un des thèmes
                ci-dessus.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FavoritesPage() {
  const { ids } = useFavorites();
  const saved = ids
    .map((id) => VERSES.find((verse) => verse.id === id))
    .filter((verse): verse is Verse => Boolean(verse));

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="VOTRE BIBLIOTHÈQUE"
        title="Favoris"
        description="Les versets que vous souhaitez garder près de vous et relire à tout moment."
      />
      <div className="local-notice">
        <LockKeyhole size={14} /> En mode invité, vos favoris restent enregistrés sur cet appareil.
      </div>
      {saved.length ? (
        <div className="verse-list">
          <AnimatePresence mode="popLayout">
            {saved.map((verse, idx) => (
              <motion.div
                key={verse.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              >
                <VerseCard verse={verse} compact index={idx} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="empty-state large-empty">
          <span className="empty-icon">
            <Heart size={22} />
          </span>
          <h3>Votre sélection commence ici</h3>
          <p>Ajoutez un extrait avec l’icône cœur, depuis le verset du jour ou la recherche.</p>
          <Link to="/search" className="button button-secondary">
            <Search size={15} /> Explorer les versets
          </Link>
        </div>
      )}
    </div>
  );
}

export function PlansPage() {
  const navigate = useNavigate();
  const { show } = useToast();
  const [progress, setProgress] = useState<PlanProgress>(readPlanProgress);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const activePlan = selectedPlan ? READING_PLANS.find((plan) => plan.id === selectedPlan) : null;

  function updatePlan(planId: string, completed: number[], totalDays: number) {
    const next = {
      ...progress,
      [planId]: {
        startedAt: progress[planId]?.startedAt || new Date().toISOString(),
        completed,
      },
    };
    setProgress(next);
    savePlanProgress(next);
    if (completed.length === totalDays) {
      show('Félicitations ! Vous avez terminé ce parcours.', 'success');
    }
  }

  function openDay(book: string, chapter: number) {
    try {
      localStorage.setItem('clover-bible-last-book-v1', book);
      localStorage.setItem('clover-bible-last-chapter-v1', String(chapter));
    } catch {
      /* stockage local indisponible */
    }
    navigate('/read');
  }

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="ACCOMPAGNEMENT"
        title="Plans de lecture"
        description="Choisissez un parcours, avancez à votre rythme et célébrez chaque étape terminée."
      />

      <AnimatePresence mode="wait">
        {activePlan ? (
          <motion.div
            key={activePlan.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
          >
            <button
              type="button"
              className="text-link plan-back"
              onClick={() => setSelectedPlan(null)}
            >
              <ArrowLeft size={14} /> Tous les plans
            </button>
            <section className="settings-card plan-detail">
              <div className="plan-card-topline">
                <span className="plan-category">{activePlan.category}</span>
                <span>{activePlan.duration} jours</span>
              </div>
              <div className="plan-detail-head">
                <div>
                  <h2>{activePlan.title}</h2>
                  <p>{activePlan.description}</p>
                </div>
                <ProgressRing
                  percent={Math.round(
                    ((progress[activePlan.id]?.completed.length || 0) / activePlan.days.length) *
                      100,
                  )}
                  size={68}
                  stroke={4.5}
                  label={`${Math.round(
                    ((progress[activePlan.id]?.completed.length || 0) / activePlan.days.length) *
                      100,
                  )}%`}
                />
              </div>
              <div className="progress-track plan-progress">
                <motion.span
                  animate={{
                    width: `${
                      ((progress[activePlan.id]?.completed.length || 0) / activePlan.days.length) *
                      100
                    }%`,
                  }}
                  transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                />
              </div>
              <div className="plan-progress-label">
                {progress[activePlan.id]?.completed.length || 0} / {activePlan.days.length} lectures
                terminées
              </div>

              <div className="plan-day-list">
                {activePlan.days.map((day, index) => {
                  const done = progress[activePlan.id]?.completed.includes(index) || false;
                  return (
                    <motion.article
                      className={`plan-day${done ? ' is-complete' : ''}`}
                      key={`${activePlan.id}-${index}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: Math.min(index, 10) * 0.03,
                        ease: EASE_EDITORIAL,
                      }}
                    >
                      <motion.button
                        type="button"
                        className="plan-day-check"
                        aria-label={done ? 'Marquer comme non terminé' : 'Marquer comme terminé'}
                        whileTap={{ scale: 0.85 }}
                        transition={SPRING_TACTILE}
                        onClick={() => {
                          const current = progress[activePlan.id]?.completed || [];
                          updatePlan(
                            activePlan.id,
                            done ? current.filter((item) => item !== index) : [...current, index],
                            activePlan.days.length,
                          );
                        }}
                      >
                        <AnimatePresence>
                          {done && (
                            <motion.span
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={SPRING_TACTILE}
                            >
                              <Check size={14} strokeWidth={2.6} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                      <div className="plan-day-copy">
                        <span>JOUR {index + 1}</span>
                        <strong>{day.title}</strong>
                        <small>{day.reference}</small>
                      </div>
                      <button
                        type="button"
                        className="button button-secondary plan-read-button"
                        onClick={() => openDay(day.book, day.chapter)}
                      >
                        Lire <ArrowRight size={13} />
                      </button>
                    </motion.article>
                  );
                })}
              </div>

              {progress[activePlan.id]?.completed.length === activePlan.days.length && (
                <motion.p
                  className="plan-finished"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Check size={16} /> Vous avez terminé ce parcours avec succès.
                </motion.p>
              )}
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
          >
            <div className="plans-intro">
              <span>
                <Check size={14} /> Progression enregistrée sur cet appareil
              </span>
              <span>
                {Object.values(progress).filter((item) => item.completed.length).length} plan(s)
                commencé(s)
              </span>
            </div>
            <div className="reading-plan-grid">
              {READING_PLANS.map((plan, idx) => {
                const count = progress[plan.id]?.completed.length || 0;
                const pct = Math.round((count / plan.days.length) * 100);
                return (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_EDITORIAL }}
                  >
                    <SpotlightCard className="reading-plan-card" intensity={0.1}>
                      <div className="plan-card-topline">
                        <span className="plan-category">{plan.category}</span>
                        <span>{plan.duration} jours</span>
                      </div>
                      <div className="plan-card-icon">
                        <CalendarDays size={20} />
                      </div>
                      <h2>{plan.title}</h2>
                      <p>{plan.description}</p>
                      <div className="progress-track">
                        <motion.span
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7, delay: 0.2 + idx * 0.05, ease: EASE_EDITORIAL }}
                        />
                      </div>
                      <div className="plan-progress-label">
                        {count} / {plan.days.length} lectures · {pct}%
                      </div>
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => setSelectedPlan(plan.id)}
                      >
                        {count ? 'Continuer le plan' : 'Commencer'} <ArrowRight size={15} />
                      </button>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function NotesPage() {
  const { show } = useToast();
  const [notes, setNotes] = useState<StudyNote[]>(() => readStudyData().notes);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const filtered = notes.filter((note) =>
    `${note.reference} ${note.text}`.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr')),
  );

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="VOTRE ESPACE"
        title="Notes bibliques"
        description="Retrouvez vos réflexions, méditations et annotations associées aux versets."
      />
      <label className="search-field">
        <Search size={18} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher dans mes notes…"
        />
      </label>

      {filtered.length ? (
        <div className="study-note-list">
          <AnimatePresence mode="popLayout">
            {filtered.map((note) => (
              <motion.article
                layout
                className="study-note-card"
                key={note.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              >
                <div className="study-note-meta">
                  <strong>{note.reference}</strong>
                  <time>{new Date(note.updatedAt).toLocaleDateString('fr-FR')}</time>
                </div>
                {editing === note.id ? (
                  <>
                    <textarea
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      rows={4}
                    />
                    <div className="study-note-actions">
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => {
                          if (draft.trim()) {
                            setNotes(updateStudyNote(note.id, draft));
                            show('Note mise à jour', 'success');
                          }
                          setEditing(null);
                        }}
                      >
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => setEditing(null)}
                      >
                        Annuler
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p>{note.text}</p>
                    <div className="study-note-actions">
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => {
                          setEditing(note.id);
                          setDraft(note.text);
                        }}
                      >
                        <Pencil size={13} /> Modifier
                      </button>
                      <button
                        type="button"
                        className="text-link danger-link"
                        onClick={() => {
                          setNotes(deleteStudyNote(note.id));
                          show('Note supprimée', 'info');
                        }}
                      >
                        <Trash2 size={13} /> Supprimer
                      </button>
                    </div>
                  </>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="empty-state large-empty">
          <span className="empty-icon">
            <NotebookPen size={22} />
          </span>
          <h3>Aucune note pour le moment</h3>
          <p>
            Dans le lecteur, cliquez sur un verset puis choisissez « Note » pour y associer votre
            réflexion.
          </p>
          <Link to="/read" className="button button-primary">
            <BookOpen size={16} /> Ouvrir le lecteur
          </Link>
        </div>
      )}
    </div>
  );
}

export function StatsPage() {
  const stats = useMemo(() => getStudyStats(), []);
  const { dailyGoalMinutes } = usePreferences();
  const percent = Math.min(100, Math.round((stats.todayMinutes / dailyGoalMinutes) * 100));
  const maxWeek = Math.max(dailyGoalMinutes, ...stats.week.map((d) => d.minutes), 1);

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="VOTRE PARCOURS"
        title="Progression"
        description="Suivez votre régularité et votre temps consacré à la lecture biblique."
      />

      <div className="stats-overview">
        {[
          {
            label: 'Lecture aujourd’hui',
            value: stats.todayMinutes,
            unit: 'min',
            sub: `Objectif : ${dailyGoalMinutes} min`,
            showBar: true,
          },
          {
            label: 'Temps cumulé',
            value: stats.totalMinutes,
            unit: 'min',
            sub: 'Sur cet appareil',
          },
          {
            label: 'Série actuelle',
            value: stats.streak,
            unit: stats.streak > 1 ? 'jours' : 'jour',
            sub: 'Jours consécutifs',
          },
          {
            label: 'Chapitres terminés',
            value: stats.chaptersRead,
            unit: '',
            sub: 'Marqués comme lus',
          },
        ].map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: idx * 0.05, ease: EASE_EDITORIAL }}
          >
            <SpotlightCard className="stats-kpi-card" intensity={0.1}>
              <span>{item.label}</span>
              <strong>
                <AnimatedNumber value={item.value} />
                {item.unit ? ` ${item.unit}` : ''}
              </strong>
              <small>{item.sub}</small>
              {item.showBar && (
                <div className="progress-track">
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.85, delay: 0.15, ease: EASE_EDITORIAL }}
                  />
                </div>
              )}
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      <Reveal delay={0.16} y={14}>
        <section className="settings-card weekly-stats">
          <div className="settings-heading">
            <span className="settings-icon">
              <BarChart3 size={18} />
            </span>
            <div>
              <h2>Cette semaine</h2>
              <p>Minutes de lecture enregistrées sur les 7 derniers jours.</p>
            </div>
          </div>
          <div className="week-bars">
            {stats.week.map((day, idx) => {
              const heightPct = day.minutes > 0 ? Math.max(8, (day.minutes / maxWeek) * 100) : 3;
              const isPeak = day.minutes > 0 && day.minutes === Math.max(...stats.week.map((w) => w.minutes));
              return (
                <div key={day.label + idx} className={`week-bar-col${isPeak ? ' is-peak' : ''}`}>
                  <div className="week-bar-track">
                    <motion.span
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      style={{
                        height: `${heightPct}%`,
                        transformOrigin: 'bottom',
                      }}
                      transition={{
                        duration: 0.65,
                        delay: 0.18 + idx * 0.05,
                        ease: EASE_EDITORIAL,
                      }}
                      title={`${day.label} : ${day.minutes} min`}
                    />
                  </div>
                  <strong>{day.minutes}</strong>
                  <small>{day.label}</small>
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.22} y={14}>
        <div className="stats-secondary">
          <SpotlightCard className="stats-secondary-card" intensity={0.1}>
            <span className="stats-secondary-icon">
              <NotebookPen size={17} />
            </span>
            <strong>
              <AnimatedNumber value={stats.notes} />
            </strong>
            <span>Notes personnelles</span>
            <Link to="/notes" className="text-link">
              Voir mes notes <ArrowRight size={14} />
            </Link>
          </SpotlightCard>
          <SpotlightCard className="stats-secondary-card" intensity={0.1}>
            <span className="stats-secondary-icon">
              <Highlighter size={17} />
            </span>
            <strong>
              <AnimatedNumber value={stats.highlights} />
            </strong>
            <span>Versets surlignés</span>
            <Link to="/read" className="text-link">
              Continuer l’étude <ArrowRight size={14} />
            </Link>
          </SpotlightCard>
        </div>
      </Reveal>
    </div>
  );
}

export function FriendsPage() {
  return (
    <ModulePage
      icon={Users}
      eyebrow="COMMUNAUTÉ"
      title="Amis"
      description="Les invitations et le partage d’activité ne sont pas encore disponibles. Aucun profil fictif n’est présenté."
    />
  );
}

export function LeaderboardPage() {
  return (
    <ModulePage
      icon={Trophy}
      eyebrow="COMMUNAUTÉ"
      title="Classement"
      description="Le classement réel nécessite le module communautaire, qui n’est pas dans cette première étape."
    />
  );
}

function ModulePage({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-content">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <Reveal delay={0.08}>
        <SpotlightCard className="module-placeholder" intensity={0.1}>
          <span className="module-icon">
            <Icon size={24} />
          </span>
          <span className="status-pill">
            <span /> À venir
          </span>
          <h2>Cette section est en préparation</h2>
          <OrnamentalRule className="module-ornament" />
          <p>{description}</p>
          <Link to="/" className="text-link">
            Retour à l’accueil <ArrowRight size={15} />
          </Link>
        </SpotlightCard>
      </Reveal>
    </div>
  );
}

export function SettingsPage() {
  const [updateStatus, setUpdateStatus] = useState('');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [releaseUrl, setReleaseUrl] = useState('');
  const { theme, setTheme, dailyGoalMinutes, setDailyGoalMinutes, syncError } = usePreferences();
  const { user } = useAuth();
  const { show } = useToast();

  async function checkForUpdates() {
    setCheckingUpdate(true);
    setUpdateStatus('Recherche de la dernière version…');
    setReleaseUrl('');
    try {
      const response = await fetch(
        'https://api.github.com/repos/rubengermain4-exe/Bible/releases?per_page=10',
        { headers: { Accept: 'application/vnd.github+json' } },
      );
      if (!response.ok) throw new Error(`GitHub a répondu ${response.status}.`);
      const releases = (await response.json()) as {
        tag_name?: string;
        html_url?: string;
        assets?: { name: string; browser_download_url: string }[];
      }[];
      const release = releases.find((item) =>
        item.assets?.some((asset) => asset.name.toLowerCase().endsWith('.exe')),
      );
      const installer = release?.assets?.find((asset) =>
        asset.name.toLowerCase().endsWith('.exe'),
      );
      if (!release || !installer) {
        setUpdateStatus(
          'Aucun installateur Windows n’est actuellement disponible dans les versions GitHub.',
        );
        return;
      }
      const current = '0.1.0';
      const assetVersion = installer.name.match(/(?:_|-|v)(\d+\.\d+\.\d+)/i)?.[1];
      const releaseVersion = String(release.tag_name || '').replace(/^v/, '');
      const latest = /^\d+\.\d+\.\d+$/.test(releaseVersion) ? releaseVersion : assetVersion;
      if (latest && latest.localeCompare(current, undefined, { numeric: true, sensitivity: 'base' }) > 0)
        setUpdateStatus(
          `La version ${latest} est disponible. Téléchargez-la pour installer la mise à jour.`,
        );
      else if (latest === current)
        setUpdateStatus(
          `Vous utilisez la version ${current}, identique à celle de l’installateur publié.`,
        );
      else
        setUpdateStatus(
          'Un installateur Windows est disponible. Ouvrez les téléchargements GitHub pour vérifier la version proposée.',
        );
      setReleaseUrl(
        installer.browser_download_url ||
          release.html_url ||
          'https://github.com/rubengermain4-exe/Bible/releases',
      );
    } catch (error) {
      setUpdateStatus(
        error instanceof Error
          ? `Vérification impossible : ${error.message}`
          : 'Vérification impossible. Vérifiez votre connexion.',
      );
    } finally {
      setCheckingUpdate(false);
    }
  }

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="VOTRE ESPACE"
        title="Paramètres"
        description="Ajustez l’ambiance lumineuse et le rythme de votre espace de lecture."
      />

      <Reveal delay={0.05}>
        <section className="settings-card">
          <div className="settings-heading">
            <span className="settings-icon">
              {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </span>
            <div>
              <h2>Apparence</h2>
              <p>Choisissez votre ambiance de lecture.</p>
            </div>
          </div>
          <div className="theme-choices" role="group" aria-label="Thème de l’application">
            {[
              { id: 'light' as const, label: 'Clair', sub: 'Parchemin et or bruni', icon: Sun },
              { id: 'dark' as const, label: 'Sombre', sub: 'Obsidienne et or lumineux', icon: Moon },
            ].map(({ id, label, sub, icon: Icon }) => {
              const selected = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`theme-choice${selected ? ' selected' : ''}`}
                  onClick={() => {
                    setTheme(id);
                    show(`Thème ${label.toLowerCase()} activé`, 'gold');
                  }}
                  aria-pressed={selected}
                >
                  <span className={`theme-swatch swatch-${id}`} aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className="theme-choice-copy">
                    <strong>{label}</strong>
                    <small>{sub}</small>
                  </span>
                  {selected && (
                    <motion.span
                      className="theme-check"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={SPRING_TACTILE}
                    >
                      <Check size={16} />
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="settings-footnote">
            <LockKeyhole size={13} /> Préférence enregistrée
            {user ? ' sur votre profil et sur cet appareil' : ' sur cet appareil'}.
          </p>
        </section>
      </Reveal>

      <Reveal delay={0.1}>
        <section className="settings-card">
          <div className="settings-heading">
            <span className="settings-icon">
              <CalendarDays size={18} />
            </span>
            <div>
              <h2>Objectif quotidien</h2>
              <p>Définissez le temps que vous souhaitez consacrer chaque jour à la lecture.</p>
            </div>
          </div>
          <div className="goal-options" role="group" aria-label="Objectif quotidien en minutes">
            {[5, 10, 15, 20, 30].map((goal) => {
              const selected = goal === dailyGoalMinutes;
              return (
                <button
                  key={goal}
                  type="button"
                  className={`goal-option${selected ? ' selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => {
                    setDailyGoalMinutes(goal);
                    show(`Objectif fixé à ${goal} min / jour`, 'gold');
                  }}
                >
                  {selected && (
                    <motion.span
                      layoutId="goal-active-bg"
                      className="goal-active-bg"
                      transition={SPRING_SILK}
                    />
                  )}
                  <span className="goal-option-text">
                    {goal}
                    <small> min</small>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="settings-footnote">
            <Clock3 size={13} /> Le temps est enregistré automatiquement lorsque le lecteur est
            ouvert.
          </p>
          {syncError && (
            <p className="inline-error" role="status">
              {syncError}
            </p>
          )}
        </section>
      </Reveal>

      <Reveal delay={0.15}>
        <section className="settings-card">
          <div className="settings-heading">
            <span className="settings-icon">
              <ArrowRight size={18} />
            </span>
            <div>
              <h2>Mises à jour</h2>
              <p>
                Recherchez une nouvelle version de Bible by Clover. Rien ne se télécharge sans
                votre action.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="button button-primary"
            onClick={() => void checkForUpdates()}
            disabled={checkingUpdate}
          >
            {checkingUpdate ? 'Vérification…' : 'Vérifier les mises à jour'}{' '}
            <ArrowRight size={15} />
          </button>
          {updateStatus && (
            <p className="update-status" role="status">
              {updateStatus}
            </p>
          )}
          {releaseUrl && (
            <a
              className="button button-secondary update-download"
              href={releaseUrl}
              target="_blank"
              rel="noreferrer"
            >
              Télécharger la mise à jour <ArrowRight size={14} />
            </a>
          )}
          <p className="settings-footnote">
            La vérification contacte l’API publique des versions GitHub. L’installation reste
            manuelle.
          </p>
        </section>
      </Reveal>

      <Reveal delay={0.2}>
        <section className="settings-card account-settings">
          <div className="settings-heading">
            <span className="settings-icon">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2>Compte et confidentialité</h2>
              <p>
                {user
                  ? 'Votre session Supabase est active.'
                  : 'Vous utilisez l’application sans compte.'}
              </p>
            </div>
          </div>
          <Link to={user ? '/profile' : '/auth'} className="button button-secondary">
            {user ? 'Gérer mon profil' : 'Connexion et compte'} <ArrowRight size={15} />
          </Link>
          <a
            className="text-link privacy-settings-link"
            href="https://github.com/rubengermain4-exe/Bible/blob/main/PRIVACY.md"
            target="_blank"
            rel="noreferrer"
          >
            Consulter la politique de confidentialité <ArrowRight size={14} />
          </a>
        </section>
      </Reveal>
    </div>
  );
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

  if (!user)
    return (
      <div className="page-content">
        <PageHeading
          eyebrow="VOTRE ESPACE"
          title="Profil"
          description="Un profil personnel, lorsque vous déciderez de créer un compte."
        />
        <Reveal delay={0.08}>
          <SpotlightCard className="module-placeholder profile-guest" intensity={0.1}>
            <span className="module-icon">
              <UserRound size={24} />
            </span>
            <h2>Vous découvrez Bible en mode invité</h2>
            <p>
              Aucune session n’est active. Vous pouvez explorer l’application librement sans créer
              de compte.
            </p>
            <Link to="/auth" className="button button-primary">
              Se connecter ou s’inscrire <ArrowRight size={16} />
            </Link>
          </SpotlightCard>
        </Reveal>
      </div>
    );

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
      setStatus(
        result.error
          ? `Le profil n’a pas pu être enregistré : ${result.error}`
          : 'Votre profil a été mis à jour.',
      );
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

  return (
    <div className="page-content">
      <PageHeading
        eyebrow="VOTRE ESPACE"
        title="Profil"
        description="Gérez les informations liées à votre compte."
      />
      <Reveal delay={0.08}>
        <section className="settings-card profile-card">
          <div className="profile-identity">
            <span className="avatar avatar-large">
              {(effectiveName.trim()[0] || user.email?.[0] || 'B').toLocaleUpperCase('fr')}
            </span>
            <div>
              <span className="status-pill status-connected">
                <span /> Session active
              </span>
              <p>{user.email}</p>
              {profileLoading && <small className="profile-loading">Chargement du profil…</small>}
            </div>
          </div>
          <form className="profile-form" onSubmit={(event) => void saveProfile(event)}>
            <label htmlFor="displayName">Nom affiché</label>
            <input
              id="displayName"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              maxLength={60}
              minLength={2}
              required
              placeholder="Votre nom"
            />
            <button className="button button-primary" type="submit" disabled={saving || profileLoading}>
              {saving ? 'Enregistrement…' : 'Enregistrer le profil'}
            </button>
          </form>
          {status && (
            <p className="form-status" role="status">
              {status}
            </p>
          )}
          <div className="profile-divider" />
          <button
            className="button button-danger"
            type="button"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
          >
            {signingOut ? 'Déconnexion…' : 'Se déconnecter'}
          </button>
        </section>
      </Reveal>
    </div>
  );
}
