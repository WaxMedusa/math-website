import { STATUS_LABEL } from '../data/topics';
import type { TopicStatus } from '../types';

export function StatusPill({ status }: { status: TopicStatus }) {
  return <span className={`status-pill status-${status}`}>{STATUS_LABEL[status]}</span>;
}
