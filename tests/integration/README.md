# Integration test matrix

The following tests require a disposable Supabase project and two accounts: one brand and one creator. They must run only with test credentials and a non-production database.

- RLS: brand A cannot read or mutate brand B campaigns; creator A cannot mutate creator B records.
- Collaboration: offer → counteroffer → accepted offer → two-sided agreement acceptance → deliverable revision → approval.
- Storage: portfolio and deliverable buckets reject unauthorised paths, unsupported MIME types, and oversized files.
- AI: missing key, timeout, 429, invalid JSON, and schema mismatch return typed failures without publishing or modifying records.
- Administration: non-admin sessions cannot call moderation, suspension, verification, or audit-log operations.
