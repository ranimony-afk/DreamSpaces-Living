-- Persistent, atomic fixed-window rate limits for public form endpoints.
-- The table and RPC are service-role-only; browsers never query this table.
create table if not exists public.form_rate_limits (
  scope text not null check (scope in ('subscribe', 'contact')),
  subject_hash text not null check (subject_hash ~ '^[a-f0-9]{64}$'),
  window_start timestamptz not null,
  request_count integer not null default 1 check (request_count > 0),
  primary key (scope, subject_hash, window_start)
);
create index if not exists form_rate_limits_window_start_idx
  on public.form_rate_limits (window_start);

alter table public.form_rate_limits enable row level security;
revoke all on public.form_rate_limits from public, anon, authenticated;
grant all on public.form_rate_limits to service_role;

create or replace function public.consume_form_rate_limit(
  p_scope text,
  p_subject_hash text,
  p_max_hits integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window_start timestamptz;
  v_request_count integer;
begin
  if p_scope is null
    or p_scope not in ('subscribe', 'contact')
    or p_subject_hash is null
    or p_subject_hash !~ '^[a-f0-9]{64}$'
    or p_max_hits is null
    or p_max_hits < 1
    or p_window_seconds is null
    or p_window_seconds < 1
    or p_window_seconds > 3600 then
    raise exception 'Invalid rate-limit arguments';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds) * p_window_seconds
  );

  insert into public.form_rate_limits (scope, subject_hash, window_start, request_count)
  values (p_scope, p_subject_hash, v_window_start, 1)
  on conflict (scope, subject_hash, window_start)
  do update set request_count = public.form_rate_limits.request_count + 1
  returning request_count into v_request_count;

  delete from public.form_rate_limits
  where window_start < clock_timestamp() - interval '1 day';

  return v_request_count <= p_max_hits;
end;
$$;

revoke all on function public.consume_form_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_form_rate_limit(text, text, integer, integer)
  to service_role;
