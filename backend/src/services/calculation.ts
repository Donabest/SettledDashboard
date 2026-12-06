import { Prisma } from "../../generated/prisma/client.ts";

export function calculateInvoiceTotal(
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[],
  taxRate: number,
  discount: number,
) {
  const calculatedItems = items.map((item) => {
    const quantity = new Prisma.Decimal(item.quantity);
    const unitPrice = new Prisma.Decimal(item.unitPrice);

    return {
      description: item.description,
      quantity,
      unitPrice,
      amount: quantity.mul(unitPrice),
    };
  });

  const subtotal = calculatedItems.reduce(
    (sum, item) => sum.add(item.amount),
    new Prisma.Decimal(0),
  );

  const decimalTaxRate = new Prisma.Decimal(taxRate);
  const decimalDiscountRate = new Prisma.Decimal(discount);
  const discountAmount = subtotal.mul(decimalDiscountRate).div(100);
  const taxableSubtotal = subtotal.sub(discountAmount);
  const taxTotal = taxableSubtotal.mul(decimalTaxRate).div(100);
  const total = taxableSubtotal.add(taxTotal);

  return {
    calculatedItems,
    subtotal,
    discountAmount,
    taxTotal,
    total,
  };
}

export function calculatePaymentSplitPer(
  schedule: { percentage: number; description: string; dueDate: string }[],
  total: Prisma.Decimal,
) {
  const totalPercentage = schedule.reduce(
    (sum, item) => sum + item.percentage,
    0,
  );

  const schedulePay = schedule.map((pay) => ({
    ...pay,
    amount: total.mul(pay.percentage).div(100),
  }));

  return {
    totalPercentage,
    schedulePay,
  };
}
