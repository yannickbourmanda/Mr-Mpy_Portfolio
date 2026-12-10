# External Services Runbook

**Status:** Configuration documented only. No external account was accessed or modified.

## Resend

Required server-only settings:

- `RESEND_API_KEY`: owner-created secret in the hosting provider.
- `RESEND_FROM`: sender address/domain verified by the owner in Resend.
- `CONTACT_EMAIL`: owner-approved recipient address.

The API persists a validated message before attempting delivery. A saved message without successful provider delivery returns the existing `202` response; the browser must not describe it as emailed. Complete an authorized staging send and verify both provider acceptance and inbox receipt before stating that delivery works. No send was performed.

The current five-per-ten-minute limit is in-memory and per serverless instance, not globally distributed. It is not a substitute for provider-level or shared-store abuse protection under production traffic.

## Cloudinary

Required server-side settings:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The browser requests short-lived signed upload parameters from Express after Firebase ID-token and administrator-role verification. The server selects the platform and Cloudinary resource/delivery type, validates the requested file policy, verifies the Cloudinary response signature, fetches provider-side asset metadata, and writes verified media metadata to Firestore. No unsigned preset or Firebase Cloud Storage is used. Images use `image`, videos use `video`, and documents use `raw`; restricted documents use Cloudinary `authenticated` delivery and an expiring administrator download URL.

Deletion and folder changes use server-side metadata and role checks. Referenced assets cannot be deleted. Unit tests use mocked Firestore and Cloudinary operations; no Cloudinary account or asset has been contacted. Confirm that the owner's plan supports required resource types and authenticated delivery before staging.

## Other optional integrations

- No Gemini API integration is present in application code; do not provision a `GEMINI_API_KEY` for this app.
- `SOCIAL_WEBHOOK_SECRET` is required before the social webhook accepts requests; webhook-created articles remain drafts.
- `APP_URL` and `ALLOWED_ORIGINS` must contain the exact owner-approved HTTPS origin(s), without wildcard access. Same-origin API calls remain supported.

## Acceptance before enabling

1. Owner confirms account ownership, billing, sender/recipient, upload policy, and permitted content.
2. Set credentials in a staging secret store, never in the browser bundle or repository.
3. Test missing-config errors, expected success, provider failure, and unauthorized access in staging.
4. Review logs to ensure no contact payloads, private keys, API keys, or tokens are emitted.
5. Obtain explicit approval before enabling the same integrations in production.
