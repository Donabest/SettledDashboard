import { prisma } from "../lib/client.ts";
import { invoiceTemplate } from "../template/invoicePdfTemplate.ts";
import AppError from "../utils/appError.ts";
import puppeteer, { Browser } from "puppeteer";
export const generateInvoicePdf = async (invoiceId: string, userId: string) => {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId,
    },
    include: {
      client: true,
      user: {
        select: {
          userSettings: {
            select: { paystackSubaccountCode: true },
          },
        },
      },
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

  let browserPromise: Promise<Browser> | null = null;
  const getBrowser = () =>
    (browserPromise ??= puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
      ],
    }));

  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: "load" });
    return Buffer.from(await page.pdf({ format: "A4", printBackground: true }));
  } finally {
    await page.close();
  }
};
