# Vercel deployment guide

## Project build settings

The repository is configured for Vercel's Vite deployment:

| Setting          | Value                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------- |
| Framework preset | Vite                                                                                   |
| Root directory   | `./` (repository root)                                                                 |
| Install command  | `npm ci`                                                                               |
| Build command    | `npm run build`                                                                        |
| Output directory | `dist`                                                                                 |
| Node.js          | `22.x` (Vite 8 requires Node `22.12.0+`; `.nvmrc` pins local development to `22.12.0`) |

These values are in `vercel.json` and `package.json`. Vercel builds run `npm ci && npm run build`; API handlers in `api/` are deployed as Node serverless functions. The explicit page rewrites preserve bot-facing SEO routes and route normal page paths to `index.html`. There is deliberately no catch-all that would swallow `/api/*` or `/go/*`; `/go/:slug`, `/sitemap.xml`, and `/robots.txt` retain their dedicated API rewrites.

## Environment variables and deployment scopes

In Vercel, open **Project → Settings → Environment Variables → Add New**. Set each value for the listed environment; changing a value requires a new deployment. `VITE_` means a value may be embedded in client bundles: only public values belong there. Never put the service-role key in a `VITE_` variable.

| Variable                    | Production                                              | Preview                                                                                                               | Visibility / purpose                                                                                                                                 |
| --------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`         | Required: production project URL                        | Required: preferably a separate staging project; can be the production project if intentionally shared                | Public Supabase URL used by browser and server client.                                                                                               |
| `VITE_SUPABASE_ANON_KEY`    | Required: production anon/publishable key               | Required: matching Preview project's anon/publishable key                                                             | Public client key; Supabase RLS is the access boundary.                                                                                              |
| `VITE_SITE_URL`             | Required: `https://` plus the primary custom domain     | Optional: leave unset to derive the active deployment host from Vercel's `VERCEL_URL`; or set a stable Preview origin | Public canonical/site origin used by server-generated metadata, sitemap, robots, and email links.                                                    |
| `VITE_PINTEREST_VERIFY`     | Optional; set the real domain verification value        | Usually unset; Preview domains generally are not verified                                                             | Public Pinterest verification meta value.                                                                                                            |
| `SUPABASE_SERVICE_ROLE_KEY` | Required; production project's service-role/secret key  | Required for API features; preferably a separate staging project's key                                                | **Server only.** Never expose, commit, or prefix with `VITE_`. Bypasses RLS.                                                                         |
| `RESEND_API_KEY`            | Required for contact/newsletter delivery                | Use a separate/test key, or omit if Preview email delivery should remain disabled                                     | **Server only.** Resend API credential.                                                                                                              |
| `CONTACT_TO_EMAIL`          | Required; monitored production inbox                    | Required when testing contact; use a test inbox                                                                       | **Server only.** Destination for contact-form messages.                                                                                              |
| `RESEND_FROM_EMAIL`         | Required; sender must be verified with Resend           | Required to test email; use a verified test sender                                                                    | **Server only.** Sender identity, e.g. `DreamSpaces Living <newsletter@example.com>`. This is additionally required by the existing email functions. |
| `VITE_PINTEREST_TAG_ID`     | Optional; real Tag ID if enabling the consent-gated Tag | Usually unset                                                                                                         | Public build-time setting; Pinterest Tag must still wait for consent.                                                                                |
| `INSTAGRAM_ACCESS_TOKEN`    | Optional                                                | Optional; use a non-production token if available                                                                     | **Server only.** Instagram Graph API feed; without it, the site uses its own gallery images.                                                         |

`VITE_SUPABASE_URL` is also used as the server's Supabase URL fallback, so a separate `SUPABASE_URL` variable is not needed. Older deployments may keep `SUPABASE_URL` as an override. Similarly, `SITE_URL` remains a legacy alias for `VITE_SITE_URL`; new deployments should use `VITE_SITE_URL`. `NODE_ENV` and `VERCEL_URL` are Vercel/runtime-provided; do not create them manually. `VERCEL_URL` supplies the Preview origin if `VITE_SITE_URL` is not set.

For database isolation, use a staging Supabase project and staging secrets for Preview. If Preview uses the production Supabase project, ensure the intended RLS policies and admin allowlist still apply. Keep the service-role key limited to server-side Vercel functions.

## Click-by-click: import and deploy

