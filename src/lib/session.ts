import { TOPICS, UNITS, UNIT_TOPICS } from '../data/topics';
import type {
  ActiveExam,
  ExamQuestion,
  ExamResult,
  ExamState,
  Progress,
  SessionState,
  TopicId,
  TopicStat,
  TopicStatus,
} from '../types';
import { generateProblem } from './problems';
import { gradeProblem } from './check';

const STORAGE_KEY = 'precalc-fall-exam-session-v1';
const SESSION_VERSION = 1;

export const EXAM_QUESTION_COUNT = 12;
export const EXAM_DURATION_SECONDS = 25 * 60;

export const emptyStats = (): Record<TopicId, TopicStat> =>
  Object.fromEntries(TOPICS.map((topic) => [topic.id, { correct: 0, total: 0 }])) as Record<
    TopicId,
    TopicStat
  >;

export const emptyProgress = (): Progress => ({
  stats: emptyStats(),
  examCount: 0,
});

export const accuracyOf = (stat: TopicStat): number | null =>
  stat.total > 0 ? stat.correct / stat.total : null;

export const statusFor = (stat: TopicStat): TopicStatus => {
  if (stat.total === 0) return 'untested';
  const accuracy = stat.correct / stat.total;
  if (stat.total >= 3 && accuracy >= 0.8) return 'solid';
  if (accuracy < 0.6) return 'needs';
  return 'building';
};

export const priorityForTopic = (
  topic: (typeof TOPICS)[number],
  stat: TopicStat,
): number => {
  if (stat.total === 0) return topic.flagged ? 0.4 : 0.3;
  const accuracy = stat.correct / stat.total;
  const smoothed = (stat.correct + 1.5) / (stat.total + 2);
  let priority = 1 - smoothed + (topic.flagged ? 0.08 : 0);
  if (stat.total >= 3 && accuracy >= 0.8) priority -= 0.35;
  return priority;
};

export const orderedTopicsByPriority = (progress: Progress) =>
  [...TOPICS].sort((a, b) => {
    const diff =
      priorityForTopic(b, progress.stats[b.id]) -
      priorityForTopic(a, progress.stats[a.id]);
    if (Math.abs(diff) > 1e-9) return diff;
    if (a.flagged !== b.flagged) return a.flagged ? -1 : 1;
    return 0;
  });

export const recommendedTopic = (progress: Progress, exclude?: TopicId): TopicId => {
  const ordered = orderedTopicsByPriority(progress);
  if (exclude) {
    const other = ordered.find((topic) => topic.id !== exclude);
    if (other) return other.id;
  }
  return ordered[0].id;
};

export const topicWeight = (
  topic: (typeof TOPICS)[number],
  stat: TopicStat,
): number => {
  let weight = topic.flagged ? 2.2 : 1;
  if (stat.total >= 2) {
    const accuracy = stat.correct / stat.total;
    if (accuracy < 0.6) weight *= 1.35;
    else if (stat.total >= 3 && accuracy >= 0.8) weight *= 0.6;
  } else if (stat.total === 1) {
    weight *= stat.correct === 0 ? 1.15 : 0.9;
  }
  return weight;
};

const weightedPick = <T,>(items: T[], weights: number[]): T => {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let threshold = Math.random() * total;
  for (let index = 0; index < items.length; index += 1) {
    threshold -= weights[index];
    if (threshold <= 0) return items[index];
  }
  return items[items.length - 1];
};

export const buildExamQuestions = (
  progress: Progress,
  count = EXAM_QUESTION_COUNT,
  hard = false,
): ExamQuestion[] => {
  const questions: ExamQuestion[] = [];
  const counts: Partial<Record<TopicId, number>> = {};
  const usedTemplates: Partial<Record<TopicId, string[]>> = {};

  const addTopic = (topicId: TopicId) => {
    const problem = generateProblem(topicId, {
      exclude: usedTemplates[topicId] ?? [],
      hard,
    });
    usedTemplates[topicId] = [...(usedTemplates[topicId] ?? []), problem.templateId];
    counts[topicId] = (counts[topicId] ?? 0) + 1;
    questions.push({
      key: `exam-${questions.length}-${problem.id}`,
      problem,
    });
  };

  // Seed every unit once so the mixed exam always spans the full semester.
  for (const unit of UNITS) {
    const topics = UNIT_TOPICS[unit.id];
    const weights = topics.map((topic) => topicWeight(topic, progress.stats[topic.id]));
    const chosen = weightedPick(topics, weights);
    addTopic(chosen.id);
  }

  let guard = 0;
  while (questions.length < count && guard < 200) {
    guard += 1;
    const available = TOPICS.filter((topic) => (counts[topic.id] ?? 0) < 2);
    if (available.length === 0) break;
    const lastTopic = questions[questions.length - 1]?.problem.topicId;
    const weights = available.map((topic) => {
      let weight = topicWeight(topic, progress.stats[topic.id]);
      if ((counts[topic.id] ?? 0) === 1) weight *= 0.45;
      if (topic.id === lastTopic && available.length > 1) weight *= 0.35;
      return weight;
    });
    const chosen = weightedPick(available, weights);
    addTopic(chosen.id);
  }

  for (let index = questions.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [questions[index], questions[swap]] = [questions[swap], questions[index]];
  }
  return questions;
};

