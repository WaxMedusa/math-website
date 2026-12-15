export type TopicId =
  | 'vectors'
  | 'vvf'
  | 'projectile'
  | 'line-forms'
  | 'linear-inequalities'
  | 'linear-systems'
  | 'solving-quadratics'
  | 'quadratic-forms'
  | 'complex'
  | 'poly-roots'
  | 'poly-graphs'
  | 'rational-asymptotes'
  | 'rational-graphs'
  | 'rational-expressions'
  | 'rational-equations';

export type UnitId = 'unit1' | 'linear' | 'quadratics' | 'unit2' | 'unit3';

export type RationalGraphSpec = {
  type: 'reciprocal' | 'reciprocal-square';
  a: number;
  h: number;
  k: number;
};

export type ChoiceOption = {
  value: string;
  label: string;
  feedback?: string;
  graph?: RationalGraphSpec;
  ariaLabel?: string;
};

export type Field = {
  id: string;
  label?: string;
  kind: 'number' | 'choice';
  answer: number | string;
  tolerance?: number;
  answerDisplay?: string;
  placeholder?: string;
  suffix?: string;
  choices?: ChoiceOption[];
};

export type SolutionStep = {
  title?: string;
  body: string;
};

export type Problem = {
  id: string;
  topicId: TopicId;
  templateId: string;
  prompt: string;
  fields: Field[];
  steps: SolutionStep[];
  pitfall?: string;
  difficulty?: 1 | 2 | 3;
};

export type AnswerMap = Record<string, string>;

export type FieldResult = {
  correct: boolean;
  blank: boolean;
};

export type Grade = {
  correct: boolean;
  fields: Record<string, FieldResult>;
  unanswered: number;
};

export type TopicStat = {
  correct: number;
  total: number;
};

export type Progress = {
  stats: Record<TopicId, TopicStat>;
  examCount: number;
  lastExam?: {
    score: number;
    total: number;
    finishedAt: number;
    seconds: number;
  };
};

export type ExamQuestion = {
  key: string;
  problem: Problem;
};

export type ActiveExam = {
  status: 'active';
  hard: boolean;
  questions: ExamQuestion[];
  answers: Record<string, AnswerMap>;
  flags: Record<string, boolean>;
  index: number;
  startedAt: number;
  endsAt: number;
  durationSec: number;
};

export type ExamReviewItem = {
  question: ExamQuestion;
  answers: AnswerMap;
  grade: Grade;
};

export type ExamResult = {
  status: 'result';
  hard: boolean;
  questions: ExamQuestion[];
  answers: Record<string, AnswerMap>;
  startedAt: number;
  finishedAt: number;
  durationSec: number;
  seconds: number;
  timedOut: boolean;
  score: number;
  total: number;
  review: ExamReviewItem[];
  byTopic: Partial<Record<TopicId, TopicStat>>;
};

export type ExamState = ActiveExam | ExamResult | null;

export type SessionState = {
  progress: Progress;
  exam: ExamState;
  hardMode: boolean;
};

export type ViewId = 'today' | 'practice' | 'exam' | 'formulas';

export type TopicStatus = 'untested' | 'needs' | 'building' | 'solid';
