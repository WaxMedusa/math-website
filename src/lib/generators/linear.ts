import {
  flipRel,
  fracLatex,
  isStrictRel,
  lineWithFractionSlopeLatex,
  linearLatex,
  pick,
  reduceFraction,
  relLatex,
  rint,
  rintNot,
  shuffle,
  standardLineLatex,
  subLatex,
  twoVarLatex,
} from '../math';
import {
  choiceField,
  fieldFromLabels,
  makeDraft,
  numberField,
  type Generator,
} from './helpers';

/* -------------------------------------------------------------------------- */
/* Hard-mode helpers                                                          */
/* -------------------------------------------------------------------------- */

/** Reduced, non-integer slopes reused by the hard variants. */
const HARD_SLOPES: ReadonlyArray<readonly [number, number]> = [
  [1, 2],
  [-1, 2],
  [2, 3],
  [-2, 3],
  [1, 3],
  [-1, 3],
  [3, 4],
  [-3, 4],
  [3, 2],
  [-3, 2],
  [4, 3],
  [-4, 3],
  [2, 5],
  [-2, 5],
  [5, 3],
  [-5, 3],
];

/** Write y = (mNum/mDen)x + (bNum/bDen) with simplified fractions. */
const yEqualsLatex = (
  mNum: number,
  mDen: number,
  bNum: number,
  bDen: number,
): string => {
  const [mn, md] = reduceFraction(mNum, mDen);
  const [bn, bd] = reduceFraction(bNum, bDen);
  let slopePart = '';
  if (mn !== 0) {
    if (md === 1) {
      slopePart = mn === 1 ? 'x' : mn === -1 ? '-x' : `${mn}x`;
    } else {
      slopePart = `${mn < 0 ? '-' : ''}\\frac{${Math.abs(mn)}}{${md}}x`;
    }
  }
  if (bn === 0) return slopePart || '0';
  const bLatex =
    bd === 1 ? `${Math.abs(bn)}` : `\\frac{${Math.abs(bn)}}{${bd}}`;
  if (mn === 0) return `${bn < 0 ? '-' : ''}${bLatex}`;
  return `${slopePart}${bn > 0 ? ' + ' : ' - '}${bLatex}`;
};

/** Append "+ c" or " - c" to an expression, omitting a zero constant. */
const signedConst = (value: number): string =>
  value === 0 ? '' : value > 0 ? ` + ${value}` : ` - ${Math.abs(value)}`;

const countLabel = (x: number, y: number): string => `$(${x}, ${y})$`;

/* -------------------------------------------------------------------------- */
/* Forms of a line                                                            */
/* -------------------------------------------------------------------------- */

