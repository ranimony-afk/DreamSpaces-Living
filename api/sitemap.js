import { createAdminClient } from '../server/supabaseAdmin.js';
import { getSiteUrl } from '../server/formUtils.js';

const STATIC_PATHS = [
  '/',
  '/gallery',
  '/reels',
  '/shop',
  '/guides',
  '/portico',
  '/pergola',
  '/garden',
  '/interiors',
  '/about',
  '/contact',
  '/disclosure',
  '/privacy',
  '/terms',
];

function xmlEscape(value) {
  return String(value).replace(
    /[<>&"']/g,
    (char) =>
      ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&apos;',
      })[char],
  );
}

async function publishedRows(client, table) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from(table)
      .select('slug, updated_at')
      .eq('published', true)
      .not('slug', 'is', null)
      .order('slug', { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) return rows;
  }
}

function createXml(origin, entries) {
  const urls = entries.map(({ path, updatedAt }) => {
    const lastmod = updatedAt
      ? `<lastmod>${xmlEscape(new Date(updatedAt).toISOString())}</lastmod>`
      : '';
    return `<url><loc>${xmlEscape(new URL(path, origin).toString())}</loc>${lastmod}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    return res.end('Method not allowed');
  }

  let origin;
  try {
    origin = getSiteUrl();
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('VITE_SITE_URL must be a valid absolute URL.');
  }

  const entries = STATIC_PATHS.map((path) => ({ path }));
  try {
    const client = createAdminClient();
    const [guides, gallery] = await Promise.all([
      publishedRows(client, 'posts'),
      publishedRows(client, 'gallery_items'),
    ]);
    entries.push(
      ...guides.map((row) => ({
        path: `/guides/${encodeURIComponent(row.slug)}`,
        updatedAt: row.updated_at,
      })),
      ...gallery.map((row) => ({
        path: `/gallery/${encodeURIComponent(row.slug)}`,
        updatedAt: row.updated_at,
      })),
    );
  } catch (error) {
    console.error('Dynamic sitemap content unavailable:', error?.name || 'Supabase error');
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
  return res.end(createXml(origin, entries));
}
