# Respect Realty · Phase 3.12

Armenian, English and Russian React prototype with a partial catalog. No CRM or live submissions.
Use Node.js 24. Run `npm ci`, `npm test`, `npm run build`, then `npm start`.
Open http://127.0.0.1:4187 through a local server (the split build needs HTTP).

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
The public developer pages list six developers and thirteen projects. The filter vocabulary includes additional project names without listing data.
Owner form validation is local. No photos or contact details are transmitted.

Map searches use the district only unless verifiedAddress is provided. The Google Maps link remains available separately.
Printed schedules use the browser's Save as PDF.
The calculator uses a nominal annual rate divided by 12, monthly payments in arrears, fixed rate, no commissions. Rounding is for display.

## Language and display currency

The header stores respectLanguage and respectCurrency locally. Default: Armenian and original listing currency (AMD for new units, USD for resale and rentals). Select AMD or USD for a common display currency. Owner requests keep their own explicit currency.
Search URLs always use original market amounts and stable Armenian district/project identifiers. Mortgage payments are calculated before display conversion.
The fixed snapshot is 360.04 AMD per USD, dated 2026-12-01 ([CBA archive](https://www.cba.am/hy/exchange-rates-archive)). No live feed. Update the rate, date and tests together.

## Armenian analytics demo

Open /#admin on the local server or /respect-realty/#admin on Pages. This unlisted route is PUBLIC. It has no authentication and must never receive any private information. No tracking, real inquiries, or backend services are connected. All counts are synthetic. The public site retains its language setting when leaving the Armenian dashboard.

The last 7, 30 or 90 complete Yerevan days are compared with the preceding equal window. Unique visitors use a set of simulated IDs across the whole period. Listing counts track actions, not current favorite balances. Search matches come from the sample catalog. Phone clicks are not calls. The CSV contains the current table, filters and sort order. Recharts and TanStack Table load only on the admin route.

## Public data and quality checks (2026-12-27)

Snapshot of [developers](https://respectrealty.am/developers/), their linked project pages, [primary](https://respectrealty.am/product-category/from-developer/), [sale](https://respectrealty.am/product-category/vacharq-hy/) and [rental](https://respectrealty.am/product-category/vardzakalutyun-hy/) filters, renovation and company pages. Assets are from Respect Realty. No live CRM, private endpoints or tracking. Art Residence has no listed project in this snapshot. Only one primary unit and two resale/rental listings have individual price data. Missing attributes are unknown, not negative. District choices for broad city listings require a confirmed district. A property ID takes priority over filters. Multi-select uses OR within a field and AND across fields. No indexation is requested for this preview.

Run npm test and npm run build. polish.css is copied and versioned by build.cjs. Browser QA is a separate GitHub Actions workflow (manual or on UI, catalog and QA changes). It runs against the built preview on a temporary runner, with no credentials, production requests or form submissions.
