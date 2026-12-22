import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Heart } from 'lucide-react';
import type { Verse } from '../data/verses';
import { BIBLE_BOOKS } from '../data/bibleBooks';
import { useFavorites } from '../contexts/FavoritesContext';
import { EASE_EDITORIAL, SPRING_TACTILE, SpotlightCard } from './Motion';
import { useToast } from './Toast';

function parseVerseTarget(verse: Verse): { bookId: string; chapter: number } | null {
  const book = BIBLE_BOOKS.find((item) => item.name === verse.book);
  const match = verse.reference.match(/(\d+):\d+$/);
  if (!book || !match) return null;
  return { bookId: book.id, chapter: Number(match[1]) };
}

function renderHighlighted(text: string, query?: string) {
  const trimmed = query?.trim();
  if (!trimmed || trimmed.length < 2) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="search-highlight">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function VerseCard({
  verse,
  compact = false,
  featured = false,
  highlightQuery,
  index = 0,
}: {
  verse: Verse;
  compact?: boolean;
  featured?: boolean;
  highlightQuery?: string;
  index?: number;
}) {
  const { has, toggle } = useFavorites();
  const { show } = useToast();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const favorite = has(verse.id);
  const target = parseVerseTarget(verse);

  async function copyVerse() {
    try {
      await navigator.clipboard.writeText(
        `« ${verse.text} » — ${verse.reference} (${verse.translation})`,
      );
      setCopied(true);
      show('Verset copié dans le presse-papiers', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      show('Impossible de copier ce verset', 'info');
    }
  }

  function toggleFavoriteWithFeedback() {
    const nextState = !favorite;
    toggle(verse.id);
    show(
      nextState ? `${verse.reference} ajouté aux favoris` : `${verse.reference} retiré des favoris`,
      nextState ? 'gold' : 'info',
    );
  }

  function openInReader() {
    if (!target) return;
    try {
      localStorage.setItem('clover-bible-last-book-v1', target.bookId);
      localStorage.setItem('clover-bible-last-chapter-v1', String(target.chapter));
    } catch {
      /* stockage local indisponible */
    }
    navigate('/read');
  }

  const cardInner = (
    <>
      <div className="verse-mark" aria-hidden="true">
        “
      </div>
      <div className="verse-copy">
        <div className="verse-meta-row">
          <p className="verse-reference">
            {verse.reference}
            <span className="verse-meta-dot"> · </span>
            <span className="verse-translation-tag">{verse.translation}</span>
          </p>
        </div>
        <blockquote>{renderHighlighted(verse.text, highlightQuery)}</blockquote>
      </div>
      <div className="verse-actions">
        {target && (
          <motion.button
            type="button"
            className="icon-button verse-action"
            onClick={openInReader}
            aria-label={`Ouvrir ${verse.reference} dans le lecteur`}
            title="Lire le chapitre"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_TACTILE}
          >
            <ArrowUpRight size={16} />
          </motion.button>
        )}
        <motion.button
          type="button"
          className={`icon-button verse-action${favorite ? ' is-favorite' : ''}`}
          onClick={toggleFavoriteWithFeedback}
          aria-label={
            favorite
              ? `Retirer ${verse.reference} des favoris`
              : `Ajouter ${verse.reference} aux favoris`
          }
          title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.86 }}
          transition={SPRING_TACTILE}
        >
          <motion.span
            key={favorite ? 'fav-on' : 'fav-off'}
            className="verse-action-icon"
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={SPRING_TACTILE}
          >
            <Heart size={16} fill={favorite ? 'currentColor' : 'none'} />
          </motion.span>
        </motion.button>
        <motion.button
          type="button"
          className={`icon-button verse-action${copied ? ' is-copied' : ''}`}
          onClick={() => void copyVerse()}
          aria-label={`Copier ${verse.reference}`}
          title={copied ? 'Copié' : 'Copier'}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={SPRING_TACTILE}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? 'check' : 'copy'}
              className="verse-action-icon"
              initial={{ scale: 0.55, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.55, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </>
  );

  if (featured) {
    return (
      <SpotlightCard className="verse-card verse-card-featured" intensity={0.14}>
        {cardInner}
      </SpotlightCard>
    );
  }

  return (
    <motion.article
      className={`verse-card${compact ? ' verse-card-compact' : ''}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.34,
        delay: Math.min(index, 8) * 0.035,
        ease: EASE_EDITORIAL,
      }}
    >
      {cardInner}
    </motion.article>
  );
}
