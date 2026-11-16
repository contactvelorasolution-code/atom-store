begin;
CREATE OR REPLACE FUNCTION atom_private.set_product_photo(p_path text, p_credit jsonb, p_id text DEFAULT NULL::text, p_version integer DEFAULT NULL::integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if not atom_private.storage_access(true) then raise exception 'Administrateur requis';end if;
 if p_path !~ '^products/[0-9a-f-]{36}[.](jpg|png|webp)$' or p_path is null or not exists(select 1 from storage.objects where bucket_id='product-photos' and name=p_path) then raise exception 'Photo non transférée';end if;
 if jsonb_typeof(p_credit)<>'object' or length(p_credit::text)>8000 or coalesce(p_credit->>'source','') !~ '^https://[^[:space:]]+$' then raise exception 'Source de photo invalide';end if;
 perform pg_advisory_xact_lock(614204,1);
 if p_id is not null then
  update atom_private.products set photo=p_path,version=version+1,updated_at=now() where id=p_id and version=p_version and active;
  if not found then raise exception 'Produit modifié entre-temps. Rouvrez sa fiche.';end if;
  update atom_private.settings set revision=revision+1 where id=true;
 end if;
 insert into atom_private.photo_credits(path,metadata) values(p_path,p_credit) on conflict(path) do nothing;
 return true;
end $function$
;
notify pgrst,'reload schema';
commit;

