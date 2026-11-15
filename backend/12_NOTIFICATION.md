NOTIFICATIONS MODULE

1. Purpose

The Notifications module delivers actionable user alerts (e.g., "Invoice #INV-001 was paid via Paystack", "Invoice #INV-004 is overdue") and tracks read/unread notification states.

2. What I Already Have

[ ] Get user notifications (GET /api/v1/notifications)

[ ] Get unread notification count (GET /api/v1/notifications/unread-count)

[ ] Mark notification as read (PATCH /api/v1/notifications/:id/read)

[ ] Mark all notifications as read (PATCH /api/v1/notifications/read-all)

3. Features Required

MVP / Required

Notification Prisma Model storing title, message, action URL, and read status.

Endpoint to retrieve user notifications with unread filtering.

Endpoint to mark individual or all notifications as read.

Unread notification count endpoint for frontend badge rendering.

Important

Automatic notification trigger integration during payment confirmation events.

Later / Optional

WebPush browser notifications.

4. Endpoint Map

GET /api/v1/notifications

Access: Authenticated (protect)

Query Params: ?isRead=false&page=1&limit=10

Response: 200 OK — { status: "success", data: { notifications } }

GET /api/v1/notifications/unread-count

Access: Authenticated (protect)

Response: 200 OK — { status: "success", data: { unreadCount: 3 } }

PATCH /api/v1/notifications/:id/read

Access: Authenticated (protect)

Response: 200 OK — { status: "success", data: { notification } }

PATCH /api/v1/notifications/read-all

Access: Authenticated (protect)

Response: 200 OK — { status: "success", message: "All notifications marked as read" }

5. Database Requirements

User (1) ──── (N) Notification

Notification Model:
├── id (UUID)
├── userId (UUID, Foreign Key)
├── title (String)
├── message (String)
├── actionUrl (String, Optional) <-- e.g., "/invoices/inv-uuid"
├── isRead (Boolean, Default: false)
├── createdAt (DateTime)

Indexes: Composite index on (userId, isRead) for rapid unread badge count lookups.

6. Business Rules

Users can only view and mutate their own notification records (userId: req.user.id).

Marking a notification read is an idempotent operation (isRead set to true).

7. Validation

Params: Validate :id is valid UUID.

8. Authorization

Action

Owner

Other User

View Notifications

Yes

No

Mark Read

Yes

No

9. Implementation Checklist

[ ] Add Notification model to schema.prisma.

[ ] Execute database migration.

[ ] Implement NotificationService helper for creating alerts.

[ ] Implement controller handlers (getNotifications, getUnreadCount, markRead, markAllRead).

[ ] Hook notification creation to payment success webhooks.

10. Testing Checklist

[ ] Creating notification increases unreadCount by 1.

[ ] Calling /read-all updates all user notifications to isRead = true and resets unreadCount to 0.

11. Definition of Done

The module is complete when actionable alerts are successfully generated on key invoice events, unread badge counts compute efficiently, and users can toggle read states cleanly.
