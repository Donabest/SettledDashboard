import { Plus, Trash2 } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { LineItem } from "../types/types";

type invoiceItemProp = {
  setDiscount: Dispatch<SetStateAction<number>>;
  setTax: Dispatch<SetStateAction<number>>;
  setItems: Dispatch<SetStateAction<LineItem[]>>;
  tax: number;
  discount: number;
  items: LineItem[];
};

function InvoiceLineItem({
  setDiscount,
  setTax,
  setItems,
  tax,
  discount,
  items,
}: invoiceItemProp) {
  const updateItem = (
    id: number,
    field: keyof Omit<LineItem, "id">,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === "description" ? value : Number(value) || 0,
            }
          : item,
      ),
    );
  };
  return (
    <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Line items</h2>
          <p className="mt-1 text-xs text-muted">What are you billing for?</p>
        </div>
        <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted">
          {items.length} items
        </span>
      </div>
      <div className="hidden grid-cols-[minmax(0,1fr)_72px_110px_32px] gap-3 px-1 pb-2 text-[10px] font-semibold uppercase tracking-wide text-muted sm:grid">
        <span>Description</span>
        <span>Qty</span>
        <span>Rate</span>
        <span />
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="grid gap-3 rounded-md border border-border/80 bg-secondary/50 p-3 sm:grid-cols-[minmax(0,1fr)_72px_110px_32px] sm:items-center sm:rounded-none sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:px-1"
          >
            <input
              aria-label="Item description"
              value={item.description}
              onChange={(event) =>
                updateItem(item.id, "description", event.target.value)
              }
              className="input"
              placeholder="Description"
            />
            <input
              aria-label="Quantity"
              type="number"
              min="0"
              value={item.quantity}
              onChange={(event) =>
                updateItem(item.id, "quantity", event.target.value)
              }
              className="input"
            />
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-sm text-muted">
                $
              </span>
              <input
                aria-label="Rate"
                type="number"
                min="0"
                value={item.rate}
                onChange={(event) =>
                  updateItem(item.id, "rate", event.target.value)
                }
                className="input pl-6"
              />
            </div>
            <button
              onClick={() =>
                setItems((current) =>
                  current.filter((currentItem) => currentItem.id !== item.id),
                )
              }
              disabled={items.length === 1}
              className="justify-self-end rounded p-2 text-muted transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Remove line item"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() =>
          setItems((current) => [
            ...current,
            { id: Date.now(), description: "", quantity: 1, rate: 0 },
          ])
        }
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary transition hover:text-primary/75"
      >
        <Plus size={16} /> Add line item
      </button>
      <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
        <label>
          <span className="label">Discount</span>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              value={discount}
              onChange={(event) => setDiscount(Number(event.target.value) || 0)}
              className="input pr-8"
            />
            <span className="absolute right-3 top-2.5 text-sm text-muted">
              %
            </span>
          </div>
        </label>
        <label>
          <span className="label">Tax</span>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              value={tax}
              onChange={(event) => setTax(Number(event.target.value) || 0)}
              className="input pr-8"
            />
            <span className="absolute right-3 top-2.5 text-sm text-muted">
              %
            </span>
          </div>
        </label>
      </div>
    </div>
  );
}

export default InvoiceLineItem;
