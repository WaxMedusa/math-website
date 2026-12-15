import type { ChoiceOption, Field, Problem, RationalGraphSpec } from '../../types';
import { shuffle } from '../math';

export type ProblemDraft = Omit<Problem, 'id' | 'topicId' | 'templateId'>;
export type Generator = {
  id: string;
  /** Build a problem draft. Pass true for the harder variant. */
  make: (hard?: boolean) => ProblemDraft;
};

type NumberFieldOptions = {
  label?: string;
  tolerance?: number;
  answerDisplay?: string;
  placeholder?: string;
  suffix?: string;
};

export const numberField = (
  id: string,
  answer: number,
  options: NumberFieldOptions = {},
): Field => ({
  id,
  kind: 'number',
  answer,
  ...options,
});

export const choiceField = (
  id: string,
  answer: string,
  choices: ChoiceOption[],
  options: { label?: string } = {},
): Field => ({
  id,
  kind: 'choice',
  answer,
  choices,
  ...options,
});

/**
 * Build a four-option multiple-choice field from LaTeX labels.
 * The first three unique labels are used as distractors, then options are shuffled.
 */
export const fieldFromLabels = (
  id: string,
  answerLabel: string,
  candidates: string[],
  feedback: Record<string, string> = {},
): Field => {
  const labels = [answerLabel];
  for (const candidate of candidates) {
    if (labels.length >= 4) break;
    if (candidate && !labels.includes(candidate)) labels.push(candidate);
  }
  if (labels.length < 4) {
    throw new Error(`Choice field ${id} needs 4 unique labels, got ${labels.join(' | ')}`);
  }
  const shuffled = shuffle(labels);
  const choices: ChoiceOption[] = shuffled.map((label, index) => ({
    value: `${id}-${index}`,
    label,
    ...(feedback[label] ? { feedback: feedback[label] } : {}),
  }));
  const answer = choices.find((choice) => choice.label === answerLabel);
  if (!answer) throw new Error(`Choice field ${id} lost its answer label`);
  return { id, kind: 'choice', answer: answer.value, choices };
};

export const graphField = (
  id: string,
  correct: RationalGraphSpec,
  distractors: Array<{ spec: RationalGraphSpec; feedback: string }>,
  options: { label?: string; promptForLabel?: string } = {},
): Field => {
  const entries = shuffle([
    { spec: correct, correct: true, feedback: '' },
    ...distractors.map((item) => ({ spec: item.spec, correct: false, feedback: item.feedback })),
  ]);
  const letters = ['A', 'B', 'C', 'D'];
  const choices: ChoiceOption[] = entries.map((entry, index) => ({
    value: `${id}-${letters[index]}`,
    label: letters[index],
    graph: entry.spec,
    ariaLabel: `Graph ${letters[index]}`,
    ...(entry.feedback ? { feedback: entry.feedback } : {}),
  }));
  const answer = choices.find((choice) => {
    const entry = entries[letters.indexOf(choice.label)];
    return entry.correct;
  });
  if (!answer) throw new Error(`Graph field ${id} lost its answer`);
  return {
    id,
    kind: 'choice',
    answer: answer.value,
    choices,
    ...(options.label ? { label: options.label } : {}),
  };
};

export const makeDraft = (
  prompt: string,
  fields: Field[],
  steps: ProblemDraft['steps'],
  pitfall?: string,
  difficulty: Problem['difficulty'] = 2,
): ProblemDraft => ({
  prompt,
  fields,
  steps,
  ...(pitfall ? { pitfall } : {}),
  difficulty,
});
