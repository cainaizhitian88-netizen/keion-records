alter table public.profiles
  add column theme_color text not null default 'pink'
  check (theme_color in ('pink', 'green', 'orange', 'purple', 'blue', 'gray'));

grant update (theme_color) on table public.profiles to authenticated;
