export type PolyTerm = { c: number; e: number };

export const rint = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const pick = <T,>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)];

export const shuffle = <T,>(items: readonly T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const rintNot = (min: number, max: number, excluded: number[] = []): number => {
  const blocked = new Set([0, ...excluded]);
  const options: number[] = [];
  for (let n = min; n <= max; n += 1) {
    if (!blocked.has(n)) options.push(n);
  }
  return pick(options);
};

export const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
};

export const reduceFraction = (n: number, d: number): [number, number] => {
  if (d === 0) return [n, 1];
  let num = n;
  let den = d;
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(Math.abs(num), den);
  return [num / g, den / g];
};

export const fracLatex = (n: number, d: number, force = false): string => {
  const [a, b] = reduceFraction(n, d);
  if (b === 1 && !force) return `${a}`;
  if (b === 1) return `\\frac{${a}}{1}`;
  return a < 0 ? `-\\frac{${-a}}{${b}}` : `\\frac{${a}}{${b}}`;
};

export const num = (value: number): string => {
  if (Number.isInteger(value)) return `${value}`;
  const rounded = Math.round(value * 1000) / 1000;
  return `${rounded}`;
};

export const relLatex = (op: string): string =>
  op === '<=' ? '\\le' : op === '>=' ? '\\ge' : op;

export const flipRel = (op: string): string =>
  op === '<' ? '>' : op === '>' ? '<' : op === '<=' ? '>=' : '<=';

export const isStrictRel = (op: string): boolean => op === '<' || op === '>';

export const subLatex = (a: number, b: number): string =>
  b < 0 ? `${a} - (${b})` : `${a} - ${b}`;

export const polyLatex = (
  rawTerms: PolyTerm[],
  variable = 'x',
  options: { leadingPlus?: boolean } = {},
): string => {
  const terms = [...rawTerms]
    .filter((term) => term.c !== 0)
    .sort((a, b) => b.e - a.e);
  if (terms.length === 0) return '0';

  let out = '';
  terms.forEach((term, index) => {
    const abs = Math.abs(term.c);
    const first = index === 0;
    if (first) {
      if (term.c < 0) out += '-';
      else if (options.leadingPlus) out += '+';
    } else {
      out += term.c < 0 ? ' - ' : ' + ';
    }

    if (term.e === 0) {
      out += `${abs}`;
      return;
    }

    if (abs !== 1) out += `${abs}`;
    out += term.e === 1 ? variable : `${variable}^{${term.e}}`;
  });
  return out;
};

export const linearLatex = (m: number, b: number, variable = 'x'): string =>
  polyLatex(
    [
      { c: m, e: 1 },
      { c: b, e: 0 },
    ],
    variable,
  );

export const affineLatex = (intercept: number, slope: number, variable = 't'): string => {
  if (slope === 0) return `${intercept}`;
  const slopePart = Math.abs(slope) === 1 ? variable : `${Math.abs(slope)}${variable}`;
  const sign = slope < 0 ? '-' : '+';
  if (intercept === 0) return slope < 0 ? `-${slopePart}` : slopePart;
  return `${intercept} ${sign} ${slopePart}`;
};

export const linearFactor = (root: number, variable = 'x'): string => {
  if (root === 0) return `(${variable})`;
  return root > 0 ? `(${variable} - ${root})` : `(${variable} + ${Math.abs(root)})`;
};

export const factorPower = (root: number, multiplicity: number, variable = 'x'): string => {
  const base = linearFactor(root, variable);
  return multiplicity > 1 ? `${base}^{${multiplicity}}` : base;
};

export const shiftedT = (h: number): string => {
  if (h === 0) return 't';
  return h > 0 ? `t + ${h}` : `t - ${Math.abs(h)}`;
};

export const twoVarLatex = (a: number, b: number): string => {
  const xPart = `${Math.abs(a) === 1 ? '' : Math.abs(a)}x`;
  const yPart = `${Math.abs(b) === 1 ? '' : Math.abs(b)}y`;
  const first = a < 0 ? `-${xPart}` : xPart;
  const second = b < 0 ? `- ${yPart}` : `+ ${yPart}`;
  return `${first} ${second}`;
};

export const standardLineLatex = (a: number, b: number, c: number): string =>
  `${twoVarLatex(a, b)} = ${c}`;

export const lineWithFractionSlopeLatex = (
  mNum: number,
  mDen: number,
  b: number,
  variable = 'x',
): string => {
  const [mn, md] = reduceFraction(mNum, mDen);
  let slopePart = '';
  if (md === 1) {
    slopePart = mn === 0 ? '' : mn === 1 ? variable : mn === -1 ? `-${variable}` : `${mn}${variable}`;
  } else {
    slopePart = `${mn < 0 ? '-' : ''}\\frac{${Math.abs(mn)}}{${md}}${variable}`;
  }
  if (mn === 0) return `${b}`;
  if (b === 0) return slopePart;
  return `${slopePart} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
};

export const complexLatex = (re: number, im: number): string => {
  const absIm = Math.abs(im);
  const imPart = absIm === 1 ? 'i' : `${absIm}i`;
  if (im === 0) return `${re}`;
  if (re === 0) return im > 0 ? imPart : `-${imPart}`;
  return `${re} ${im > 0 ? '+' : '-'} ${imPart}`;
};

export const rangeFive = (lo: number, hi: number): number[] => {
  const out: number[] = [];
  for (let n = lo; n <= hi; n += 1) out.push(n);
  return out;
};

export const uniquePush = (items: string[], value: string): boolean => {
  if (!items.includes(value)) {
    items.push(value);
    return true;
  }
  return false;
};

let sequence = 0;

export const makeProblemId = (topic: string): string => {
  sequence += 1;
  return `${topic}-${Date.now().toString(36)}-${sequence.toString(36)}`;
};
