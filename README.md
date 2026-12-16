# DreamSpaces Living

Responsive, editorial-style starter website for a home, garden and lifestyle inspiration brand.

## Stack and routes

- **Framework:** React 19.3.1 with Vite 8.4.4 (locked in `package-lock.json`); React DOM 19.3.1.
- **Router:** no router package. `src/site.jsx` handles `location.pathname`, `history.pushState` and `popstate` for client-side navigation. Routes are `/`, `/gallery`, `/reels`, `/shop`, `/guides`, `/about`, `/contact`, `/disclosure`, `/privacy`, `/terms`, and the category paths `/portico`, `/pergola`, `/garden`, `/interiors`. Production hosting must rewrite these paths to `index.html` for direct navigation/refresh.
- **Code quality:** ESLint 10 with React and Hooks rules is configured in `eslint.config.js`; Prettier 3 is configured in `.prettierrc.json`. `npm run lint` is zero-warning and reports no unused JavaScript imports/variables.
- **Design tokens:** `src/tokens.css` is the single CSS-variable source for brand colors, accessible foreground colors, type sizes/weights/tracking/leading, spacing, radii, shadows and focus rings. `src/main.jsx` loads it before component styles.
- **Content source:** `src/data.js` exports `photos`, `categories`, `galleryItems`, `reels`, `products` and `articles`; `src/site.jsx` renders those records into pages and UI.

### Content flow

- `photos` contains the shared image URL constants. The category records reuse those images and define category names and paths.
- `galleryItems` powers the inspiration masonry gallery and lightbox; gallery filters use `category`, `style` and `space`.
- `reels` renders native video when a `video` URL is supplied; otherwise the item is an image placeholder linking to the Instagram profile.
- `products` feeds the Shop Picks page; the country switcher filters on `country` (`IN` / `INTL`). Affiliate links append source IDs from each record's `trackingId` map.
- `articles` powers the guide list, category guide teaser and shared guide reader modal.

## Install, run and scripts

**Node.js:** `^20.19.0 || >=22.12.0` (set in `package.json`). npm is included with Node.

```bash
npm install
cp .env.example .env.local  # optional; these values are not consumed by the current demo
npm run dev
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

`.env.example` lists `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_SITE_URL`. These are setup placeholders only; this app does not currently initialize Supabase or read those variables. Do not put service-role/private keys in Vite variables: `VITE_*` values are exposed to browser code.

## Image and placeholder audit

- **Hot-linked sample images:** all values in `src/data.js` `photos` are `images.unsplash.com` URLs, used throughout category/gallery/product/article/reel sample records. These are externally hosted sample assets, not local DreamSpaces photography; replace with licensed, optimized brand images before launch. Google Fonts are loaded remotely from `fonts.googleapis.com` / `fonts.gstatic.com`.
- **Local artwork:** the default Open Graph/Twitter image is `public/social/og-default.png` (1200 × 630). `public/social/pinterest-pin-template.png` and its SVG source are 1000 × 1500. Favicon assets are `public/favicon.svg`, `public/favicon-32x32.png` and `public/apple-touch-icon.png` (180 × 180). The logo is an inline SVG component in `src/site.jsx`, with a cream/sand reversed version in the green footer.
- **Sample links:** shop `affiliateUrl` values currently point to general Urban Ladder, Amazon India, West Elm and IKEA homepages, not product-specific links or verified affiliate destinations. `trackingId` values (`dsl-site`, etc.) are examples. Social profile links use the proposed `dreamspacesliving` handle and should be checked against the actual accounts. Reel items without a `video` source link to the Instagram profile as placeholders.
- **Not connected yet:** newsletter and contact forms only show a client-side confirmation and do not submit/store data; Instagram feed is a placeholder; Supabase variables are unused. Pinterest domain verification/Tag IDs, canonical site URL, sitemap/robots domain and GA4 are placeholders in `index.html`, `public/sitemap.xml`, and `public/robots.txt`.
- Affiliate disclosure is shown in Shop Picks and linked in the footer; product cards say “Check latest price” rather than displaying claimed live prices.

## Launch checklist

1. Replace `dreamspacesliving.example` in `index.html`, `public/robots.txt` and `public/sitemap.xml` with the production domain; update canonical URL and Organization JSON-LD.
2. Add Pinterest domain verification and Tag IDs, then validate Rich Pins / Open Graph share previews.
3. Connect a newsletter provider with double opt-in, a contact form endpoint, and any social feed/video integrations.
4. Replace sample images and retailer destinations; configure approved affiliate URLs and tracking IDs; check retailer terms, disclosures and local legal requirements.
5. Add analytics only with appropriate consent controls. The current cookie notice stores a dismissal choice in local storage; no analytics is active.
6. Prepare real vertical 1000 × 1500 Pinterest artwork for articles.

## Accessibility and SEO

The starter includes responsive layouts, semantic landmarks, visible dual-tone keyboard focus, labeled forms, reduced-motion support, lazy-loaded editorial images with alt text, AA-oriented 4.5:1 foreground tokens for solid surfaces, dark caption overlays on photography, page title/description updates, Open Graph/Twitter metadata, canonical URLs, Organization / ItemList / Article JSON-LD, `robots.txt` and `sitemap.xml`.
