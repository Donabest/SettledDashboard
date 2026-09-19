export interface paramId {
  id: string;
}
export interface paramSlug {
  slug: string;
}
export interface paramPaymentId {
  invoiceId: string;
  scheduleId: string;
}

export interface customHttpError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
}
