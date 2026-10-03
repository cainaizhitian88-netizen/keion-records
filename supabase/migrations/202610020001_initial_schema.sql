create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  grade text not null default '未設定' check (grade in ('未設定', '1回生', '2回生', '3回生', '4回生', '5回生', '6回生', '7回生')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bands (
  id uuid primary key default extensions.gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  live_name text check (live_name is null or char_length(btrim(live_name)) between 1 and 80),
  live_venue text check (live_venue is null or char_length(btrim(live_venue)) between 1 and 100),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.band_live_dates (
  id uuid primary key default extensions.gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  live_date date not null,
  created_at timestamptz not null default now(),
  unique (band_id, live_date)
);
create index band_live_dates_band_date_idx on public.band_live_dates(band_id, live_date);

create table public.band_members (
  id uuid primary key default extensions.gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'representative')),
  instrument text not null default '' check (char_length(instrument) <= 80),
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (band_id, user_id)
);
create unique index one_representative_per_band on public.band_members(band_id) where role = 'representative';
create index band_members_user_id_idx on public.band_members(user_id);
create index band_members_band_id_idx on public.band_members(band_id);

create table public.band_songs (
  id uuid primary key default extensions.gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  spotify_url text check (spotify_url is null or spotify_url ~ '^https://open\.spotify\.com/track/[A-Za-z0-9]{22}$'),
  sort_order integer not null default 0,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);
create index band_songs_band_id_idx on public.band_songs(band_id, sort_order, created_at);

