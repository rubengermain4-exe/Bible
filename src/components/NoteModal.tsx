import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NotebookPen, X } from 'lucide-react';
import type { Verse } from '../data/verses';
import { EASE_EDITORIAL } from './Motion';

export function NoteModal({
  verse,
  onClose,
  onSave,
}: {
  verse: Verse | null;
  onClose: () => void;
  onSave: (verse: Verse, text: string) => void;
}) {
  const [text, setText] = useState('');

  useEffect(() => {
    setText('');
  }, [verse?.id]);

  useEffect(() => {
    if (!verse) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [verse, onClose]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!verse || !text.trim()) return;
    onSave(verse, text.trim());
    setText('');
    onClose();
  }

  return (
    <AnimatePresence>
      {verse && (
        <motion.div
          className="modal-overlay"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.form
            className="note-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <div className="note-modal-head">
              <span className="note-modal-icon">
                <NotebookPen size={18} />
              </span>
              <div>
                <div className="eyebrow">NOUVELLE NOTE</div>
                <h3 id="note-modal-title">{verse.reference}</h3>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Fermer"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            </div>

            <blockquote className="note-modal-quote">« {verse.text} »</blockquote>

            <label className="note-modal-field">
              <span>Votre réflexion</span>
              <textarea
                autoFocus
                rows={4}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Écrivez une pensée, une prière, un contexte…"
                onKeyDown={(event) => {
                  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                    event.preventDefault();
                    if (text.trim()) {
                      onSave(verse, text.trim());
                      setText('');
                      onClose();
                    }
                  }
                }}
              />
            </label>

            <div className="note-modal-footer">
              <small>Astuce : Ctrl + Entrée pour enregistrer</small>
              <div className="note-modal-actions">
                <button type="button" className="button button-secondary" onClick={onClose}>
                  Annuler
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={!text.trim()}
                >
                  Enregistrer la note
                </button>
              </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
