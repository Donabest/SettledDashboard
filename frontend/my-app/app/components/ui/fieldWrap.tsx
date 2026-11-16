function FieldWrap({
  children,
  id,
  label,
}: {
  children: React.ReactNode;
  id: string;
  label: string;
}) {
  return (
    <div className="flex flex-col space-y-3 mb-2">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}
export default FieldWrap;
