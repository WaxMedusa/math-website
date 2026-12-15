import { useEffect, useState } from 'react';
import { TOPIC_MAP } from '../data/topics';
import { AnswerFields } from '../components/AnswerFields';
import { CorrectAnswers, SolutionSteps } from '../components/WorkedContent';
import { MathText } from '../components/MathText';
import { Modal } from '../components/Modal';
import { HardModeToggle } from '../components/HardModeToggle';
import {
  IconArrowLeft,
  IconArrowRight,
  IconClock,
  IconFlag,
} from '../components/Icons';
import { accuracyOf, formatClock } from '../lib/session';
import type {
  AnswerMap,
  ExamQuestion,
  ExamResult,
  ExamState,
  Field,
  TopicId,
  TopicStat,
} from '../types';

type ExamViewProps = {
  exam: ExamState;
  hardMode: boolean;
  onToggleHardMode: () => void;
  onStart: () => void;
  onAnswer: (questionKey: string, fieldId: string, value: string) => void;
  onIndex: (index: number) => void;
  onToggleFlag: (questionKey: string) => void;
  onSubmit: (timedOut?: boolean) => void;
  onPracticeTopic: (topicId: TopicId) => void;
};

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const questionFilledCount = (question: ExamQuestion, answers: AnswerMap): number =>
  question.problem.fields.filter((field) => (answers[field.id] ?? '').trim() !== '').length;

const isQuestionComplete = (question: ExamQuestion, answers: AnswerMap): boolean =>
  question.problem.fields.every((field) => (answers[field.id] ?? '').trim() !== '');