const lineGenerators: Generator[] = [
  {
    id: 'line-slope-points',
    make: (hard = false) => {
      if (hard) {
        const [p, q] = pick(HARD_SLOPES);
        const r = rint(1, 2);
        const dx = q * r;
        const dy = p * r;
        const x1n = pick([-5, -3, -1, 1, 3, 5]);
        const y1n = pick([-5, -3, -1, 1, 3, 5]);
        const x2n = x1n + 2 * dx;
        const y2n = y1n + 2 * dy;
        const x1L = fracLatex(x1n, 2);
        const y1L = fracLatex(y1n, 2);
        const x2L = fracLatex(x2n, 2);
        const y2L = fracLatex(y2n, 2);
        const slopeLatex = fracLatex(dy, dx);
        return makeDraft(
          `Find the slope of the line that passes through $\\left(${x1L}, ${y1L}\\right)$ and $\\left(${x2L}, ${y2L}\\right)$.`,
          [
            numberField('m', dy / dx, {
              label: 'Slope',
              answerDisplay: slopeLatex,
            }),
          ],
          [
            {
              title: 'Use the slope formula.',
              body: `$$m=\\frac{y_2-y_1}{x_2-x_1}=\\frac{${y2L}-\\left(${y1L}\\right)}{${x2L}-\\left(${x1L}\\right)}$$`,
            },
            {
              title: 'Subtract the numerators over the common denominator of 2.',
              body: `$$m=\\frac{\\frac{${y2n - y1n}}{2}}{\\frac{${x2n - x1n}}{2}}=\\frac{${y2n - y1n}}{${x2n - x1n}}=${slopeLatex}$$`,
            },
          ],
          'Subtract the y-values on top and the x-values on the bottom. Each coordinate has denominator 2, so those denominators cancel when you divide the two differences.',
          3,
        );
      }
      const x1 = rint(-6, 6);
      const y1 = rint(-6, 6);
      const x2 = rint(-6, 6);
      const y2 = rint(-6, 6);
      const dx = x2 - x1 || 2;
      const dy = y2 - y1;
      const safeX2 = x1 + dx;
      const slope = dy / dx;
      return makeDraft(
        `Find the slope of the line that passes through $(${x1}, ${y1})$ and $(${safeX2}, ${y2})$.`,
        [
          numberField('m', slope, {
            label: 'Slope',
            answerDisplay: fracLatex(dy, dx),
          }),
        ],
        [
          {
            title: 'Use the slope formula.',
            body: `$$m=\\frac{y_2-y_1}{x_2-x_1}=\\frac{${subLatex(y2, y1)}}{${subLatex(safeX2, x1)}}$$`,
          },
          {
            title: 'Simplify the fraction.',
            body: `$$m=${fracLatex(dy, dx)}$$`,
          },
        ],
        'Keep the y-values on top. Subtract the points in the same order in the numerator and denominator.',
        1,
      );
    },
  },
  {
    id: 'line-standard',
    make: (hard = false) => {
      if (hard) {
        const A = rintNot(-9, 9);
        const B = rintNot(-8, 8, [A]);
        let C = rint(-24, 24);
        if (C === 0) C = 6;
        const mDisplay = fracLatex(-A, B);
        const bDisplay = fracLatex(C, B);
        const xDisplay = fracLatex(C, A);
        return makeDraft(
          `The equation $${standardLineLatex(A, B, C)}$ is in standard form $Ax+By=C$. Find the slope, the y-intercept, and the x-intercept.`,
          [
            numberField('m', -A / B, { label: 'Slope', answerDisplay: mDisplay }),
            numberField('b', C / B, { label: 'y-intercept', answerDisplay: bDisplay }),
            numberField('xint', C / A, { label: 'x-intercept', answerDisplay: xDisplay }),
          ],
          [
            {
              title: 'Solve the equation for y.',
              body: `$$${B}y=-(${A})x+(${C})\\quad\\Longrightarrow\\quad y=${yEqualsLatex(-A, B, C, B)}$$`,
            },
            {
              title: 'Read the slope and the y-intercept from y = mx + b.',
              body: `$$m=${mDisplay},\\qquad b=${bDisplay}$$`,
            },
            {
              title: 'Find the x-intercept by setting y = 0.',
              body: `$$${A}x=${C}\\quad\\Longrightarrow\\quad x=${xDisplay}$$`,
            },
          ],
          'In standard form Ax + By = C, the slope is −A/B, the y-intercept is C/B, and the x-intercept is C/A. Solve for y or substitute 0 as needed.',
          3,
        );
      }
      const A = rintNot(-5, 5);
      const B = rintNot(-5, 5, [A]);
      const C = rint(-12, 12);
      const mDisplay = fracLatex(-A, B);
      const bDisplay = fracLatex(C, B);
      return makeDraft(
        `The equation $${standardLineLatex(A, B, C)}$ is in standard form $Ax+By=C$. Find the slope and the y-intercept.`,
        [
          numberField('m', -A / B, { label: 'Slope', answerDisplay: mDisplay }),
          numberField('b', C / B, { label: 'y-intercept', answerDisplay: bDisplay }),
        ],
        [
          {
            title: 'Solve the equation for y.',
            body: `$$${B}y=-(${A})x+(${C})\\quad\\Longrightarrow\\quad y=-\\frac{${A}}{${B}}x+\\frac{${C}}{${B}}$$`,
          },
          {
            title: 'Read the slope and y-intercept from y = mx + b.',
            body: `$$m=${mDisplay},\\qquad b=${bDisplay}$$`,
          },
        ],
        'In standard form Ax + By = C, the slope is −A/B and the y-intercept is C/B. Solve for y if you are unsure.',
        2,
      );
    },
  },
  {
    id: 'line-point-slope',
    make: (hard = false) => {
      if (hard) {
        const [p, q] = pick(HARD_SLOPES);
        const x1 = rint(-5, 5);
        const y1 = rint(-5, 5);
        const mDisplay = fracLatex(p, q);
        const [bn, bd] = reduceFraction(y1 * q - p * x1, q);
        const bDisplay = fracLatex(bn, bd);
        const left = y1 === 0 ? 'y' : y1 > 0 ? `y - ${y1}` : `y + ${Math.abs(y1)}`;
        const inside = x1 === 0 ? 'x' : x1 > 0 ? `x - ${x1}` : `x + ${Math.abs(x1)}`;
        const right = `${mDisplay}(${inside})`;
        return makeDraft(
          `The line $${left} = ${right}$ is written in point-slope form. Find its slope and y-intercept.`,
          [
            numberField('m', p / q, { label: 'Slope', answerDisplay: mDisplay }),
            numberField('b', bn / bd, { label: 'y-intercept', answerDisplay: bDisplay }),
          ],
          [
            {
              title: 'Read the slope and the point from y − y₁ = m(x − x₁).',
              body: `$$y-y_1=m(x-x_1)\\quad\\Longrightarrow\\quad m=${mDisplay},\\qquad (x_1,y_1)=(${x1},${y1})$$`,
            },
            {
              title: 'Solve for y and combine the constant terms.',
              body: `$$y=${mDisplay}(x-(${x1}))+(${y1})=${yEqualsLatex(p, q, bn, bd)}$$`,
            },
            {
              title: 'Identify the y-intercept.',
              body: `In $y=mx+b$, the constant term is the y-intercept. $$b=${bDisplay}$$`,
            },
          ],
          'In y − y₁ = m(x − x₁), the coordinates subtract. A plus sign inside the parentheses means x₁ is negative. With a fractional slope, distribute first and then combine the constant terms.',
          3,
        );
      }
      const m = rintNot(-4, 4);
      const x1 = rint(-5, 5);
      const y1 = rint(-5, 5);
      const b = y1 - m * x1;
      const left = y1 === 0 ? 'y' : `y ${y1 > 0 ? '-' : '+'} ${Math.abs(y1)}`;
      const mText = m === 1 ? '' : m === -1 ? '-' : `${m}`;
      const inside = x1 === 0 ? 'x' : x1 > 0 ? `x - ${x1}` : `x + ${Math.abs(x1)}`;
      const right = `${mText}(${inside})`;
      return makeDraft(
        `The line $${left} = ${right}$ is written in point-slope form. Find its slope and y-intercept.`,
        [
          numberField('m', m, { label: 'Slope', answerDisplay: `${m}` }),
          numberField('b', b, { label: 'y-intercept', answerDisplay: `${b}` }),
        ],
        [
          {
            title: 'Read the slope and the point from y − y₁ = m(x − x₁).',
            body: `$$y-y_1=m(x-x_1)\\quad\\Longrightarrow\\quad m=${m},\\qquad (x_1,y_1)=(${x1},${y1})$$`,
          },
          {
            title: 'Solve for y to find the y-intercept.',
            body: `$$y=${m}(x-(${x1}))+(${y1})=${linearLatex(m, b)}$$`,
          },
        ],
        'In y − y₁ = m(x − x₁), the coordinates subtract. A plus sign inside the parentheses means x₁ is negative.',
        2,
      );
    },
  },
  {
    id: 'line-through-points-choice',
    make: (hard = false) => {
      if (hard) {
        const [dy, dx] = pick(HARD_SLOPES);
        const x1 = rint(-6, 6);
        const y1 = rint(-6, 6);
        const x2 = x1 + dx;
        const y2 = y1 + dy;
        const [bn, bd] = reduceFraction(y1 * dx - dy * x1, dx);
        const correct = `$y=${yEqualsLatex(dy, dx, bn, bd)}$`;
        const [bn2, bd2] = reduceFraction(y1 * dx + dy * x1, dx);
        const wrongSlopeSign = `$y=${yEqualsLatex(-dy, dx, bn2, bd2)}$`;
        const wrongIntercept = `$y=${yEqualsLatex(dy, dx, -bn, bd)}$`;
        const wrongInterceptPlus = `$y=${yEqualsLatex(dy, dx, bn + bd, bd)}$`;
        const wrongSlopePlus = `$y=${yEqualsLatex(dy + 1, dx, bn, bd)}$`;
        const wrongSlopeMinus = `$y=${yEqualsLatex(dy - 1, dx, bn, bd)}$`;
        const feedback: Record<string, string> = {
          [wrongSlopeSign]: 'The slope has the wrong sign. Compute (y₂ − y₁)/(x₂ − x₁) again.',
          [wrongIntercept]: 'The y-intercept has the wrong sign. Substitute a point into y = mx + b and solve for b.',
          [wrongInterceptPlus]: 'This line has the right slope but the wrong y-intercept. Substitute a point to check b.',
          [wrongSlopePlus]: 'This line has the wrong slope. Use both points in the slope formula.',
          [wrongSlopeMinus]: 'This line has the wrong slope. Use both points in the slope formula.',
        };
        return makeDraft(
          `Which equation is the line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$ in slope-intercept form?`,
          [
            fieldFromLabels(
              'equation',
              correct,
              [wrongSlopeSign, wrongIntercept, wrongInterceptPlus, wrongSlopePlus, wrongSlopeMinus],
              feedback,
            ),
          ],
          [
            {
              title: 'Find the slope.',
              body: `$$m=\\frac{${subLatex(y2, y1)}}{${subLatex(x2, x1)}}=${fracLatex(dy, dx)}$$`,
            },
            {
              title: 'Use point-slope form, then solve for y.',
              body: `$$y-(${y1})=${fracLatex(dy, dx)}(x-(${x1}))\\quad\\Longrightarrow\\quad y=${yEqualsLatex(dy, dx, bn, bd)}$$`,
            },
          ],
          'Find the slope first. With a fractional slope, substitute one point into y = mx + b and solve for b using fraction arithmetic.',
          3,
        );
      }
      const x1 = rint(-5, 5);
      const y1 = rint(-5, 5);
      const dx = pick([-3, -2, -1, 1, 2, 3]);
      const m = rintNot(-3, 3);
      const x2 = x1 + dx;
      const y2 = y1 + m * dx;
      const b = y1 - m * x1;
      const correct = `$y=${linearLatex(m, b)}$`;
      const wrongSlopeSign = `$y=${linearLatex(-m, y1 + m * x1)}$`;
      const wrongIntercept = `$y=${linearLatex(m, -b)}$`;
      const wrongSlopePlus = `$y=${linearLatex(m + 1, b)}$`;
      const wrongSlopeMinus = `$y=${linearLatex(m - 1, b + 1)}$`;
      const wrongInterceptPlus = `$y=${linearLatex(m, b + 1)}$`;
      const feedback = {
        [wrongSlopeSign]: 'The slope has the wrong sign. Compute (y₂ − y₁)/(x₂ − x₁) again.',
        [wrongIntercept]: 'The y-intercept has the wrong sign. Substitute a point into y = mx + b and solve for b.',
        [wrongSlopePlus]: 'This line has the wrong slope. Use both points in the slope formula.',
        [wrongSlopeMinus]: 'This line has the wrong slope. Use both points in the slope formula.',
        [wrongInterceptPlus]: 'This line has the right slope but the wrong y-intercept. Substitute a point to check b.',
      };
      return makeDraft(
        `Which equation is the line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$ in slope-intercept form?`,
        [
          fieldFromLabels(
            'equation',
            correct,
            [wrongSlopeSign, wrongIntercept, wrongSlopePlus, wrongSlopeMinus, wrongInterceptPlus],
            feedback,
          ),
        ],
        [
          {
            title: 'Find the slope.',
            body: `$$m=\\frac{${subLatex(y2, y1)}}{${subLatex(x2, x1)}}=${fracLatex(y2 - y1, x2 - x1)}$$`,
          },
          {
            title: 'Use point-slope form, then solve for y.',
            body: `$$y-(${y1})=${m}(x-(${x1}))\\quad\\Longrightarrow\\quad y=${linearLatex(m, b)}$$`,
          },
        ],
        'Find the slope first. Then substitute one point into y = mx + b and solve for b.',
        2,
      );
    },
  },
  {
    id: 'line-parallel-perp',
    make: (hard = false) => {
      if (hard) {
        const [p, q] = pick(HARD_SLOPES);
        const k = pick([1, 2]);
        const A = -p * k;
        const B = q * k;
        let C = rint(-15, 15);
        if (C === 0) C = 4;
        const x1 = rint(-5, 5);
        const y1 = rint(-5, 5);
        const relation = pick(['parallel', 'perpendicular'] as const);
        const [rm, rd] = relation === 'parallel' ? reduceFraction(p, q) : reduceFraction(-q, p);
        const [bn, bd] = reduceFraction(y1 * rd - rm * x1, rd);
        const slopeDisplay = fracLatex(rm, rd);
        const bDisplay = fracLatex(bn, bd);
        const baseSlopeDisplay = fracLatex(p, q);
        const given = standardLineLatex(A, B, C);
        const relationStep =
          relation === 'parallel'
            ? `Parallel lines have the same slope as the given line: $$m=${baseSlopeDisplay}$$`
            : `The slope of the given line is $${baseSlopeDisplay}$. Perpendicular slopes are negative reciprocals, so flip the slope and change its sign: $$m=${slopeDisplay}$$`;
        return makeDraft(
          `A line is ${relation} to $${given}$ and passes through $(${x1}, ${y1})$. Find its slope and y-intercept.`,
          [
            numberField('m', rm / rd, { label: 'Slope', answerDisplay: slopeDisplay }),
            numberField('b', bn / bd, { label: 'y-intercept', answerDisplay: bDisplay }),
          ],
          [
            {
              title: 'Solve the given equation for y to read its slope.',
              body: `$$${given}\\quad\\Longrightarrow\\quad y=${yEqualsLatex(-A, B, C, B)}$$The slope of the given line is $${baseSlopeDisplay}$.`,
            },
            {
              title: relation === 'parallel' ? 'Keep the same slope.' : 'Use the negative reciprocal slope.',
              body: relationStep,
            },
            {
              title: 'Substitute the point to find the y-intercept.',
              body: `$$b=y_1-mx_1=(${y1})-\\left(${slopeDisplay}\\right)(${x1})=${bDisplay}$$`,
            },
          ],
          'First rewrite the given line in slope-intercept form to read its slope. Perpendicular slopes multiply to −1: flip the fraction and change the sign. With a fractional slope, expect a fractional y-intercept.',
          3,
        );
      }
      const base = pick([
        { p: 2, q: 1 },
        { p: 3, q: 1 },
        { p: -2, q: 1 },
        { p: 1, q: 2 },
        { p: 2, q: 3 },
        { p: -1, q: 2 },
        { p: 3, q: 2 },
      ]);
      const b0 = rint(-5, 5);
      const x1 = rint(-4, 4);
      const y1 = rint(-4, 4);
      const relation = pick(['parallel', 'perpendicular'] as const);
      const [nm, nd] =
        relation === 'parallel' ? [base.p, base.q] : [-base.q, base.p];
      const [rm, rd] = reduceFraction(nm, nd);
      const bNum = y1 * rd - rm * x1;
      const slopeDisplay = fracLatex(rm, rd);
      const bDisplay = fracLatex(bNum, rd);
      const stepOne =
        relation === 'parallel'
          ? `Parallel lines have the same slope. $$m_{\\parallel}=${fracLatex(base.p, base.q)}$$`
          : `Perpendicular slopes are negative reciprocals. $$m_{\\perp}=-\\frac{${base.q}}{${base.p}}=${slopeDisplay}$$`;
      return makeDraft(
        `Find the slope and y-intercept of the line ${relation} to $y=${lineWithFractionSlopeLatex(base.p, base.q, b0)}$ that passes through $(${x1}, ${y1})$.`,
        [
          numberField('m', rm / rd, { label: 'Slope', answerDisplay: slopeDisplay }),
          numberField('b', bNum / rd, { label: 'y-intercept', answerDisplay: bDisplay }),
        ],
        [
          {
            title: relation === 'parallel' ? 'Keep the same slope.' : 'Use the negative reciprocal slope.',
            body: stepOne,
          },
          {
            title: 'Substitute the point to find the y-intercept.',
            body: `$$b=y_1-mx_1=(${y1})-\\left(${slopeDisplay}\\right)(${x1})=${bDisplay}$$`,
          },
        ],
        'Perpendicular slopes multiply to −1. Flip the fraction and change the sign.',
        2,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Linear inequalities                                                        */
/* -------------------------------------------------------------------------- */

type Rel = '<' | '<=' | '>' | '>=';
const RELS: Rel[] = ['<', '<=', '>', '>='];

const ineqLabel = (op: string, k: number): string => `$x ${relLatex(op)} ${k}$`;

const coefX = (c: number, variable = 'x'): string => {
  if (c === 1) return variable;
  if (c === -1) return `-${variable}`;
  return `${c}${variable}`;
};

const linearInequalityGenerators: Generator[] = [
  {
    id: 'linineq-one',
    make: (hard = false) => {
      if (hard) {
        const q = pick([2, 3]);
        const r = pick([-2, -1, 1, 2]);
        const A = q * r;
        const pairOptions: Array<[number, number]> = [];
        for (let bb = -5; bb <= 5; bb += 1) {
          for (let aa = -8; aa <= 8; aa += 1) {
            if (bb !== 0 && aa !== 0 && aa - bb === A) pairOptions.push([aa, bb]);
          }
        }
        const [a, b] = pick(pairOptions);
        const pPool =
          q === 2 ? [-5, -3, -1, 1, 3, 5] : [-5, -4, -2, -1, 1, 2, 4, 5];
        const p = pick(pPool);
        const D = r * p;
        const h = rintNot(-3, 3);
        const c = rint(-5, 5);
        const d = D + a * h + c;
        const op = pick(RELS);
        const solOp = A < 0 ? flipRel(op) : op;
        const leftConst = a * h + c;
        const binomial = h === 0 ? 'x' : h > 0 ? `x + ${h}` : `x - ${Math.abs(h)}`;
        const coefNum = a === 1 ? '' : a === -1 ? '-' : `${a}`;
        const lhs = `${coefNum}(${binomial})${signedConst(c)}`;
        const rhs = `${coefX(b)}${signedConst(d)}`;
        const dirDefs: Array<{ value: string; symbol: string; label: string }> = [
          { value: 'lt', symbol: '<', label: '$<$' },
          { value: 'le', symbol: '<=', label: '$\\le$' },
          { value: 'gt', symbol: '>', label: '$>$' },
          { value: 'ge', symbol: '>=', label: '$\\ge$' },
        ];
        const answerDir = dirDefs.find((entry) => entry.symbol === solOp)?.value ?? 'lt';
        const flipHint =
          A < 0
            ? 'Dividing both sides by a negative number reverses the inequality sign.'
            : 'Dividing both sides by a positive number keeps the inequality sign. Check the sign of the x coefficient after you collect the x terms.';
        const directionChoices = dirDefs.map((entry) => ({
          value: entry.value,
          label: entry.label,
          ...(entry.value !== answerDir ? { feedback: flipHint } : {}),
        }));
        return makeDraft(
          `Solve the inequality $${lhs} ${relLatex(op)} ${rhs}$. Choose the direction and enter the boundary value.`,
          [
            numberField('boundary', p / q, {
              label: 'Boundary value',
              answerDisplay: fracLatex(p, q),
            }),
            choiceField('direction', answerDir, directionChoices, { label: 'Direction' }),
          ],
          [
            {
              title: 'Distribute on the left.',
              body: `$$${coefNum}(${binomial})${signedConst(c)}=${coefX(a)}${signedConst(leftConst)}$$`,
            },
            {
              title: 'Collect the x-terms on the left and the constants on the right.',
              body: `$$${coefX(a)}-\\left(${coefX(b)}\\right)${relLatex(op)}${d}-\\left(${leftConst}\\right)$$$$${coefX(A)}${relLatex(op)}${D}$$`,
            },
            {
              title: 'Divide by the coefficient of x.',
              body: `${A < 0 ? `Divide both sides by ${A}. Because ${A} is negative, reverse the inequality sign.` : `Divide both sides by ${A}. Because ${A} is positive, keep the inequality sign.`} $$x ${relLatex(solOp)} ${fracLatex(p, q)}$$`,
            },
          ],
          'Distribute before collecting like terms. If the final x coefficient is negative, reverse the inequality sign when you divide.',
          3,
        );
      }
      const a = rintNot(-6, 6);
      let c = rintNot(-6, 6);
      while (c === a) c = rintNot(-6, 6);
      const A = a - c;
      const k = rint(-6, 6);
      const d = A * k;
      const op = pick(RELS);
      const solOp = A < 0 ? flipRel(op) : op;
      const right = d === 0 ? coefX(c) : `${coefX(c)} ${d > 0 ? '+' : '-'} ${Math.abs(d)}`;
      const correct = ineqLabel(solOp, k);
      const flipped = ineqLabel(flipRel(solOp), k);
      const negK = ineqLabel(solOp, -k);
      const flippedNeg = ineqLabel(flipRel(solOp), -k);
      const extraOne = ineqLabel(solOp, k + 1);
      const extraTwo = ineqLabel(flipRel(solOp), k - 1);
      const extraThree = ineqLabel(solOp, k - 1);
      const feedback: Record<string, string> = {
        [flipped]: 'Dividing by a negative number flips the inequality sign. Check the sign of the x coefficient after you collect the x terms.',
        [negK]: 'The boundary value has the wrong sign. Solve A x op d carefully, then divide by A.',
        [flippedNeg]: 'Both the direction and the boundary value are off. Move the x-terms to one side, then divide carefully.',
      };
      const subtractPart = c < 0 ? `${a} - (${c})` : `${a} - ${c}`;
      const divideBody =
        A < 0
          ? `Divide both sides by ${A}. Because ${A} is negative, reverse the inequality sign.`
          : `Divide both sides by ${A}. Because ${A} is positive, keep the inequality sign.`;
      return makeDraft(
        `Solve the inequality $${coefX(a)} ${relLatex(op)} ${right}$. Choose the correct solution.`,
        [
          {
            ...fieldFromLabels(
              'solution',
              correct,
              [flipped, negK, flippedNeg, extraOne, extraTwo, extraThree],
              feedback,
            ),
            label: 'Solution',
          },
        ],
        [
          {
            title: 'Collect the x-terms on the left.',
            body: `$$(${subtractPart})x ${relLatex(op)} ${d}\\quad\\Longrightarrow\\quad ${A}x ${relLatex(op)} ${d}$$`,
          },
          {
            title: 'Divide by the coefficient of x.',
            body: `${divideBody} $$x ${relLatex(solOp)} ${k}$$`,
          },
        ],
        'Add or subtract the same amount on both sides. Multiply or divide by a negative number only when you flip the inequality sign.',
        2,
      );
    },
  },
  {
    id: 'linineq-compound',
    make: (hard = false) => {
      if (hard) {
        const k1 = rint(-5, 2);
        const k2 = rint(k1 + 2, 6);
        const a = pick([-4, -3, -2, -1]);
        const c = rintNot(-5, 5);
        const op1 = pick(['<', '<='] as const);
        const op2 = pick(['<', '<='] as const);
        const lower = a * k2 + c;
        const upper = a * k1 + c;
        const opL = op2;
        const opR = op1;
        const middle = `${coefX(a)}${signedConst(c)}`;
        const leftIncluded = op1 === '<=';
        const rightIncluded = op2 === '<=';
        const inclusionKey = leftIncluded
          ? rightIncluded
            ? 'both'
            : 'left'
          : rightIncluded
            ? 'right'
            : 'neither';
        const inclusionLabels: Record<string, string> = {
          neither: 'Both endpoints excluded',
          left: 'Left endpoint included, right endpoint excluded',
          right: 'Left endpoint excluded, right endpoint included',
          both: 'Both endpoints included',
        };
        const inclusionFeedback =
          'Strict inequalities (< or >) exclude the endpoint. Non-strict inequalities (≤ or ≥) include it. Dividing by a negative number flips both signs and swaps the bounds, but it does not change which endpoints are included.';
        const inclusionChoices = (['neither', 'left', 'right', 'both'] as const).map((key) => ({
          value: key,
          label: inclusionLabels[key],
          ...(key !== inclusionKey ? { feedback: inclusionFeedback } : {}),
        }));
        return makeDraft(
          `Solve the compound inequality $${lower} ${relLatex(opL)} ${middle} ${relLatex(opR)} ${upper}$. Enter the lower and upper endpoints, then choose which endpoints are included.`,
          [
            numberField('lower', k1, { label: 'Lower endpoint' }),
            numberField('upper', k2, { label: 'Upper endpoint' }),
            choiceField('inclusion', inclusionKey, inclusionChoices, { label: 'Endpoint inclusion' }),
          ],
          [
            {
              title: c > 0 ? `Subtract ${c} from all three parts.` : `Add ${Math.abs(c)} to all three parts.`,
              body: `$$${lower - c} ${relLatex(opL)} ${coefX(a)} ${relLatex(opR)} ${upper - c}$$`,
            },
            {
              title: `Divide every part by ${a}. Because ${a} is negative, reverse both inequality signs.`,
              body: `$$${fracLatex(lower - c, a)} ${relLatex(flipRel(opL))} x ${relLatex(flipRel(opR))} ${fracLatex(upper - c, a)}$$Then write the bounds from least to greatest: $$${k1} ${relLatex(op1)} x ${relLatex(op2)} ${k2}$$`,
            },
            {
              title: 'Read the endpoints and their inclusion.',
              body: `The lower endpoint is $${k1}$ and the upper endpoint is $${k2}$. The lower endpoint is ${leftIncluded ? 'included' : 'excluded'}, and the upper endpoint is ${rightIncluded ? 'included' : 'excluded'}.`,
            },
          ],
          'When you divide by a negative number, both inequality signs reverse and the bounds swap order. Strict endpoints stay excluded and non-strict endpoints stay included.',
          3,
        );
      }
      const k1 = rint(-5, 2);
      const k2 = rint(k1 + 2, 6);
      const b = rint(2, 4);
      const c = rintNot(-5, 5);
      const lower = b * k1 + c;
      const upper = b * k2 + c;
      const op1 = pick(['<', '<='] as const);
      const op2 = pick(['<', '<='] as const);
      const makeTriple = (leftOp: string, rightOp: string): string =>
        `$${k1} ${relLatex(leftOp)} x ${relLatex(rightOp)} ${k2}$`;
      const correct = makeTriple(op1, op2);
      const bothFlipped = makeTriple(flipRel(op1), flipRel(op2));
      const lowerFlipped = makeTriple(flipRel(op1), op2);
      const upperFlipped = makeTriple(op1, flipRel(op2));
      const reversed = `$${k2} ${relLatex(op1)} x ${relLatex(op2)} ${k1}$`;
      const flipFeedback =
        'The x coefficient is positive, so dividing by it does not flip either inequality sign.';
      const candidateLabels = [bothFlipped, lowerFlipped, upperFlipped, reversed];
      const feedback: Record<string, string> = {};
      for (const label of [bothFlipped, lowerFlipped, upperFlipped, reversed]) {
        feedback[label] = flipFeedback;
      }
      const cPart = `${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
      return makeDraft(
        `Solve the compound inequality $${lower} ${relLatex(op1)} ${b}x ${cPart} ${relLatex(op2)} ${upper}$. Choose the correct solution.`,
        [
          {
            ...fieldFromLabels('solution', correct, candidateLabels, feedback),
            label: 'Solution',
          },
        ],
        [
          {
            title: 'Subtract the constant from all three parts.',
            body: `$$${lower - c} ${relLatex(op1)} ${b}x ${relLatex(op2)} ${upper - c}$$`,
          },
          {
            title: `Divide all three parts by ${b}.`,
            body: `Because ${b} is positive, both inequality signs stay the same. $$${k1} ${relLatex(op1)} x ${relLatex(op2)} ${k2}$$`,
          },
        ],
        'Do each operation to all three parts. If you multiply or divide by a negative number, flip both inequality signs.',
        2,
      );
    },
  },
  {
    id: 'linineq-two-var-rules',
    make: (hard = false) => {
      if (hard) {
        const rel = pick(RELS);
        const B = pick([-4, -3, -2, 2, 3, 4]);
        const A = rintNot(-7, 7);
        const C = rint(-12, 12);
        const boundary = isStrictRel(rel) ? 'dashed' : 'solid';
        const solvedRel = B > 0 ? rel : flipRel(rel);
        const region = solvedRel === '>' || solvedRel === '>=' ? 'above' : 'below';
        const lineLatex = yEqualsLatex(-A, B, C, B);
        const yDisplay = fracLatex(C, B);
        const boundaryHint =
          boundary === 'dashed'
            ? 'A strict inequality uses a dashed boundary, not a solid one. The boundary is not part of the solution.'
            : 'A non-strict inequality uses a solid boundary, not a dashed one. Points on the boundary are part of the solution.';
        const regionHint =
          'For y > mx + b or y ≥ mx + b, shade above. For y < mx + b or y ≤ mx + b, shade below. Solve for y first; if B is negative, the inequality sign flips.';
        const boundaryChoices = [
          {
            value: 'dashed',
            label: 'Dashed boundary',
            ...(boundary !== 'dashed' ? { feedback: boundaryHint } : {}),
          },
          {
            value: 'solid',
            label: 'Solid boundary',
            ...(boundary !== 'solid' ? { feedback: boundaryHint } : {}),
          },
        ];
        const regionChoices = [
          {
            value: 'above',
            label: 'Shade above the line',
            ...(region !== 'above' ? { feedback: regionHint } : {}),
          },
          {
            value: 'below',
            label: 'Shade below the line',
            ...(region !== 'below' ? { feedback: regionHint } : {}),
          },
        ];
        return makeDraft(
          `To graph $${twoVarLatex(A, B)} ${relLatex(rel)} ${C}$, first solve for y. Find the boundary line's y-intercept, then choose the boundary type and shading.`,
          [
            numberField('yint', C / B, {
              label: 'y-intercept of the boundary',
              answerDisplay: yDisplay,
            }),
            choiceField('boundary', boundary, boundaryChoices, { label: 'Boundary' }),
            choiceField('region', region, regionChoices, { label: 'Shading' }),
          ],
          [
            {
              title: 'Solve the inequality for y.',
              body: `$$${twoVarLatex(A, B)} ${relLatex(rel)} ${C}\\quad\\Longrightarrow\\quad ${B}y ${relLatex(rel)} -(${A})x+(${C})$$${B < 0 ? `Divide by ${B} and reverse the inequality sign.` : `Divide by ${B} and keep the inequality sign.`} $$y ${relLatex(solvedRel)} ${lineLatex}$$`,
            },
            {
              title: 'Use the solved inequality for the boundary and shading.',
              body: `${isStrictRel(rel) ? 'The inequality is strict, so the boundary is dashed.' : 'The inequality is non-strict, so the boundary is solid.'} The solved symbol is $${relLatex(solvedRel)}$, so shade ${region} the line.`,
            },
            {
              title: 'Read the y-intercept of the boundary line.',
              body: `The boundary line is $y=${lineLatex}$. Its y-intercept is $$b=${yDisplay}$$`,
            },
          ],
          'If you divide by a negative B, reverse the inequality sign before choosing the shading. The boundary type comes from the strictness of the inequality; the y-intercept is C/B.',
          3,
        );
      }
      const rel = pick(RELS);
      const m = rintNot(-3, 3);
      const b = rint(-5, 5);
      const boundary = isStrictRel(rel) ? 'dashed' : 'solid';
      const region = rel === '>' || rel === '>=' ? 'above' : 'below';
      const boundaryField = choiceField(
        'boundary',
        boundary,
        [
          { value: 'dashed', label: 'Dashed boundary' },
          { value: 'solid', label: 'Solid boundary' },
        ],
        { label: 'Boundary' },
      );
      const regionField = choiceField(
        'region',
        region,
        [
          { value: 'above', label: 'Shade above the line' },
          { value: 'below', label: 'Shade below the line' },
        ],
        { label: 'Shading' },
      );
      return makeDraft(
        `To graph $y ${relLatex(rel)} ${linearLatex(m, b)}$, choose the correct boundary type and shading.`,
        [boundaryField, regionField],
        [
          {
            title: 'The boundary line comes from the inequality symbol.',
            body: isStrictRel(rel)
              ? `A strict inequality uses a dashed line. The boundary is not part of the solution.`
              : `A non-strict inequality uses a solid line. Points on the boundary are part of the solution.`,
          },
          {
            title: 'The inequality symbol also tells you which side to shade.',
            body:
              rel === '>' || rel === '>='
                ? `The y-values of solutions are larger, so shade above the line $y=${linearLatex(m, b)}$.`
                : `The y-values of solutions are smaller, so shade below the line $y=${linearLatex(m, b)}$.`,
          },
        ],
        'Use a dashed boundary for < or > and a solid boundary for ≤ or ≥. For y > mx + b, shade above. For y < mx + b, shade below.',
        1,
      );
    },
  },
  {
    id: 'linineq-standard-graph',
    make: (hard = false) => {
      if (hard) {
        const [p, q] = pick(HARD_SLOPES);
        const k = pick([1, 2]);
        const A = p * k;
        const B = -q * k;
        const C = rintNot(-18, 18);
        const rel = pick(RELS);
        const strict = isStrictRel(rel);
        const solvedRel = B > 0 ? rel : flipRel(rel);
        const boundary = strict ? 'dashed' : 'solid';
        const region = solvedRel === '>' || solvedRel === '>=' ? 'above' : 'below';
        const otherBoundary = boundary === 'dashed' ? 'solid' : 'dashed';
        const otherRegion = region === 'above' ? 'below' : 'above';
        const lineLatex = yEqualsLatex(-A, B, C, B);
        const desc = (op: string, bd: string, rg: string): string =>
          `$y ${relLatex(op)} ${lineLatex}$ with a ${bd} boundary, shaded ${rg} the line`;
        const correct = desc(solvedRel, boundary, region);
        const wrongBoundary = desc(solvedRel, otherBoundary, region);
        const wrongRegion = desc(solvedRel, boundary, otherRegion);
        const flipped = desc(flipRel(solvedRel), boundary, otherRegion);
        const feedback: Record<string, string> = {
          [wrongBoundary]: strict
            ? 'A strict inequality uses a dashed boundary, not a solid one.'
            : 'A non-strict inequality uses a solid boundary, not a dashed one.',
          [wrongRegion]:
            'For y > mx + b or y ≥ mx + b, shade above. For y < mx + b or y ≤ mx + b, shade below. Remember to flip the sign when dividing by a negative B.',
          [flipped]: `B=${B} is negative, so dividing by B reverses the inequality sign. Flip the sign first, then choose the shading.`,
        };
        return makeDraft(
          `Which description correctly shows how to graph $${twoVarLatex(A, B)} ${relLatex(rel)} ${C}$?`,
          [
            {
              ...fieldFromLabels(
                'description',
                correct,
                [wrongBoundary, wrongRegion, flipped],
                feedback,
              ),
              label: 'Graph description',
            },
          ],
          [
            {
              title: `Solve for y. Dividing by ${B} reverses the inequality sign.`,
              body: `$$${twoVarLatex(A, B)} ${relLatex(rel)} ${C}\\quad\\Longrightarrow\\quad y ${relLatex(solvedRel)} ${lineLatex}$$`,
            },
            {
              title: 'Use the symbol for the boundary and the shading.',
              body: `${strict ? 'Strict inequality: dashed boundary.' : 'Non-strict inequality: solid boundary.'} The solved symbol is $${relLatex(solvedRel)}$, so shade ${region} the line. The y-intercept of the boundary is $${fracLatex(C, B)}$.`,
            },
          ],
          'Dividing by a negative B flips the inequality sign. A strict inequality gets a dashed boundary, and a non-strict inequality gets a solid boundary. With a fractional slope, read the boundary line carefully.',
          3,
        );
      }
      const B = pick([-3, -2, -1, 1, 2, 3]);
      const mInt = rintNot(-3, 3);
      const bInt = rint(-4, 4);
      const A = -mInt * B;
      const C = bInt * B;
      const rel = pick(RELS);
      const strict = isStrictRel(rel);
      const solvedRel = B > 0 ? rel : flipRel(rel);
      const boundary = strict ? 'dashed' : 'solid';
      const region = solvedRel === '>' || solvedRel === '>=' ? 'above' : 'below';
      const otherBoundary = boundary === 'dashed' ? 'solid' : 'dashed';
      const otherRegion = region === 'above' ? 'below' : 'above';
      const desc = (op: string, bd: string, rg: string): string =>
        `$y ${relLatex(op)} ${linearLatex(mInt, bInt)}$ with a ${bd} boundary, shaded ${rg}`;
      const correct = desc(solvedRel, boundary, region);
      const wrongBoundary = desc(solvedRel, otherBoundary, region);
      const wrongRegion = desc(solvedRel, boundary, otherRegion);
      const flipped = desc(flipRel(solvedRel), boundary, otherRegion);
      const feedback: Record<string, string> = {
        [wrongBoundary]: strict
          ? 'A strict inequality uses a dashed boundary, not a solid one.'
          : 'A non-strict inequality uses a solid boundary, not a dashed one.',
        [wrongRegion]: 'For y > mx + b or y ≥ mx + b, shade above. For y < mx + b or y ≤ mx + b, shade below.',
        [flipped]: B < 0
          ? 'Dividing by a negative B flips the inequality sign. Flip the sign first, then choose the shading.'
          : 'Check the inequality sign after solving for y. The shading must match that sign.',
      };
      const solveStep =
        B < 0
          ? `Solve for y. Dividing by ${B} reverses the inequality sign.`
          : `Solve for y. Dividing by ${B} keeps the inequality sign.`;
      return makeDraft(
        `Which description correctly shows how to graph $${twoVarLatex(A, B)} ${relLatex(rel)} ${C}$?`,
        [
          {
            ...fieldFromLabels(
              'description',
              correct,
              [wrongBoundary, wrongRegion, flipped],
              feedback,
            ),
            label: 'Graph description',
          },
        ],
        [
          {
            title: solveStep,
            body: `$$${twoVarLatex(A, B)} ${relLatex(rel)} ${C}\\quad\\Longrightarrow\\quad y ${relLatex(solvedRel)} ${linearLatex(mInt, bInt)}$$`,
          },
          {
            title: 'Use the symbol for the boundary and the shading.',
            body: `${strict ? 'Strict inequality: dashed boundary.' : 'Non-strict inequality: solid boundary.'} The solved symbol is $${relLatex(solvedRel)}$, so shade ${region} the line.`,
          },
        ],
        'Dividing by a negative B flips the inequality sign. A strict inequality gets a dashed boundary, and a non-strict inequality gets a solid boundary.',
        3,
      );
    },
  },
  {
    id: 'linineq-point',
    make: (hard = false) => {
      if (hard) {
        let A = 0;
        let B = 0;
        let C = 0;
        let rel: Rel = '<';
        let truePoints: Array<[number, number]> = [];
        let falsePoints: Array<[number, number]> = [];
        let guard = 0;
        while ((truePoints.length < 1 || falsePoints.length < 4) && guard < 150) {
          guard += 1;
          A = rintNot(-7, 7);
          B = rintNot(-7, 7);
          C = rint(-12, 12);
          rel = pick(RELS);
          truePoints = [];
          falsePoints = [];
          for (let x = -7; x <= 7; x += 1) {
            for (let y = -7; y <= 7; y += 1) {
              const lhs = A * x + B * y;
              const isTrue =
                rel === '<'
                  ? lhs < C
                  : rel === '<='
                    ? lhs <= C
                    : rel === '>'
                      ? lhs > C
                      : lhs >= C;
              if (isTrue) truePoints.push([x, y]);
              else falsePoints.push([x, y]);
            }
          }
        }
        const [tx, ty] = pick(truePoints);
        const strict = isStrictRel(rel);
        const sortedFalse = shuffle(falsePoints).sort((first, second) => {
          const firstGap = Math.abs(A * first[0] + B * first[1] - C);
          const secondGap = Math.abs(A * second[0] + B * second[1] - C);
          return firstGap - secondGap;
        });
        const chosenFalse = sortedFalse.slice(0, 3);
        const correct = countLabel(tx, ty);
        const feedback: Record<string, string> = {};
        for (const [x, y] of chosenFalse) {
          const lhs = A * x + B * y;
          feedback[countLabel(x, y)] =
            strict && lhs === C
              ? 'This point lies on the boundary line. A strict inequality excludes the boundary, so it is not a solution.'
              : 'Substitute both coordinates into the inequality. A solution must make the inequality true.';
        }
        const lhs = A * tx + B * ty;
        const boundaryAnswer = strict ? 'excluded' : 'included';
        const boundaryChoices = [
          {
            value: 'included',
            label: 'Boundary line is included',
            ...(boundaryAnswer !== 'included'
              ? { feedback: 'A strict inequality (< or >) excludes its boundary line.' }
              : {}),
          },
          {
            value: 'excluded',
            label: 'Boundary line is excluded',
            ...(boundaryAnswer !== 'excluded'
              ? { feedback: 'A non-strict inequality (≤ or ≥) includes its boundary line.' }
              : {}),
          },
        ];
        return makeDraft(
          `Which ordered pair is a solution of $${twoVarLatex(A, B)} ${relLatex(rel)} ${C}$? Also decide whether the boundary line belongs to the solution set.`,
          [
            {
              ...fieldFromLabels(
                'point',
                correct,
                chosenFalse.map(([x, y]) => countLabel(x, y)),
                feedback,
              ),
              label: 'Solution point',
            },
            choiceField('boundary', boundaryAnswer, boundaryChoices, { label: 'Boundary line' }),
          ],
          [
            {
              title: 'Decide whether the boundary is included.',
              body: strict
                ? `The inequality symbol is strict, so the boundary line is not part of the solution. Points on the line $${twoVarLatex(A, B)}=${C}$ must be rejected.`
                : `The inequality is non-strict, so the boundary line is included. Points on the line $${twoVarLatex(A, B)}=${C}$ are solutions.`,
            },
            {
              title: 'Substitute the coordinates of the correct point.',
              body: `$$${A}(${tx})+(${B})(${ty})=${lhs}$$`,
            },
            {
              title: 'Compare with the right side.',
              body: `$$${lhs} ${relLatex(rel)} ${C}\\quad\\text{is true.}$$`,
            },
          ],
          'Substitute both coordinates. A strict inequality excludes points on the boundary, even when the boundary point makes both sides equal.',
          3,
        );
      }
      let A = 0;
      let B = 0;
      let C = 0;
      let rel: Rel = '<';
      let truePoints: Array<[number, number]> = [];
      let falsePoints: Array<[number, number]> = [];
      let guard = 0;
      while ((truePoints.length < 1 || falsePoints.length < 3) && guard < 80) {
        guard += 1;
        A = rintNot(-4, 4);
        B = rintNot(-4, 4);
        C = rint(-6, 6);
        rel = pick(RELS);
        truePoints = [];
        falsePoints = [];
        for (let x = -5; x <= 5; x += 1) {
          for (let y = -5; y <= 5; y += 1) {
            const lhs = A * x + B * y;
            const isTrue =
              rel === '<'
                ? lhs < C
                : rel === '<='
                  ? lhs <= C
                  : rel === '>'
                    ? lhs > C
                    : lhs >= C;
            if (isTrue) truePoints.push([x, y]);
            else falsePoints.push([x, y]);
          }
        }
      }
      const [tx, ty] = pick(truePoints);
      const chosenFalse = shuffle(falsePoints).slice(0, 3);
      const pointLabel = ([x, y]: [number, number]): string => `$(${x}, ${y})$`;
      const correct = pointLabel([tx, ty]);
      const feedback: Record<string, string> = {};
      for (const p of chosenFalse) {
        feedback[pointLabel(p)] =
          'Substitute both coordinates into the inequality. A solution must make the inequality true.';
      }
      const lhs = A * tx + B * ty;
      return makeDraft(
        `Which ordered pair is a solution of $${twoVarLatex(A, B)} ${relLatex(rel)} ${C}$?`,
        [
          {
            ...fieldFromLabels(
              'point',
              correct,
              chosenFalse.map(pointLabel),
              feedback,
            ),
            label: 'Solution point',
          },
        ],
        [
          {
            title: 'Substitute the coordinates of the correct point.',
            body: `$$${A}(${tx})+(${B})(${ty})=${lhs}$$`,
          },
          {
            title: 'Compare with the right side.',
            body: `$$${lhs} ${relLatex(rel)} ${C}\\quad\\text{is true.}$$`,
          },
        ],
        'Substitute both coordinates. A point is a solution only when the inequality is true.',
        1,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Systems and word problems                                                  */
/* -------------------------------------------------------------------------- */

const systemGenerators: Generator[] = [
  {
    id: 'system-elimination',
    make: (hard = false) => {
      if (hard) {
        const x0 = rint(-4, 5);
        const y0 = rint(-4, 5);
        let a1 = 0;
        let b1 = 0;
        let a2 = 0;
        let b2 = 0;
        const coefPool = [-4, -3, -2, 2, 3, 4];
        let guard = 0;
        do {
          guard += 1;
          a1 = pick(coefPool);
          b1 = pick(coefPool);
          a2 = pick(coefPool);
          b2 = pick(coefPool);
        } while (
          (a1 * b2 - a2 * b1 === 0 ||
            Math.abs(a1) === Math.abs(a2) ||
            Math.abs(b1) === Math.abs(b2)) &&
          guard < 300
        );
        if (
          a1 * b2 - a2 * b1 === 0 ||
          Math.abs(a1) === Math.abs(a2) ||
          Math.abs(b1) === Math.abs(b2)
        ) {
          a1 = 2;
          b1 = 3;
          a2 = 3;
          b2 = -2;
        }
        const c1 = a1 * x0 + b1 * y0;
        const c2 = a2 * x0 + b2 * y0;
        const D = a1 * b2 - a2 * b1;
        const yRhs = c1 - a1 * x0;
        return makeDraft(
          `Solve the system of equations. $$\\begin{cases}${twoVarLatex(a1, b1)}=${c1}\\\\${twoVarLatex(a2, b2)}=${c2}\\end{cases}$$ Enter the solution $(x, y)$.`,
          [
            numberField('x', x0, { label: 'x' }),
            numberField('y', y0, { label: 'y' }),
          ],
          [
            {
              title: 'Eliminate y by multiplying both equations.',
              body: `Multiply the first equation by ${b2} and the second by ${b1}, then subtract. $$(${a1 * b2})x-(${a2 * b1})x=${c1 * b2}-(${c2 * b1})$$$$${D}x=${D * x0}$$$$x=${x0}$$`,
            },
            {
              title: 'Substitute x back into the first equation.',
              body: `$$${a1}(${x0})+(${b1})y=${c1}$$$$${b1}y=${yRhs}$$$$y=${y0}$$`,
            },
            {
              title: 'State the solution.',
              body: `$$(x,y)=(${x0},${y0})$$`,
            },
          ],
          'When neither variable has matching or opposite coefficients, scale both equations before you add or subtract. Then back-substitute to find the other variable.',
          3,
        );
      }
      const x0 = rint(-4, 5);
      const y0 = rint(-4, 5);
      const a = pick([-3, -2, -1, 1, 2, 3]);
      let b = pick([-3, -2, -1, 1, 2, 3]);
      while (b === a) b = pick([-3, -2, -1, 1, 2, 3]);
      const s = x0 + y0;
      const t = a * x0 + b * y0;
      const A = a - b;
      const R = t - b * s;
      return makeDraft(
        `Solve the system of equations. $$\\begin{cases}x+y=${s}\\\\${twoVarLatex(a, b)}=${t}\\end{cases}$$ Enter the solution $(x, y)$.`,
        [
          numberField('x', x0, { label: 'x' }),
          numberField('y', y0, { label: 'y' }),
        ],
        [
          {
            title: 'Eliminate y.',
            body: `Multiply $x+y=${s}$ by ${b}, then subtract it from the second equation. $$(${a}-(${b}))x=${t}-(${b})(${s})\\quad\\Longrightarrow\\quad ${A}x=${R}$$`,
          },
          {
            title: 'Solve for x, then back-substitute.',
            body: `$$x=${x0}$$Substitute into $x+y=${s}$: $$y=${s}-(${x0})=${y0}$$`,
          },
        ],
        'Elimination works best when the coefficients of one variable match or are opposites. Back-substitute to find the other variable.',
        2,
      );
    },
  },
  {
    id: 'system-tickets',
    make: (hard = false) => {
      if (hard) {
        const adults = rint(4, 15);
        let children = rint(4, 15);
        while (children === adults) children = rint(4, 15);
        const pA = pick([11, 13, 15, 17, 19, 21]);
        const pC = pick([4, 5, 6, 7, 8]);
        const fee = pick([1, 2, 3]);
        const effectiveA = pA + fee;
        const effectiveC = pC + fee;
        const total = adults + children;
        const revenue = effectiveA * adults + effectiveC * children;
        const diff = effectiveA - effectiveC;
        return makeDraft(
          `A school sold ${total} tickets to a play. Adult tickets cost ${pA} dollars and child tickets cost ${pC} dollars before a ${fee}-dollar service fee per ticket. Total collected, including the service fees, was ${revenue} dollars. How many adult tickets and how many child tickets were sold?`,
          [
            numberField('adult', adults, { label: 'Adult tickets' }),
            numberField('child', children, { label: 'Child tickets' }),
          ],
          [
            {
              title: 'Define the variables and include the fee in each ticket price.',
              body: `Let $a$ be adult tickets and $c$ be child tickets. With the fee, each adult ticket brings in $${pA}+${fee}=${effectiveA}$ dollars and each child ticket brings in $${pC}+${fee}=${effectiveC}$ dollars. $$a+c=${total}$$$$${effectiveA}a+${effectiveC}c=${revenue}$$`,
            },
            {
              title: 'Substitute c = total − a into the value equation.',
              body: `$$${effectiveA}a+${effectiveC}(${total}-a)=${revenue}$$$$${diff}a=${revenue - effectiveC * total}$$$$a=${adults}$$`,
            },
            {
              title: 'Back-substitute to find c.',
              body: `$$c=${total}-${adults}=${children}$$`,
            },
          ],
          'Add the service fee to each ticket price before writing the value equation. One equation counts tickets and the other counts dollars including fees.',
          3,
        );
      }
      const adults = rint(2, 9);
      let children = rint(2, 9);
      while (children === adults) children = rint(2, 9);
      const pA = pick([8, 9, 10, 12, 14, 15]);
      const pC = pick([4, 5, 6, 7]);
      const total = adults + children;
      const revenue = pA * adults + pC * children;
      return makeDraft(
        `A school sold ${total} tickets to a play. Adult tickets cost ${pA} dollars and child tickets cost ${pC} dollars. Total ticket sales were ${revenue} dollars. How many adult tickets and how many child tickets were sold?`,
        [
          numberField('adult', adults, { label: 'Adult tickets' }),
          numberField('child', children, { label: 'Child tickets' }),
        ],
        [
          {
            title: 'Define the variables and write two equations.',
            body: `Let $a$ be adult tickets and $c$ be child tickets. $$a+c=${total}$$$$${pA}a+${pC}c=${revenue}$$`,
          },
          {
            title: 'Substitute c = total − a into the value equation.',
            body: `$$${pA}a+${pC}(${total}-a)=${revenue}$$$$${pA - pC}a=${revenue - pC * total}$$$$a=${adults}$$`,
          },
          {
            title: 'Back-substitute to find c.',
            body: `$$c=${total}-${adults}=${children}$$`,
          },
        ],
        'One equation counts tickets and the other counts dollars. Keep the units separate when you translate the words.',
        2,
      );
    },
  },
  {
    id: 'system-solutions-count',
    make: (hard = false) => {
      if (hard) {
        const caseType = pick(['one', 'none', 'infinite'] as const);
        const [p1, q1] = pick(HARD_SLOPES);
        let p2 = 0;
        let q2 = 1;
        if (caseType === 'one') {
          let guard = 0;
          do {
            [p2, q2] = pick(HARD_SLOPES);
            guard += 1;
          } while (p2 * q1 === p1 * q2 && guard < 100);
        } else {
          [p2, q2] = [p1, q1];
        }
        const b1Num = rint(-6, 6);
        let b2Num = b1Num;
        if (caseType === 'none') {
          b2Num = b1Num + pick([-3, -2, -1, 1, 2, 3]);
        } else if (caseType === 'one') {
          b2Num = rint(-6, 6);
        }
        const k1 = pick([1, 2]);
        let k2 = pick([1, 2, 3]);
        if (caseType === 'infinite') {
          while (k2 === k1) k2 = pick([1, 2, 3]);
        }
        const A1 = -p1 * k1;
        const B1 = q1 * k1;
        const C1 = b1Num * k1;
        const A2 = -p2 * k2;
        const B2 = q2 * k2;
        const C2 = b2Num * k2;
        const m1Display = fracLatex(p1, q1);
        const m2Display = fracLatex(p2, q2);
        const b1Display = fracLatex(b1Num, q1);
        const b2Display = fracLatex(b2Num, q2);
        const labels = {
          one: 'Exactly one solution',
          none: 'No solution',
          infinite: 'Infinitely many solutions',
        } as const;
        const countFeedback: Record<string, string> = {
          one: 'Compare the slopes first. If the slopes are equal, the lines are parallel or identical.',
          none: 'Parallel lines have the same slope and different y-intercepts. Check both values after solving for y.',
          infinite: 'Infinitely many solutions means both equations describe the same line. Check both the slope and the intercept.',
        };
        const countChoices = (['one', 'none', 'infinite'] as const).map((value) => ({
          value,
          label: labels[value],
          ...(value !== caseType ? { feedback: countFeedback[value] } : {}),
        }));
        const stepBody =
          caseType === 'one'
            ? `The slopes are different: $${m1Display}\\ne ${m2Display}$. The lines intersect once, so there is exactly one solution.`
            : caseType === 'none'
              ? `The slopes are equal: $m_1=m_2=${m1Display}$. The y-intercepts differ: $${b1Display}\\ne ${b2Display}$. The lines are parallel, so there is no solution.`
              : `Both equations describe the same line: $m=${m1Display}$, $b=${b1Display}$. The second equation is a nonzero multiple of the first, so there are infinitely many solutions.`;
        return makeDraft(
          `How many solutions does the system have? Find the slope of each line first. $$\\begin{cases}${twoVarLatex(A1, B1)}=${C1}\\\\${twoVarLatex(A2, B2)}=${C2}\\end{cases}$$`,
          [
            numberField('m1', p1 / q1, { label: 'Slope of first line', answerDisplay: m1Display }),
            numberField('m2', p2 / q2, { label: 'Slope of second line', answerDisplay: m2Display }),
            choiceField('count', caseType, countChoices, { label: 'Number of solutions' }),
          ],
          [
            {
              title: 'Solve both equations for y.',
              body: `$$${twoVarLatex(A1, B1)}=${C1}\\quad\\Longrightarrow\\quad y=${yEqualsLatex(p1, q1, b1Num, q1)}$$$$${twoVarLatex(A2, B2)}=${C2}\\quad\\Longrightarrow\\quad y=${yEqualsLatex(p2, q2, b2Num, q2)}$$`,
            },
            {
              title: 'Compare the slopes and y-intercepts.',
              body: stepBody,
            },
          ],
          'Solve both equations for y first. Same slope and the same intercept means the same line. Same slope with a different intercept means parallel lines and no solution.',
          3,
        );
      }
      const caseType = pick(['one', 'none', 'infinite'] as const);
      const m = rintNot(-3, 3);
      const b = rint(-4, 4);
      const B = pick([-3, -2, -1, 1, 2, 3]);
      let m2: number;
      let b2: number;
      if (caseType === 'one') {
        m2 = rintNot(-3, 3, [m]);
        b2 = rint(-4, 4);
      } else if (caseType === 'none') {
        m2 = m;
        let delta = pick([-3, -2, -1, 1, 2, 3]);
        b2 = b + delta;
        if (b2 === b) b2 = b + 2;
      } else {
        m2 = m;
        b2 = b;
      }
      const A = -m2 * B;
      const C = b2 * B;
      const labels = {
        one: 'Exactly one solution',
        none: 'No solution',
        infinite: 'Infinitely many solutions',
      } as const;
      const answer = caseType;
      const feedback: Record<string, string> = {
        one:
          caseType === 'one'
            ? ''
            : 'Compare the slopes first. If the slopes are equal, the lines are parallel or identical.',
        none:
          caseType === 'none'
            ? ''
            : 'Parallel lines have the same slope and different y-intercepts. Check both values after solving for y.',
        infinite:
          caseType === 'infinite'
            ? ''
            : 'Infinitely many solutions means both equations describe the same line. Check both the slope and the intercept.',
      };
      const cleanFeedback = Object.fromEntries(
        Object.entries(feedback).filter(([, value]) => value),
      );
      const choices = (['one', 'none', 'infinite'] as const).map((value) => ({
        value,
        label: labels[value],
        ...(cleanFeedback[value] ? { feedback: cleanFeedback[value] } : {}),
      }));
      const stepBody =
        caseType === 'one'
          ? `The slopes are different: $${m}\\ne ${m2}$. The lines intersect once, so there is exactly one solution.`
          : caseType === 'none'
            ? `The slopes are equal: $m=${m2}$. The y-intercepts differ: $${b}\\ne ${b2}$. The lines are parallel, so there is no solution.`
            : `Both the slope and the y-intercept are equal: $m=${m2}$, $b=${b2}$. The equations describe the same line, so there are infinitely many solutions.`;
      return makeDraft(
        `How many solutions does the system have? $$\\begin{cases}y=${linearLatex(m, b)}\\\\${twoVarLatex(A, B)}=${C}\\end{cases}$$`,
        [
          {
            ...choiceField('count', answer, choices, { label: 'Number of solutions' }),
          },
        ],
        [
          {
            title: 'Solve the second equation for y.',
            body: `$$${B}y=-(${A})x+${C}\\quad\\Longrightarrow\\quad y=-\\frac{${A}}{${B}}x+\\frac{${C}}{${B}}=${linearLatex(m2, b2)}$$`,
          },
          {
            title: 'Compare the slopes and y-intercepts.',
            body: stepBody,
          },
        ],
        'Same slope and the same intercept means the same line. Same slope with a different intercept means parallel lines and no solution.',
        2,
      );
    },
  },
];

export const linearGenerators = {
  'line-forms': lineGenerators,
  'linear-inequalities': linearInequalityGenerators,
  'linear-systems': systemGenerators,
};
