import {
  affineLatex,
  fracLatex,
  linearLatex,
  pick,
  polyLatex,
  rint,
  rintNot,
  shiftedT,
  subLatex,
} from '../math';
import {
  fieldFromLabels,
  makeDraft,
  numberField,
  type Generator,
} from './helpers';

const radicalLatex = (value: number): string => {
  const root = Math.sqrt(value);
  if (Number.isInteger(root)) return `${root}`;
  let outside = 1;
  let inside = value;
  for (let factor = 2; factor * factor <= inside; factor += 1) {
    while (inside % (factor * factor) === 0) {
      outside *= factor;
      inside /= factor * factor;
    }
  }
  return outside === 1 ? `\\sqrt{${inside}}` : `${outside}\\sqrt{${inside}}`;
};

const scaledVectorLabel = (coef: number, name: string): string => {
  if (coef === 1) return `\\vec{${name}}`;
  if (coef === -1) return `-\\vec{${name}}`;
  return `${coef}\\vec{${name}}`;
};

const signedSum = (parts: number[]): string =>
  parts
    .map((part, index) => {
      if (index === 0) return `${part}`;
      return part < 0 ? `- ${Math.abs(part)}` : `+ ${part}`;
    })
    .join(' ');

/* -------------------------------------------------------------------------- */
/* Vectors                                                                    */
/* -------------------------------------------------------------------------- */

