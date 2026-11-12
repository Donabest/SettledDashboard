import type { Request } from "express";
import { catchAsync } from "../utils/catchAsync.ts";
import type { paramInvoice } from "../lib/type.ts";
import { generateInvoicePdf } from "../services/invoicePdfService.ts";

export const downloadInvoicePdf = catchAsync(
  async (req: Request<paramInvoice>, res) => {
    const { invoiceId } = req.params;

    const pdf = await generateInvoicePdf(invoiceId, req.user.id);

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="invoice-${invoiceId}.pdf"`,
    );

    res.setHeader("Content-Length", pdf.length);

    res.end(pdf);

    // Puppeteer returns a Uint8Array in current versions. Express expects a
    // Buffer for an unmodified binary PDF response.
    res.send(Buffer.from(pdf));
  },
);