export const createExam = (progress: Progress, hard = false): ActiveExam => {
  const startedAt = Date.now();
  return {
    status: 'active',
    hard,
    questions: buildExamQuestions(progress, EXAM_QUESTION_COUNT, hard),
    answers: {},
    flags: {},
    index: 0,
    startedAt,
    endsAt: startedAt + EXAM_DURATION_SECONDS * 1000,
    durationSec: EXAM_DURATION_SECONDS,
  };
};

export const gradeExam = (
  exam: ActiveExam,
  options: { finishedAt?: number; timedOut?: boolean } = {},
): ExamResult => {
  const finishedAt = options.finishedAt ?? Date.now();
  const timedOut = options.timedOut ?? false;
  const review = exam.questions.map((question) => {
    const answers = exam.answers[question.key] ?? {};
    return {
      question,
      answers,
      grade: gradeProblem(question.problem, answers),
    };
  });
  const byTopic: Partial<Record<TopicId, TopicStat>> = {};
  let score = 0;
  for (const item of review) {
    const topicId = item.question.problem.topicId;
    const stat = byTopic[topicId] ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (item.grade.correct) {
      stat.correct += 1;
      score += 1;
    }
    byTopic[topicId] = stat;
  }
  const rawElapsed = Math.round((finishedAt - exam.startedAt) / 1000);
  const seconds = Math.max(0, Math.min(exam.durationSec, rawElapsed));
  return {
    status: 'result',
    hard: exam.hard,
    questions: exam.questions,
    answers: exam.answers,
    startedAt: exam.startedAt,
    finishedAt,
    durationSec: exam.durationSec,
    seconds,
    timedOut,
    score,
    total: exam.questions.length,
    review,
    byTopic,
  };
};

export const applyAttempt = (
  progress: Progress,
  topicId: TopicId,
  correct: boolean,
): Progress => {
  const current = progress.stats[topicId] ?? { correct: 0, total: 0 };
  return {
    ...progress,
    stats: {
      ...progress.stats,
      [topicId]: {
        correct: current.correct + (correct ? 1 : 0),
        total: current.total + 1,
      },
    },
  };
};

export const applyExamResult = (progress: Progress, result: ExamResult): Progress => {
  const stats = { ...progress.stats };
  for (const topic of TOPICS) stats[topic.id] = { ...stats[topic.id] };
  for (const item of result.review) {
    const topicId = item.question.problem.topicId;
    const stat = stats[topicId] ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (item.grade.correct) stat.correct += 1;
    stats[topicId] = stat;
  }
  return {
    stats,
    examCount: progress.examCount + 1,
    lastExam: {
      score: result.score,
      total: result.total,
      finishedAt: result.finishedAt,
      seconds: result.seconds,
    },
  };
};

export const formatClock = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const loadSession = (): SessionState => {
  const fallback: SessionState = { progress: emptyProgress(), exam: null, hardMode: false };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as {
      version?: number;
      progress?: Partial<Progress>;
      exam?: ExamState;
      hardMode?: unknown;
    };
    if (parsed.version !== SESSION_VERSION || !parsed.progress?.stats) return fallback;
    const stats = emptyStats();
    for (const topic of TOPICS) {
      const stored = parsed.progress.stats[topic.id];
      if (
        stored &&
        typeof stored.correct === 'number' &&
        typeof stored.total === 'number' &&
        stored.correct >= 0 &&
        stored.total >= stored.correct
      ) {
        stats[topic.id] = { correct: stored.correct, total: stored.total };
      }
    }
    const progress: Progress = {
      stats,
      examCount:
        typeof parsed.progress.examCount === 'number' ? parsed.progress.examCount : 0,
      ...(parsed.progress.lastExam ? { lastExam: parsed.progress.lastExam } : {}),
    };
    let exam: ExamState = null;
    if (
      parsed.exam &&
      (parsed.exam.status === 'active' || parsed.exam.status === 'result') &&
      Array.isArray(parsed.exam.questions) &&
      parsed.exam.questions.length > 0
    ) {
      exam = {
        ...parsed.exam,
        hard: (parsed.exam as { hard?: unknown }).hard === true,
      } as ExamState;
    }
    return { progress, exam, hardMode: parsed.hardMode === true };
  } catch {
    return fallback;
  }
};

export const saveSession = (
  progress: Progress,
  exam: ExamState,
  hardMode: boolean,
): void => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SESSION_VERSION, progress, exam, hardMode }),
    );
  } catch {
    // Session storage may be full or blocked. The app keeps working in memory.
  }
};

export const clearSession = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore blocked storage.
  }
};
