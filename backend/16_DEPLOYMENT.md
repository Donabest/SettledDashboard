PRODUCTION DEPLOYMENT GUIDE

1. Purpose

This module provides step-by-step instructions for deploying the Settled backend API and PostgreSQL database to production hosting environments (e.g., Render, Railway, Fly.io, or AWS).

2. Production Architecture Strategy

Frontend SPA (Vercel / Netlify)
│
│ HTTPS REST Calls
▼
Express Backend API Node.js Container (Render / Railway / Fly.io)
│
├── S3 / Supabase Storage (Logos)
├── Paystack Gateway (Webhooks)
└── Managed PostgreSQL Database (Render Postgres / Supabase / Neon)

3. Production Environment Variables Blueprint

NODE_ENV=production
PORT=8080

# Database Connection (Transaction Pooled URL recommended for serverless/managed)

DATABASE_URL="postgresql://user:password@host:5432/settled_prod?sslmode=require"

# JWT Settings

JWT_SECRET="super-secret-production-key-min-32-chars-long"
JWT_EXPIRES_IN="7d"

# Paystack Live Keys

PAYSTACK_SECRET_KEY="sk_live_xxxxxxxxx"
PAYSTACK_PUBLIC_KEY="pk_live_xxxxxxxxx"

# File Storage Config (S3 / Supabase)

STORAGE_BUCKET_NAME="settled-prod-assets"
STORAGE_REGION="us-east-1"
STORAGE_ACCESS_KEY="AKIAxxxxxxxxx"
STORAGE_SECRET_KEY="xxxxxxxxxxxx"

# Mail Provider Config (Resend / SendGrid)

RESEND_API_KEY="re_xxxxxxxxx"
EMAIL_FROM="Settled Invoicing <billing@yourdomain.com>"

# Security / CORS Settings

FRONTEND_URL="https://app.settledinvoicing.com"

# Public base URL for the backend API. Used to create clickable payment links in invoice PDFs.
API_URL="https://api.yourdomain.com"

4. Step-by-Step Deployment Pipeline

Step 1: Database Provisioning

Create a managed PostgreSQL instance (e.g., Neon, Render Postgres, Supabase).

Retrieve the production connection string containing sslmode=require.

Step 2: Build Command & Migration Script

Configure host build settings:

Build Command: npm install && npx prisma generate && tsc

Pre-Start Migration Command: npx prisma migrate deploy (Note: Always use migrate deploy in production, never migrate dev).

Start Command: node dist/server.js

Step 3: Webhook Registration

Log into Paystack Live Dashboard.

Navigate to Settings -> API Keys & Webhooks.

Set the Webhook URL to: https://api.yourdomain.com/api/v1/payments/webhook.

Step 4: Verification & Health Checks

Execute request to live health endpoint: GET https://api.yourdomain.com/health.

Confirm response returns 200 OK with database status healthy.

5. Post-Deployment Verification Checklist

[ ] SSL / HTTPS is enforced on backend routes.

[ ] Webhook endpoint correctly processes signature checks in live mode.

[ ] CORS rejects requests originating from unauthorized domains.

[ ] API exceptions return clean, operational error responses without exposing internal node stack traces.

6. Definition of Done

Deployment is complete when the TypeScript backend is compiled, migrations run cleanly on the production PostgreSQL database, SSL is active, and webhooks process securely end-to-end.
