import { useState } from 'react';
import { STATUS_LABEL, TOPICS, UNITS, UNIT_TOPICS } from '../data/topics';
import { Modal } from '../components/Modal';
import { StatusPill } from '../components/StatusPill';
import { IconArrowRight } from '../components/Icons';
import {
  accuracyOf,
  formatClock,
  orderedTopicsByPriority,
  statusFor,
} from '../lib/session';
import type { Progress, TopicId } from '../types';

type TodayViewProps = {
  progress: Progress;
  onPractice: (topicId?: TopicId) => void;
  onOpenExam: () => void;
  onOpenFormulas: () => void;
  onReset: () => void;
};

export function TodayView({
  progress,
  onPractice,
  onOpenExam,
  onOpenFormulas,
  onReset,
}: TodayViewProps) {
  const [resetOpen, setResetOpen] = useState(false);
  const totalAttempts = TOPICS.reduce((sum, topic) => sum + progress.stats[topic.id].total, 0);
  const totalCorrect = TOPICS.reduce((sum, topic) => sum + progress.stats[topic.id].correct, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
  const solidCount = TOPICS.filter((topic) => statusFor(progress.stats[topic.id]) === 'solid').length;
  const ordered = orderedTopicsByPriority(progress);
  const focus = ordered[0];
  const focusStat = progress.stats[focus.id];
  const focusStatus = statusFor(focusStat);
  const aimTopics = ordered.slice(0, 3);
  const lastExam = progress.lastExam;

  const focusLine =
    focusStat.total > 0
      ? `${focusStat.correct} of ${focusStat.total} correct so far.`
      : focus.flagged
        ? 'You flagged this as a weak spot. No answers yet.'
        : 'No answers yet in this session.';

  return (
    <div className="page today-page view-enter">
      <section className="today-hero">
        <div className="hero-copy">
          <p className="hero-kicker">Honors Precalculus / Fall final</p>
          <h1>Practice that follows your misses.</h1>
          <p className="hero-lede">
            Fresh problems for all 15 topics. Your weakest topics come up first, so you find the
            gaps before the exam does.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => onPractice()}>
              Practice weak spots
              <IconArrowRight />
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenExam}>
              Mixed exam
              <span className="btn-meta">12 questions, 25 min</span>
            </button>
          </div>
          <p className="hero-note">No account. Your work stays in this browser tab.</p>
        </div>

        <aside className="focus-card" aria-label="Recommended next topic">
          <span className="focus-tab">Start here</span>
          <div className="focus-top">
            <StatusPill status={focusStatus} />
            {focus.flagged && <span className="focus-flag">You marked this weak</span>}
          </div>
          <h2>{focus.name}</h2>
          <p>{focus.summary}</p>
          <p className="focus-stat">{focusLine}</p>
          <button type="button" className="btn btn-lime focus-btn" onClick={() => onPractice(focus.id)}>
            Practice this topic
            <IconArrowRight />
          </button>
        </aside>
      </section>

      <section className="today-section" aria-labelledby="snapshot-heading">
        <div className="section-head">
          <div>
            <h2 id="snapshot-heading">Session snapshot</h2>
            <p>Only this tab counts. Exams and practice both update these numbers.</p>
          </div>
        </div>
        <div className="stat-row">
          <div className="stat">
            <span className="stat-label">Problems attempted</span>
            <span className="stat-value">{totalAttempts}</span>
            <span className="stat-note">Practice and exam answers</span>
          </div>
          <div className="stat">
            <span className="stat-label">Accuracy</span>
            <span className="stat-value">{accuracy === null ? '—' : `${accuracy}%`}</span>
            <span className="stat-note">Across every completed problem</span>
          </div>
          <div className="stat">
            <span className="stat-label">Topics solid</span>
            <span className="stat-value">
              {solidCount}
              <span className="stat-denom"> / 15</span>
            </span>
            <span className="stat-note">80% or higher with 3+ attempts</span>
          </div>
          <div className="stat">
            <span className="stat-label">Last mixed exam</span>
            <span className="stat-value">{lastExam ? `${lastExam.score}/${lastExam.total}` : '—'}</span>
            <span className="stat-note">
              {lastExam ? `${formatClock(lastExam.seconds)} used` : 'Not taken yet'}
            </span>
          </div>
        </div>
      </section>

      <section className="today-section" aria-labelledby="aim-heading">
        <div className="section-head">
          <div>
            <h2 id="aim-heading">Where to aim next</h2>
            <p>
              Your three most urgent topics right now. Strong answers move a topic down. Misses
              move it back up.
            </p>
          </div>
          <button type="button" className="text-link" onClick={onOpenFormulas}>
            Open formula sheet
            <IconArrowRight size={16} />
          </button>
        </div>
        <div className="aim-grid">
          {aimTopics.map((topic, index) => {
            const stat = progress.stats[topic.id];
            const status = statusFor(stat);
            const acc = accuracyOf(stat);
            const line =
              stat.total === 0
                ? topic.flagged
                  ? 'Flagged weak. Not tried yet.'
                  : 'Not tried yet.'
                : `${stat.correct} of ${stat.total} correct (${Math.round((acc ?? 0) * 100)}%)`;
            return (
              <button
                type="button"
                className={`aim-card${index === 0 ? ' aim-card--first' : ''}`}
                key={topic.id}
                onClick={() => onPractice(topic.id)}
              >
                <span className="aim-top">
                  <span className="aim-rank" aria-hidden="true">
                    {index + 1}
                  </span>
                  <StatusPill status={status} />
                </span>
                <span className="aim-name">{topic.name}</span>
                <span className="aim-copy">{line}</span>
                <span className="aim-foot">
                  Practice this topic
                  <IconArrowRight size={16} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="today-section" aria-labelledby="topics-heading">
        <div className="section-head">
          <div>
            <h2 id="topics-heading">All topics</h2>
            <p>Every topic on the fall final, grouped by unit. Select one to start a fresh problem.</p>
          </div>
        </div>
        <div className="topic-table">
          {UNITS.map((unit) => (
            <div className="topic-group" key={unit.id}>
              <h3 className="unit-heading">{unit.label}</h3>
              <ul className="topic-rows">
                {UNIT_TOPICS[unit.id].map((topic) => {
                  const stat = progress.stats[topic.id];
                  const status = statusFor(stat);
                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        className="topic-row"
                        onClick={() => onPractice(topic.id)}
                        aria-label={`Practice ${topic.name}. ${STATUS_LABEL[status]}.`}
                      >
                        <span className="topic-row-main">
                          <span className="topic-row-name">
                            {topic.name}
                            {topic.flagged && <span className="flag-label">Flagged weak</span>}
                          </span>
                          <span className="topic-row-summary">{topic.summary}</span>
                        </span>
                        <span className="topic-row-side">
                          <StatusPill status={status} />
                          <span className="topic-row-acc">
                            {stat.total > 0 ? `${stat.correct}/${stat.total}` : '—'}
                          </span>
                          <IconArrowRight size={17} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer className="today-footer">
        <p>
          Progress is stored in this browser tab only. It clears when you close the tab or reset
          the session.
        </p>
        <button type="button" className="text-button text-button--danger" onClick={() => setResetOpen(true)}>
          Reset session
        </button>
      </footer>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} labelledBy="reset-title">
        <h2 id="reset-title">Reset this session?</h2>
        <p>
          This clears your answers, topic stats, and any saved mixed exam from this tab. It cannot
          be undone.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setResetOpen(false)}>
            Keep progress
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              onReset();
              setResetOpen(false);
            }}
          >
            Reset session
          </button>
        </div>
      </Modal>
    </div>
  );
}

