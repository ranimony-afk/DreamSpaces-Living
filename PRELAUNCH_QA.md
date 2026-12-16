# Pre-launch QA, launch checklist, and weekly care

**QA run:** 16 December 2026

**Scope:** repository/build and local smoke checks only. No production domain, Vercel project, Supabase credentials, Resend credentials, real browser, or Lighthouse CLI was available. Consequently, account-dependent and visual tests are explicitly marked **BLOCKED / NOT RUN**, not passed.

## Pass/fail report

| Area                                         | Result                          | Evidence / limitation                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build                             | **PASS**                        | `npm run build` completed. Build emits separate admin, legal, and content-detail chunks.                                                                                                                                                                                                                                                                                                                 |
| Lint and formatting                          | **PASS**                        | `npm run lint` and `npm run format:check` completed with no warnings/errors.                                                                                                                                                                                                                                                                                                                             |
| Vercel config syntax                         | **PASS**                        | `vercel.json` parses as JSON; `git diff --check` passed. Build/output/Node settings are explicit.                                                                                                                                                                                                                                                                                                        |
| Direct page URL smoke                        | **PASS — limited**              | 17 known paths returned HTTP 200 HTML from the local Vite SPA fallback: `/`, `/gallery`, `/reels`, `/shop`, `/guides`, a guide detail, a gallery detail, `/about`, `/contact`, `/disclosure`, `/privacy`, `/terms`, `/portico`, `/pergola`, `/garden`, `/interiors`, `/admin`. This verifies development-server fallback only; it does not prove each React page renders or that Vercel routing is live. |
| Mobile / tablet / desktop layouts            | **BLOCKED**                     | No installed browser or browser automation. No visual viewport checks were possible.                                                                                                                                                                                                                                                                                                                     |
| Newsletter/contact forms, confirmation email | **BLOCKED**                     | Supabase/Resend env vars are absent. No insert, email delivery, confirmation link, unsubscribe, or inbox receipt was exercised.                                                                                                                                                                                                                                                                          |
| India vs International shop                  | **BLOCKED**                     | UI/data interaction was not browser-tested and live Supabase product data is unavailable.                                                                                                                                                                                                                                                                                                                |
| `/go` redirects and click logging            | **PARTIAL**                     | Invalid-slug (404) and non-GET (405) validation pass in direct handler smoke tests. A valid product lookup, redirect destination and consented click row require Supabase and were not tested.                                                                                                                                                                                                           |
| RLS: anonymous access                        | **PASS — migration audit only** | Migration 001 enables RLS. It grants anonymous form inserts only; has no anonymous `SELECT` policies on `newsletter_subscribers` / `contact_messages`; products write grants are only to authenticated users and their write policy requires `is_admin()`. No live anon-key REST/SQL probe was run. Anonymous newsletter/contact inserts are intentionally allowed; reads are not.                       |
| Admin login                                  | **BLOCKED**                     | Requires a configured Supabase Auth project, email delivery, and an `admin_users` allowlist record. No magic-link round trip was tested.                                                                                                                                                                                                                                                                 |
| Internal route links                         | **PASS — route smoke only**     | Known app paths above returned the SPA shell. External social links and runtime links generated from Supabase content were not crawled.                                                                                                                                                                                                                                                                  |
| Placeholder/broken destinations              | **FAIL — launch blocker**       | All 12 seed product affiliate URLs use reserved `example.invalid` destinations. All 12 have placeholder tracking IDs for four sources each (48 values total). These are intentionally non-functional.                                                                                                                                                                                                    |
| Sitemap                                      | **PARTIAL**                     | Static sitemap response smoke passed and omitted `/admin`. Dynamic content was unavailable (`Dynamic sitemap content unavailable: Error`) because Supabase env is missing; guide/gallery inclusion is unverified.                                                                                                                                                                                        |
| Robots                                       | **PASS — local handler smoke**  | Response includes `Disallow: /admin`, `Disallow: /api/`, and the configured sitemap URL. Production domain/response not checked.                                                                                                                                                                                                                                                                         |
| Open Graph / Pinterest metadata              | **PARTIAL**                     | Static `/` SEO handler smoke produced canonical, Open Graph and Pinterest Rich Pin metadata using a test origin. Published guide/gallery metadata, actual image fetches, Pinterest Rich Pin validation and live share previews need a configured domain and database.                                                                                                                                    |
| Lighthouse scores                            | **NOT RUN**                     | No browser or Lighthouse CLI is installed and no deployed URL is available. No scores are claimed.                                                                                                                                                                                                                                                                                                       |
| Cookie consent                               | **PARTIAL — source audit**      | Code paths store essential vs optional choices; Pinterest Tag loads only on optional consent; affiliate click logging checks the consent cookie; the footer can reopen settings. Actual browser interaction, storage behavior and network request blocking were not observed.                                                                                                                            |
| Health endpoint                              | **PARTIAL**                     | Handler method validation passes. With no credentials it safely returns HTTP 503 without leaking an error. A real Supabase connection has not been verified.                                                                                                                                                                                                                                             |

