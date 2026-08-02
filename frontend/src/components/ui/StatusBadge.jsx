import { TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../utils/constants';

export default function StatusBadge({ status, colorMap = TASK_STATUS_COLORS, labelMap = TASK_STATUS_LABELS }) {
  const classes = colorMap[status] || 'bg-ink-100 text-ink-600';
  const label = labelMap[status] || status;

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}>
      {label}
    </span>
  );
}
