07-PAYMENTS.md: Paystack Integration & Payments Engine Module

1. Purpose

The Payments module enables online invoice settlement via Paystack integration. It processes online checkouts, handles cryptographically signed webhooks, updates invoice statuses to PAID, and logs financial transactions cleanly.

2. What I Already Have

[ ] Needs implementation: Paystack payment initialization, Webhook signature verification, Idempotent payment processing, Payment audit records.

3. Features Required

MVP / Required

POST /api/v1/payments/initialize/:invoiceId: Initialize Paystack transaction and return checkout authorization URL.

POST /api/v1/payments/webhook: Handle Paystack event callbacks (charge.success).

Cryptographic Webhook signature verification (x-paystack-signature HMAC SHA512 check).

Idempotency handling: Ensure duplicate webhook notifications do not trigger double-payments or duplicated activity records.

Automated Invoice State Transition (UNPAID -> PAID).

Important

Direct server-to-server transaction verification fallback endpoint (GET /api/v1/payments/verify/:reference).

Later / Optional

Partial payment support.

4. Endpoint Map

POST /api/v1/payments/initialize/:invoiceId

Purpose: Retrieve Paystack transaction checkout URL for an unpaid invoice.

Access: Public or Authenticated (Client paying an invoice).

Response (200 OK):

{
"status": "success",
"data": {
"authorization_url": "https://checkout.paystack.com/34mzp20sl...",
"reference": "settled_tx_987654321"
}
}

POST /api/v1/payments/webhook

Purpose: Process automated event notifications from Paystack servers.

Access: Public (Protected by cryptographic signature header x-paystack-signature).

Header Required: x-paystack-signature.

5. Database Requirements

model Payment {
id String @id @default(uuid())
invoiceId String
invoice Invoice @relation(fields: [invoiceId], references: [id])
reference String @unique
amount Float
channel String?
status PaymentStatus @default(PENDING)
rawPayload Json?
createdAt DateTime @default(now())
}

enum PaymentStatus {
PENDING
SUCCESS
FAILED
}

6. Data Flow (Webhook Flow)

Paystack Server
│
▼ (POST /api/v1/payments/webhook)
Raw Express Body Buffer
│
▼
Compute HMAC SHA512 signature using PAYSTACK_SECRET_KEY
│
▼
Match signature with `x-paystack-signature` header?
├── NO ──► Reject 401 Unauthorized
└── YES
│
▼
Extract event type ("charge.success")
│
▼
Prisma Transaction ($transaction):

1. Check if Payment reference already exists (Idempotency)
2. Create/Update Payment record to SUCCESS
3. Update Invoice status to PAID
4. Log Activity ("Payment Received")
   │
   ▼
   Return 200 OK to Paystack

5. Business Rules

NEVER Trust Client Callback: The frontend must NEVER directly inform the backend that an invoice is paid. Mark-as-paid operations occur exclusively via verified Paystack webhooks or direct server-to-server Paystack verification.

Webhook endpoints must consume raw body payloads to ensure signature verification computes correctly.

Webhooks must respond quickly with HTTP 200 to avoid provider timeout retries.

8. Validation & Security Rules

Compute cryptographic signature:

const hash = crypto
.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
.update(JSON.stringify(req.body))
.digest('hex');
if (hash !== req.headers['x-paystack-signature']) {
throw new AppError('Invalid webhook signature', 401);
}

9. Authorization Matrix

Action

Guest / Client

User / Owner

Admin

Initialize Payment

Yes

Yes

Yes

Trigger Webhook

Paystack Servers Only (Signature Validated)

No

No

10. Edge Cases & Handling

Duplicate Webhook Delivery: Paystack sends webhooks multiple times if an endpoint takes too long to respond. The backend checks if Payment.reference already has status SUCCESS; if so, acknowledge immediately with 200 OK without re-processing math.

Amount Mismatch: Compare event.data.amount from Paystack (in kobo/cents) with expected Invoice.total. If amount is insufficient, mark status as FAILED or flag for review.

11. Error Responses

400 Bad Request: Invoice already paid or amount invalid.

401 Unauthorized: Webhook HMAC signature mismatch.

404 Not Found: Invoice or reference not found.

12. Implementation Checklist

Paystack Client Utility

[ ] Create utils/paystack.ts for Paystack API HTTP calls.

[ ] Configure PAYSTACK_SECRET_KEY in environment config.

Controllers & Webhook

[ ] Implement paymentController.initializePayment.

[ ] Build raw body signature verification middleware.

[ ] Implement paymentController.handleWebhook.

[ ] Implement Prisma transaction for idempotent payment recording and invoice state updates.

13. Testing Checklist

[ ] Unsigned webhook requests are rejected with 401 Unauthorized.

[ ] Valid charge.success webhook payload transitions invoice from UNPAID to PAID.

[ ] Duplicate webhooks do not duplicate payment or activity entries.

14. Definition of Done

The Payments module is finished when clients can pay invoices via Paystack, and invoice statuses update automatically via cryptographically verified webhooks.
