begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('product-photos','product-photos',false,3145728,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create function atom_private.storage_access(p_write boolean default false) returns boolean language plpgsql security definer set search_path='' as $$
begin
 return auth.uid() is not null and exists(select 1 from atom_private.profiles where id=auth.uid() and active and (not p_write or role='admin'));
end $$;
revoke all on function atom_private.storage_access(boolean) from public,anon;
grant execute on function atom_private.storage_access(boolean) to authenticated;
create policy atom_product_photos_read on storage.objects for select to authenticated using(bucket_id='product-photos' and atom_private.storage_access(false));
create policy atom_product_photos_insert on storage.objects for insert to authenticated with check(bucket_id='product-photos' and atom_private.storage_access(true));
create policy atom_product_photos_update on storage.objects for update to authenticated using(bucket_id='product-photos' and atom_private.storage_access(true)) with check(bucket_id='product-photos' and atom_private.storage_access(true));
create policy atom_product_photos_delete on storage.objects for delete to authenticated using(bucket_id='product-photos' and atom_private.storage_access(true));
create function atom_private.migrate_photo(p_id text,p_source text,p_path text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not atom_private.storage_access(true) then raise exception 'Administrateur requis'; end if;
 if p_path !~ '^products/[0-9a-f-]{36}\.(jpg|png|webp)$' or p_path is null or p_source not like 'data:image/%' then raise exception 'Image invalide'; end if;
 if not exists(select 1 from storage.objects where bucket_id='product-photos' and name=p_path) then raise exception 'Image non transférée'; end if;
 perform pg_advisory_xact_lock(614204,1);
 update atom_private.products set photo=p_path,version=version+1,updated_at=now() where id=p_id and photo=p_source;
 if found then update atom_private.settings set revision=revision+1 where id=true;return true;end if;
 return false;
end $$;
create function public.atom_migrate_photo(p_id text,p_source text,p_path text) returns boolean language sql security invoker set search_path='' as $$select atom_private.migrate_photo(p_id,p_source,p_path)$$;
revoke all on function atom_private.migrate_photo(text,text,text),public.atom_migrate_photo(text,text,text) from public,anon;
grant execute on function atom_private.migrate_photo(text,text,text),public.atom_migrate_photo(text,text,text) to authenticated;
notify pgrst,'reload schema';
commit;
