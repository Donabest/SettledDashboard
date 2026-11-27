export type invoiceListItem = {
  description: string;
  quantity: number;
  unitPrice: number;
};

type schedulePayment = {
  percentage: Int16Array;
  description: string;
  dueDate: Date;
};

export type AuthValues = {
  name?: string;
  email: string;
  password: string;
  confirmPassword?: string;
};

export type loginValues = {
  email: string;
  password: string;
};

export type signupValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type createInvoiceValues = {
  title: string;
  dueDate: string;
  clientId: string;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  discount: number;
  splitPayment: boolean;
  status?: "PAID" | "UNPAID" | "PARTIALLY_PAID" | undefined;
  number?: string | undefined;
  taxRate?: number | undefined;
  notes?: string | undefined;
  invRef?: string | undefined;
  paymentSchedule?:
    | {
        percentage: number;
        description: string;
        dueDate: string;
      }[]
    | undefined;
};
