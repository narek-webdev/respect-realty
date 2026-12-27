# Respect Realty · Phase 3.9

Armenian React prototype with a partial catalog. No CRM or live submissions.
Use Node.js 24. Run `npm ci`, `npm test`, `npm run build`, then `npm start`.
Open http://127.0.0.1:4187 or the built dist/index.html.

Keep dist/index.html, dist/style.css and dist/img under version control.
GitHub Actions rebuilds dist/main.js and deploys dist on pushes to main.
Set Settings → Pages → Source to GitHub Actions. Hash routes work under /respect-realty/.
Run `node standalone.cjs` after installing dependencies for an offline single-file copy.

Check the flow via #developers → #developer/arm-construct → #item/opus →
#apartment/c1-02 → #plan/opus-c1. Try #list?type=0&view=units for the sold filter.
Run node test.cjs to test rendered pages, assets and search logic.
The C1-02 card comes from the OPUS project page on respectrealty.am.
Its availability, building and whether it represents a type or an individual flat
require confirmation. The plan id is local. No other unit inventory is implied.
The developer catalog is partial. Services use draft copy and illustrative images.
Owner form validation is local. No photos or contact details are transmitted.

Map searches use the district only unless verifiedAddress is provided. The Google Maps link remains available separately.
Printed schedules use the browser's Save as PDF. Currency is inherited from the selected listing; no currency conversion.
The calculator uses a nominal annual rate divided by 12, monthly payments in arrears, fixed rate, no commissions. Rounding is for display.
