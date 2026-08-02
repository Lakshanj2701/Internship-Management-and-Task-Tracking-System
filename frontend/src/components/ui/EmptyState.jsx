import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  message,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-ink-200 bg-white/60 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-100 text-ink-400">
        <Icon size={22} />
      </div>
      <p className="font-display text-base font-semibold text-ink-800">{title}</p>
      {message && <p className="max-w-sm text-sm text-ink-400">{message}</p>}
      {action}
    </div>
  );
}
