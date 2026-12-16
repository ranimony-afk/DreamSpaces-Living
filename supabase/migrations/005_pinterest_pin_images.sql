-- Optional, separately composed 2:3 social-share artwork for guides and gallery items.
alter table public.posts add column if not exists pin_image_url text;
alter table public.gallery_items add column if not exists pin_image_url text;
