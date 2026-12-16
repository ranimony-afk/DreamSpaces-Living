-- Image alternatives are editorially required. Existing seed content starts with
-- its title as a useful accessible fallback until an editor supplies better copy.
alter table public.products add column if not exists image_alt text;
alter table public.gallery_items add column if not exists image_alt text;
alter table public.posts add column if not exists cover_alt text;
alter table public.reels add column if not exists thumbnail_alt text;

update public.products set image_alt = title where image_alt is null or btrim(image_alt) = '';
update public.gallery_items set image_alt = title where image_alt is null or btrim(image_alt) = '';
update public.posts set cover_alt = title where cover_alt is null or btrim(cover_alt) = '';
update public.reels set thumbnail_alt = title where thumbnail_alt is null or btrim(thumbnail_alt) = '';

alter table public.products alter column image_alt set default 'Product image';
alter table public.gallery_items alter column image_alt set default 'Gallery image';
alter table public.posts alter column cover_alt set default 'Guide cover image';
alter table public.reels alter column thumbnail_alt set default 'Reel thumbnail';
alter table public.products alter column image_alt set not null;
alter table public.gallery_items alter column image_alt set not null;
alter table public.posts alter column cover_alt set not null;
alter table public.reels alter column thumbnail_alt set not null;

alter table public.products drop constraint if exists products_image_alt_nonempty;
alter table public.products add constraint products_image_alt_nonempty check (length(btrim(image_alt)) between 1 and 250);
alter table public.gallery_items drop constraint if exists gallery_items_image_alt_nonempty;
alter table public.gallery_items add constraint gallery_items_image_alt_nonempty check (length(btrim(image_alt)) between 1 and 250);
alter table public.posts drop constraint if exists posts_cover_alt_nonempty;
alter table public.posts add constraint posts_cover_alt_nonempty check (length(btrim(cover_alt)) between 1 and 250);
alter table public.reels drop constraint if exists reels_thumbnail_alt_nonempty;
alter table public.reels add constraint reels_thumbnail_alt_nonempty check (length(btrim(thumbnail_alt)) between 1 and 250);

-- Keep historical click attribution while still allowing an editor to delete a product.
alter table public.affiliate_clicks add column if not exists product_title text;
update public.affiliate_clicks ac
set product_title = p.title
from public.products p
where ac.product_id = p.id and (ac.product_title is null or btrim(ac.product_title) = '');
update public.affiliate_clicks set product_title = 'Deleted product'
where product_title is null or btrim(product_title) = '';
alter table public.affiliate_clicks alter column product_title set default 'Deleted product';
alter table public.affiliate_clicks alter column product_title set not null;
alter table public.affiliate_clicks alter column product_id drop not null;
alter table public.affiliate_clicks drop constraint if exists affiliate_clicks_product_id_fkey;
alter table public.affiliate_clicks add constraint affiliate_clicks_product_id_fkey
  foreign key (product_id) references public.products(id) on delete set null;

-- Normalize legacy source labels before constraining new click events.
update public.affiliate_clicks
set source = 'site'
where source not in ('facebook', 'instagram', 'pinterest', 'site');
alter table public.affiliate_clicks drop constraint if exists affiliate_clicks_source_check;
alter table public.affiliate_clicks add constraint affiliate_clicks_source_check
  check (source in ('facebook', 'instagram', 'pinterest', 'site'));

-- Aggregate analytics on the server so the browser reads only the three
-- summarized dimensions, never the raw click/referrer event rows.
create or replace function public.admin_affiliate_analytics()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'products', coalesce((
      select jsonb_agg(jsonb_build_object('label', q.label, 'clicks', q.clicks) order by q.clicks desc, q.label)
      from (
        select coalesce(p.title, ac.product_title, 'Deleted product') as label, count(*)::bigint as clicks
        from public.affiliate_clicks ac
        left join public.products p on p.id = ac.product_id
        where ac.created_at >= now() - interval '30 days'
        group by coalesce(p.title, ac.product_title, 'Deleted product')
      ) q
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(jsonb_build_object('label', s.label, 'clicks', coalesce(c.clicks, 0)) order by s.label)
      from (values ('facebook'), ('instagram'), ('pinterest'), ('site')) as s(label)
      left join (
        select source as label, count(*)::bigint as clicks
        from public.affiliate_clicks
        where created_at >= now() - interval '30 days'
        group by source
      ) c using (label)
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(jsonb_build_object('label', q.label, 'clicks', q.clicks) order by q.clicks desc, q.label)
      from (
        select coalesce(country, 'Unknown') as label, count(*)::bigint as clicks
        from public.affiliate_clicks
        where created_at >= now() - interval '30 days'
        group by coalesce(country, 'Unknown')
      ) q
    ), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.admin_affiliate_analytics() from public, anon;
grant execute on function public.admin_affiliate_analytics() to authenticated;
