/*
 * The contact email shown on /privacy, /terms and /delete-account in all four languages
 * (legal texts write it as {email}). Confirmed by the owner on 2026-11-21: hello@noorain.uz
 * (the domain mailbox created 2026-10-20, MX mail.noorain.uz).
 *
 * Google Play's account-deletion and privacy requirements expect a working contact: if this
 * address ever stops being read, change it here and set CONTACT_EMAIL_CONFIRMED to false so
 * `npm run build` warns until a new one is confirmed.
 */
export const CONTACT_EMAIL = 'hello@noorain.uz'
export const CONTACT_EMAIL_CONFIRMED = true
