import { useEffect, useRef, useState } from 'react';
import { TOPIC_MAP, UNITS, UNIT_TOPICS } from '../data/topics';
import { AnswerFields } from '../components/AnswerFields';
import { CorrectAnswers, SolutionSteps } from '../components/WorkedContent';
import { StatusPill } from '../components/StatusPill';
import {
  IconArrowRight,
  IconBook,
  IconCheck,
  IconRefresh,
} from '../components/Icons';
import { gradeProblem } from '../lib/check';
import { generateFreshProblem } from '../lib/problems';
import { recommendedTopic, statusFor } from '../lib/session';
import { MathText } from '../components/MathText';
import type { AnswerMap, Grade, Problem, Progress, TopicId } from '../types';

type PracticeViewProps = {
  progress: Progress;
  topicId: TopicId;
  hardMode: boolean;
  onTopicChange: (topicId: TopicId) => void;
  onAttempt: (topicId: TopicId, correct: boolean) => void;
  onOpenFormulas: (topicId: TopicId) => void;
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PracticeView({
  progress,
  topicId,
  hardMode,
  onTopicChange,
  onAttempt,
  onOpenFormulas,
}: PracticeViewProps) {
  const recommended = recommendedTopic(progress);
  const recommendedInfo = TOPIC_MAP[recommended];

  const handleTopicChange = (nextTopic: TopicId) => {
    onTopicChange(nextTopic);
    window.requestAnimationFrame(() => {
      const target = document.getElementById('practice-work-top');
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  };

  return (
    <div className="page practice-page view-enter">
      <header className="page-intro practice-intro">
        <div>
          <p className="kicker">Fresh problems, instant feedback</p>
          <h1>Practice</h1>
          <p>
            One problem at a time. Answer, check your work, then read the steps. A new problem
            generates fresh numbers every time.
          </p>
        </div>
      </header>

      <div className="mobile-topic-bar">
        <div className="select-field">
          <label className="select-label" htmlFor="practice-topic-select">
            Topic
          </label>
          <select
            id="practice-topic-select"
            className="select-input"
            value={topicId}
            onChange={(event) => handleTopicChange(event.target.value as TopicId)}
          >
            {UNITS.map((unit) => (
              <optgroup label={unit.label} key={unit.id}>
                {UNIT_TOPICS[unit.id].map((topic) => (
                  <option value={topic.id} key={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      <div className="practice-layout">
        <aside className="topic-rail" aria-label="Practice topics">
          <div className="rail-focus">
            <p className="rail-focus-label">Recommended next</p>
            <p className="rail-focus-name">{recommendedInfo.name}</p>
            {recommended === topicId ? (
              <p className="rail-focus-note">You are on this topic.</p>
            ) : (
              <button
                type="button"
                className="rail-focus-btn"
                onClick={() => handleTopicChange(recommended)}
              >
                Switch to this topic
                <IconArrowRight size={15} />
              </button>
            )}
          </div>
          {UNITS.map((unit) => (
            <div className="rail-unit" key={unit.id}>
              <h3>{unit.shortLabel}</h3>
              <ul className="rail-topics">
                {UNIT_TOPICS[unit.id].map((topic) => {
                  const active = topic.id === topicId;
                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        className={`rail-topic${active ? ' is-active' : ''}`}
                        onClick={() => handleTopicChange(topic.id)}
                        aria-current={active ? 'true' : undefined}
                      >
                        <span>{topic.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        <PracticeWork
          key={`${topicId}-${hardMode ? 'hard' : 'standard'}`}
          topicId={topicId}
          hard={hardMode}
          progress={progress}
          onTopicChange={handleTopicChange}
          onAttempt={onAttempt}
          onOpenFormulas={onOpenFormulas}
        />
      </div>
    </div>
  );
}

type PracticeWorkProps = {
  topicId: TopicId;
  hard: boolean;
  progress: Progress;
  onTopicChange: (topicId: TopicId) => void;
  onAttempt: (topicId: TopicId, correct: boolean) => void;
  onOpenFormulas: (topicId: TopicId) => void;
};

function PracticeWork({
  topicId,
  hard,
  progress,
  onTopicChange,
  onAttempt,
  onOpenFormulas,
}: PracticeWorkProps) {
  const topic = TOPIC_MAP[topicId];
  const stat = progress.stats[topicId];
  const status = statusFor(stat);
  const nextFocusId = recommendedTopic(progress, topicId);
  const nextFocus = TOPIC_MAP[nextFocusId];

  const [problem, setProblem] = useState<Problem>(() => generateFreshProblem(topicId, hard));
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [grade, setGrade] = useState<Grade | null>(null);
  const [formError, setFormError] = useState('');
  const feedbackRef = useRef<HTMLElement>(null);
  const workTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!grade) return;
    const node = feedbackRef.current;
    if (!node) return;
    node.focus({ preventScroll: true });
    node.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [grade]);

  const scrollToWorkTop = () => {
    workTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const nextProblem = () => {
    setProblem(generateFreshProblem(topicId, hard));
    setAnswers({});
    setGrade(null);
    setFormError('');
    window.requestAnimationFrame(scrollToWorkTop);
  };

  const handleAnswerChange = (fieldId: string, value: string) => {
    setAnswers((previous) => ({ ...previous, [fieldId]: value }));
    if (formError) setFormError('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (grade) return;
    const missing = problem.fields.filter((field) => !(answers[field.id] ?? '').trim());
    if (missing.length > 0) {
      setFormError(
        missing.length === 1
          ? 'Answer the question before checking.'
          : 'Fill in every part before checking.',
      );
      const firstMissing = missing[0];
      const target =
        document.getElementById(`${problem.id}-${firstMissing.id}`) ??
        document.querySelector<HTMLInputElement>(
          `input[name="${problem.id}-${firstMissing.id}"]`,
        );
      target?.focus();
      return;
    }
    const result = gradeProblem(problem, answers);
    setFormError('');
    setGrade(result);
    onAttempt(topicId, result.correct);
  };

  let selectedFeedback: string | null = null;
  if (grade && !grade.correct) {
    for (const field of problem.fields) {
      if (field.kind !== 'choice') continue;
      const selected = field.choices?.find((choice) => choice.value === answers[field.id]);
      if (selected?.feedback) {
        selectedFeedback = selected.feedback;
        break;
      }
    }
  }

  const summary = grade
    ? grade.correct
      ? 'Every part matches. Read the steps once to lock in the method.'
      : selectedFeedback
        ? 'Your choice missed a key rule. The correction and full steps are below.'
        : 'Some parts need another look. Compare your answer with the correct one, then read the steps.'
    : '';

  return (
    <div className="practice-main" ref={workTopRef} id="practice-work-top">
      <div className="work-header">
        <div className="work-title-group">
          <h2 className="work-title">{topic.name}</h2>
          <div className="work-meta">
            <StatusPill status={status} />
            {hard && <span className="hard-badge">Hard mode</span>}
            <span>
              {stat.total === 0
                ? topic.flagged
                  ? 'You marked this as a weak spot. No answers yet.'
                  : 'No answers yet in this session.'
                : `${stat.correct} of ${stat.total} correct in this session.`}
            </span>
          </div>
        </div>
        <div className="work-tools">
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={() => onOpenFormulas(topicId)}
          >
            <IconBook size={16} />
            Formula sheet
          </button>
          <button type="button" className="btn btn-small btn-ghost" onClick={nextProblem}>
            <IconRefresh size={16} />
            New problem
          </button>
        </div>
      </div>

      <form className="problem-sheet" onSubmit={handleSubmit} noValidate>
        <div className="problem-prompt">
          <MathText text={problem.prompt} />
        </div>
        <AnswerFields
          problem={problem}
          answers={answers}
          onChange={handleAnswerChange}
          disabled={grade !== null}
          grade={grade}
        />
        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}
        {!grade && (
          <div className="problem-actions">
            <button type="submit" className="btn btn-primary">
              Check answer
              <IconCheck size={17} />
            </button>
            <span className="action-note">A wrong answer still counts as an attempt.</span>
          </div>
        )}
      </form>

      {grade && (
        <section
          ref={feedbackRef}
          tabIndex={-1}
          className={`feedback ${grade.correct ? 'is-correct' : 'is-wrong'}`}
          aria-labelledby="feedback-heading"
        >
          <div className="feedback-head">
            <h3 id="feedback-heading">{grade.correct ? 'Correct.' : 'Not quite yet.'}</h3>
            <p>{summary}</p>
          </div>

          {selectedFeedback && (
            <div className="feedback-diagnosis">
              <span className="diagnosis-label">Why that choice missed</span>
              <p>{selectedFeedback}</p>
            </div>
          )}

          <div className="feedback-answer">
            <h4>Correct answer</h4>
            <CorrectAnswers problem={problem} />
          </div>

          <div className="feedback-steps">
            <h4>Worked solution</h4>
            <SolutionSteps steps={problem.steps} />
          </div>

          {problem.pitfall && (
            <div className="pitfall">
              <span className="pitfall-label">Common slip</span>
              <p>{problem.pitfall}</p>
            </div>
          )}

          <div className="feedback-actions">
            <button type="button" className="btn btn-primary" onClick={nextProblem}>
              Next problem
              <IconArrowRight />
            </button>
            <button
              type="button"
              className="btn btn-secondary next-focus-btn"
              onClick={() => onTopicChange(nextFocusId)}
            >
              Next weak spot: {nextFocus.name}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
