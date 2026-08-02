import { Link } from 'react-router-dom';

const COLOR_MAP = {
  brand: 'bg-brand-50 text-brand-600',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  ink: 'bg-ink-100 text-ink-600',
};

export default function StatCard({ icon: Icon, label, value, color = 'ink', to }) {
  const content = (
    <div className="group flex items-center gap-4 rounded-2xl bg-white p-5 shadow-soft transition hover:shadow-card">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${COLOR_MAP[color]}`}>
        {Icon && <Icon size={20} />}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-ink-400">{label}</p>
        <p className="font-display text-2xl font-semibold text-ink-900">{value}</p>
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block">
        {content}
      </Link>
    );
  }

  return content;
}
