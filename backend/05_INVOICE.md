05-INVOICES.md: Invoices Engine Module

1. Purpose

The Invoices module is the core domain engine of Settled. It handles invoice creation, backend financial calculations, invoice item management, status state machines, and historical snapshots.

2. What I Already Have

[x] Get current user's invoices (GET /api/v1/invoices)

[x] Admin get all invoices (GET /api/v1/invoices/all)

[x] Create invoice (POST /api/v1/invoices)

[x] Get invoice (GET /api/v1/invoices/:id)

[x] Update invoice (PATCH /api/v1/invoices/:id)

[x] Delete invoice (DELETE /api/v1/invoices/:id)

[ ] Needs implementation: Concurrent-safe invoice sequence generation, status transition state machine, backend-calculated total integrity, historical data snapshotting, public shareable slug view (GET /api/v1/public/invoices/:slug).

3. Features Required

MVP / Required

Server-side calculation of subtotal, taxTotal, discount, and total.

Creation of nested line items (InvoiceItem) using Prisma $transaction.

Automatic incrementing sequential invoice numbering (INV-0001, INV-0002).

Client and business snapshotting (preserving historical invoice values).

Invoice Status state transitions (DRAFT, UNPAID, PAID, OVERDUE, CANCELLED).

User ownership filtering and pagination.

Public invoice view endpoint via unique cryptographic slug.

Important

Immutability check: Block updates or deletions of invoices in PAID state.

Duplicate invoice functionality (POST /invoices/:id/duplicate).

Later / Optional

Recurring invoice generation schedules.

4. Endpoint Map

POST /api/v1/invoices

Purpose: Create new invoice with line items.

Authentication: Required (protect).

Body:

{
"clientId": "cli_123",
"issueDate": "2026-03-15T00:00:00.000Z",
"dueDate": "2026-03-30T00:00:00.000Z",
"taxRate": 7.5,
"discount": 10.0,
"items": [
{ "description": "Web Development", "quantity": 10, "unitPrice": 50.0 }
],
"notes": "Payment due within 15 days."
}

GET /api/v1/invoices

Purpose: List user invoices with status filters and pagination.

Query Params: page=1&limit=10&status=UNPAID.

GET /api/v1/public/invoices/:slug

Purpose: Fetch read-only invoice view for clients (unauthenticated).

PATCH /api/v1/invoices/:id/status

Purpose: Update status (DRAFT -> UNPAID -> CANCELLED).

5. Database Requirements

model Invoice {
id String @id @default(uuid())
slug String @unique @default(nanoid())
number String
userId String
user User @relation(fields: [userId], references: [id])
clientId String
client Client @relation(fields: [clientId], references: [id])
clientSnapshot Json
businessSnapshot Json
status InvoiceStatus @default(DRAFT)
issueDate DateTime
dueDate DateTime
subtotal Float
taxRate Float @default(0.0)
taxTotal Float @default(0.0)
discount Float @default(0.0)
total Float
notes String?
items InvoiceItem[]
payments Payment[]
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt

@@unique([userId, number])
}

model InvoiceItem {
id String @id @default(uuid())
invoiceId String
invoice Invoice @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
description String
quantity Int
unitPrice Float
amount Float
}

enum InvoiceStatus {
DRAFT
UNPAID
PAID
OVERDUE
CANCELLED
}

6. Financial Calculation Architecture

Line Items Input: [{ quantity: 2, unitPrice: 100 }, { quantity: 1, unitPrice: 50 }]
│
▼

1. Calculate Item Amounts:
   Item 1 = 2 _ 100 = 200.00
   Item 2 = 1 _ 50 = 50.00
   │
   ▼
2. Calculate Subtotal: 200.00 + 50.00 = 250.00
   │
   ▼
3. Apply Discount: Subtotal - Discount (e.g., 10.00) = 240.00
   │
   ▼
4. Calculate Tax Total: (240.00 \* (TaxRate / 100)) [e.g., 7.5% = 18.00]
   │
   ▼
5. Final Total: 240.00 + 18.00 = 258.00

6. Business Rules

Backend Math Enforcement: Total values provided by client body are ignored. Backend re-computes all amounts.

Paid Invoice Immutability: Invoices marked PAID cannot be modified or deleted.

Snapshot Rule: Client details (name, email, address) and Business details must be frozen into clientSnapshot and businessSnapshot JSON columns at creation.

8. Validation Rules (Zod)

Create Invoice Schema: clientId string required, valid issueDate and dueDate, items array with at least 1 item (quantity > 0, unitPrice >= 0).

9. Authorization Matrix

Action

User (Owner)

Client (Public)

Admin

Create Invoice

Yes

No

Yes

View Own Invoices

Yes

No

Yes

View Public Invoice

Yes

Yes (via slug)

Yes

Modify Unpaid Invoice

Yes

No

Yes

Modify Paid Invoice

Blocked

Blocked

Blocked

10. Edge Cases & Handling

Concurrent Sequence Numbers: Use Prisma transactions $transaction to fetch the maximum sequence number and lock incrementing to prevent duplicate numbers.

Due Date Prior to Issue Date: Zod validation reject with 400 Bad Request.

11. Error Responses

400 Bad Request: Math validation error or illegal status transition.

403 Forbidden: Attempting to edit a PAID invoice.

404 Not Found: Invoice ID does not exist or ownership mismatch.

12. Implementation Checklist

Core Calculations & Service

[ ] Create calculation helper function utils/calculations.ts.

[ ] Build sequence generator helper for invoice numbers.

Controllers & Transactions

[x] Build createInvoice inside Prisma $transaction.

[x] Snapshot client and business defaults into JSON attributes.

[x] Build getInvoices (with filters & pagination).

[x] Build getPublicInvoiceBySlug.

[ ] Build updateInvoice (with immutability lock check).

[ ] Build deleteInvoice.

13. Testing Checklist

[ ] Subtotal, tax total, and total calculate accurately on server.

[ ] Modifying business settings after invoice creation leaves existing invoice unchanged.

[ ] Attempting to edit a PAID invoice returns 403 status.

[ ] Public slug route returns invoice details without needing JWT.

14. Definition of Done

The Invoices engine is done when users can create, update, and manage invoices with server-validated calculations, snapshot integrity, and status state locks.
