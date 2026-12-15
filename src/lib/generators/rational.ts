import {
  flipRel,
  fracLatex,
  linearFactor,
  linearLatex,
  pick,
  polyLatex,
  rangeFive,
  relLatex,
  rint,
  rintNot,
  shuffle,
  uniquePush,
} from '../math';
import type { RationalGraphSpec } from '../../types';
import {
  choiceField,
  fieldFromLabels,
  graphField,
  makeDraft,
  numberField,
  type Generator,
} from './helpers';

/* -------------------------------------------------------------------------- */
/* Shared rational helpers                                                    */
/* -------------------------------------------------------------------------- */

const parentLabel = (type: RationalGraphSpec['type']): string =>
  type === 'reciprocal' ? '$y=\\frac{1}{x}$' : '$y=\\frac{1}{x^2}$';

const ratTransformLatex = (
  a: number,
  h: number,
  k: number,
  type: RationalGraphSpec['type'],
): string => {
  let denominator: string;
  if (type === 'reciprocal') {
    denominator = h === 0 ? 'x' : `x ${h > 0 ? '-' : '+'} ${Math.abs(h)}`;
  } else {
    denominator =
      h === 0 ? 'x^2' : `(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})^2`;
  }
  const fraction =
    a === 1
      ? `\\frac{1}{${denominator}}`
      : a === -1
        ? `-\\frac{1}{${denominator}}`
        : `\\frac{${a}}{${denominator}}`;
  const shift = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
  return `${fraction}${shift}`;
};

const shiftPart = (n: number, variable = 'x'): string =>
  n === 0 ? variable : n > 0 ? `${variable} - ${n}` : `${variable} + ${Math.abs(n)}`;

const outsideLabel = (lo: number, hi: number): string =>
  `$(-\\infty, ${lo}) \\cup (${hi}, \\infty)$`;
const outsideLeftClosed = (lo: number, hi: number): string =>
  `$(-\\infty, ${lo}] \\cup (${hi}, \\infty)$`;
const outsideRightClosed = (lo: number, hi: number): string =>
  `$(-\\infty, ${lo}) \\cup [${hi}, \\infty)$`;
const outsideBothClosed = (lo: number, hi: number): string =>
  `$(-\\infty, ${lo}] \\cup [${hi}, \\infty)$`;
const insideOpen = (lo: number, hi: number): string => `$(${lo}, ${hi})$`;
const insideClosed = (lo: number, hi: number): string => `$[${lo}, ${hi}]$`;
const insideLeftClosed = (lo: number, hi: number): string => `$[${lo}, ${hi})$`;
const insideRightClosed = (lo: number, hi: number): string => `$(${lo}, ${hi}]$`;

/* -------------------------------------------------------------------------- */
/* Asymptotes, holes, domain and range                                        */
/* -------------------------------------------------------------------------- */

