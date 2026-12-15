import { FORMULAS } from '../data/formulas';
import type { TopicId } from '../types';
import { MathText } from './MathText';

export function TopicFormula({ topicId }: { topicId: TopicId }) {
  const items = FORMULAS[topicId];
  return (
    <div className="formula-list">
      {items.map((item) => (
        <div className="formula-item" key={item.title}>
          <h4>{item.title}</h4>
          {item.math && (
            <div className="formula-math">
              <MathText text={`$$${item.math}$$`} />
            </div>
          )}
          {item.note && (
            <p className="formula-note">
              <MathText text={item.note} />
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
