import { useEffect } from 'react';
import { UNITS, UNIT_TOPICS } from '../data/topics';
import { IconArrowRight } from '../components/Icons';
import { TopicFormula } from '../components/TopicFormula';
import type { TopicId } from '../types';

type FormulasViewProps = {
  onPracticeTopic: (topicId: TopicId) => void;
  initialTopic?: TopicId;
};

const scrollToFormula = (topicId: TopicId) => {
  const target = document.getElementById(`formula-${topicId}`);
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

export function FormulasView({ onPracticeTopic, initialTopic }: FormulasViewProps) {
  useEffect(() => {
    if (!initialTopic) return;
    const frame = window.requestAnimationFrame(() => scrollToFormula(initialTopic));
    return () => window.cancelAnimationFrame(frame);
  }, [initialTopic]);

  const handleJump = (topicId: string) => {
    if (!topicId) return;
    scrollToFormula(topicId as TopicId);
  };

  return (
    <div className="page formulas-page view-enter">
      <header className="page-intro">
        <div>
          <p className="kicker">Quick review</p>
          <h1>Formula sheet</h1>
          <p>
            The formulas and rules for each topic, in exam order. Open a topic when a problem
            stalls, or read one section before you practice it.
          </p>
        </div>
      </header>

      <div className="formulas-layout">
        <aside className="formulas-toc" aria-label="Formula sheet topics">
          <p className="toc-label">Jump to a topic</p>
          {UNITS.map((unit) => (
            <div className="toc-unit" key={unit.id}>
              <h3>{unit.shortLabel}</h3>
              <ul>
                {UNIT_TOPICS[unit.id].map((topic) => (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className="toc-link"
                      onClick={() => scrollToFormula(topic.id)}
                    >
                      {topic.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <div className="formulas-content">
          <div className="mobile-jump">
            <label className="select-label" htmlFor="formula-jump">
              Jump to a topic
            </label>
            <select
              id="formula-jump"
              className="select-input"
              defaultValue=""
              onChange={(event) => {
                handleJump(event.target.value);
                event.target.value = '';
              }}
            >
              <option value="" disabled>
                Choose a topic
              </option>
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

          {UNITS.map((unit) => (
            <section className="formula-unit" key={unit.id} aria-labelledby={`unit-${unit.id}`}>
              <h2 className="formula-unit-title" id={`unit-${unit.id}`}>
                {unit.label}
              </h2>
              {UNIT_TOPICS[unit.id].map((topic) => (
                <article className="formula-section" id={`formula-${topic.id}`} key={topic.id}>
                  <header className="formula-section-head">
                    <div>
                      <h3>{topic.name}</h3>
                      <p>{topic.summary}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => onPracticeTopic(topic.id)}
                    >
                      Practice
                      <IconArrowRight size={15} />
                    </button>
                  </header>
                  <TopicFormula topicId={topic.id} />
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
