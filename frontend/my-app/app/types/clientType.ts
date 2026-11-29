export type clientType = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  country: string;
  createdAt: Date;
  updatedAt: Date;
  invoiceCount: number;
  totalBilled: number;
};
