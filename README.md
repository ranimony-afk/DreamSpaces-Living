# DreamSpaces Living

Responsive, editorial-style starter website for a home, garden and lifestyle inspiration brand.

## Stack and routes

- **Framework:** React 19.3.1 with Vite 8.4.4 (locked in `package-lock.json`); React DOM 19.3.1.
- **Router:** no router package. `src/site.jsx` handles `location.pathname`, `history.pushState` and `popstate` for client-side navigation. Routes are `/`, `/gallery`, `/reels`, `/shop`, `/guides`, `/about`, `/contact`, `/disclosure`, `/privacy`, `/terms`, and the category paths `/portico`, `/pergola`, `/garden`, `/interiors`. Production hosting must rewrite these paths to `index.html` for direct navigation/refresh.
- **Code quality:** ESLint 10 with React and Hooks rules is configured in `eslint.config.js`; Prettier 3 is configured in `.prettierrc.json`. `npm run lint` is zero-warning and reports no unused JavaScript imports/variables.
- **Content source:** Products, gallery items, posts and reels are read from Supabase through `src/lib/supabase.js` and `src/content/queries.js`. `src/content/seed.json` remains the local sample fallback; `src/content/index.js` adapts its rows to the UI's existing field names. Shared photos and category navigation stay local.

### Content flow

- `src/lib/supabase.js` creates a browser client only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present; it never uses a service-role key.
- `src/content/queries.js` requests published rows with server-side `range` pagination and applies category/style/space (gallery) and country (products) filters in PostgREST. `src/content/useContentPage.js` exposes loading state to the pages.
- When configuration is absent or a request fails, queries automatically use the bundled seed and show a small fallback notice. The site shows skeletons while requests are pending.
- The gallery's category/style/space controls and shop's country switch fetch filtered pages from the backend. Products use `country` (`IN` / `INTL`); guide pages and reels read their respective tables.
- The adapter preserves existing UI fields such as `affiliateUrl`, `trackingId`, `bodyMarkdown`, and reel thumbnail aliases.

## Install, run and scripts

**Node.js:** `^20.19.0 || >=22.12.0` (set in `package.json`). npm is included with Node.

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

Configure the variables in `.env.local` for local Vercel development and in the Vercel project settings for deployments:

