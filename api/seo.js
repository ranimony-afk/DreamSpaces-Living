import { createAdminClient } from '../server/supabaseAdmin.js';
import { getSiteUrl } from '../server/formUtils.js';

function escapeHtml(value = '') {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );
}

function pinImage(image, dedicatedPin) {
  if (dedicatedPin) return dedicatedPin;
  try {
    const url = new URL(image);
    url.hash = '';
    if (url.hostname === 'images.unsplash.com') {
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('crop', 'entropy');
      url.searchParams.set('w', '1000');
      url.searchParams.set('h', '1500');
    } else if (url.pathname.includes('/storage/v1/object/public/site-images/')) {
      url.pathname = url.pathname.replace(
        '/storage/v1/object/public/',
        '/storage/v1/render/image/public/',
      );
      url.searchParams.set('width', '1000');
      url.searchParams.set('height', '1500');
      url.searchParams.set('resize', 'cover');
    }
    return url.toString();
  } catch {
    return image;
  }
}

function sendNotFound(res) {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.end('<!doctype html><title>Page not found</title><h1>Page not found</h1>');
}

function jsonLdTag(value) {
  if (!value) return '';
  const serialized = JSON.stringify(value).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${serialized}</script>`;
}

function renderPage({
  res,
  siteUrl,
  path,
  title,
  description,
  image,
  imageAlt,
  type = 'website',
  published,
  jsonLd,
}) {
  const canonical = new URL(path, siteUrl).toString();
  const verify = process.env.VITE_PINTEREST_VERIFY || '';
  const tagId = process.env.VITE_PINTEREST_TAG_ID || '';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
  return res.end(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="DreamSpaces Living"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(canonical)}"><meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:alt" content="${escapeHtml(imageAlt)}"><meta property="og:image:width" content="1000"><meta property="og:image:height" content="1500">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${escapeHtml(image)}"><meta name="pinterest-rich-pin" content="true">
${verify ? `<meta name="p:domain_verify" content="${escapeHtml(verify)}">` : ''}${tagId ? `<meta name="pinterest-tag-id" content="${escapeHtml(tagId)}">` : ''}
${type === 'article' && published ? `<meta property="article:published_time" content="${escapeHtml(new Date(published).toISOString())}"><meta property="article:author" content="DreamSpaces Living">` : ''}
${jsonLd.map(jsonLdTag).join('\n')}
</head><body><main><h1>${escapeHtml(title.replace(/ \| DreamSpaces Living$/, ''))}</h1><p>${escapeHtml(description)}</p><img src="${escapeHtml(image)}" alt="${escapeHtml(imageAlt)}"><a href="${escapeHtml(canonical)}">Open this DreamSpaces Living page</a></main></body></html>`);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    return res.end('Method not allowed');
  }
  const requestedType = Array.isArray(req.query?.type) ? req.query.type[0] : req.query?.type;
  const type = ['posts', 'gallery', 'shop', 'page'].includes(requestedType) ? requestedType : null;
  const slug = Array.isArray(req.query?.slug) ? req.query.slug[0] : req.query?.slug;
  const requestedPath = Array.isArray(req.query?.path) ? req.query.path[0] : req.query?.path;
  if (
    !type ||
    (['posts', 'gallery'].includes(type) && (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) ||
    (type === 'page' &&
      ![
        '/',
        '/gallery',
        '/guides',
        '/reels',
        '/portico',
        '/pergola',
        '/garden',
        '/interiors',
        '/about',
        '/contact',
        '/disclosure',
        '/privacy',
        '/terms',
      ].includes(requestedPath))
  ) {
    return sendNotFound(res);
  }

  try {
    const siteUrl = getSiteUrl();
    if (type === 'page') {
      const pages = {
        '/': [
          'Thoughtful home and garden inspiration',
          'DreamSpaces Living shares considered ideas for porticos, pergolas, gardens and interiors. Design your dream. Live beautifully.',
        ],
        '/gallery': [
          'Home and garden inspiration',
          'Explore a visual notebook of thoughtful porticos, pergolas, gardens and interiors.',
        ],
        '/guides': [
          'Home, garden and design guides',
          'Practical guides and considered inspiration for a home that feels like yours.',
        ],
        '/reels': [
          'DreamSpaces Living on Instagram',
          'See little tours, thoughtful details and spaces in good light.',
        ],
        '/portico': [
          'Portico ideas',
          'Thoughtful portico and entrance inspiration, practical ideas and spaces to make your own.',
        ],
        '/pergola': ['Pergola ideas', 'Thoughtful pergola and outdoor living inspiration.'],
        '/garden': [
          'Garden ideas',
          'Planting ideas, garden details and ways to grow at your own pace.',
        ],
        '/interiors': [
          'Interior styling ideas',
          'Thoughtful details, natural materials and easy ways to make a space feel yours.',
        ],
        '/about': [
          'Our story',
          'Thoughtful inspiration for the spaces that make a life. Meet DreamSpaces Living.',
        ],
        '/contact': [
          'Contact DreamSpaces Living',
          'Have a question or a space to share? Get in touch with DreamSpaces Living.',
        ],
        '/disclosure': [
          'Affiliate disclosure',
          'Learn how affiliate links support DreamSpaces Living at no extra cost to you.',
        ],
        '/privacy': [
          'Privacy policy',
          'How DreamSpaces Living handles newsletter, contact and affiliate attribution information.',
        ],
        '/terms': [
          'Terms of use',
          'Terms for using DreamSpaces Living editorial content and product information.',
        ],
      };
      const [label, description] = pages[requestedPath];
      const organization = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'DreamSpaces Living',
        url: `${siteUrl}/`,
        sameAs: [
          'https://instagram.com/dreamspacesliving',
          'https://facebook.com/dreamspacesliving',
          'https://pinterest.com/dreamspacesliving',
        ],
      };
      return renderPage({
        res,
        siteUrl,
        path: requestedPath,
        title: `${label} | DreamSpaces Living`,
        description,
        image: pinImage(
          'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
        ),
        imageAlt: 'Thoughtful home, garden and living inspiration',
        jsonLd: [organization],
      });
    }
    const client = createAdminClient();
    if (type === 'shop') {
      const rawCountry = Array.isArray(req.query?.country)
        ? req.query.country[0]
        : req.query?.country;
      const country = rawCountry === 'IN' ? 'IN' : 'INTL';
      const { data, error } = await client
        .from('products')
        .select('title, slug, image, image_alt, affiliate_url')
        .eq('published', true)
        .eq('country', country)
        .order('title', { ascending: true })
        .limit(50);
      if (error) throw error;
      const products = data || [];
      const image = products[0]?.image ? pinImage(products[0].image) : `${siteUrl}/favicon.svg`;
      const itemList = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `DreamSpaces Living Shop Picks — ${country}`,
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: product.title,
          url: new URL(`/go/${encodeURIComponent(product.slug)}`, siteUrl).toString(),
          image: pinImage(product.image),
        })),
      };
      return renderPage({
        res,
        siteUrl,
        path: '/shop',
        title: 'Thoughtful home and garden shop picks | DreamSpaces Living',
        description:
          'Considered products for everyday living. Check the retailer for current price and availability.',
        image,
        imageAlt: 'Thoughtfully gathered home and garden products',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'DreamSpaces Living',
            url: `${siteUrl}/`,
            sameAs: [
              'https://instagram.com/dreamspacesliving',
              'https://facebook.com/dreamspacesliving',
              'https://pinterest.com/dreamspacesliving',
            ],
          },
          itemList,
        ],
      });
    }

    const table = type === 'posts' ? 'posts' : 'gallery_items';
    const select =
      type === 'posts'
        ? 'title, slug, excerpt, cover, cover_alt, category, published_at, updated_at, created_at, pin_image_url'
        : 'title, slug, caption, image, image_alt, category, style, updated_at, created_at, pin_image_url';
    const { data, error } = await client
      .from(table)
      .select(select)
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (error) throw error;
    if (!data) return sendNotFound(res);

    const isArticle = type === 'posts';
    const path = `/${isArticle ? 'guides' : 'gallery'}/${encodeURIComponent(data.slug)}`;
    const sourceImage = isArticle ? data.cover : data.image;
    const imageAlt = isArticle ? data.cover_alt : data.image_alt;
    const description = isArticle ? data.excerpt : data.caption;
    const image = pinImage(sourceImage, data.pin_image_url);
    const title = `${data.title} | DreamSpaces Living`;
    const published = isArticle ? data.published_at || data.created_at : null;
    const articleSchema = isArticle
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: data.title,
          description,
          image: [image],
          ...(published ? { datePublished: published } : {}),
          dateModified: data.updated_at || published || data.created_at,
          author: { '@type': 'Organization', name: 'DreamSpaces Living', url: `${siteUrl}/about` },
          publisher: { '@type': 'Organization', name: 'DreamSpaces Living' },
          mainEntityOfPage: new URL(path, siteUrl).toString(),
        }
      : null;
    const organizationSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'DreamSpaces Living',
      url: `${siteUrl}/`,
      sameAs: [
        'https://instagram.com/dreamspacesliving',
        'https://facebook.com/dreamspacesliving',
        'https://pinterest.com/dreamspacesliving',
      ],
    };
    return renderPage({
      res,
      siteUrl,
      path,
      title,
      description,
      image,
      imageAlt: imageAlt || data.title,
      type: isArticle ? 'article' : 'website',
      published,
      jsonLd: [organizationSchema, articleSchema].filter(Boolean),
    });
  } catch (error) {
    console.error('Share preview metadata unavailable:', error?.name || 'Supabase error');
    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(
      '<!doctype html><title>Temporarily unavailable</title><h1>Temporarily unavailable</h1>',
    );
  }
}
