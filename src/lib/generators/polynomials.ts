import {
  factorPower,
  fracLatex,
  linearFactor,
  pick,
  polyLatex,
  rint,
  shuffle,
} from '../math';
import {
  choiceField,
  fieldFromLabels,
  makeDraft,
  numberField,
  type Generator,
} from './helpers';

const aCoefficient = (a: number): string =>
  a === 1 ? '' : a === -1 ? '-' : `${a}`;

const linearAxMinusQ = (a: number, q: number): string =>
  q > 0 ? `${a}x - ${q}` : `${a}x + ${Math.abs(q)}`;

const reversedFactorPower = (c: number, power: number): string => {
  const base = `(${c} - x)`;
  return power > 1 ? `${base}^{${power}}` : base;
};

/* -------------------------------------------------------------------------- */
/* Polynomial roots                                                           */
/* -------------------------------------------------------------------------- */

const polynomialRootGenerators: Generator[] = [
  {
    id: 'poly-synthetic-remainder',
    make: (hard = false) => {
      if (hard) {
        const c = pick([-3, -2, 2, 3]);
        const a4 = pick([2, 3]);
        const q2 = rint(-2, 2);
        const q1 = rint(-3, 3);
        const q0 = rint(-3, 3);
        const r = Math.random() < 0.35
          ? 0
          : pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
        const a3 = q2 - c * a4;
        const a2 = q1 - c * q2;
        const a1 = q0 - c * q1;
        const a0 = r - c * q0;
        const pLatex = polyLatex(
          [
            { c: a4, e: 4 },
            { c: a3, e: 3 },
            { c: a2, e: 2 },
            { c: a1, e: 1 },
            { c: a0, e: 0 },
          ],
          'x',
        );
        const divisor = linearFactor(c);
        const quotient = polyLatex(
          [
            { c: a4, e: 3 },
            { c: q2, e: 2 },
            { c: q1, e: 1 },
            { c: q0, e: 0 },
          ],
          'x',
        );
        const factorField = choiceField(
          'factor',
          r === 0 ? 'yes' : 'no',
          [
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' },
          ],
          { label: `Is ${divisor} a factor of P(x)?` },
        );
        return makeDraft(
          `Use synthetic division to divide $P(x)=${pLatex}$ by $${divisor}$. What is the remainder? Is the divisor a factor of $P(x)$?`,
          [
            numberField('remainder', r, { label: 'Remainder' }),
            factorField,
          ],
          [
            {
              title: `Write the coefficients and use c = ${c}.`,
              body: `$$\\begin{array}{r|rrrrr}${c} & ${a4} & ${a3} & ${a2} & ${a1} & ${a0}\\\\ & & ${c * a4} & ${c * q2} & ${c * q1} & ${c * q0}\\\\ \\hline & ${a4} & ${q2} & ${q1} & ${q0} & ${r}\\end{array}$$`,
            },
            {
              title: 'Interpret the bottom row.',
              body: `The quotient is $${quotient}$ and the remainder is $${r}$. $$P(x)=${divisor}(${quotient})+(${r})$$`,
            },
            {
              title: 'Use the Factor Theorem.',
              body: r === 0
                ? `The remainder is 0, so $${divisor}$ is a factor of $P(x)$.`
                : `The remainder is not 0, so $${divisor}$ is not a factor of $P(x)$.`,
            },
          ],
          'A degree-4 dividend needs five coefficients. Bring down the leading coefficient, then multiply by c and add in each remaining column.',
          3,
        );
      }
      const c = rint(1, 3) * pick([-1, 1]);
      const a3 = pick([1, 2]);
      const a2 = rint(-4, 4);
      const a1 = rint(-4, 4);
      const b2 = a3;
      const b1 = a2 + c * b2;
      const b0 = a1 + c * b1;
      const makeFactor = Math.random() < 0.4;
      let a0: number;
      if (makeFactor) {
        a0 = -c * b0;
      } else {
        do {
          a0 = rint(-6, 6);
        } while (a0 === -c * b0);
      }
      const r = a0 + c * b0;
      const pLatex = polyLatex(
        [
          { c: a3, e: 3 },
          { c: a2, e: 2 },
          { c: a1, e: 1 },
          { c: a0, e: 0 },
        ],
        'x',
      );
      const divisor = linearFactor(c);
      const quotient = polyLatex(
        [
          { c: a3, e: 2 },
          { c: b1, e: 1 },
          { c: b0, e: 0 },
        ],
        'x',
      );
      const factorField = choiceField(
        'factor',
        r === 0 ? 'yes' : 'no',
        [
          { value: 'yes', label: 'Yes' },
          { value: 'no', label: 'No' },
        ],
        { label: `Is ${divisor} a factor of P(x)?` },
      );
      return makeDraft(
        `Use synthetic division to divide $P(x)=${pLatex}$ by $${divisor}$. What is the remainder? Is the divisor a factor of $P(x)$?`,
        [
          numberField('remainder', r, { label: 'Remainder' }),
          factorField,
        ],
        [
          {
            title: `Write the coefficients and use c = ${c}.`,
            body: `$$\\begin{array}{r|rrrr}${c} & ${a3} & ${a2} & ${a1} & ${a0}\\\\ & & ${c * b2} & ${c * b1} & ${c * b0}\\\\ \\hline & ${a3} & ${b1} & ${b0} & ${r}\\end{array}$$`,
          },
          {
            title: 'Interpret the bottom row.',
            body: `The quotient is $${quotient}$ and the remainder is $${r}$. $$P(x)=${divisor}(${quotient})+(${r})$$`,
          },
          {
            title: 'Use the Factor Theorem.',
            body: r === 0
              ? `The remainder is 0, so $${divisor}$ is a factor of $P(x)$.`
              : `The remainder is not 0, so $${divisor}$ is not a factor of $P(x)$.`,
          },
        ],
        'Use the zero of the divisor. Dividing by x − c uses c, and dividing by x + c uses −c.',
        2,
      );
    },
  },
  {
    id: 'poly-grouping',
    make: (hard = false) => {
      if (hard) {
        const p = pick([2, 3]);
        const q = pick(
          [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((value) => value % p !== 0),
        );
        const d = rint(2, 6);
        const d2 = d * d;
        const linear = linearAxMinusQ(p, q);
        const pLatex = polyLatex(
          [
            { c: p, e: 3 },
            { c: -q, e: 2 },
            { c: -p * d2, e: 1 },
            { c: q * d2, e: 0 },
          ],
          'x',
        );
        const fracVal = q / p;
        const fracDisp = fracLatex(q, p);
        const entries = [
          { value: -d, display: `${-d}` },
          { value: fracVal, display: fracDisp },
          { value: d, display: `${d}` },
        ].sort((x, y) => x.value - y.value);
        const labels = ['Smallest root', 'Middle root', 'Largest root'];
        const rootLatex = (value: number) => (value === fracVal ? fracDisp : `${value}`);
        return makeDraft(
          `Solve by factoring by grouping: $${pLatex}=0$. Enter the roots from least to greatest.`,
          entries.map((entry, index) =>
            numberField(`r${index + 1}`, entry.value, {
              label: labels[index],
              answerDisplay: entry.display,
            }),
          ),
          [
            {
              title: 'Factor the greatest common factor from each pair.',
              body: `$$${p}x^2(${linear})-${d2}(${linear})=0$$`,
            },
            {
              title: 'Factor out the common binomial.',
              body: `$$(${linear})(x^2-${d2})=0$$`,
            },
            {
              title: 'Factor the difference of squares.',
              body: `$$(${linear})${linearFactor(-d)}${linearFactor(d)}=0$$`,
            },
            {
              title: 'Use the zero product property.',
              body: `Set each factor equal to zero. $${linear}=0$ gives $x=${fracDisp}$; the other factors give $x=${-d}$ and $x=${d}$. In order from least to greatest: $$x=${rootLatex(entries[0].value)},\\;${rootLatex(entries[1].value)},\\;${rootLatex(entries[2].value)}$$`,
            },
          ],
          `Set each factor equal to zero. $${linear}=0$ gives $x=${fracDisp}$, not $x=${q}$. Then order all three roots from least to greatest.`,
          3,
        );
      }
      const c = rint(-5, 5);
      let d = rint(2, 6);
      while (c === d || c === -d) d = rint(2, 6);
      const d2 = d * d;
      const pLatex = polyLatex(
        [
          { c: 1, e: 3 },
          { c: -c, e: 2 },
          { c: -d2, e: 1 },
          { c: c * d2, e: 0 },
        ],
        'x',
      );
      const xMinusC = c === 0 ? 'x' : c > 0 ? `x - ${c}` : `x + ${Math.abs(c)}`;
      const roots = [-d, c, d].sort((a, b) => a - b);
      return makeDraft(
        `Solve by factoring by grouping: $${pLatex}=0$. Enter the roots from least to greatest.`,
        [
          numberField('r1', roots[0], { label: 'Smallest root' }),
          numberField('r2', roots[1], { label: 'Middle root' }),
          numberField('r3', roots[2], { label: 'Largest root' }),
        ],
        [
          {
            title: 'Factor the greatest common factor from each pair.',
            body: `$$x^2(${xMinusC})-${d2}(${xMinusC})=0$$`,
          },
          {
            title: 'Factor out the common binomial.',
            body: `$$(${xMinusC})(x^2-${d2})=0$$`,
          },
          {
            title: 'Factor the difference of squares.',
            body: `$$(${xMinusC})(x-${d})(x+${d})=0$$`,
          },
          {
            title: 'Use the zero product property.',
            body: `$$x=-${d},\\quad x=${d},\\quad x=${c}$$In order from least to greatest: $$x=${roots[0]},\\;${roots[1]},\\;${roots[2]}$$`,
          },
        ],
        'Factor the greatest common factor from each pair. Then factor the difference of squares and set each factor equal to zero.',
        2,
      );
    },
  },
  {
    id: 'poly-known-root',
    make: (hard = false) => {
      if (hard) {
        const g = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        let other = rint(-4, 4);
        while (other === g) other = rint(-4, 4);
        const a = pick([2, 3]);
        const q = pick(
          [-4, -3, -2, -1, 1, 2, 3, 4].filter((value) => value % a !== 0),
        );
        const q2 = -a * other - q;
        const q1 = q * other;
        const a2 = q2 - g * a;
        const a1 = q1 - g * q2;
        const a0 = -g * q1;
        const pLatex = polyLatex(
          [
            { c: a, e: 3 },
            { c: a2, e: 2 },
            { c: a1, e: 1 },
            { c: a0, e: 0 },
          ],
          'x',
        );
        const quotient = polyLatex(
          [
            { c: a, e: 2 },
            { c: q2, e: 1 },
            { c: q1, e: 0 },
          ],
          'x',
        );
        const binFactor = `(${linearAxMinusQ(a, q)})`;
        const fracVal = q / a;
        const fracDisp = fracLatex(q, a);
        const entries = [
          { value: other, display: `${other}` },
          { value: fracVal, display: fracDisp },
        ].sort((x, y) => x.value - y.value);
        const rootLatex = (value: number) => (value === fracVal ? fracDisp : `${value}`);
        return makeDraft(
          `Given that $x=${g}$ is a root of $P(x)=${pLatex}$, find the other two roots. Enter the smaller one first.`,
          entries.map((entry, index) =>
            numberField(`r${index + 1}`, entry.value, {
              label: index === 0 ? 'Smaller remaining root' : 'Larger remaining root',
              answerDisplay: entry.display,
            }),
          ),
          [
            {
              title: `Divide by ${linearFactor(g)} using synthetic division.`,
              body: `$$\\begin{array}{r|rrrr}${g} & ${a} & ${a2} & ${a1} & ${a0}\\\\ & & ${g * a} & ${g * q2} & ${g * q1}\\\\ \\hline & ${a} & ${q2} & ${q1} & 0\\end{array}$$`,
            },
            {
              title: 'Factor the quotient.',
              body: `The quotient is $${quotient}$, so $$P(x)=${linearFactor(g)}${binFactor}${linearFactor(other)}$$`,
            },
            {
              title: 'Read the remaining roots.',
              body: `The factor $${binFactor}$ gives $x=${fracDisp}$ and the factor $${linearFactor(other)}$ gives $x=${other}$. In order from least to greatest: $$x=${rootLatex(entries[0].value)},\\quad x=${rootLatex(entries[1].value)}$$`,
            },
          ],
          `After synthetic division, solve the remaining quadratic. The factor $${binFactor}$ gives $x=${fracDisp}$, a fraction, not $x=${q}$.`,
          3,
        );
      }
      const pool = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
      const [given, other1, other2] = [pool[0], pool[1], pool[2]];
      const remaining = [other1, other2].sort((a, b) => a - b);
      const sum = given + other1 + other2;
      const pair = given * other1 + given * other2 + other1 * other2;
      const product = given * other1 * other2;
      const a2 = -sum;
      const a1 = pair;
      const a0 = -product;
      const b1 = a2 + given;
      const b0 = a1 + given * b1;
      const pLatex = polyLatex(
        [
          { c: 1, e: 3 },
          { c: a2, e: 2 },
          { c: a1, e: 1 },
          { c: a0, e: 0 },
        ],
        'x',
      );
      const quotient = polyLatex(
        [
          { c: 1, e: 2 },
          { c: b1, e: 1 },
          { c: b0, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Given that $x=${given}$ is a root of $P(x)=${pLatex}$, find the other two roots. Enter the smaller one first.`,
        [
          numberField('r1', remaining[0], { label: 'Smaller remaining root' }),
          numberField('r2', remaining[1], { label: 'Larger remaining root' }),
        ],
        [
          {
            title: `Divide by ${linearFactor(given)} using synthetic division.`,
            body: `$$\\begin{array}{r|rrrr}${given} & 1 & ${a2} & ${a1} & ${a0}\\\\ & & ${given} & ${given * b1} & ${b0 * given}\\\\ \\hline & 1 & ${b1} & ${b0} & 0\\end{array}$$`,
          },
          {
            title: 'Factor the quotient.',
            body: `The quotient is $${quotient}$, so $$P(x)=${linearFactor(given)}${linearFactor(remaining[0])}${linearFactor(remaining[1])}$$`,
          },
          {
            title: 'Read the remaining roots.',
            body: `$$x=${remaining[0]}\\quad\\text{or}\\quad x=${remaining[1]}$$`,
          },
        ],
        'After synthetic division, solve the remaining quadratic. The given root is one solution, not both.',
        2,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Multiplicity and end behavior                                              */
/* -------------------------------------------------------------------------- */

const polynomialGraphGenerators: Generator[] = [
  {
    id: 'poly-end-behavior',
    make: (hard = false) => {
      if (hard) {
        const combos: Array<[number, number, number]> = [
          [2, 2, 2],
          [1, 2, 3],
          [1, 3, 2],
          [2, 3, 2],
          [2, 2, 3],
          [1, 3, 3],
        ];
        const [pExp, mExp, nExp] = pick(combos);
        const a = pick([-3, -2, -1, 1, 2, 3]);
        const rRoot = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const c = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const degree = pExp + mExp + nExp;
        const signFromReversed = nExp % 2 === 0 ? 1 : -1;
        const lead = a * signFromReversed;
        const xFactor = pExp === 1 ? 'x' : `x^{${pExp}}`;
        const factored = `${aCoefficient(a)}${xFactor}${factorPower(rRoot, mExp)}${reversedFactorPower(c, nExp)}`;
        const even = degree % 2 === 0;
        const positive = lead > 0;
        const upUp = 'As $x\\to\\infty$, $P(x)\\to\\infty$; as $x\\to-\\infty$, $P(x)\\to\\infty$';
        const downDown = 'As $x\\to\\infty$, $P(x)\\to-\\infty$; as $x\\to-\\infty$, $P(x)\\to-\\infty$';
        const downUp = 'As $x\\to\\infty$, $P(x)\\to\\infty$; as $x\\to-\\infty$, $P(x)\\to-\\infty$';
        const upDown = 'As $x\\to\\infty$, $P(x)\\to-\\infty$; as $x\\to-\\infty$, $P(x)\\to\\infty$';
        const correct = even ? (positive ? upUp : downDown) : positive ? downUp : upDown;
        const candidates = [upUp, downDown, downUp, upDown].filter((label) => label !== correct);
        const feedback: Record<string, string> = {};
        for (const label of candidates) {
          feedback[label] =
            'Check the parity of the degree and the sign of the leading coefficient after you multiply the leading term of every factor.';
        }
        const leftInf = even ? (positive ? '+\\infty' : '-\\infty') : positive ? '-\\infty' : '+\\infty';
        const rightInf = positive ? '+\\infty' : '-\\infty';
        const leadTerm =
          lead === 1
            ? `x^{${degree}}`
            : lead === -1
              ? `-x^{${degree}}`
              : `${lead < 0 ? '-' : ''}${Math.abs(lead)}x^{${degree}}`;
        return makeDraft(
          `Find the leading coefficient and describe the end behavior of $P(x)=${factored}$.`,
          [
            numberField('lead', lead, { label: 'Leading coefficient' }),
            {
              ...fieldFromLabels('behavior', correct, candidates, feedback),
              label: 'End behavior',
            },
          ],
          [
            {
              title: 'Identify the leading term of each factor.',
              body: `The factors lead with $x^{${pExp}}$, $x^{${mExp}}$, and $(-1)^{${nExp}}x^{${nExp}}$. Multiply them with the coefficient in front: $$(${a})\\cdot x^{${pExp}}\\cdot x^{${mExp}}\\cdot(-1)^{${nExp}}x^{${nExp}}=${leadTerm}$$ So the leading coefficient is $${lead}$ and the degree is $${degree}$.`,
            },
            {
              title: 'Apply the end behavior rule.',
              body: `${even ? 'Even degree: both ends point the same way.' : 'Odd degree: the two ends point in opposite directions.'} ${positive ? 'A positive leading coefficient sends the right end up.' : 'A negative leading coefficient sends the right end down.'} $$\\text{As }x\\to\\infty,\\;P(x)\\to${rightInf};\\qquad\\text{as }x\\to-\\infty,\\;P(x)\\to${leftInf}$$`,
            },
          ],
          `For a factor written as $(c-x)^{n}$, the leading coefficient is $(-1)^{n}$, not 1. Multiply the leading term of every factor, then add the exponents to get the degree.`,
          3,
        );
      }
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const degree = pick([2, 3, 4, 5]);
      const terms = [
        { c: a, e: degree },
        ...Array.from({ length: degree }, (_, index) => ({
          c: rint(-5, 5),
          e: degree - 1 - index,
        })),
      ];
      const pLatex = polyLatex(terms, 'x');
      const even = degree % 2 === 0;
      const positive = a > 0;
      const upUp = 'As $x\\to\\infty$, $P(x)\\to\\infty$; as $x\\to-\\infty$, $P(x)\\to\\infty$';
      const downDown = 'As $x\\to\\infty$, $P(x)\\to-\\infty$; as $x\\to-\\infty$, $P(x)\\to-\\infty$';
      const downUp = 'As $x\\to\\infty$, $P(x)\\to\\infty$; as $x\\to-\\infty$, $P(x)\\to-\\infty$';
      const upDown = 'As $x\\to\\infty$, $P(x)\\to-\\infty$; as $x\\to-\\infty$, $P(x)\\to\\infty$';
      const correct = even ? (positive ? upUp : downDown) : positive ? downUp : upDown;
      const candidates = [upUp, downDown, downUp, upDown].filter((label) => label !== correct);
      const feedback: Record<string, string> = {};
      for (const label of candidates) {
        feedback[label] =
          'Check two things: the parity of the degree (even or odd) and the sign of the leading coefficient.';
      }
      const leftInf = even ? (positive ? '+\\infty' : '-\\infty') : positive ? '-\\infty' : '+\\infty';
      const rightInf = positive ? '+\\infty' : '-\\infty';
      return makeDraft(
        `Describe the end behavior of $P(x)=${pLatex}$.`,
        [
          {
            ...fieldFromLabels('behavior', correct, candidates, feedback),
            label: 'End behavior',
          },
        ],
        [
          {
            title: 'Identify the leading term.',
            body: `The leading term is $${a}x^{${degree}}$. The degree is ${degree}, which is ${even ? 'even' : 'odd'}, and the leading coefficient is ${a}, which is ${positive ? 'positive' : 'negative'}.`,
          },
          {
            title: 'Apply the end behavior rule.',
            body: `${even ? 'Even degree: both ends point the same way.' : 'Odd degree: the two ends point in opposite directions.'} ${positive ? 'A positive leading coefficient sends the right end up.' : 'A negative leading coefficient sends the right end down.'} $$\\text{As }x\\to\\infty,\\;P(x)\\to${rightInf};\\qquad\\text{as }x\\to-\\infty,\\;P(x)\\to${leftInf}$$`,
          },
        ],
        'Only the leading term controls end behavior. A negative leading coefficient flips both ends.',
        2,
      );
    },
  },
  {
    id: 'poly-multiplicity',
    make: (hard = false) => {
      if (hard) {
        const rT = rint(-6, 6);
        let rO = rint(-6, 6);
        while (rO === rT) rO = rint(-6, 6);
        let r3 = rint(-6, 6);
        while (r3 === rT || r3 === rO) r3 = rint(-6, 6);
        const includeFourth = Math.random() < 0.35;
        let r4 = 0;
        if (includeFourth) {
          r4 = rint(-6, 6);
          while (r4 === rT || r4 === rO || r4 === r3) r4 = rint(-6, 6);
        }
        const mT = pick([1, 2, 3, 4, 5]);
        const mO = pick([2, 3]);
        const m3 = pick([1, 2]);
        const a = pick([-3, -2, -1, 1, 2, 3]);
        let fLatex = `${aCoefficient(a)}${factorPower(rT, mT)}${factorPower(rO, mO)}${factorPower(r3, m3)}`;
        const exponentParts = [mT, mO, m3];
        if (includeFourth) {
          fLatex += factorPower(r4, 1);
          exponentParts.push(1);
        }
        const degree = exponentParts.reduce((sum, value) => sum + value, 0);
        const behaviorKey = mT === 1 ? 'straight' : mT % 2 === 0 ? 'touch' : 'flat';
        const behaviorField = choiceField(
          'behavior',
          behaviorKey,
          [
            { value: 'straight', label: 'Crosses the x-axis straight through' },
            { value: 'flat', label: 'Crosses the x-axis and flattens at the intercept' },
            { value: 'touch', label: 'Touches the x-axis and turns around' },
          ],
          { label: 'Graph behavior at the zero' },
        );
        const behaviorText =
          mT === 1
            ? 'Multiplicity 1 is odd, and the graph crosses the x-axis straight through.'
            : mT % 2 === 0
              ? 'An even multiplicity makes the graph touch the x-axis and turn around.'
              : 'An odd multiplicity greater than 1 makes the graph cross the x-axis and flatten at the intercept.';
        return makeDraft(
          `For $f(x)=${fLatex}$, find the multiplicity of the zero at $x=${rT}$, the degree, and choose the graph behavior at that zero.`,
          [
            numberField('multiplicity', mT, { label: `Multiplicity at x=${rT}` }),
            numberField('degree', degree, { label: 'Degree' }),
            behaviorField,
          ],
          [
            {
              title: 'Read the exponent on the factor.',
              body: `The factor for $x=${rT}$ is $${factorPower(rT, mT)}$, so the exponent is ${mT}. $$\\text{multiplicity}=${mT}$$`,
            },
            {
              title: 'Add the exponents to find the degree.',
              body: `The exponents are $${exponentParts.join('+')}$. $$\\text{degree}=${exponentParts.join('+')}=${degree}$$`,
            },
            {
              title: 'Use the multiplicity to describe the graph.',
              body: behaviorText,
            },
          ],
          'Even multiplicity touches and turns. Odd multiplicity crosses; odd multiplicities above 1 flatten at the intercept. The degree is the sum of the exponents on every factor.',
          3,
        );
      }
      const rT = rint(-5, 5);
      let rO = rint(-5, 5);
      while (rO === rT) rO = rint(-5, 5);
      const mT = pick([1, 2, 3, 4]);
      const mO = pick([1, 2]);
      const useThird = Math.random() < 0.4;
      let third = '';
      if (useThird) {
        let r3 = rint(-5, 5);
        while (r3 === rT || r3 === rO) r3 = rint(-5, 5);
        third = factorPower(r3, 1);
      }
      const a = pick([-2, -1, 1, 2]);
      const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
      const fLatex = `${aStr}${factorPower(rT, mT)}${factorPower(rO, mO)}${third}`;
      const behaviorKey = mT === 1 ? 'straight' : mT % 2 === 0 ? 'touch' : 'flat';
      const behaviorField = choiceField(
        'behavior',
        behaviorKey,
        [
          { value: 'straight', label: 'Crosses the x-axis straight through' },
          { value: 'flat', label: 'Crosses the x-axis and flattens at the intercept' },
          { value: 'touch', label: 'Touches the x-axis and turns around' },
        ],
        { label: 'Graph behavior at the zero' },
      );
      const behaviorText =
        mT === 1
          ? 'Multiplicity 1 is odd, and the graph crosses the x-axis straight through.'
          : mT % 2 === 0
            ? 'An even multiplicity makes the graph touch the x-axis and turn around.'
            : 'An odd multiplicity greater than 1 makes the graph cross the x-axis and flatten at the intercept.';
      return makeDraft(
        `For $f(x)=${fLatex}$, find the multiplicity of the zero at $x=${rT}$ and choose the graph behavior at that zero.`,
        [
          numberField('multiplicity', mT, { label: `Multiplicity at x=${rT}` }),
          behaviorField,
        ],
        [
          {
            title: 'Read the exponent on the factor.',
            body: `The factor for $x=${rT}$ is $${factorPower(rT, mT)}$, so the exponent is ${mT}. $$\\text{multiplicity}=${mT}$$`,
          },
          {
            title: 'Use the multiplicity to describe the graph.',
            body: behaviorText,
          },
        ],
        'Even multiplicity touches and turns. Odd multiplicity crosses. Multiplicity 1 crosses straight through, while odd multiplicities above 1 flatten as they cross.',
        2,
      );
    },
  },
  {
    id: 'poly-degree-leading',
    make: (hard = false) => {
      if (hard) {
        const exponentSets: Array<[number, number, number]> = [
          [1, 2, 2],
          [2, 2, 1],
          [3, 2, 1],
          [2, 2, 2],
          [1, 3, 1],
          [2, 3, 2],
          [1, 3, 2],
          [3, 3, 1],
          [3, 2, 2],
          [2, 3, 3],
          [1, 2, 3],
          [2, 2, 3],
        ];
        const [m1, m2, m3] = pick(exponentSets);
        const rRoot = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const p = pick([2, 3]);
        const q = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
        const c = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const a = pick([-3, -2, -1, 1, 2, 3]);
        const bin = linearAxMinusQ(p, q);
        const binFactor = m2 > 1 ? `(${bin})^{${m2}}` : `(${bin})`;
        const reversed = reversedFactorPower(c, m3);
        const factored = `${aCoefficient(a)}${factorPower(rRoot, m1)}${binFactor}${reversed}`;
        const degree = m1 + m2 + m3;
        const sign = m3 % 2 === 0 ? 1 : -1;
        const lead = a * p ** m2 * sign;
        return makeDraft(
          `For $f(x)=${factored}$, find the degree and the leading coefficient.`,
          [
            numberField('degree', degree, { label: 'Degree' }),
            numberField('lead', lead, { label: 'Leading coefficient' }),
          ],
          [
            {
              title: 'Add the exponents to find the degree.',
              body: `$$\\text{degree}=${m1}+${m2}+${m3}=${degree}$$`,
            },
            {
              title: 'Multiply the leading coefficients of each factor.',
              body: `The factors $${factorPower(rRoot, m1)}$, $${binFactor}$, and $${reversed}$ lead with $x^{${m1}}$, $${p}^{${m2}}x^{${m2}}$, and $(-1)^{${m3}}x^{${m3}}$. Multiply by the coefficient in front: $$a_{\\text{lead}}=(${a})\\cdot ${p ** m2}\\cdot(${sign})=${lead}$$`,
            },
          ],
          `The degree is the sum of the exponents, not the number of factors. The leading coefficient is the product of the leading coefficient of each factor: $(p x - q)^{m}$ contributes $p^{m}$, and $(c - x)^{m}$ contributes $(-1)^{m}$.`,
          3,
        );
      }
      const pool = shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
      const roots = pool.slice(0, 3);
      const mults = [pick([1, 2, 3]), pick([1, 2]), pick([1, 2])];
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
      const factored = roots
        .map((root, index) => factorPower(root, mults[index]))
        .join('');
      const degree = mults.reduce((sum, value) => sum + value, 0);
      return makeDraft(
        `For $f(x)=${aStr}${factored}$, find the degree and the leading coefficient.`,
        [
          numberField('degree', degree, { label: 'Degree' }),
          numberField('lead', a, { label: 'Leading coefficient' }),
        ],
        [
          {
            title: 'Add the exponents to find the degree.',
            body: `$$\\text{degree}=${mults.join('+')}=${degree}$$`,
          },
          {
            title: 'Multiply the leading coefficients of each factor.',
            body: `The variable factors each have leading coefficient 1, so the leading coefficient comes from the number in front: $$a=${a}$$`,
          },
        ],
        'The degree is the sum of the exponents on the variable factors. The leading coefficient includes the number in front of the factored form.',
        1,
      );
    },
  },
];

export const polynomialGenerators = {
  'poly-roots': polynomialRootGenerators,
  'poly-graphs': polynomialGraphGenerators,
};