| Variable                    | Where       | Purpose                                                                                                                                                                                 |
| --------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`         | Browser     | Supabase URL for public content queries.                                                                                                                                                |
| `VITE_SUPABASE_ANON_KEY`    | Browser     | Public anon key; access is restricted by RLS.                                                                                                                                           |
| `SUPABASE_URL`              | Server only | Supabase URL used by form functions.                                                                                                                                                    |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Privileged Supabase key for form inserts, confirmation, unsubscribe, rate-limit RPC, and affiliate product lookup/click logging. Never expose it to the browser or commit a real value. |
| `RESEND_API_KEY`            | Server only | Resend API credential used to send mail.                                                                                                                                                |
| `RESEND_FROM_EMAIL`         | Server only | Verified Resend sender, e.g. `DreamSpaces Living <newsletter@yourdomain.com>`.                                                                                                          |
| `CONTACT_TO_EMAIL`          | Server only | Inbox that receives contact form messages.                                                                                                                                              |
| `SITE_URL`                  | Server only | Public site origin used to construct confirmation and unsubscribe links (use HTTPS in production).                                                                                      |
| `NODE_ENV`                  | Runtime-set | Vercel/Node runtime value; production functions require `SITE_URL` to use HTTPS. Do not set manually in Vercel.                                                                         |

The browser client uses only the two `VITE_` Supabase variables. If either is missing, or Supabase cannot be reached, public content falls back to `src/content/seed.json`. Never prefix server secrets with `VITE_`: Vite exposes every `VITE_*` value in the client bundle. Copy `.env.example` and replace all placeholders; the sender domain must be verified with Resend.

## Forms and Vercel functions

- `api/subscribe.js` validates and rate-limits newsletter requests, stores a pending subscriber, and emails a one-time confirmation link via Resend. `api/confirm.js` changes the row to `confirmed`; emails also include an unsubscribe link handled by `api/unsubscribe.js`, which deletes that subscriber row.
- `api/contact.js` validates and rate-limits contact requests, stores them in `contact_messages`, then emails the message to `CONTACT_TO_EMAIL` using the submitter's address as `replyTo`.
- `api/go.js` backs `/go/:slug`, looks up published products, records the allowlisted `src`, Vercel country code and referrer, then redirects to the saved affiliate URL. `api/geo.js` supplies the Vercel country header to the shop; the India/International choice is manually changeable and saved in localStorage.
- Both forms validate in the browser and again in the serverless function, include an off-screen honeypot, and use a persistent database rate limit (4 newsletter attempts or 3 contact attempts per IP per 10 minutes). IP addresses are HMAC-hashed before storage. Run `supabase/migrations/002_form_rate_limits.sql` after the initial schema migration to enable the limiter.
- Run `supabase/migrations/003_affiliate_click_country.sql` so `affiliate_clicks.country` can store the Vercel ISO country code. The `/go/:slug` rewrite is declared in `vercel.json`.
- Deploy to Vercel for the `/api/*` functions. For local API testing, use the Vercel CLI (`vercel dev`) with the server environment variables configured; Vite's `npm run dev` serves only the frontend.
- Newsletter signups are not active until confirmed. The newsletter copy links to the privacy policy, and every confirmation email has both an unsubscribe link and one-click unsubscribe headers. Contact form success/error responses are shown inline.

## Image and placeholder audit

- **Hot-linked sample images:** image URLs in `src/content/seed.json` are marked Unsplash samples and are used throughout category/gallery/product/article/reel records. The home page Open Graph image in `index.html` is also an Unsplash URL. These are externally hosted sample assets, not local DreamSpaces photography; replace with licensed, optimized brand images before launch. Google Fonts are loaded remotely from `fonts.googleapis.com` / `fonts.gstatic.com`.
- **Local artwork:** favicon is `public/favicon.svg`; the logo is inline SVG in `src/site.jsx`.
- **Sample links:** product affiliate destinations use the reserved `example.invalid` domain and are explicit placeholders. Replace them with approved, product-specific affiliate URLs before launch. Social profile links use the proposed `dreamspacesliving` handle and should be checked against the actual accounts. Reel items without a `video` source link to the Instagram profile as placeholders.
- **Not connected yet:** Instagram feed is a placeholder. Pinterest domain verification/Tag IDs, canonical site URL, sitemap/robots domain and GA4 are placeholders in `index.html`, `public/sitemap.xml`, and `public/robots.txt`.
- Affiliate disclosure is shown in Shop Picks and linked in the footer; product cards say “Check latest price” rather than displaying claimed live prices.

## Launch checklist

1. Replace `dreamspacesliving.example` in `index.html`, `public/robots.txt` and `public/sitemap.xml` with the production domain; update canonical URL and Organization JSON-LD.
2. Add Pinterest domain verification and Tag IDs, then validate Rich Pins / Open Graph share previews.
3. Configure the Resend sender and Vercel server environment variables, run the form-rate-limit and affiliate-country migrations, and verify newsletter confirmation/unsubscribe, contact delivery and affiliate redirects; add social feed/video integrations as needed.
4. Replace sample images and retailer destinations; configure approved affiliate URLs and tracking IDs; check retailer terms, disclosures and local legal requirements.
5. Add analytics only with appropriate consent controls. The current cookie notice stores a dismissal choice in local storage; no analytics is active.
6. Prepare real vertical 1000 × 1500 Pinterest artwork for articles.

## Accessibility and SEO

The starter includes responsive layouts, semantic landmarks, visible keyboard focus, labeled forms, reduced-motion support, lazy-loaded editorial images, alt text, page title/description updates, Open Graph/Twitter metadata, canonical URLs, Organization / ItemList / Article JSON-LD, `robots.txt` and `sitemap.xml`.
