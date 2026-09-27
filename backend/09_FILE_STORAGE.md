09-FILE-STORAGE.md: File Storage Module

1. Purpose

The File Storage module manages file uploads for Settled, specifically business logos used on invoices and emails. It handles multipart upload processing, validation, object storage uploads (S3 / Supabase Storage), and database reference updates.

2. What I Already Have

[ ] Needs implementation: Multer multipart handling, File size and MIME type validation, Object storage upload service, Logo update endpoint (POST /api/v1/settings/logo).

3. Features Required

MVP / Required

POST /api/v1/settings/logo: Upload business logo image.

Image validation: Accept only image/png, image/jpeg, max file size 2MB.

Processing pipeline: Memory buffer processing via Multer -> Upload to Object Storage -> Update UserSettings.logoUrl.

Automatic cleanup of previously uploaded logo file from cloud storage upon replacement.

Later / Optional

Attachment uploads for invoices.

4. Endpoint Map

POST /api/v1/settings/logo

Purpose: Upload and update business logo.

Authentication: Required (protect).

Content-Type: multipart/form-data.

Form Field Name: logo.

Response (200 OK):

{
"status": "success",
"data": {
"logoUrl": "https://your-bucket.s3.amazonaws.com/logos/usr_123-16700000.png"
}
}

5. Storage Architecture Pipeline

Client Upload (multipart/form-data)
│
▼
Multer Middleware (MemoryStorage, 2MB Limit, File Filter)
│
▼
storageService.uploadFile(fileBuffer, mimeType, filename)
│
▼
Upload to Cloud Storage (Supabase Storage / AWS S3)
│
▼
Retrieve Public Storage URL
│
▼
Update `UserSettings.logoUrl` in PostgreSQL
│
▼
Return 200 OK with logoUrl

6. Business Rules

Only image files (image/png, image/jpeg, image/webp) are permitted.

Maximum file size: 2 Megabytes.

Old logos must be removed from cloud storage when replaced to prevent orphan file accumulation.

7. Edge Cases & Handling

Corrupted File / Invalid Extension: Multer filter rejects file and throws 400 Bad Request.

Upload Storage Outage: Catch cloud provider errors and return 502 Bad Gateway without updating database records.

8. Implementation Checklist

Upload Middleware & Service

[x] Configure multer with memory storage and limits in middleware/upload.ts.

[x] Create cloud storage wrapper in services/storage.service.ts (S3 or Supabase Storage client).

Controller

[x] Build settingsController.uploadLogo.

[x] Implement old image deletion logic.

[x] Attach upload.single('logo') middleware to logo update route.

9. Testing Checklist

[x] PNG and JPEG images under 2MB upload successfully and return a valid public URL.

[x] Uploading non-image files (.pdf, .exe) triggers 400 Bad Request.

[x] Replacing a logo deletes the previous file key from cloud storage.

10. Definition of Done

The File Storage module is done when users can upload, update, and delete business logos securely with cloud storage integration.
