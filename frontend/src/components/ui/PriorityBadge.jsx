import { PRIORITY_COLORS, PRIORITY_LABELS } from '../../utils/constants';

export default function PriorityBadge({ priority }) {
  const classes = PRIORITY_COLORS[priority] || 'bg-ink-100 text-ink-600';
  const label = PRIORITY_LABELS[priority] || priority;

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}>
      {label}
    </span>
  );
}