export function ExamView({
  exam,
  hardMode,
  onToggleHardMode,
  onStart,
  onAnswer,
  onIndex,
  onToggleFlag,
  onSubmit,
  onPracticeTopic,
}: ExamViewProps) {
  const active = exam?.status === 'active' ? exam : null;
  const activeEndsAt = active?.endsAt ?? null;
  const [now, setNow] = useState(() => Date.now());
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (activeEndsAt === null) return;
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(interval);
  }, [activeEndsAt]);

  useEffect(() => {
    if (exam?.status !== 'active') setConfirmOpen(false);
  }, [exam?.status]);

  const activeQuestionKey = active?.questions[active.index]?.key ?? null;
  useEffect(() => {
    if (!activeQuestionKey) return;
    window.scrollTo({
      top: 0,
      behavior: reducedMotion() ? 'auto' : 'smooth',
    });
  }, [activeQuestionKey]);

  if (!exam) {
    return (
      <div className="page exam-page view-enter">
        <section className="exam-start">
          <p className="kicker">Timed mixed practice</p>
          <h1>Mixed exam</h1>
          <p className="exam-lede">
            Twelve questions pulled from every unit, with extra weight on the topics you marked as
            weak. You get one pass and a running clock. Feedback waits until you submit.
          </p>
          <dl className="exam-rules">
            <div>
              <dt>Questions</dt>
              <dd>12, weighted to weak spots</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>25 minutes</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>Short answer and multiple choice</dd>
            </div>
            <div>
              <dt>After you submit</dt>
              <dd>Score, topic breakdown, worked solutions</dd>
            </div>
          </dl>
          <div className="exam-mode-row">
            <div>
              <p className="exam-mode-title">Difficulty</p>
              <p className="exam-mode-note" id="exam-mode-note">
                Hard mode uses harder numbers and multi-step setups for every question. The 25
                minute clock stays the same.
              </p>
            </div>
            <HardModeToggle
              checked={hardMode}
              onChange={onToggleHardMode}
              describedBy="exam-mode-note"
            />
          </div>
          <button type="button" className="btn btn-primary btn-large" onClick={onStart}>
            Start timed exam
            <IconArrowRight />
          </button>
          <p className="exam-fine">
            The clock starts right away. Answers save in this tab as you work, so a reload keeps
            your place.
          </p>
        </section>
      </div>
    );
  }

  if (exam.status === 'result') {
    return (
      <ExamResultView
        result={exam}
        onStart={onStart}
        onPracticeTopic={onPracticeTopic}
      />
    );
  }

  const current = active!.questions[active!.index];
  const total = active!.questions.length;
  const answers = active!.answers[current.key] ?? {};
  const remaining = Math.max(0, Math.ceil((active!.endsAt - now) / 1000));
  const lowTime = remaining <= 5 * 60;
  const timePercent = Math.max(0, Math.min(100, (remaining / active!.durationSec) * 100));
  const topic = TOPIC_MAP[current.problem.topicId];
  const flagged = Boolean(active!.flags[current.key]);
  const isLast = active!.index === total - 1;
  const completedCount = active!.questions.filter((question) =>
    isQuestionComplete(question, active!.answers[question.key] ?? {}),
  ).length;
  const notFinished = active!.questions.filter(
    (question) => !isQuestionComplete(question, active!.answers[question.key] ?? {}),
  ).length;

  const goTo = (index: number) => {
    if (index < 0 || index >= total) return;
    onIndex(index);
  };

  const goNext = () => {
    if (isLast) setConfirmOpen(true);
    else goTo(active!.index + 1);
  };

  return (
    <div className="page exam-page view-enter">
      <div className="exam-topline">
        <div className="exam-heading">
          <h1>Mixed exam</h1>
          <span className="exam-count">
            Question {active!.index + 1} of {total}
          </span>
          {active!.hard && <span className="hard-badge">Hard mode</span>}
        </div>
        <div className="exam-top-actions">
          <div className={`exam-timer${lowTime ? ' is-low' : ''}`}>
            <IconClock size={17} />
            <span aria-label={`${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds remaining`}>
              {formatClock(remaining)}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={() => setConfirmOpen(true)}
          >
            Submit exam
          </button>
        </div>
      </div>
      <div className="exam-time-track" aria-hidden="true">
        <span
          className={`exam-time-fill${lowTime ? ' is-low' : ''}`}
          style={{ width: `${timePercent}%` }}
        />
      </div>

      <div className="exam-grid">
        <div className="exam-main">
          <p className="exam-topic-line">{topic.name}</p>
          <div className="problem-sheet exam-sheet">
            <div className="problem-prompt">
              <MathText text={current.problem.prompt} />
            </div>
            <AnswerFields
              problem={current.problem}
              answers={answers}
              onChange={(fieldId, value) => onAnswer(current.key, fieldId, value)}
            />
          </div>
          <div className="exam-nav">
            <button
              type="button"
              className="btn btn-small btn-secondary"
              onClick={() => goTo(active!.index - 1)}
              disabled={active!.index === 0}
            >
              <IconArrowLeft size={16} />
              Back
            </button>
            <button
              type="button"
              className={`btn btn-small flag-btn${flagged ? ' is-flagged' : ''}`}
              aria-pressed={flagged}
              onClick={() => onToggleFlag(current.key)}
            >
              <IconFlag size={16} />
              {flagged ? 'Flagged' : 'Flag for review'}
            </button>
            <button type="button" className="btn btn-primary" onClick={goNext}>
              {isLast ? 'Review and submit' : 'Next question'}
              <IconArrowRight />
            </button>
          </div>
        </div>

        <aside className="exam-map" aria-label="Question map">
          <div className="exam-map-head">
            <span className="exam-map-title">Question map</span>
            <span className="exam-map-count">
              {completedCount} of {total} answered
            </span>
          </div>
          <div className="exam-map-grid">
            {active!.questions.map((question, index) => {
              const qAnswers = active!.answers[question.key] ?? {};
              const complete = isQuestionComplete(question, qAnswers);
              const partial = !complete && questionFilledCount(question, qAnswers) > 0;
              const isCurrent = index === active!.index;
              const isFlagged = Boolean(active!.flags[question.key]);
              const classes = [
                'map-btn',
                complete ? 'is-done' : '',
                partial ? 'is-partial' : '',
                isCurrent ? 'is-current' : '',
                isFlagged ? 'is-flagged' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={question.key}
                  type="button"
                  className={classes}
                  onClick={() => goTo(index)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Question ${index + 1} of ${total}, ${
                    complete ? 'answered' : partial ? 'partly answered' : 'unanswered'
                  }${isFlagged ? ', flagged for review' : ''}${isCurrent ? ', current' : ''}`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className="exam-map-legend" aria-hidden="true">
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--done" />
              Answered
            </span>
            <span className="legend-item">
              <span className="legend-swatch" />
              Empty
            </span>
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--flag" />
              Flagged
            </span>
          </div>
        </aside>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} labelledBy="submit-exam-title">
        <h2 id="submit-exam-title">Submit the exam?</h2>
        <p>
          {notFinished > 0
            ? `${notFinished} ${notFinished === 1 ? 'question is' : 'questions are'} not finished. Unanswered and partly answered questions count as incorrect.`
            : 'Every question is finished.'}{' '}
          You have {formatClock(remaining)} left on the clock.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setConfirmOpen(false)}>
            Keep working
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setConfirmOpen(false);
              onSubmit(false);
            }}
          >
            Submit exam
          </button>
        </div>
      </Modal>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Results                                                                    */
/* -------------------------------------------------------------------------- */

type ExamResultViewProps = {
  result: ExamResult;
  onStart: () => void;
  onPracticeTopic: (topicId: TopicId) => void;
};

const ReviewAnswerValue = ({ field, raw }: { field: Field; raw: string | undefined }) => {
  const value = (raw ?? '').trim();
  if (!value) return <span className="review-blank">Blank</span>;
  if (field.kind === 'choice') {
    const choice = field.choices?.find((option) => option.value === value);
    if (!choice) return <span className="plain-answer">{value}</span>;
    if (choice.graph) return <span>Graph {choice.label}</span>;
    return (
      <span>
        <MathText text={choice.label} />
      </span>
    );
  }
  return <span className="plain-answer">{value}</span>;
};

function ExamResultView({ result, onStart, onPracticeTopic }: ExamResultViewProps) {
  const entries = (Object.entries(result.byTopic) as Array<[TopicId, TopicStat]>)
    .filter(([, stat]) => stat && stat.total > 0)
    .sort((a, b) => {
      const accA = accuracyOf(a[1]) ?? 0;
      const accB = accuracyOf(b[1]) ?? 0;
      if (accA !== accB) return accA - accB;
      return Number(TOPIC_MAP[b[0]].flagged) - Number(TOPIC_MAP[a[0]].flagged);
    });
  const weakTopicId = entries[0]?.[0] ?? 'vvf';
  const weakTopic = TOPIC_MAP[weakTopicId];
  const firstMissedIndex = result.review.findIndex((item) => !item.grade.correct);
  const accuracy = result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;

  return (
    <div className="page exam-page exam-result view-enter">
      <section className="result-hero">
        <p className="kicker">{result.timedOut ? 'Time expired' : 'Mixed exam complete'}</p>
        <h1 className="result-score">
          <strong>{result.score}</strong>
          <span>/ {result.total}</span>
          <span className="sr-only"> correct</span>
        </h1>
        <p className="result-lede">
          You answered {result.score} of {result.total} questions correctly
          {result.timedOut ? ' before the clock ran out' : ''}.{' '}
          {result.score === result.total
            ? 'The worked solutions below confirm each method.'
            : 'The topic breakdown and worked solutions below show where to aim next.'}
        </p>
        <div className="result-meta">
          {result.hard && <span className="hard-badge">Hard mode</span>}
          <span>Accuracy {accuracy}%</span>
          <span>
            Time used {formatClock(result.seconds)} of {formatClock(result.durationSec)}
          </span>
        </div>
        <div className="result-actions">
          <button type="button" className="btn btn-primary" onClick={() => onPracticeTopic(weakTopicId)}>
            Practice {weakTopic.name}
            <IconArrowRight />
          </button>
          <button type="button" className="btn btn-secondary" onClick={onStart}>
            Retake with fresh questions
          </button>
        </div>
      </section>

      <section className="result-section" aria-labelledby="breakdown-heading">
        <div className="section-head">
          <div>
            <h2 id="breakdown-heading">By topic</h2>
            <p>Lowest accuracy first. These counts feed back into your session stats.</p>
          </div>
        </div>
        <ul className="breakdown-list">
          {entries.map(([topicId, stat]) => {
            const acc = accuracyOf(stat) ?? 0;
            const barClass = acc < 0.6 ? 'is-low' : acc < 0.8 ? 'is-mid' : 'is-good';
            return (
              <li key={topicId}>
                <span className="breakdown-name">{TOPIC_MAP[topicId].name}</span>
                <span className="breakdown-bar" aria-hidden="true">
                  <span
                    className={`breakdown-fill ${barClass}`}
                    style={{ width: `${Math.round(acc * 100)}%` }}
                  />
                </span>
                <span className="breakdown-fraction">
                  {stat.correct}/{stat.total}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="result-section result-review" aria-labelledby="review-heading">
        <div className="section-head">
          <div>
            <h2 id="review-heading">Worked solutions</h2>
            <p>Open any question to compare your answer and read the steps.</p>
          </div>
        </div>
        <div className="review-list">
          {result.review.map((item, index) => {
            const problem = item.question.problem;
            const topic = TOPIC_MAP[problem.topicId];
            const correct = item.grade.correct;
            return (
              <details
                key={item.question.key}
                className={`review-item ${correct ? 'is-correct' : 'is-wrong'}`}
                open={index === firstMissedIndex ? true : undefined}
              >
                <summary>
                  <span className="review-q">Question {index + 1}</span>
                  <span className="review-topic">{topic.name}</span>
                  <span className="review-verdict">{correct ? 'Correct' : 'Incorrect'}</span>
                </summary>
                <div className="review-body">
                  <div className="review-prompt">
                    <MathText text={problem.prompt} />
                  </div>
                  <div className="review-answers">
                    <div>
                      <h4>Your answer</h4>
                      {problem.fields.map((field) => (
                        <div className="review-answer-row" key={field.id}>
                          {problem.fields.length > 1 && (
                            <span className="review-answer-field">
                              <MathText text={field.label ?? 'Answer'} />
                            </span>
                          )}
                          <span className="review-answer-value">
                            <ReviewAnswerValue
                              field={field}
                              raw={item.answers[field.id]}
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <h4>Correct answer</h4>
                      <CorrectAnswers problem={problem} />
                    </div>
                  </div>
                  <div className="review-solution">
                    <h4>Worked solution</h4>
                    <SolutionSteps steps={problem.steps} />
                  </div>
                  {problem.pitfall && (
                    <p className="review-pitfall">
                      <strong>Common slip.</strong> {problem.pitfall}
                    </p>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
