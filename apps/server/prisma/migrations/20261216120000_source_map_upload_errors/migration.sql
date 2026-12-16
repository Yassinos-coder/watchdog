-- Keeps the last rejected source map upload so the dashboard can show why it failed.
ALTER TABLE "projects"
  ADD COLUMN "lastUploadError" TEXT,
  ADD COLUMN "lastUploadErrorRelease" TEXT,
  ADD COLUMN "lastUploadErrorAt" TIMESTAMP(3);
