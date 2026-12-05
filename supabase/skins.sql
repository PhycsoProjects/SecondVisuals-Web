-- ---------- Скіни (виконати один раз у Supabase → SQL Editor) ----------
create table if not exists public.skins (
  uid uuid primary key references auth.users(id) on delete cascade,
  data text not null check (
    char_length(data) <= 40000
    and data ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$'
  ),
  model text not null default 'classic' check (model in ('classic', 'slim')),
  updated_at timestamptz not null default now()
);
alter table public.skins enable row level security;
create policy skins_read on public.skins for select using (auth.uid() = uid or public.is_admin());
create policy skins_write on public.skins for insert with check (auth.uid() = uid);
create policy skins_update on public.skins for update using (auth.uid() = uid) with check (auth.uid() = uid);
create policy skins_delete on public.skins for delete using (auth.uid() = uid or public.is_admin());
