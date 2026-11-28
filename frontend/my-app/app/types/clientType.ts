export type clientType = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  createdAt: Date;
  updatedAt: Date;
  invoices: clientInvoiceType[];
};

export type clientInvoiceType = {
  status: "PAID" | "UNPAID" | "PARTIALLY_PAID";
  total: string;
  dueDate: Date;
};
