# Community Membership Application Dialog Spec

## Status

The 10 August 2026 client review approved replacing the membership wizard with
one page and using a compact success state. Implementation, responsive visual
QA, Vercel configuration, and live Airtable field and duplicate verification
are complete.

## Purpose

Offer a low-friction membership application from primary `Join our Community`
CTAs and the inline `#membership-application` form. The approved target is a
single page with full name, phone, optional email, country, conditional
Nigerian state, and a client-approved category. POSTs continue to use
`/api/community/application` with the existing source values. The success
state may expose the existing Sanity-managed WhatsApp/Telegram community link.
Each successful application is also written to the client-owned Airtable
`Membership Registrations` base, `Registrations` table, before success is
shown. Airtable is the canonical registration record; Resend remains internal
notification and Mailchimp remains newsletter-only.

## Trigger points

| Location                 | Component                   | Behaviour                                      |
| ------------------------ | --------------------------- | ---------------------------------------------- |
| Hero primary CTA         | `CommunityHeroSection`      | Opens dialog                                   |
| Apply banner green CTA   | `CommunityApplyBanner`      | Opens dialog                                   |
| Apply banner outline CTA | `CommunityApplyBanner`      | Scroll link to `#member-benefits`              |
| Inline form (section 10) | `MembershipApplicationForm` | Shared one-page membership form                |
| Bottom CTA green button  | `CtaSection`                | Opens dialog via `action: "membership-dialog"` |

## One-page fields

`fullName`, `phone`, optional `email`, `country` (default Nigeria), conditional
Nigerian `state`, `category`, and conditional `categoryDescription` for
`Other`. Organisation, sector, role, reason-for-joining, and the review step
are removed.

## Approved follow-up

- Remove organisation, sector, role, reason-for-joining, and the separate
  review step from membership only.
- Remove mandatory Turnstile from membership only because of poor-network
  friction; retain the honeypot, Upstash rate limiting, and validation.
- Make the receipt conditional on an optional email address.
- Reuse `siteSettings.telegramUrl` and `siteSettings.whatsappUrl` for the
  post-submit community action; do not add duplicate Sanity fields.
- Hide either link when its Sanity field is empty. Show a friendly phone
  follow-up message when both are empty.
- Keep `AIRTABLE_PAT`, `AIRTABLE_BASE_ID`, and `AIRTABLE_TABLE_NAME` server-only.
  `AIRTABLE_PAT` is an Airtable Personal Access Token — a private access key
  used by the server, not a value for the browser or handover documents. Do not
  import historical email registrations automatically.
- Before creating a record, compare normalized full name and phone against
  applications submitted in the last 30 days. A match returns an
  already-received success state without another Airtable record or Resend
  notification. Keep `data.records:read` and `data.records:write` restricted
  to the client-owned membership base; do not add a duplicate CMS field.
- When `Other` is selected in the category field, reveal a short required
  description field and hide/clear it when another category is selected.

## Reuse map

| Piece       | Location                                                 | Notes                                                     |
| ----------- | -------------------------------------------------------- | --------------------------------------------------------- |
| Form shell  | `components/community/application-form.tsx`              | Shared by inline and dialog entry points                  |
| Form fields | `components/shared/form-fields.tsx`                      | Text, Select, Phone, Textarea                             |
| Schema      | `schemas/community.ts`                                   | Shared membership schema with page/dialog source wrappers |
| Content     | `content/community.ts` → `application.form`              | Labels, options, and success copy                         |
| Types       | `types/community.ts`                                     | Shared form and dialog contracts                          |
| Dialog      | `components/community/membership-application-dialog.tsx` | Compact modal wrapper; no review step                     |

## Success state

The shared form changes to a compact success state after Airtable and Resend
complete. It shows each configured Sanity community link independently, hides
empty links, and uses a friendly phone follow-up message when both are absent.
A recent matching application uses the same success shell with
`Application already received`, creates no record, and sends no duplicate
Resend notification. Membership keeps the honeypot but intentionally omits
Turnstile; other public forms retain both controls.

## Verification

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build
```

Browser:

- Open dialog from hero + both apply banners
- One-page fields render in both entry points
- Nigeria → state required; another country → state hidden
- Other category → description required
- Submit → success with zero, one, or two Sanity-managed community links
- Inline form at `#membership-application` still works independently

## Checklist

- [x] Shared one-page form wired for inline and dialog entry points
- [x] Review step removed from membership
- [x] Compact success state with conditional Sanity links
- [x] Hero + apply banner triggers wired
- [x] Shared membership schema with page/dialog source values
- [x] Content in `content/community.ts`
- [x] Wire dialog to real submission endpoint
- [x] Bottom CTA opens dialog through shared CTA action handling
