export type Country = 'IN' | 'INTL';

export type ContentCategory = 'Portico' | 'Pergola' | 'Garden' | 'Interiors';

/** A catalog item. Placeholder destinations deliberately use the reserved .invalid domain. */
export interface Product {
  title: string;
  slug: string;
  image: string;
  image_alt?: string;
  image_is_placeholder: true;
  category: ContentCategory;
  country: Country;
  store: string;
  /** No numeric prices are seeded; show this exact placeholder instead. */
  price: 'check latest price';
  affiliate_url: string;
  affiliate_url_is_placeholder: true;
  note: string;
  tags: string[];
  published: boolean;
  tracking_ids: Record<'site' | 'facebook' | 'instagram' | 'pinterest', string>;
}

export interface GalleryItem {
  title: string;
  slug?: string;
  image: string;
  image_alt?: string;
  pin_image_url?: string;
  image_is_placeholder: true;
  category: ContentCategory;
  style: 'Colonial' | 'Modern' | 'Mediterranean' | 'Tropical' | 'Indian traditional';
  space_type: string;
  caption: string;
  tips: string[];
  product_ids: Product['slug'][];
}

export interface Post {
  title: string;
  slug: string;
  excerpt: string;
  body_markdown: string;
  cover: string;
  cover_alt?: string;
  pin_image_url?: string;
  cover_is_placeholder: true;
  category: ContentCategory;
  /** Null means the seed guide is still a draft. */
  published_at: string | null;
}

export interface Reel {
  title: string;
  embed_url: string;
  embed_url_is_placeholder: true;
  thumbnail: string;
  thumbnail_is_placeholder: true;
}

export interface CategorySeed {
  name: ContentCategory;
  label: string;
  image: string;
  image_is_placeholder: true;
  path: string;
}

export interface PhotoSeed {
  url: string;
  is_placeholder: true;
}

export interface ContentSeed {
  model_version: 1;
  placeholder_notice: string;
  photos: Record<string, PhotoSeed>;
  categories: CategorySeed[];
  products: Product[];
  gallery_items: GalleryItem[];
  posts: Post[];
  reels: Reel[];
}
