# Community Membership Application Dialog Spec

## Status

Baseline shipped 2026-06-19. The 10 August 2026 client review approved a
lower-friction change request: replace the membership wizard with one page and
use the existing success panel as the post-submit state. The baseline remains
in the current checkout until the change request is implemented and verified;
do not mark the new field/security/link behaviour complete before that work.

## Purpose

Offer a low-friction membership application from primary `Join our Community`
CTAs and the inline `#membership-application` form. The approved target is a
single page with full name, phone, optional email, country, conditional
Nigerian state, and a client-approved category. POSTs continue to use
`/api/community/application` with the existing source values. The success
state may expose the existing Sanity-managed WhatsApp/Telegram community link.

## Trigger points

| Location                 | Component                   | Behaviour                                      |
| ------------------------ | --------------------------- | ---------------------------------------------- |
| Hero primary CTA         | `CommunityHeroSection`      | Opens dialog                                   |
| Apply banner green CTA   | `CommunityApplyBanner`      | Opens dialog                                   |
| Apply banner outline CTA | `CommunityApplyBanner`      | Scroll link to `#member-benefits`              |
| Inline form (section 10) | `MembershipApplicationForm` | Full single-page form with role field          |
| Bottom CTA green button  | `CtaSection`                | Opens dialog via `action: "membership-dialog"` |

## Wizard steps

1. **About you** — `fullName`, `country` (+ Other specify), `email`, `phone` (2×2 grid on sm+)
2. **Your work** — `organisation`, `sector` (+ Other specify), `reason` textarea
3. **Review** — read-only summary card (avatar initials, name + organisation,
   dynamic **sector** badge top-right from the selected sector, five detail
   fields, why-join quote). No static persona badge; no duplicate sector chip row.

No `role` field in the dialog (design omission). Inline form still collects role.

## Approved follow-up

- Remove organisation, sector, role, reason-for-joining, and the separate
  review step from membership only.
- Remove mandatory Turnstile from membership only because of poor-network
  friction; retain the honeypot, Upstash rate limiting, and validation.
- Make the receipt conditional on an optional email address.
- Reuse `siteSettings.telegramUrl` and `siteSettings.whatsappUrl` for the
  post-submit community action; do not add duplicate Sanity fields.
- When `Other` is selected in the category field, reveal a short required
  description field and hide/clear it when another category is selected.

## Reuse map

| Piece                    | Location                                                      | Notes                                                       |
| ------------------------ | ------------------------------------------------------------- | ----------------------------------------------------------- |
| Shell / stepper / footer | `components/shared/multi-step-dialog/*`                       | Same as Become Partner; flex footer + mobile submit spinner |
| Form fields              | `components/shared/form-fields.tsx`                           | Text, Select, Phone, Textarea                               |
| Schema                   | `schemas/community.ts`                                        | `membershipApplicationDialogSchema` + per-step maps         |
| Content                  | `content/community.ts` → `application.dialog`                 | Steps, labels, success copy, next steps                     |
| Types                    | `types/community.ts`                                          | `MembershipApplicationDialogContent`                        |
| Review UI                | `components/community/membership-application-review-step.tsx` | Bespoke review card                                         |
| Dialog                   | `components/community/membership-application-dialog.tsx`      | Orchestrates wizard                                         |

## Success state

Extended shared `MultiStepDialogSuccessPanel` supports optional `nextSteps[]`
(three numbered items in leaf-50 box). Description uses
`{firstName}` template from submitted `fullName`.

Demo copy removed — live success copy from `content/community.ts`. Turnstile on
review step; honeypot on all steps.

## Verification

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm build
```

Browser:

- Open dialog from hero + both apply banners
- Step 1 → 2 → 3 navigation; Back works
- Other → specify on country/sector
- Review reflects entered values
- Submit → success with three next steps + Done / Explore the Academy
- Inline form at `#membership-application` still works independently

## Checklist

- [x] Three-step dialog implemented
- [x] Review step matches screenshot structure
- [x] Success panel with next steps
- [x] Hero + apply banner triggers wired
- [x] Schema split (dialog vs inline form)
- [x] Content in `content/community.ts`
- [x] Wire dialog to real submission endpoint (later phase)
- [x] Bottom CTA opens dialog through shared CTA action handling
