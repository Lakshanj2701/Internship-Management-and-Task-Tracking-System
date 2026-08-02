const baseClasses =
  'w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 transition focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50 disabled:text-ink-400';

export default function FormField({
  label,
  registration,
  error,
  type = 'text',
  as = 'input',
  options,
  required,
  className = '',
  ...rest
}) {
  const id = rest.id || registration?.name;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
          {label} {required && <span className="text-brand-500">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea id={id} rows={4} className={baseClasses} {...registration} {...rest} />
      ) : as === 'select' ? (
        <select id={id} className={baseClasses} {...registration} {...rest}>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input id={id} type={type} className={baseClasses} {...registration} {...rest} />
      )}

      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error.message}</p>}
    </div>
  );
}
