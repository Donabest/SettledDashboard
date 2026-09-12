06-DASHBOARD-ANALYTICS.md: Dashboard & Analytics Module

1. Purpose

The Dashboard and Analytics module provides high-level business intelligence for Settled users. It consolidates aggregated financial performance metrics—such as total revenue, outstanding balances, overdue invoices, and monthly earnings—into a single high-performance API endpoint.

2. What I Already Have

[x] Invoice statistics (GET /api/v1/invoices/stats)

[x] Monthly revenue statistics (GET /api/v1/invoices/monthly-stats)

[ ] Needs improvement: Consolidate scattered metrics into a unified, single-endpoint aggregation (GET /api/v1/dashboard/stats) to prevent frontend API waterfall calls.

3. Features Required

MVP / Required

Single unified statistics response (GET /api/v1/dashboard/stats).

Key Performance Indicators (KPIs): Total Revenue, Total Outstanding (Unpaid), Overdue Amount, Total Drafts count.

Client Aggregation: Total Active Clients count.

Revenue Chart Data: Monthly revenue grouping for the last 6-12 months.

Important

Date range filtering (startDate, endDate).

Later / Optional

CSV export for reporting summaries.

4. Endpoint Map

GET /api/v1/dashboard/stats

Purpose: Retrieve all high-level business dashboard metrics in one request.

Authentication: Required (protect).

Query Params: startDate=2026-01-01&endDate=2026-12-31.

Response (200 OK):

{
"status": "success",
"data": {
"kpis": {
"totalRevenue": 15400.00,
"totalOutstanding": 3200.00,
"totalOverdue": 1100.00,
"draftCount": 4,
"activeClients": 12
},
"monthlyRevenue": [
{ "month": "Jan 2026", "revenue": 4500.00 },
{ "month": "Feb 2026", "revenue": 5200.00 },
{ "month": "Mar 2026", "revenue": 5700.00 }
]
}
}

5. Database Query Requirements

Dashboard metrics are computed using Prisma aggregation methods:

// Example aggregation query structure
const totalRevenue = await prisma.invoice.aggregate({
\_sum: { total: true },
where: { userId, status: 'PAID' }
});

const totalOutstanding = await prisma.invoice.aggregate({
\_sum: { total: true },
where: { userId, status: 'UNPAID' }
});

6. Data Flow

Frontend Dashboard Load
│
▼
GET /api/v1/dashboard/stats
│
▼
dashboardController.getDashboardStats
│
▼
Execute Parallel Prisma Aggregations (Promise.all)
├── Aggregate PAID total
├── Aggregate UNPAID total
├── Aggregate OVERDUE total
└── Group monthly earnings by date
│
▼
Return consolidated single JSON payload

7. Business Rules

Revenue Definition: "Total Revenue" includes ONLY invoices with status PAID.

"Total Outstanding" includes invoices with status UNPAID.

Invoices with status DRAFT or CANCELLED must be excluded from financial performance totals.

8. Validation Rules (Zod)

Dashboard Query Schema: Optional ISO date string startDate, optional ISO date string endDate.

9. Authorization Matrix

Action

Owner

Other User

Admin

View Dashboard Stats

Yes

No

Yes (Admin view)

10. Edge Cases & Handling

New User with Zero Invoices: Aggregations will return null for \_sum. Use fallback nullish coalescing (totalRevenue.\_sum.total ?? 0) to avoid returning null values to frontend.

11. Error Responses

400 Bad Request: Invalid date range parameters.

401 Unauthorized: Token missing.

12. Implementation Checklist

Logic & Controllers

[ ] Create dashboardController.getDashboardStats.

[ ] Implement Promise.all aggregate queries in Prisma.

[ ] Handle nullish sum values gracefully.

[ ] Build monthly date-grouping transformer.

Routes

[ ] Create dashboardRoutes.ts.

[ ] Register under /api/v1/dashboard.

13. Testing Checklist

[ ] New accounts return $0.00 totals across all KPIs without crashing.

[ ] Marking an invoice as PAID immediately updates total revenue count.

[ ] Draft and Cancelled invoices are excluded from total revenue.

14. Definition of Done

The Dashboard module is finished when a single HTTP request retrieves accurate financial aggregate statistics without waterfall API calls.