const asymptoteGenerators: Generator[] = [
  {
    id: 'rat-hole-va',
    make: (hard = false) => {
      if (hard) {
        const [a, b, c] = shuffle(rangeFive(-5, 5)).slice(0, 3);
        const yNum = a - c;
        const yDen = a - b;
        const yDisplay = fracLatex(yNum, yDen);
        const fLatex = `\\frac{${linearFactor(a)}${linearFactor(c)}}{${linearFactor(a)}${linearFactor(b)}}`;
        return makeDraft(
          `For $f(x)=${fLatex}$, find the x-coordinate of the hole, the y-coordinate of the hole, and the x-coordinate of the vertical asymptote.`,
          [
            numberField('hole', a, { label: 'Hole at x =' }),
            numberField('holeY', yNum / yDen, {
              label: 'Hole y-coordinate',
              answerDisplay: yDisplay,
            }),
            numberField('va', b, { label: 'Vertical asymptote at x =' }),
          ],
          [
            {
              title: 'Cancel the common factor.',
              body: `The factor $${linearFactor(a)}$ cancels. $$f(x)=\\frac{${linearFactor(c)}}{${linearFactor(b)}},\\qquad x\\ne ${a}$$`,
            },
            {
              title: 'Evaluate the simplified function at the hole.',
              body: `The canceled value $x=${a}$ leaves a hole. At $x=${a}$: $$y=\\frac{${a}-(${c})}{${a}-(${b})}=${yDisplay}$$`,
            },
            {
              title: 'Locate the vertical asymptote.',
              body: `The remaining denominator is zero at $x=${b}$, so the vertical asymptote is $$x=${b}$$`,
            },
          ],
          'Cancel the common factor, then substitute the excluded x-value into the simplified function to find the y-coordinate of the hole.',
          3,
        );
      }
      const [a, b] = shuffle(rangeFive(-5, 5)).slice(0, 2);
      const fLatex = `\\frac{${linearFactor(a)}}{${linearFactor(a)}${linearFactor(b)}}`;
      return makeDraft(
        `For $f(x)=${fLatex}$, find the x-coordinate of the hole and the x-coordinate of the vertical asymptote.`,
        [
          numberField('hole', a, { label: 'Hole at x =' }),
          numberField('va', b, { label: 'Vertical asymptote at x =' }),
        ],
        [
          {
            title: 'Cancel the common factor.',
            body: `The factor $${linearFactor(a)}$ cancels from the numerator and denominator. $$f(x)=\\frac{1}{${shiftPart(b)}},\\qquad x\\ne ${a}$$`,
          },
          {
            title: 'Locate the hole and the vertical asymptote.',
            body: `The canceled value $x=${a}$ leaves a hole. The remaining denominator is zero at $x=${b}$, so the vertical asymptote is $$x=${b}$$`,
          },
        ],
        'A common factor that cancels gives a hole, not a vertical asymptote. The canceled value is still excluded from the domain.',
        1,
      );
    },
  },
  {
    id: 'rat-hole-coords',
    make: (hard = false) => {
      if (hard) {
        const [a, c, b] = shuffle(rangeFive(-5, 5)).slice(0, 3);
        const numPoly = polyLatex(
          [
            { c: 2, e: 2 },
            { c: -2 * (a + c), e: 1 },
            { c: 2 * a * c, e: 0 },
          ],
          'x',
        );
        const denPoly = polyLatex(
          [
            { c: 3, e: 2 },
            { c: -3 * (a + b), e: 1 },
            { c: 3 * a * b, e: 0 },
          ],
          'x',
        );
        const yNum = 2 * (a - c);
        const yDen = 3 * (a - b);
        const yDisplay = fracLatex(yNum, yDen);
        return makeDraft(
          `Find the coordinates of the hole in the graph of $f(x)=\\frac{${numPoly}}{${denPoly}}$.`,
          [
            numberField('x', a, { label: 'Hole x-coordinate' }),
            numberField('y', yNum / yDen, {
              label: 'Hole y-coordinate',
              answerDisplay: yDisplay,
            }),
          ],
          [
            {
              title: 'Factor the leading constants and each quadratic.',
              body: `$$f(x)=\\frac{2${linearFactor(a)}${linearFactor(c)}}{3${linearFactor(a)}${linearFactor(b)}}$$`,
            },
            {
              title: 'Cancel the common factor and evaluate.',
              body: `The common factor is $${linearFactor(a)}$, so there is a hole at $x=${a}$. The simplified function is $$\\frac{2${linearFactor(c)}}{3${linearFactor(b)}}$$At $x=${a}$: $$y=\\frac{2(${a}-(${c}))}{3(${a}-(${b}))}=${yDisplay}$$`,
            },
          ],
          'Factor out the leading constants too. After canceling the common binomial, substitute the excluded x-value into the simplified function.',
          3,
        );
      }
      const [a, c, b] = shuffle(rangeFive(-5, 5)).slice(0, 3);
      const numPoly = polyLatex(
        [
          { c: 1, e: 2 },
          { c: -(a + c), e: 1 },
          { c: a * c, e: 0 },
        ],
        'x',
      );
      const denPoly = polyLatex(
        [
          { c: 1, e: 2 },
          { c: -(a + b), e: 1 },
          { c: a * b, e: 0 },
        ],
        'x',
      );
      const yNum = a - c;
      const yDen = a - b;
      return makeDraft(
        `Find the coordinates of the hole in the graph of $f(x)=\\frac{${numPoly}}{${denPoly}}$.`,
        [
          numberField('x', a, { label: 'Hole x-coordinate' }),
          numberField('y', yNum / yDen, {
            label: 'Hole y-coordinate',
            answerDisplay: fracLatex(yNum, yDen),
          }),
        ],
        [
          {
            title: 'Factor the numerator and denominator.',
            body: `$$f(x)=\\frac{${linearFactor(a)}${linearFactor(c)}}{${linearFactor(a)}${linearFactor(b)}}$$`,
          },
          {
            title: 'Cancel the common factor and evaluate.',
            body: `The common factor is $${linearFactor(a)}$, so there is a hole at $x=${a}$. The simplified function is $$\\frac{${linearFactor(c)}}{${linearFactor(b)}}$$At $x=${a}$: $$y=\\frac{${a}-(${c})}{${a}-(${b})}=${fracLatex(yNum, yDen)}$$`,
          },
        ],
        'A hole is one missing point. After you cancel, substitute the excluded x-value into the simplified function to find its y-coordinate.',
        3,
      );
    },
  },
  {
    id: 'rat-horizontal',
    make: (hard = false) => {
      if (hard) {
        const degree = pick([2, 3]);
        const leadN = rintNot(-6, 6);
        const leadD = rint(2, 5);
        const numTerms =
          degree === 2
            ? [
                { c: leadN, e: 2 },
                { c: rint(-5, 5), e: 1 },
                { c: rint(-6, 6), e: 0 },
              ]
            : [
                { c: leadN, e: 3 },
                { c: rint(-5, 5), e: 2 },
                { c: rint(-5, 5), e: 1 },
                { c: rint(-6, 6), e: 0 },
              ];
        const denTerms =
          degree === 2
            ? [
                { c: leadD, e: 2 },
                { c: rint(-5, 5), e: 1 },
                { c: rint(-6, 6), e: 0 },
              ]
            : [
                { c: leadD, e: 3 },
                { c: rint(-5, 5), e: 2 },
                { c: rint(-5, 5), e: 1 },
                { c: rint(-6, 6), e: 0 },
              ];
        const numPoly = polyLatex(numTerms, 'x');
        const denPoly = polyLatex(denTerms, 'x');
        const ha = leadN / leadD;
        const haDisplay = fracLatex(leadN, leadD);
        return makeDraft(
          `Find the horizontal asymptote of $f(x)=\\frac{${numPoly}}{${denPoly}}$. Enter its y-value.`,
          [
            numberField('y', ha, {
              label: 'y-value of the horizontal asymptote',
              answerDisplay: haDisplay,
            }),
          ],
          [
            {
              title: 'Compare the degrees of the numerator and denominator.',
              body: `Both the numerator and the denominator have degree ${degree}, so the degrees are equal.`,
            },
            {
              title: 'Use the horizontal asymptote rule.',
              body: `When the degrees are equal, divide the leading coefficients. $$y=\\frac{${leadN}}{${leadD}}=${haDisplay}$$`,
            },
          ],
          'Compare degrees using the highest power of x in each polynomial. Lower-degree terms do not affect the horizontal asymptote.',
          3,
        );
      }
      const equalDegrees = Math.random() < 0.6;
      let numPoly = '';
      let denPoly = '';
      let leadN = 0;
      let leadD = 1;
      if (equalDegrees) {
        const degree = pick([1, 2]);
        leadN = rintNot(-6, 6);
        leadD = rint(1, 4);
        if (degree === 1) {
          const n0 = rint(-6, 6);
          const d0 = rint(-6, 6);
          numPoly = polyLatex(
            [
              { c: leadN, e: 1 },
              { c: n0, e: 0 },
            ],
            'x',
          );
          denPoly = polyLatex(
            [
              { c: leadD, e: 1 },
              { c: d0, e: 0 },
            ],
            'x',
          );
        } else {
          const n1 = rint(-5, 5);
          const n0 = rint(-6, 6);
          const d1 = rint(-5, 5);
          const d0 = rint(-6, 6);
          numPoly = polyLatex(
            [
              { c: leadN, e: 2 },
              { c: n1, e: 1 },
              { c: n0, e: 0 },
            ],
            'x',
          );
          denPoly = polyLatex(
            [
              { c: leadD, e: 2 },
              { c: d1, e: 1 },
              { c: d0, e: 0 },
            ],
            'x',
          );
        }
      } else {
        leadN = rintNot(-5, 5);
        leadD = rint(1, 3);
        const n0 = rint(-6, 6);
        const d1 = rint(-5, 5);
        const d0 = rint(-6, 6);
        numPoly = polyLatex(
          [
            { c: leadN, e: 1 },
            { c: n0, e: 0 },
          ],
          'x',
        );
        denPoly = polyLatex(
          [
            { c: leadD, e: 2 },
            { c: d1, e: 1 },
            { c: d0, e: 0 },
          ],
          'x',
        );
      }
      const ha = equalDegrees ? leadN / leadD : 0;
      const haDisplay = equalDegrees ? fracLatex(leadN, leadD) : '0';
      return makeDraft(
        `Find the horizontal asymptote of $f(x)=\\frac{${numPoly}}{${denPoly}}$. Enter its y-value.`,
        [numberField('y', ha, { label: 'y-value of the horizontal asymptote', answerDisplay: haDisplay })],
        [
          {
            title: 'Compare the degrees of the numerator and denominator.',
            body: equalDegrees
              ? `Both numerator and denominator have degree ${leadN !== 0 ? (denPoly.includes('x^2') ? '2' : '1') : '1'}. They are equal.`
              : 'The numerator has lower degree than the denominator.',
          },
          {
            title: 'Use the horizontal asymptote rule.',
            body: equalDegrees
              ? `When the degrees are equal, divide the leading coefficients. $$y=\\frac{${leadN}}{${leadD}}=${haDisplay}$$`
              : `When the numerator has lower degree, the horizontal asymptote is $$y=0$$`,
          },
        ],
        'Compare the degrees first. If the numerator degree is smaller, y = 0. If the degrees are equal, divide the leading coefficients.',
        2,
      );
    },
  },
  {
    id: 'rat-slant',
    make: (hard = false) => {
      if (hard) {
        const a = pick([-3, -2, -1, 2, 3]);
        const c = pick([-3, -2, -1, 1, 2, 3]);
        const p = rint(-4, 4);
        let q = rint(-6, 6);
        const K = p + a * c;
        let rem = q + c * K;
        if (rem === 0) {
          q += 1;
          rem = q + c * K;
        }
        const numPoly = polyLatex(
          [
            { c: a, e: 2 },
            { c: p, e: 1 },
            { c: q, e: 0 },
          ],
          'x',
        );
        const line = linearLatex(a, K);
        return makeDraft(
          `Find the slant asymptote of $f(x)=\\frac{${numPoly}}{${linearFactor(c)}}$. Enter the slope and y-intercept of the asymptote.`,
          [
            numberField('m', a, { label: 'Slope', answerDisplay: `${a}` }),
            numberField('b', K, { label: 'y-intercept', answerDisplay: `${K}` }),
          ],
          [
            {
              title: 'Divide the numerator by the denominator.',
              body: `$$${numPoly}=${linearFactor(c)}(${line})+(${rem})$$`,
            },
            {
              title: 'The quotient is the slant asymptote.',
              body: `As $x\\to\\pm\\infty$, the remainder over the denominator goes to 0. The graph approaches $$y=${line}$$so the slope is $${a}$ and the y-intercept is $${K}$.`,
            },
          ],
          'Divide the quadratic by the linear denominator. The quotient gives the slant asymptote, not the remainder.',
          3,
        );
      }
      const c = pick([-3, -2, -1, 1, 2, 3]);
      let p = rint(-4, 4);
      let q = rint(-4, 4);
      let rem = q + c * (p + c);
      let guard = 0;
      while (rem === 0 && guard < 40) {
        guard += 1;
        p = rint(-4, 4);
        q = rint(-4, 4);
        rem = q + c * (p + c);
      }
      if (rem === 0) q += 1;
      rem = q + c * (p + c);
      const K = p + c;
      const numPoly = polyLatex(
        [
          { c: 1, e: 2 },
          { c: p, e: 1 },
          { c: q, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Find the slant asymptote of $f(x)=\\frac{${numPoly}}{${linearFactor(c)}}$. Enter the slope and y-intercept of the asymptote.`,
        [
          numberField('m', 1, { label: 'Slope' }),
          numberField('b', K, { label: 'y-intercept', answerDisplay: `${K}` }),
        ],
        [
          {
            title: 'Divide the numerator by the denominator.',
            body: `$$${numPoly}=${linearFactor(c)}(${slantLineLatex(K)})+(${rem})$$`,
          },
          {
            title: 'The quotient is the slant asymptote.',
            body: `As $x\\to\\pm\\infty$, the remainder over the denominator goes to 0. The graph approaches $$y=${slantLineLatex(K)}$$so the slope is $1$ and the y-intercept is $${K}$.`,
          },
        ],
        'A slant asymptote occurs when the numerator is exactly one degree higher than the denominator. Divide; the quotient is the asymptote.',
        3,
      );
    },
  },
  {
    id: 'rat-domain',
    make: (hard = false) => {
      if (hard) {
        const [r1, r2] = shuffle(rangeFive(-5, 5)).slice(0, 2).sort((x, y) => x - y);
        const a = pick([2, 3]);
        const k = pick([-2, -1, 1, 2]);
        const numPoly = polyLatex(
          [
            { c: k, e: 1 },
            { c: -k * r1, e: 0 },
          ],
          'x',
        );
        const denPoly = polyLatex(
          [
            { c: a, e: 2 },
            { c: -a * (r1 + r2), e: 1 },
            { c: a * r1 * r2, e: 0 },
          ],
          'x',
        );
        const correct = `$x \\ne ${r1},\\; x \\ne ${r2}$`;
        const negated = `$x \\ne ${-r1},\\; x \\ne ${-r2}$`;
        const candidates = [
          `$x \\ne ${r2}$`,
          `$x \\ne ${r1}$`,
          ...(r1 === -r2 ? [`$x \\ne ${r1 + 1}$`] : [negated]),
          '$\\text{all real numbers}$',
          `$x \\ne ${r1 - 1}$`,
          `$x \\ne ${r2 + 1}$`,
        ];
        const feedback: Record<string, string> = {
          [`$x \\ne ${r2}$`]:
            'One factor cancels, but its zero still makes the original denominator zero. Find the domain before canceling.',
          [`$x \\ne ${r1}$`]:
            'The other factor does not cancel. The domain must exclude both zeros of the original denominator.',
          [negated]:
            'Factor the denominator and set each factor equal to zero. Watch the signs of the roots.',
          '$\\text{all real numbers}$':
            'A canceled factor still excludes its zero from the domain. Both zeros of the original denominator are excluded.',
        };
        return makeDraft(
          `What is the domain of $f(x)=\\frac{${numPoly}}{${denPoly}}$?`,
          [
            {
              ...fieldFromLabels('domain', correct, candidates, feedback),
              label: 'Domain',
            },
          ],
          [
            {
              title: 'Factor the numerator and denominator.',
              body: `$$f(x)=\\frac{${k}${linearFactor(r1)}}{${a}${linearFactor(r1)}${linearFactor(r2)}}$$The original denominator is zero at $x=${r1}$ and $x=${r2}$, so both values are excluded from the domain.`,
            },
            {
              title: 'Cancel only after finding the domain.',
              body: `The factor $${linearFactor(r1)}$ cancels, leaving $$\\frac{${k}}{${a}${linearFactor(r2)}},\\qquad x\\ne ${r1},\\; x\\ne ${r2}$$The canceled value is a hole, not a value allowed in the domain.`,
            },
          ],
          'Find the domain from the original denominator before canceling common factors. A hole still excludes its x-value.',
          3,
        );
      }
      const [r1, r2] = shuffle(rangeFive(-5, 5)).slice(0, 2).sort((x, y) => x - y);
      const n = rint(-5, 5);
      const numPoly = polyLatex(
        [
          { c: 1, e: 1 },
          { c: n, e: 0 },
        ],
        'x',
      );
      const denPoly = polyLatex(
        [
          { c: 1, e: 2 },
          { c: -(r1 + r2), e: 1 },
          { c: r1 * r2, e: 0 },
        ],
        'x',
      );
      const correct = `$x \\ne ${r1},\\; x \\ne ${r2}$`;
      const candidates = [
        `$x \\ne ${-r1},\\; x \\ne ${-r2}$`,
        `$x \\ne ${-n}$`,
        `$x \\ne ${r1}$`,
        '$\\text{all real numbers}$',
        `$x \\ne ${r2}$`,
      ];
      const feedback: Record<string, string> = {
        [`$x \\ne ${-r1},\\; x \\ne ${-r2}$`]:
          'Factor the denominator and set each factor equal to zero. Watch the signs of the roots.',
        [`$x \\ne ${-n}$`]:
          'A zero of the numerator does not restrict the domain. Only zeros of the denominator do.',
        [`$x \\ne ${r1}$`]:
          'The denominator has two distinct factors, so both zeros must be excluded.',
        '$\\text{all real numbers}$':
          'Only values that make the denominator zero are excluded. Factor the denominator to find them.',
        [`$x \\ne ${r2}$`]:
          'The denominator has two distinct factors, so both zeros must be excluded.',
      };
      return makeDraft(
        `What is the domain of $f(x)=\\frac{${numPoly}}{${denPoly}}$?`,
        [
          {
            ...fieldFromLabels('domain', correct, candidates, feedback),
            label: 'Domain',
          },
        ],
        [
          {
            title: 'Factor the denominator.',
            body: `$$${denPoly}=${linearFactor(r1)}${linearFactor(r2)}$$`,
          },
          {
            title: 'Exclude the values that make the denominator zero.',
            body: `$$x=${r1}\\quad\\text{or}\\quad x=${r2}$$So the domain is all real numbers except $x=${r1}$ and $x=${r2}$.`,
          },
        ],
        'Only values that make the denominator zero are excluded. Zeros of the numerator do not restrict the domain.',
        2,
      );
    },
  },
  {
    id: 'rat-domain-range',
    make: (hard = false) => {
      if (hard) {
        const p = rintNot(-4, 4);
        const h = rint(-4, 4);
        const q = pick(rangeFive(-6, 6).filter((value) => value !== 0 && p * h + value !== 0));
        const fLatex = `\\frac{${linearLatex(p, q)}}{${linearFactor(h)}}`;
        const correctDomain = `$x \\ne ${h}$`;
        const correctRange = `$y \\ne ${p}$`;
        const domainCandidates = [
          h === 0 ? '$x \\ne 1$' : `$x \\ne ${-h}$`,
          `$x \\ne ${p}$`,
          '$\\text{all real numbers}$',
          `$x \\ne ${h + 1}$`,
          `$x \\ne ${h - 1}$`,
          `$x \\ne ${h + 2}$`,
          `$x \\ne ${h - 2}$`,
        ];
        const rangeCandidates = [
          `$y \\ne ${h}$`,
          `$y \\ne ${-p}$`,
          '$\\text{all real numbers}$',
          `$y \\ne ${p + 1}$`,
          `$y \\ne ${p - 1}$`,
          `$y \\ne ${p + 2}$`,
          `$y \\ne ${p - 2}$`,
        ];
        const domainFeedback = {
          [`$x \\ne ${p}$`]:
            'The horizontal asymptote value is a y-value, not an excluded x-value. The denominator gives the domain restriction.',
          '$\\text{all real numbers}$':
            'The denominator is zero at one x-value, so the domain must exclude it.',
        };
        const rangeFeedback = {
          [`$y \\ne ${h}$`]:
            'The vertical asymptote is at x = h, not y = h. The horizontal asymptote gives the range restriction.',
          '$\\text{all real numbers}$':
            'The function never reaches its horizontal asymptote, so the range must exclude it.',
        };
        return makeDraft(
          `State the domain and range of $f(x)=${fLatex}$.`,
          [
            {
              ...fieldFromLabels('domain', correctDomain, domainCandidates, domainFeedback),
              label: 'Domain',
            },
            {
              ...fieldFromLabels('range', correctRange, rangeCandidates, rangeFeedback),
              label: 'Range',
            },
          ],
          [
            {
              title: 'Find the vertical asymptote.',
              body: `The denominator is zero when $${shiftPart(h)}=0$, so the vertical asymptote is $${h === 0 ? 'x=0' : `x=${h}`}$. The domain excludes $${h === 0 ? '0' : h}$.`,
            },
            {
              title: 'Find the horizontal asymptote.',
              body: `The numerator and denominator have the same degree. Divide the leading coefficients: $${p}/1=${p}$. The horizontal asymptote is $${p === 0 ? 'y=0' : `y=${p}`}$, and the function never reaches it.`,
            },
            {
              title: 'Write the domain and range.',
              body: `$$\\text{Domain: }x\\ne ${h};\\qquad \\text{Range: }y\\ne ${p}$$`,
            },
          ],
          'For a linear-over-linear function, the domain excludes the vertical asymptote and the range excludes the horizontal asymptote. Divide the leading coefficients to find the horizontal asymptote.',
          3,
        );
      }
      const type = pick(['reciprocal', 'reciprocal-square'] as const);
      const a = pick([-3, -2, 2, 3]);
      const h = rint(-4, 4);
      const k = rint(-4, 4);
      const fLatex = ratTransformLatex(a, h, k, type);
      const correctDomain = h === 0 ? '$x \\ne 0$' : `$x \\ne ${h}$`;
      const domainCandidates = [
        h === 0 ? '$x \\ne 1$' : `$x \\ne ${-h}$`,
        `$x \\ne ${k}$`,
        '$\\text{all real numbers}$',
        h === 0 ? '$x \\ne -1$' : `$x \\ne ${h + 1}$`,
        `$x \\ne ${h - 1}$`,
      ];
      const correctRange = k === 0 ? '$y \\ne 0$' : `$y \\ne ${k}$`;
      const rangeCandidates = [
        k === 0 ? '$y \\ne 1$' : `$y \\ne ${-k}$`,
        `$y \\ne ${h}$`,
        '$\\text{all real numbers}$',
        k === 0 ? '$y \\ne -1$' : `$y \\ne ${k + 1}$`,
        `$y \\ne ${k - 1}$`,
      ];
      const domainFeedback = {
        [`$x \\ne ${k}$`]: 'The denominator sets the domain restriction, not the horizontal asymptote.',
        '$\\text{all real numbers}$':
          'The denominator is zero at one x-value, so the domain must exclude it.',
      };
      const rangeFeedback = {
        [`$y \\ne ${h}$`]: 'The horizontal asymptote sets the range restriction, not the vertical asymptote.',
        '$\\text{all real numbers}$':
          'The function never reaches its horizontal asymptote, so the range must exclude it.',
      };
      return makeDraft(
        `State the domain and range of $f(x)=${fLatex}$.`,
        [
          {
            ...fieldFromLabels('domain', correctDomain, domainCandidates, domainFeedback),
            label: 'Domain',
          },
          {
            ...fieldFromLabels('range', correctRange, rangeCandidates, rangeFeedback),
            label: 'Range',
          },
        ],
        [
          {
            title: 'Find the vertical asymptote.',
            body: `The denominator is zero when $${shiftPart(h)}=0$, so the vertical asymptote is $${h === 0 ? 'x=0' : `x=${h}`}$. The domain excludes it. $$\\text{Domain: }${h === 0 ? 'x\\ne 0' : `x\\ne ${h}`}$$`,
          },
          {
            title: 'Find the horizontal asymptote.',
            body: `The vertical shift moves the horizontal asymptote to $${k === 0 ? 'y=0' : `y=${k}`}$. The function never reaches this value. $$\\text{Range: }${k === 0 ? 'y\\ne 0' : `y\\ne ${k}`}$$`,
          },
        ],
        'For a/(x − h) + k and a/(x − h)² + k, the domain excludes h and the range excludes k.',
        2,
      );
    },
  },
];

function slantLineLatex(k: number): string {
  return linearLatex(1, k);
}

/* -------------------------------------------------------------------------- */
/* Graphing from the parent functions                                         */
/* -------------------------------------------------------------------------- */

const rationalGraphGenerators: Generator[] = [
  {
    id: 'ratgraph-asymptotes',
    make: (hard = false) => {
      if (hard) {
        const p = rintNot(-4, 4);
        const h = rint(-4, 4);
        const q = pick(rangeFive(-6, 6).filter((value) => value !== 0 && p * h + value !== 0));
        const fLatex = `\\frac{${linearLatex(p, q)}}{${linearFactor(h)}}`;
        const xint = -q / p;
        const xintDisplay = fracLatex(-q, p);
        return makeDraft(
          `For $f(x)=${fLatex}$, find the vertical asymptote, the horizontal asymptote, and the x-intercept.`,
          [
            numberField('va', h, { label: 'Vertical asymptote at x =' }),
            numberField('ha', p, { label: 'Horizontal asymptote at y =' }),
            numberField('xint', xint, { label: 'x-intercept at x =', answerDisplay: xintDisplay }),
          ],
          [
            {
              title: 'Find the vertical asymptote.',
              body: `The denominator is zero when $${shiftPart(h)}=0$, so $$x=${h}$$`,
            },
            {
              title: 'Find the horizontal asymptote.',
              body: `The numerator and denominator are both degree 1. Divide the leading coefficients: $$y=\\frac{${p}}{1}=${p}$$`,
            },
            {
              title: 'Find the x-intercept.',
              body: `A fraction equals zero when its numerator is zero. $$ ${linearLatex(p, q)}=0\\quad\\Longrightarrow\\quad x=${xintDisplay}$$`,
            },
          ],
          'The vertical asymptote comes from the denominator, the horizontal asymptote from the ratio of leading coefficients, and the x-intercept from the numerator.',
          3,
        );
      }
      const type = pick(['reciprocal', 'reciprocal-square'] as const);
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const h = rint(-4, 4);
      const k = rint(-4, 4);
      const fLatex = ratTransformLatex(a, h, k, type);
      const parentField = choiceField(
        'parent',
        type,
        [
          { value: 'reciprocal', label: '$y=\\frac{1}{x}$' },
          { value: 'reciprocal-square', label: '$y=\\frac{1}{x^2}$' },
        ],
        { label: 'Parent function' },
      );
      return makeDraft(
        `For $f(x)=${fLatex}$, identify the parent function, the vertical asymptote, and the horizontal asymptote.`,
        [
          parentField,
          numberField('va', h, { label: 'Vertical asymptote at x =' }),
          numberField('ha', k, { label: 'Horizontal asymptote at y =' }),
        ],
        [
          {
            title: 'Identify the parent from the denominator.',
            body: type === 'reciprocal'
              ? `The denominator is to the first power, so the parent is $$y=\\frac{1}{x}$$`
              : `The denominator is squared, so the parent is $$y=\\frac{1}{x^2}$$`,
          },
          {
            title: 'Read the asymptotes from the transformations.',
            body: `The denominator is zero at $x=${h}$, so the vertical asymptote is $${h === 0 ? 'x=0' : `x=${h}`}$. The value added outside is $${k}$, so the horizontal asymptote is $${k === 0 ? 'y=0' : `y=${k}`}$.`,
          },
        ],
        'The number subtracted inside the fraction shifts the vertical asymptote. The number added outside shifts the horizontal asymptote.',
        1,
      );
    },
  },
  {
    id: 'ratgraph-point-map',
    make: (hard = false) => {
      if (hard) {
        const type = pick(['reciprocal', 'reciprocal-square'] as const);
        const a = pick([-3, -2, -1, 1, 2, 3]);
        const h = rint(-4, 4);
        const k = rint(-4, 4);
        const fLatex = ratTransformLatex(a, h, k, type);
        const denom = type === 'reciprocal' ? 2 : 4;
        const y0 = fracLatex(1, denom);
        const imageX = 2 + h;
        const imageYNum = a + k * denom;
        const imageY = imageYNum / denom;
        const imageYDisplay = fracLatex(imageYNum, denom);
        const hPart = h === 0 ? '' : h > 0 ? ` + ${h}` : ` - ${Math.abs(h)}`;
        return makeDraft(
          `The graph of $f(x)=${fLatex}$ is a transformation of ${parentLabel(type)}. The point $(2, ${y0})$ lies on the parent graph. Find its image on the graph of $f$.`,
          [
            numberField('x', imageX, { label: 'Image x-coordinate' }),
            numberField('y', imageY, { label: 'Image y-coordinate', answerDisplay: imageYDisplay }),
          ],
          [
            {
              title: 'Apply the transformation rule.',
              body: `For $f(x)=\\frac{a}{(x-h)^n}+k$, each parent point maps by $$(x,y)\\longmapsto(x+h,\\;ay+k)$$`,
            },
            {
              title: `Substitute the parent point $(2, ${y0})$.`,
              body: `$$(2, ${y0})\\longmapsto(2${hPart},\\;${a}\\left(${y0}\\right)+(${k}))=(${imageX}, ${imageYDisplay})$$`,
            },
          ],
          'The horizontal shift changes x. The vertical stretch and vertical shift change y. Multiply by a before adding k.',
          3,
        );
      }
      const type = pick(['reciprocal', 'reciprocal-square'] as const);
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const h = rint(-4, 4);
      const k = rint(-4, 4);
      const fLatex = ratTransformLatex(a, h, k, type);
      const imageX = 1 + h;
      const imageY = a + k;
      return makeDraft(
        `The graph of $f(x)=${fLatex}$ is a transformation of $${parentLabel(type).slice(1, -1)}$. The point $(1,1)$ lies on the parent graph. Find its image on the graph of $f$.`,
        [
          numberField('x', imageX, { label: 'Image x-coordinate' }),
          numberField('y', imageY, { label: 'Image y-coordinate' }),
        ],
        [
          {
            title: 'Apply the transformation rule.',
            body: `For $f(x)=\\frac{a}{(x-h)^n}+k$, each parent point maps by $$(x,y)\\longmapsto(x+h,\\;ay+k)$$`,
          },
          {
            title: 'Substitute the parent point (1, 1).',
            body: `$$(1,1)\\longmapsto(1+${h},\\;${a}(1)+${k})=(${imageX},${imageY})$$`,
          },
        ],
        'The horizontal shift changes x. The vertical stretch and vertical shift change y. Stretch before you shift.',
        2,
      );
    },
  },
  {
    id: 'ratgraph-equation-choice',
    make: (hard = false) => {
      if (hard) {
        const type = pick(['reciprocal', 'reciprocal-square'] as const);
        const h = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const k = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const a = pick([-3, -2, -1, 1, 2, 3].filter((value) => value !== -k));
        const x0 = h + 1;
        const y0 = a + k;
        const correct = `$y=${ratTransformLatex(a, h, k, type)}$`;
        const wrongA = `$y=${ratTransformLatex(-a, h, k, type)}$`;
        const wrongH = `$y=${ratTransformLatex(a, -h, k, type)}$`;
        const wrongK = `$y=${ratTransformLatex(a, h, -k, type)}$`;
        const feedback = {
          [wrongA]: 'Check the sign of a. Substitute the given point into the general form and solve for a.',
          [wrongH]: 'The denominator must be zero at x = h. Check the sign inside the parentheses.',
          [wrongK]: 'The horizontal asymptote is y = k, so k is added outside the fraction.',
        };
        const outside = k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
        const general =
          type === 'reciprocal'
            ? `a\\frac{1}{${shiftPart(h)}}${outside}`
            : `a\\frac{1}{(${shiftPart(h)})^2}${outside}`;
        return makeDraft(
          `A rational function has vertical asymptote $x=${h}$, horizontal asymptote $y=${k}$, and passes through $(${x0}, ${y0})$. Its graph is a transformation of ${parentLabel(type)}. Which equation matches?`,
          [
            {
              ...fieldFromLabels('equation', correct, [wrongA, wrongH, wrongK], feedback),
              label: 'Equation',
            },
          ],
          [
            {
              title: 'Start with the general transformation.',
              body: `The vertical asymptote $x=${h}$ shifts the denominator, and the horizontal asymptote $y=${k}$ adds $${k}$ outside. $$y=${general}$$`,
            },
            {
              title: 'Use the given point to find a.',
              body: `Substitute $(${x0}, ${y0})$. Since $x-h=1$, the fraction is $a/1=a$. $$${y0}=a+(${k})\\quad\\Longrightarrow\\quad a=${a}$$`,
            },
            {
              title: 'Write the equation.',
              body: `Substitute $a=${a}$, $h=${h}$, and $k=${k}$: $$y=${ratTransformLatex(a, h, k, type)}$$`,
            },
          ],
          'Find a from the extra point after placing the asymptotes. The horizontal shift goes with x, and the vertical shift is added outside.',
          3,
        );
      }
      const type = pick(['reciprocal', 'reciprocal-square'] as const);
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const h = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const k = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const correct = `$y=${ratTransformLatex(a, h, k, type)}$`;
      const wrongH = `$y=${ratTransformLatex(a, -h, k, type)}$`;
      const wrongK = `$y=${ratTransformLatex(a, h, -k, type)}$`;
      const wrongA = `$y=${ratTransformLatex(-a, h, k, type)}$`;
      const feedback = {
        [wrongH]: 'The vertical asymptote is at x = h, so the denominator must be zero at h. Check the sign inside the denominator.',
        [wrongK]: 'The horizontal asymptote is y = k, so the number added outside the fraction must be k.',
        [wrongA]: 'The vertical scale factor a has the wrong sign. Check the sign in front of the fraction.',
      };
      return makeDraft(
        `A rational function has vertical asymptote $x=${h}$ and horizontal asymptote $y=${k}$. Its graph is a transformation of $${parentLabel(type).slice(1, -1)}$ with vertical scale factor $${a}$. Which equation matches?`,
        [
          {
            ...fieldFromLabels('equation', correct, [wrongH, wrongK, wrongA], feedback),
            label: 'Equation',
          },
        ],
        [
          {
            title: 'Start from the parent function.',
            body: type === 'reciprocal'
              ? `The parent is $y=\\frac{1}{x}$.`
              : `The parent is $y=\\frac{1}{x^2}$.`,
          },
          {
            title: 'Apply the scale factor and both shifts.',
            body: `The scale factor $${a}$ multiplies the fraction. The vertical asymptote at $x=${h}$ shifts the denominator horizontally, and the horizontal asymptote at $y=${k}$ adds $${k}$ outside. $$y=${ratTransformLatex(a, h, k, type)}$$`,
          },
        ],
        'The factor (x − h) shifts the vertical asymptote to x = h. The number added outside shifts the horizontal asymptote to y = k.',
        2,
      );
    },
  },
  {
    id: 'ratgraph-near-va',
    make: (hard = false) => {
      if (hard) {
        const c = pick([-3, -2, -1, 1, 2, 3]);
        const a = pick([-2, -1, 1, 2]);
        const h = rint(-4, 4);
        const b = c - a * h;
        const side = pick(['left', 'right'] as const);
        const denomSign = side === 'right' ? 'positive' : 'negative';
        const goesPositive = (c > 0) === (side === 'right');
        const correct = goesPositive ? '$+\\infty$' : '$-\\infty$';
        const opposite = goesPositive ? '$-\\infty$' : '$+\\infty$';
        const candidates = ['$+\\infty$', '$-\\infty$', '$0$', `$${a}$`].filter(
          (label) => label !== correct,
        );
        const feedback: Record<string, string> = {
          [opposite]:
            'Check the sign of the numerator at x = h and the sign of the denominator on this side of h.',
          '$0$':
            'Near the vertical asymptote the denominator is close to zero while the numerator is close to a nonzero number, so the quotient grows without bound.',
          [`$${a}$`]:
            'The quotient of leading coefficients gives the horizontal asymptote, not the behavior near the vertical asymptote.',
        };
        return makeDraft(
          `For $f(x)=\\frac{${linearLatex(a, b)}}{${linearFactor(h)}}$, as $x\\to ${h}^{${side === 'right' ? '+' : '-'}}$, what does $f(x)$ approach?`,
          [
            {
              ...fieldFromLabels('limit', correct, candidates, feedback),
              label: 'Behavior near the vertical asymptote',
            },
          ],
          [
            {
              title: 'Evaluate the numerator at x = h.',
              body: `$$${a}(${h})+(${b})=${c}$$The numerator approaches a nonzero value, while the denominator approaches 0.`,
            },
            {
              title: 'Track the sign of the denominator.',
              body:
                side === 'right'
                  ? `For $x>${h}$ and close to ${h}, the factor $${shiftPart(h)}$ is positive, so the denominator is positive and close to 0.`
                  : `For $x<${h}$ and close to ${h}, the factor $${shiftPart(h)}$ is negative, so the denominator is negative and close to 0.`,
            },
            {
              title: 'Combine the signs.',
              body: `The numerator is ${c > 0 ? 'positive' : 'negative'} and the denominator is ${denomSign}. The quotient is ${goesPositive ? 'positive' : 'negative'} with growing magnitude. $$f(x)\\to${correct.replaceAll('$', '')}$$`,
            },
          ],
          'Near a vertical asymptote, evaluate the numerator at x = h and check the sign of the denominator on the given side.',
          3,
        );
      }
      const type = pick(['reciprocal', 'reciprocal-square'] as const);
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const h = rint(-4, 4);
      const k = rintNot(-4, 4);
      const fLatex = ratTransformLatex(a, h, k, type);
      const side =
        type === 'reciprocal-square' ? 'either' : pick(['left', 'right'] as const);
      const sideMath =
        side === 'either'
          ? `x\\to ${h}\\text{ from either side}`
          : side === 'right'
            ? `x\\to ${h}^{+}`
            : `x\\to ${h}^{-}`;
      const goesPositive =
        type === 'reciprocal-square'
          ? a > 0
          : side === 'right'
            ? a > 0
            : a < 0;
      const correct = goesPositive ? '$+\\infty$' : '$-\\infty$';
      const candidates = ['$+\\infty$', '$-\\infty$', '$0$', `$${k}$`].filter(
        (label) => label !== correct,
      );
      const opposite = goesPositive ? '$-\\infty$' : '$+\\infty$';
      const feedback: Record<string, string> = {
        [opposite]: 'Check the sign of a and whether the factor is squared. For 1/x, the two sides go in opposite directions.',
        '$0$': 'This is the behavior near the vertical asymptote, not far away. The numerator stays near a as x approaches h.',
        [`$${k}$`]: 'The horizontal asymptote controls far-away behavior. Near the vertical asymptote, the denominator is close to zero.',
      };
      const signExplanation =
        type === 'reciprocal-square'
          ? `Because the denominator is squared, it is positive on both sides of $x=${h}$. The sign of the outputs matches the sign of $a=${a}$.`
          : side === 'right'
            ? `To the right of $x=${h}$, the denominator is positive and close to 0. The sign of the outputs matches the sign of $a=${a}$.`
            : `To the left of $x=${h}$, the denominator is negative and close to 0. The sign of the outputs is opposite the sign of $a=${a}$.`;
      return makeDraft(
        `For $f(x)=${fLatex}$, as $${sideMath}$, what does $f(x)$ approach?`,
        [
          {
            ...fieldFromLabels('limit', correct, candidates, feedback),
            label: 'Behavior near the vertical asymptote',
          },
        ],
        [
          {
            title: 'Look at the denominator near the vertical asymptote.',
            body: `The denominator goes to 0 as $x\\to ${h}$, so the fraction grows without bound in magnitude.`,
          },
          {
            title: 'Use the sign to choose +∞ or −∞.',
            body: `${signExplanation} $$f(x)\\to${correct.replaceAll('$', '')}$$`,
          },
        ],
        'For an odd parent like 1/x, the two sides of the vertical asymptote go in opposite directions. For 1/x², both sides go the same way.',
        2,
      );
    },
  },
  {
    id: 'ratgraph-match',
    make: (hard = false) => {
      if (hard) {
        const type = pick(['reciprocal', 'reciprocal-square'] as const);
        const a = pick([-2, -1, 1, 2]);
        const h = pick([-2, -1, 1, 2]);
        const k = pick([-2, -1, 1, 2]);
        const correct: RationalGraphSpec = { type, a, h, k };
        const nearH: RationalGraphSpec = { ...correct, h: h > 0 ? h - 1 : h + 1 };
        const nearK: RationalGraphSpec = { ...correct, k: k > 0 ? k - 1 : k + 1 };
        const wrongType: RationalGraphSpec = {
          ...correct,
          type: type === 'reciprocal' ? 'reciprocal-square' : 'reciprocal',
        };
        const distractors = [
          {
            spec: nearH,
            feedback: 'Check the vertical asymptote. It sits one unit away from the x-value in the correct graph.',
          },
          {
            spec: nearK,
            feedback: 'Check the horizontal asymptote. It sits one unit away from the y-value in the correct graph.',
          },
          {
            spec: wrongType,
            feedback:
              'This uses the other parent shape. y = 1/x has branches on opposite sides of its asymptote; y = 1/x² has both branches going the same way.',
          },
        ];
        return makeDraft(
          `Which graph shows $f(x)=${ratTransformLatex(a, h, k, type)}$?`,
          [
            {
              ...graphField('graph', correct, distractors),
              label: 'Graph',
            },
          ],
          [
            {
              title: 'Identify the parent and the asymptotes.',
              body: `The parent is $${parentLabel(type).slice(1, -1)}$. The vertical asymptote is $${h === 0 ? 'x=0' : `x=${h}`}$ and the horizontal asymptote is $${k === 0 ? 'y=0' : `y=${k}`}$.`,
            },
            {
              title: 'Check the direction of the branches.',
              body:
                type === 'reciprocal'
                  ? `The branches sit on opposite sides of the vertical asymptote. Because $a=${a}$ is ${a > 0 ? 'positive' : 'negative'}, the right branch goes ${a > 0 ? 'up' : 'down'} and the left branch goes ${a > 0 ? 'down' : 'up'}.`
                  : `Both branches move in the same direction. Because $a=${a}$ is ${a > 0 ? 'positive' : 'negative'}, both branches go ${a > 0 ? 'up' : 'down'} from the horizontal asymptote.`,
            },
          ],
          'Read the asymptotes exactly. The parent shape and the sign of a decide how the branches sit.',
          3,
        );
      }
      const type = pick(['reciprocal', 'reciprocal-square'] as const);
      const a = pick([-2, -1, 1, 2]);
      const h = pick([-2, -1, 1, 2]);
      const k = pick([-2, -1, 1, 2]);
      const correct: RationalGraphSpec = { type, a, h, k };
      const wrongType: RationalGraphSpec = {
        type: type === 'reciprocal' ? 'reciprocal-square' : 'reciprocal',
        a,
        h,
        k,
      };
      const wrongSign: RationalGraphSpec = { ...correct, a: -a };
      const otherH = pick([-2, -1, 1, 2].filter((value) => value !== h));
      const wrongShift: RationalGraphSpec = { ...correct, h: otherH };
      const distractors = [
        {
          spec: wrongType,
          feedback:
            'This uses the other parent shape. y = 1/x has branches on opposite sides of its asymptote; y = 1/x² has both branches going the same way.',
        },
        {
          spec: wrongSign,
          feedback: 'Check the sign of a. A negative a reflects the parent across its horizontal asymptote.',
        },
        {
          spec: wrongShift,
          feedback: 'Check the vertical asymptote. It is at x = h, the value that makes the denominator zero.',
        },
      ];
      return makeDraft(
        `Which graph shows $f(x)=${ratTransformLatex(a, h, k, type)}$?`,
        [
          {
            ...graphField('graph', correct, distractors),
            label: 'Graph',
          },
        ],
        [
          {
            title: 'Identify the parent and the asymptotes.',
            body: `The parent is $${parentLabel(type).slice(1, -1)}$. The vertical asymptote is $${h === 0 ? 'x=0' : `x=${h}`}$ and the horizontal asymptote is $${k === 0 ? 'y=0' : `y=${k}`}$.`,
          },
          {
            title: 'Check the direction of the branches.',
            body: type === 'reciprocal'
              ? `The branches sit on opposite sides of the vertical asymptote. Because $a=${a}$ is ${a > 0 ? 'positive' : 'negative'}, the right branch goes ${a > 0 ? 'up' : 'down'} and the left branch goes ${a > 0 ? 'down' : 'up'}.`
              : `Both branches move in the same direction. Because $a=${a}$ is ${a > 0 ? 'positive' : 'negative'}, both branches go ${a > 0 ? 'up' : 'down'} from the horizontal asymptote.`,
          },
        ],
        'Check three things: the asymptotes, the parent shape (odd or even), and the sign of a.',
        3,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Rational expression operations                                             */
/* -------------------------------------------------------------------------- */

const expressionGenerators: Generator[] = [
  {
    id: 'ratexpr-simplify',
    make: (hard = false) => {
      if (hard) {
        const [A, B, C] = shuffle(rangeFive(-5, 5)).slice(0, 3);
        const numPoly = polyLatex(
          [
            { c: 2, e: 2 },
            { c: -2 * (A + B), e: 1 },
            { c: 2 * A * B, e: 0 },
          ],
          'x',
        );
        const denPoly = polyLatex(
          [
            { c: 3, e: 2 },
            { c: -3 * (A + C), e: 1 },
            { c: 3 * A * C, e: 0 },
          ],
          'x',
        );
        const correct = `$\\frac{2${linearFactor(B)}}{3${linearFactor(C)}}$`;
        const dWrongCancel = `$\\frac{2${linearFactor(A)}}{3${linearFactor(C)}}$`;
        const dWrongDenom = `$\\frac{2${linearFactor(B)}}{3${linearFactor(A)}}$`;
        const dReciprocal = `$\\frac{3${linearFactor(C)}}{2${linearFactor(B)}}$`;
        const feedback = {
          [dWrongCancel]:
            'Cancel the common factor (x − A) from both polynomials. The remaining numerator factor is (x − B).',
          [dWrongDenom]:
            'Check which factor was common to both the numerator and denominator. The factor (x − A) cancels.',
          [dReciprocal]:
            'The remaining factors stay in the numerator and denominator; do not flip the fraction.',
        };
        return makeDraft(
          `Simplify and choose the equivalent expression: $$\\frac{${numPoly}}{${denPoly}}$$`,
          [
            {
              ...fieldFromLabels(
                'expression',
                correct,
                [dWrongCancel, dWrongDenom, dReciprocal],
                feedback,
              ),
              label: 'Simplified expression',
            },
          ],
          [
            {
              title: 'Factor the leading constants and each quadratic.',
              body: `$$\\frac{2${linearFactor(A)}${linearFactor(B)}}{3${linearFactor(A)}${linearFactor(C)}}$$`,
            },
            {
              title: 'Cancel the common factor.',
              body: `The factor $${linearFactor(A)}$ cancels, with $x\\ne ${A}$. The constants 2 and 3 do not cancel. $$\\frac{2${linearFactor(B)}}{3${linearFactor(C)}}$$`,
            },
          ],
          'Cancel common factors, not common terms. Factor out the leading constants separately, and leave the remaining constants in the fraction.',
          3,
        );
      }
      const [A, B, C] = shuffle(rangeFive(-5, 5)).slice(0, 3);
      const numPoly = polyLatex(
        [
          { c: 1, e: 2 },
          { c: -(A + B), e: 1 },
          { c: A * B, e: 0 },
        ],
        'x',
      );
      const denPoly = polyLatex(
        [
          { c: 1, e: 2 },
          { c: -(A + C), e: 1 },
          { c: A * C, e: 0 },
        ],
        'x',
      );
      const correct = `$\\frac{${linearFactor(B)}}{${linearFactor(C)}}$`;
      const dWrongCancel = `$\\frac{${linearFactor(A)}}{${linearFactor(C)}}$`;
      const dWrongDenom = `$\\frac{${linearFactor(B)}}{${linearFactor(A)}}$`;
      const dReciprocal = `$\\frac{${linearFactor(C)}}{${linearFactor(B)}}$`;
      const feedback = {
        [dWrongCancel]: 'Cancel only the common factor, then read what remains in the numerator and denominator.',
        [dWrongDenom]: 'Check which factor was common to both the numerator and denominator. The factor (x − A) cancels.',
        [dReciprocal]: 'The remaining factors are in the numerator and denominator, not flipped. Simplify (x − B)/(x − C).',
      };
      return makeDraft(
        `Simplify and choose the equivalent expression: $$\\frac{${numPoly}}{${denPoly}}$$`,
        [
          {
            ...fieldFromLabels(
              'expression',
              correct,
              [dWrongCancel, dWrongDenom, dReciprocal],
              feedback,
            ),
            label: 'Simplified expression',
          },
        ],
        [
          {
            title: 'Factor the numerator and denominator.',
            body: `$$\\frac{${linearFactor(A)}${linearFactor(B)}}{${linearFactor(A)}${linearFactor(C)}}$$`,
          },
          {
            title: 'Cancel the common factor.',
            body: `The common factor $${linearFactor(A)}$ cancels, with $x\\ne ${A}$. $$\\frac{${linearFactor(B)}}{${linearFactor(C)}}$$`,
          },
        ],
        'Cancel common factors, not common terms. You cannot cancel the x² terms or individual x terms.',
        1,
      );
    },
  },
  {
    id: 'ratexpr-multiply',
    make: (hard = false) => {
      if (hard) {
        const a = rint(1, 5);
        const allowed = rangeFive(-5, 5).filter(
          (value) => value !== 0 && value !== a && value !== -a,
        );
        const c = pick(allowed);
        const correct = `$\\frac{${linearFactor(-a)}}{${linearFactor(c)}}$`;
        const dWrongDenom = `$\\frac{${linearFactor(-a)}}{${linearFactor(-c)}}$`;
        const dWrongNum = `$\\frac{${linearFactor(a)}}{${linearFactor(c)}}$`;
        const dReciprocal = `$\\frac{${linearFactor(c)}}{${linearFactor(-a)}}$`;
        const feedback = {
          [dWrongDenom]:
            'Check which factor canceled. x + c cancels with the numerator x + c, leaving x − c in the denominator.',
          [dWrongNum]:
            'x − a cancels with the numerator factor x − a. The remaining numerator factor is x + a.',
          [dReciprocal]:
            'After canceling, the remaining numerator factor is x + a and the remaining denominator factor is x − c.',
        };
        return makeDraft(
          `Multiply and simplify: $$\\frac{x^2-${a * a}}{x^2-${c * c}}\\cdot\\frac{${linearFactor(-c)}}{${linearFactor(a)}}$$`,
          [
            {
              ...fieldFromLabels(
                'expression',
                correct,
                [dWrongDenom, dWrongNum, dReciprocal],
                feedback,
              ),
              label: 'Simplified expression',
            },
          ],
          [
            {
              title: 'Factor both differences of squares.',
              body: `$$\\frac{${linearFactor(a)}${linearFactor(-a)}}{${linearFactor(c)}${linearFactor(-c)}}\\cdot\\frac{${linearFactor(-c)}}{${linearFactor(a)}}$$`,
            },
            {
              title: 'Cancel the common factors.',
              body: `Cancel $${linearFactor(a)}$ and $${linearFactor(-c)}$. $$\\frac{${linearFactor(-a)}}{${linearFactor(c)}}$$`,
            },
          ],
          'Factor both denominators before multiplying. Cancel matching factors across the numerators and denominators.',
          3,
        );
      }
      const a = rint(1, 5);
      let c = rint(-5, 5);
      while (c === a || c === -a) c = rint(-5, 5);
      const k = rint(2, 5);
      const xPlusA = linearFactor(-a);
      const xMinusA = linearFactor(a);
      const xPlusC = linearFactor(-c);
      const correct = `$\\frac{${k}}{${xPlusC}}$`;
      const dLeftExtra = `$\\frac{${k}${xPlusA}}{${xPlusC}}$`;
      const dWrongFactor = `$\\frac{${k}}{${xMinusA}}$`;
      const dWrongNumerator = `$\\frac{${k}${xMinusA}}{${xPlusC}}$`;
      const feedback = {
        [dLeftExtra]: 'After factoring, cancel both common factors. The factor (x + a) cancels with the denominator x² − a², and (x − a) cancels too.',
        [dWrongFactor]: 'The denominator left after canceling is x + c, not x − a.',
        [dWrongNumerator]: 'The remaining numerator is just k. Both (x + a) and (x − a) cancel.',
      };
      return makeDraft(
        `Multiply and simplify: $$\\frac{${k}${xPlusA}}{x^2-${a * a}}\\cdot\\frac{${xMinusA}}{${xPlusC}}$$`,
        [
          {
            ...fieldFromLabels(
              'expression',
              correct,
              [dLeftExtra, dWrongFactor, dWrongNumerator],
              feedback,
            ),
            label: 'Simplified expression',
          },
        ],
        [
          {
            title: 'Factor x² − a².',
            body: `$$\\frac{${k}${xPlusA}}{${xMinusA}${xPlusA}}\\cdot\\frac{${xMinusA}}{${xPlusC}}$$`,
          },
          {
            title: 'Cancel the common factors.',
            body: `Cancel $${xPlusA}$ and $${xMinusA}$. $$\\frac{${k}}{${xPlusC}}$$`,
          },
        ],
        'Factor before multiplying. Cancel factors across numerators and denominators, then multiply what remains.',
        2,
      );
    },
  },
  {
    id: 'ratexpr-divide',
    make: (hard = false) => {
      if (hard) {
        const a = rint(1, 5);
        const allowed = rangeFive(-5, 5).filter(
          (value) => value !== 0 && value !== a && value !== -a,
        );
        const b = pick(allowed);
        const correct = `$\\frac{${linearFactor(-a)}}{2${linearFactor(-b)}}$`;
        const dCoef = `$\\frac{2${linearFactor(-a)}}{${linearFactor(-b)}}$`;
        const dSign = `$\\frac{${linearFactor(a)}}{2${linearFactor(-b)}}$`;
        const dDenom = `$\\frac{${linearFactor(-a)}}{2${linearFactor(b)}}$`;
        const feedback = {
          [dCoef]: 'Divide the leading constants too: 2/4 simplifies to 1/2.',
          [dSign]:
            'x² − a² factors as (x − a)(x + a). After canceling x − a, the numerator keeps x + a.',
          [dDenom]:
            'Check the denominator factor after flipping and canceling. It is x + b, not x − b.',
        };
        return makeDraft(
          `Divide and simplify: $$\\frac{2x^2-${2 * a * a}}{x^2-${b * b}}\\div\\frac{4${linearFactor(a)}}{${linearFactor(b)}}$$`,
          [
            {
              ...fieldFromLabels('expression', correct, [dCoef, dSign, dDenom], feedback),
              label: 'Simplified expression',
            },
          ],
          [
            {
              title: 'Multiply by the reciprocal of the second fraction.',
              body: `$$\\frac{2(x^2-${a * a})}{x^2-${b * b}}\\cdot\\frac{${linearFactor(b)}}{4${linearFactor(a)}}$$`,
            },
            {
              title: 'Factor, cancel, and reduce the constants.',
              body: `$$\\frac{2${linearFactor(a)}${linearFactor(-a)}}{${linearFactor(b)}${linearFactor(-b)}}\\cdot\\frac{${linearFactor(b)}}{4${linearFactor(a)}}=${correct.replaceAll('$', '')}$$Cancel $${linearFactor(a)}$ and $${linearFactor(b)}$; then $2/4=1/2$.`,
            },
          ],
          'Flip the second fraction, factor both differences of squares, cancel common factors, and reduce the leading constants.',
          3,
        );
      }
      const a = rint(1, 5);
      const allowed = rangeFive(-5, 5).filter(
        (value) => value !== 0 && value !== a && value !== -a,
      );
      const [b, c] = shuffle(allowed).slice(0, 2);
      const xPlusA = linearFactor(-a);
      const xMinusA = linearFactor(a);
      const xPlusB = linearFactor(-b);
      const xPlusC = linearFactor(-c);
      const xMinusC = linearFactor(c);
      const correct = `$\\frac{${xPlusA}${xPlusC}}{${xPlusB}}$`;
      const dSign = `$\\frac{${xMinusA}${xPlusC}}{${xPlusB}}$`;
      const dPlacement = `$\\frac{${xPlusA}${xPlusB}}{${xPlusC}}$`;
      const dC = `$\\frac{${xPlusA}${xMinusC}}{${xPlusB}}$`;
      const feedback = {
        [dSign]: 'x² − a² factors as (x − a)(x + a). After you cancel x − a, the numerator has x + a.',
        [dPlacement]: 'After you flip the second fraction, x + c is in the numerator and x + b stays in the denominator.',
        [dC]: 'x + c is already a factor of the reciprocal. Keep its sign.',
      };
      return makeDraft(
        `Divide and simplify: $$\\frac{x^2-${a * a}}{${xPlusB}}\\div\\frac{${xMinusA}}{${xPlusC}}$$`,
        [
          {
            ...fieldFromLabels(
              'expression',
              correct,
              [dSign, dPlacement, dC],
              feedback,
            ),
            label: 'Simplified expression',
          },
        ],
        [
          {
            title: 'Multiply by the reciprocal of the second fraction.',
            body: `$$\\frac{x^2-${a * a}}{${xPlusB}}\\cdot\\frac{${xPlusC}}{${xMinusA}}$$`,
          },
          {
            title: 'Factor and cancel.',
            body: `$$\\frac{${xMinusA}${xPlusA}}{${xPlusB}}\\cdot\\frac{${xPlusC}}{${xMinusA}}=\\frac{${xPlusA}${xPlusC}}{${xPlusB}}$$`,
          },
        ],
        'Dividing by a fraction means multiplying by its reciprocal. Flip the second fraction before factoring and canceling.',
        2,
      );
    },
  },
  {
    id: 'ratexpr-addsub',
    make: (hard = false) => {
      if (hard) {
        const r = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const a = rintNot(-5, 5);
        const b = rint(1, 5);
        const denom = `x^2-${r * r}`;
        const correct = `$\\frac{${linearLatex(a, a * r - b)}}{${denom}}$`;
        const dCommon = `$\\frac{${linearLatex(a, -b)}}{${denom}}$`;
        const dSign = `$\\frac{${linearLatex(a, a * r + b)}}{${denom}}$`;
        const dStraight = `$\\frac{${a - b}}{${denom}}$`;
        const dDenom = `$\\frac{${linearLatex(a, a * r - b)}}{x^2+${r * r}}$`;
        const feedback = {
          [dCommon]:
            'Multiply the first fraction by (x + r)/(x + r) before subtracting. The LCD is (x − r)(x + r).',
          [dSign]:
            'Subtract b from the entire rewritten numerator. Distribute the negative sign through b.',
          [dStraight]:
            'The denominators are not alike. Rewrite a/(x − r) with denominator x² − r² first.',
          [dDenom]:
            'x² − r² factors as (x − r)(x + r). A sum of squares x² + r² does not factor that way.',
        };
        return makeDraft(
          `Subtract and simplify: $$\\frac{${a}}{${linearFactor(r)}} - \\frac{${b}}{${denom}}$$`,
          [
            {
              ...fieldFromLabels(
                'expression',
                correct,
                [dCommon, dSign, dStraight, dDenom],
                feedback,
              ),
              label: 'Simplified expression',
            },
          ],
          [
            {
              title: 'Factor the second denominator and find the LCD.',
              body: `$$${denom}=${linearFactor(r)}${linearFactor(-r)}$$The LCD is $${denom}$. Multiply the first fraction by $\\frac{${linearFactor(-r)}}{${linearFactor(-r)}}$.`,
            },
            {
              title: 'Rewrite and combine the numerators.',
              body: `$$\\frac{${a}${linearFactor(-r)}}{${denom}}-\\frac{${b}}{${denom}}=\\frac{${linearLatex(a, a * r)}-(${b})}{${denom}}$$`,
            },
            {
              title: 'Simplify the numerator.',
              body: `$$\\frac{${linearLatex(a, a * r - b)}}{${denom}}$$`,
            },
          ],
          'Build the LCD (x − r)(x + r) first. Multiply the entire numerator by the missing factor before subtracting.',
          3,
        );
      }
      const [r, s] = shuffle(rangeFive(-5, 5)).slice(0, 2);
      const a = rintNot(-5, 5);
      const b = rintNot(-5, 5);
      const op = pick(['+', '-'] as const);
      const numTerms =
        op === '+'
          ? [
              { c: a + b, e: 1 },
              { c: -(a * s + b * r), e: 0 },
            ]
          : [
              { c: a - b, e: 1 },
              { c: b * r - a * s, e: 0 },
            ];
      const numPoly = polyLatex(numTerms, 'x');
      const denom = `${linearFactor(r)}${linearFactor(s)}`;
      const correct = `$\\frac{${numPoly}}{${denom}}$`;
      const straightNum = op === '+' ? a + b : a - b;
      const straightDen = polyLatex(
        [
          { c: 2, e: 1 },
          { c: -(r + s), e: 0 },
        ],
        'x',
      );
      const dStraight = `$\\frac{${straightNum}}{${straightDen}}$`;
      const oppositeNumTerms =
        op === '+'
          ? [
              { c: a - b, e: 1 },
              { c: b * r - a * s, e: 0 },
            ]
          : [
              { c: a + b, e: 1 },
              { c: -(a * s + b * r), e: 0 },
            ];
      const dSign = `$\\frac{${polyLatex(oppositeNumTerms, 'x')}}{${denom}}$`;
      const dDenom = `$\\frac{${numPoly}}{${linearFactor(-r)}${linearFactor(-s)}}$`;
      const feedback = {
        [dStraight]: 'You cannot add or subtract denominators. Rewrite each fraction with the LCD (x − r)(x − s).',
        [dSign]: op === '+'
          ? 'Distribute the addition carefully and combine like terms in the numerator.'
          : 'Subtract every term of the second numerator. Distribute the negative sign across both terms.',
        [dDenom]: 'The denominator factors keep the same signs as in the original denominators when you build the LCD.',
      };
      const label = op === '+' ? 'Add and simplify' : 'Subtract and simplify';
      return makeDraft(
        `${label}: $$\\frac{${a}}{${linearFactor(r)}} ${op} \\frac{${b}}{${linearFactor(s)}}$$`,
        [
          {
            ...fieldFromLabels(
              'expression',
              correct,
              [dStraight, dSign, dDenom],
              feedback,
            ),
            label: 'Simplified expression',
          },
        ],
        [
          {
            title: 'Build the least common denominator.',
            body: `The LCD is $${denom}$. Rewrite each fraction: $$\\frac{${a}${linearFactor(s)}}{${denom}} ${op} \\frac{${b}${linearFactor(r)}}{${denom}}$$`,
          },
          {
            title: 'Combine the numerators.',
            body: `$$${numPoly}$$Place the result over the LCD: $$\\frac{${numPoly}}{${denom}}$$`,
          },
        ],
        op === '+'
          ? 'You need a common denominator before adding. Combine only the numerators and keep the common denominator.'
          : 'Subtract every term of the second numerator. Distribute the negative sign across the whole numerator.',
        2,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Rational equations and inequalities                                        */
/* -------------------------------------------------------------------------- */

type Rel = '<' | '<=' | '>' | '>=';
const RELS: Rel[] = ['<', '<=', '>', '>='];

const equationGenerators: Generator[] = [
  {
    id: 'rateq-linear-solve',
    make: (hard = false) => {
      if (hard) {
        let r = 0;
        let s = 0;
        let v = 0;
        let c2 = 0;
        let guard = 0;
        do {
          guard += 1;
          r = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
          s = pick(rangeFive(-5, 5).filter((value) => value !== r));
          v = pick(
            rangeFive(-6, 6).filter(
              (value) => value !== r && value !== s && value !== s - r,
            ),
          );
          c2 = s - r - v;
        } while (c2 === 0 && guard < 100);
        const K = r * (r - s);
        const secondSign = c2 > 0 ? '+' : '-';
        const secondNum = Math.abs(c2);
        const rhsTex =
          K > 0
            ? `\\frac{${K}}{${linearFactor(r)}${linearFactor(s)}}`
            : `-\\frac{${-K}}{${linearFactor(r)}${linearFactor(s)}}`;
        const poly = polyLatex(
          [
            { c: 1, e: 2 },
            { c: c2 - s, e: 1 },
            { c: -c2 * r - K, e: 0 },
          ],
          'x',
        );
        return makeDraft(
          `Solve and check for extraneous solutions: $$\\frac{x}{${linearFactor(r)}} ${secondSign} \\frac{${secondNum}}{${linearFactor(s)}} = ${rhsTex}$$`,
          [numberField('x', v, { label: 'Valid solution x =' })],
          [
            {
              title: 'State the restrictions and multiply by the LCD.',
              body: `The LCD is $${linearFactor(r)}${linearFactor(s)}$, with $x\\ne ${r}$ and $x\\ne ${s}$. Multiply every term: $$x${linearFactor(s)} ${secondSign} ${secondNum}${linearFactor(r)}=${K}$$`,
            },
            {
              title: 'Expand and factor the resulting quadratic.',
              body: `$$${poly}=0\\quad\\Longrightarrow\\quad ${linearFactor(r)}${linearFactor(v)}=0$$`,
            },
            {
              title: 'Check both candidates against the restrictions.',
              body: `The candidates are $x=${r}$ and $x=${v}$. Because $x=${r}$ makes the original denominator zero, it is extraneous. The valid solution is $$x=${v}$$`,
            },
          ],
          'Clear the denominators, factor the quadratic, and reject any candidate that makes an original denominator zero.',
          3,
        );
      }
      const [r, s] = shuffle(rangeFive(-5, 5)).slice(0, 2);
      const a = rint(1, 5);
      const b = rint(1, 5);
      let x0 = rint(-6, 6);
      while (x0 === r || x0 === s) x0 = rint(-6, 6);
      const k = a * (x0 - s) + b * (x0 - r);
      const constant = -(a * s + b * r);
      return makeDraft(
        `Solve and check for extraneous solutions: $$\\frac{${a}}{${linearFactor(r)}} + \\frac{${b}}{${linearFactor(s)}} = \\frac{${k}}{${linearFactor(r)}${linearFactor(s)}}$$`,
        [numberField('x', x0, { label: 'Solution x =' })],
        [
          {
            title: 'State the restrictions and multiply by the LCD.',
            body: `The LCD is $${linearFactor(r)}${linearFactor(s)}$, with $x\\ne ${r}$ and $x\\ne ${s}$. Multiply every term: $$${a}${linearFactor(s)}+${b}${linearFactor(r)}=${k}$$`,
          },
          {
            title: 'Expand and solve.',
            body: `$$(${a + b})x+(${constant})=${k}\\quad\\Longrightarrow\\quad x=${x0}$$`,
          },
          {
            title: 'Check the restrictions.',
            body: `The solution $x=${x0}$ does not make either original denominator zero, so it is valid. $$x=${x0}$$`,
          },
        ],
        'Multiply every term by the LCD. After solving, reject any value that makes an original denominator zero.',
        2,
      );
    },
  },
  {
    id: 'rateq-extraneous',
    make: (hard = false) => {
      if (hard) {
        const combos: Array<{ k: number; r: number; v: number; s: number }> = [];
        for (const k of [1, 2]) {
          for (const r of [-4, -3, -2, -1, 1, 2, 3, 4]) {
            for (const v of [-3, -2, -1, 1, 2, 3]) {
              const s = r + (1 + k) * v;
              if (Math.abs(s) <= 9 && s !== 0 && r !== v && s !== r && s !== v) {
                combos.push({ k, r, v, s });
              }
            }
          }
        }
        const { k, r, v, s } = pick(combos);
        const K = r * (r - s);
        const secondNum = k === 1 ? 'x' : `${k}x`;
        const rhsTex =
          K > 0
            ? `\\frac{${K}}{${linearFactor(r)}${linearFactor(s)}}`
            : `-\\frac{${-K}}{${linearFactor(r)}${linearFactor(s)}}`;
        const correct = `$x=${v}$`;
        const candidates = [
          `$x=${r}$`,
          `$x=${r}$ and $x=${v}$`,
          'No solution',
          `$x=${-v}$`,
        ];
        const feedback: Record<string, string> = {
          [`$x=${r}$`]:
            'This value solves the cleared equation, but it makes an original denominator zero. Reject it.',
          [`$x=${r}$ and $x=${v}$`]:
            'One candidate is extraneous. Reject the value that makes an original denominator zero.',
          'No solution':
            'The cleared equation has two candidates. One is excluded, but the other is valid.',
          [`$x=${-v}$`]:
            'Check both candidates in the original denominators. The valid solution has the opposite sign.',
        };
        const poly = polyLatex(
          [
            { c: 1 + k, e: 2 },
            { c: -(s + k * r), e: 1 },
            { c: -K, e: 0 },
          ],
          'x',
        );
        return makeDraft(
          `Solve and check for extraneous solutions: $$\\frac{x}{${linearFactor(r)}} + \\frac{${secondNum}}{${linearFactor(s)}} = ${rhsTex}$$`,
          [
            {
              ...fieldFromLabels('solution', correct, candidates, feedback),
              label: 'Solution',
            },
          ],
          [
            {
              title: 'State the restrictions and multiply by the LCD.',
              body: `The LCD is $${linearFactor(r)}${linearFactor(s)}$, with $x\\ne ${r}$ and $x\\ne ${s}$. Multiply every term: $$x${linearFactor(s)} + ${secondNum}${linearFactor(r)}=${K}$$`,
            },
            {
              title: 'Expand and factor the quadratic.',
              body: `$$${poly}=0\\quad\\Longrightarrow\\quad ${linearFactor(r)}(${k + 1}x ${r - s >= 0 ? '+' : '-'} ${Math.abs(r - s)})=0$$`,
            },
            {
              title: 'Reject the extraneous candidate.',
              body: `The candidates are $x=${r}$ and $x=${v}$. The value $x=${r}$ makes the original denominator zero, so it is extraneous. The solution is $$x=${v}$$`,
            },
          ],
          'A candidate that makes an original denominator zero is extraneous, even if it solves the cleared equation. Check every candidate.',
          3,
        );
      }
      const r = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      const k = pick([-4, -3, -2, 2, 3, 4]);
      const kPart = k > 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
      const correct = `No solution. $x=${r}$ is extraneous.`;
      const candidates = [
        `$x=${r}$`,
        `$x=${-r}$`,
        `All real numbers except $x=${r}$`,
        `$x=${r + 1}$`,
      ];
      const feedback = {
        [`$x=${r}$`]: 'This value solves the cleared equation, but it makes the original denominator zero. Reject it.',
        [`$x=${-r}$`]: 'Check by substituting. The cleared equation gives x = r, not x = −r, and x = r is extraneous.',
        [`All real numbers except $x=${r}$`]: 'Clearing denominators gives the single candidate x = r, and that value is excluded. The equation is not an identity.',
        [`$x=${r + 1}$`]: 'Check by substituting. The cleared equation gives x = r, and that value is extraneous.',
      };
      return makeDraft(
        `Solve and check for extraneous solutions: $$\\frac{x}{${linearFactor(r)}} ${kPart} = \\frac{${r}}{${linearFactor(r)}}$$`,
        [
          {
            ...fieldFromLabels('solution', correct, candidates, feedback),
            label: 'Solution',
          },
        ],
        [
          {
            title: 'State the restriction and multiply by the LCD.',
            body: `The LCD is $${linearFactor(r)}$, and $x\\ne ${r}$. Multiply every term: $$x+(${k})${linearFactor(r)}=${r}$$`,
          },
          {
            title: 'Solve the cleared equation.',
            body: `$$x+(${k})x-(${k * r})=${r}\\quad\\Longrightarrow\\quad (${1 + k})x=${r * (1 + k)}\\quad\\Longrightarrow\\quad x=${r}$$`,
          },
          {
            title: 'Check against the restriction.',
            body: `The only candidate is $x=${r}$, which makes the original denominator zero. Reject it, so there is no solution.`,
          },
        ],
        'A candidate that makes a denominator zero cannot be a solution, even if it solves the cleared equation.',
        3,
      );
    },
  },
  {
    id: 'rateq-inequality',
    make: (hard = false) => {
      if (hard) {
        const [a, b] = shuffle(rangeFive(-5, 5)).slice(0, 2);
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const op = pick(RELS);
        const signFlip = pick([1, -1]);
        const A = pick([2, 3, 4]) * pick([-1, 1]);
        const C = pick([2, 3]) * (signFlip > 0 ? Math.sign(A) : -Math.sign(A));
        const effOp = signFlip < 0 ? flipRel(op) : op;
        const numPoly = polyLatex(
          [
            { c: A, e: 1 },
            { c: -A * a, e: 0 },
          ],
          'x',
        );
        const denPoly = polyLatex(
          [
            { c: C, e: 1 },
            { c: -C * b, e: 0 },
          ],
          'x',
        );
        const openOutside = outsideLabel(lo, hi);
        const closeLo = outsideLeftClosed(lo, hi);
        const closeHi = outsideRightClosed(lo, hi);
        const closedOutside = outsideBothClosed(lo, hi);
        const openInside = insideOpen(lo, hi);
        const closedInside = insideClosed(lo, hi);
        const leftClosedInside = insideLeftClosed(lo, hi);
        const rightClosedInside = insideRightClosed(lo, hi);

        let correct: string;
        let preferred: string[];
        if (effOp === '>') {
          correct = openOutside;
          preferred = [openInside, closedOutside, a < b ? closeLo : closeHi, a < b ? closeHi : closeLo];
        } else if (effOp === '>=') {
          correct = a < b ? closeLo : closeHi;
          preferred = [openOutside, closedOutside, a < b ? closeHi : closeLo, openInside];
        } else if (effOp === '<') {
          correct = openInside;
          preferred = [leftClosedInside, closedInside, openOutside, closedOutside];
        } else {
          correct = a < b ? leftClosedInside : rightClosedInside;
          preferred = [closedInside, openInside, openOutside, closedOutside];
        }
        const all = [
          openOutside,
          closeLo,
          closeHi,
          closedOutside,
          openInside,
          closedInside,
          leftClosedInside,
          rightClosedInside,
        ];
        const candidates: string[] = [];
        for (const label of [...preferred, ...shuffle(all)]) {
          if (label === correct) continue;
          uniquePush(candidates, label);
          if (candidates.length >= 3) break;
        }
        const feedbackAll =
          signFlip < 0
            ? 'The leading coefficients have opposite signs, so the quotient has the opposite sign of (x − a)/(x − b). Flip the inequality sign first. The denominator zero is never allowed; the numerator zero is included only for ≥ or ≤.'
            : 'Check the sign in each interval. The denominator zero is never allowed. The numerator zero is included only for ≥ or ≤.';
        const feedback: Record<string, string> = {};
        for (const candidate of candidates) feedback[candidate] = feedbackAll;
        const stepRule =
          effOp === '>'
            ? 'Choose the intervals where the normalized quotient is positive.'
            : effOp === '>='
              ? 'Choose the outside intervals. Include the numerator zero and exclude the denominator zero.'
              : effOp === '<'
                ? 'Choose the interval between the critical values, with open endpoints.'
                : 'Choose the interval between the critical values. Include the numerator zero and exclude the denominator zero.';
        const signText =
          signFlip < 0
            ? `Because $A/C$ is negative, the quotient has the opposite sign of $\\frac{${linearFactor(a)}}{${linearFactor(b)}}$. Multiplying by a negative flips the inequality: $${relLatex(effOp)}0$.`
            : `Because $A/C$ is positive, the quotient has the same sign as $\\frac{${linearFactor(a)}}{${linearFactor(b)}}$.`;
        return makeDraft(
          `Solve the inequality and choose the solution in interval notation: $$\\frac{${numPoly}}{${denPoly}} ${relLatex(op)} 0$$`,
          [
            {
              ...fieldFromLabels('solution', correct, candidates, feedback),
              label: 'Solution in interval notation',
            },
          ],
          [
            {
              title: 'Find the critical values.',
              body: `Factor the leading coefficients out: $$\\frac{${numPoly}}{${denPoly}}=\\frac{${A}${linearFactor(a)}}{${C}${linearFactor(b)}}$$The numerator is zero at $x=${a}$. The denominator is zero at $x=${b}$, which is excluded.`,
            },
            {
              title: 'Account for the signs of the leading coefficients.',
              body: signText,
            },
            {
              title: 'Make a sign chart and select the intervals.',
              body: `For the normalized quotient, the values are positive for $x<${lo}$ and $x>${hi}$, and negative for $${lo}<x<${hi}$. ${stepRule} $$\\text{Solution: }${correct.replaceAll('$', '')}$$`,
            },
          ],
          'Factor the leading coefficients out first. If the quotient is multiplied by a negative constant, flip the inequality sign. The denominator zero is never included.',
          3,
        );
      }
      const [a, b] = shuffle(rangeFive(-5, 5)).slice(0, 2);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const op = pick(RELS);
      const openOutside = outsideLabel(lo, hi);
      const closeLo = outsideLeftClosed(lo, hi);
      const closeHi = outsideRightClosed(lo, hi);
      const closedOutside = outsideBothClosed(lo, hi);
      const openInside = insideOpen(lo, hi);
      const closedInside = insideClosed(lo, hi);
      const leftClosedInside = insideLeftClosed(lo, hi);
      const rightClosedInside = insideRightClosed(lo, hi);

      let correct: string;
      let preferred: string[];
      if (op === '>') {
        correct = openOutside;
        preferred = [openInside, closedOutside, a < b ? closeLo : closeHi, a < b ? closeHi : closeLo];
      } else if (op === '>=') {
        correct = a < b ? closeLo : closeHi;
        preferred = [openOutside, closedOutside, a < b ? closeHi : closeLo, openInside];
      } else if (op === '<') {
        correct = openInside;
        preferred = [leftClosedInside, closedInside, openOutside, closedOutside];
      } else {
        correct = a < b ? leftClosedInside : rightClosedInside;
        preferred = [closedInside, openInside, openOutside, openInside === correct ? closedOutside : closedOutside];
      }
      const all = [
        openOutside,
        closeLo,
        closeHi,
        closedOutside,
        openInside,
        closedInside,
        leftClosedInside,
        rightClosedInside,
      ];
      const candidates: string[] = [];
      for (const label of [...preferred, ...shuffle(all)]) {
        if (label === correct) continue;
        uniquePush(candidates, label);
        if (candidates.length >= 3) break;
      }
      const feedbackAll =
        'Check the sign in each interval. The denominator zero is never allowed. The numerator zero is included only for ≥ or ≤.';
      const feedback: Record<string, string> = {};
      for (const candidate of candidates) feedback[candidate] = feedbackAll;
      const stepRule =
        op === '>'
          ? 'We need the quotient to be positive. Choose the intervals outside the critical values.'
          : op === '>='
            ? 'We need the quotient to be nonnegative. Choose the outside intervals, include the numerator zero, and exclude the denominator zero.'
            : op === '<'
              ? 'We need the quotient to be negative. Choose the interval between the critical values, with open endpoints.'
              : 'We need the quotient to be nonpositive. Choose the interval between the critical values, include the numerator zero, and exclude the denominator zero.';
      return makeDraft(
        `Solve the inequality and choose the solution in interval notation: $$\\frac{${linearFactor(a)}}{${linearFactor(b)}} ${relLatex(op)} 0$$`,
        [
          {
            ...fieldFromLabels('solution', correct, candidates, feedback),
            label: 'Solution in interval notation',
          },
        ],
        [
          {
            title: 'Find the critical values.',
            body: `The numerator is zero at $x=${a}$. The denominator is zero at $x=${b}$, which is excluded. $$\\text{critical values: }x=${a},\\;x=${b}\\quad(x=${b}\\text{ is excluded})$$`,
          },
          {
            title: 'Make a sign chart.',
            body: `The quotient $\\frac{x-a}{x-b}$ is positive for $x<${lo}$ and $x>${hi}$, and negative for $${lo}<x<${hi}$.`,
          },
          {
            title: 'Select the intervals.',
            body: `${stepRule} $$\\text{Solution: }${correct.replaceAll('$', '')}$$`,
          },
        ],
        'The denominator can never be zero, so its critical value is always excluded. Use a bracket at the numerator zero only for non-strict inequalities.',
        3,
      );
    },
  },
];

export const rationalGenerators = {
  'rational-asymptotes': asymptoteGenerators,
  'rational-graphs': rationalGraphGenerators,
  'rational-expressions': expressionGenerators,
  'rational-equations': equationGenerators,
};
