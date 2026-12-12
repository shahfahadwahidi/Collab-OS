-- Enforce the same upload contract at the Storage service boundary. Existing
-- objects are untouched; this only constrains future uploads.
update storage.buckets
set file_size_limit = 104857600,
    allowed_mime_types = array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'application/pdf'
    ]::text[]
where id in ('creator-portfolios', 'campaign-deliverables');
