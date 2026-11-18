"use client";

import { AuthValues } from "../types/types";

function LoginInvoicePreview({ values }: { values: AuthValues }) {
  const fullName = values.name?.trim() ?? "john doe";
  const email = values.email.trim() || "johndoe@gmail.com";

  return (
    <aside
      aria-hidden="true"
      className="flex flex-col items-center justify-center gap-7  pl-40 max-[900px]:hidden"
    >
      <div className="relative w-[min(100%,420px)]">
        {/* back sheets */}
        <div className="absolute inset-0 translate-x-4 -translate-y-3 rotate-3 rounded-2xl bg-white/15" />
        <div className="absolute inset-0 -translate-x-2 -translate-y-1.5 -rotate-2 rounded-2xl bg-white/25" />
        {/* main sheet */}
        <div className="relative rounded-2xl bg-[#FAFAF7] p-7 text-neutral-900 shadow-[0_30px_70px_-20px_rgba(0,0,0,.7)]">
          {/* header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-unbounded text-xl font-medium tracking-tight">
                Invoice
              </h3>
              <p className="mt-1 text-xs text-neutral-500">#0042</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Paid
            </span>
          </div>

          {/* dates */}
          <div className="mt-5 flex gap-8 text-xs">
            <div>
              <p className="text-neutral-500">Issued</p>
              <p className="mt-0.5 font-medium">16 Nov 2026</p>
            </div>
            <div>
              <p className="text-neutral-500">Due</p>
              <p className="mt-0.5 font-medium">30 Nov 2026</p>
            </div>
          </div>

          {/* parties */}
          <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-neutral-100 p-4">
            <div>
              <p className="mb-1.5 text-xs text-neutral-500">From</p>
              <p className="text-sm font-medium leading-snug">{fullName}</p>
              <p className="text-xs leading-snug text-neutral-500">{email}</p>
            </div>
            <div>
              <p className="mb-1.5 text-xs text-neutral-500">Billed to</p>
              <p className="text-sm font-medium leading-snug">Adaeze Okafor</p>
              <p className="text-xs leading-snug text-neutral-500">
                Lekki Studio
              </p>
            </div>
          </div>

          {/* items */}
          <div className="mt-6">
            <div className="flex justify-between border-b border-neutral-200 pb-2 text-xs text-neutral-500">
              <span>Description</span>
              <span>Amount</span>
            </div>

            <div className="flex justify-between gap-4 border-b border-neutral-200 py-3">
              <div>
                <p className="text-sm font-medium">Brand identity design</p>
                <p className="text-xs text-neutral-500">
                  Logo, colors, typography
                </p>
              </div>
              <span className="text-sm tabular-nums">₦350,000</span>
            </div>

            <div className="flex justify-between gap-4 border-b border-neutral-200 py-3">
              <div>
                <p className="text-sm font-medium">Logo files and guidelines</p>
                <p className="text-xs text-neutral-500">SVG, PNG, brand PDF</p>
              </div>
              <span className="text-sm tabular-nums">₦100,000</span>
            </div>
          </div>

          {/* total */}
          <div className="mt-5 flex items-center justify-between rounded-xl bg-main px-5 py-4 text-white">
            <span className="text-sm text-white/60">Total</span>
            <span className="font-unbounded text-lg text-amber-300 tabular-nums">
              ₦450,000
            </span>
          </div>

          <p className="mt-4 text-center text-[11px] text-neutral-400">
            Paid by bank transfer · Ref SET-0042
          </p>

          {/* stamp */}
          <div className="pointer-events-none absolute right-7 bottom-40 rotate-[-8deg] rounded-md border-2 border-emerald-600/80 px-3.5 py-1 font-unbounded text-base font-semibold text-emerald-700/90 mix-blend-multiply stamp on">
            Settled
          </div>
        </div>
      </div>

      <p className="text-center text-sm leading-relaxed text-white/50 italic">
        This is what your clients will see.
      </p>
    </aside>
  );
}

export default LoginInvoicePreview;
