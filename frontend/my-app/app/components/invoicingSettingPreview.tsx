import { formatMoney } from "../utils/format";

type Props = {
  prefix: string;
  invoiceNumber: number;
  currency: string;
  dueDays: number;
  businessName: string;
  businessEmail: string;
};

export default function InvoicingSettingPreview({
  prefix,
  invoiceNumber,
  currency,
  dueDays,
  businessName,
  businessEmail,
}: Props) {
  const terms = dueDays === 0 ? "Due on receipt" : `Due within ${dueDays} days`;
  return (
    <div className="mt-7 border-t border-border pt-6">
      <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-muted">
        Invoice preview
      </p>
      <article className="mt-3 w-full max-w-md border border-border bg-secondary p-3 sm:p-5">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="wrap-break-word text-sm font-semibold text-white">
              {businessName}
            </p>
            <p className="mt-1 break-all text-xs text-muted">{businessEmail}</p>
          </div>
          <p className="max-w-[45%] break-all text-right font-mono text-[10px] text-white sm:text-xs">
            {prefix}
            {invoiceNumber || "Next"}
          </p>
        </div>
        <div className="mt-5 border-y border-border py-3 text-xs text-muted">
          <div className="flex justify-between gap-3">
            <span>Invoice item</span>
            <span className="text-white">{formatMoney(1250, currency)}</span>
          </div>
        </div>
        <div className="mt-3 flex justify-between gap-3 text-xs">
          <span className="text-muted">{terms}</span>
          <span className="font-semibold text-white">
            Total {formatMoney(1250, currency)}
          </span>
        </div>
      </article>
    </div>
  );
}
