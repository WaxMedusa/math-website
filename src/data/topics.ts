import type { TopicId, TopicStatus, UnitId } from '../types';

export type Unit = {
  id: UnitId;
  label: string;
  shortLabel: string;
};

export type Topic = {
  id: TopicId;
  name: string;
  unit: UnitId;
  flagged: boolean;
  summary: string;
};

export const UNITS: Unit[] = [
  { id: 'unit1', label: 'Unit 1: Vectors and motion', shortLabel: 'Vectors and motion' },
  { id: 'linear', label: 'Linear functions', shortLabel: 'Linear functions' },
  { id: 'quadratics', label: 'Quadratics and complex numbers', shortLabel: 'Quadratics' },
  { id: 'unit2', label: 'Unit 2: Polynomials', shortLabel: 'Polynomials' },
  { id: 'unit3', label: 'Unit 3: Rational functions', shortLabel: 'Rational functions' },
];

export const TOPICS: Topic[] = [
  {
    id: 'vectors',
    name: 'Vectors',
    unit: 'unit1',
    flagged: false,
    summary: 'Component form, magnitude, direction, and vector arithmetic.',
  },
  {
    id: 'vvf',
    name: 'Vector-valued functions',
    unit: 'unit1',
    flagged: true,
    summary: 'Evaluate, eliminate the parameter, and track domain for linear, quadratic, and square-root paths.',
  },
  {
    id: 'projectile',
    name: 'Projectile motion',
    unit: 'unit1',
    flagged: true,
    summary: 'Use the height model, find the vertex, and solve for landing time.',
  },
  {
    id: 'line-forms',
    name: 'Forms of a line',
    unit: 'linear',
    flagged: true,
    summary: 'Move between slope-intercept, point-slope, and standard form. Handle parallel and perpendicular lines.',
  },
  {
    id: 'linear-inequalities',
    name: 'Linear inequalities',
    unit: 'linear',
    flagged: true,
    summary: 'Solve one-variable, compound, and two-variable inequalities. Read boundary and shading rules.',
  },
  {
    id: 'linear-systems',
    name: 'Systems and word problems',
    unit: 'linear',
    flagged: false,
    summary: 'Solve with elimination, translate word problems, and classify systems by their slopes.',
  },
  {
    id: 'solving-quadratics',
    name: 'Solving quadratics',
    unit: 'quadratics',
    flagged: false,
    summary: 'Factor, use the square root property, and apply the quadratic formula. Read the discriminant.',
  },
  {
    id: 'quadratic-forms',
    name: 'Quadratic forms and graphs',
    unit: 'quadratics',
    flagged: false,
    summary: 'Read the vertex, zeros, axis, domain, and range from all three forms.',
  },
  {
    id: 'complex',
    name: 'Complex numbers',
    unit: 'quadratics',
    flagged: true,
    summary: 'Powers of i, arithmetic, conjugates, division, and complex roots.',
  },
  {
    id: 'poly-roots',
    name: 'Polynomial roots',
    unit: 'unit2',
    flagged: false,
    summary: 'Factor by grouping, use synthetic division, and apply the Remainder and Factor Theorems.',
  },
  {
    id: 'poly-graphs',
    name: 'Multiplicity and end behavior',
    unit: 'unit2',
    flagged: false,
    summary: 'Connect degree, leading coefficient, and multiplicity to end behavior and x-axis behavior.',
  },
  {
    id: 'rational-asymptotes',
    name: 'Asymptotes, holes, domain and range',
    unit: 'unit3',
    flagged: false,
    summary: 'Find holes, vertical and horizontal asymptotes, slant asymptotes, domain, and range.',
  },
  {
    id: 'rational-graphs',
    name: 'Graphing from 1/x and 1/x²',
    unit: 'unit3',
    flagged: true,
    summary: 'Transform the parent graphs y = 1/x and y = 1/x². Track asymptotes, branch shape, and direction.',
  },
  {
    id: 'rational-expressions',
    name: 'Rational expression operations',
    unit: 'unit3',
    flagged: true,
    summary: 'Simplify, multiply, divide, add, and subtract rational expressions.',
  },
  {
    id: 'rational-equations',
    name: 'Rational equations and inequalities',
    unit: 'unit3',
    flagged: false,
    summary: 'Clear denominators, reject extraneous solutions, and solve inequalities with sign charts.',
  },
];

export const TOPIC_MAP: Record<TopicId, Topic> = Object.fromEntries(
  TOPICS.map((topic) => [topic.id, topic]),
) as Record<TopicId, Topic>;

export const UNIT_TOPICS: Record<UnitId, Topic[]> = {
  unit1: TOPICS.filter((topic) => topic.unit === 'unit1'),
  linear: TOPICS.filter((topic) => topic.unit === 'linear'),
  quadratics: TOPICS.filter((topic) => topic.unit === 'quadratics'),
  unit2: TOPICS.filter((topic) => topic.unit === 'unit2'),
  unit3: TOPICS.filter((topic) => topic.unit === 'unit3'),
};

export const STATUS_LABEL: Record<TopicStatus, string> = {
  untested: 'Not tested',
  needs: 'Needs work',
  building: 'Building',
  solid: 'Solid',
};
