import { useCreateInvoice } from "@/app/context/useCreateInvoice";

function InvoiceTerm() {
  const { terms, setTerms, setNotes, notes } = useCreateInvoice();
  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold">Terms & note</h2>
        <p className="mt-1 text-xs text-muted">
          Keep both short and clear for your client.
        </p>
      </div>
      <div className="space-y-4">
        <label>
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted">
            <span className="normal-case font-normal text-muted/70">
              (optional)
            </span>
          </span>
          <textarea
            value={terms}
            onChange={(event) => setTerms([event.target.value])}
            rows={2}
            className="input resize-none"
            placeholder="e.g. Payment due within 14 days."
          />
        </label>
        <label>
          <span className="label">
            Note to client{" "}
            <span className="normal-case font-normal text-muted/70">
              (optional)
            </span>
          </span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            className="input resize-none"
          />
        </label>
      </div>
    </div>
  );
}

export default InvoiceTerm;
