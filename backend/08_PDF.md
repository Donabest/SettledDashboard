08-PDF-DOCUMENTS.md: PDF Generation Module

1. Purpose

The PDF Generation module provides downloadable and printable binary PDF buffers of invoices on demand. It formats business branding, client address details, line items tables, payment terms, and totals into clean documents.

2. What I Already Have

[ ] Needs implementation: On-demand PDF buffer generation, PDF stream response endpoint (GET /api/v1/invoices/:id/pdf).

3. Features Required

MVP / Required

Streamed PDF document generation using PDFKit (or equivalent binary PDF library).

Route: GET /api/v1/invoices/:id/pdf.

Render dynamic snapshot data: Business Logo, Business Name/Address, Client Name/Address, Line Item table, Subtotal, Tax, Discount, Grand Total, Notes, Status Badge.

Set header: Content-Type: application/pdf.

Important

Dynamic filename attachment headers (Content-Disposition: inline; filename=Invoice-INV-0001.pdf).

Later / Optional

Custom PDF template selections.

4. Endpoint Map

GET /api/v1/invoices/:id/pdf

Purpose: Generate and stream PDF binary file.

Authentication: Required (protect) OR accessible via public access token/slug (/public/invoices/:slug/pdf).

Headers Returned:

Content-Type: application/pdf
Content-Disposition: inline; filename="Invoice-INV-0001.pdf"

5. Data Flow

GET /api/v1/invoices/:id/pdf
│
▼
protect Middleware / Public Slug check
│
▼
Fetch Invoice with Snapshot Data from PostgreSQL
│
▼
Pass Invoice Object to `pdfService.generateInvoicePDF(invoice)`
│
▼
PDFKit generates binary document stream buffer
│
▼
Pipe stream directly to Express `res`

6. Architecture Decisions: On-Demand vs S3 Storage

For Settled, PDFs are generated on demand in-memory and piped directly to HTTP responses. Storing generated PDFs in S3 cloud storage creates redundant file sync issues when invoice drafts are updated. On-demand rendering guarantees the client always receives the exact database snapshot.

7. Business Rules

PDFs must display frozen historical data stored on the invoice (clientSnapshot and businessSnapshot), not mutable current profile settings.

8. Authorization Matrix

Action

Authenticated Owner

Client (Public Slug)

Admin

Stream PDF

Yes

Yes

Yes

9. Edge Cases & Handling

Missing Business Logo: Handle missing image URLs gracefully without breaking PDFKit stream generation. Render text header fallback.

10. Implementation Checklist

Document Engine Setup

[x] Install pdfkit and @types/pdfkit.

[x] Create services/pdf.service.ts.

[x] Build layout utility (header, billing info, line-item grid, summary table, footer).

Controller & Wiring

[x] Build pdfController.downloadInvoicePDF.

[x] Set appropriate HTTP streaming headers on res.

[x] Register route in invoiceRoutes.ts.

11. Testing Checklist

[x] Endpoint returns binary stream with Content-Type: application/pdf.

[x] PDF opens in web browser or PDF viewer without corruption.

12. Definition of Done

The PDF Generation module is complete when users and clients can download or view cleanly formatted PDF invoices generated directly from database snapshot records.
