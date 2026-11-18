function FieldWrap({
  children,
  id,
  label,
  error,
}: {
  children: React.ReactNode;
  id: string;
  label: string;
  error: string | false;
}) {
  return (
    <div className="flex flex-col  space-y-2  mb-4">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
export default FieldWrap;
