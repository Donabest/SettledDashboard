Markdown# 11 - ACTIVITY AUDIT TRAIL MODULE

## 1. Purpose

The **Activity Audit Trail Module** is responsible for recording, persisting, and retrieving a chronological ledger of all key business events and user operations within the Settled SaaS invoicing system.

### Why Settled Needs It

In a business invoicing platform, trust, accountability, and traceability are essential:

- **Accountability & Compliance:** Users must know _who_ created, updated, sent, paid, or deleted an invoice or client record, and _when_ the action took place.
- **Support & Troubleshooting:** When a payment discrepancy arises or a client claims they never received an invoice, activity logs provide an immutable timeline of events.
- **Contextual Insights:** Gives business owners a unified feed of daily business activity across team members, clients, and payment events.

---

## 2. What I Already Have

Based on existing endpoints:

- [ ] Needs implementation (No activity audit features exist in the baseline route map)

---

## 3. Features Required

### MVP / Required

- System-wide activity event logging service (`ActivityService.log()`).
- Immutable activity log records tied to `userId` and workspace context.
- Support for key invoice lifecycle events (created, updated, sent, marked as paid, cancelled, deleted).
- Support for client lifecycle events (created, updated, deleted).
- Endpoint to retrieve paginated activity streams for the authenticated user.

### Important

- Metadata snapshotting (e.g., storing IP address, user agent, old vs. new values for updates).
- Activity filtering by entity type (`INVOICE`, `CLIENT`, `PAYMENT`, `USER`, `SETTINGS`).
- Search activity feed by entity title or keyword.

### Later / Optional

- Workspace team-member attribution (showing which sub-user performed which action).
- Export activity logs to CSV/JSON for compliance auditing.

---

## 4. Endpoint Map

### GET /api/v1/activity

- **Purpose:** Retrieve paginated activity feed for the authenticated user.
- **Authentication:** Required (JWT).
- **Authorization:** Authenticated user can only view activities linked to their own account (`userId`).
- **Query Parameters:**
  - `page` (optional, default: `1`): Page number.
  - `limit` (optional, default: `20`): Items per page.
  - `entityType` (optional, enum: `INVOICE`, `CLIENT`, `PAYMENT`, `USER`, `SETTINGS`): Filter by resource.
  - `startDate` / `endDate` (optional, ISO date string): Range filtering.
- **Response (`200 OK`):**
  ```json
  {
    "status": "success",
    "data": {
      "activities": [
        {
          "id": "act_8f91a2b3",
          "action": "INVOICE_SENT",
          "entityType": "INVOICE",
          "entityId": "inv_99201",
          "description": "Sent Invoice #INV-2026-001 to ACME Corp",
          "metadata": {
            "clientEmail": "billing@acme.com",
            "amount": 250000
          },
          "createdAt": "2026-09-12T14:30:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 20,
        "total": 45,
        "totalPages": 3
      }
    }
  }
  ```

5. Database RequirementsPrisma Schema DefinitionCode snippetenum ActivityEntityType {
   USER
   CLIENT
   INVOICE
   PAYMENT
   SETTINGS
   }

model Activity {
id String @id @default(cuid())
userId String
user User @relation(fields: [userId], references: [id], onDelete: Cascade)
action String // e.g., "INVOICE_CREATED", "PAYMENT_RECEIVED"
entityType ActivityEntityType
entityId String? // Associated entity ID (e.g., invoiceId)
description String
metadata Json? // Flexible contextual JSON data
ipAddress String?
userAgent String?
createdAt DateTime @default(now())

@@index([userId, createdAt(sort: Desc)])
@@index([userId, entityType])
@@index([entityType, entityId])
}

6.  Data FlowInternal Service Action (e.g., Payment Verified)
    ↓
    ActivityService.log({ userId, action, entityType, entityId, description, metadata })
    ↓
    Prisma (Async non-blocking write or transaction inclusion)
    ↓
    PostgreSQL (`Activity` table)
    ↓
    Activity feed updated in DB 7. Business RulesImmutability: Activity logs can NEVER be updated or deleted by normal users or clients.Non-Blocking Execution: Logging operations should fail gracefully without breaking the primary business operation (e.g., failing to create an activity entry must not abort a successful payment capture).Strict Data Isolation: Users must never be able to view activities belonging to another userId.8. ValidationQuery Schema (Zod)TypeScriptimport { z } from 'zod';

export const activityQuerySchema = z.object({
query: z.object({
page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
entityType: z.enum(['USER', 'CLIENT', 'INVOICE', 'PAYMENT', 'SETTINGS']).optional(),
startDate: z.string().datetime().optional(),
endDate: z.string().datetime().optional(),
}),
}); 9. Authorization MatrixActionNormal UserAdminView own activitiesYesYesView another user's activitiesNoYesClear / delete activity logsNoNo (System system-only purge)

10. Edge CasesMissing Associated Entity: An entity (e.g., Client) is deleted after an activity is logged.Resolution: Keep entityId as a plain string rather than a hard foreign key with RESTRICT, or set onDelete: SetNull/preserve plain ID so history remains intact.High Volume Activity Logs: DB table scaling.Resolution: Index on (userId, createdAt) is mandatory for efficient pagination.

11. Errors & HTTP Status Codes400 Bad Request — Invalid filter dates or pagination params.401 Unauthorized — Missing or invalid JWT.500 Internal Server Error — Database query failure.

12. Implementation ChecklistFoundation[ ] Add ActivityEntityType enum and Activity model to schema.prisma.[ ] Run npx prisma migrate dev --name init_activity_module.[ ] Create ActivityService with decoupled .log() helper function.API & Endpoints[ ] Create activityQuerySchema with Zod.[ ] Create ActivityController.getUserActivities.[ ] Create route GET /api/v1/activity protected by auth middleware.Service Integration[ ] Hook ActivityService.log() into AuthService (login, password reset).[ ] Hook ActivityService.log() into ClientService (created, updated, deleted).[ ] Hook ActivityService.log() into InvoiceService (created, sent, paid, deleted).[ ] Hook ActivityService.log() into PaymentService (payment received).

13. Testing Checklist[ ] GET /api/v1/activity returns 200 OK with paginated records.[ ] Perform an action (e.g., create invoice) and confirm a new record appears in activity feed.[ ] Verify filtering by entityType=INVOICE returns only invoice events.[ ] Verify user cannot retrieve another user's activity logs (403 / isolated data).

14. Definition of DoneThis module is complete when every critical state change across Settled triggers a non-blocking activity log write, and users can retrieve a paginated history of their account events via the /api/v1/activity endpoint.
