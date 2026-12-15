import { evaluate } from 'mathjs';
import type { AnswerMap, Field, Grade, Problem } from '../types';

export const parseNumericAnswer = (raw: string): number | null => {
  let text = raw.trim();
  if (!text) return null;
  text = text
    .replace(/[−–—]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/°/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, '');
  try {
    const value = evaluate(text);
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'bigint') return Number(value);
    return null;
  } catch {
    return null;
  }
};

export const gradeProblem = (problem: Problem, answers: AnswerMap): Grade => {
  let allCorrect = true;
  let unanswered = 0;
  const fields: Grade['fields'] = {};

  for (const field of problem.fields) {
    const raw = (answers[field.id] ?? '').trim();
    const blank = raw === '';
    let correct = false;

    if (!blank) {
      if (field.kind === 'choice') {
        correct = raw === field.answer;
      } else {
        const expected = Number(field.answer);
        const parsed = parseNumericAnswer(raw);
        const tolerance =
          field.tolerance ?? Math.max(1e-4, Math.abs(expected) * 1e-4);
        correct =
          parsed !== null &&
          Number.isFinite(expected) &&
          Math.abs(parsed - expected) <= tolerance;
      }
    }

    if (blank) unanswered += 1;
    if (!correct) allCorrect = false;
    fields[field.id] = { correct, blank };
  }

  return { correct: allCorrect, fields, unanswered };
};

export const fieldAnswerMarkup = (field: Field): string => {
  if (field.kind === 'choice') {
    return field.choices?.find((choice) => choice.value === field.answer)?.label ?? '';
  }
  if (field.answerDisplay) return `$${field.answerDisplay}$`;
  return `$${field.answer}$`;
};
