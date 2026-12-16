-- DreamSpaces Living: initial Supabase schema.
-- Run as the Supabase SQL Editor owner (postgres). Content write access is granted
-- only to authenticated users present in public.admin_users; service_role remains
-- available for trusted server-side jobs and bypasses RLS by design.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  image text not null,
  image_is_placeholder boolean not null default true,
  category text not null check (category in ('Portico', 'Pergola', 'Garden', 'Interiors')),
  country text not null check (country in ('IN', 'INTL')),
  store text not null,
  price text not null default 'check latest price' check (price = 'check latest price'),
  affiliate_url text not null,
  affiliate_url_is_placeholder boolean not null default true,
  note text not null,
  tags text[] not null default '{}',
  published boolean not null default false,
  tracking_ids jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  image text not null,
  image_is_placeholder boolean not null default true,
  category text not null check (category in ('Portico', 'Pergola', 'Garden', 'Interiors')),
  style text not null,
  space_type text not null,
  caption text not null,
  tips text[] not null default '{}',
  product_ids text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  body_markdown text not null,
  cover text not null,
  cover_is_placeholder boolean not null default true,
  category text not null check (category in ('Portico', 'Pergola', 'Garden', 'Interiors')),
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text check (category is null or category in ('Portico', 'Pergola', 'Garden', 'Interiors')),
  embed_url text not null,
  embed_url_is_placeholder boolean not null default true,
  thumbnail text not null,
  thumbnail_is_placeholder boolean not null default true,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email))),
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  source text not null,
  country text check (country is null or country = 'INTL' or country ~ '^[A-Z]{2}$'),
  referrer text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Query paths: content discovery, localized product listings, and event review.
create index if not exists products_category_idx on public.products (category);
create index if not exists products_country_idx on public.products (country);
create index if not exists products_published_category_country_idx on public.products (published, category, country);
create index if not exists gallery_items_category_idx on public.gallery_items (category);
create index if not exists gallery_items_published_category_idx on public.gallery_items (published, category);
create index if not exists posts_category_idx on public.posts (category);
create index if not exists posts_published_category_idx on public.posts (published, category);
create index if not exists reels_category_idx on public.reels (category);
create index if not exists reels_published_category_idx on public.reels (published, category);
create index if not exists newsletter_subscribers_created_at_idx on public.newsletter_subscribers (created_at desc);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);
create index if not exists affiliate_clicks_product_created_at_idx on public.affiliate_clicks (product_id, created_at desc);
create index if not exists affiliate_clicks_country_idx on public.affiliate_clicks (country);

-- updated_at is maintained for mutable editorial content. Event and signup rows
-- are intentionally append-only and do not have an updated_at column.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
drop trigger if exists gallery_items_set_updated_at on public.gallery_items;
create trigger gallery_items_set_updated_at before update on public.gallery_items
for each row execute function public.set_updated_at();
drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at before update on public.posts
for each row execute function public.set_updated_at();
drop trigger if exists reels_set_updated_at on public.reels;
create trigger reels_set_updated_at before update on public.reels
for each row execute function public.set_updated_at();

-- SECURITY DEFINER keeps admin checks from recursively invoking admin_users RLS.
-- Its only output is whether the caller's own auth.uid() is allowlisted.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- RLS is enabled on every application table; no policy means no access.
alter table public.products enable row level security;
alter table public.gallery_items enable row level security;
alter table public.posts enable row level security;
alter table public.reels enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.admin_users enable row level security;

-- Published content is public. Allowlisted admins can also preview drafts.
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select to anon, authenticated
using (published or (select public.is_admin()));
drop policy if exists products_admin_write on public.products;
create policy products_admin_write on public.products for all to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists gallery_items_public_read on public.gallery_items;
create policy gallery_items_public_read on public.gallery_items for select to anon, authenticated
using (published or (select public.is_admin()));
drop policy if exists gallery_items_admin_write on public.gallery_items;
create policy gallery_items_admin_write on public.gallery_items for all to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists posts_public_read on public.posts;
create policy posts_public_read on public.posts for select to anon, authenticated
using (published or (select public.is_admin()));
drop policy if exists posts_admin_write on public.posts;
create policy posts_admin_write on public.posts for all to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists reels_public_read on public.reels;
create policy reels_public_read on public.reels for select to anon, authenticated
using (published or (select public.is_admin()));
drop policy if exists reels_admin_write on public.reels;
create policy reels_admin_write on public.reels for all to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));

