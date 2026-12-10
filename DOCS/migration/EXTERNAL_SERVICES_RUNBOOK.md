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

Required settings:

- `VITE_CLOUDINARY_CLOUD_NAME`: public account identifier.
- `VITE_CLOUDINARY_UPLOAD_PRESET`: owner-approved unsigned preset configured with appropriate upload restrictions.
- `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`: server-only credentials for destructive API operations.

The upload code now fails clearly if either the cloud name or preset is missing; it no longer assumes a preset named `portfolio_upload`. The server validates Firebase administrator identity and Mpy media/folder ownership before delete or rename operations. These paths have only been tested for unauthenticated rejection; no Cloudinary account or asset was contacted.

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
