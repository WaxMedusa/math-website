import katex from 'katex';
import { useMemo } from 'react';

type MathTextProps = {
  text: string;
  className?: string;
};

type MathSegment =
  | { kind: 'display'; value: string }
  | { kind: 'inline'; value: string; tail: string }
  | { kind: 'text'; value: string };

const TOKEN = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

export function MathText({ text, className = '' }: MathTextProps) {
  const parts = useMemo(() => {
    const raw = text.split(TOKEN).filter((part) => part.length > 0);
    const segments: MathSegment[] = [];
    for (let index = 0; index < raw.length; index += 1) {
      const part = raw[index];
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
        segments.push({ kind: 'display', value: part.slice(2, -2) });
        continue;
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        let tail = '';
        const next = raw[index + 1];
        // Keep a period or comma attached to the inline math it follows.
        if (next && !next.startsWith('$')) {
          const match = next.match(/^[.,;:!?]+/);
          if (match) {
            tail = match[0];
            raw[index + 1] = next.slice(tail.length);
          }
        }
        segments.push({ kind: 'inline', value: part.slice(1, -1), tail });
        continue;
      }
      segments.push({ kind: 'text', value: part });
    }
    return segments.filter((segment) => segment.kind !== 'text' || segment.value.length > 0);
  }, [text]);

  return (
    <span className={`math-text ${className}`.trim()}>
      {parts.map((part, index) => {
        if (part.kind === 'display') {
          const html = katex.renderToString(part.value, {
            displayMode: true,
            throwOnError: false,
            strict: 'ignore',
            trust: false,
          });
          return (
            <span
              key={index}
              className="math-display"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (part.kind === 'inline') {
          const html = katex.renderToString(part.value, {
            displayMode: false,
            throwOnError: false,
            strict: 'ignore',
            trust: false,
          });
          return (
            <span
              key={index}
              className={`math-inline${part.tail ? ' has-tail' : ''}`}
            >
              <span dangerouslySetInnerHTML={{ __html: html }} />
              {part.tail && <span className="math-tail">{part.tail}</span>}
            </span>
          );
        }
        return <span key={index}>{part.value}</span>;
      })}
    </span>
  );
}
