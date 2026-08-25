export function Field({
  label,
  value,
  placeholder,
}: {
  label: string;
  value?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </span>
      <input
        defaultValue={value}
        placeholder={placeholder}
        className="w-full rounded-sm border border-border bg-secondary px-3 py-2.5 text-sm text-white outline-none placeholder:text-muted "
      />
    </label>
  );
}
