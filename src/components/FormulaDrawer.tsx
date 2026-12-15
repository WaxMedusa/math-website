import { useEffect, useRef } from 'react';
import { TOPIC_MAP } from '../data/topics';
import type { TopicId } from '../types';
import { IconX } from './Icons';
import { TopicFormula } from './TopicFormula';

type FormulaDrawerProps = {
  topicId: TopicId | null;
  onClose: () => void;
};

export function FormulaDrawer({ topicId, onClose }: FormulaDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = topicId !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  const topic = topicId ? TOPIC_MAP[topicId] : null;

  return (
    <dialog
      ref={ref}
      className="formula-dialog"
      aria-labelledby="formula-drawer-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {topic && (
        <div className="formula-sheet">
          <header className="formula-sheet-head">
            <div>
              <p className="kicker">Formula sheet</p>
              <h2 id="formula-drawer-title">{topic.name}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close formula sheet">
              <IconX size={20} />
            </button>
          </header>
          <div className="formula-sheet-body">
            <p className="formula-sheet-intro">{topic.summary}</p>
            <TopicFormula topicId={topic.id} />
          </div>
        </div>
      )}
    </dialog>
  );
}
