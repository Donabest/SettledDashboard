QA & TESTING STRATEGY

1. Purpose

This module defines the API testing methodology for Settled. It provides structured test scenarios to validate authentication security, financial accuracy, client isolation, edge case handling, and webhook integrity.

2. API Test Execution Blueprint (Postman / Bruno)

Suite A: Authentication & Security Boundaries

[ ] Signup: Valid registration creates User + UserSettings row.

[ ] Duplicate Signup: Re-registering existing email returns 409 Conflict.

[ ] Login: Valid credentials return signed JWT token.

[ ] Invalid Login: Wrong password returns 401 Unauthorized.

[ ] Protected Route Access: Accessing GET /users/me without Bearer <token> header returns 401 Unauthorized.

[ ] Role Escalation Block: Normal user attempting GET /users (Admin route) receives 403 Forbidden.

Suite B: Client Isolation & Tenant Security

[ ] User A Create Client: Client created successfully under User A.

[ ] User B Read Attempt: User B authenticated token attempts GET /clients/:clientA_id -> Returns 404 Not Found.

[ ] Cross-Tenant Mutation Block: User B attempts PATCH /clients/:clientA_id -> Returns 404 Not Found.

Suite C: Invoices & Mathematical Engine

[ ] Invoice Creation Math Verification:

Send 2 items: Item 1 (qty: 2, price: 100), Item 2 (qty: 1, price: 50). Tax: 10%. Discount: 0.

Assert computed subtotal == 250.00.

Assert computed taxAmount == 25.00.

Assert computed totalAmount == 275.00.

[ ] Sequence Verification: Creating two invoices sequentially verifies numbers auto-increment (INV-001, INV-002).

[ ] Paid Immutability Check:

Set invoice status to PAID.

Attempt PATCH /invoices/:id with new line items -> Returns 400 Bad Request.

[ ] Public Invoice Access: Guest fetches GET /invoices/public/:publicToken without authorization header -> Returns valid snapshot JSON.

Suite D: Paystack Webhook Engine

[ ] Invalid Webhook Signature: POST to /payments/webhook with invalid x-paystack-signature -> Returns 401 Unauthorized.

[ ] Valid Webhook Processing: POST to /payments/webhook with valid signature matching payload reference -> Mutates Invoice status to PAID.

[ ] Idempotent Webhook Retry: Repeat identical payload POST -> Returns 200 OK without error or duplicate payment logging.

3. Automated Testing Expansion (Jest / Supertest)

As the platform matures, transition manual Postman assertions into automated Jest integration tests:

describe('GET /api/v1/clients', () => {
it('should return 401 if token is missing', async () => {
const res = await request(app).get('/api/v1/clients');
expect(res.status).toBe(401);
});
});

4. Definition of Done

Testing is complete when all manual or automated test cases across Auth, Isolation, Calculations, and Webhooks pass without errors.
