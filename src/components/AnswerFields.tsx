import type { AnswerMap, Field, Grade, Problem } from '../types';
import { MathText } from './MathText';
import { MiniGraph } from './MiniGraph';

type AnswerFieldsProps = {
  problem: Problem;
  answers: AnswerMap;
  onChange: (fieldId: string, value: string) => void;
  disabled?: boolean;
  grade?: Grade | null;
};

const NumberField = ({
  problem,
  field,
  value,
  disabled,
  result,
  onChange,
}: {
  problem: Problem;
  field: Field;
  value: string;
  disabled: boolean;
  result?: Grade['fields'][string];
  onChange: (value: string) => void;
}) => {
  const inputId = `${problem.id}-${field.id}`;
  const stateClass = result
    ? result.correct
      ? 'field--correct'
      : result.blank
        ? ''
        : 'field--wrong'
    : '';
  return (
    <div className={`field ${stateClass}`.trim()}>
      <label className="field-label" htmlFor={inputId}>
        <MathText text={field.label ?? 'Answer'} />
      </label>
      <div className="field-input-wrap">
        <input
          id={inputId}
          className="field-input"
          type="text"
          inputMode="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder ?? 'Enter a value'}
          disabled={disabled}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={result && !result.correct ? true : undefined}
        />
        {field.suffix && (
          <span className="field-suffix" aria-hidden="true">
            {field.suffix}
          </span>
        )}
      </div>
      {result && (
        <span
          className={`field-status ${result.correct ? 'field-status--correct' : 'field-status--wrong'}`}
        >
          {result.blank ? 'Missing' : result.correct ? 'Correct' : 'Not quite'}
        </span>
      )}
    </div>
  );
};

const ChoiceField = ({
  problem,
  field,
  value,
  disabled,
  result,
  onChange,
}: {
  problem: Problem;
  field: Field;
  value: string;
  disabled: boolean;
  result?: Grade['fields'][string];
  onChange: (value: string) => void;
}) => {
  const choices = field.choices ?? [];
  const hasGraphs = choices.some((choice) => choice.graph);
  return (
    <fieldset className="choice-fieldset">
      <legend className="field-label choice-legend">
        <MathText text={field.label ?? 'Choose one'} />
      </legend>
      <div className={`choice-grid${hasGraphs ? ' choice-grid--graphs' : ''}`}>
        {choices.map((choice) => {
          const selected = value === choice.value;
          const isCorrectChoice = field.answer === choice.value;
          const gradedCorrect = Boolean(result && isCorrectChoice);
          const gradedWrong = Boolean(result && selected && !isCorrectChoice);
          const classes = [
            'choice',
            choice.graph ? 'choice--graph' : '',
            selected ? 'is-selected' : '',
            gradedCorrect ? 'is-correct' : '',
            gradedWrong ? 'is-wrong' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <label key={choice.value} className={classes}>
              <input
                className="choice-input"
                type="radio"
                name={`${problem.id}-${field.id}`}
                value={choice.value}
                checked={selected}
                onChange={() => onChange(choice.value)}
                disabled={disabled}
                aria-label={choice.ariaLabel}
              />
              <span className="choice-indicator" aria-hidden="true" />
              {choice.graph ? (
                <span className="choice-graph">
                  <MiniGraph spec={choice.graph} />
                  <span className="choice-letter" aria-hidden="true">
                    {choice.label}
                  </span>
                </span>
              ) : (
                <span className="choice-text">
                  <MathText text={choice.label} />
                </span>
              )}
              {gradedCorrect && <span className="choice-tag">Correct</span>}
              {gradedWrong && <span className="choice-tag choice-tag--wrong">Your choice</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export function AnswerFields({
  problem,
  answers,
  onChange,
  disabled = false,
  grade = null,
}: AnswerFieldsProps) {
  const numberFields = problem.fields.filter((field) => field.kind === 'number');
  const choiceFields = problem.fields.filter((field) => field.kind === 'choice');

  return (
    <div className="answer-fields">
      {numberFields.length > 0 && (
        <div className="number-fields" data-count={Math.min(numberFields.length, 3)}>
          {numberFields.map((field) => (
            <NumberField
              key={field.id}
              problem={problem}
              field={field}
              value={answers[field.id] ?? ''}
              disabled={disabled}
              result={grade?.fields[field.id]}
              onChange={(value) => onChange(field.id, value)}
            />
          ))}
        </div>
      )}
      {choiceFields.map((field) => (
        <ChoiceField
          key={field.id}
          problem={problem}
          field={field}
          value={answers[field.id] ?? ''}
          disabled={disabled}
          result={grade?.fields[field.id]}
          onChange={(value) => onChange(field.id, value)}
        />
      ))}
      {numberFields.length > 0 && (
        <p className="input-hint">
          <span>Math entry:</span>
          <span>
            <code>3/4</code>, <code>sqrt(5)</code>, <code>pi/6</code>, <code>2^3</code>. Exact
            fractions and decimals both work.
          </span>
        </p>
      )}
    </div>
  );
}
