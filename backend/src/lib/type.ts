export interface InvoiceParams {
  id: string;
}

export interface customHttpError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
}
