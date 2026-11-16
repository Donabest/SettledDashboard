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
    <div className="flex flex-col  space-y-2  mb-4">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}
export default FieldWrap;
