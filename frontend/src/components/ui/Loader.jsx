import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading…', fullPage = false, size = 20 }) {
  const content = (
    <div className="flex items-center justify-center gap-2 text-ink-400">
      <Loader2 size={size} className="animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (fullPage) {
    return <div className="flex min-h-[50vh] w-full items-center justify-center">{content}</div>;
  }

  return <div className="flex w-full items-center justify-center py-10">{content}</div>;
}
