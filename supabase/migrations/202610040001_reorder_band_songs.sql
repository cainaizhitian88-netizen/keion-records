-- Preserve the current display order once, then keep future additions at the end.
with ranked_songs as (
  select
    id,
    (row_number() over (partition by band_id order by sort_order, created_at, id) - 1)::integer as next_sort_order
  from public.band_songs
)
update public.band_songs as song
set sort_order = ranked.next_sort_order
from ranked_songs as ranked
where song.id = ranked.id;

create or replace function public.add_confirmed_song(
  p_band_id uuid,
  p_title text,
  p_spotify_url text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
  next_sort_order integer;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if not private.is_band_representative(p_band_id, auth.uid()) then raise exception 'representative_only'; end if;
  if char_length(btrim(p_title)) not between 1 and 120 then raise exception 'invalid_song_title'; end if;
  if p_spotify_url is not null and p_spotify_url !~ '^https://open\.spotify\.com/track/[A-Za-z0-9]{22}$' then raise exception 'invalid_spotify_url'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_band_id::text, 0));

  select coalesce(max(song.sort_order) + 1, 0)
  into next_sort_order
  from public.band_songs as song
  where song.band_id = p_band_id;

  insert into public.band_songs (band_id, title, spotify_url, sort_order, created_by)
  values (p_band_id, btrim(p_title), p_spotify_url, next_sort_order, auth.uid())
  returning id into new_id;

  return new_id;
end;
$$;

create or replace function public.reorder_band_songs(
  p_band_id uuid,
  p_song_ids uuid[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_count integer;
  stored_count integer;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if not private.is_band_representative(p_band_id, auth.uid()) then raise exception 'representative_only'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_band_id::text, 0));

  requested_count := cardinality(coalesce(p_song_ids, '{}'::uuid[]));
  if requested_count > 100 then raise exception 'too_many_songs'; end if;
  if array_position(coalesce(p_song_ids, '{}'::uuid[]), null) is not null then raise exception 'invalid_song_order'; end if;
  if (select count(distinct requested.song_id) from unnest(coalesce(p_song_ids, '{}'::uuid[])) as requested(song_id)) <> requested_count then
    raise exception 'invalid_song_order';
  end if;

  select count(*)
  into stored_count
  from public.band_songs as song
  where song.band_id = p_band_id;

  if requested_count <> stored_count then raise exception 'invalid_song_order'; end if;
  if exists (
    select 1
    from unnest(coalesce(p_song_ids, '{}'::uuid[])) as requested(song_id)
    where not exists (
      select 1
      from public.band_songs as song
      where song.id = requested.song_id and song.band_id = p_band_id
    )
  ) then
    raise exception 'invalid_song_order';
  end if;

  update public.band_songs as song
  set sort_order = (requested.position - 1)::integer
  from unnest(coalesce(p_song_ids, '{}'::uuid[])) with ordinality as requested(song_id, position)
  where song.id = requested.song_id and song.band_id = p_band_id;
end;
$$;

revoke all on function public.add_confirmed_song(uuid, text, text) from public, anon, authenticated;
revoke all on function public.reorder_band_songs(uuid, uuid[]) from public, anon, authenticated;
revoke insert (band_id, title, spotify_url, sort_order, created_by) on table public.band_songs from authenticated;

grant execute on function public.add_confirmed_song(uuid, text, text) to authenticated;
grant execute on function public.reorder_band_songs(uuid, uuid[]) to authenticated;