-- Browser submissions may create pending signups and contact requests only.
-- No anon SELECT policies are defined for either table.
drop policy if exists newsletter_subscribers_anon_insert on public.newsletter_subscribers;
create policy newsletter_subscribers_anon_insert on public.newsletter_subscribers
for insert to anon, authenticated
with check (status = 'pending');
drop policy if exists newsletter_subscribers_admin_read on public.newsletter_subscribers;
create policy newsletter_subscribers_admin_read on public.newsletter_subscribers
for select to authenticated using ((select public.is_admin()));

drop policy if exists contact_messages_anon_insert on public.contact_messages;
create policy contact_messages_anon_insert on public.contact_messages
for insert to anon, authenticated with check (true);
drop policy if exists contact_messages_admin_read on public.contact_messages;
create policy contact_messages_admin_read on public.contact_messages
for select to authenticated using ((select public.is_admin()));

-- affiliate_clicks intentionally has no anon/authenticated INSERT policy;
-- trusted server code writes it with the service_role key only.
drop policy if exists affiliate_clicks_admin_read on public.affiliate_clicks;
create policy affiliate_clicks_admin_read on public.affiliate_clicks
for select to authenticated using ((select public.is_admin()));

-- Admins can see their own membership only. Membership changes are performed
-- from the SQL Editor / trusted service role, never from a browser session.
drop policy if exists admin_users_read_self on public.admin_users;
create policy admin_users_read_self on public.admin_users
for select to authenticated using (user_id = (select auth.uid()));

-- Explicit grants complement RLS. In particular anon receives no content writes,
-- no event reads, no admin table access, and no affiliate-click write privilege.
revoke all on public.products, public.gallery_items, public.posts, public.reels,
  public.newsletter_subscribers, public.contact_messages, public.affiliate_clicks,
  public.admin_users from anon, authenticated;

grant select on public.products, public.gallery_items, public.posts, public.reels to anon, authenticated;
grant insert, update, delete on public.products, public.gallery_items, public.posts, public.reels to authenticated;
grant insert (email) on public.newsletter_subscribers to anon, authenticated;
grant select on public.newsletter_subscribers to authenticated;
grant insert (name, email, subject, message) on public.contact_messages to anon, authenticated;
grant select on public.contact_messages, public.affiliate_clicks to authenticated;
grant select on public.admin_users to authenticated;
grant all on public.products, public.gallery_items, public.posts, public.reels,
  public.newsletter_subscribers, public.contact_messages, public.affiliate_clicks,
  public.admin_users to service_role;

-- A public bucket makes object downloads public; mutations stay admin-only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-images',
  'site-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Supabase manages storage.objects and enables RLS on it by default. Do not ALTER
-- or re-grant privileges on this managed table; add bucket-scoped policies only.
drop policy if exists site_images_public_read on storage.objects;
create policy site_images_public_read on storage.objects for select to anon, authenticated
using (bucket_id = 'site-images');
drop policy if exists site_images_admin_insert on storage.objects;
create policy site_images_admin_insert on storage.objects for insert to authenticated
with check (bucket_id = 'site-images' and (select public.is_admin()));
drop policy if exists site_images_admin_update on storage.objects;
create policy site_images_admin_update on storage.objects for update to authenticated
using (bucket_id = 'site-images' and (select public.is_admin()))
with check (bucket_id = 'site-images' and (select public.is_admin()));
drop policy if exists site_images_admin_delete on storage.objects;
create policy site_images_admin_delete on storage.objects for delete to authenticated
using (bucket_id = 'site-images' and (select public.is_admin()));
