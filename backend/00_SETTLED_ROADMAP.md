00-IMPLEMENTATION-ORDER.md: Settled Backend Roadmap

Welcome to the backend implementation roadmap for Settled—a production-quality SaaS invoicing application built with TypeScript, Node.js, Express, PostgreSQL, Prisma, and Zod.

This document outlines the exact 14-phase implementation sequence you should follow. Building a backend step-by-step ensures that you never build a feature on top of broken or missing foundations. Complete each phase fully, verify it with tests, and check it off before moving on.

Core Architecture Principles

Keep these core principles in mind throughout all phases:

PostgreSQL + Prisma is the Source of Truth: Never rely on the frontend or localStorage for security, state, or financial math.

Strict Ownership & Authorization: A user must never be able to access, modify, or delete another user’s resource simply by altering an ID in request parameters or body.

Immutable Historical Snapshots: When an invoice is created, store the client info, business info, tax rate, and pricing directly on the invoice record. Updating settings or client profiles later must never mutate historical financial documents.

Backend-Driven Calculations: Subtotals, taxes, discounts, and grand totals are strictly calculated by the backend. The frontend sends line items; the backend computes the math.

Trust External Payment Hooks, Not Clients: Invoice mark-as-paid status is finalized via cryptographically verified Paystack webhook signatures, never directly by an unverified client request.

Complete Phase Roadmap

PHASE 1: Foundation (App, Config, Error Handler)
│
PHASE 2: Database Schema & Core Models
│
PHASE 3: Authentication (JWT, Passwords, Protection)
│
PHASE 4: Users & Roles
│
PHASE 5: Business & Invoice Settings (Snapshots)
│
PHASE 6: Clients Management
│
PHASE 7: Invoices & Calculations (Core Logic)
│
PHASE 8: Dashboard & Analytics Aggregations
│
PHASE 9: PDF Generation & Document Engine
│
PHASE 10: File Storage (Logos & Uploads)
│
PHASE 11: Email Engine (Transactional Communications)
│
PHASE 12: Activity Logging & Notifications
│
PHASE 13: Payments & Webhooks (Paystack Integration)
│
PHASE 14: Security Hardening, Testing & Deployment

Detailed Phase Breakdown

PHASE 1: API Infrastructure & Foundation

File Reference: 14-API-INFRASTRUCTURE.md

Why this comes here: You cannot build controllers, authentication, or business logic without a unified Express application structure, centralized error handling (AppError, catchAsync), rate limiting, logging, and environment variable validation.

Prerequisites: Installed Node.js, Express, TypeScript, Zod, and basic npm scripts.

What to complete:

Express application boilerplate (app.ts, server.ts).

Environment variable loading and Zod schema validation (config/env.ts).

Centralized error response interface and custom AppError class.

Async error wrapper middleware (catchAsync).

Global 404 and 500 error handlers.

Basic health check endpoint (GET /health).

What NOT to worry about yet: Database connections, JWT checking, or domain routes.

Dependency created for next phase: Provides the operational server harness that catches errors cleanly.

PHASE 2: Database Setup & Schema Modeling

File Reference: 15-DATABASE.md

Why this comes here: Domain entities rely on a well-structured relational schema. Setting up PostgreSQL and Prisma early allows auto-generated TypeScript types throughout the codebase.

Prerequisites: Working PostgreSQL database (local or Docker instance) and installed Prisma CLI.

What to complete:

schema.prisma configuration for PostgreSQL.

Modeling core entities: User, UserSettings, Client, Invoice, InvoiceItem, Payment, Activity, Notification.

Define foreign key constraints, indexes, unique constraints, and cascade/restrict rules.

Run initial Prisma migration (prisma migrate dev).

Instantiate singleton Prisma Client instance (config/db.ts).

Seed script (prisma/seed.ts) for admin user creation and test data.

What NOT to worry about yet: Complex business logic query builders or runtime hooks.

Dependency created for next phase: Grants type-safe database query execution across all features.

PHASE 3: Authentication

File Reference: 01-AUTHENTICATION.md

Why this comes here: Before managing users, settings, or invoices, you must establish user identity and establish identity context (req.user) on incoming requests.

Prerequisites: Phase 1 (Error Handling) and Phase 2 (User model in Prisma).

What to complete:

Password hashing utilities (bcrypt / bcrypt-ts).

JWT generation and verification utilities (access tokens).

Signup, Login, Password Reset token generation, and Reset confirmation endpoints.

protect middleware to parse Bearer tokens and attach the current User to req.user.

restrictTo middleware for role-based access control (e.g., ADMIN).

What NOT to worry about yet: Complex multi-device refresh token rotation schemes (keep auth lightweight with standard JWTs for MVP).

Dependency created for next phase: Enables securing every endpoint with protect.

PHASE 4: Users

File Reference: 02-USERS.md

Why this comes here: Once users can sign up and authenticate, they need endpoints to view and manage their own profiles, or permit admins to manage user accounts.

Prerequisites: Phase 3 (Auth middleware).

