# Membership Form Change Request

**Review:** 10 August 2026
**Status:** Membership implementation complete; Vercel configuration and live Airtable field and duplicate verification complete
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

## Airtable registration record

Membership registrations are stored in the client-owned Airtable base
`Membership Registrations`, table `Registrations`. The website creates one
record through `POST /api/community/application` before showing success. The
record contains Full Name, Phone Number, optional Email, Country, conditional
State, Category, conditional Category Description, Form Source, and Submitted
At.

The server reads three environment variables from Vercel:

- `AIRTABLE_PAT` — an Airtable **Personal Access Token**, meaning a private
  access key that lets the website server read and add records. It is restricted
  to this base and is never stored in this repository, chat, workbook, or
  client-facing documentation.
- `AIRTABLE_BASE_ID` — the private identifier for the client-owned base.
- `AIRTABLE_TABLE_NAME=Registrations` — the table where membership records are
  stored.

The client has verified the access key and its read/write permissions in Vercel.
Airtable failures return the existing generic delivery error and do not show
success. Existing Resend notifications remain; Mailchimp is newsletter-only.
Historical email registrations are not imported.

The server checks for a matching normalized phone number and full name in the
last 30 days before creating a record. A recent match returns an
already-received success state, creates no second Airtable record, and sends no
second internal notification. Older applications and same-phone submissions
with a different name are not treated as duplicates. This requires the
client-owned Airtable access key to retain permission to add records
(`data.records:write`) and permission to read existing records
(`data.records:read`), while remaining restricted to this base. The existing
Upstash service also provides a short identity lock so simultaneous submissions
cannot pass the lookup together.

`Category` and `Form Source` are controlled select fields in the client-owned
table. They now match the final website categories, including `Other`, and the
two exact form-source values `Page` and `Dialog`. If the website categories
change later, update the Airtable select options to the same labels before the
website change is published.
The website's private Airtable access key is restricted to `data.records:read`
and `data.records:write`; it must read only for the duplicate check and write
records, but must not create or alter Airtable field options. An
`INVALID_MULTIPLE_CHOICE_OPTIONS` response means an option is missing from the
table configuration and should be fixed in Airtable, not by exposing broader
PAT permissions or changing the API payload contract.

The recorded 422 was an exact `Category` mismatch: the website sent `Farmers`,
while Airtable had `Farmer` (singular). Airtable attempted to create the missing
option and rejected it because the website key cannot change table options. The
client resolved this by aligning the Airtable select options with the approved
website categories. The `Category Description` long-text field was also added
and live-tested for `Other` applications.

## Scope and pricing record

The proposal's section 8 says the engagement includes simple, single-step
forms, and section 11 allows up to two consolidated revision rounds while
excluding changes requested after approval. This approved membership package
was implemented against the confirmed field list and acceptance checks. Treat
any future changes to the fields, Airtable record shape, community links, or
delivery integrations as a separate written scope before implementation.
