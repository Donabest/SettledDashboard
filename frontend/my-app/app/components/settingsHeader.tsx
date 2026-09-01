function settingsHeader({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="border-b border-border pb-5">
      <h2 className="text-lg font-medium text-white">{title}</h2>
      <p className="mt-1 text-sm text-muted">{desc} </p>
    </div>
  );
}

export default settingsHeader;