### RLS test to execute after configuring Supabase

Use the **anon key only** (never the service-role key) against the deployed Supabase project. Expect reads of both private tables and a product write to return `401`/`403` (or a permission-denied response). Form insert policies are deliberately different and should be tested separately with valid newsletter/contact payloads.

```sh
curl -i "$VITE_SUPABASE_URL/rest/v1/newsletter_subscribers?select=email" \
  -H "apikey: $VITE_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY"

curl -i "$VITE_SUPABASE_URL/rest/v1/contact_messages?select=id" \
  -H "apikey: $VITE_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY"

curl -i "$VITE_SUPABASE_URL/rest/v1/products" -X POST \
  -H "apikey: $VITE_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY" \
  -H 'Content-Type: application/json' \
  -H 'Prefer: return=minimal' \
  --data '{"title":"RLS probe","slug":"rls-probe","published":false}'
```

Do not run the final request with a service-role key. Remove any probe row if a misconfiguration unexpectedly permits it, and treat that as a release blocker.

## You must supply / replace before launch

- [ ] **Real, licensed brand imagery:** replace the 35 flagged seed image records (4 category, 12 product, 12 gallery, 3 guide, 4 reel records) with owned/licensed images; verify each image's alt text and crop. The current Unsplash URLs are explicitly marked samples, not final brand photography.
- [ ] **Real reel content:** replace all 4 placeholder Instagram reel URLs and thumbnails with real permitted media URLs or hosted MP4/WebM and approved thumbnails; test playback and captions.
- [ ] **Affiliate destinations:** replace all 12 `example.invalid` URLs with approved product-specific links. Confirm the correct store, market, availability, redirect, and affiliate program terms for India vs international audiences.
- [ ] **Affiliate tracking IDs:** replace the 48 placeholder entries (12 products × `site`, `facebook`, `instagram`, `pinterest`) with actual program IDs or approved values. Verify consented clicks attribute correctly and unconsented clicks are not logged.
- [ ] **Domain and profiles:** provide the production domain, choose its canonical `www`/apex host, configure DNS/TLS and `VITE_SITE_URL`, set Supabase Auth URLs, and verify social profile URLs/handles (the code currently uses `dreamspacesliving`). Add a real Pinterest verification token and optional Tag ID if those features are wanted.
- [ ] **Operational credentials:** add production and Preview Supabase URL/anon key/service-role key, Resend API key/from address, and contact inbox with the environment scopes in `VERCEL_DEPLOYMENT.md`. Use separate Preview credentials/inboxes where practical.
- [ ] **Legal review:** have qualified counsel review and complete the draft Affiliate Disclosure, Privacy Policy, and Terms. Confirm legal entity/contact details, India DPDP Act/rules applicability, GDPR/UK GDPR applicability, lawful bases, rights handling, retention, transfer safeguards, cookie/Tag consent wording, governing law and dispute forum.
- [ ] **Content and indexing:** publish approved content and confirm required Supabase migrations/seeds are applied. Remove any demo products or placeholder reels that should not appear on the public site.

## Launch checklist

### Hosting, data, and email