What to complete:

GET /api/v1/users/me (Get current user profile).

PATCH /api/v1/users/me (Update current user details).

PATCH /api/v1/users/update-password (Authenticated password changes).

Admin endpoints: GET /api/v1/users, DELETE /api/v1/users/:id.

Ownership verification logic.

What NOT to worry about yet: Avatar file uploads (handled in File Storage phase).

Dependency created for next phase: Establishes user profile identity and role management.

PHASE 5: Business & Invoice Settings

File Reference: 04-SETTINGS.md

Why this comes here: Invoices depend on business default parameters (tax rates, invoice prefix, currency, payment terms, address). Setting up business settings now ensures that future invoices can pull defaults automatically.

Prerequisites: Phase 3 & 4 (Auth and User context).

What to complete:

UserSettings model CRUD (GET /api/v1/settings, PATCH /api/v1/settings).

Auto-creation of default settings upon user registration (using database triggers or service creation logic).

Business profile attributes (business name, tax ID, currency, default notes, prefix).

What NOT to worry about yet: Business logo image uploads (handled in File Storage phase).

Dependency created for next phase: Provides initial snapshot fallbacks when invoices are generated.

PHASE 6: Clients Management

File Reference: 03-CLIENTS.md

Why this comes here: Invoices are billed to clients. A user must be able to manage client records before building invoice creation logic.

Prerequisites: Phase 3 (Auth) and Phase 2 (Prisma Client model).

What to complete:

Client CRUD: POST /api/v1/clients, GET /api/v1/clients, GET /api/v1/clients/:id, PATCH /api/v1/clients/:id, DELETE /api/v1/clients/:id.

Pagination, filtering, and search functionality for client lists.

Validation (Zod schemas for email, phone, billing address).

Soft-deletion vs foreign key protection logic (prevent deleting clients with active historical invoices).

Strict user ownership isolation (where: { userId: req.user.id }).

What NOT to worry about yet: Client portal interfaces or external client login access.

Dependency created for next phase: Provides clientId references for invoice creation.

PHASE 7: Invoices & Calculations

File Reference: 05-INVOICES.md

Why this comes here: This is the core engine of Settled. With users, settings, and clients in place, you can build complete invoice lifecycle functionality.

Prerequisites: Phase 5 (Settings defaults) and Phase 6 (Clients).

What to complete:

Concurrent-safe sequential invoice number generation (INV-0001).

Invoice creation with nested InvoiceItem records using Prisma transactions ($transaction).

Server-side calculation of subtotal, taxTotal, discount, and total.

Snapshotting client address and business settings directly onto the invoice record.

Invoice status state machine logic: DRAFT ➔ UNPAID ➔ PAID / OVERDUE / CANCELLED.

Immutability checks: Lock modifications on invoices marked as PAID.

CRUD endpoints, status updates, search, and pagination.

What NOT to worry about yet: Generating downloadable PDF binary buffers or handling Paystack checkout flows.

Dependency created for next phase: Creates financial records required for dashboards, PDFs, and payment webhooks.

PHASE 8: Dashboard & Analytics

File Reference: 06-DASHBOARD-ANALYTICS.md

Why this comes here: With real invoices in the system, you can build high-performance single-endpoint database aggregations for business dashboards.

Prerequisites: Phase 7 (Invoices engine with realistic data).

What to complete:

Consolidated aggregated dashboard endpoint (GET /api/v1/dashboard/stats).

Aggregations: Total Revenue, Total Outstanding, Total Overdue, Total Drafts, Active Client Count.

Date range filtering and revenue-over-time grouping (monthly charts using PostgreSQL date grouping).

Combined data response structure to prevent frontend waterfall API calls.

What NOT to worry about yet: Complex export reporting formats or custom BI dashboards.

Dependency created for next phase: Validates the validity of saved invoice states and financial totals.

PHASE 9: PDF Generation Engine

File Reference: 08-PDF-DOCUMENTS.md

Why this comes here: Invoices must be printable or downloadable. Generating PDFs on-the-fly from database invoice snapshots ensures exact billing output.

Prerequisites: Phase 7 (Invoice data model and items).

What to complete:

Document generation engine (using PDFKit or HTML-to-PDF converters).

Streamed endpoint output (GET /api/v1/invoices/:id/pdf) returning application/pdf header.

Rendering snapshot data (Business profile, Client billing details, line items table, calculation summaries, and payment terms).

On-demand PDF buffer generation strategies to keep disk storage footprints minimal.

What NOT to worry about yet: Storing generated PDFs in S3 cloud storage unless explicit caching is required.

Dependency created for next phase: Provides PDF buffers ready to attach to outbound emails.

PHASE 10: File Storage & Logo Uploads

File Reference: 09-FILE-STORAGE.md

Why this comes here: Enhances business branding by enabling logo file uploads to render on invoices and PDFs.

Prerequisites: Phase 5 (UserSettings updates) and Phase 9 (PDF layout).

What to complete:

Multipart form processing via Multer.

