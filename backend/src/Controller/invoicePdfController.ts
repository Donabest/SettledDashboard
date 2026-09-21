import type { Request } from "express";
import { catchAsync } from "../utils/catchAsync.ts";
import type { paramInvoice } from "../lib/type.ts";
import { generateInvoicePdf } from "../services/invoicePdfService.ts";

export const downloadInvoicePdf = catchAsync(
  async (req: Request<paramInvoice>, res) => {
    const { invoiceId } = req.params;

    const pdf = await generateInvoicePdf(invoiceId, req.user.id);

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${invoiceId}.pdf"`,
    });

    res.send(pdf);
  },
);
