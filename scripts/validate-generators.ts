import katex from 'katex';
import {
  GENERATORS,
  TEMPLATE_COUNT,
  generateFreshProblem,
  generateProblem,
  resetPracticeHistory,
} from '../src/lib/problems';
import { TOPICS } from '../src/data/topics';
import { gradeProblem } from '../src/lib/check';
import {
  applyExamResult,
  createExam,
  emptyProgress,
  gradeExam,
} from '../src/lib/session';
import type { Field, Problem, TopicId } from '../src/types';

const SAMPLE_COUNT = 80;
const filter = (process.env.VALIDATE_TOPICS ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const topicsToCheck = filter.length > 0 ? TOPICS.filter((topic) => filter.includes(topic.id)) : TOPICS;
const runningFiltered = filter.length > 0;

if (topicsToCheck.length === 0) {
  console.error(`No topics matched VALIDATE_TOPICS=${filter.join(',')}`);
  process.exit(1);
}

let checks = 0;
const failures: string[] = [];

function fail(templateId: string, message: string, sample?: unknown) {
  failures.push(`${templateId}: ${message}${sample !== undefined ? ` :: ${JSON.stringify(sample)}` : ''}`);
}

function scanMath(templateId: string, where: string, text: string) {
  if (text.includes('undefined') || text.includes('NaN') || text.includes('Infinity') || text.includes('[object Object]') || text.includes('null')) {
    fail(templateId, `suspicious token in ${where}`, text);
  }
  let i = 0;
  const segments: Array<{ math: string; display: boolean }> = [];
  while (i < text.length) {
    if (text[i] !== '$') {
      i += 1;
      continue;
    }
    const display = text[i + 1] === '$';
    const delim = display ? '$$' : '$';
    const start = i + delim.length;
    const end = text.indexOf(delim, start);
    if (end === -1) {
      fail(templateId, `unclosed math delimiter in ${where}`, text);
      return;
    }
    const math = text.slice(start, end);
    if (!math.trim()) {
      fail(templateId, `empty math segment in ${where}`, text);
      return;
    }
    segments.push({ math, display });
    i = end + delim.length;
  }
  for (const segment of segments) {
    try {
      katex.renderToString(segment.math, {
        displayMode: segment.display,
        throwOnError: true,
        strict: 'ignore',
      });
    } catch (error) {
      fail(templateId, `KaTeX error in ${where}: ${(error as Error).message}`, text);
      return;
    }
  }
}

function checkField(templateId: string, field: Field, where: string) {
  if (!field.id) fail(templateId, `empty field id in ${where}`);
  if (field.label) scanMath(templateId, `${where}.${field.id}.label`, field.label);
  if (field.kind === 'number') {
    if (typeof field.answer !== 'number' || !Number.isFinite(field.answer)) {
      fail(templateId, `non-numeric answer in ${where}.${field.id}`, field.answer);
    }
    if (field.answerDisplay) scanMath(templateId, `${where}.${field.id}.answerDisplay`, field.answerDisplay);
  } else {
    if (!field.choices || field.choices.length < 2) {
      fail(templateId, `missing choices in ${where}.${field.id}`);
      return;
    }
    const values = new Set(field.choices.map((choice) => choice.value));
    if (values.size !== field.choices.length) {
      fail(templateId, `duplicate choice values in ${where}.${field.id}`, field.choices.map((c) => c.value));
    }
    if (!values.has(String(field.answer))) {
      fail(templateId, `answer value missing from choices in ${where}.${field.id}`, field.answer);
    }
    const labels = field.choices.map((choice) => choice.label);
    if (!field.choices.some((choice) => choice.graph) && new Set(labels).size !== labels.length) {
      fail(templateId, `duplicate choice labels in ${where}.${field.id}`, labels);
    }
    for (const choice of field.choices) {
      if (!choice.label) fail(templateId, `empty choice label in ${where}.${field.id}`);
      scanMath(templateId, `${where}.${field.id}.choice.${choice.value}.label`, choice.label);
      if (choice.feedback) scanMath(templateId, `${where}.${field.id}.choice.${choice.value}.feedback`, choice.feedback);
      if (choice.graph) {
        if (!['reciprocal', 'reciprocal-square'].includes(choice.graph.type)) {
          fail(templateId, `bad graph type in ${where}.${field.id}`, choice.graph);
        }
        if (!Number.isFinite(choice.graph.a) || choice.graph.a === 0) {
          fail(templateId, `bad graph a in ${where}.${field.id}`, choice.graph);
        }
      }
    }
  }
}

function checkGeneratedProblem(topicId: TopicId, templateId: string, problem: Problem, hard: boolean) {
  scanMath(templateId, hard ? 'hard.prompt' : 'prompt', problem.prompt);
  if (!problem.fields || problem.fields.length === 0) fail(templateId, 'no fields');
  if (!problem.steps || problem.steps.length === 0) fail(templateId, 'no steps');
  if (hard && problem.difficulty !== 3) {
    fail(templateId, `hard difficulty should be 3, got ${String(problem.difficulty)}`);
  }
  problem.steps.forEach((step, index) => {
    if (step.title) scanMath(templateId, `step${index}.title`, step.title);
    scanMath(templateId, `step${index}.body`, step.body);
  });
  if (problem.pitfall) scanMath(templateId, 'pitfall', problem.pitfall);
  const fieldIds = new Set<string>();
  problem.fields.forEach((field) => {
    if (fieldIds.has(field.id)) fail(templateId, `duplicate field id ${field.id}`);
    fieldIds.add(field.id);
    checkField(templateId, field, 'fields');
  });

  // Ground-truth answers must grade as fully correct.
  const answers = Object.fromEntries(
    problem.fields.map((field) => [field.id, String(field.answer)]),
  );
  const grade = gradeProblem(problem, answers);
  if (!grade.correct || grade.unanswered !== 0) {
    fail(templateId, `${hard ? 'hard ' : ''}ground-truth answers did not grade correct`, answers);
  }
  // Every field should matter and empty answers should fail.
  for (const field of problem.fields) {
    const blanked = { ...answers, [field.id]: '' };
    const blankGrade = gradeProblem(problem, blanked);
    if (blankGrade.correct) fail(templateId, `blank field ${field.id} still graded correct`);
  }
  // A wrong choice / wrong numeric answer must fail.
  const firstField = problem.fields[0];
  if (firstField.kind === 'choice') {
    const wrongChoice = firstField.choices?.find((choice) => choice.value !== String(firstField.answer));
    if (wrongChoice) {
      const wrongGrade = gradeProblem(problem, { ...answers, [firstField.id]: wrongChoice.value });
      if (wrongGrade.correct) fail(templateId, 'wrong choice graded correct');
    }
  } else {
    const wrongGrade = gradeProblem(problem, {
      ...answers,
      [firstField.id]: String(Number(firstField.answer) + 7.25),
    });
    if (wrongGrade.correct) fail(templateId, 'wrong numeric answer graded correct');
  }
}

for (const topic of topicsToCheck) {
  const generators = GENERATORS[topic.id as TopicId];
  if (!generators || generators.length === 0) {
    failures.push(`Missing generators for topic ${topic.id}`);
    continue;
  }
  for (const generator of generators) {
    for (const hard of [false, true]) {
      const seenPrompts = new Set<string>();
      for (let n = 0; n < SAMPLE_COUNT; n += 1) {
        checks += 1;
        try {
          const draft = generator.make(hard);
          const problem: Problem = {
            ...draft,
            id: 'x',
            topicId: topic.id as TopicId,
            templateId: generator.id,
          };
          checkGeneratedProblem(topic.id as TopicId, generator.id, problem, hard);
          seenPrompts.add(draft.prompt);
        } catch (error) {
          fail(generator.id, `${hard ? 'hard ' : ''}threw: ${(error as Error).stack ?? (error as Error).message}`);
        }
      }
      if (seenPrompts.size < 2) {
        fail(generator.id, `${hard ? 'hard' : 'standard'} variant produced only one prompt across ${SAMPLE_COUNT} samples`);
      }
    }
    try {
      problemForTemplate(topic.id as TopicId, generator.id, false);
      problemForTemplate(topic.id as TopicId, generator.id, true);
    } catch (error) {
      fail(generator.id, `generateProblem threw: ${(error as Error).message}`);
    }
  }
}

function problemForTemplate(topicId: TopicId, templateId: string, hard: boolean): Problem {
  // Ensure every registered generator is reachable through generateProblem
  // when earlier templates are excluded.
  const all = GENERATORS[topicId];
  const others = all.filter((g) => g.id !== templateId).map((g) => g.id);
  const problem = generateProblem(topicId, { exclude: others, hard });
  if (problem.templateId !== templateId) {
    fail(templateId, `generateProblem did not fall back to ${templateId} (${hard ? 'hard' : 'standard'})`);
  }
  if (hard && problem.difficulty !== 3) {
    fail(templateId, 'generateProblem did not mark hard problem as difficulty 3');
  }
  return problem;
}

// Fresh practice deck checks: no template or prompt repeats until every template has appeared.
for (const hard of [false, true]) {
  for (const topic of topicsToCheck) {
    const templateIds = GENERATORS[topic.id as TopicId].map((generator) => generator.id);
    resetPracticeHistory();
    const seenTemplates: string[] = [];
    const seenPrompts: string[] = [];
    checks += 1;
    for (let index = 0; index < templateIds.length; index += 1) {
      const problem = generateFreshProblem(topic.id as TopicId, hard);
      if (seenTemplates.includes(problem.templateId)) {
        fail(topic.id, `fresh deck repeated template ${problem.templateId} before cycling (${hard ? 'hard' : 'standard'})`);
      }
      if (seenPrompts.includes(problem.prompt)) {
        fail(topic.id, `fresh deck repeated a prompt in one cycle (${hard ? 'hard' : 'standard'})`, problem.prompt);
      }
      if (hard && problem.difficulty !== 3) {
        fail(topic.id, 'fresh hard problem is not difficulty 3');
      }
      seenTemplates.push(problem.templateId);
      seenPrompts.push(problem.prompt);
    }
    if (seenTemplates.length !== templateIds.length) {
      fail(topic.id, 'fresh deck did not cover every template once');
    }
    const next = generateFreshProblem(topic.id as TopicId, hard);
    if (templateIds.length > 1 && next.templateId === seenTemplates[seenTemplates.length - 1]) {
      fail(topic.id, `fresh deck repeated the last template immediately (${hard ? 'hard' : 'standard'})`);
    }
    if (seenPrompts.includes(next.prompt)) {
      fail(topic.id, `fresh deck repeated a recent prompt (${hard ? 'hard' : 'standard'})`, next.prompt);
    }
  }
}

// Exam construction checks. Run only when validating the full set of topics.
if (!runningFiltered) {
  for (const hard of [false, true]) {
    for (let run = 0; run < 60; run += 1) {
      const progress = emptyProgress();
      const exam = createExam(progress, hard);
      if (exam.hard !== hard) failures.push(`Exam run ${run} (${hard ? 'hard' : 'standard'}): missing hard flag`);
      if (exam.questions.length !== 12) failures.push(`Exam run ${run}: expected 12 questions, got ${exam.questions.length}`);
      if (hard && exam.questions.some((q) => q.problem.difficulty !== 3)) {
        failures.push(`Exam run ${run} (hard): question is not difficulty 3`);
      }
      const topics = new Set(exam.questions.map((q) => q.problem.topicId));
      for (const unit of ['unit1', 'linear', 'quadratics', 'unit2', 'unit3']) {
        if (!exam.questions.some((q) => TOPICS.find((t) => t.id === q.problem.topicId)?.unit === unit)) {
          failures.push(`Exam run ${run}: missing unit ${unit}`);
        }
      }
      const counts: Record<string, number> = {};
      for (const q of exam.questions) {
        counts[q.problem.topicId] = (counts[q.problem.topicId] ?? 0) + 1;
        if (counts[q.problem.topicId] > 2) failures.push(`Exam run ${run}: topic ${q.problem.topicId} used more than twice`);
      }
      const result = gradeExam(exam, { finishedAt: Date.now() + 60_000 });
      if (result.review.length !== 12 || result.total !== 12) failures.push(`Exam run ${run}: bad result shape`);
      if (result.hard !== hard) failures.push(`Exam run ${run}: result lost hard flag`);
      if (result.seconds !== 60) failures.push(`Exam run ${run}: bad seconds ${result.seconds}`);
      const next = applyExamResult(progress, result);
      if (next.examCount !== 1 || !next.lastExam) failures.push(`Exam run ${run}: progress not recorded`);
      if (Object.values(next.stats).reduce((sum, stat) => sum + stat.total, 0) !== 12) {
        failures.push(`Exam run ${run}: exam attempts not added to stats`);
      }
    }
  }
}

console.log(
  `Checked ${checks} generated problems across ${topicsToCheck.length} topics and ${TEMPLATE_COUNT} templates in standard and hard modes.`,
);
if (failures.length > 0) {
  console.error(`Found ${failures.length} failure(s):`);
  for (const failure of Array.from(new Set(failures)).slice(0, 80)) console.error(`- ${failure}`);
  process.exit(1);
}
console.log('All generator checks passed.');
