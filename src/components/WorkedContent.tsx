import type { Problem, SolutionStep } from '../types';
import { fieldAnswerMarkup } from '../lib/check';
import { MathText } from './MathText';

export function CorrectAnswers({ problem }: { problem: Problem }) {
  return (
    <div className="correct-answers">
      {problem.fields.map((field) => (
        <div className="correct-answer-item" key={field.id}>
          <span className="correct-answer-label">
            <MathText text={field.label ?? 'Answer'} />
          </span>
          <span className="correct-answer-value">
            <MathText text={fieldAnswerMarkup(field)} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function SolutionSteps({ steps }: { steps: SolutionStep[] }) {
  return (
    <ol className="solution-steps">
      {steps.map((step, index) => (
        <li key={index}>
          {step.title && <p className="step-title">{step.title}</p>}
          <div className="step-body">
            <MathText text={step.body} />
          </div>
        </li>
      ))}
    </ol>
  );
}
