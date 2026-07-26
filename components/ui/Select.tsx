interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  placeholder: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

/**
 * A labelled dropdown built on a native `<select>`.
 *
 * Native rather than a custom listbox: keyboard support, screen-reader
 * semantics and the platform picker on mobile all come for free, and it adds
 * no dependencies. A hand-rolled version would be more code and less accessible.
 */
export function Select({
  id,
  label,
  value,
  options,
  placeholder,
  disabled = false,
  onChange,
}: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-ink-soft"
      >
        {label}
      </label>

      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-xl border border-line bg-surface px-4 py-3 pr-10
                     text-base text-ink shadow-sm transition
                     hover:border-ink-soft/40
                     focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/60
                     disabled:cursor-not-allowed disabled:bg-cream disabled:text-ink-soft/60"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Decorative chevron — the native arrow is hidden by appearance-none. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
        >
          <path
            d="M5 7.5 10 12.5 15 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
