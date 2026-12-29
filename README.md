# Respect Realty · Phase 3.15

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

The last 7, 30 or 90 complete Yerevan days are compared with the preceding equal window. Unique visitors use a set of simulated IDs across the whole period. Listing counts track actions, not current favorite balances. Search matches come from the sample catalog. Phone clicks are not calls. The CSV contains the current table, filters and sort order. Recharts and the sortable table load only on the admin route.

## Public data and quality checks (2026-12-27)

Snapshot of [developers](https://respectrealty.am/developers/), their linked project pages, [primary](https://respectrealty.am/product-category/from-developer/), [sale](https://respectrealty.am/product-category/vacharq-hy/) and [rental](https://respectrealty.am/product-category/vardzakalutyun-hy/) filters, renovation and company pages. Assets are from Respect Realty. No live CRM, private endpoints or tracking. Art Residence has no listed project in this snapshot. The 29 December update below supersedes the earlier sales and rental sample. Missing attributes are unknown, not negative. District choices for broad city listings require a confirmed district. A property ID takes priority over filters. Multi-select uses OR within a field and AND across fields. No indexation is requested for this preview.

Run npm test and npm run build. polish.css is copied and versioned by build.cjs. Browser QA is a separate GitHub Actions workflow (manual or on UI, catalog and QA changes). It runs against the built preview on a temporary runner, with no credentials, production requests or form submissions.

## Catalog update, 29 December 2026

The public [sale](https://respectrealty.am/catalog?dealType=sale) and [rent](https://respectrealty.am/catalog?dealType=rent) catalogs supplied 38 and 30 cards. The 179 matching images are a subset of their galleries. See listings.json for each source. Codes S101–S138 and R101–R130 are local, with 636 retained for the matching rental. ID 2791 remains available as an archived direct link. The public site does not establish availability. District pins are approximate. Verify S113 (detail returned 404), S126 and R102 (room mismatch), R106 and R107 (possible duplicate), R119 (11 bathrooms) with the agency. Source titles and addresses can differ. The separate unit examples are fictional and excluded from search counts, analytics and the project inventory.

Open #request for seekers or owners. Selecting an offer enables photos. #submit-property remains the detailed owner form. The browser checks input locally. No agency or CRM receives the data.

Standard builds bundle Leaflet from npm. For an environment with the other dependencies installed but without Leaflet, RR_PREVIEW_CDN=1 npm run build and RR_PREVIEW_CDN=1 node standalone.cjs use Leaflet 1.9.4 from unpkg on the map route. The map and external links need internet.
