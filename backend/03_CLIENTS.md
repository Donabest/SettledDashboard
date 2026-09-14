03-CLIENTS.md: Clients Module

1. Purpose

The Clients module manages the customer database for Settled users. A client represents an individual or company that receives invoices. Managing clients separately allows users to store reusable contact information, addresses, and payment history.

2. What I Already Have

[ ] Needs implementation: All endpoints for Client CRUD operations (POST /clients, GET /clients, GET /clients/:id, PATCH /clients/:id, DELETE /clients/:id).

3. Features Required

MVP / Required

Create client record with contact and address details.

List clients belonging exclusively to the authenticated user.

Search clients by name or email.

Pagination support for client lists.

View individual client details.

Update client details.

Protect deletion of clients associated with historical invoices.

Important

Client deletion strategy: Soft deletion or restricted deletion (prevent foreign key constraint failures when invoices reference the client).

Later / Optional

Client portal access.

Detailed per-client spending reports.

4. Endpoint Map

POST /api/v1/clients

Purpose: Create a new client.

Authentication: Required (protect).

Body:

{
"name": "Acme Corp",
"email": "billing@acme.com",
"phone": "+1234567890",
"address": "123 Business Rd",
"city": "Tech City",
"country": "Nigeria"
}

GET /api/v1/clients

Purpose: Get all clients for current user.

Authentication: Required (protect).

Query Params: page=1&limit=10&search=Acme.

Response (200 OK):

{
"status": "success",
"results": 1,
"pagination": { "page": 1, "limit": 10, "totalPages": 1 },
"data": { "clients": [...] }
}

GET /api/v1/clients/:id

Purpose: Fetch single client profile by ID.

Authentication: Required (protect).

PATCH /api/v1/clients/:id

Purpose: Update client information.

Authentication: Required (protect).

DELETE /api/v1/clients/:id

Purpose: Delete or soft-delete a client.

Authentication: Required (protect).

5. Database Requirements

model Client {
id String @id @default(uuid())
userId String
user User @relation(fields: [userId], references: [id], onDelete: Cascade)
name String
email String
phone String?
address String?
city String?
country String?
invoices Invoice[]
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt

@@index([userId])
}

6. Data Flow

Client Request (GET /api/v1/clients?search=Acme)
│
▼
protect Middleware (Extracts req.user.id)
│
▼
clientController.getClients
│
▼
Prisma query: where { userId: req.user.id, name: { contains: search, mode: 'insensitive' } }
│
▼
Return 200 OK with paginated list

7. Business Rules

Strict User Isolation: where: { userId: req.user.id } must be applied to every database operation.

Users cannot view, edit, or delete another user's clients.

If a client has linked invoices, hard deleting the client from PostgreSQL will break integrity or cause cascade issues. Soft delete (isDeleted: true) or block deletion if linked invoices exist.

8. Validation Rules (Zod)

Create Client Schema: name required (string min 2), email required (valid email), phone optional, address optional.

9. Authorization Matrix

Action

User (Owner)

Other User

Admin

View Client

Yes

No

Yes

Edit Client

Yes

No

Yes

Delete Client

Yes

No

Yes

10. Edge Cases & Handling

Deleting Client with Invoices: Check if client has attached invoices before executing delete. If present, return 400 Bad Request ("Cannot delete client with existing invoices. Archive or soft-delete instead.").

Client Not Found: Return 404 Not Found if client ID does not exist or belongs to another user.

11. Error Responses

400 Bad Request: Invalid payload or linked invoice constraint.

401 Unauthorized: Token missing.

404 Not Found: Client does not exist or user lacks ownership.

12. Implementation Checklist

Database & Schemas

[x] Define Client model in schema.prisma.

[x] Run Prisma migration.

[x] Create client.validation.ts Zod schemas.

Controller & Logic

[x] Implement createClient.

[x] Implement getClients (with search and pagination).

[x] Implement getClientById.

[x] Implement updateClient.

[x] Implement deleteClient.

Routing

[x] Wire routes in clientRoutes.ts with protect middleware.

[x] Register routes in app.ts.

13. Testing Checklist

[x] POST /clients creates client under authenticated user ID.

[x] GET /clients returns only clients belonging to logged-in user.

[x] User A cannot fetch Client ID belonging to User B (returns 404).

[x] Deleting client with active invoices returns 400 error.

14. Definition of Done

The Clients module is finished when users can manage client details with isolated ownership, search, pagination, and data integrity protection for historical invoices.
