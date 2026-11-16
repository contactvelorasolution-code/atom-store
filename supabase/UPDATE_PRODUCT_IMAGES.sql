begin;
create table atom_private.photo_credits(path text primary key,metadata jsonb not null,created_at timestamptz not null default now());
alter table atom_private.photo_credits enable row level security;
revoke all on atom_private.photo_credits from public,anon,authenticated;
create function atom_private.set_product_photo(p_path text,p_credit jsonb,p_id text default null,p_version integer default null) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not atom_private.storage_access(true) then raise exception 'Administrateur requis';end if;
 if p_path !~ '^products/[0-9a-f-]{36}[.](jpg|png|webp)$' or p_path is null or not exists(select 1 from storage.objects where bucket_id='product-photos' and name=p_path) then raise exception 'Photo non transférée';end if;
 if jsonb_typeof(p_credit)<>'object' or length(p_credit::text)>8000 or coalesce(p_credit->>'source','') not like 'https://commons.wikimedia.org/wiki/%' then raise exception 'Source de photo invalide';end if;
 perform pg_advisory_xact_lock(614204,1);
 if p_id is not null then
  update atom_private.products set photo=p_path,version=version+1,updated_at=now() where id=p_id and version=p_version and active;
  if not found then raise exception 'Produit modifié entre-temps. Rouvrez sa fiche.';end if;
  update atom_private.settings set revision=revision+1 where id=true;
 end if;
 insert into atom_private.photo_credits(path,metadata) values(p_path,p_credit) on conflict(path) do nothing;
 return true;
end $$;
create function public.atom_set_product_photo(p_path text,p_credit jsonb,p_id text default null,p_version integer default null) returns boolean language sql security invoker set search_path='' as $$select atom_private.set_product_photo(p_path,p_credit,p_id,p_version)$$;
revoke all on function atom_private.set_product_photo(text,jsonb,text,integer),public.atom_set_product_photo(text,jsonb,text,integer) from public,anon;
grant execute on function atom_private.set_product_photo(text,jsonb,text,integer),public.atom_set_product_photo(text,jsonb,text,integer) to authenticated;
create function atom_private.photo_credits_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not atom_private.storage_access(false) then raise exception 'Connexion requise';end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('product',p.name,'source',c.metadata->>'source','author',c.metadata->>'author','license',c.metadata->>'license')),'[]'::jsonb) from atom_private.products p join atom_private.photo_credits c on c.path=p.photo);
end $$;
create function public.atom_photo_credits() returns jsonb language sql security invoker set search_path='' as $$select atom_private.photo_credits_list()$$;
revoke all on function atom_private.photo_credits_list(),public.atom_photo_credits() from public,anon;
grant execute on function atom_private.photo_credits_list(),public.atom_photo_credits() to authenticated;
notify pgrst,'reload schema';
commit;
