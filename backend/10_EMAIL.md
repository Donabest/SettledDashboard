10-EMAIL.md: Transactional Email Engine Module

1. Purpose

The Transactional Email module delivers system communications for Settled. It sends password reset links, invoice dispatch messages with PDF attachments,fromovery mechanisms, ato business logic.

2. Wrrent feature set:

[ ] Ne Email providere abstra (Resend/SendGrid/Nodemailer), HTML email templates, Dispatch endpointsctds implementation: POST /api/v).entional providers.

3. Features Required

Transactional service wrapper isolated from Express controllers.

HTML Email Templates:

Password Reset Link email.

Invoice Dispatch email (with attached PDF buffer).

Payment Receipt confirmation email.

Endpoint: et Email: Delivers secure sinund deliver invoices directly to client emails.

Important

Asynchronous non-blocking dispatch (email processing should not delay HTTP response cycles unnecessarily).tiows invoice owners to manually trigger payment reminder emails to ents.

via email to recipient client.

Authentication: Required (protect).isetch with robust error logging is cleane "client@example.com", zooks: Processing bounce/open hooks from emai latest invoice."

Pyo5",
"status": "UNPAI1Controller Trigger

oem ▼
Generate PDF Buffer on-the-fly (`pdfService`)n:horie
emailService.sendInvoiceEmail({ta to: clientEmail,
subject: "Invoice INV-0001 from Acme Inc",
html: compiledTemplate,
attachments: [{ filename: "INV-0001.pdf", content: pdfBuffer }]
})ce

──
Email Provider API (Resend / SendGrid / SMTP)E─
a Email

Client estEmail dispatch logic must be abstracted into a dedicated email.service.ts.

Failures in sending emails should throw catchable errors without leaving incomplete background operations.

7. Implementation Checklist

Email Engine Setup

[ ] Installong').opt SDKional()mresendtrinnodemailer).

[ ] Create services/email.service.tsUSEMIN)

clean

POSices/:id/srovi Password Reset and Invoice Delivery.de: Controller Integration

[ ] Buildd giolation

Attempting to dispatch an email for an invoice belonging to another user.

404 Not Found

Entity Missing

Target invoiceId does not exist in PostgreSQL.

502 Bad Gateway

Vendor Error

External email provider API unreachable or rejected API credentials.

12. Implementation Checklist

Setup & Configuration

[ ] Choose transactional provider (e.g., Resend via @resend/node or Nodemailer via standard SMTP).

[ ] Add provider API key and sender metadata to environment variables (RESEND_API_KEY, EMAIL_FROM).

[ ] Validate environment variables inside config/env.ts.

Service & Templates

[ ] Build services/email.service.ts module interface.

[ ] Build reusable responsive HTML layout templates using clean inline CSS styling.

[ ] Implement sendPasswordResetEmail method.

[ ] Implement sendWelcomeEmail method.

[ ] Implement sendInvoiceEmail method with binary attachment handling.

[ ] Implement sendPaymentReceiptEmail method.

Controllers & Routes

[ ] Implement Zod validation schema for invoice dispatch.

[ ] Implement sendInvoiceEmailController in invoice.controller.ts.

[ ] Connect PDF buffer generation service to email dispatcher.

[ ] Wire up route POST /api/v1/invoices/:id/send.

[ ] Wire up route POST /api/v1/invoices/:id/remind.

13. Testing Checklist

Password Reset Flow

[ ] Requesting password reset sends email containing correct unhashed token URL.

Invoice Delivery Endpoint

[ ] Calling POST /api/v1/invoices/:id/send delivers email with valid PDF attachment.

[ ] Email recipient defaults to client's email if body parameter is omitted.

[ ] Custom message and subject override defaults when provided in body.

[ ] Sending invoice updates status from DRAFT to UNPAID and logs activity.

[ ] Attempting to send an invoice belonging to another user returns 403 Forbidden.

Robustness

[ ] Invalid email address payload returns 400 Bad Request.

[ ] Simulated email provider network failure returns 502 Bad Gateway with clear messaging.

14. Definition of Done

The Email module is complete when:

All transactional emails (password reset, welcome, invoice dispatch, receipt confirmation) deliver reliably to inbox targets.

Invoices are attached to outbound messages as valid binary PDF buffers without writing temporary files to disk.

Express controllers are isolated from third-party vendor SDK implementations.

Ownership rules and validation schemas block unauthorized or malformed requests.
