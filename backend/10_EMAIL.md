EMAIL MODULE

1. Purpose

The Email module handles transactional email communications across Settled, including account authentication links, password reset tokens, invoice dispatches to clients, and payment receipts.

2. What I Already Have

[x] Send password reset email (Triggered during Auth forgotPassword)

[ ] Send welcome email on signup (POST /api/v1/auth/signup)

[ ] Send invoice email to client (POST /api/v1/invoices/:id/send)

[ ] Send payment confirmation receipt

3. Features Required

MVP / Required

Decoupled Email Service provider wrapper (Resend, SendGrid, or Nodemailer).

HTML email rendering templates.

Password Reset Token dispatch.

Send Invoice to Client with custom message and public access link.

Important

Attach dynamically generated invoice PDF directly to outgoing invoice emails.

Email dispatch failure logging that does not crash parent API transactions.

Later / Optional

Automated payment reminder schedules (e.g., 3 days before due date).

4. Endpoint Map

POST /api/v1/invoices/:id/send

Access: Authenticated (Invoice Owner)

Purpose: Dispatches invoice notification email to client contact address.

Body: { recipientEmail?, subject?, customMessage?, attachPdf?: boolean }

Response: 200 OK — { status: "success", message: "Invoice sent successfully" }

5. Architectural Pattern: Decoupled Service Integration

Email dispatch logic must never be written directly inside Express controller functions. Wrap email handling in a standalone EmailService class.

Controller / Business Logic
│
├── 1. Execute DB Mutation
│
└── 2. Call EmailService.sendInvoiceEmail({ invoice, recipient })
│
├── Build HTML template string
├── Attach PDF Buffer (if enabled)
└── Dispatch to Provider API (Resend / SendGrid)
│
└── Try / Catch Block (Log error without aborting parent DB record)

6. Business Rules

Email dispatch failures should be caught gracefully. If an email fails to send, return an informative response to the user without rolling back a successfully created database record.

Always retrieve API credentials (RESEND_API_KEY, EMAIL_FROM) safely from validated environment variables.

7. Validation

Validate target recipient email addresses using Zod email schema before attempting API network dispatch.

8. Authorization

Action

Invoice Owner

Other User

Send Invoice Email

Yes

No

9. Edge Cases

Invalid Client Email: Address format caught by Zod before calling provider.

Provider API Outage / Rate Limit: Catch block catches provider error, records incident in logs, and informs user email delivery failed.

10. Errors

400 Bad Request — Recipient email missing or invalid.

502 Bad Gateway / 500 Internal Error — Mail provider server rejected transmission.

11. Implementation Checklist

[ ] Install provider library (e.g., resend or nodemailer).

[ ] Build reusable HTML email template generator (src/utils/emailTemplates.ts).

[ ] Implement EmailService class (src/services/email.service.ts).

[ ] Wire sendInvoice endpoint controller to EmailService.

12. Testing Checklist

[ ] Triggering password reset dispatches email with valid token link.

[ ] Dispatching invoice to valid email address delivers message containing public invoice URL.

13. Definition of Done

The module is complete when transactional emails for authentication, password recovery, and invoice delivery are dispatched cleanly through an external provider without blocking core controller flows on failure.
