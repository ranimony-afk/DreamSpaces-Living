import seed from './seed.json';

export const photos = Object.fromEntries(
  Object.entries(seed.photos).map(([key, value]) => [key, value.url]),
);

export const categories = seed.categories;

export const galleryItems = seed.gallery_items.map((item) => ({
  ...item,
  space: item.space_type,
  tip: item.tips.join(' '),
}));

export const products = seed.products.map((product) => ({
  ...product,
  affiliateUrl: product.affiliate_url,
  trackingId: product.tracking_ids,
}));

export const articles = seed.posts.map((post, index) => ({
  ...post,
  image: post.cover,
  bodyMarkdown: post.body_markdown,
  time: post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Draft guide',
  index: index + 1,
}));

export const reels = seed.reels.map((reel) => ({
  ...reel,
  image: reel.thumbnail,
  video: '',
  alt: `Placeholder reel thumbnail: ${reel.title}`,
}));
