import { createAdminClient } from '../server/supabaseAdmin.js';
import { getVercelIpCountry, methodNotAllowed, sendJson } from '../server/formUtils.js';

const SOURCES = new Set(['facebook', 'instagram', 'pinterest', 'site']);

function hasAnalyticsConsent(req) {
  const cookies = firstValue(req.headers.cookie) || '';
  return cookies.split(';').some((part) => part.trim() === 'dsl-cookie-choice=analytics');
}

function firstValue(value) {
  return (Array.isArray(value) ? value[0] : value)?.toString();
}

function getSlug(req) {
  const querySlug = firstValue(req.query?.slug);
  if (querySlug) return querySlug;
  const routeMatch = req.url?.match(/^\/go\/([^/?#]+)/);
  return routeMatch ? routeMatch[1] : '';
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const slug = getSlug(req);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return sendJson(res, 404, { error: 'That product link is not available.' });
  }

  try {
    const supabase = createAdminClient();
    const { data: product, error: lookupError } = await supabase
      .from('products')
      .select('id, title, affiliate_url')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!product) return sendJson(res, 404, { error: 'That product link is not available.' });

    let destination;
    try {
      destination = new URL(product.affiliate_url);
    } catch {
      return sendJson(res, 502, { error: 'This product link is temporarily unavailable.' });
    }
    if (!['http:', 'https:'].includes(destination.protocol)) {
      return sendJson(res, 502, { error: 'This product link is temporarily unavailable.' });
    }

    if (hasAnalyticsConsent(req)) {
      const requestedSource = firstValue(req.query?.src)?.toLowerCase();
      const source = SOURCES.has(requestedSource) ? requestedSource : 'site';
      const referrerHeader = firstValue(req.headers.referer || req.headers.referrer);
      const referrer = referrerHeader ? referrerHeader.slice(0, 2048) : null;
      const country = getVercelIpCountry(req);
      const { error: clickError } = await supabase.from('affiliate_clicks').insert({
        product_id: product.id,
        product_title: product.title,
        source,
        country,
        referrer,
      });
      if (clickError) {
        // A tracking-table issue should not strand a shopper on the redirect endpoint.
        console.error('Affiliate click logging failed:', clickError.code || 'Supabase error');
      }
    }

    res.statusCode = 302;
    res.setHeader('Location', destination.toString());
    res.setHeader('Cache-Control', 'no-store');
    return res.end();
  } catch (error) {
    console.error('Affiliate redirect failed:', error?.name || 'Unexpected error');
    return sendJson(res, 503, { error: 'Product links are temporarily unavailable.' });
  }
}
