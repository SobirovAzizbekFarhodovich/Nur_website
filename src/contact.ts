/*
 * ============================  PLACEHOLDER: OWNER MUST CONFIRM  ============================
 *
 * The contact email shown on /privacy, /terms and /delete-account in all four languages
 * (legal texts write it as {email}). No Noorain mailbox existed when these pages were
 * written (2026-11-20). Before deploying:
 *
 *   1. Create a mailbox someone actually reads at this address (or change the address).
 *      Free option: Cloudflare dashboard -> noorain.uz -> Email -> Email Routing,
 *      forward support@noorain.uz to your own inbox.
 *   2. Set CONTACT_EMAIL_CONFIRMED to true.
 *
 * Until then `npm run build` prints a warning. Google Play's account-deletion and privacy
 * requirements expect a working contact, so do not ship the pages with a dead address.
 * ==========================================================================================
 */
export const CONTACT_EMAIL = 'support@noorain.uz'
export const CONTACT_EMAIL_CONFIRMED = false
