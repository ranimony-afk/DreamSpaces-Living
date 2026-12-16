# DreamSpaces Living

A responsive, editorial-style starter site for a home, garden and lifestyle inspiration brand. Built with React and Vite. It includes Home, Inspiration, Reels, four category landing pages, Shop Picks, Guides, About, Contact and legal pages.

## Requirements

- Node.js 20.19+ (or 22.12+) and npm
- Internet access for package installation and the sample remote Unsplash / Google Fonts assets

## Install and run

```bash
npm install
npm run dev
```

Vite prints a local URL (normally `http://localhost:5173`). To make a production build and serve it locally:

```bash
npm run build
npm run preview
```

The checked-in `package-lock.json` locks dependency versions for reproducible installs. For a clean CI/fresh-clone install, run `npm ci` instead of `npm install`.

## Available npm scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server on `0.0.0.0`. |
| `npm run build` | Build the production site into `dist/`. |
| `npm run preview` | Serve the production build locally on `0.0.0.0`. |

## Editing the site

- **Gallery ideas and categories:** `src/data.js`, in `galleryItems` and `categories`.
- **Shop picks:** edit `products` in `src/data.js`. Each record has `title`, `image`, `category`, `country` (`IN` or `INTL`), `store`, `affiliateUrl`, source-specific `trackingId` values (`site`, `facebook`, `instagram`, `pinterest`), `note` and `tags`. The country switcher filters the list. Affiliate links open with `rel="sponsored noopener"` and use UTM source/ID parameters. Replace sample retailer homepages with approved, product-specific affiliate URLs and your real network IDs before launch.
- **Reels:** edit the `reels` array in `src/data.js`. Set `video` to a hosted MP4/WebM path to show a native player. Blank `video` values display a marked image placeholder linking to Instagram.
- **Guides:** edit the `articles` array in `src/data.js`. The shared reader template in `src/site.jsx` includes a table of contents, Pinterest save image, share buttons and author box; replace its sample article text when publishing full guides.
- **Images:** sample remote Unsplash image URLs live in `src/data.js`. Replace them with licensed, optimized WebP assets and review the alt text before launch. The demo images are illustrative, not commissioned DreamSpaces photography.
- **Social profiles:** update profile URLs in `src/site.jsx`. The Instagram block is an intentional placeholder until a feed is connected.
- **Visual identity:** colors, typography and responsive styles are in `src/styles.css`; logo and favicon are inline SVG in `src/site.jsx` and `public/favicon.svg`.

## Forms and integrations

Newsletter and contact forms currently show a front-end success state only; they do not store or send submissions. Connect them to a newsletter provider/form service and configure newsletter double opt-in before launch. Analytics is intentionally not active. Add a compliant GA4 implementation only after setting up consent controls appropriate to your audience and jurisdiction. The cookie notice currently stores only a dismissal choice in local storage.

## Launch checklist

1. Replace `dreamspacesliving.example` in `index.html`, `public/robots.txt` and `public/sitemap.xml` with the production domain. Update canonical and Organization JSON-LD URLs too.
2. Add the Pinterest domain verification value in `index.html`, configure your Pinterest Tag ID, and validate Rich Pins / Open Graph metadata.
3. Connect the newsletter, contact form, social feed and any video integrations.
4. Replace sample images and retailer destinations, then verify affiliate network requirements, tracking IDs, disclosures, current availability and local legal requirements. Product cards intentionally say “Check latest price”; they do not claim live prices.
5. Prepare real vertical 1000 × 1500 Pinterest artwork for each article and confirm share previews on supported platforms.

## SEO and accessibility

Semantic HTML, responsive/mobile-first layouts, visible keyboard focus, labeled forms, reduced-motion support, lazy-loaded editorial images, alt text, page-specific title/description updates, Open Graph/Twitter metadata, canonical URLs, Organization / ItemList / Article JSON-LD, `robots.txt` and `sitemap.xml` are included. Affiliate disclosure appears on the shop page and is linked in the footer.
