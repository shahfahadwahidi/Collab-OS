# Campaign engine

Campaigns are persisted in Supabase and have an explicit lifecycle: `draft → active/in_review → completed/archived`. Brand ownership is resolved from the authenticated session to `brands.profile_id`; callers never supply a trusted brand ID. Publishing is an RPC that validates a complete brief, future application deadline, budget, and non-follower-only eligibility criteria before moving the campaign to `active`.

Creators use the paginated `listPublishedCampaigns` query with niche, platform, location, and budget filters. `apply_to_campaign` prevents duplicates with both a unique constraint and a server-side check, then creates a notification for the brand in the same transaction. Withdrawals are limited to pending/shortlisted applications. Brand review, invitations, and creator invitation responses are server-validated RPCs that persist notifications for the other participant.

The eligibility model deliberately includes niche, platform, location, content formats, and engagement rate. Follower count is an optional constraint and is never the sole matching signal.

## Wiring a form

Call the functions from a Server Action or Route Handler after validating form data with the exported Zod schemas. Catch the thrown error and render a user-facing error state. For list views, pass `page` and `pageSize` to `listPublishedCampaigns` and render `totalPages`; do not fetch the full table into a client component.

## Verification checklist

With one brand and one creator account configured against the same Supabase project:

1. Brand creates a draft and can edit only its own draft.
2. Brand publish fails when brief, budget, deadline, or eligibility is incomplete.
3. Creator sees only active/in-review campaigns and can filter/paginate.
4. Creator cannot apply twice, apply after deadline, or withdraw another creator’s application.
5. Brand can review its campaign’s applications and invite a creator.
6. Creator can accept/decline its invitation; the brand receives a notification.
7. The other role receives no access when the session is switched.
