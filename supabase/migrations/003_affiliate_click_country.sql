-- Preserve the Vercel ISO country header on affiliate click records.
-- INTL is allowed only for compatibility with existing rows; api/go.js stores the raw ISO code.
alter table public.affiliate_clicks
  drop constraint if exists affiliate_clicks_country_check;

alter table public.affiliate_clicks
  drop constraint if exists affiliate_clicks_country_iso_check;

alter table public.affiliate_clicks
  add constraint affiliate_clicks_country_iso_check
  check (country is null or country = 'INTL' or country ~ '^[A-Z]{2}$');
