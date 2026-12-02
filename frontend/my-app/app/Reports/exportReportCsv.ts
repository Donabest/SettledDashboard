import type { ReportData } from "../services/reportApi";

function quote(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export function exportReportCsv(report: ReportData) {
  const rows: (string | number)[][] = [
    ["Report", "Value"],
    ["Period start", report.period.startDate],
    ["Period end", report.period.endDate],
    ["Currency", report.currency],
    ["Revenue received", report.kpis.totalRevenue],
    ["Payment rate (%)", report.kpis.paymentRate.toFixed(1)],
    ["Outstanding", report.kpis.totalOutstanding],
    ["Overdue", report.kpis.totalOverdue],
    ["Average invoice", report.kpis.averageInvoice],
    [],
    ["Monthly activity", "Received", "Open balance"],
    ...report.monthlyRevenue.map((row) => [row.month, row.paid, row.pending]),
    [],
    ["Top clients", "Invoices", "Collected", "Share (%)"],
    ...report.topClients.map((client) => [
      client.name,
      client.invoiceCount,
      client.paid,
      client.share.toFixed(1),
    ]),
  ];
  const csv = rows.map((row) => row.map(quote).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `report-${report.period.startDate.slice(0, 10)}-to-${report.period.endDate.slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
