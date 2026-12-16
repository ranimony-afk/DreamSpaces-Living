# DreamSpaces Living

Responsive, editorial-style starter website for a home, garden and lifestyle inspiration brand.

## Stack and routes

- **Framework:** React 19.3.1 with Vite 8.4.4 (locked in `package-lock.json`); React DOM 19.3.1.
- **Router:** no router package. `src/site.jsx` handles `location.pathname`, `history.pushState` and `popstate` for client-side navigation. Routes are `/`, `/gallery`, `/reels`, `/shop`, `/guides`, `/about`, `/contact`, `/disclosure`, `/privacy`, `/terms`, `/admin`, guide detail routes `/guides/:slug`, gallery detail routes `/gallery/:slug`, and the category paths `/portico`, `/pergola`, `/garden`, `/interiors`. Production hosting must rewrite these paths to `index.html` for direct navigation/refresh.
- **Code quality:** ESLint 10 with React and Hooks rules is configured in `eslint.config.js`; Prettier 3 is configured in `.prettierrc.json`. `npm run lint` is zero-warning and reports no unused JavaScript imports/variables.
- **Content source:** Products, gallery items, posts and reels are read from Supabase through `src/lib/supabase.js` and `src/content/queries.js`. `src/content/seed.json` remains the local sample fallback; `src/content/index.js` adapts its rows to the UI's existing field names. Shared photos and category navigation stay local.

### Content flow

- `src/lib/supabase.js` creates a browser client only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present; it never uses a service-role key.
- `src/content/queries.js` requests published rows with server-side `range` pagination and applies category/style/space (gallery) and country (products) filters in PostgREST. `src/content/useContentPage.js` exposes loading state to the pages.
- When configuration is absent or a request fails, queries automatically use the bundled seed and show a small fallback notice. The site shows skeletons while requests are pending.
- The gallery's category/style/space controls and shop's country switch fetch filtered pages from the backend. Products use `country` (`IN` / `INTL`); guide pages and reels read their respective tables.
- The adapter preserves existing UI fields such as `affiliateUrl`, `trackingId`, `bodyMarkdown`, and reel thumbnail aliases.

## Install, run and scripts

**Node.js:** `22.x` (Vite 8 requires Node 22.12.0 or newer; pinned locally in `.nvmrc` and selected by `package.json`). npm is included with Node.

```bash
npm install
cp .env.example .env.local  # fill in all required values
npm run dev                  # frontend only
npx vercel dev               # frontend plus the /api serverless functions
```

Vite prints a local URL (normally `http://localhost:5173`). Available scripts:

| Command                | Purpose                                                     |
| ---------------------- | ----------------------------------------------------------- |
| `npm run dev`          | Start Vite development server.                              |
| `npm run build`        | Create the production build in `dist/`.                     |
| `npm run preview`      | Serve the built site locally.                               |
| `npm run lint`         | Run ESLint with zero warnings allowed.                      |
| `npm run format`       | Format source, config, HTML, JSON and README with Prettier. |
| `npm run format:check` | Check formatting without writing changes.                   |

For reproducible fresh installs/CI, use `npm ci` then `npm run build`. The lockfile contains the exact resolved package versions.

## Environment variables

Deployment environment scopes, required values and click-by-click Vercel/Supabase setup are documented in [`VERCEL_DEPLOYMENT.md`](./VERCEL_DEPLOYMENT.md). Browser-visible `VITE_` values are public and must never contain secrets. Server secrets are used only by `/api/*` functions. The server can use `VITE_SUPABASE_URL` for the project URL and derives the public site origin from `VITE_SITE_URL` or Vercel's `VERCEL_URL` when appropriate.

## Forms and Vercel functions

