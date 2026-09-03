type prop = {
  pre: string;
  term: string;
  preNum: string;
  curr: string;
};
function invoicingSettingPreview({ pre, term, preNum, curr }: prop) {
  return (
    <div className="mt-3 border-t border-border pt-6">
      <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-muted">
        Invoice preview
      </p>
      <article className="mt-3 max-w-md rounded-sm border border-border bg-secondary p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Settled Studio</p>
            <p className="mt-1 text-xs text-muted">hello@settledstudio.com</p>
          </div>
          <p className="font-mono text-xs ">
            {pre}
            {preNum}
          </p>
        </div>
        <div className="mt-5 border-y border-border py-3 text-xs text-muted">
          <div className="flex justify-between">
            <span>Website design</span>
            <span className="text-white">{curr}1,250.00</span>
          </div>
        </div>
        <div className="mt-3 flex justify-between text-xs">
          <span className="text-muted">{term}</span>
          <span className="font-semibold text-white">Total {curr}1,250.00</span>
        </div>
      </article>
    </div>
  );
}

export default invoicingSettingPreview;
