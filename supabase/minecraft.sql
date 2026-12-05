-- ---------- Зв'язок акаунта сайту з акаунтом Minecraft (виконати один раз у Supabase → SQL Editor) ----------
-- Нік і UUID лише для показу: ними нічого не вирішується (не права, не власник).
alter table public.profiles add column if not exists mc_uuid text
  check (mc_uuid is null or mc_uuid ~ '^[0-9a-f]{32}$');
alter table public.profiles add column if not exists mc_name text
  check (mc_name is null or mc_name ~ '^[A-Za-z0-9_]{1,16}$');

-- Хто стоїть за ключем лаунчера (внутрішня функція, ззовні недоступна)
create or replace function public._launcher_uid(p_token text) returns uuid
language sql security definer set search_path = public, extensions as $$
  select uid from public.launcher_tokens where hash = encode(digest(p_token, 'sha256'), 'hex')
$$;
revoke all on function public._launcher_uid(text) from public, anon, authenticated;

create or replace function public.launcher_link_minecraft(p_token text, p_uuid text, p_name text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := public._launcher_uid(p_token);
begin
  if v is null then return false; end if;
  update public.profiles
     set mc_uuid = lower(replace(p_uuid, '-', '')), mc_name = p_name
   where id = v;
  return true;
end $$;

create or replace function public.launcher_save_skin(p_token text, p_data text, p_model text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := public._launcher_uid(p_token);
begin
  if v is null then return false; end if;
  if p_data is null then
    delete from public.skins where uid = v;
  else
    insert into public.skins (uid, data, model, updated_at)
    values (v, p_data, case when p_model = 'slim' then 'slim' else 'classic' end, now())
    on conflict (uid) do update set data = excluded.data, model = excluded.model, updated_at = now();
  end if;
  return true;
end $$;

create or replace function public.launcher_load_skin(p_token text) returns jsonb
language sql security definer set search_path = public, extensions as $$
  select jsonb_build_object('data', s.data, 'model', s.model)
    from public.skins s
   where s.uid = public._launcher_uid(p_token)
$$;

revoke all on function public.launcher_link_minecraft(text, text, text) from public;
revoke all on function public.launcher_save_skin(text, text, text) from public;
revoke all on function public.launcher_load_skin(text) from public;
grant execute on function public.launcher_link_minecraft(text, text, text) to anon, authenticated;
grant execute on function public.launcher_save_skin(text, text, text) to anon, authenticated;
grant execute on function public.launcher_load_skin(text) to anon, authenticated;
