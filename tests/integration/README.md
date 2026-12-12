# Integration test suite

`collabos.integration.test.ts` is an executable Vitest suite backed by Supabase. It requires a disposable/non-production project and pre-onboarded brand and creator accounts. It cleans up only campaigns created with its unique run identifier and restores the creator profile fields it changes.

Configure the test shell with:

```bash
export COLLABOS_TEST_SUPABASE_URL=https://your-disposable-project.supabase.co
export COLLABOS_TEST_SUPABASE_PUBLISHABLE_KEY=your-test-publishable-key
export COLLABOS_TEST_BRAND_EMAIL=brand-test@example.com
export COLLABOS_TEST_BRAND_PASSWORD='test-password'
export COLLABOS_TEST_CREATOR_EMAIL=creator-test@example.com
export COLLABOS_TEST_CREATOR_PASSWORD='test-password'
```

Optional registration coverage requires a test-only service-role key for cleanup:

```bash
export COLLABOS_TEST_SERVICE_ROLE_KEY=your-test-service-role-key
export COLLABOS_TEST_REGISTRATION_EMAIL=registration-test@example.com
export COLLABOS_TEST_REGISTRATION_PASSWORD='test-password'
```

Run it with:

```bash
npm run test:integration
```

Without these variables, Vitest marks the suite skipped and the command must be reported as BLOCKED, not as a passing backend integration run.

Coverage includes:

- Registration and authentication sessions.
- Profile retrieval, update, and restoration.
- Campaign creation, publishing, retrieval, and cleanup.
- Applications and duplicate prevention.
- Invitations and role visibility.
- Offers and creator response.
- Creator-to-brand campaign mutation denial.
- Server-side invalid input validation.