- `api/subscribe.js` validates and rate-limits newsletter requests, stores a pending subscriber, and emails a one-time confirmation link via Resend. `api/confirm.js` changes the row to `confirmed`; emails also include an unsubscribe link handled by `api/unsubscribe.js`, which deletes that subscriber row.
- `api/contact.js` validates and rate-limits contact requests, stores them in `contact_messages`, then emails the message to `CONTACT_TO_EMAIL` using the submitter's address as `replyTo`.
- `api/go.js` backs `/go/:slug`, looks up published products, records the allowlisted `src`, Vercel country code and referrer only when optional measurement consent is present, then redirects to the saved affiliate URL. `api/geo.js` supplies the Vercel country header to the shop; the India/International choice is manually changeable and saved in localStorage.
- `/admin` is a noindex editorial workspace with email magic-link sign-in, an `admin_users` allowlist check, CRUD for products/gallery/posts/reels, compressed WebP uploads to `site-images` with required alt text, and aggregated 30-day affiliate-click analytics. Supabase RLS remains the final authorization boundary.
- `api/sitemap.js` builds `/sitemap.xml` from published guides and gallery records plus static routes; `/robots.txt` is served by `api/robots.js` and excludes `/admin` and `/api/`. Both use `VITE_SITE_URL` (or Vercel's deployment URL for previews) and are routed through `vercel.json`.
- `api/health.js` serves `/api/health` and checks that the configured server-side Supabase client can query `products` without exposing errors or credentials.
- Guide and gallery cards have stable detail URLs with per-route canonical, Open Graph, Twitter and Pinterest Rich Pin metadata. Uploaded guide/gallery cover images also create a separately hosted 1000 × 1500 Pinterest graphic; other source images use 2:3 crop URLs.
- Pinterest verification and Tag IDs are optional Vite metadata settings. The home Instagram feed calls `api/instagram.js` when `INSTAGRAM_ACCESS_TOKEN` is configured and otherwise falls back to published gallery imagery and bundled sample photos.
- Both forms validate in the browser and again in the serverless function, include an off-screen honeypot, and use a persistent database rate limit (4 newsletter attempts or 3 contact attempts per IP per 10 minutes). IP addresses are HMAC-hashed before storage. Run `supabase/migrations/002_form_rate_limits.sql` after the initial schema migration to enable the limiter.
- Run `supabase/migrations/003_affiliate_click_country.sql` so `affiliate_clicks.country` can store the Vercel ISO country code. The `/go/:slug` rewrite is declared in `vercel.json`.
- Deploy to Vercel for the `/api/*` functions. For local API testing, use the Vercel CLI (`vercel dev`) with the server environment variables configured; Vite's `npm run dev` serves only the frontend.
- Newsletter signups are not active until confirmed. The newsletter copy links to the privacy policy, and every confirmation email has both an unsubscribe link and one-click unsubscribe headers. Contact form success/error responses are shown inline.

## Image and placeholder audit

- **Hot-linked sample images:** image URLs in `src/content/seed.json` are marked Unsplash samples and are used throughout category/gallery/product/article/reel records. The home page Open Graph image in `index.html` is also an Unsplash URL. These are externally hosted sample assets, not local DreamSpaces photography; replace with licensed, optimized brand images before launch. Cormorant Garamond and Jost are self-hosted variable WOFF2 fonts in `public/fonts/`.
- **Local artwork:** favicon is `public/favicon.svg`; the logo is inline SVG in `src/site.jsx`.
- **Sample links:** product affiliate destinations use the reserved `example.invalid` domain and are explicit placeholders. Replace them with approved, product-specific affiliate URLs before launch. Social profile links use the proposed `dreamspacesliving` handle and should be checked against the actual accounts. Reel items without a `video` source link to the Instagram profile as placeholders.
- **Optional integrations:** without `INSTAGRAM_ACCESS_TOKEN`, the home feed displays the site's own gallery imagery. Set the Pinterest verification/Tag variables and `VITE_SITE_URL` in deployment settings; the sitemap and robots output are generated by Vercel functions.
- Affiliate disclosure is shown in Shop Picks and linked in the footer; product cards say “Check latest price” rather than displaying claimed live prices.

## Launch checklist

1. Set the production `VITE_SITE_URL` Vercel variable. Per-page canonical/OG URLs and Organization JSON-LD use the current origin; sitemap and robots are generated from this configured origin.
2. Add Pinterest domain verification and Tag IDs, then validate Rich Pins / Open Graph share previews.
3. Configure the Resend sender and Vercel server environment variables, run the form-rate-limit, affiliate-country, admin-workspace and Pinterest image migrations, and verify newsletter confirmation/unsubscribe, contact delivery, affiliate redirects and the allowlisted admin sign-in.
4. Replace sample images and retailer destinations; configure approved affiliate URLs and tracking IDs; check retailer terms, disclosures and local legal requirements.
5. Pinterest Tag measurement is optional and loads only after a visitor opts in through the cookie notice; no other analytics is active.
6. Prepare real vertical 1000 × 1500 Pinterest artwork for articles.

## Accessibility and SEO

The starter includes responsive layouts, semantic landmarks, visible keyboard focus, labeled forms, reduced-motion support, lazy-loaded editorial images, alt text, page title/description updates, Open Graph/Twitter metadata, canonical URLs, Organization / ItemList / Article JSON-LD, `robots.txt` and `sitemap.xml`. `/admin` sets a `noindex` robots meta tag and Vercel `X-Robots-Tag` header; it is omitted from the sitemap.
