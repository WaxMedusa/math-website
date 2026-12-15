import type { Problem, TopicId } from '../types';
import { makeProblemId, shuffle } from './math';
import type { Generator } from './generators/helpers';
import { unit1Generators } from './generators/unit1';
import { linearGenerators } from './generators/linear';
import { quadraticGenerators } from './generators/quadratics';
import { polynomialGenerators } from './generators/polynomials';
import { rationalGenerators } from './generators/rational';

export const GENERATORS: Record<TopicId, Generator[]> = {
  vectors: unit1Generators.vectors,
  vvf: unit1Generators.vvf,
  projectile: unit1Generators.projectile,
  ...linearGenerators,
  ...quadraticGenerators,
  ...polynomialGenerators,
  ...rationalGenerators,
};

export const TEMPLATE_COUNT = Object.values(GENERATORS).reduce(
  (sum, list) => sum + list.length,
  0,
);

export type GenerateProblemOptions = {
  /** Template ids to avoid. Falls back to the full pool when every template is excluded. */
  exclude?: string[];
  /** Build the harder variant of the chosen template. */
  hard?: boolean;
};

const buildProblem = (topicId: TopicId, generator: Generator, hard: boolean): Problem => {
  const draft = generator.make(hard);
  return {
    ...draft,
    id: makeProblemId(topicId),
    topicId,
    templateId: generator.id,
    difficulty: hard ? 3 : draft.difficulty,
  };
};

export const generateProblem = (
  topicId: TopicId,
  options: GenerateProblemOptions = {},
): Problem => {
  const { exclude = [], hard = false } = options;
  const all = GENERATORS[topicId];
  if (!all || all.length === 0) {
    throw new Error(`No generators registered for ${topicId}`);
  }
  const fresh = all.filter((generator) => !exclude.includes(generator.id));
  const pool = fresh.length > 0 ? fresh : all;
  const generator = pool[Math.floor(Math.random() * pool.length)];
  return buildProblem(topicId, generator, hard);
};

/* -------------------------------------------------------------------------- */
/* Fresh practice deck                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Practice draws without replacement from a shuffled deck for each topic and mode.
 * Every template appears once before any template repeats. Prompts already shown
 * this session are rejected, so even a repeated template produces new numbers.
 */
const freshDecks = new Map<string, string[]>();
const lastTemplateByKey = new Map<string, string>();
const seenPromptsByKey = new Map<string, string[]>();

const deckKey = (topicId: TopicId, hard: boolean): string =>
  `${topicId}:${hard ? 'hard' : 'standard'}`;

const drawFreshGenerator = (topicId: TopicId, hard: boolean): Generator => {
  const all = GENERATORS[topicId];
  if (!all || all.length === 0) {
    throw new Error(`No generators registered for ${topicId}`);
  }
  const key = deckKey(topicId, hard);
  let deck = freshDecks.get(key);
  if (!deck || deck.length === 0) {
    deck = shuffle(all.map((generator) => generator.id));
    const last = lastTemplateByKey.get(key);
    if (last && deck.length > 1 && deck[deck.length - 1] === last) {
      const swapIndex = Math.floor(Math.random() * (deck.length - 1));
      [deck[deck.length - 1], deck[swapIndex]] = [deck[swapIndex], deck[deck.length - 1]];
    }
    freshDecks.set(key, deck);
  }
  const templateId = deck.pop() as string;
  lastTemplateByKey.set(key, templateId);
  const generator = all.find((entry) => entry.id === templateId);
  if (!generator) throw new Error(`Unknown generator ${templateId} for ${topicId}`);
  return generator;
};

export const generateFreshProblem = (topicId: TopicId, hard = false): Problem => {
  const key = deckKey(topicId, hard);
  const generator = drawFreshGenerator(topicId, hard);
  const seen = seenPromptsByKey.get(key) ?? [];
  let problem = buildProblem(topicId, generator, hard);
  let attempts = 0;
  while (seen.includes(problem.prompt) && attempts < 80) {
    problem = buildProblem(topicId, generator, hard);
    attempts += 1;
  }
  seenPromptsByKey.set(key, [...seen, problem.prompt]);
  return problem;
};

/** Clear the practice decks and seen prompts. Used when the session resets and by tests. */
export const resetPracticeHistory = (): void => {
  freshDecks.clear();
  lastTemplateByKey.clear();
  seenPromptsByKey.clear();
};
