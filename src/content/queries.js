import { articles, galleryItems, products, reels } from './index.js';
import { hasSupabaseConfig, supabase } from '../lib/supabase.js';

const TABLES = {
  products: 'products',
  gallery: 'gallery_items',
  posts: 'posts',
  reels: 'reels',
};
const FALLBACKS = { products, gallery: galleryItems, posts: articles, reels };

function normalizeRow(type, row, index = 0) {
  if (type === 'products') {
    return {
      ...row,
      affiliateUrl: row.affiliate_url,
      trackingId: row.tracking_ids,
    };
  }
  if (type === 'gallery') {
    return {
      ...row,
      space: row.space_type,
      tip: Array.isArray(row.tips) ? row.tips.join(' ') : '',
    };
  }
  if (type === 'posts') {
    return {
      ...row,
      image: row.cover,
      bodyMarkdown: row.body_markdown,
      time: row.published_at ? new Date(row.published_at).toLocaleDateString() : 'Draft guide',
      index: index + 1,
    };
  }
  return {
    ...row,
    image: row.thumbnail,
    video: row.video_url || '',
    alt: row.thumbnail_alt || `Reel thumbnail: ${row.title}`,
  };
}

function slugify(value = '') {
  return value
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function applyFilters(type, rows, filters) {
  return rows.filter((row) => {
    if (filters.category && row.category !== filters.category) return false;
    if (filters.style && row.style !== filters.style) return false;
    if (filters.space && (row.space || row.space_type) !== filters.space) return false;
    if (filters.country && row.country !== filters.country) return false;
    if (type === 'products' && row.published === false) return false;
    return true;
  });
}

function fallbackPage(type, options, reason) {
  const { page, pageSize, ...filters } = options;
  const filtered = applyFilters(type, FALLBACKS[type], filters);
  const from = page * pageSize;
  return {
    data: filtered.slice(from, from + pageSize),
    totalCount: filtered.length,
    page,
    pageSize,
    fallback: true,
    fallbackReason: reason,
  };
}

export async function fetchContentPage(type, filters = {}) {
  if (!FALLBACKS[type]) throw new Error(`Unknown content type: ${type}`);

  const page = Math.max(0, Math.floor(Number(filters.page) || 0));
  const pageSize = Math.min(50, Math.max(1, Math.floor(Number(filters.pageSize) || 12)));
  const options = { ...filters, page, pageSize };

  if (!hasSupabaseConfig || !supabase) {
    return fallbackPage(
      type,
      options,
      'Supabase is not configured; showing bundled sample content.',
    );
  }

  const from = page * pageSize;
  try {
    let query = supabase.from(TABLES[type]).select('*', { count: 'exact' }).eq('published', true);

    if (filters.category) query = query.eq('category', filters.category);
    if (filters.style && type === 'gallery') query = query.eq('style', filters.style);
    if (filters.space && type === 'gallery') query = query.eq('space_type', filters.space);
    if (filters.country && type === 'products') query = query.eq('country', filters.country);

    const orderColumn = type === 'posts' ? 'published_at' : 'title';
    query = query.order(orderColumn, { ascending: type !== 'posts', nullsFirst: false });
    const { data, error, count } = await query.range(from, from + pageSize - 1);
    if (error) throw error;

    return {
      data: (data || []).map((row, index) => normalizeRow(type, row, from + index)),
      totalCount: count ?? 0,
      page,
      pageSize,
      fallback: false,
      fallbackReason: null,
    };
  } catch {
    return fallbackPage(type, options, 'Supabase is unavailable; showing bundled sample content.');
  }
}

export async function fetchContentItem(type, slug) {
  if (!FALLBACKS[type]) throw new Error(`Unknown content type: ${type}`);
  if (!slug) return null;
  const fallback = FALLBACKS[type].find((row) => (row.slug || slugify(row.title)) === slug);

  if (!hasSupabaseConfig || !supabase) return fallback ? normalizeRow(type, fallback) : null;

  try {
    const { data, error } = await supabase
      .from(TABLES[type])
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (error) throw error;
    return data ? normalizeRow(type, data) : fallback ? normalizeRow(type, fallback) : null;
  } catch {
    return fallback ? normalizeRow(type, fallback) : null;
  }
}
