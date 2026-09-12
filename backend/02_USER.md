02-USERS.md: Users Module

1. Purpose

The Users module handles management of individual user profiles and administrative account management. It enables logged-in users to view and edit their profiles, while providing administrators with necessary permissions to audit or remove user accounts.

2. What I Already Have

[x] Get all users (GET /api/v1/users - admin)

[x] Delete user (DELETE /api/v1/users/:id - admin)

[x] Update current user (PATCH /api/v1/users/me)

[x] Needs implementation: GET /api/v1/users/me (Get logged-in user profile with settings), GET /api/v1/users/:id (Admin detail view).

3. Features Required

MVP / Required

GET /api/v1/users/me: Fetch profile for currently authenticated user.

PATCH /api/v1/users/me: Update profile details (Name, Email).

GET /api/v1/users: List all users with pagination (Admin only).

DELETE /api/v1/users/:id: Delete a user account and associated cascading data (Admin only).

Important

Account deactivation flag (isActive: boolean) as an alternative to hard deletion.

Password change confirmation notifications.

Later / Optional

Uploading user profile avatars (handled via File Storage module).

4. Endpoint Map

GET /api/v1/users/me

Purpose: Retrieve details of authenticated user.

Authentication: Required (protect).

Response (200 OK):

{
"status": "success",
"data": {
"user": {
"id": "usr_123",
"name": "Jane Doe",
"email": "jane@example.com",
"role": "USER",
"createdAt": "2026-01-01T00:00:00.000Z"
}
}
}

PATCH /api/v1/users/me

Purpose: Update current user's profile information.

Authentication: Required (protect).

Body: { "name": "Jane Smith", "email": "janesmith@example.com" }.

GET /api/v1/users

Purpose: Paginated list of all users.

Authentication: Required (protect, restrictTo('ADMIN')).

Query Params: page=1&limit=10.

DELETE /api/v1/users/:id

Purpose: Remove a user account.

Authentication: Required (protect, restrictTo('ADMIN')).

Params: id.

5. Database Requirements

model User {
id String @id @default(uuid())
email String @unique
name String
password String
role Role @default(USER)
isActive Boolean @default(true)
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
}

6. Data Flow

Client (PATCH /api/v1/users/me)
│
▼
protect Middleware (Validates JWT -> sets req.user)
│
▼
validate(updateMeSchema) [Zod]
│
▼
userController.updateMe
│
▼
Update Prisma record: where { id: req.user.id }
│
▼
Return 200 OK with updated profile

7. Business Rules

Users cannot update their role (e.g., promote themselves to ADMIN) via PATCH /users/me.

Password updates must go through dedicated password endpoints (/auth/update-password).

Admins cannot delete their own account via DELETE /users/:id to prevent accidental lockouts.

8. Validation Rules (Zod)

Update Me Schema: Optional name (string min length 2), optional email (valid email format).

9. Authorization Matrix

Action

Authenticated User

Admin

View own profile

Yes

Yes

Update own profile

Yes

Yes

View all users list

No

Yes

Delete another user

No

Yes

10. Edge Cases & Handling

Email Conflict: If user updates email to an address already taken by another account, Prisma throws a unique constraint error. Return 409 Conflict.

User Self-Deletion: Block admins from deleting themselves via checks in the deletion controller.

11. Error Responses

400 Bad Request: Invalid request data.

401 Unauthorized: Token missing or invalid.

403 Forbidden: Non-admin trying to access user list.

404 Not Found: Target user ID does not exist.

409 Conflict: Email already in use.

12. Implementation Checklist

Logic & Controllers

[x] Implement userController.getMe using req.user.id.

[x] Implement userController.updateMe.

[ ] Implement userController.getAllUsers with pagination.

[x] Implement userController.deleteUser.

Wiring

[x] Create userRoutes.ts.

[x] Attach protect middleware to all user routes.

[x] Mount user routes under /api/v1/users in app.ts.

13. Testing Checklist

[x] GET /users/me returns current user details.

[x] PATCH /users/me successfully updates name.

[x] Non-admin receiving 403 Forbidden when attempting GET /users.

[x] Admin can retrieve user list and delete non-admin user.

14. Definition of Done

The Users module is complete when users can view/update their profiles securely, and administrators can manage user accounts without security bypasses.
