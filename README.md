# The Tooth Fairy: public website

Source for https://thetoothfairytw.com (and www).

- Origin: ChatGPT Sites project `appgprj_6abe5c181e888191a6e2ec85ec0db6c3`, version 23, commit `c896435b3c723be8ec137b541cae7dca05b1510d` (published 21 October 2026).
- Imported 19 November 2026. All 28 served files were checked byte for byte against the live site before import.
- Hosting: Vercel, team `danieldoudet`. `vercel.json` serves `dist/` as static files with clean URLs (`/faq` serves `faq.html`; `/faq.html` redirects to `/faq`), matching the previous host.

## Structure

- `dist/`: the files that are actually served. Edit here (and keep the root copies in step).
- Root `*.html`, `styles.css`, `script.js`, `assets/`: editable mirror copies of `dist/`.
- `booking-ui/`: source of the embedded booking checkout. Do not hand-edit the minified `assets/booking-checkout-*.js`; run `npm install && npm run build` inside `booking-ui/`, which rebuilds the bundle and both copies of `booking-widget.html`.

## Runtime dependencies (unchanged by the move)

- Booking gateway: Supabase function `ttf-acuity` (project `lnyfpuigrwkthjhxetaw`).
- Enquiries, booking management, privacy and terms: https://console.thetoothfairytw.com
- The booking widget only accepts https://thetoothfairytw.com and https://www.thetoothfairytw.com as parent origins.

Do not commit business documents, customer data or credentials to this repository.
