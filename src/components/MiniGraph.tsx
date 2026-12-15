import { useId } from 'react';
import type { RationalGraphSpec } from '../types';

type MiniGraphProps = {
  spec: RationalGraphSpec;
};

const WIDTH = 180;
const HEIGHT = 128;
const X_MIN = -5;
const X_MAX = 5;
const Y_MIN = -4;
const Y_MAX = 4;

const sx = (x: number) => ((x - X_MIN) / (X_MAX - X_MIN)) * WIDTH;
const sy = (y: number) => ((Y_MAX - y) / (Y_MAX - Y_MIN)) * HEIGHT;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const curvePath = (spec: RationalGraphSpec, from: number, to: number): string => {
  let d = '';
  let drawing = false;
  const steps = Math.max(40, Math.ceil(Math.abs(to - from) * 90));
  for (let index = 0; index <= steps; index += 1) {
    const x = from + ((to - from) * index) / steps;
    const dx = x - spec.h;
    if (Math.abs(dx) < 0.015) {
      drawing = false;
      continue;
    }
    const y =
      spec.type === 'reciprocal'
        ? spec.a / dx + spec.k
        : spec.a / (dx * dx) + spec.k;
    if (!Number.isFinite(y) || Math.abs(y) > 40) {
      drawing = false;
      continue;
    }
    const px = sx(clamp(x, -5.15, 5.15));
    const py = sy(clamp(y, -5.2, 5.2));
    if (!drawing) {
      d += `M ${px.toFixed(2)} ${py.toFixed(2)} `;
      drawing = true;
    } else {
      d += `L ${px.toFixed(2)} ${py.toFixed(2)} `;
    }
  }
  return d.trim();
};

export function MiniGraph({ spec }: MiniGraphProps) {
  const clipId = useId().replace(/:/g, '');
  const left = curvePath(spec, X_MIN - 0.1, spec.h);
  const right = curvePath(spec, spec.h, X_MAX + 0.1);
  const showVa = spec.h >= X_MIN && spec.h <= X_MAX;
  const showHa = spec.k >= Y_MIN && spec.k <= Y_MAX;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={WIDTH} height={HEIGHT} />
        </clipPath>
      </defs>
      <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="#F6F9F5" />
      <g clipPath={`url(#${clipId})`}>
        {[-4, -3, -2, -1, 1, 2, 3, 4].map((x) => (
          <line
            key={`x-${x}`}
            x1={sx(x)}
            y1={0}
            x2={sx(x)}
            y2={HEIGHT}
            stroke="#DCE7DF"
            strokeWidth="1"
          />
        ))}
        {[-3, -2, -1, 1, 2, 3].map((y) => (
          <line
            key={`y-${y}`}
            x1={0}
            y1={sy(y)}
            x2={WIDTH}
            y2={sy(y)}
            stroke="#DCE7DF"
            strokeWidth="1"
          />
        ))}
        <line x1={sx(0)} y1={0} x2={sx(0)} y2={HEIGHT} stroke="#9AB0A6" strokeWidth="1.2" />
        <line x1={0} y1={sy(0)} x2={WIDTH} y2={sy(0)} stroke="#9AB0A6" strokeWidth="1.2" />
        {showVa && (
          <line
            x1={sx(spec.h)}
            y1={0}
            x2={sx(spec.h)}
            y2={HEIGHT}
            stroke="#7D9289"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />
        )}
        {showHa && (
          <line
            x1={0}
            y1={sy(spec.k)}
            x2={WIDTH}
            y2={sy(spec.k)}
            stroke="#7D9289"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />
        )}
        {left && (
          <path
            d={left}
            fill="none"
            stroke="#163B34"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {right && (
          <path
            d={right}
            fill="none"
            stroke="#163B34"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}
