import {
  complexLatex,
  fracLatex,
  gcd,
  linearFactor,
  pick,
  polyLatex,
  rint,
  rintNot,
  shuffle,
} from '../math';
import {
  choiceField,
  fieldFromLabels,
  makeDraft,
  numberField,
  type Generator,
} from './helpers';

const isPerfectSquare = (value: number): boolean =>
  value >= 0 && Number.isInteger(Math.sqrt(value));

/** Build the factor (lead·x − k), whose root is k/lead. */
const binomialFactor = (lead: number, k: number): string => {
  const xPart = lead === 1 ? 'x' : `${lead}x`;
  if (k === 0) return `(${xPart})`;
  return k > 0 ? `(${xPart} - ${k})` : `(${xPart} + ${Math.abs(k)})`;
};

/* -------------------------------------------------------------------------- */
/* Solving quadratics                                                         */
/* -------------------------------------------------------------------------- */

const solvingQuadraticGenerators: Generator[] = [
  {
    id: 'quad-factor',
    make: (hard = false) => {
      if (hard) {
        let p = 2;
        let q = 3;
        let r = 3;
        let s = -2;
        let A = p * q;
        let B = -(p * s + q * r);
        let C = r * s;
        let guard = 0;
        do {
          guard += 1;
          p = pick([2, 3]);
          q = pick([2, 3]);
          r = rintNot(-5, 5);
          s = rintNot(-5, 5);
          A = p * q;
          B = -(p * s + q * r);
          C = r * s;
        } while (
          guard < 80 &&
          (r * q === s * p || gcd(A, gcd(Math.abs(B), Math.abs(C))) !== 1)
        );
        if (r * q === s * p || gcd(A, gcd(Math.abs(B), Math.abs(C))) !== 1) {
          p = 2;
          q = 3;
          r = 3;
          s = -2;
          A = p * q;
          B = -(p * s + q * r);
          C = r * s;
        }
        const equation = polyLatex(
          [
            { c: A, e: 2 },
            { c: B, e: 1 },
            { c: C, e: 0 },
          ],
          'x',
        );
        const factor1 = binomialFactor(p, r);
        const factor2 = binomialFactor(q, s);
        const rootFirst = r / p;
        const rootSecond = s / q;
        const smaller = rootFirst < rootSecond ? { n: r, d: p } : { n: s, d: q };
        const larger = rootFirst < rootSecond ? { n: s, d: q } : { n: r, d: p };
        const smallDisplay = fracLatex(smaller.n, smaller.d);
        const largeDisplay = fracLatex(larger.n, larger.d);
        return makeDraft(
          `Solve by factoring: $${equation}=0$. Enter the smaller root first.`,
          [
            numberField('r1', smaller.n / smaller.d, {
              label: 'Smaller root',
              answerDisplay: smallDisplay,
            }),
            numberField('r2', larger.n / larger.d, {
              label: 'Larger root',
              answerDisplay: largeDisplay,
            }),
          ],
          [
            {
              title: 'Factor the quadratic.',
              body: `Factor over the integers: $$${equation}=${factor1}${factor2}$$`,
            },
            {
              title: 'Use the zero product property.',
              body: `Set each factor equal to zero: $$${factor1}=0 \\quad\\text{or}\\quad ${factor2}=0$$ Solving gives $$x=${fracLatex(r, p)}\\quad\\text{or}\\quad x=${fracLatex(s, q)}$$ In order from smaller to larger: $$x=${smallDisplay},\\quad x=${largeDisplay}$$`,
            },
          ],
          'Each factor has its own linear equation. After you set a factor equal to zero, divide by the coefficient of x. Check both roots in the original quadratic.',
          3,
        );
      }

      const r1 = rint(-6, 5);
      const r2 = rint(r1 + 1, 6);
      const b = -(r1 + r2);
      const c = r1 * r2;
      const equation = polyLatex(
        [
          { c: 1, e: 2 },
          { c: b, e: 1 },
          { c, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Solve by factoring: $${equation}=0$. Enter the smaller root first.`,
        [
          numberField('r1', r1, { label: 'Smaller root' }),
          numberField('r2', r2, { label: 'Larger root' }),
        ],
        [
          {
            title: 'Factor the quadratic.',
            body: `Find two numbers that multiply to $${c}$ and add to $${b}$: $${-r1}$ and $${-r2}$. $$${linearFactor(r1)}${linearFactor(r2)}=0$$`,
          },
          {
            title: 'Use the zero product property.',
            body: `Set each factor equal to zero. $$x=${r1}\\quad\\text{or}\\quad x=${r2}$$`,
          },
        ],
        'The factored form is (x − r₁)(x − r₂), so each root has the opposite sign of the number inside its factor.',
        1,
      );
    },
  },
  {
    id: 'quad-discriminant',
    make: (hard = false) => {
      if (hard) {
        const kind = pick(['complex', 'repeated', 'rational', 'irrational'] as const);
        let a = 2;
        let b = 1;
        let c = -1;
        if (kind === 'complex') {
          a = pick([-4, -3, -2, 2, 3, 4]);
          c = Math.sign(a) * rint(2, 7);
          b = rintNot(-3, 3);
        } else if (kind === 'repeated') {
          a = pick([-4, -3, -2, 2, 3, 4]);
          const k = rintNot(-4, 4);
          b = -2 * a * k;
          c = a * k * k;
        } else if (kind === 'rational') {
          a = pick([-4, -3, -2, 2, 3]);
          let roots = shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 2);
          while (roots[0] + roots[1] === 0) {
            roots = shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 2);
          }
          b = -a * (roots[0] + roots[1]);
          c = a * roots[0] * roots[1];
        } else {
          let guard = 0;
          do {
            guard += 1;
            a = pick([-3, -2, -1, 1, 2, 3]);
            b = rintNot(-10, 10);
            c = rint(-8, 8);
          } while (
            guard < 80 &&
            (b * b - 4 * a * c <= 0 ||
              isPerfectSquare(b * b - 4 * a * c) ||
              b * b - 4 * a * c > 400)
          );
          if (b * b - 4 * a * c <= 0 || isPerfectSquare(b * b - 4 * a * c)) {
            a = 2;
            b = 3;
            c = -3;
          }
        }
        const D = b * b - 4 * a * c;
        const realCount = D > 0 ? 2 : D === 0 ? 1 : 0;
        const equation = polyLatex(
          [
            { c: a, e: 2 },
            { c: b, e: 1 },
            { c, e: 0 },
          ],
          'x',
        );
        const countField = choiceField(
          'count',
          `${realCount}`,
          [
            {
              value: '0',
              label: '0 real solutions',
              feedback: 'Zero real solutions means the discriminant is negative.',
            },
            {
              value: '1',
              label: '1 real solution',
              feedback: 'One real solution means the discriminant is zero.',
            },
            {
              value: '2',
              label: '2 real solutions',
              feedback: 'Two real solutions mean the discriminant is positive.',
            },
          ],
          { label: 'Number of real solutions' },
        );
        const natureField = choiceField(
          'nature',
          kind,
          [
            {
              value: 'complex',
              label: 'Two complex conjugate solutions',
              feedback: 'A negative discriminant gives two complex conjugate solutions.',
            },
            {
              value: 'repeated',
              label: 'One repeated real solution',
              feedback: 'A discriminant of 0 gives one repeated real solution.',
            },
            {
              value: 'rational',
              label: 'Two distinct rational real solutions',
              feedback:
                'A positive discriminant gives two real solutions. A perfect-square discriminant makes both rational.',
            },
            {
              value: 'irrational',
              label: 'Two distinct irrational real solutions',
              feedback:
                'A positive discriminant gives two real solutions. A non-square discriminant leaves √D irrational.',
            },
          ],
          { label: 'Nature of the solutions' },
        );
        const rootText = Math.sqrt(D);
        const classification =
          kind === 'complex'
            ? `Because $D=${D}<0$, the equation has two complex conjugate solutions and 0 real solutions.`
            : kind === 'repeated'
              ? 'Because $D=0$, the equation has one repeated real solution.'
              : kind === 'rational'
                ? `Because $D=${D}$ is a positive perfect square, $\\sqrt{D}=${rootText}$ is an integer, so the two real solutions are rational.`
                : `Because $D=${D}>0$ is not a perfect square, $\\sqrt{D}$ is irrational, so the equation has two distinct irrational real solutions.`;
        return makeDraft(
          `For $${equation}=0$, find the discriminant, the number of real solutions, and the nature of the solutions.`,
          [numberField('D', D, { label: 'Discriminant' }), countField, natureField],
          [
            {
              title: 'Substitute into the discriminant formula.',
              body: `$$D=b^2-4ac=(${b})^2-4(${a})(${c})=${b * b}-(${4 * a * c})=${D}$$`,
            },
            {
              title: 'Use the sign and square status of D.',
              body: classification,
            },
          ],
          'A positive discriminant gives two real solutions. To decide whether they are rational or irrational, check whether D is a perfect square.',
          3,
        );
      }

      const a = rint(1, 4);
      const b = rint(-7, 7);
      const c = rint(-6, 6);
      const D = b * b - 4 * a * c;
      const realCount = D > 0 ? 2 : D === 0 ? 1 : 0;
      const equation = polyLatex(
        [
          { c: a, e: 2 },
          { c: b, e: 1 },
          { c, e: 0 },
        ],
        'x',
      );
      const countField = choiceField(
        'count',
        `${realCount}`,
        [
          { value: '0', label: '0 real solutions' },
          { value: '1', label: '1 real solution' },
          { value: '2', label: '2 real solutions' },
        ],
        { label: 'Number of real solutions' },
      );
      const classification =
        D > 0
          ? 'Because $D>0$, the equation has two distinct real solutions.'
          : D === 0
            ? 'Because $D=0$, the equation has one real solution, a repeated root.'
            : 'Because $D<0$, the equation has no real solutions. It has two complex conjugate solutions.';
      return makeDraft(
        `For $${equation}=0$, find the discriminant and the number of real solutions.`,
        [numberField('D', D, { label: 'Discriminant' }), countField],
        [
          {
            title: 'Substitute into the discriminant formula.',
            body: `$$D=b^2-4ac=(${b})^2-4(${a})(${c})=${b * b}-(${4 * a * c})=${D}$$`,
          },
          {
            title: 'Use the sign of the discriminant.',
            body: classification,
          },
        ],
        'The discriminant is b² − 4ac. It is the number under the square root, not the square root itself.',
        2,
      );
    },
  },
  {
    id: 'quad-sqrt-prop',
    make: (hard = false) => {
      if (hard) {
        const a = pick([-5, -4, -3, -2, -1, 2, 3, 4, 5]);
        const d = rint(2, 7);
        const h = rint(-6, 6);
        const offset = pick([-12, -9, -7, -4, 3, 5, 8, 11]);
        const k = a * d * d;
        const rhs = offset + k;
        const binomial = h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
        const aPrefix = a === 1 ? '' : a === -1 ? '-' : `${a}`;
        const squared = `${aPrefix}(${binomial})^{2}`;
        const offsetPart = offset > 0 ? ` + ${offset}` : ` - ${Math.abs(offset)}`;
        const equation = `${squared}${offsetPart} = ${rhs}`;
        return makeDraft(
          `Solve using the square root property: $${equation}$. Enter the smaller root first.`,
          [
            numberField('r1', h - d, { label: 'Smaller root' }),
            numberField('r2', h + d, { label: 'Larger root' }),
          ],
          [
            {
              title: 'Isolate the squared expression.',
              body: `Move the constant term to the right side: $$${squared}=${k}$$ Divide both sides by ${a}: $$(${binomial})^2=${d * d}$$`,
            },
            {
              title: 'Take the positive and negative square roots.',
              body: `$$${binomial}=\\pm ${d}$$`,
            },
            {
              title: 'Solve both linear equations.',
              body: `$$x=${h}-${d}=${h - d}\\quad\\text{or}\\quad x=${h}+${d}=${h + d}$$`,
            },
          ],
          'Move the constant term first, then divide by the coefficient in front of the square. Dividing by a negative coefficient still leaves a positive square on the right.',
          3,
        );
      }

      const a = rint(1, 5);
      const d = rint(2, 6);
      const h = rint(-5, 5);
      const k = a * d * d;
      const binomial = h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
      const left =
        a === 1 ? `(${binomial})^{2}` : `${a}(${binomial})^{2}`;
      return makeDraft(
        `Solve using the square root property: $${left}=${k}$. Enter the smaller root first.`,
        [
          numberField('r1', h - d, { label: 'Smaller root' }),
          numberField('r2', h + d, { label: 'Larger root' }),
        ],
        [
          {
            title: 'Isolate the squared expression.',
            body: a === 1 ? `The squared expression is already isolated. $$(${binomial})^2=${k}$$` : `Divide both sides by ${a}. $$(${binomial})^2=${d * d}$$`,
          },
          {
            title: 'Take the positive and negative square roots.',
            body: `$$${binomial}=\\pm ${d}$$`,
          },
          {
            title: 'Solve both linear equations.',
            body: `$$x=${h}-${d}=${h - d}\\quad\\text{or}\\quad x=${h}+${d}=${h + d}$$`,
          },
        ],
        'Take both the positive and negative square roots. If you only take the positive root, you lose one solution.',
        2,
      );
    },
  },
  {
    id: 'quad-formula-solve',
    make: (hard = false) => {
      if (hard) {
        let p = 2;
        let q = 3;
        let r = 3;
        let s = -2;
        let A = p * q;
        let B = -(p * s + q * r);
        let C = r * s;
        let guard = 0;
        do {
          guard += 1;
          p = pick([2, 3]);
          q = pick([2, 3]);
          r = rintNot(-6, 6);
          s = rintNot(-6, 6);
          A = p * q;
          B = -(p * s + q * r);
          C = r * s;
        } while (
          guard < 80 &&
          (r * q === s * p || gcd(A, gcd(Math.abs(B), Math.abs(C))) !== 1)
        );
        if (r * q === s * p || gcd(A, gcd(Math.abs(B), Math.abs(C))) !== 1) {
          p = 2;
          q = 3;
          r = 3;
          s = -2;
          A = p * q;
          B = -(p * s + q * r);
          C = r * s;
        }
        const D = B * B - 4 * A * C;
        const sqrtD = Math.abs(p * s - q * r);
        const rootFirst = r / p;
        const rootSecond = s / q;
        const smaller = rootFirst < rootSecond ? { n: r, d: p } : { n: s, d: q };
        const larger = rootFirst < rootSecond ? { n: s, d: q } : { n: r, d: p };
        const smallDisplay = fracLatex(smaller.n, smaller.d);
        const largeDisplay = fracLatex(larger.n, larger.d);
        const equation = polyLatex(
          [
            { c: A, e: 2 },
            { c: B, e: 1 },
            { c: C, e: 0 },
          ],
          'x',
        );
        return makeDraft(
          `Solve using the quadratic formula: $${equation}=0$. Enter the smaller root first.`,
          [
            numberField('r1', smaller.n / smaller.d, {
              label: 'Smaller root',
              answerDisplay: smallDisplay,
            }),
            numberField('r2', larger.n / larger.d, {
              label: 'Larger root',
              answerDisplay: largeDisplay,
            }),
          ],
          [
            {
              title: 'Identify a, b, and c and compute the discriminant.',
              body: `$$a=${A},\\quad b=${B},\\quad c=${C}$$ $$D=b^2-4ac=(${B})^2-4(${A})(${C})=${D}$$`,
            },
            {
              title: 'Substitute into the quadratic formula.',
              body: `$$x=\\frac{-b\\pm\\sqrt{D}}{2a}=\\frac{${-B}\\pm ${sqrtD}}{${2 * A}}$$`,
            },
            {
              title: 'Simplify both roots.',
              body: `$$x=\\frac{${-B}-${sqrtD}}{${2 * A}}=${smallDisplay}\\quad\\text{or}\\quad x=\\frac{${-B}+${sqrtD}}{${2 * A}}=${largeDisplay}$$`,
            },
          ],
          'The denominator is 2a, and here a is not 1. Simplify each fraction completely, and keep both signs from the ±.',
          3,
        );
      }

      const a = pick([2, 3]);
      const r1 = rint(-5, 4);
      const r2 = rint(r1 + 1, 5);
      const b = -a * (r1 + r2);
      const c = a * r1 * r2;
      const diff = r2 - r1;
      const sqrtD = a * diff;
      const equation = polyLatex(
        [
          { c: a, e: 2 },
          { c: b, e: 1 },
          { c, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Solve using the quadratic formula: $${equation}=0$. Enter the smaller root first.`,
        [
          numberField('r1', r1, { label: 'Smaller root' }),
          numberField('r2', r2, { label: 'Larger root' }),
        ],
        [
          {
            title: 'Identify a, b, and c and compute the discriminant.',
            body: `$$a=${a},\\quad b=${b},\\quad c=${c}$$$$D=b^2-4ac=(${b})^2-4(${a})(${c})=${sqrtD * sqrtD}$$`,
          },
          {
            title: 'Substitute into the quadratic formula.',
            body: `$$x=\\frac{-b\\pm\\sqrt{D}}{2a}=\\frac{${-b}\\pm ${sqrtD}}{${2 * a}}$$`,
          },
          {
            title: 'Simplify both roots.',
            body: `$$x=\\frac{${-b}-${sqrtD}}{${2 * a}}=${r1}\\quad\\text{or}\\quad x=\\frac{${-b}+${sqrtD}}{${2 * a}}=${r2}$$`,
          },
        ],
        'The denominator is 2a, not a. Divide the entire numerator by 2a.',
        2,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Quadratic forms and graphs                                                 */
/* -------------------------------------------------------------------------- */

const vertexFormLatex = (a: number, h: number, k: number): string => {
  const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
  const inside = h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
  const base = h === 0 ? 'x^2' : `(${inside})^2`;
  const shift = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
  return `${aStr}${base}${shift}`;
};

const quadraticFormGenerators: Generator[] = [
  {
    id: 'qform-vertex-identify',
    make: (hard = false) => {
      if (hard) {
        const a = pick([-4, -3, -2, -1, 2, 3, 4]);
        const b = pick([2, 3, 4]);
        const r = pick(
          [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter((value) => value % b !== 0),
        );
        const k = rint(-7, 7);
        const xPart = `${b}x`;
        const inside = r > 0 ? `${xPart} - ${r}` : `${xPart} + ${Math.abs(r)}`;
        const aPrefix = a === 1 ? '' : a === -1 ? '-' : `${a}`;
        const shift = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
        const equation = `${aPrefix}(${inside})^2${shift}`;
        const hValue = r / b;
        const hDisplay = fracLatex(r, b);
        const correctRange = a > 0 ? `$[${k}, \\infty)$` : `$(-\\infty, ${k}]$`;
        const flippedRange = a > 0 ? `$(-\\infty, ${k}]$` : `$[${k}, \\infty)$`;
        const allReal = '$(-\\infty, \\infty)$';
        const wrongBound = a > 0 ? `$[${k + 1}, \\infty)$` : `$(-\\infty, ${k - 1}]$`;
        const feedback: Record<string, string> = {
          [flippedRange]:
            'Check whether the graph opens up or down. If a > 0 the vertex is a minimum, so the range starts at k. If a < 0 the vertex is a maximum, so the range ends at k.',
          [allReal]:
            'A quadratic has a highest or lowest point, so its range is not all real numbers. The domain is all real numbers.',
          [wrongBound]: 'The vertex y-value is included in the range. Use a square bracket at k.',
        };
        return makeDraft(
          `For $y=${equation}$, find the vertex and the range.`,
          [
            numberField('h', hValue, { label: 'Vertex x-coordinate', answerDisplay: hDisplay }),
            numberField('k', k, { label: 'Vertex y-coordinate' }),
            {
              ...fieldFromLabels('range', correctRange, [flippedRange, allReal, wrongBound], feedback),
              label: 'Range',
            },
          ],
          [
            {
              title: 'Set the inside of the square equal to zero.',
              body: `$$${inside}=0\\quad\\Longrightarrow\\quad x=${hDisplay}$$`,
            },
            {
              title: 'Read the vertex and use the sign of a to choose the range.',
              body: `The vertex is $\\left(${hDisplay}, ${k}\\right)$. Because $a=${a}$ is ${a > 0 ? 'positive' : 'negative'}, the graph opens ${a > 0 ? 'upward' : 'downward'}. The vertex is the ${a > 0 ? 'minimum' : 'maximum'}, so the range is $${a > 0 ? `[${k}, \\infty)` : `(-\\infty, ${k}]`}$.`,
            },
          ],
          'Set the entire expression inside the square equal to zero to find the vertex x-coordinate. A coefficient on x changes the x-coordinate of the vertex.',
          3,
        );
      }

      const a = pick([-3, -2, -1, 1, 2, 3]);
      const h = rint(-6, 6);
      const k = rint(-6, 6);
      const correctRange = a > 0 ? `$[${k}, \\infty)$` : `$(-\\infty, ${k}]$`;
      const flippedRange = a > 0 ? `$(-\\infty, ${k}]$` : `$[${k}, \\infty)$`;
      const allReal = '$(-\\infty, \\infty)$';
      const wrongBound = a > 0 ? `$[${k + 1}, \\infty)$` : `$(-\\infty, ${k - 1}]$`;
      const feedback: Record<string, string> = {
        [flippedRange]: 'Check whether the graph opens up or down. If a > 0 the vertex is a minimum, so the range starts at k. If a < 0 the vertex is a maximum, so the range ends at k.',
        [allReal]: 'A quadratic has a highest or lowest point, so its range is not all real numbers. The domain is all real numbers.',
        [wrongBound]: 'The vertex y-value is included in the range. Use a square bracket at k.',
      };
      return makeDraft(
        `For $y=${vertexFormLatex(a, h, k)}$, find the vertex and the range.`,
        [
          numberField('h', h, { label: 'Vertex x-coordinate' }),
          numberField('k', k, { label: 'Vertex y-coordinate' }),
          {
            ...fieldFromLabels('range', correctRange, [flippedRange, allReal, wrongBound], feedback),
            label: 'Range',
          },
        ],
        [
          {
            title: 'Read the vertex from vertex form.',
            body: `The equation is $y=a(x-h)^2+k$ with $a=${a}$, $h=${h}$, and $k=${k}$. $$\\text{vertex}=(${h}, ${k})$$`,
          },
          {
            title: 'Use the sign of a to choose the range.',
            body: a > 0 ? `Because $a=${a}>0$, the graph opens upward. The vertex is the minimum, so the range is $$[${k}, \\infty)$$` : `Because $a=${a}<0$, the graph opens downward. The vertex is the maximum, so the range is $$(-\\infty, ${k}]$$`,
          },
        ],
        'The vertex gives the minimum or maximum output, not the domain. The domain of every quadratic is all real numbers.',
        2,
      );
    },
  },
  {
    id: 'qform-standard-vertex',
    make: (hard = false) => {
      if (hard) {
        const a = pick([-9, -4, 4, 9]);
        const denominator = Math.abs(a) === 4 ? 2 : 3;
        const pPool = denominator === 2 ? [-7, -5, -3, -1, 1, 3, 5, 7] : [-5, -4, -2, -1, 1, 2, 4, 5];
        const p = pick(pPool);
        const k = rint(-7, 7);
        const hValue = p / denominator;
        const hDisplay = fracLatex(p, denominator);
        const b = (-2 * a * p) / denominator;
        const c = (a * p * p) / (denominator * denominator) + k;
        const equation = polyLatex(
          [
            { c: a, e: 2 },
            { c: b, e: 1 },
            { c, e: 0 },
          ],
          'x',
        );
        const bPart = `${b > 0 ? '+' : '-'}${Math.abs(b)}\\left(${hDisplay}\\right)`;
        const cPart = c === 0 ? '' : c > 0 ? `+${c}` : `-${Math.abs(c)}`;
        return makeDraft(
          `Find the vertex of $y=${equation}$.`,
          [
            numberField('h', hValue, { label: 'Vertex x-coordinate', answerDisplay: hDisplay }),
            numberField('k', k, { label: 'Vertex y-coordinate' }),
          ],
          [
            {
              title: 'Find the x-coordinate of the vertex.',
              body: `$$h=-\\frac{b}{2a}=-\\frac{${b}}{2(${a})}=${hDisplay}$$`,
            },
            {
              title: 'Substitute the exact x-value to find the y-coordinate.',
              body: `$$k=y\\left(${hDisplay}\\right)=${a}\\left(${hDisplay}\\right)^2${bPart}${cPart}=${k}$$`,
            },
          ],
          'The x-coordinate of the vertex is −b/(2a), and it can be a fraction. Use that exact fraction when you substitute to find k.',
          3,
        );
      }

      const a = pick([-2, -1, 1, 2]);
      const h = rint(-5, 5);
      const k = rint(-5, 5);
      const b = -2 * a * h;
      const c = a * h * h + k;
      const equation = polyLatex(
        [
          { c: a, e: 2 },
          { c: b, e: 1 },
          { c, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Find the vertex of $y=${equation}$.`,
        [
          numberField('h', h, { label: 'Vertex x-coordinate' }),
          numberField('k', k, { label: 'Vertex y-coordinate' }),
        ],
        [
          {
            title: 'Find the x-coordinate of the vertex.',
            body: `$$h=-\\frac{b}{2a}=-\\frac{${b}}{2(${a})}=${h}$$`,
          },
          {
            title: 'Substitute to find the y-coordinate.',
            body: `$$k=y(${h})=${a}(${h})^2+(${b})(${h})+(${c})=${k}$$`,
          },
        ],
        'The x-coordinate of the vertex is −b/(2a). Find it first, then substitute it into the equation to get the y-coordinate.',
        2,
      );
    },
  },
  {
    id: 'qform-factored-features',
    make: (hard = false) => {
      if (hard) {
        const r1 = rint(-7, 2);
        const delta = pick([2, 4, 6]);
        const r2 = r1 + delta;
        const a = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
        const axis = (r1 + r2) / 2;
        const half = delta / 2;
        const vertexY = -a * half * half;
        return makeDraft(
          `For $y=${aStr}${linearFactor(r1)}${linearFactor(r2)}$, find the zeros, the x-coordinate of the vertex, and the y-coordinate of the vertex.`,
          [
            numberField('r1', r1, { label: 'Smaller zero' }),
            numberField('r2', r2, { label: 'Larger zero' }),
            numberField('axis', axis, { label: 'Vertex x-coordinate' }),
            numberField('y', vertexY, { label: 'Vertex y-coordinate' }),
          ],
          [
            {
              title: 'Find the zeros from the factored form.',
              body: `Set each factor equal to zero: $$x=${r1}\\quad\\text{or}\\quad x=${r2}$$`,
            },
            {
              title: 'The vertex lies halfway between the zeros.',
              body: `$$x=\\frac{${r1}+(${r2})}{2}=${axis}$$`,
            },
            {
              title: 'Substitute to find the y-coordinate of the vertex.',
              body: `$$y=${a}(${axis}-(${r1}))(${axis}-(${r2}))=${vertexY}$$`,
            },
          ],
          'The vertex x-coordinate is halfway between the zeros. Substitute that value into the factored form, not just the x-part, to get the vertex y-coordinate.',
          3,
        );
      }

      const r1 = rint(-6, 3);
      const delta = pick([2, 4]);
      const r2 = r1 + delta;
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
      const axis = (r1 + r2) / 2;
      return makeDraft(
        `For $y=${aStr}${linearFactor(r1)}${linearFactor(r2)}$, find the zeros and the x-coordinate of the vertex.`,
        [
          numberField('r1', r1, { label: 'Smaller zero' }),
          numberField('r2', r2, { label: 'Larger zero' }),
          numberField('axis', axis, { label: 'Vertex x-coordinate' }),
        ],
        [
          {
            title: 'Find the zeros from the factored form.',
            body: `Set each factor equal to zero. $$x=${r1}\\quad\\text{or}\\quad x=${r2}$$`,
          },
          {
            title: 'The vertex lies halfway between the zeros.',
            body: `$$x=\\frac{${r1}+(${r2})}{2}=${axis}$$`,
          },
        ],
        'The zeros are the x-values that make each factor zero. The axis of symmetry is halfway between them.',
        2,
      );
    },
  },
  {
    id: 'qform-xintercepts-vertex',
    make: (hard = false) => {
      if (hard) {
        const a = pick([-4, -3, -2, -1, 2, 3, 4]);
        const b = pick([2, 3]);
        const d = rint(1, 4);
        let r = rint(-4, 4);
        if ((r - d) % b === 0 && (r + d) % b === 0) r += 1;
        const d2 = d * d;
        const k = -a * d2;
        const xPart = `${b}x`;
        const inside = r > 0 ? `${xPart} - ${r}` : r < 0 ? `${xPart} + ${Math.abs(r)}` : xPart;
        const aPrefix = a === 1 ? '' : a === -1 ? '-' : `${a}`;
        const shift = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
        const equation = `${aPrefix}(${inside})^2${shift}`;
        const x1Num = r - d;
        const x2Num = r + d;
        const x1Display = fracLatex(x1Num, b);
        const x2Display = fracLatex(x2Num, b);
        return makeDraft(
          `Find the x-intercepts of $y=${equation}$. Enter the smaller intercept first.`,
          [
            numberField('x1', x1Num / b, {
              label: 'Smaller x-intercept',
              answerDisplay: x1Display,
            }),
            numberField('x2', x2Num / b, {
              label: 'Larger x-intercept',
              answerDisplay: x2Display,
            }),
          ],
          [
            {
              title: 'Set y = 0.',
              body: `$$${equation}=0$$`,
            },
            {
              title: 'Isolate the squared expression.',
              body: `Move the constant term to the right side, then divide both sides by ${a}. $$(${inside})^2=${d2}$$`,
            },
            {
              title: 'Take both square roots and solve for x.',
              body: `$$${inside}=\\pm ${d}\\quad\\Longrightarrow\\quad x=\\frac{${r}-${d}}{${b}}=${x1Display}\\quad\\text{or}\\quad x=\\frac{${r}+${d}}{${b}}=${x2Display}$$`,
            },
          ],
          'After taking both square roots, solve the inside linear expression equal to d and equal to −d separately. Divide by the coefficient of x at the end.',
          3,
        );
      }

      const a = pick([-3, -2, -1, 1, 2, 3]);
      const d = rint(1, 4);
      const h = rint(-4, 4);
      const k = -a * d * d;
      const binomial = h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
      return makeDraft(
        `Find the x-intercepts of $y=${vertexFormLatex(a, h, k)}$. Enter the smaller intercept first.`,
        [
          numberField('x1', h - d, { label: 'Smaller x-intercept' }),
          numberField('x2', h + d, { label: 'Larger x-intercept' }),
        ],
        [
          {
            title: 'Set y = 0.',
            body: `$$${vertexFormLatex(a, h, k)}=0$$`,
          },
          {
            title: 'Isolate the squared expression.',
            body: `$$(${binomial})^2=${-k / a}$$`,
          },
          {
            title: 'Take both square roots.',
            body: `$$${binomial}=\\pm ${d}\\quad\\Longrightarrow\\quad x=${h - d}\\quad\\text{or}\\quad x=${h + d}$$`,
          },
        ],
        'Set y = 0 first. Divide by a before taking square roots, and keep both the positive and negative roots.',
        2,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Complex numbers                                                            */
/* -------------------------------------------------------------------------- */

const complexGenerators: Generator[] = [
  {
    id: 'complex-i-power',
    make: (hard = false) => {
      if (hard) {
        let n = 20;
        let m = 21;
        do {
          n = rint(20, 95);
          m = rint(20, 95);
        } while (m === n);
        const rn = n % 4;
        const rm = m % 4;
        const powerLatex = ['1', 'i', '-1', '-i'];
        const valueFor = (rem: number): [number, number] =>
          rem === 0 ? [1, 0] : rem === 1 ? [0, 1] : rem === 2 ? [-1, 0] : [0, -1];
        const [r1, i1] = valueFor(rn);
        const [r2, i2] = valueFor(rm);
        const re = r1 + r2;
        const im = i1 + i2;
        const correctRaw = complexLatex(re, im);
        const correct = `$${correctRaw}$`;
        const universe = Array.from(
          new Set(
            [0, 1, 2, 3].flatMap((aRem) =>
              [0, 1, 2, 3].map((bRem) => {
                const [aRe, aIm] = valueFor(aRem);
                const [bRe, bIm] = valueFor(bRem);
                return `$${complexLatex(aRe + bRe, aIm + bIm)}$`;
              }),
            ),
          ),
        );
        const candidates = shuffle(universe.filter((label) => label !== correct)).slice(0, 3);
        const feedback: Record<string, string> = {};
        for (const label of universe) {
          if (label !== correct) {
            feedback[label] =
              'Reduce each exponent modulo 4 separately, then combine the two simplified values. Remember i² = −1 and i³ = −i.';
          }
        }
        return makeDraft(
          `Simplify $i^{${n}} + i^{${m}}$.`,
          [
            {
              ...fieldFromLabels('value', correct, candidates, feedback),
              label: 'Value',
            },
          ],
          [
            {
              title: 'Reduce each exponent modulo 4.',
              body: `$$${n}=4(${Math.floor(n / 4)})+${rn},\\qquad ${m}=4(${Math.floor(m / 4)})+${rm}$$ The powers of $i$ repeat every four: $i^1=i$, $i^2=-1$, $i^3=-i$, $i^4=1$.`,
            },
            {
              title: 'Simplify each power.',
              body: `$$i^{${n}}=i^{${rn}}=${powerLatex[rn]},\\qquad i^{${m}}=i^{${rm}}=${powerLatex[rm]}$$`,
            },
            {
              title: 'Add the two simplified terms.',
              body: `$$(${powerLatex[rn]})+(${powerLatex[rm]})=${correctRaw}$$`,
            },
          ],
          'Add the two powers after reducing each exponent separately. Real terms add to real terms and imaginary terms add to imaginary terms.',
          3,
        );
      }

      const n = rint(9, 49);
      const rem = n % 4;
      const latexByRem = ['1', '-1', 'i', '-i'];
      const correctRaw = latexByRem[rem];
      const correct = `$${correctRaw}$`;
      const candidates = ['$1$', '$-1$', '$i$', '$-i$'].filter((label) => label !== correct);
      const wrongMap: Record<string, string> = {
        '$1$': 'Check the remainder when you divide the exponent by 4. A remainder of 0 gives 1.',
        '$-1$': 'Check the remainder when you divide the exponent by 4. A remainder of 2 gives −1.',
        '$i$': 'Check the remainder when you divide the exponent by 4. A remainder of 1 gives i.',
        '$-i$': 'Check the remainder when you divide the exponent by 4. A remainder of 3 gives −i.',
      };
      const feedback = Object.fromEntries(candidates.map((label) => [label, wrongMap[label]]));
      return makeDraft(
        `Simplify $i^{${n}}$.`,
        [
          {
            ...fieldFromLabels('value', correct, candidates, feedback),
            label: 'Value',
          },
        ],
        [
          {
            title: 'Divide the exponent by 4 and find the remainder.',
            body: `$$${n}=4(${Math.floor(n / 4)})+${rem}$$`,
          },
          {
            title: 'Use the repeating cycle.',
            body: `$$i^1=i,\\quad i^2=-1,\\quad i^3=-i,\\quad i^4=1$$So $$i^{${n}}=i^{${rem}}=${correctRaw}$$`,
          },
        ],
        'The powers of i repeat every 4: i, −1, −i, 1. Use the remainder of the exponent divided by 4.',
        1,
      );
    },
  },
  {
    id: 'complex-addsub',
    make: (hard = false) => {
      if (hard) {
        const a = rintNot(-6, 6);
        const b = rintNot(-6, 6);
        const c = rintNot(-6, 6);
        const d = rintNot(-6, 6);
        const k1 = pick([2, 3]);
        const k2 = pick([2, 3, 4]);
        const op = pick(['+', '-'] as const);
        const sign = op === '+' ? 1 : -1;
        const re = k1 * a + sign * k2 * c;
        const im = k1 * b + sign * k2 * d;
        return makeDraft(
          `Simplify $${k1}(${complexLatex(a, b)}) ${op} ${k2}(${complexLatex(c, d)})$. Enter the real part and the coefficient of i.`,
          [
            numberField('re', re, { label: 'Real part' }),
            numberField('im', im, { label: 'Coefficient of i' }),
          ],
          [
            {
              title: 'Distribute each scalar to both parts.',
              body: `$$${k1}(${complexLatex(a, b)})=${complexLatex(k1 * a, k1 * b)},\\qquad ${k2}(${complexLatex(c, d)})=${complexLatex(k2 * c, k2 * d)}$$`,
            },
            {
              title: 'Combine the real parts and the imaginary parts.',
              body: `$$(${k1 * a}) ${op} (${k2 * c})=${re},\\qquad (${k1 * b}) ${op} (${k2 * d})=${im}$$ Then $${complexLatex(re, im)}$.`,
            },
          ],
          op === '-'
            ? 'Distribute the subtraction to both parts of the second complex number. Multiply each scalar first, then subtract matching parts.'
            : 'Distribute each scalar to both parts before combining like terms.',
          3,
        );
      }

      const a = rintNot(-6, 6);
      const b = rintNot(-6, 6);
      const c = rintNot(-6, 6);
      const d = rintNot(-6, 6);
      const op = pick(['+', '-'] as const);
      const re = op === '+' ? a + c : a - c;
      const im = op === '+' ? b + d : b - d;
      return makeDraft(
        `Simplify $(${complexLatex(a, b)}) ${op} (${complexLatex(c, d)})$. Enter the real part and the coefficient of i.`,
        [
          numberField('re', re, { label: 'Real part' }),
          numberField('im', im, { label: 'Coefficient of i' }),
        ],
        [
          {
            title: 'Combine the real parts and the imaginary parts separately.',
            body: `$$(${complexLatex(a, b)})${op}(${complexLatex(c, d)})=(${a}${op}(${c}))+(${b}${op}(${d}))i$$`,
          },
          {
            title: 'Simplify.',
            body: `$$=${complexLatex(re, im)}$$`,
          },
        ],
        op === '-'
          ? 'Subtract the entire second complex number. The imaginary part is b − d, not b + d.'
          : 'Add the real parts together and the imaginary parts together. Do not add the real and imaginary parts to each other.',
        1,
      );
    },
  },
  {
    id: 'complex-multiply',
    make: (hard = false) => {
      if (hard) {
        let a = 1;
        let b = 1;
        let c = 1;
        let d = 1;
        let sqRe = 0;
        let sqIm = 0;
        let re = 0;
        let im = 0;
        let guard = 0;
        do {
          guard += 1;
          a = rintNot(-6, 6);
          b = rintNot(-6, 6);
          c = rintNot(-6, 6);
          d = rintNot(-6, 6);
          sqRe = a * a - b * b;
          sqIm = 2 * a * b;
          re = sqRe - c;
          im = sqIm - d;
        } while (guard < 40 && re === 0 && im === 0);
        return makeDraft(
          `Simplify $(${complexLatex(a, b)})^2 - (${complexLatex(c, d)})$. Enter the real part and the coefficient of i.`,
          [
            numberField('re', re, { label: 'Real part' }),
            numberField('im', im, { label: 'Coefficient of i' }),
          ],
          [
            {
              title: 'Square the first complex number.',
              body: `$$(${complexLatex(a, b)})^2=(${a})^2+2(${a})(${b})i+(${b})^2i^2=(${a * a}-${b * b})+(${2 * a * b})i=${complexLatex(sqRe, sqIm)}$$`,
            },
            {
              title: 'Subtract the second complex number.',
              body: `$$(${sqRe})-(${c})=${re},\\qquad (${sqIm})-(${d})=${im}$$ Then $${complexLatex(re, im)}$.`,
            },
          ],
          'When you square a complex number, the middle term is 2abi and the last term is b²i² = −b². Subtract both parts of the second complex number afterward.',
          3,
        );
      }

      const a = rintNot(-6, 6);
      const b = rintNot(-6, 6);
      const c = rintNot(-6, 6);
      const d = rintNot(-6, 6);
      const re = a * c - b * d;
      const im = a * d + b * c;
      return makeDraft(
        `Multiply and simplify: $(${complexLatex(a, b)})(${complexLatex(c, d)})$. Enter the real part and the coefficient of i.`,
        [
          numberField('re', re, { label: 'Real part' }),
          numberField('im', im, { label: 'Coefficient of i' }),
        ],
        [
          {
            title: 'FOIL the two complex numbers.',
            body: `$$(${a})(${c})+(${a})(${d})i+(${b})(${c})i+(${b})(${d})i^2$$`,
          },
          {
            title: 'Replace i² with −1 and collect like terms.',
            body: `$$=${a * c}-(${b * d})+(${a * d}+${b * c})i=${complexLatex(re, im)}$$`,
          },
        ],
        'Replace i² with −1. The real part is ac − bd, not ac + bd.',
        2,
      );
    },
  },
  {
    id: 'complex-divide',
    make: (hard = false) => {
      if (hard) {
        const denominator = pick([
          [3, 4],
          [4, 3],
          [3, -4],
          [4, -3],
          [2, 5],
          [5, 2],
          [2, -5],
          [5, -2],
          [3, 5],
          [5, 3],
          [3, -5],
          [5, -3],
        ]);
        const [c, d] = denominator;
        const a = rintNot(-8, 8);
        const b = rintNot(-8, 8);
        const norm = c * c + d * d;
        const realNum = a * c + b * d;
        const imagNum = b * c - a * d;
        const realDisplay = fracLatex(realNum, norm);
        const imagDisplay = fracLatex(imagNum, norm);
        return makeDraft(
          `Write the quotient in the form $a+bi$: $$\\frac{${complexLatex(a, b)}}{${complexLatex(c, d)}}$$ Enter the real part and the coefficient of i.`,
          [
            numberField('re', realNum / norm, { label: 'Real part', answerDisplay: realDisplay }),
            numberField('im', imagNum / norm, { label: 'Coefficient of i', answerDisplay: imagDisplay }),
          ],
          [
            {
              title: 'Multiply the numerator and denominator by the conjugate of the denominator.',
              body: `$$\\frac{${complexLatex(a, b)}}{${complexLatex(c, d)}}\\cdot\\frac{${complexLatex(c, -d)}}{${complexLatex(c, -d)}}=\\frac{(${complexLatex(a, b)})(${complexLatex(c, -d)})}{${norm}}$$`,
            },
            {
              title: 'Multiply the numerator.',
              body: `$$(${complexLatex(a, b)})(${complexLatex(c, -d)})=${complexLatex(realNum, imagNum)}$$`,
            },
            {
              title: 'Write each part over the real denominator and simplify.',
              body: `$$=${realDisplay}+\\left(${imagDisplay}\\right)i$$`,
            },
          ],
          'Multiply by the conjugate of the denominator, c − di. The denominator becomes c² + d², and both parts of the numerator go over that same denominator.',
          3,
        );
      }

      const denominator = pick([
        [1, 1],
        [1, 2],
        [2, 1],
        [1, -2],
        [2, -1],
        [2, 3],
        [3, 2],
        [3, -1],
      ]);
      const [c, d] = denominator;
      let a = rintNot(-6, 6);
      let b = rintNot(-6, 6);
      while (a === 0 && b === 0) {
        a = rintNot(-6, 6);
        b = rintNot(-6, 6);
      }
      const norm = c * c + d * d;
      const realNum = a * c + b * d;
      const imagNum = b * c - a * d;
      const realDisplay = fracLatex(realNum, norm);
      const imagDisplay = fracLatex(imagNum, norm);
      return makeDraft(
        `Write the quotient in the form $a+bi$: $$\\frac{${complexLatex(a, b)}}{${complexLatex(c, d)}}$$ Enter the real part and the coefficient of i.`,
        [
          numberField('re', realNum / norm, { label: 'Real part', answerDisplay: realDisplay }),
          numberField('im', imagNum / norm, { label: 'Coefficient of i', answerDisplay: imagDisplay }),
        ],
        [
          {
            title: 'Multiply the numerator and denominator by the conjugate of the denominator.',
            body: `$$\\frac{${complexLatex(a, b)}}{${complexLatex(c, d)}}\\cdot\\frac{${complexLatex(c, -d)}}{${complexLatex(c, -d)}}=\\frac{(${complexLatex(a, b)})(${complexLatex(c, -d)})}{${norm}}$$`,
          },
          {
            title: 'Multiply the numerator.',
            body: `$$(${complexLatex(a, b)})(${complexLatex(c, -d)})=${complexLatex(realNum, imagNum)}$$`,
          },
          {
            title: 'Write each part over the real denominator.',
            body: `$$=${realDisplay}+\\left(${imagDisplay}\\right)i$$`,
          },
        ],
        'Multiply by the conjugate of the denominator, c − di. The new denominator is the real number c² + d².',
        3,
      );
    },
  },
  {
    id: 'complex-quadratic-roots',
    make: (hard = false) => {
      if (hard) {
        const n = pick([-5, -3, -1, 1, 3, 5]);
        const m = pick([1, 3, 5, 7]);
        const A = 2;
        const B = 2 * n;
        const C = (n * n + m * m) / 2;
        const D = B * B - 4 * A * C;
        const sqrtD = 2 * m;
        const realValue = -n / 2;
        const imagValue = m / 2;
        const realDisplay = fracLatex(-n, 2);
        const imagDisplay = fracLatex(m, 2);
        const equation = polyLatex(
          [
            { c: A, e: 2 },
            { c: B, e: 1 },
            { c: C, e: 0 },
          ],
          'x',
        );
        return makeDraft(
          `Solve $${equation}=0$. The solutions have the form $x=a\\pm bi$ with $b>0$. Find $a$ and $b$.`,
          [
            numberField('a', realValue, { label: 'Real part a', answerDisplay: realDisplay }),
            numberField('b', imagValue, { label: 'Imaginary coefficient b', answerDisplay: imagDisplay }),
          ],
          [
            {
              title: 'Identify the coefficients and compute the discriminant.',
              body: `$$A=${A},\\quad B=${B},\\quad C=${C}$$ $$D=B^2-4AC=(${B})^2-4(${A})(${C})=${B * B}-${4 * A * C}=${D}$$`,
            },
            {
              title: 'Write the square root of the negative discriminant using i.',
              body: `Because $D=${D}<0$, $$\\sqrt{D}=\\sqrt{${-D}}\\,i=${sqrtD}i$$`,
            },
            {
              title: 'Substitute into the quadratic formula and simplify.',
              body: `$$x=\\frac{-(${B})\\pm ${sqrtD}i}{2(${A})}=\\frac{${-B}\\pm ${sqrtD}i}{${2 * A}}=${realDisplay}\\pm ${imagDisplay}i$$`,
            },
          ],
          'With a leading coefficient of 2, the denominator in the quadratic formula is 2a = 4. Simplify both fractions after you replace √D with i√|D|.',
          3,
        );
      }

      const h = rint(0, 4);
      const d = rint(1, 5);
      const b = 2 * h;
      const c = h * h + d * d;
      const equation = polyLatex(
        [
          { c: 1, e: 2 },
          { c: b, e: 1 },
          { c, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Solve $${equation}=0$. The solutions have the form $x=a\\pm bi$ with $b>0$. Find $a$ and $b$.`,
        [
          numberField('a', -h, { label: 'Real part a', answerDisplay: `${-h}` }),
          numberField('b', d, { label: 'Imaginary coefficient b' }),
        ],
        [
          {
            title: 'Identify the coefficients and compute the discriminant.',
            body: `$$A=1,\\quad B=${b},\\quad C=${c}$$$$D=B^2-4AC=(${b})^2-4(1)(${c})=${-4 * d * d}$$`,
          },
          {
            title: 'Write the square root of the negative discriminant using i.',
            body: `$$\\sqrt{D}=\\sqrt{${-4 * d * d}}=${2 * d}i$$`,
          },
          {
            title: 'Substitute into the quadratic formula.',
            body: `$$x=\\frac{-(${b})\\pm ${2 * d}i}{2}=${-h}\\pm ${d}i$$`,
          },
        ],
        'When the discriminant is negative, use √D = i√|D|. Then split the real and imaginary parts after simplifying the fraction.',
        3,
      );
    },
  },
];

export const quadraticGenerators = {
  'solving-quadratics': solvingQuadraticGenerators,
  'quadratic-forms': quadraticFormGenerators,
  complex: complexGenerators,
};