- [ ] Import the repository into Vercel; verify **Vite**, `npm ci`, `npm run build`, `dist`, and Node `22.x`.
- [ ] Add all Production/Preview environment values as documented; ensure `SUPABASE_SERVICE_ROLE_KEY` is server-only and never has a `VITE_` prefix.
- [ ] Apply Supabase migrations `001_init.sql` through `005_pinterest_pin_images.sql` in order; confirm the storage bucket, RLS, admin allowlist, analytics RPC, rate-limit RPC, and columns exist.
- [ ] Configure a production admin user in `admin_users`; test a magic-link login, draft/publish permissions, image upload compression, required alt text, and logout.
- [ ] Configure Resend verified sender and recipient; submit a newsletter signup, receive/confirm the email, verify the status change, test unsubscribe, and submit a contact form through to the real inbox.
- [ ] Test `/api/health` returns `200` with `{"status":"ok","supabase":"connected"}`. Investigate any `503` before launch.
- [ ] Test `/go/<published-slug>` with an approved destination. With consent, verify one click record with product/source/country; without consent, verify no analytics row. Confirm safe behavior for missing/unpublished slugs.
- [ ] Run the anon-key RLS probes above and confirm public form inserts still work without granting reads or product writes.
- [ ] Verify India and International selections show the intended products and persist appropriately across refresh/navigation.

### Domain, routes, privacy, and discoverability

- [ ] Add custom domain(s) in Vercel, follow its DNS values exactly, confirm TLS and primary-host redirects, and update Production `VITE_SITE_URL`.
- [ ] Set Supabase Auth Site URL to the primary production origin. Add exact production `/admin` callbacks and only intended Vercel Preview callback patterns.
- [ ] Push a non-production branch and confirm Vercel creates a Preview deployment; test the Preview Supabase/Auth setup separately.
- [ ] Check direct refreshes for every route, including guide/gallery detail pages, legal pages and `/admin`; confirm `/api/health`, `/go`, `/robots.txt`, and `/sitemap.xml` reach their intended handlers.
- [ ] Confirm robots blocks `/admin` and `/api`, sitemap contains published routes only, and admin remains `noindex`/absent from the sitemap.
- [ ] Validate page-specific canonical, Open Graph, Twitter and Pinterest metadata using actual production URLs/images. Test social previews in the relevant platform debuggers and fix stale caches.
- [ ] Test consent from a clean browser: banner appears, essential-only sends no Pinterest/analytics requests, optional consent enables only the approved measurement, settings can withdraw consent, and affiliate click analytics stay gated.
- [ ] Review CSP/security response headers in browser DevTools. Add no third-party host without documenting why and restricting it to the appropriate CSP directive.
- [ ] Run Lighthouse on the deployed production site in mobile mode (home, shop, guide detail, contact, admin-excluded); record Performance, Accessibility, Best Practices and SEO scores. Fix failures, then repeat desktop/viewport and keyboard checks.
- [ ] Complete the mobile/tablet/desktop visual sweep, keyboard-only navigation, form errors/success states, reduced-motion behavior, focus visibility, alt text, and contrast checks.

## Weekly maintenance routine

- [ ] **Backups:** check Supabase's scheduled database backup status/retention and storage-object backup coverage. Before schema/content migrations, take an on-demand database backup/export and back up `site-images` objects plus metadata. Periodically perform a restore drill in a non-production project; a backup that has not been restored is unverified.
- [ ] **Health and operations:** check `/api/health`, Vercel deployment/function logs, Supabase health/errors, Resend delivery/bounce status, domain/TLS status, and broken redirects. Investigate errors and unexpected traffic promptly.
- [ ] **Content and commerce:** review published/draft status, alt text, product URL validity/prices/availability, affiliate disclosure placement, tracking IDs, source/country reporting, and the 30-day analytics summaries. Remove expired campaigns/products.
- [ ] **Privacy and security:** verify consent behavior and tag firing after changes; review admin allowlist/users and access logs; process data requests; confirm no secrets are exposed in client bundles or logs.
- [ ] **Keys:** rotate Resend, Instagram, and Supabase service-role credentials on a documented cadence (for example quarterly), after staff/vendor changes, and immediately after suspected exposure. Update Vercel Production and Preview values, redeploy, verify health/forms, then revoke old keys. Rotate public anon keys only for a planned Supabase key migration or incident; RLS remains mandatory.
- [ ] **Dependencies:** review dependency update PRs weekly; run `npm audit`, `npm ci`, `npm run lint`, `npm run format:check`, and `npm run build` before merging. Review breaking changes and lockfile changes; deploy through Preview before Production.
- [ ] **Restore/release readiness:** review the backup restore drill, pending migrations, service integrations, and legal/privacy changes; keep a dated record of changes and the last successful production smoke test.
