begin;
create table public.store_branding(id boolean primary key default true check(id),name text not null,logo text not null default '',logo_dark text not null default '');
alter table public.store_branding enable row level security;
revoke all on public.store_branding from public,anon,authenticated;
grant select on public.store_branding to anon,authenticated;
create policy public_brand_read on public.store_branding for select to anon,authenticated using(true);
create function atom_private.sync_public_brand() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.store_branding(id,name,logo,logo_dark) values(true,coalesce(nullif(new.documents->>'app_name',''),new.shop),
 case when new.documents->>'logo' like 'brand/%' then new.documents->>'logo' else '' end,
 case when new.documents->>'logo_dark' like 'brand/%' then new.documents->>'logo_dark' else '' end)
 on conflict(id) do update set name=excluded.name,logo=excluded.logo,logo_dark=excluded.logo_dark;
 return new;
end $$;
revoke all on function atom_private.sync_public_brand() from public,anon,authenticated;
create trigger sync_public_brand after update of shop,documents on atom_private.settings for each row execute function atom_private.sync_public_brand();
insert into public.store_branding(id,name,logo,logo_dark) select true,coalesce(nullif(documents->>'app_name',''),shop),
case when documents->>'logo' like 'brand/%' then documents->>'logo' else '' end,case when documents->>'logo_dark' like 'brand/%' then documents->>'logo_dark' else '' end from atom_private.settings where id=true;
create or replace function public.atom_branding() returns jsonb language sql stable security invoker set search_path='' as $$
select jsonb_build_object('name',name,'logo',logo,'logo_dark',logo_dark) from public.store_branding where id=true
$$;
notify pgrst,'reload schema';
commit;
