SECURITY MODULE & PRACTICES

1. Purpose

This module defines the global security architecture for Settled. It covers defense-in-depth strategies across authentication, authorization, request sanitization, rate limiting, header protection, and safe secret management for production SaaS operations.

2. Core Security Pillars & Hardening Protocols

A. Authentication & Password Hardening

Algorithm: Hash passwords using bcrypt or bcrypt-ts with a salt round count >= 12.

JWT Best Practices: Sign tokens using strong secret keys (minimum 32 random characters). Expire access tokens within reasonable windows.

Reset Token Hashing: Crypto reset tokens emailed to users must be stored in the database as SHA-256 hashes (crypto.createHash('sha256')). Raw token strings must never be persisted in PostgreSQL.

B. Authorization & Data Isolation Controls

Tenant Isolation: Enforce user ownership on every database query (where: { id, userId: req.user.id }). Never trust client-supplied user IDs in request bodies.

Role Guards: Restrict administrative routes strictly using restrictTo('ADMIN') middleware.

C. Webhook Verification (Paystack)

All Paystack webhook deliveries must pass HMAC-SHA512 header validation against the configured PAYSTACK_SECRET_KEY before body parsing execution.

D. Rate Limiting & Denial of Service Protection

Implement express-rate-limit globally:

Global API Limiter: Standard limit (e.g., 100 requests per 15 minutes per IP).

Auth Limiter: Strict limit on /api/v1/auth/login and /forgot-password (e.g., 5-10 attempts per hour) to block brute-force attacks.

E. HTTP Header & Request Sanitization

Helmet: Integrate helmet() middleware to set essential HTTP response headers (X-Frame-Options, X-Content-Type-Options, HSTS).

CORS Configuration: Explicitly whitelist frontend origin URL. Block wildcard (\*) access in production when credentials are sent.

Body Size Restrictions: Limit incoming JSON payloads (express.json({ limit: '10kb' })) to prevent memory exhaustion attacks. Multi-part logo uploads must be strictly limited via Multer (2MB limit).

F. SQL / ORM Injection Prevention

Prisma ORM uses parameterized queries automatically under the hood, neutralizing standard SQL injection vectors. If using $queryRaw, always use template literals (prisma.$queryRaw\SELECT \* FROM ...``) to preserve parameter escaping.

3. Implementation Summary Checklist

[ ] Configure helmet in app.ts.

[ ] Configure cors with explicit frontend origins.

[ ] Configure global and auth-specific express-rate-limit.

[ ] Enforce payload limits on express.json().

[ ] Audit all Prisma service calls for explicit userId filtering.

[ ] Verify environment variables are excluded from git version control via .gitignore.

4. Definition of Done

Security hardening is complete when brute-force attacks are rate-limited, OWASP top headers are present, tenant isolation is strictly verified on all queries, and webhook signature verification is operational.