create table public.song_suggestions (
  id uuid primary key default extensions.gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  spotify_url text check (spotify_url is null or spotify_url ~ '^https://open\.spotify\.com/track/[A-Za-z0-9]{22}$'),
  submitted_by uuid not null references public.band_members(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index song_suggestions_band_id_idx on public.song_suggestions(band_id, created_at);

create table public.band_invites (
  id uuid primary key default extensions.gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  code_hash bytea not null unique,
  created_by uuid not null references auth.users(id) on delete restrict,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index one_active_invite_per_band on public.band_invites(band_id) where revoked_at is null;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger bands_set_updated_at
before update on public.bands
for each row execute function private.set_updated_at();

create trigger band_members_set_updated_at
before update on public.band_members
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_grade text;
begin
  requested_grade := btrim(coalesce(new.raw_user_meta_data ->> 'grade', ''));

  insert into public.profiles (id, display_name, grade)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), nullif(split_part(new.email, '@', 1), ''), 'メンバー'),
    case
      when requested_grade in ('1回生', '2回生', '3回生', '4回生', '5回生', '6回生', '7回生') then requested_grade
      else '未設定'
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

create or replace function private.is_band_member(p_band_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.band_members
    where band_id = p_band_id and user_id = p_user_id
  );
$$;

create or replace function private.is_band_representative(p_band_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.band_members
    where band_id = p_band_id and user_id = p_user_id and role = 'representative'
  );
$$;

create or replace function private.shares_band(p_other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.band_members mine
    join public.band_members theirs on theirs.band_id = mine.band_id
    where mine.user_id = auth.uid() and theirs.user_id = p_other_user_id
  );
$$;

create or replace function private.normalize_invite_code(p_code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[^a-zA-Z0-9]', '', 'g'));
$$;

create or replace function private.issue_invite(p_band_id uuid, p_created_by uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_code text;
  display_code text;
  attempts integer := 0;
begin
  update public.band_invites
  set revoked_at = now()
  where band_id = p_band_id and revoked_at is null;

  loop
    attempts := attempts + 1;
    raw_code := upper(encode(extensions.gen_random_bytes(8), 'hex'));
    display_code := substr(raw_code, 1, 4) || '-' || substr(raw_code, 5, 4) || '-' || substr(raw_code, 9, 4) || '-' || substr(raw_code, 13, 4);

    begin
      insert into public.band_invites (band_id, code_hash, created_by)
      values (p_band_id, extensions.digest(convert_to(raw_code, 'UTF8'), 'sha256'), p_created_by);
      return display_code;
    exception when unique_violation then
      if attempts >= 10 then raise exception 'invite_generation_failed'; end if;
    end;
  end loop;
end;
$$;

alter table public.profiles enable row level security;
alter table public.bands enable row level security;
alter table public.band_live_dates enable row level security;
alter table public.band_members enable row level security;
alter table public.band_songs enable row level security;
alter table public.song_suggestions enable row level security;
alter table public.band_invites enable row level security;

revoke all on table public.profiles, public.bands, public.band_live_dates, public.band_members, public.band_songs, public.song_suggestions, public.band_invites from anon, authenticated;
grant select on table public.profiles, public.bands, public.band_live_dates, public.band_members, public.band_songs to authenticated;
grant update (display_name, grade) on table public.profiles to authenticated;
grant delete on table public.bands to authenticated;
grant update (instrument) on table public.band_members to authenticated;
grant insert (band_id, title, spotify_url, sort_order, created_by), delete on table public.band_songs to authenticated;

create policy profiles_select_bandmates
on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select private.shares_band(id)));

create policy profiles_update_self
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy bands_select_members
on public.bands for select to authenticated
using ((select private.is_band_member(id)));

create policy bands_delete_representative
on public.bands for delete to authenticated
using ((select private.is_band_representative(id)));

create policy band_live_dates_select_members
on public.band_live_dates for select to authenticated
using ((select private.is_band_member(band_id)));

create policy band_members_select_bandmates
on public.band_members for select to authenticated
using ((select private.is_band_member(band_id)));

create policy band_members_update_self_instrument
on public.band_members for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy band_songs_select_members
on public.band_songs for select to authenticated
using ((select private.is_band_member(band_id)));

create policy band_songs_insert_representative
on public.band_songs for insert to authenticated
with check ((select private.is_band_representative(band_id)) and created_by = (select auth.uid()));

create policy band_songs_delete_representative
on public.band_songs for delete to authenticated
using ((select private.is_band_representative(band_id)));

create or replace function public.create_band(p_name text, p_description text default '')
returns table (band_id uuid, invite_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_band_id uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if char_length(btrim(p_name)) not between 1 and 60 then raise exception 'invalid_band_name'; end if;
  if char_length(coalesce(p_description, '')) > 300 then raise exception 'invalid_band_description'; end if;

  insert into public.bands (name, description, created_by)
  values (btrim(p_name), coalesce(p_description, ''), auth.uid())
  returning id into new_band_id;

  insert into public.band_members (band_id, user_id, role)
  values (new_band_id, auth.uid(), 'representative');

  return query select new_band_id, private.issue_invite(new_band_id, auth.uid());
end;
$$;

create or replace function public.update_band(
  p_band_id uuid,
  p_name text,
  p_live_name text,
  p_live_venue text,
  p_live_dates date[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_band_representative(p_band_id, auth.uid()) then raise exception 'representative_only'; end if;
  if char_length(btrim(p_name)) not between 1 and 60 then raise exception 'invalid_band_name'; end if;
  if p_live_name is not null and char_length(btrim(p_live_name)) not between 1 and 80 then raise exception 'invalid_live_name'; end if;
  if p_live_venue is not null and char_length(btrim(p_live_venue)) not between 1 and 100 then raise exception 'invalid_live_venue'; end if;
  if cardinality(coalesce(p_live_dates, '{}'::date[])) > 20 then raise exception 'too_many_live_dates'; end if;
  if array_position(coalesce(p_live_dates, '{}'::date[]), null) is not null then raise exception 'invalid_live_date'; end if;

  update public.bands
  set
    name = btrim(p_name),
    live_name = nullif(btrim(p_live_name), ''),
    live_venue = nullif(btrim(p_live_venue), '')
  where id = p_band_id;

  delete from public.band_live_dates where band_id = p_band_id;
  insert into public.band_live_dates (band_id, live_date)
  select p_band_id, dates.live_date
  from (
    select distinct unnest(coalesce(p_live_dates, '{}'::date[])) as live_date
  ) dates;
end;
$$;

create or replace function public.preview_band_by_invite_code(p_code text)
returns table (band_id uuid, band_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;

  return query
    select b.id, b.name
    from public.band_invites i
    join public.bands b on b.id = i.band_id
    where i.revoked_at is null
      and i.code_hash = extensions.digest(convert_to(private.normalize_invite_code(p_code), 'UTF8'), 'sha256')
    limit 1;

  if not found then raise exception 'invalid_invite_code'; end if;
end;
$$;

create or replace function public.join_band_by_code(p_code text, p_instrument text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_band_id uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;

  select i.band_id into target_band_id
  from public.band_invites i
  where i.revoked_at is null
    and i.code_hash = extensions.digest(convert_to(private.normalize_invite_code(p_code), 'UTF8'), 'sha256')
  limit 1;

  if target_band_id is null then raise exception 'invalid_invite_code'; end if;
  if private.is_band_member(target_band_id, auth.uid()) then raise exception 'already_a_member'; end if;

  insert into public.band_members (band_id, user_id, role, instrument)
  values (target_band_id, auth.uid(), 'member', left(btrim(coalesce(p_instrument, '')), 80));
  return target_band_id;
end;
$$;

create or replace function public.regenerate_invite_code(p_band_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_band_representative(p_band_id, auth.uid()) then raise exception 'representative_only'; end if;
  return private.issue_invite(p_band_id, auth.uid());
end;
$$;

create or replace function public.list_song_suggestions(p_band_id uuid)
returns table (id uuid, title text, spotify_url text, is_mine boolean, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  my_membership_id uuid;
begin
  select m.id into my_membership_id
  from public.band_members m
  where m.band_id = p_band_id and m.user_id = auth.uid();

  if my_membership_id is null then raise exception 'not_a_band_member'; end if;

  return query
    select s.id, s.title, s.spotify_url, s.submitted_by = my_membership_id, s.created_at
    from public.song_suggestions s
    where s.band_id = p_band_id
    order by s.created_at;
end;
$$;

create or replace function public.add_song_suggestion(p_band_id uuid, p_title text, p_spotify_url text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  my_membership_id uuid;
  new_id uuid;
begin
  select m.id into my_membership_id
  from public.band_members m
  where m.band_id = p_band_id and m.user_id = auth.uid();

  if my_membership_id is null then raise exception 'not_a_band_member'; end if;
  if char_length(btrim(p_title)) not between 1 and 120 then raise exception 'invalid_song_title'; end if;
  if p_spotify_url is not null and p_spotify_url !~ '^https://open\.spotify\.com/track/[A-Za-z0-9]{22}$' then raise exception 'invalid_spotify_url'; end if;

  insert into public.song_suggestions (band_id, title, spotify_url, submitted_by)
  values (p_band_id, btrim(p_title), p_spotify_url, my_membership_id)
  returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.delete_song_suggestion(p_suggestion_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.song_suggestions s
  using public.band_members m
  where s.id = p_suggestion_id and m.id = s.submitted_by and m.user_id = auth.uid();
  if not found then raise exception 'suggestion_owner_only'; end if;
end;
$$;

create or replace function public.remove_band_member(p_band_id uuid, p_member_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_band_representative(p_band_id, auth.uid()) then raise exception 'representative_only'; end if;

  delete from public.band_members
  where id = p_member_id and band_id = p_band_id and role = 'member';
  if not found then raise exception 'invalid_member'; end if;
end;
$$;

create or replace function public.leave_band(p_band_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.band_members
  where band_id = p_band_id and user_id = auth.uid() and role = 'member';
  if not found then raise exception 'member_only'; end if;
end;
$$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.create_band(text, text) from public, anon, authenticated;
revoke all on function public.update_band(uuid, text, text, text, date[]) from public, anon, authenticated;
revoke all on function public.preview_band_by_invite_code(text) from public, anon, authenticated;
revoke all on function public.join_band_by_code(text, text) from public, anon, authenticated;
revoke all on function public.regenerate_invite_code(uuid) from public, anon, authenticated;
revoke all on function public.list_song_suggestions(uuid) from public, anon, authenticated;
revoke all on function public.add_song_suggestion(uuid, text, text) from public, anon, authenticated;
revoke all on function public.delete_song_suggestion(uuid) from public, anon, authenticated;
revoke all on function public.remove_band_member(uuid, uuid) from public, anon, authenticated;
revoke all on function public.leave_band(uuid) from public, anon, authenticated;

grant usage on schema private to authenticated;
grant execute on function private.is_band_member(uuid, uuid), private.is_band_representative(uuid, uuid), private.shares_band(uuid) to authenticated;
grant execute on function public.create_band(text, text) to authenticated;
grant execute on function public.update_band(uuid, text, text, text, date[]) to authenticated;
grant execute on function public.preview_band_by_invite_code(text) to authenticated;
grant execute on function public.join_band_by_code(text, text) to authenticated;
grant execute on function public.regenerate_invite_code(uuid) to authenticated;
grant execute on function public.list_song_suggestions(uuid) to authenticated;
grant execute on function public.add_song_suggestion(uuid, text, text) to authenticated;
grant execute on function public.delete_song_suggestion(uuid) to authenticated;
grant execute on function public.remove_band_member(uuid, uuid) to authenticated;
grant execute on function public.leave_band(uuid) to authenticated;
