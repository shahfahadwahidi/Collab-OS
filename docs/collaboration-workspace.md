# Collaboration workspace

The collaboration workspace is mounted at `/collaborations/[agreementId]` and is linked from both the brand and creator collaboration lists.

## Workflow

1. A brand reviews an accepted application and sends a structured offer containing compensation, deliverables, deadline, revisions, and usage rights.
2. The creator can accept, decline, or counter. Counteroffers create a new offer row linked through `parent_offer_id`; the previous offer remains in history.
3. Acceptance creates an agreement summary from the accepted terms. Both participants explicitly accept the agreement. The record is an electronic acceptance record, not a legally reviewed digital signature.
4. Either participant can message the other through the agreement-scoped realtime conversation.
5. The creator uploads a validated file to the private `campaign-deliverables` bucket and submits it through the server RPC. Brands approve or request revisions; each submission is recorded in `deliverable_revisions`.
6. Accepted offers cannot be edited. Changes after acceptance use `agreement_amendments`, which require acceptance from both parties before agreement terms are updated.

## Security boundaries

- Server actions validate IDs, amounts, status values, terms, messages, and deliverable metadata with Zod.
- Supabase RLS limits agreement, offer, message, deliverable, revision, amendment, and storage access to collaboration participants.
- Deliverable paths must be scoped to `{campaignId}/{agreementId}/...` and are uploaded only to a private bucket.
- Notifications are written through the private notification helper; clients can only read and update their own notifications.
- Realtime is enabled for `messages` and `notifications`; all received rows still pass through Supabase authorization.

## Deadline reminders

Vercel invokes `/api/cron/deadlines` hourly. The route requires `Authorization: Bearer $CRON_SECRET` and uses the server-only Supabase service-role client to call the restricted `process_upcoming_deadline_notifications` function. The function sends at most one reminder per deliverable within a 24-hour window.
