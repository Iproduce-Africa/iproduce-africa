# Copy-ready implementation prompt — iProduce membership form

You are working in `/Users/nabeelhassan/Desktop/iproduce-africa`. Implement the
approved 10 August 2026 iProduce Africa membership-form change request in the
current checkout. This is an implementation task, not a redesign of the rest
of the site.

## Read before editing

Read `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/README.md`,
`docs/workflow.md`, `docs/layout-system.md`, `docs/design-system.md`,
`docs/email-structure.md`, `docs/production-form-delivery-cutover.md`,
`docs/client-handover/membership-form-change-request.md`, and inspect `git status`/`git diff`. Preserve unrelated work. Do not reset or overwrite existing
user changes.

The current implementation has an inline membership form and a three-step
membership dialog. The dialog submits to `/api/community/application`; the
inline form uses the same route with `source: "page"`. The central public-form
handler currently verifies Turnstile, checks the honeypot, applies Upstash rate
limiting, validates Zod data, and sends Resend notification/receipt email.
Sanity `siteSettings` already exposes `telegramUrl` and `whatsappUrl` through
`fetchSiteSettings`; do not create duplicate community-link fields.

## Approved form result

Make both membership entry points use the same one-page field set:

1. Full name — required.
2. Phone number — required and the primary contact channel.
3. Email — optional, but validate it when supplied.
4. Country — required, default to Nigeria, while allowing another country.
5. State — shown and required only when country is Nigeria; use the 36 states
   plus the Federal Capital Territory. For a non-Nigerian country, do not force
   the Nigerian state field.
6. Category — required, labelled in plain language such as “Which best
   describes you?”. Use the client-approved list. If the final list is not yet
   available, isolate the provisional list in one clearly named content
   constant and record that sign-off is still pending; do not invent a broad
   taxonomy across unrelated files. The agreed provisional examples are
   Student, Farmer, Processor, Exporter, Educator, and Other. When `Other` is
   selected, reveal a short required text field asking the applicant to
   describe what they do or the category that best fits them. Hide and clear
   that field when another category is selected.

Remove organisation, sector, role, reason-for-joining, and the separate review
step from the membership flow. A successful submit should show the existing
success panel/modal as a post-submit state, not another form step.

Update form copy so it no longer says that every field is required or promises
an email receipt. The success copy should say the team will contact the
applicant by phone/WhatsApp within the stated review window.

## Community link on success

Add a client-editable “Join the community” action to the post-submit success
state using the existing Sanity `siteSettings` community channel values. Prefer
the approved primary channel when available and provide a safe fallback when
only the other channel exists. Do not render a dead button when both are empty.
Keep the link data server-driven and compatible with the existing public
`fetchSiteSettings`/revalidation architecture; do not hardcode a group URL.
Document the WhatsApp group-rotation/capacity responsibility for the client.

## Protection decision

Remove mandatory Turnstile only from the membership application path because
the client reported poor-network friction for rural applicants. Do not remove
Turnstile from other public forms or weaken the shared handler globally.
Preserve the hidden honeypot, Upstash rate limiting, server-side schema
validation, submit locking, generic error handling, and logging. Implement the
exception explicitly (for example a narrowly scoped route option) so a future
developer can see that it is intentional. Add/adjust tests for honeypot and
rate-limit behaviour.

Add membership-only duplicate protection through the client-owned Airtable
record. The server must normalize full name and phone, look back 30 days, and
avoid creating a second record or sending a second internal notification for a
matching submission. Use the existing Upstash service for a short identity lock
around the lookup-and-create sequence. A same-phone submission with a
different name remains eligible because shared numbers are possible. Add
`data.records:read` to the Airtable Personal Access Token (PAT, a private
server access key) while retaining `data.records:write`; keep both permissions
restricted to the Membership Registrations base.

## Email/API changes

- Make membership email optional only in the membership schemas; do not relax
  the global email schema.
- Update the internal Resend notification to handle no email without a broken
  `mailto:` link or `replyTo` value.
- Send a submitter receipt only when an email was supplied.
- Update the subject/body/templates/previews to use category and country/state,
  and remove organisation/sector/role/reason references.
- Keep `source: "page"` and `source: "dialog"` behaviour correct, or simplify
  the source model only if it materially reduces duplication without changing
  the public route contract.

## Implementation quality

- Reuse existing form fields, Button/Form primitives, spacing tokens, and
  responsive patterns. Follow `docs/design-system.md`: semantic colors,
  `rounded-xl` maximum for rounded rectangles, mobile-first composition, and
  no ad-hoc inline design-system overrides.
- Do not remove shared multi-step dialog primitives because the partner flow
  may still use them.
- Prefer one shared membership schema/content model so inline and dialog flows
  cannot drift.
- Do not add draft-saving, CRM, SMS integration, or new
  authentication flow.
- Airtable is the approved client-owned registration store for membership only;
  Mailchimp remains newsletter-only.
- Do not expose secrets, Turnstile keys, Upstash tokens, or environment values.

## Verification

Run the repo-required checks after implementation:

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm build
```

Also perform browser QA at 390px, tablet, and desktop widths:

- Both membership entry points show the same one-page form and write one
  canonical Airtable registration before success.
- Nigeria defaults correctly and state appears/disappears correctly.
- Email blank and email supplied both submit safely.
- No Turnstile widget or Turnstile failure blocks membership submission.
- Honeypot submissions return the normal success shape without sending email.
- Rate limiting still applies.
- Repeating the same normalized name and phone within 30 days returns the
  already-received state without a second Airtable row or internal email.
- A same-phone submission with a different name remains eligible.
- Airtable read failures fail safely with the generic delivery error.
- Success state renders the current Sanity WhatsApp/Telegram link or a safe
  no-link fallback.
- Selecting `Other` reveals a required description field; selecting another
  category hides and clears it.
- Other public forms still render and verify Turnstile.
- Loading, validation, server failure, and resend/reset states remain usable on
  weak mobile layouts.

## Documentation and handoff

Update the matching community form spec, the relevant Resend/production
security notes, `docs/status-board.md`, and `docs/implementation-log.md` with
what actually changed, what was verified, and any final category sign-off or
open item. Keep the client access workbook and ownership handover documents out
of this implementation task; those are being updated separately.

At the end, report changed files, checks run, browser scenarios verified, and
any remaining blocker. Do not claim production completion unless the resulting
deployment and live form have actually been tested.
