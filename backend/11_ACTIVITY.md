ACTIVITY MODULE

1. Purpose

The Activity module records an immutable audit log of important system actions (e.g., invoice created, payment received, client updated, password changed) to give users full historical visibility over their business operations.

2. What I Already Have

[ ] Get activity logs (GET /api/v1/activities)

[ ] Internal Activity Logging Service engine

3. Features Required

MVP / Required

Activity Prisma Model for persisting system events.

Internal service helper (ActivityService.log()) invoked by core business modules.

Paginated listing endpoint for displaying audit activity feeds to users.

Important

Filtering activity feeds by event type (INVOICE_CREATED, PAYMENT_RECEIVED, CLIENT_CREATED).

Later / Optional

Export activity audit logs to CSV.

4. Endpoint Map

GET /api/v1/activities

Access: Authenticated (protect)

Purpose: Retrieve paginated audit history for logged-in user.

Query Params: ?page=1&limit=20&type=PAYMENT_RECEIVED

Response: 200 OK — { status: "success", results: N, data: { activities } }

5. Database Requirements

User (1) ──── (N) Activity

Activity Model:
├── id (UUID)
├── userId (UUID, Foreign Key)
├── type (String) <-- e.g., "INVOICE_CREATED", "PAYMENT_RECEIVED"
├── description (String) <-- e.g., "Invoice #INV-001 sent to Acme Corp"
├── metadata (Json, Optional) <-- { invoiceId, amount, clientId }
├── createdAt (DateTime)

Indexes: Index on (userId, createdAt) for rapid timeline sorting.

6. System Architecture: Activity vs. Notification

It is critical to distinguish between Activity and Notification:

Aspect

Activity Log

Notification

Definition

An audit trail of what happened in the system.

An intentional alert of what needs attention.

Target Audience

User reviewing system operations timeline.

Actionable badge prompt requiring user acknowledgment.

Mutable State

Immutable (No read/unread status).

Mutable (isRead = true / false).

7. Business Rules

Activity records are strictly read-only once written. No UPDATE or DELETE endpoints shall exist for activity logs.

Logging failures should run asynchronously or catch internal exceptions so that audit logging never blocks core business operations.

8. Validation

Query Params: page (int >= 1), limit (int 1..100), type (string).

9. Authorization

Action

Owner

Other User

Admin

View Activity Feed

Yes

No

Yes

10. Edge Cases

High volume activity generation: Add proper database indexing on userId and createdAt to maintain query performance.

11. Implementation Checklist

[ ] Add Activity model to schema.prisma.

[ ] Migrate database.

[ ] Build central ActivityService.log({ userId, type, description, metadata }).

[ ] Attach activity logging calls to Invoice creation, Payment confirmation, and Client updates.

[ ] Implement GET /api/v1/activities route.

12. Testing Checklist

[ ] Creating an invoice generates an INVOICE_CREATED activity record automatically.

[ ] User can fetch paginated activity records via API.

13. Definition of Done

The module is complete when critical application events automatically write immutable audit records to the database and users can view their operational feed via paginated API calls.