1. Sign in to [Vercel](https://vercel.com/) and open the intended team.
2. Click **Add New… → Project**.
3. Under **Import Git Repository**, connect/authorize GitHub if prompted, locate `ranimony-afk/DreamSpaces-Living`, and click **Import**.
4. On **Configure Project**, set **Framework Preset: Vite**, **Root Directory: `./`**, **Build Command: `npm run build`**, **Output Directory: `dist`**, and **Install Command: `npm ci`**. Confirm the Node version is **22.x** (the repository package engine requests this).
5. Expand **Environment Variables**. Add the Production and Preview values from the table above, selecting the corresponding environment checkboxes for each variable. Use separate Preview credentials where possible. Do not create `SUPABASE_SERVICE_ROLE_KEY` as a `VITE_` variable.
6. Click **Deploy** and wait for the Build and Deployment checks to finish. Open the resulting `*.vercel.app` URL and verify the home page, direct refreshes on `/guides` and `/admin`, and `https://<deployment-host>/api/health`. A healthy function returns `{"status":"ok","supabase":"connected"}`. It returns HTTP 503 if the server credential is missing or the Supabase `products` table cannot be queried.
7. After setting or changing environment variables, go to **Deployments**, open the newest deployment's **⋯** menu, and choose **Redeploy** (or push a new commit); environment changes do not alter deployments already built.

## Click-by-click: custom domain

1. In the Vercel project, open **Settings → Domains**.
2. Enter the custom domain (for example `example.com`) and click **Add**. Add the `www` hostname too if you want both forms.
3. Follow the exact DNS instructions Vercel displays at your DNS provider. Do not guess A/CNAME values; Vercel may show different records depending on the domain and registrar.
4. Wait for Vercel to verify DNS and issue TLS. Select the preferred hostname as primary and configure the other hostname to redirect to it if offered.
5. Set Production `VITE_SITE_URL` to the primary `https://` origin (no path, e.g. `https://www.example.com`) and redeploy. Vercel will keep the generated project domain available as well.

## Click-by-click: Supabase Auth URLs

1. Open the Supabase project used by the deployment and go to **Authentication → URL Configuration** (in some dashboard versions, **Auth → URL Configuration**).
2. Set **Site URL** to the primary production origin, e.g. `https://www.example.com` (no trailing path).
3. Under **Redirect URLs**, add the exact admin callback URL for each production hostname, such as `https://www.example.com/admin` and `https://example.com/admin` if both are active.
4. Add the Vercel project production URL's `/admin` callback if you will use it, plus the Vercel Preview URL patterns or exact branch deployment URLs you intend to test, for example `https://<project>-<team>.vercel.app/admin` and `https://<branch-deployment-host>/admin`. Supabase supports wildcard redirect patterns; if using them, restrict the pattern to your Vercel project/team and `/admin` path rather than allowing arbitrary domains.
5. Save. The admin magic-link flow sends the visitor back to the current host's `/admin`; that exact origin/path must be allowed. Do not add broad `*` origins.

## Preview deployments by branch

1. In Vercel, open the project and go to **Settings → Git**. Confirm the correct GitHub repository is connected and set the intended production branch (typically `main`) as **Production Branch**.
2. Leave Preview deployments enabled for all non-production branches, or select the branches you want if a **Preview Branches** selector is shown in your account's Git settings. Check that no **Ignored Build Step** rule is skipping those branches.
3. Push a commit to the active feature branch or open/update its GitHub pull request. Vercel should create a separate Preview deployment; confirm it appears in **Deployments** with the Preview environment label and branch name.
4. Make sure Preview environment variables are selected for **Preview**, and add each Preview callback host/path to Supabase Auth's redirect allowlist before testing magic-link admin access.

## Headers, rewrites, and health check

`vercel.json` applies a restrictive Content Security Policy and security headers globally. The CSP permits the same origin plus Supabase, Google Fonts, Unsplash, Instagram/CDN assets, and Pinterest Tag resources; it disallows objects, limits form targets to the same origin, and blocks this site from being framed (`frame-ancestors 'none'` and `X-Frame-Options: DENY`). `frame-src` allows Instagram/Pinterest embeds. Hashed `/assets/*` build files receive a one-year immutable cache policy; `index.html` must revalidate. If a future integration needs another host, add only its exact required source to the relevant CSP directive and retest the deployed site.

The health endpoint is `GET /api/health` (also accepts `HEAD`). It makes a small server-side query against Supabase's `products` table, never returns credentials or raw database errors, and responds without caching. It is a basic availability probe, not a full application/readiness test.
