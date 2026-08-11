# Membership Form Change Request

**Review:** 10 August 2026  
**Status:** Approved direction; implementation pending category sign-off  
**Source:** Recorded client handover review and `iproduce-africa-commercial-proposal.pdf`

## Agreed user experience

The membership application should be one page with a short post-submit success
state. The success state is not a second input step. The intended fields are:

- Full name — required
- Phone number — required and the primary contact channel
- Email — optional
- Country — required and defaulted to Nigeria, while allowing another country
- State — shown conditionally when Nigeria is selected
- Category — required; final options come from Toby's research and client sign-off.
  When `Other` is selected, show a short required field for the applicant to
  describe what they do or the category that best fits them.

Remove the organisation, sector, role, reason-for-joining, and review-step
requirements from this membership flow. The `Other` description field is the
one intentional exception to the reduced field set.

## Post-submit community link

The success state should offer a community link managed through Sanity. The
existing `siteSettings` singleton already has `telegramUrl` and `whatsappUrl`
fields used by the Community page. Reuse those fields rather than creating a
duplicate CMS model. The implementation must define a clear fallback when one
or both links are empty, and the client must manage WhatsApp group rotation as
groups reach their capacity.

## Protection and delivery

Turnstile should be removed only from the membership application path because
the client reported poor-network friction for rural applicants. Do not remove
shared Turnstile support from other forms. Keep the membership honeypot,
Upstash rate limiting, schema validation, request error handling, and generic
success/error copy. This is a deliberate lower-friction trade-off that should
be documented and monitored for spam.

Because email is optional, internal notifications must handle a missing email
without a broken `mailto:` link or `replyTo`. A submitter receipt may be sent
only when an email address is provided. The success state must not promise an
email receipt to every applicant.

## Scope and pricing record

The proposal's section 8 says the engagement includes simple, single-step
forms, and section 11 allows up to two consolidated revision rounds while
excluding changes requested after approval. Treat the single-page baseline as
aligned with the original form boundary. Treat the category/state redesign,
Turnstile exception, optional-email delivery changes, and CMS-powered success
link as a separately estimated post-review change package unless the signed
approval record shows those details were already part of the final approved
form.

Do not start implementation piecemeal. Confirm the final category list and send
one written scope, price, delivery estimate, and acceptance checklist.
