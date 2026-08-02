import { format, formatDistanceToNow, isPast, parseISO } from 'date-fns';

export function formatDate(value, pattern = 'dd MMM yyyy') {
  if (!value) return '—';
  const date = typeof value === 'string' ? parseISO(value) : value;
  try {
    return format(date, pattern);
  } catch {
    return '—';
  }
}

export function formatDateTime(value) {
  return formatDate(value, 'dd MMM yyyy, HH:mm');
}

export function formatRelativeTime(value) {
  if (!value) return '—';
  const date = typeof value === 'string' ? parseISO(value) : value;
  try {
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '—';
  }
}

export function isOverdue(deadline, status) {
  if (!deadline || status === 'COMPLETED') return false;
  try {
    return isPast(parseISO(deadline));
  } catch {
    return false;
  }
}

export function todayIso() {
  return format(new Date(), 'yyyy-MM-dd');
}
