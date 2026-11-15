API INFRASTRUCTURE & ARCHITECTURE

1. Purpose

The API Infrastructure module provides the base operational scaffolding for Settled. It defines the Express application configuration, central error handling engine, async wrapper, logging, and unified response formats.

2. Global Architectural Blueprint

Incoming HTTP Request
│
▼

1. Security & Boilerplate Middlewares (Helmet, CORS, Rate Limit, Express.json)
   │
   ▼
2. Request Logging Middleware (Morgan / Pino)
   │
   ▼
3. Express Router Pipeline (`/api/v1/...`)
   │
   ├── Authentication Middleware (`protect`)
   ├── Zod Validation Middleware (`validate(schema)`)
   └── Controller Execution wrapped in `catchAsync`
   │
   ▼
4. Service & Database Execution (Prisma Client)
   │
   ▼
5. Unified JSON Response Formatter
   │
   └── (If Exception Thrown) ──► Global Error Handling Middleware (`globalErrorHandler`)

6. Key Scaffolding Components

A. Operational Custom Error Class (AppError.ts)

Creates standard operational errors containing status codes and status flags (fail for 4xx, error for 5xx).

export class AppError extends Error {
public statusCode: number;
public status: string;
public isOperational: boolean;

constructor(message: string, statusCode: number) {
super(message);
this.statusCode = statusCode;
this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);

}
}

B. Async Request Wrapper (catchAsync.ts)

Eliminates explicit try/catch boilerplate inside Express controllers by catching rejected promises and forwarding them directly to next(err).

import { Request, Response, NextFunction, RequestHandler } from 'express';

export const catchAsync = (fn: Function) => {
return (req: Request, res: Response, next: NextFunction) => {
fn(req, res, next).catch(next);
};
};

C. Global Error Handling Middleware (errorController.ts)

Centralizes error responses. Distinguishes between Development (full stack trace output) and Production (clean user messaging, hiding internal trace leaks). Formats Zod validation errors and Prisma unique constraint violations into readable operational messages.

D. Zod Validation Middleware (validate.ts)

Reusable middleware parsing incoming req.body, req.params, or req.query against a Zod schema before hitting controller handlers.

4. Standard API Response Formats

Success Response Format

{
"status": "success",
"results": 10,
"pagination": {
"page": 1,
"limit": 10,
"totalPages": 2,
"totalRecords": 18
},
"data": { ... }
}

Error Response Format

{
"status": "fail",
"message": "Client with ID 'c123' not found."
}

5. Health Check & Graceful Shutdown

Health Check Endpoint: GET /health returning server uptime and database ping status.

Graceful Shutdown: Intercept SIGTERM and SIGINT signals to close HTTP server connections and disconnect Prisma Client cleanly (await prisma.$disconnect()) without dropping active database transactions.

6. Implementation Checklist

[ ] Create AppError.ts custom class.

[ ] Create catchAsync.ts wrapper.

[ ] Build global error handler middleware.

[ ] Build Zod schema validation middleware.

[ ] Mount /health check route.

[ ] Configure SIGTERM signal handlers in server.ts.

7. Definition of Done

The API Infrastructure is complete when unhandled exceptions fail safely, error formats are standardized, async errors pass cleanly to global middleware, and server shutdowns execute gracefully.
