04-SETTINGS.md: Business & Invoice Settings Module

1. Purpose

The Settings module manages business profile defaults, branding details, default invoice payment terms, and tax configurations for Settled users. These settings serve as defaults when generating new invoices.

2. What I Already Have

[x] Needs implementation: GET /api/v1/settings (Fetch settings), PATCH /api/v1/settings (Update settings).

3. Features Required

MVP / Required

User settings profile linked 1-to-1 with User.

Business Info: Name, Email, Phone, Address, Website.

Invoice Defaults: Currency (e.g., USD, NGN), Invoice Prefix (e.g., INV-), Default Payment Terms (e.g., 14 days), Default Notes.

Tax Defaults: Tax enabled toggle, Tax Name (e.g., VAT), Default Tax Rate (e.g., 7.5%).

Important

Automatic creation of default settings record upon user registration.

Later / Optional

Multiple business profiles per user account.

4. Endpoint Map

GET /api/v1/settings

Purpose: Fetch business & invoice defaults for logged-in user.

Authentication: Required (protect).

Response (200 OK):

{
"status": "success",
"data": {
"settings": {
"businessName": "Acme Inc",
"currency": "USD",
"invoicePrefix": "INV-",
"defaultTaxRate": 7.5,
"defaultNotes": "Thank you for your business!"
}
}
}

PATCH /api/v1/settings

Purpose: Update business & invoice defaults.

Authentication: Required (protect).

Body:

{
"businessName": "Acme Enterprises",
"currency": "EUR",
"defaultTaxRate": 10
}

5. Database Requirements

model UserSettings {
id String @id @default(uuid())
userId String @unique
user User @relation(fields: [userId], references: [id], onDelete: Cascade)
businessName String?
businessEmail String?
businessPhone String?
businessAddress String?
logoUrl String?
currency String @default("USD")
invoicePrefix String @default("INV-")
defaultTaxRate Float @default(0.0)
defaultNotes String?
updatedAt DateTime @updatedAt
}

6. Data Flow

User Registration (authController.signup)
│
▼
Create User Record
│
▼
Create UserSettings Record (Default fallback values)
│
▼
Future Invoice Creation pulls defaults from UserSettings

7. Business Rules

Crucial Snapshot Rule: Updating UserSettings must NEVER retroactively alter values on existing invoices. When an invoice is created, default settings are copied (snapshotted) onto the invoice record itself.

8. Validation Rules (Zod)

Update Settings Schema: Optional businessName, optional valid businessEmail, optional numeric defaultTaxRate (0-100), string currency code (3 uppercase characters).

9. Authorization Matrix

Action

Owner

Other User

Admin

View Settings

Yes

No

Yes

Edit Settings

Yes

No

Yes

10. Edge Cases & Handling

Missing Settings Record: If a user account exists without a UserSettings record (e.g., legacy users), the GET /settings endpoint should dynamically create and return a default record using upsert.

11. Error Responses

400 Bad Request: Invalid tax rate or currency code format.

401 Unauthorized: Token missing.

12. Implementation Checklist

Database & Integration

[x] Define UserSettings model in schema.prisma.

[x] Run Prisma migration.

[x] Update authController.signup to automatically initialize user settings upon account creation.

Controller & Routes

[x] Build settingsController.getSettings.

[x] Build settingsController.updateSettings.

[x] Wire up settingsRoutes.ts with protect middleware.

13. Testing Checklist

[x] New user signup automatically creates default UserSettings row.

[x] GET /settings fetches authenticated user's settings.

[x] PATCH /settings updates currency and business name successfully.

14. Definition of Done

The Settings module is complete when users can store and retrieve their business defaults, and new signups automatically receive a populated settings profile.
