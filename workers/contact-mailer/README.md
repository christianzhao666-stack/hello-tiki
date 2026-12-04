# contact-mailer

Internal Worker behind the contact form. The Pages Function `functions/api/contact.js`
(Turnstile + validation + honeypot) calls it through the `MAILER` service binding; it sends the mail
with the Cloudflare Email Service `send_email` binding from `contact@mail.hellomasami.com`
to the owner, with Reply-To set to the visitor.

- No public route, `workers.dev` disabled.
- Not built by Pages; it is deployed once with Wrangler (or the Cloudflare API) and only needs redeploying when this file changes.
- Sending domain: `mail.hellomasami.com` (Email Sending onboarded; DNS under `cf-bounce.mail.` and `_dmarc.mail.`).
