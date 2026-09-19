export function calculateInvoiceTotal(
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[],
  taxRate: number,
  discount: number,
) {
  const calculatedItems = items.map((item) => ({
    ...item,
    amount: item.quantity * item.unitPrice,
  }));

  const subtotal = calculatedItems.reduce((sum, item) => sum + item.amount, 0);

  const taxTotal = subtotal * (taxRate / 100);
  const total = subtotal + taxTotal - discount;

  return {
    calculatedItems,
    subtotal,
    taxTotal,
    total,
  };
}

export function calculatePaymentSplitPer(
  schedule: {
    percentage: number;
    description: string;
  }[],
  total: number,
) {
  const totalPercentage = schedule.reduce(
    (sum, item) => sum + item.percentage,
    0,
  );

  const schedulePay = schedule.map((pay) => ({
    ...pay,
    amount: total * (pay.percentage / 100),
  }));

  return { totalPercentage, schedulePay };
}