const vectorGenerators: Generator[] = [
  {
    id: 'vectors-points',
    make: (hard = false) => {
      if (hard) {
        const triples: Array<[number, number]> = [
          [6, 8],
          [5, 12],
          [8, 15],
          [7, 24],
          [9, 12],
          [12, 16],
          [20, 21],
        ];
        const [ax, ay] = pick(triples);
        const dx = ax * pick([-1, 1]);
        const dy = ay * pick([-1, 1]);
        const mag = Math.sqrt(ax * ax + ay * ay);
        const x1 = rint(-8, 8);
        const y1 = rint(-8, 8);
        const x2 = x1 + dx;
        const y2 = y1 + dy;
        return makeDraft(
          `Points $P(${x1}, ${y1})$ and $Q(${x2}, ${y2})$ define $\\vec{v}=\\overrightarrow{PQ}$. Write $\\vec{v}$ in component form and find its magnitude.`,
          [
            numberField('x', dx, { label: 'x-component' }),
            numberField('y', dy, { label: 'y-component' }),
            numberField('mag', mag, { label: 'Magnitude' }),
          ],
          [
            {
              title: 'Subtract the initial point from the terminal point.',
              body: `$$\\vec{v}=\\langle x_2-x_1,\\;y_2-y_1\\rangle=\\langle ${subLatex(x2, x1)},\\;${subLatex(y2, y1)}\\rangle$$`,
            },
            {
              title: 'Simplify each component.',
              body: `$$\\vec{v}=\\langle ${dx},\\;${dy}\\rangle$$`,
            },
            {
              title: 'Use the magnitude formula.',
              body: `$$\\|\\vec{v}\\|=\\sqrt{(${dx})^2+(${dy})^2}=\\sqrt{${dx * dx}+${dy * dy}}=${mag}$$`,
            },
          ],
          'Component form is terminal minus initial. For the magnitude, square each component before adding.',
          3,
        );
      }
      const x1 = rint(-6, 6);
      const y1 = rint(-6, 6);
      let x2 = rint(-6, 6);
      let y2 = rint(-6, 6);
      while (x2 === x1 && y2 === y1) {
        x2 = rint(-6, 6);
        y2 = rint(-6, 6);
      }
      const dx = x2 - x1;
      const dy = y2 - y1;
      return makeDraft(
        `Points $P(${x1}, ${y1})$ and $Q(${x2}, ${y2})$ define $\\vec{v}=\\overrightarrow{PQ}$. Write $\\vec{v}$ in component form.`,
        [
          numberField('x', dx, { label: 'x-component' }),
          numberField('y', dy, { label: 'y-component' }),
        ],
        [
          {
            title: 'Subtract the initial point from the terminal point.',
            body: `$$\\vec{v}=\\langle x_2-x_1,\\;y_2-y_1\\rangle=\\langle ${subLatex(x2, x1)},\\;${subLatex(y2, y1)}\\rangle$$`,
          },
          {
            title: 'Simplify each component.',
            body: `$$\\vec{v}=\\langle ${dx},\\;${dy}\\rangle$$`,
          },
        ],
        'Component form is terminal minus initial. Reversing the order changes the sign of both components.',
        1,
      );
    },
  },
  {
    id: 'vectors-magnitude',
    make: (hard = false) => {
      if (hard) {
        const combos = [
          { cu: 2, cv: -1, label: '2\\vec{u}-\\vec{v}' },
          { cu: -1, cv: 2, label: '2\\vec{v}-\\vec{u}' },
          { cu: 2, cv: 1, label: '2\\vec{u}+\\vec{v}' },
          { cu: 1, cv: -2, label: '\\vec{u}-2\\vec{v}' },
        ];
        const op = pick(combos);
        let a = 0;
        let b = 0;
        let c = 0;
        let d = 0;
        let wx = 0;
        let wy = 0;
        do {
          a = rintNot(-7, 7);
          b = rintNot(-7, 7);
          c = rintNot(-7, 7);
          d = rintNot(-7, 7);
          wx = op.cu * a + op.cv * c;
          wy = op.cu * b + op.cv * d;
        } while (wx === 0 && wy === 0);
        const magSq = wx * wx + wy * wy;
        const mag = Math.sqrt(magSq);
        const magDisplay = radicalLatex(magSq);
        return makeDraft(
          `Let $\\vec{u}=\\langle ${a}, ${b}\\rangle$ and $\\vec{v}=\\langle ${c}, ${d}\\rangle$. Find the magnitude of $\\vec{w}=${op.label}$.`,
          [numberField('mag', mag, { label: 'Magnitude', answerDisplay: magDisplay })],
          [
            {
              title: 'Multiply each vector by its scalar.',
              body: `$$${scaledVectorLabel(op.cu, 'u')}=\\langle ${op.cu * a}, ${op.cu * b}\\rangle,\\qquad ${scaledVectorLabel(op.cv, 'v')}=\\langle ${op.cv * c}, ${op.cv * d}\\rangle$$`,
            },
            {
              title: 'Combine matching components.',
              body: `$$\\vec{w}=\\langle ${signedSum([op.cu * a, op.cv * c])},\\;${signedSum([op.cu * b, op.cv * d])}\\rangle=\\langle ${wx}, ${wy}\\rangle$$`,
            },
            {
              title: 'Use the magnitude formula.',
              body: `$$\\|\\vec{w}\\|=\\sqrt{(${wx})^2+(${wy})^2}=\\sqrt{${magSq}}=${magDisplay}$$`,
            },
          ],
          'Scale every component before adding. Then square both components of the resulting vector, add, and take the square root.',
          3,
        );
      }
      const triples: Array<[number, number, number]> = [
        [3, 4, 5],
        [4, 3, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
      ];
      const [a, b, mag] = pick(triples);
      const dx = a * pick([-1, 1]);
      const dy = b * pick([-1, 1]);
      return makeDraft(
        `Find the magnitude of $\\vec{v}=\\langle ${dx}, ${dy}\\rangle$.`,
        [numberField('mag', mag, { label: 'Magnitude' })],
        [
          {
            title: 'Use the magnitude formula.',
            body: `$$\\|\\vec{v}\\|=\\sqrt{x^2+y^2}=\\sqrt{(${dx})^2+(${dy})^2}$$`,
          },
          {
            title: 'Square each component and add.',
            body: `$$\\|\\vec{v}\\|=\\sqrt{${dx * dx}+${dy * dy}}=\\sqrt{${mag * mag}}=${mag}$$`,
          },
        ],
        'Magnitude is always nonnegative. Square each component before adding.',
        1,
      );
    },
  },
  {
    id: 'vectors-direction',
    make: (hard = false) => {
      if (hard) {
        const componentPool = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        let x = pick(componentPool);
        let y = pick(componentPool);
        while (Math.abs(x) === Math.abs(y)) {
          x = pick(componentPool);
          y = pick(componentPool);
        }
        const refExact = (Math.atan(Math.abs(y / x)) * 180) / Math.PI;
        const ref = Math.round(refExact * 10) / 10;
        let angle: number;
        let adjustment: string;
        let quadrant: string;
        if (x > 0 && y > 0) {
          angle = ref;
          adjustment = `\\theta_{\\text{ref}}\\approx ${ref}^\\circ`;
          quadrant = 'quadrant I';
        } else if (x < 0 && y > 0) {
          angle = Math.round((180 - ref) * 10) / 10;
          adjustment = `180^\\circ-${ref}^\\circ=${angle}^\\circ`;
          quadrant = 'quadrant II';
        } else if (x < 0 && y < 0) {
          angle = Math.round((180 + ref) * 10) / 10;
          adjustment = `180^\\circ+${ref}^\\circ=${angle}^\\circ`;
          quadrant = 'quadrant III';
        } else {
          angle = Math.round((360 - ref) * 10) / 10;
          adjustment = `360^\\circ-${ref}^\\circ=${angle}^\\circ`;
          quadrant = 'quadrant IV';
        }
        return makeDraft(
          `Find the direction angle $\\theta$ of $\\vec{v}=\\langle ${x}, ${y}\\rangle$, where $0^\\circ\\le\\theta<360^\\circ$. Round to the nearest tenth of a degree.`,
          [
            numberField('angle', angle, {
              label: 'Direction angle (degrees)',
              tolerance: 0.06,
              suffix: '°',
            }),
          ],
          [
            {
              title: 'Find the reference angle.',
              body: `$$\\tan\\theta_{\\text{ref}}=\\left|\\frac{y}{x}\\right|=\\left|\\frac{${y}}{${x}}\\right|\\quad\\Longrightarrow\\quad \\theta_{\\text{ref}}\\approx ${ref}^\\circ$$`,
            },
            {
              title: 'Place the angle in the correct quadrant.',
              body: `Because $x${x > 0 ? '>0' : '<0'}$ and $y${y > 0 ? '>0' : '<0'}$, the terminal side is in ${quadrant}. $$\\theta=${adjustment}$$`,
            },
          ],
          'Inverse tangent only returns angles from −90° to 90°. Find the reference angle first, then subtract from 180°, add to 180°, or subtract from 360° for the quadrant.',
          3,
        );
      }
      type AxisValue = 0 | 1 | -1 | 's3' | '-s3';
      const cases: Array<{ kx: AxisValue; ky: AxisValue; angle: number }> = [
        { kx: 1, ky: 0, angle: 0 },
        { kx: 's3', ky: 1, angle: 30 },
        { kx: 1, ky: 1, angle: 45 },
        { kx: 1, ky: 's3', angle: 60 },
        { kx: 0, ky: 1, angle: 90 },
        { kx: -1, ky: 's3', angle: 120 },
        { kx: -1, ky: 1, angle: 135 },
        { kx: '-s3', ky: 1, angle: 150 },
        { kx: -1, ky: 0, angle: 180 },
        { kx: '-s3', ky: -1, angle: 210 },
        { kx: -1, ky: -1, angle: 225 },
        { kx: -1, ky: '-s3', angle: 240 },
        { kx: 0, ky: -1, angle: 270 },
        { kx: 1, ky: '-s3', angle: 300 },
        { kx: 1, ky: -1, angle: 315 },
        { kx: 's3', ky: -1, angle: 330 },
      ];
      const chosen = pick(cases);
      const a = rint(1, 3);

      const component = (value: number | string): string => {
        const sign = `${value}`.startsWith('-') ? -1 : 1;
        const raw = `${value}`.replace('-', '') as '0' | '1' | 's3';
        if (raw === '0') return '0';
        let magnitude = '';
        if (raw === '1') magnitude = `${a}`;
        else magnitude = a === 1 ? '\\sqrt{3}' : `${a}\\sqrt{3}`;
        return `${sign < 0 ? '-' : ''}${magnitude}`;
      };

      const xLatex = component(chosen.kx);
      const yLatex = component(chosen.ky);
      const angle = chosen.angle;
      const isAxis = angle % 90 === 0;
      const ref =
        angle < 90
          ? angle
          : angle < 180
            ? 180 - angle
            : angle < 270
              ? angle - 180
              : 360 - angle;
      const steps: Array<{ title?: string; body: string }> = isAxis
        ? [
            {
              title: 'The vector lies on an axis.',
              body: `The direction angle is directly readable from the positive x-axis: $$\\theta=${angle}^\\circ$$`,
            },
          ]
        : [
            {
              title: 'Find the reference angle.',
              body: `$$|\\tan\\theta|=\\left|\\frac{y}{x}\\right|\\quad\\Longrightarrow\\quad \\theta_{\\text{ref}}=${ref}^\\circ$$`,
            },
            {
              title: 'Use the signs of x and y to choose the quadrant.',
              body: `The terminal side is in ${angle > 90 && angle < 180 ? 'quadrant II' : angle > 180 && angle < 270 ? 'quadrant III' : angle > 270 ? 'quadrant IV' : 'quadrant I'}, so $$\\theta=${angle}^\\circ$$`,
            },
          ];

      return makeDraft(
        `Find the direction angle $\\theta$ of $\\vec{v}=\\langle ${xLatex}, ${yLatex}\\rangle$, where $0^\\circ\\le\\theta<360^\\circ$.`,
        [
          numberField('angle', angle, {
            label: 'Direction angle (degrees)',
            tolerance: 0.11,
            suffix: '°',
          }),
        ],
        steps,
        'Inverse tangent only returns angles from −90° to 90°. Place the angle in the correct quadrant using the signs of x and y.',
        2,
      );
    },
  },
  {
    id: 'vectors-ops',
    make: (hard = false) => {
      if (hard) {
        const combos = [
          { cu: 2, cv: -1, cw: 3 },
          { cu: 3, cv: 1, cw: -2 },
          { cu: -1, cv: 2, cw: -2 },
          { cu: 2, cv: -3, cw: 1 },
        ];
        const { cu, cv, cw } = pick(combos);
        let a = 0;
        let b = 0;
        let c = 0;
        let d = 0;
        let e = 0;
        let f = 0;
        let qx = 0;
        let qy = 0;
        do {
          a = rintNot(-5, 5);
          b = rintNot(-5, 5);
          c = rintNot(-5, 5);
          d = rintNot(-5, 5);
          e = rintNot(-5, 5);
          f = rintNot(-5, 5);
          qx = cu * a + cv * c + cw * e;
          qy = cu * b + cv * d + cw * f;
        } while (qx === 0 && qy === 0);
        const magSq = qx * qx + qy * qy;
        const mag = Math.sqrt(magSq);
        const magDisplay = radicalLatex(magSq);
        const label = `${cu < 0 ? '-' : ''}${scaledVectorLabel(Math.abs(cu), 'u')}${cv < 0 ? ' - ' : ' + '}${scaledVectorLabel(Math.abs(cv), 'v')}${cw < 0 ? ' - ' : ' + '}${scaledVectorLabel(Math.abs(cw), 'w')}`;
        return makeDraft(
          `Let $\\vec{u}=\\langle ${a}, ${b}\\rangle$, $\\vec{v}=\\langle ${c}, ${d}\\rangle$, and $\\vec{w}=\\langle ${e}, ${f}\\rangle$. For $\\vec{q}=${label}$, find the x-component, y-component, and magnitude.`,
          [
            numberField('qx', qx, { label: 'x-component' }),
            numberField('qy', qy, { label: 'y-component' }),
            numberField('mag', mag, { label: 'Magnitude', answerDisplay: magDisplay }),
          ],
          [
            {
              title: 'Multiply each vector by its scalar.',
              body: `$$${scaledVectorLabel(cu, 'u')}=\\langle ${cu * a}, ${cu * b}\\rangle,\\quad ${scaledVectorLabel(cv, 'v')}=\\langle ${cv * c}, ${cv * d}\\rangle,\\quad ${scaledVectorLabel(cw, 'w')}=\\langle ${cw * e}, ${cw * f}\\rangle$$`,
            },
            {
              title: 'Combine matching components.',
              body: `$$\\vec{q}=\\langle ${signedSum([cu * a, cv * c, cw * e])},\\;${signedSum([cu * b, cv * d, cw * f])}\\rangle=\\langle ${qx}, ${qy}\\rangle$$`,
            },
            {
              title: 'Use the magnitude formula.',
              body: `$$\\|\\vec{q}\\|=\\sqrt{(${qx})^2+(${qy})^2}=\\sqrt{${magSq}}=${magDisplay}$$`,
            },
          ],
          'Scale each vector first, then add matching components. The magnitude uses the final components, not the original vectors.',
          3,
        );
      }
      const a = rint(-5, 5);
      const b = rint(-5, 5);
      const c = rint(-5, 5);
      const d = rint(-5, 5);
      const ops = [
        { cu: 2, cv: -1, label: '2\\vec{u}-\\vec{v}' },
        { cu: -1, cv: 2, label: '2\\vec{v}-\\vec{u}' },
        { cu: 3, cv: 1, label: '3\\vec{u}+\\vec{v}' },
        { cu: 1, cv: 2, label: '\\vec{u}+2\\vec{v}' },
      ];
      const op = pick(ops);
      const wx = op.cu * a + op.cv * c;
      const wy = op.cu * b + op.cv * d;
      const scaled = (coef: number, name: string): string => {
        if (coef === 1) return `\\vec{${name}}`;
        if (coef === -1) return `-\\vec{${name}}`;
        return `${coef}\\vec{${name}}`;
      };
      return makeDraft(
        `Let $\\vec{u}=\\langle ${a}, ${b}\\rangle$ and $\\vec{v}=\\langle ${c}, ${d}\\rangle$. Find $\\vec{w}=${op.label}$.`,
        [
          numberField('wx', wx, { label: 'x-component' }),
          numberField('wy', wy, { label: 'y-component' }),
        ],
        [
          {
            title: 'Multiply each vector by its scalar.',
            body: `$$${scaled(op.cu, 'u')}=\\langle ${op.cu * a}, ${op.cu * b}\\rangle,\\qquad ${scaled(op.cv, 'v')}=\\langle ${op.cv * c}, ${op.cv * d}\\rangle$$`,
          },
          {
            title: 'Add the matching components.',
            body: `$$\\vec{w}=\\langle ${op.cu * a}${op.cv * c < 0 ? '-' : '+'}${Math.abs(op.cv * c)},\\;${op.cu * b}${op.cv * d < 0 ? '-' : '+'}${Math.abs(op.cv * d)}\\rangle=\\langle ${wx}, ${wy}\\rangle$$`,
          },
        ],
        'Multiply every component by the scalar, then add or subtract matching components.',
        1,
      );
    },
  },
  {
    id: 'vectors-unit',
    make: (hard = false) => {
      if (hard) {
        const triples: Array<[number, number]> = [
          [3, 4],
          [4, 3],
          [5, 12],
          [8, 15],
          [7, 24],
          [9, 12],
          [12, 16],
        ];
        const [ax, ay] = pick(triples);
        const dx = ax * pick([-1, 1]);
        const dy = ay * pick([-1, 1]);
        const mag = Math.sqrt(ax * ax + ay * ay);
        const ux = rint(-4, 4);
        const uy = rint(-4, 4);
        const vx = 2 * ux - dx;
        const vy = 2 * uy - dy;
        const unitXDisplay = fracLatex(dx, mag);
        const unitYDisplay = fracLatex(dy, mag);
        return makeDraft(
          `Let $\\vec{u}=\\langle ${ux}, ${uy}\\rangle$ and $\\vec{v}=\\langle ${vx}, ${vy}\\rangle$. Find the unit vector in the direction of $2\\vec{u}-\\vec{v}$. Enter its x- and y-components.`,
          [
            numberField('ux', dx / mag, {
              label: 'x-component',
              answerDisplay: unitXDisplay,
            }),
            numberField('uy', dy / mag, {
              label: 'y-component',
              answerDisplay: unitYDisplay,
            }),
          ],
          [
            {
              title: 'Compute the resulting vector first.',
              body: `$$2\\vec{u}-\\vec{v}=2\\langle ${ux}, ${uy}\\rangle-\\langle ${vx}, ${vy}\\rangle=\\langle ${2 * ux}-(${vx}),\\;${2 * uy}-(${vy})\\rangle=\\langle ${dx}, ${dy}\\rangle$$`,
            },
            {
              title: 'Find the magnitude of the result.',
              body: `$$\\|2\\vec{u}-\\vec{v}\\|=\\sqrt{(${dx})^2+(${dy})^2}=\\sqrt{${dx * dx}+${dy * dy}}=${mag}$$`,
            },
            {
              title: 'Divide each component by the magnitude.',
              body: `$$\\hat{w}=\\left\\langle \\frac{${dx}}{${mag}},\\;\\frac{${dy}}{${mag}}\\right\\rangle=\\left\\langle ${unitXDisplay},\\;${unitYDisplay}\\right\\rangle$$`,
            },
          ],
          'The unit vector uses the resulting vector 2u − v, not u or v alone. Divide both components of the result by its magnitude.',
          3,
        );
      }
      const triples: Array<[number, number, number]> = [
        [3, 4, 5],
        [4, 3, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
      ];
      const [a, b, mag] = pick(triples);
      const dx = a * pick([-1, 1]);
      const dy = b * pick([-1, 1]);
      return makeDraft(
        `Find the unit vector in the direction of $\\vec{v}=\\langle ${dx}, ${dy}\\rangle$. Enter its x- and y-components.`,
        [
          numberField('ux', dx / mag, {
            label: 'x-component',
            answerDisplay: fracLatex(dx, mag),
          }),
          numberField('uy', dy / mag, {
            label: 'y-component',
            answerDisplay: fracLatex(dy, mag),
          }),
        ],
        [
          {
            title: 'Find the magnitude.',
            body: `$$\\|\\vec{v}\\|=\\sqrt{(${dx})^2+(${dy})^2}=\\sqrt{${dx * dx}+${dy * dy}}=${mag}$$`,
          },
          {
            title: 'Divide each component by the magnitude.',
            body: `$$\\hat{u}=\\frac{\\vec{v}}{\\|\\vec{v}\\|}=\\left\\langle \\frac{${dx}}{${mag}},\\;\\frac{${dy}}{${mag}}\\right\\rangle=\\left\\langle ${fracLatex(dx, mag)},\\;${fracLatex(dy, mag)}\\right\\rangle$$`,
          },
        ],
        'A unit vector keeps the direction of v and has length 1. Divide both components by the magnitude.',
        2,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Vector-valued functions                                                    */
/* -------------------------------------------------------------------------- */

const vvfGenerators: Generator[] = [
  {
    id: 'vvf-linear-eval',
    make: (hard = false) => {
      if (hard) {
        const a = rint(-5, 5);
        const b = rintNot(-5, 5);
        const c = rint(-5, 5);
        const d = rintNot(-5, 5);
        const q = pick([2, 3, 4]);
        let p = rint(-7, 7);
        while (p === 0 || p % q === 0) p = rint(-7, 7);
        const tLatex = fracLatex(p, q);
        const xNum = a * q + b * p;
        const yNum = c * q + d * p;
        const xDisplay = fracLatex(xNum, q);
        const yDisplay = fracLatex(yNum, q);
        const xInner = `${a}${b >= 0 ? '+' : '-'}${Math.abs(b)}\\left(${tLatex}\\right)`;
        const yInner = `${c}${d >= 0 ? '+' : '-'}${Math.abs(d)}\\left(${tLatex}\\right)`;
        return makeDraft(
          `A particle moves with position $\\vec{r}(t)=\\langle ${affineLatex(a, b)}, ${affineLatex(c, d)}\\rangle$. Find its position at $t=${tLatex}$.`,
          [
            numberField('x', xNum / q, { label: 'x-coordinate', answerDisplay: xDisplay }),
            numberField('y', yNum / q, { label: 'y-coordinate', answerDisplay: yDisplay }),
          ],
          [
            {
              title: 'Substitute t into the x-component.',
              body: `$$x\\left(${tLatex}\\right)=${xInner}=${xDisplay}$$`,
            },
            {
              title: 'Substitute t into the y-component.',
              body: `$$y\\left(${tLatex}\\right)=${yInner}=${yDisplay}$$`,
            },
            {
              title: 'Write the position as a point.',
              body: `$$\\vec{r}\\left(${tLatex}\\right)=\\langle ${xDisplay}, ${yDisplay}\\rangle$$`,
            },
          ],
          'A negative or fractional t changes the sign or scale of both components. Substitute it carefully and simplify each fraction.',
          3,
        );
      }
      const a = rint(-5, 5);
      const b = rintNot(-4, 4);
      const c = rint(-5, 5);
      const d = rintNot(-4, 4);
      const k = rint(-4, 4);
      const x = a + b * k;
      const y = c + d * k;
      return makeDraft(
        `A particle moves with position $\\vec{r}(t)=\\langle ${affineLatex(a, b)}, ${affineLatex(c, d)}\\rangle$. Find its position at $t=${k}$.`,
        [
          numberField('x', x, { label: 'x-coordinate' }),
          numberField('y', y, { label: 'y-coordinate' }),
        ],
        [
          {
            title: 'Substitute t into the x-component.',
            body: `$$x(${k})=${a}${b >= 0 ? '+' : '-'}${Math.abs(b)}(${k})=${x}$$`,
          },
          {
            title: 'Substitute t into the y-component.',
            body: `$$y(${k})=${c}${d >= 0 ? '+' : '-'}${Math.abs(d)}(${k})=${y}$$`,
          },
          {
            title: 'Write the position as a point.',
            body: `$$\\vec{r}(${k})=\\langle ${x}, ${y}\\rangle\\quad\\Longrightarrow\\quad (${x}, ${y})$$`,
          },
        ],
        'Substitute t into both components. Keep the order x first, then y.',
        1,
      );
    },
  },
  {
    id: 'vvf-linear-eliminate',
    make: (hard = false) => {
      if (hard) {
        const b = pick([2, 3, 4]);
        let d = rintNot(-7, 7);
        while (d % b === 0) d = rintNot(-7, 7);
        const a = rint(-5, 5);
        const c = rint(-5, 5);
        const interceptNum = c * b - d * a;
        const slopeDisplay = fracLatex(d, b);
        const interceptDisplay = fracLatex(interceptNum, b);
        const xMinusA = a === 0 ? 'x' : a > 0 ? `x - ${a}` : `x + ${Math.abs(a)}`;
        const lineExpr =
          interceptNum === 0
            ? `${slopeDisplay}x`
            : `${slopeDisplay}x ${interceptNum > 0 ? '+' : '-'} ${fracLatex(Math.abs(interceptNum), b)}`;
        return makeDraft(
          `Eliminate the parameter t from $\\vec{r}(t)=\\langle ${affineLatex(a, b)}, ${affineLatex(c, d)}\\rangle$. The graph is a line $y=mx+b$. Find its slope $m$ and y-intercept $b$.`,
          [
            numberField('m', d / b, { label: 'Slope m', answerDisplay: slopeDisplay }),
            numberField('b', interceptNum / b, { label: 'y-intercept b', answerDisplay: interceptDisplay }),
          ],
          [
            {
              title: 'Solve the x-equation for t.',
              body: `$$x=${affineLatex(a, b)}\\quad\\Longrightarrow\\quad t=\\frac{${xMinusA}}{${b}}$$`,
            },
            {
              title: 'Substitute into the y-equation and simplify.',
              body: `$$y=${affineLatex(c, d)}=${c}${d >= 0 ? '+' : '-'}${Math.abs(d)}\\left(\\frac{${xMinusA}}{${b}}\\right)=${lineExpr}$$`,
            },
          ],
          'Solve the x-equation for t first. The slope and intercept may be fractions, so keep the denominator b until the final simplification.',
          3,
        );
      }
      const b = rintNot(-3, 3);
      const m = rint(-3, 3);
      const a = rint(-4, 4);
      const c = rint(-4, 4);
      const d = m * b;
      const intercept = c - m * a;
      const xMinusA = a === 0 ? 'x' : `x ${a > 0 ? '-' : '+'} ${Math.abs(a)}`;
      const subY =
        d === 0
          ? `${c}`
          : `${c} + (${d})\\left(\\frac{${xMinusA}}{${b}}\\right)`;
      return makeDraft(
        `Eliminate the parameter t from $\\vec{r}(t)=\\langle ${affineLatex(a, b)}, ${affineLatex(c, d)}\\rangle$. The graph is a line $y=mx+b$. Find its slope $m$ and y-intercept $b$.`,
        [
          numberField('m', m, {
            label: 'Slope m',
            answerDisplay: `${m}`,
          }),
          numberField('b', intercept, {
            label: 'y-intercept b',
            answerDisplay: `${intercept}`,
          }),
        ],
        [
          {
            title: 'Solve the x-equation for t.',
            body: `$$x=${affineLatex(a, b)}\\quad\\Longrightarrow\\quad t=\\frac{${xMinusA}}{${b}}$$`,
          },
          {
            title: 'Substitute into the y-equation and simplify.',
            body: `$$y=${affineLatex(c, d)}=${subY}=${linearLatex(m, intercept)}$$`,
          },
        ],
        'Solve the x-equation for t first. Then replace every t in the y-equation.',
        2,
      );
    },
  },
  {
    id: 'vvf-quadratic-eval',
    make: (hard = false) => {
      if (hard) {
        const h = rint(-4, 4);
        const s = pick([-3, -2, 2, 3]);
        const a = pick([-2, -1, 1, 2]);
        const b = rint(-5, 5);
        const c = rint(-6, 6);
        const q = pick([2, 3]);
        let p = rint(-5, 5);
        while (p === 0 || p % q === 0) p = rint(-5, 5);
        const tLatex = fracLatex(p, q);
        const xNum = h * q + s * p;
        const xDisplay = fracLatex(xNum, q);
        const yNum = a * p * p + b * p * q + c * q * q;
        const yDisplay = fracLatex(yNum, q * q);
        const yPoly = polyLatex(
          [
            { c: a, e: 2 },
            { c: b, e: 1 },
            { c, e: 0 },
          ],
          't',
        );
        const bPart = b === 0 ? '' : `${b > 0 ? '+' : '-'}${Math.abs(b)}\\left(${tLatex}\\right)`;
        const cPart = c === 0 ? '' : `${c > 0 ? '+' : '-'}${Math.abs(c)}`;
        return makeDraft(
          `A particle moves with position $\\vec{r}(t)=\\langle ${affineLatex(h, s)}, ${yPoly}\\rangle$. Find its position at $t=${tLatex}$.`,
          [
            numberField('x', xNum / q, { label: 'x-coordinate', answerDisplay: xDisplay }),
            numberField('y', yNum / (q * q), { label: 'y-coordinate', answerDisplay: yDisplay }),
          ],
          [
            {
              title: 'Substitute t into the x-component.',
              body: `$$x\\left(${tLatex}\\right)=${h}${s >= 0 ? '+' : '-'}${Math.abs(s)}\\left(${tLatex}\\right)=${xDisplay}$$`,
            },
            {
              title: 'Substitute t into the quadratic y-component.',
              body: `$$y\\left(${tLatex}\\right)=${a}\\left(${tLatex}\\right)^2${bPart}${cPart}=${yDisplay}$$`,
            },
            {
              title: 'Write the position as a point.',
              body: `$$\\vec{r}\\left(${tLatex}\\right)=\\langle ${xDisplay}, ${yDisplay}\\rangle$$`,
            },
          ],
          'Square the fraction before multiplying by a. Use the common denominator q² for the y-coordinate, then reduce each fraction.',
          3,
        );
      }
      const h = rint(-4, 4);
      const a = pick([-2, -1, 1, 2]);
      const b = rint(-5, 5);
      const c = rint(-6, 6);
      const k = rint(-4, 4);
      const x = k + h;
      const y = a * k * k + b * k + c;
      const yPoly = polyLatex(
        [
          { c: a, e: 2 },
          { c: b, e: 1 },
          { c, e: 0 },
        ],
        't',
      );
      return makeDraft(
        `A particle moves with position $\\vec{r}(t)=\\langle ${shiftedT(h)}, ${yPoly}\\rangle$. Find its position at $t=${k}$.`,
        [
          numberField('x', x, { label: 'x-coordinate' }),
          numberField('y', y, { label: 'y-coordinate' }),
        ],
        [
          {
            title: 'Substitute t into the x-component.',
            body: `$$x(${k})=${k}${h === 0 ? '' : h > 0 ? `+${h}` : `${h}`}=${x}$$`,
          },
          {
            title: 'Substitute t into the quadratic y-component.',
            body: `$$y(${k})=${a}(${k})^2+(${b})(${k})+(${c})=${y}$$`,
          },
          {
            title: 'Write the position as a point.',
            body: `$$\\vec{r}(${k})=\\langle ${x}, ${y}\\rangle\\quad\\Longrightarrow\\quad (${x}, ${y})$$`,
          },
        ],
        'Substitute t into both components. On the quadratic component, square t before multiplying.',
        2,
      );
    },
  },
  {
    id: 'vvf-quadratic-eliminate',
    make: (hard = false) => {
      if (hard) {
        const s = pick([2, 3]);
        const h = rint(-3, 3);
        const a = pick([-2, -1, 1, 2]);
        const b = rint(-4, 4);
        const c = rint(-4, 4);
        const denom = s * s;
        const A = a / denom;
        const BNum = b * s - 2 * a * h;
        const CNum = a * h * h - b * h * s + c * denom;
        const B = BNum / denom;
        const C = CNum / denom;
        const AText = fracLatex(a, denom);
        const BText = fracLatex(BNum, denom);
        const CText = fracLatex(CNum, denom);
        const xShift = h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
        const tExpr = `\\frac{${xShift}}{${s}}`;
        const yPoly = polyLatex(
          [
            { c: a, e: 2 },
            { c: b, e: 1 },
            { c, e: 0 },
          ],
          't',
        );
        const yBox = `\\left(\\frac{${xShift}}{${s}}\\right)`;
        const yLead = a === 1 ? '' : a === -1 ? '-' : `${a}`;
        const yPart = `${yLead}${yBox}^2${b === 0 ? '' : `${b > 0 ? '+' : '-'}${Math.abs(b)}${yBox}`}${c === 0 ? '' : `${c > 0 ? '+' : '-'}${Math.abs(c)}`}`;
        const xTerm = BNum === 0 ? '' : ` ${BNum > 0 ? '+' : '-'} ${fracLatex(Math.abs(BNum), denom)}x`;
        const constTerm = CNum === 0 ? '' : ` ${CNum > 0 ? '+' : '-'} ${fracLatex(Math.abs(CNum), denom)}`;
        const result = `${AText === '1' ? '' : AText === '-1' ? '-' : AText}x^2${xTerm}${constTerm}`;
        return makeDraft(
          `Eliminate the parameter from $\\vec{r}(t)=\\langle ${affineLatex(h, s)}, ${yPoly}\\rangle$. Write the curve as $y=Ax^2+Bx+C$. Find $A$, $B$, and $C$ as exact fractions or integers.`,
          [
            numberField('A', A, { label: 'A (coefficient of x²)', answerDisplay: AText }),
            numberField('B', B, { label: 'B (coefficient of x)', answerDisplay: BText }),
            numberField('C', C, { label: 'C (constant term)', answerDisplay: CText }),
          ],
          [
            {
              title: 'Solve the x-equation for t.',
              body: `$$x=${affineLatex(h, s)}\\quad\\Longrightarrow\\quad t=${tExpr}$$`,
            },
            {
              title: 'Substitute t into the quadratic y-equation.',
              body: `$$y=${yPoly}=${yPart}$$`,
            },
            {
              title: 'Expand and collect like terms.',
              body: `$$y=${result}$$`,
            },
          ],
          'Replace t with (x − h) divided by s. The whole fraction is squared, so every coefficient is divided by s².',
          3,
        );
      }
      const h = rint(-3, 3);
      const a = pick([-2, -1, 1, 2]);
      const b = rint(-4, 4);
      const c = rint(-4, 4);
      const A = a;
      const B = b - 2 * a * h;
      const C = a * h * h - b * h + c;
      const tExpr = h === 0 ? 'x' : h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
      const tParen = `\\left(${tExpr}\\right)`;
      const yPart = `${a}${tParen}^2${b === 0 ? '' : `${b > 0 ? '+' : '-'}${Math.abs(b)}${tParen}`}${c === 0 ? '' : `${c > 0 ? '+' : '-'}${Math.abs(c)}`}`;
      const result = polyLatex(
        [
          { c: A, e: 2 },
          { c: B, e: 1 },
          { c: C, e: 0 },
        ],
        'x',
      );
      return makeDraft(
        `Eliminate the parameter from $\\vec{r}(t)=\\langle ${shiftedT(h)}, ${polyLatex(
          [
            { c: a, e: 2 },
            { c: b, e: 1 },
            { c, e: 0 },
          ],
          't',
        )}\\rangle$. Write the curve as $y=Ax^2+Bx+C$. Find $A$, $B$, and $C$.`,
        [
          numberField('A', A, { label: 'A (coefficient of x²)' }),
          numberField('B', B, { label: 'B (coefficient of x)', answerDisplay: `${B}` }),
          numberField('C', C, { label: 'C (constant term)', answerDisplay: `${C}` }),
        ],
        [
          {
            title: 'Solve the x-equation for t.',
            body: `$$x=${shiftedT(h)}\\quad\\Longrightarrow\\quad t=${tExpr}$$`,
          },
          {
            title: 'Substitute t into the quadratic y-equation.',
            body: `$$y=${polyLatex(
              [
                { c: a, e: 2 },
                { c: b, e: 1 },
                { c, e: 0 },
              ],
              't',
            )}=${yPart}$$`,
          },
          {
            title: 'Expand and collect like terms.',
            body: `$$y=${result}$$`,
          },
        ],
        'Replace t with x − h, then square the whole binomial. The x-term is not just b x.',
        3,
      );
    },
  },
  {
    id: 'vvf-sqrt-domain',
    make: (hard = false) => {
      if (hard) {
        const p = pick([2, 3, 4]);
        const h = rint(-3, 3);
        const c0 = -p * h;
        const a = rintNot(-5, 5);
        const b = rint(-5, 5);
        const s = pick(p === 2 ? [2, 8] : p === 3 ? [3, 12] : [1, 4, 9]);
        const k = h + s;
        const other = a * k + b;
        const sqrtInX = pick([true, false]);
        const radicand = polyLatex(
          [
            { c: p, e: 1 },
            { c: c0, e: 0 },
          ],
          't',
        );
        const radicandLatex = `\\sqrt{${radicand}}`;
        const linear = affineLatex(b, a, 't');
        const prompt = sqrtInX
          ? `A particle moves with position $\\vec{r}(t)=\\left\\langle ${radicandLatex}, ${linear}\\right\\rangle$. State the domain for $t$ and find the y-component at $t=${k}$.`
          : `A particle moves with position $\\vec{r}(t)=\\left\\langle ${linear}, ${radicandLatex}\\right\\rangle$. State the domain for $t$ and find the x-component at $t=${k}$.`;
        const domainAnswer = `$t \\ge ${h}$`;
        const domainFeedback: Record<string, string> = {
          [`$t > ${h}$`]: 'The radicand may equal 0, so the endpoint is included. Use ≥, not >.',
          [`$t \\le ${h}$`]: 'The radicand must be nonnegative, not nonpositive. Solve the linear radicand ≥ 0.',
          [`$t \\ge ${h + 2}$`]: 'Solve the linear radicand ≥ 0 carefully. Add or subtract the same amount on both sides, then divide by the positive coefficient of t.',
          [`$t \\ge ${h - 2}$`]: 'Check the boundary by substituting it into the radicand. Find the t-value that makes the radicand zero.',
          '$\\text{all real numbers}$': 'A square root is not defined for negative radicands. Restrict t so the radicand is at least 0.',
        };
        const domainField = fieldFromLabels(
          'domain',
          domainAnswer,
          [`$t > ${h}$`, `$t \\le ${h}$`, `$t \\ge ${h + 2}$`, `$t \\ge ${h - 2}$`, '$\\text{all real numbers}$'],
          domainFeedback,
        );
        return makeDraft(
          prompt,
          [
            { ...domainField, label: 'Domain for t' },
            numberField('value', other, {
              label: sqrtInX ? `y-component at t=${k}` : `x-component at t=${k}`,
            }),
          ],
          [
            {
              title: 'The radicand must be nonnegative.',
              body: `$$${radicand}\\ge 0\\quad\\Longrightarrow\\quad ${p}t\\ge ${p * h}\\quad\\Longrightarrow\\quad t\\ge ${h}$$`,
            },
            {
              title: `Evaluate the other component at t = ${k}.`,
              body: `$$${a}(${k})+(${b})=${other}$$`,
            },
          ],
          'A square root is defined when its radicand is nonnegative. Solve the linear radicand inequality by dividing by the positive coefficient of t.',
          3,
        );
      }
      const c = rint(-4, 4);
      const a = pick([-3, -2, -1, 1, 2, 3]);
      const b = rint(-4, 4);
      const k = -c + pick([1, 4, 9]);
      const other = a * k + b;
      const sqrtInX = pick([true, false]);
      const radicand = `\\sqrt{${shiftedT(c)}}`;
      const linear = affineLatex(b, a, 't');
      const prompt = sqrtInX
        ? `A particle moves with position $\\vec{r}(t)=\\left\\langle ${radicand}, ${linear}\\right\\rangle$. State the domain for $t$ and find the y-component at $t=${k}$.`
        : `A particle moves with position $\\vec{r}(t)=\\left\\langle ${linear}, ${radicand}\\right\\rangle$. State the domain for $t$ and find the x-component at $t=${k}$.`;

      const domainAnswer = `$t \\ge ${-c}$`;
      const domainField = fieldFromLabels(
        'domain',
        domainAnswer,
        [`$t > ${-c}$`, `$t \\le ${-c}$`, '$\\text{all real numbers}$', `$t \\ge ${c}$`, `$t \\ne ${-c}$`],
        {
          [`$t > ${-c}$`]: 'The radicand may equal 0, so the endpoint is included. Use ≥, not >.',
          [`$t \\le ${-c}$`]: 'The radicand must be nonnegative, not nonpositive. Solve t + c ≥ 0.',
          '$\\text{all real numbers}$': 'A square root is not defined for negative radicands. Restrict t so the radicand is at least 0.',
          [`$t \\ge ${c}$`]: 'Solve the inequality t + c ≥ 0 carefully. Subtract c from both sides.',
        },
      );

      return makeDraft(
        prompt,
        [
          { ...domainField, label: 'Domain for t' },
          numberField('value', other, {
            label: sqrtInX ? `y-component at t=${k}` : `x-component at t=${k}`,
          }),
        ],
        [
          {
            title: 'The radicand must be nonnegative.',
            body: `$$${shiftedT(c)}\\ge 0\\quad\\Longrightarrow\\quad t\\ge ${-c}$$`,
          },
          {
            title: `Evaluate the other component at t = ${k}.`,
            body: `$$${a}(${k})+(${b})=${other}$$`,
          },
        ],
        'A square root is defined when its radicand is nonnegative. Zero is allowed, so the domain uses ≥, not >.',
        2,
      );
    },
  },
  {
    id: 'vvf-sqrt-eliminate',
    make: (hard = false) => {
      if (hard) {
        const c = rint(-4, 4);
        const b = rint(-4, 4);
        const m = pick([-3, -2, 2, 3]);
        const d = b - m * c;
        const yLine = affineLatex(b, m, 't');
        const shiftY = b === 0 ? 'y' : b > 0 ? `y - ${b}` : `y + ${Math.abs(b)}`;
        const tExpr = m < 0 ? `-\\frac{${shiftY}}{${Math.abs(m)}}` : `\\frac{${shiftY}}{${m}}`;
        const cShift = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
        const lhs = m < 0 ? `-${Math.abs(m)}x^2` : `${m}x^2`;
        const yMinusB = b === 0 ? 'y' : `y - (${b})`;
        const mcPart = m * c === 0 ? '' : m * c > 0 ? ` + ${m * c}` : ` - ${Math.abs(m * c)}`;
        const dPart = d === 0 ? '' : d > 0 ? ` + ${d}` : ` - ${Math.abs(d)}`;
        const restriction = fieldFromLabels(
          'restriction',
          '$x\\ge 0$',
          ['$x\\le 0$', '$x>0$', '$\\text{all real numbers}$', '$x\\ne 0$'],
          {
            '$x\\le 0$': 'The principal square root is never negative, so x must be on the nonnegative side.',
            '$x>0$': 'x = 0 is allowed when the radicand is 0, so use ≥.',
            '$\\text{all real numbers}$': 'The principal square root only produces nonnegative outputs.',
          },
        );
        return makeDraft(
          `Eliminate the parameter from $\\vec{r}(t)=\\left\\langle \\sqrt{${shiftedT(c)}}, ${yLine}\\right\\rangle$. The curve has the form $y=mx^2+d$ with a restriction on x. Find m and d and choose the restriction.`,
          [
            numberField('m', m, { label: 'm (coefficient of x²)', answerDisplay: `${m}` }),
            numberField('d', d, { label: 'd (constant term)', answerDisplay: `${d}` }),
            { ...restriction, label: 'Restriction on x' },
          ],
          [
            {
              title: 'Solve the y-equation for t.',
              body: `$$y=${yLine}\\quad\\Longrightarrow\\quad t=${tExpr}$$`,
            },
            {
              title: 'Substitute into the x-equation.',
              body: `$$x^2=t+c=${tExpr}${cShift}$$`,
            },
            {
              title: 'Solve for y.',
              body: `$$${lhs}=${yMinusB}${mcPart}\\quad\\Longrightarrow\\quad y=${m}x^2${dPart}$$`,
            },
            {
              title: 'Keep the restriction from the principal square root.',
              body: 'Because $x=\\sqrt{\\text{radicand}}$ is the principal square root, $$x\\ge 0$$',
            },
          ],
          'Squaring can add points that were not on the original path. The principal square root forces x ≥ 0, and the coefficient m stays with x².',
          3,
        );
      }
      const c = rint(-4, 4);
      const b = rint(-4, 4);
      const d = b - c;
      const tExpr = b === 0 ? 'y' : b > 0 ? `y - ${b}` : `y + ${Math.abs(b)}`;
      const dPart = d === 0 ? '' : d > 0 ? `+ ${d}` : `- ${Math.abs(d)}`;
      const yLine = affineLatex(b, 1, 't');
      const restriction = fieldFromLabels(
        'restriction',
        '$x\\ge 0$',
        ['$x\\le 0$', '$x>0$', '$\\text{all real numbers}$', '$x\\ne 0$'],
        {
          '$x\\le 0$': 'The principal square root is never negative, so x must be on the nonnegative side.',
          '$x>0$': 'x = 0 is allowed when the radicand is 0, so use ≥.',
          '$\\text{all real numbers}$': 'The principal square root only produces nonnegative outputs.',
        },
      );
      return makeDraft(
        `Eliminate the parameter from $\\vec{r}(t)=\\left\\langle \\sqrt{${shiftedT(c)}}, ${yLine}\\right\\rangle$. The curve has the form $y=x^2+d$ with a restriction on x. Find d and choose the restriction.`,
        [
          numberField('d', d, { label: 'd (constant term)', answerDisplay: `${d}` }),
          { ...restriction, label: 'Restriction on x' },
        ],
        [
          {
            title: 'Solve the y-equation for t.',
            body: `$$y=${yLine}\\quad\\Longrightarrow\\quad t=${tExpr}$$`,
          },
          {
            title: 'Substitute into the x-equation and square both sides.',
            body: `$$x^2=t+c=(y-b)+c=y+(${c - b})\\quad\\Longrightarrow\\quad y=x^2${dPart}$$`,
          },
          {
            title: 'Keep the restriction from the principal square root.',
            body: 'Because $x=\\sqrt{\\text{radicand}}$ is the principal square root, $$x\\ge 0$$',
          },
        ],
        'Squaring can add points that were not on the original path. The principal square root forces x ≥ 0.',
        3,
      );
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Projectile motion                                                          */
/* -------------------------------------------------------------------------- */

const projectileGenerators: Generator[] = [
  {
    id: 'proj-max',
    make: (hard = false) => {
      if (hard) {
        const v0 = pick([20, 28, 36, 44, 52, 60, 68, 76, 84, 92, 100]);
        const h0 = pick([0, 10, 20, 30, 40, 50, 60, 80, 100]);
        const tmax = v0 / 32;
        const hmax = h0 + (v0 * v0) / 64;
        const tDisplay = fracLatex(v0, 32);
        const hDisplay = fracLatex(h0 * 64 + v0 * v0, 64);
        const model = polyLatex(
          [
            { c: -16, e: 2 },
            { c: v0, e: 1 },
            { c: h0, e: 0 },
          ],
          't',
        );
        return makeDraft(
          `The height in feet of a projectile after t seconds is $h(t)=${model}$. Find the time it reaches its maximum height and the maximum height. Give exact values.`,
          [
            numberField('t', tmax, {
              label: 'Time to maximum height (seconds)',
              answerDisplay: tDisplay,
            }),
            numberField('h', hmax, { label: 'Maximum height (feet)', answerDisplay: hDisplay }),
          ],
          [
            {
              title: 'Find the time coordinate of the vertex.',
              body: `$$t_{\\max}=-\\frac{b}{2a}=-\\frac{${v0}}{2(-16)}=\\frac{${v0}}{32}=${tDisplay}$$`,
            },
            {
              title: 'Evaluate the height at that time.',
              body: `$$h_{\\max}=h_{0}+\\frac{v_{0}^2}{64}=${h0}+\\frac{${v0}^2}{64}=${hDisplay}$$`,
            },
          ],
          'The maximum height is the vertex. Find the time first, then substitute it into h(t). The coefficients do not need to divide evenly.',
          3,
        );
      }
      const v0 = pick([32, 48, 64, 80, 96]);
      const h0 = pick([0, 16, 20, 36, 40, 50, 64, 80, 100]);
      const tmax = v0 / 32;
      const hmax = h0 + (v0 * v0) / 64;
      const model = polyLatex(
        [
          { c: -16, e: 2 },
          { c: v0, e: 1 },
          { c: h0, e: 0 },
        ],
        't',
      );
      return makeDraft(
        `The height in feet of a projectile after t seconds is $h(t)=${model}$. Find the time it reaches its maximum height and the maximum height.`,
        [
          numberField('t', tmax, {
            label: 'Time to maximum height (seconds)',
            answerDisplay: fracLatex(v0, 32),
          }),
          numberField('h', hmax, { label: 'Maximum height (feet)' }),
        ],
        [
          {
            title: 'Find the time coordinate of the vertex.',
            body: `$$t_{\\max}=-\\frac{b}{2a}=-\\frac{${v0}}{2(-16)}=\\frac{${v0}}{32}=${fracLatex(v0, 32)}$$`,
          },
          {
            title: 'Evaluate the height at that time.',
            body: `$$h_{\\max}=h_0+\\frac{v_0^2}{64}=${h0}+\\frac{${v0}^2}{64}=${hmax}$$`,
          },
        ],
        'The maximum height is the vertex. Find the time first, then substitute it into h(t).',
        2,
      );
    },
  },
  {
    id: 'proj-ground',
    make: (hard = false) => {
      if (hard) {
        const n = rint(1, 6);
        let m = n + rint(4, 12);
        while (m % 4 === 0) m = n + rint(4, 12);
        const v0 = 4 * (m - n);
        const h0 = m * n;
        const posDisplay = fracLatex(m, 4);
        const negDisplay = fracLatex(n, 4);
        const model = polyLatex(
          [
            { c: -16, e: 2 },
            { c: v0, e: 1 },
            { c: h0, e: 0 },
          ],
          't',
        );
        return makeDraft(
          `A projectile is launched from a height of ${h0} feet with an initial upward velocity of ${v0} feet per second. Its height is $h(t)=${model}$. When does the projectile hit the ground? Give the exact time.`,
          [
            numberField('t', m / 4, {
              label: 'Time to hit the ground (seconds)',
              answerDisplay: posDisplay,
            }),
          ],
          [
            {
              title: 'Set the height equal to zero.',
              body: `$$-16t^2+${v0}t+${h0}=0$$`,
            },
            {
              title: 'Factor the quadratic.',
              body: `$$-16\\left(t-${posDisplay}\\right)\\left(t+${negDisplay}\\right)=0$$`,
            },
            {
              title: 'Solve for t and reject the negative time.',
              body: `$$t=${posDisplay}\\quad\\text{or}\\quad t=-${negDisplay}$$The landing time must be positive, so $$t=${posDisplay}\\text{ seconds}$$`,
            },
          ],
          'Set h(t) = 0 and keep the positive time. The roots may be fractions, so factor carefully or use the quadratic formula.',
          3,
        );
      }
      const rNeg = -rint(1, 3);
      const rPos = rint(4, 7);
      const v0 = 16 * (rPos + rNeg);
      const h0 = -16 * rNeg * rPos;
      const model = polyLatex(
        [
          { c: -16, e: 2 },
          { c: v0, e: 1 },
          { c: h0, e: 0 },
        ],
        't',
      );
      return makeDraft(
        `A projectile is launched from a height of ${h0} feet with an initial upward velocity of ${v0} feet per second. Its height is $h(t)=${model}$. When does the projectile hit the ground?`,
        [numberField('t', rPos, { label: 'Time to hit the ground (seconds)' })],
        [
          {
            title: 'Set the height equal to zero.',
            body: `$$-16t^2+${v0}t+${h0}=0$$`,
          },
          {
            title: 'Factor the quadratic.',
            body: `$$-16(t-${rPos})(t+${Math.abs(rNeg)})=0$$`,
          },
          {
            title: 'Solve for t and reject the negative time.',
            body: `$$t=${rPos}\\quad\\text{or}\\quad t=-${Math.abs(rNeg)}$$The landing time must be positive, so $$t=${rPos}\\text{ seconds}$$`,
          },
        ],
        'Set h(t) = 0 and keep the positive time. The negative root is outside the real situation.',
        2,
      );
    },
  },
  {
    id: 'proj-height',
    make: (hard = false) => {
      if (hard) {
        const v0 = pick([32, 40, 48, 56, 64, 72, 80, 96, 112]);
        const h0 = pick([0, 8, 16, 20, 32, 48, 64, 80]);
        const q = pick([2, 4]);
        const p = pick([1, 3]);
        const tLatex = fracLatex(p, q);
        const hNum = -16 * p * p + v0 * p * q + h0 * q * q;
        const hDisplay = fracLatex(hNum, q * q);
        const tmax = v0 / 32;
        const tmaxDisplay = fracLatex(v0, 32);
        const model = polyLatex(
          [
            { c: -16, e: 2 },
            { c: v0, e: 1 },
            { c: h0, e: 0 },
          ],
          't',
        );
        return makeDraft(
          `The height in feet of a projectile after t seconds is $h(t)=${model}$. Find the height at $t=${tLatex}$ seconds and the time it reaches its maximum height. Give exact values.`,
          [
            numberField('h', hNum / (q * q), {
              label: `Height at $t=${tLatex}$ (feet)`,
              answerDisplay: hDisplay,
            }),
            numberField('t', tmax, {
              label: 'Time to maximum height (seconds)',
              answerDisplay: tmaxDisplay,
            }),
          ],
          [
            {
              title: 'Substitute the fractional time into the model.',
              body: `$$h\\left(${tLatex}\\right)=-16\\left(${tLatex}\\right)^2+${v0}\\left(${tLatex}\\right)+${h0}=${hDisplay}$$`,
            },
            {
              title: 'Find the vertex time.',
              body: `$$t_{\\max}=-\\frac{b}{2a}=-\\frac{${v0}}{2(-16)}=\\frac{${v0}}{32}=${tmaxDisplay}$$`,
            },
          ],
          'Square the fraction before multiplying by −16. For the maximum, use −b/(2a) with b equal to the initial velocity.',
          3,
        );
      }
      let v0 = pick([48, 56, 64, 72, 80, 96, 112]);
      let h0 = pick([0, 8, 16, 20, 32, 48, 64, 80]);
      let k = rint(1, 2);
      let h = -16 * k * k + v0 * k + h0;
      let guard = 0;
      while (h <= 0 && guard < 30) {
        v0 = pick([64, 72, 80, 96, 112]);
        h0 = pick([16, 20, 32, 48, 64, 80]);
        k = rint(1, 2);
        h = -16 * k * k + v0 * k + h0;
        guard += 1;
      }
      const model = polyLatex(
        [
          { c: -16, e: 2 },
          { c: v0, e: 1 },
          { c: h0, e: 0 },
        ],
        't',
      );
      return makeDraft(
        `The height in feet of a projectile after t seconds is $h(t)=${model}$. Find the height of the projectile at $t=${k}$ seconds.`,
        [numberField('h', h, { label: `Height at t=${k} (feet)` })],
        [
          {
            title: 'Substitute t into the model.',
            body: `$$h(${k})=-16(${k})^2+${v0}(${k})+${h0}$$`,
          },
          {
            title: 'Square first, then multiply and add.',
            body: `$$h(${k})=-16(${k * k})+${v0 * k}+${h0}=${h}$$`,
          },
        ],
        'Square t before multiplying by −16. The term −16t² is not (−16t)².',
        1,
      );
    },
  },
  {
    id: 'proj-two-values',
    make: (hard = false) => {
      if (hard) {
        const h0 = pick([0, 12, 20, 24, 36, 40, 48, 60]);
        let m = rint(1, 5);
        let n = m + rint(3, 9);
        while (m % 4 === 0 && n % 4 === 0) {
          m = rint(1, 5);
          n = m + rint(3, 9);
        }
        const v0 = 4 * (m + n);
        const target = h0 + m * n;
        const t1Display = fracLatex(m, 4);
        const t2Display = fracLatex(n, 4);
        const model = polyLatex(
          [
            { c: -16, e: 2 },
            { c: v0, e: 1 },
            { c: h0, e: 0 },
          ],
          't',
        );
        const shifted = polyLatex(
          [
            { c: -16, e: 2 },
            { c: v0, e: 1 },
            { c: h0 - target, e: 0 },
          ],
          't',
        );
        return makeDraft(
          `The height in feet of a projectile after t seconds is $h(t)=${model}$. At what two times is the projectile ${target} feet high? Enter the smaller time first. Give exact values.`,
          [
            numberField('t1', m / 4, { label: 'Smaller time (seconds)', answerDisplay: t1Display }),
            numberField('t2', n / 4, { label: 'Larger time (seconds)', answerDisplay: t2Display }),
          ],
          [
            {
              title: 'Set the height equal to the target height.',
              body: `$$-16t^2+${v0}t+${h0}=${target}$$`,
            },
            {
              title: 'Move every term to one side.',
              body: `$$${shifted}=0$$`,
            },
            {
              title: 'Factor the quadratic.',
              body: `$$-16\\left(t-${t1Display}\\right)\\left(t-${t2Display}\\right)=0$$`,
            },
            {
              title: 'Solve for the two times.',
              body: `$$t=${t1Display}\\quad\\text{or}\\quad t=${t2Display}$$`,
            },
          ],
          'Setting h(t) equal to the target height gives a quadratic. Factor with the fractional times or use the quadratic formula, then keep both positive times.',
          3,
        );
      }
      const v0 = pick([64, 80, 96]);
      const h0 = pick([0, 16, 20, 36, 50, 80, 100]);
      const h2 = -64 + 2 * v0 + h0;
      const tmax = v0 / 32;
      return makeDraft(
        `A projectile is launched upward from an initial height of ${h0} feet with an initial velocity of ${v0} feet per second. Its height after t seconds is $h(t)=-16t^2+v_0t+h_0$. Find its height after 2 seconds and the time it reaches its maximum height.`,
        [
          numberField('h', h2, { label: 'Height after 2 seconds (feet)' }),
          numberField('t', tmax, {
            label: 'Time to maximum height (seconds)',
            answerDisplay: fracLatex(v0, 32),
          }),
        ],
        [
          {
            title: 'Substitute t = 2 into the height model.',
            body: `$$h(2)=-16(2)^2+${v0}(2)+${h0}=-64+${2 * v0}+${h0}=${h2}$$`,
          },
          {
            title: 'Find the vertex time.',
            body: `$$t_{\\max}=-\\frac{b}{2a}=-\\frac{${v0}}{2(-16)}=\\frac{${v0}}{32}=${fracLatex(v0, 32)}$$`,
          },
        ],
        'The constant term is the initial height and the coefficient of t is the initial velocity. The maximum occurs at the vertex.',
        2,
      );
    },
  },
];

export const unit1Generators = {
  vectors: vectorGenerators,
  vvf: vvfGenerators,
  projectile: projectileGenerators,
};
