create table public.band_past_lives (
  id uuid primary key default extensions.gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  live_name text,
  live_venue text,
  live_dates date[] not null check (cardinality(live_dates) > 0),
  archive_key text not null,
  archived_at timestamptz not null default now(),
  unique (band_id, archive_key)
);
create index band_past_lives_band_archived_idx
on public.band_past_lives(band_id, archived_at desc);

create table public.band_past_songs (
  id uuid primary key default extensions.gen_random_uuid(),
  past_live_id uuid not null references public.band_past_lives(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  spotify_url text check (spotify_url is null or spotify_url ~ '^https://open\.spotify\.com/track/[A-Za-z0-9]{22}$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index band_past_songs_live_order_idx
on public.band_past_songs(past_live_id, sort_order, created_at);

alter table public.band_past_lives enable row level security;
alter table public.band_past_songs enable row level security;

revoke all on table public.band_past_lives, public.band_past_songs from anon, authenticated;
grant select on table public.band_past_lives, public.band_past_songs to authenticated;

create policy band_past_lives_select_members
on public.band_past_lives for select to authenticated
using ((select private.is_band_member(band_id)));

create policy band_past_songs_select_members
on public.band_past_songs for select to authenticated
using (
  exists (
    select 1
    from public.band_past_lives
    where band_past_lives.id = band_past_songs.past_live_id
      and (select private.is_band_member(band_past_lives.band_id))
  )
);

create or replace function public.archive_completed_band_setlist(p_band_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  japan_today date := (now() at time zone 'Asia/Tokyo')::date;
  saved_live_dates date[];
  last_live_date date;
  saved_live_name text;
  saved_live_venue text;
  saved_archive_key text;
  new_past_live_id uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if not private.is_band_member(p_band_id, auth.uid()) then raise exception 'not_a_member'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_band_id::text, 0));

  select array_agg(live_date order by live_date), max(live_date)
  into saved_live_dates, last_live_date
  from public.band_live_dates
  where band_id = p_band_id;

  if last_live_date is null or last_live_date >= japan_today then
    return false;
  end if;

  if not exists (select 1 from public.band_songs where band_id = p_band_id) then
    return false;
  end if;

  select live_name, live_venue
  into saved_live_name, saved_live_venue
  from public.bands
  where id = p_band_id;

  saved_archive_key := lower(btrim(coalesce(saved_live_name, '')))
    || '|' || array_to_string(saved_live_dates, ',');

  insert into public.band_past_lives (
    band_id,
    live_name,
    live_venue,
    live_dates,
    archive_key
  )
  values (
    p_band_id,
    saved_live_name,
    saved_live_venue,
    saved_live_dates,
    saved_archive_key
  )
  on conflict (band_id, archive_key) do nothing
  returning id into new_past_live_id;

  if new_past_live_id is null then
    return false;
  end if;

  insert into public.band_past_songs (past_live_id, title, spotify_url, sort_order, created_at)
  select new_past_live_id, title, spotify_url, sort_order, created_at
  from public.band_songs
  where band_id = p_band_id
  order by sort_order, created_at;

  delete from public.band_songs where band_id = p_band_id;

  return true;
end;
$$;

revoke all on function public.archive_completed_band_setlist(uuid) from public, anon;
grant execute on function public.archive_completed_band_setlist(uuid) to authenticated;
