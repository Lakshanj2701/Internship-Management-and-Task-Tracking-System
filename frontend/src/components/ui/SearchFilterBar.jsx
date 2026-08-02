import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

export default function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search…',
  filters,
  debounceMs = 400,
}) {
  const [localValue, setLocalValue] = useState(searchValue || '');
  const timeoutRef = useRef(null);

  useEffect(() => {
    setLocalValue(searchValue || '');
  }, [searchValue]);

  useEffect(() => () => timeoutRef.current && clearTimeout(timeoutRef.current), []);

  function handleChange(event) {
    const value = event.target.value;
    setLocalValue(value);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => onSearchChange(value), debounceMs);
  }

  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-xs">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <input
          type="text"
          value={localValue}
          onChange={handleChange}
          placeholder={searchPlaceholder}
          className="w-full rounded-full border border-ink-200 bg-white py-2.5 pl-9 pr-4 text-sm text-ink-900 placeholder:text-ink-300 transition focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </div>
      {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
    </div>
  );
}
