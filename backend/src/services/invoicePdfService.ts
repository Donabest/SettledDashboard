import { prisma } from "../lib/client.ts";
import { invoiceTemplate } from "../template/invoicePdfTemplate.ts";
import AppError from "../utils/appError.ts";
import puppeteer from "puppeteer";
export const generateInvoicePdf = async (invoiceId: string, userId: string) => {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId,
    },
    include: {
      client: true,
      items: true,
      payments: true,
      paymentSchedule: {
        orderBy: {
          order: "asc",
        },
      },
    },
  });
  if (!invoice) {
    throw new AppError("Invoice not found", 404);
  }

  const html = invoiceTemplate(invoice);

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
    timeout: 60_000,
  });
  try {
    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "load",
    });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
};
