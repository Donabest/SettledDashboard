type status = "PAID" | "UNPAID" | "PARTIALLY_PAID";
type PaymentScheduleStatus = "PENDING" | "ON_HOLD" | "PAID";
export type invoiceType = {
  businessSnapshot: {
    accountName: string | null;
    accountNumber: string | null;
    bankName: string | null;
    businessAddress: string | null;
    businessEmail: string | null;
    businessName: string | null;
    businessPhone: string | null;
    BTCAddress: string | null;
    currency: string;
    defaultTaxRate: number;
    invoiceNumber: number;
    invoicePrefix: string;
    paymentInstructions: string;
  };
  clientId: string;
  clientSnapshot: {
    address: string;
    city: string;
    country: string;
    email: string;
    name: string;
    phone: string;
  };
  createdAt: Date;
  daysUntilDue: number;
  discount: string;
  dueDate: Date;
  id: string;
  invoiceViewAt: string | null;
  isOverdue: boolean;
  issueDate: Date;
  items: {
    amount: string;
    description: string;
    id: string;
    invoiceId: string;
    quantity: string;
    unitPrice: string;
  }[];

  notes: string;
  number: string;
  paidAt: Date | null;
  paymentSchedule: {
    amount: string;
    createdAt: Date;
    description: string;
    dueDate: Date;
    id: string;
    invoiceId: string;
    order: number;
    percentage: string;
    status: PaymentScheduleStatus;
    updatedAt: Date;
  }[];
  payments: {
    amount: string;
    channel: string | null;
    id: string;
    invoiceId: string;
    reference: string;
    status: string;
  }[];

  slug: string;
  splitPayment: boolean;
  status: status;
  subtotal: string;
  taxRate: string;
  taxTotal: string;
  terms: string[];
  title: string;
  total: string;
  userId: string;
  invRef: string;
};
