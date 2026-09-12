01-AUTHENTICATION.md: Authentication Module

1. Purpose

The Authentication module manages identity and access control for Settled. It ensures that users can securely create accounts, log in, manage passwords, and receive authenticating JSON Web Tokens (JWT) to access protected API endpoints.

Without authentication, user data isolation is impossible. Every invoice, client, and financial record created in Settled must belong to an authenticated user.

2. What I Already Have

[x] Sign up (POST /api/v1/auth/signup)

[x] Login (POST /api/v1/auth/login)

[x] Forgot password (POST /api/v1/auth/forgot-password)

[x] Reset password (POST /api/v1/auth/reset-password)

[x] Update current user password (PATCH /api/v1/auth/update-password)

[x] Needs implementation: Standardized Logout, Token revocation strategy, protect middleware attaching user context (req.user), role-based protection middleware (restrictTo).

3. Features Required

MVP / Required

User Signup with hashed password (bcrypt/bcrypt-ts).

User Login returning JWT.

Protect Middleware validating Bearer Token on incoming HTTP requests.

RestrictTo Middleware enforcing role permissions (e.g., USER vs ADMIN).

Password Reset Flow using hashed URL tokens with short expiration times (e.g., 10 minutes).

Important

Password change endpoint requiring current password validation.

Standardized JWT payload structured with userId and role.

Automatic creation of default UserSettings upon successful signup.

Later / Optional

Multi-device refresh token rotation schemes.

Multi-Factor Authentication (MFA).

OAuth login integrations (Google, GitHub).

Architecture Note on Refresh Tokens: For the Settled MVP, standard, short-to-medium lived JWT access tokens stored securely in HTTP-only cookies or client headers provide sufficient security without over-complicating stateful token storage.

4. Endpoint Map

POST /api/v1/auth/signup

Purpose: Register a new user and generate access token.

Access: Public.

Body:

{
"name": "Jane Doe",
"email": "jane@example.com",
"password": "SecurePassword123!"
}

Response (201 Created):

{
"status": "success",
"token": "eyJhbGciOiJIUzI1Ni...",
"data": {
"user": {
"id": "usr_12345",
"name": "Jane Doe",
"email": "jane@example.com",
"role": "USER"
}
}
}

POST /api/v1/auth/login

Purpose: Authenticate existing user.

Access: Public.

Body: email, password.

Response (200 OK): JWT token and user object.

POST /api/v1/auth/forgot-password

Purpose: Generate a password reset token and trigger a reset email.

Access: Public.

Body: email.

Response (200 OK): Generic message confirming email dispatch (prevents email enumeration attacks).

PATCH /api/v1/auth/reset-password/:token

Purpose: Reset user password using the token sent via email.

Access: Public (Token-validated).

Params: token.

Body: password, confirmPassword.

Response (200 OK): New JWT token and success status.

5. Database Requirements

User Model Context

model User {
id String @id @default(uuid())
email String @unique
name String
password String
role Role @default(USER)
passwordResetToken String?
passwordResetExpires DateTime?
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
settings UserSettings?
}

enum Role {
USER
ADMIN
}

6. Data Flow

Client (Login Request)
│
▼
authRouter.post('/login')
│
▼
validate(loginSchema) [Zod Middleware]
│
▼
authController.login
│
▼
Find User by Email in Database (Prisma)
│
▼
Compare Plain Password with Hash (bcrypt.compare)
│
▼
Generate JWT Token (jwt.sign)
│
▼
Return 200 OK with Token & User Data

7. Business Rules

Passwords must be hashed with a cost factor of at least 12 salt rounds before saving.

Raw password reset tokens must never be stored in the database. Store a SHA-256 hash of the token.

Unauthenticated requests to protected routes must be rejected with 401 Unauthorized.

Password reset tokens expire after 10 minutes.

8. Validation Rules (Zod)

Signup Schema: Email must be a valid format; password must be at least 8 characters with at least 1 letter and 1 number.

Login Schema: Valid email, password string present.

Reset Password Schema: New password minimum length 8, must match confirmation.

9. Authorization Matrix

Endpoint

Guest / Public

Authenticated User

Admin

POST /signup

Yes

Yes

Yes

POST /login

Yes

Yes

Yes

POST /forgot-password

Yes

Yes

Yes

PATCH /reset-password/:token

Yes

Yes

Yes

10. Edge Cases & Handling

Email already exists on Signup: Catch unique constraint violation in Prisma and throw 409 Conflict.

User not found or incorrect password on Login: Return generic 401 Unauthorized ("Invalid email or password").

Expired/Invalid Reset Token: Return 400 Bad Request ("Token is invalid or has expired").

11. Error Responses

400 Bad Request: Missing fields or validation error.

401 Unauthorized: Invalid credentials or missing JWT.

409 Conflict: User email already exists.

500 Internal Server Error: Unexpected cryptographic or database error.

12. Implementation Checklist

Foundation

[x] Configure JWT secret and expiration in env.ts.

[x] Create password hashing and comparison helper functions in utils/password.ts.

[x] Create JWT sign and verify helper functions in utils/jwt.ts.

Controller & Middleware

[x] Implement protect authentication middleware.

[x] Implement restrictTo(...roles) authorization middleware.

[x] Build authController.signup.

[x] Build authController.login.

[x] Build authController.forgotPassword.

[x] Build authController.resetPassword.

Routes & Wiring

[x] Wire up authRoutes.ts and attach Zod validation middlewares.

[x] Register authRoutes in app.ts.

13. Testing Checklist

Authentication

[x] POST /signup with valid data creates user and returns JWT.

[x] POST /signup with duplicate email returns 409 Conflict.

[x] POST /login with correct credentials returns valid JWT.

[x] POST /login with wrong password returns 401.

[x] Accessing protected route without Bearer token returns 401.

[x] Accessing admin route with USER role returns 403 Forbidden.

14. Definition of Done

The Authentication module is done when users can sign up, log in, request password resets, and access protected routes using a valid JWT in the Authorization: Bearer <token> header.
