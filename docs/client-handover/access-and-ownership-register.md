# Access and Ownership Register

Use the full **Access and Open Items Register** privately for detailed closeout
tracking. Give the client only the one-sheet **Client Access Summary**.

The agreed target arrangement after the 10 August 2026 handover review is:

1. Confirm `dev@iproduceafrica.com` as the setup account for client services.
2. Use client-owned teams or organisations where a service supports them. Add
   Hassan as an individual technical collaborator rather than relying on a
   shared password wherever possible.
3. Under Sanity, record `content@iproduceafrica.com` and Tobi Seun Ajayi
   (`ibotajayi@gmail.com`) as additional editors.
4. Complete password changes and two-factor authentication inside each service
   or the client-approved password manager.
5. Never place passwords, API keys, secrets, or recovery codes in the workbook.
6. After handover, the client manages its account users, passwords, recovery
   methods, and future access changes.

GitHub, Vercel, Cloudflare Turnstile, and Upstash are **client-owned setup
actions** from the review. They remain pending until the new accounts are
created with `dev@iproduceafrica.com`, Hassan is invited, production settings
are tested, and temporary keys are rotated. The domain registrar or authoritative
DNS provider must also be confirmed before any DNS record changes. Preserve Zoho
MX records and Resend/verification TXT records during DNS work.

The membership form also uses the client-owned Airtable base `Membership
Registrations`, table `Registrations`, as its canonical registration record.
The website uses an Airtable **Personal Access Token** — a private access key
for server-to-server communication. Its read permission checks for a recent
duplicate; its write permission adds a new registration. The key is restricted
to this base and stored only in Vercel environment variables. The client has
verified the key and both permissions in Vercel, the category options match
the website exactly, the `Registrations` table carries every field the website
writes, and live submission QA passes across all of them. The membership
integration is production-ready. Never put the key, base ID, or applicant
records in the client workbook.

The membership form simplification agreed in the same review is a separate
implementation change request. It is not an account-access action and should be
tracked with its own scope and acceptance checks.