File size limits (e.g., maximum 2MB) and strict MIME-type validation (image/png, image/jpeg).

Integration with object storage (S3 API compatibility, Supabase Storage, or Cloudinary).

Upload processing pipeline: validate ➔ upload ➔ update UserSettings.logoUrl ➔ cleanup local temp files.

Old image cleanup logic upon replacement or removal.

What NOT to worry about yet: Storing general user file attachments or multi-file galleries.

Dependency created for next phase: Business logos can now be rendered on outbound PDFs and emails.

PHASE 11: Email Engine

File Reference: 10-EMAIL.md

Why this comes here: Invoices, welcome notes, password reset links, and payment receipts rely on transactional email services.

Prerequisites: Phase 3 (Password Reset), Phase 7 (Invoices), Phase 9 (PDF attachments).

What to complete:

Email service provider integration (e.g., Resend, SendGrid, or Nodemailer/SMTP).

HTML email templates (Password reset, Send Invoice with PDF attachment, Payment confirmation).

Endpoint: POST /api/v1/invoices/:id/send to deliver invoices directly to client emails.

Asynchronous background handling so email sending never blocks HTTP request execution.

What NOT to worry about yet: Complex queue infrastructures (like BullMQ/Redis) unless scaling requires dedicated background workers.

Dependency created for next phase: Enables real-time outbound messaging for activity tracking.

PHASE 12: Activity Logging & Notifications

File Reference: 11-ACTIVITY.md and 12-NOTIFICATIONS.md

Why this comes here: Captures audit trails for actions (invoice created, email sent, payment recorded) and generates in-app notifications.

Prerequisites: Phase 7 (Invoices) and Phase 11 (Emails).

What to complete:

Activity logger service utility to record audit trails (userId, action, entityType, entityId, metadata).

Notification service to generate in-app alerts for critical events (e.g., invoice overdue, payment received).

Read/Unread notification status management endpoints (GET /api/v1/notifications, PATCH /api/v1/notifications/:id/read).

Activity trail listing endpoints for compliance and activity tabs.

What NOT to worry about yet: Real-time WebSockets or Push notifications.

Dependency created for next phase: Prepares system hooks to record automated payment events.

PHASE 13: Payments & Webhooks (Paystack)

File Reference: 07-PAYMENTS.md

Why this comes here: Payments require invoices, emails, notifications, and immutable financial totals to be in place.

Prerequisites: Phase 7 (Invoices), Phase 11 (Emails), Phase 12 (Notifications).

What to complete:

Paystack API integration (Transaction Initialization).

Public checkout view endpoint (GET /api/v1/public/invoices/:slug).

POST /api/v1/payments/initialize/:invoiceId to retrieve Paystack authorization URL.

Cryptographically secure Webhook handler (POST /api/v1/payments/webhook) with Paystack signature check (x-paystack-signature).

Idempotent webhook processing logic to handle duplicate events safely.

Automated state mutation: transition invoice to PAID, record Payment entity, log activity, send receipt email, and dispatch notification.

What NOT to worry about yet: Complex recurring subscription billing or multi-gateway fallback handlers.

Dependency created for next phase: Complete end-to-end functional SaaS invoicing product.

PHASE 14: Security Hardening, Testing & Deployment

File References: 13-SECURITY.md, 16-TESTING.md, 17-DEPLOYMENT.md

Why this comes here: Hardening and automated validation must be finalized across all routes before pushing code to production hosting environments.

Prerequisites: All previous operational modules (Phases 1 through 13).

What to complete:

Security: Configure Helmet HTTP headers, CORS domain whitelisting, rate limiting per route type, input sanitization, and secrets auditing.

Testing: Comprehensive Postman collection verification, edge-case coverage (unauthorized access attempts, invalid payload submissions, duplicate transactions), and core integration tests.

Deployment: Production environment variable configuration, build step (tsc), Prisma migration deployment scripts (prisma migrate deploy), process monitoring, graceful shutdown handlers, and health check validation.

What NOT to worry about yet: Multi-region deployment or microservice decomposition.

Dependency created for next phase: Live, production-ready backend application.

Master Implementation Checklist

Use this checklist to track your progress through the project:

[ ] PHASE 01: API Infrastructure & Foundation
[ ] PHASE 02: Database Setup & Prisma Schema
[ ] PHASE 03: Authentication Engine
[ ] PHASE 04: User Profile Management
[ ] PHASE 05: Business & Invoice Settings
[ ] PHASE 06: Client Management Module
[ ] PHASE 07: Invoice Processing & Lifecycle Engine
[ ] PHASE 08: Dashboard Aggregations & Analytics
[ ] PHASE 09: PDF Document Generation Engine
[ ] PHASE 10: File Storage & Logo Uploads
[ ] PHASE 11: Transactional Email Dispatcher
[ ] PHASE 12: Activity Audit Trail & Notifications
[ ] PHASE 13: Paystack Integration & Webhook Handler
[ ] PHASE 14: Security Hardening, Testing & Production Deployment

Next Steps
