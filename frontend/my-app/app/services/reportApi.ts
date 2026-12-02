import { apiFetch } from "./apiFetch";

export type ReportRange = {
  startDate?: string;
  endDate?: string;
};

export type ReportData = {
  currency: string;
  period: { startDate: string; endDate: string };
  kpis: {
    totalRevenue: number;
    paymentRate: number;
    totalOutstanding: number;
    totalOverdue: number;
    averageInvoice: number;
  };
  invoiceCounts: {
    total: number;
    paid: number;
    outstanding: number;
    overdue: number;
  };
  collectionHealth: {
    collected: number;
    outstanding: number;
    overdue: number;
    rate: number;
  };
  comparisons: {
    revenue: number;
    paymentRate: number;
    outstanding: number;
    averageInvoice: number;
  };
  monthlyRevenue: { month: string; paid: number; pending: number }[];
  topClients: {
    id: string;
    name: string;
    invoiceCount: number;
    paid: number;
    share: number;
  }[];
};

type ReportResponse = { status: string; data: ReportData };

export function getReport(range: ReportRange) {
  const params = new URLSearchParams();
  if (range.startDate) params.set("startDate", range.startDate);
  if (range.endDate) params.set("endDate", range.endDate);
  const query = params.size ? `?${params.toString()}` : "";
  return apiFetch<ReportResponse>(`dashboard/report${query}`);
}
