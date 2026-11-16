begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('brand-assets','brand-assets',true,3145728,array['image/png']) on conflict(id) do nothing;
create policy atom_brand_insert on storage.objects for insert to authenticated with check(bucket_id='brand-assets' and atom_private.storage_access(true));
create policy atom_brand_select on storage.objects for select to authenticated using(bucket_id='brand-assets' and atom_private.storage_access(true));
CREATE OR REPLACE FUNCTION atom_private.mutate(p_action text, p_payload jsonb, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u atom_private.profiles; p atom_private.products; o atom_private.orders; old_request atom_private.requests;
 j jsonb; item jsonb; lines jsonb := '[]'; result jsonb := '{}'; ident text; why text; mode text;
 n integer; before_qty integer; amount numeric; subtotal numeric := 0; discount numeric := 0; delivery numeric := 0;
 paid numeric; unit_cost numeric; new_qty integer; no integer; status text; stamp timestamptz; label text;
begin
 if auth.uid() is null or p_request is null or jsonb_typeof(p_payload) is distinct from 'object' then raise exception 'Requête invalide'; end if;
 -- One shop: serialize all business writes so stock, numbering, import and retries stay atomic.
 perform pg_advisory_xact_lock(614204,1);
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null then raise exception 'Compte non autorisé'; end if;
 select * into old_request from atom_private.requests where id=p_request;
 if found then
  if old_request.actor<>u.id or old_request.action<>p_action or old_request.payload<>p_payload then raise exception 'Identifiant de requête déjà utilisé'; end if;
  return old_request.result;
 end if;
 if p_action in ('product','archive','settings','expense','void_expense','cancel','profile','import') and u.role<>'admin' then raise exception 'Administrateur requis'; end if;
 if p_action in ('stock','contact') and u.role='vendeur' and (p_action='stock' or p_payload->>'kind'<>'client') then raise exception 'Gestionnaire requis'; end if;

 if p_action='product' then
  ident:=nullif(p_payload->>'id','');
  if ident is null then
   insert into atom_private.products(name,sku,category,location,serial,photo,buy,sell,minimum)
   values(trim(p_payload->>'name'),trim(coalesce(p_payload->>'sku','')),trim(coalesce(p_payload->>'category','')),trim(coalesce(p_payload->>'location','')),trim(coalesce(p_payload->>'serial','')),coalesce(p_payload->>'photo',''),(p_payload->>'buy')::numeric,(p_payload->>'sell')::numeric,(p_payload->>'minimum')::integer) returning id into ident;
  else
   select * into strict p from atom_private.products where id=ident;
   if p.version is distinct from (p_payload->>'version')::integer then raise exception 'Produit modifié par un autre utilisateur. Actualisez sa fiche.'; end if;
   update atom_private.products set name=trim(p_payload->>'name'),sku=trim(coalesce(p_payload->>'sku','')),category=trim(coalesce(p_payload->>'category','')),location=trim(coalesce(p_payload->>'location','')),serial=trim(coalesce(p_payload->>'serial','')),photo=coalesce(p_payload->>'photo',''),buy=(p_payload->>'buy')::numeric,sell=(p_payload->>'sell')::numeric,minimum=(p_payload->>'minimum')::integer,version=version+1,updated_at=now() where id=ident;
  end if;
  result:=jsonb_build_object('id',ident);
 elsif p_action='archive' then
  select * into strict p from atom_private.products where id=p_payload->>'id';
  if p.qty<>0 or p.reserved<>0 then raise exception 'Le stock doit être nul avant archivage'; end if;
  update atom_private.products set active=not active,version=version+1,updated_at=now() where id=p.id;
 elsif p_action='stock' then
  select * into strict p from atom_private.products where id=p_payload->>'id' and active for update;
  why:=trim(coalesce(p_payload->>'reason',''));
  if length(why)<3 then raise exception 'Indiquez un motif (3 caractères minimum)'; end if;
  n:=(p_payload->>'qty')::integer;
  status:=p_payload->>'kind'; before_qty:=p.qty;
  if status='inventory' then
   if p.version is distinct from (p_payload->>'version')::integer then raise exception 'Le stock a changé depuis le comptage. Actualisez avant de valider.'; end if;
   if n<0 then raise exception 'Quantité invalide'; end if;
   new_qty:=n; n:=n-p.qty;
  elsif status='receipt' then
   if n<=0 then raise exception 'Quantité invalide'; end if;
   new_qty:=p.qty+n;
  elsif status='out' then
   if n<=0 then raise exception 'Quantité invalide'; end if;
   n:=-n; new_qty:=p.qty+n;
  else raise exception 'Type de mouvement invalide'; end if;
  if n=0 then raise exception 'Aucun écart à enregistrer'; end if;
  if new_qty<p.reserved then raise exception 'Stock insuffisant ou réservé pour une commande'; end if;
  unit_cost:=p.buy;
  if status='receipt' and u.role='admin' then
   unit_cost:=coalesce(nullif(p_payload->>'unit_cost','')::numeric,p.buy);
   if unit_cost<0 then raise exception 'Coût invalide'; end if;
   update atom_private.products set buy=round((qty*buy+n*unit_cost)/new_qty,2) where id=p.id;
  end if;
  if status='receipt' and length(trim(coalesce(p_payload->>'supplier','')))>0 then
   insert into atom_private.contacts(kind,name)
   select 'fournisseur',trim(p_payload->>'supplier')
   where not exists(select 1 from atom_private.contacts where kind='fournisseur' and lower(name)=lower(trim(p_payload->>'supplier')));
  end if;
  update atom_private.products set qty=new_qty,version=version+1,updated_at=now() where id=p.id;
  insert into atom_private.movements(product_id,product_name,kind,delta,stock_before,stock_after,reason,reference,actor,actor_name,unit_cost,supplier)
  values(p.id,p.name,status,n,before_qty,new_qty,why,coalesce(p_payload->>'reference',''),u.id,u.name,unit_cost,coalesce(p_payload->>'supplier',''));
 elsif p_action='contact' then
  if p_payload->>'kind' not in ('client','fournisseur') then raise exception 'Type invalide'; end if;
  insert into atom_private.contacts(kind,name,phone,address) values(p_payload->>'kind',trim(p_payload->>'name'),coalesce(p_payload->>'phone',''),coalesce(p_payload->>'address','')) returning id into ident;
  result:=jsonb_build_object('id',ident);
 elsif p_action='sale' then
  if jsonb_typeof(p_payload->'items')<>'array' or jsonb_array_length(p_payload->'items') not between 1 and 100 then raise exception 'Panier invalide'; end if;
  if (select count(*)<>count(distinct x->>'id') from jsonb_array_elements(p_payload->'items') x) then raise exception 'Produit répété dans le panier'; end if;
  status:=case when coalesce((p_payload->>'delivered')::boolean,false) then 'delivered' else 'reserved' end;
  for item in select value from jsonb_array_elements(p_payload->'items') loop
   select * into strict p from atom_private.products where id=item->>'id' and active for update;
   n:=(item->>'qty')::integer;
   if n is null or n<=0 or n>p.qty-p.reserved then raise exception 'Stock insuffisant : %',p.name; end if;
   if p.sell is distinct from (item->>'expected_price')::numeric then raise exception 'Le prix de % a changé. Actualisez avant de vendre.',p.name; end if;
   subtotal:=subtotal+p.sell*n;
   lines:=lines||jsonb_build_array(jsonb_build_object('id',p.id,'name',p.name,'sku',p.sku,'serial',p.serial,'qty',n,'price',p.sell,'buy',p.buy));
  end loop;
  discount:=coalesce((p_payload->>'discount')::numeric,0);
  if p_payload->>'discount_type'='percent' then discount:=round(subtotal*discount/100,2); end if;
  discount:=round(discount,2);
  if discount<0 or discount>subtotal or (discount>0 and u.role<>'admin') then raise exception 'Remise invalide ou non autorisée'; end if;
  delivery:=round(coalesce((p_payload->>'delivery')::numeric,0),2);
  amount:=round(coalesce((p_payload->>'paid')::numeric,0),2);
  if delivery<0 or amount<0 or amount>subtotal-discount+delivery then raise exception 'Montants invalides'; end if;
  select next_no into no from atom_private.settings where id=true for update;
  update atom_private.settings set next_no=next_no+1 where id=true;
  insert into atom_private.orders(no,actor,actor_name,client,phone,address,items,subtotal,discount,delivery,total,fulfillment,delivered_at,note,company)
  values(no,u.id,u.name,coalesce(nullif(trim(p_payload->>'client'),''),'Client comptoir'),coalesce(p_payload->>'phone',''),coalesce(p_payload->>'address',''),lines,subtotal,discount,delivery,subtotal-discount+delivery,status,case when status='delivered' then now() end,coalesce(p_payload->>'note',''),(select to_jsonb(s)-'next_no' from atom_private.settings s)) returning id into ident;
  for item in select value from jsonb_array_elements(lines) loop
   n:=(item->>'qty')::integer;
   select * into strict p from atom_private.products where id=item->>'id';
   if status='delivered' then
    update atom_private.products set qty=qty-n,version=version+1,updated_at=now() where id=p.id;
    insert into atom_private.movements(product_id,product_name,kind,delta,stock_before,stock_after,reason,reference,actor,actor_name,unit_cost)
    values(p.id,p.name,'sale',-n,p.qty,p.qty-n,'Vente',ident,u.id,u.name,p.buy);
   else
    update atom_private.products set reserved=reserved+n,version=version+1,updated_at=now() where id=p.id;
    insert into atom_private.movements(product_id,product_name,kind,delta,stock_before,stock_after,reason,reference,actor,actor_name)
    values(p.id,p.name,'reserve',0,p.qty,p.qty,'Réservation de '||n||' unité(s)',ident,u.id,u.name);
   end if;
  end loop;
  if amount>0 then
   insert into atom_private.payments(order_id,amount,mode,reference,actor,actor_name) values(ident,amount,p_payload->>'mode',coalesce(p_payload->>'reference',''),u.id,u.name);
  end if;
  if length(trim(coalesce(p_payload->>'client','')))>0 and trim(p_payload->>'client')<>'Client comptoir' then
   insert into atom_private.contacts(kind,name,phone,address)
   select 'client',trim(p_payload->>'client'),coalesce(p_payload->>'phone',''),coalesce(p_payload->>'address','')
   where not exists(select 1 from atom_private.contacts where kind='client' and lower(name)=lower(trim(p_payload->>'client')) and phone=coalesce(p_payload->>'phone',''));
  end if;
  result:=jsonb_build_object('id',ident);
 elsif p_action in ('deliver','payment','cancel') then
  select * into strict o from atom_private.orders where id=p_payload->>'id' for update;
  if o.fulfillment='cancelled' then raise exception 'Commande déjà annulée'; end if;
  select coalesce(sum(x.amount),0) into paid from atom_private.payments x where order_id=o.id;
  if p_action='payment' then
   amount:=(p_payload->>'amount')::numeric;
   if amount is null or amount<=0 or amount>o.total-paid then raise exception 'Montant supérieur au reste à payer ou invalide'; end if;
   insert into atom_private.payments(order_id,amount,mode,reference,actor,actor_name) values(o.id,amount,p_payload->>'mode',coalesce(p_payload->>'reference',''),u.id,u.name);
  elsif p_action='deliver' then
   if o.fulfillment<>'reserved' then raise exception 'Commande déjà livrée'; end if;
   for item in select value from jsonb_array_elements(o.items) loop
    n:=(item->>'qty')::integer;
    select * into strict p from atom_private.products where id=item->>'id' for update;
    if p.reserved<n or p.qty<n then raise exception 'Réservation incohérente'; end if;
    update atom_private.products set qty=qty-n,reserved=reserved-n,version=version+1,updated_at=now() where id=p.id;
    insert into atom_private.movements(product_id,product_name,kind,delta,stock_before,stock_after,reason,reference,actor,actor_name,unit_cost)
    values(p.id,p.name,'sale',-n,p.qty,p.qty-n,'Livraison de commande',o.id,u.id,u.name,(item->>'buy')::numeric);
   end loop;
   update atom_private.orders set fulfillment='delivered',delivered_at=now() where id=o.id;
  else
   why:=trim(coalesce(p_payload->>'reason',''));
   if length(why)<3 or not coalesce((p_payload->>'confirmed')::boolean,false) then raise exception 'Confirmez le retour physique et le remboursement'; end if;
   for item in select value from jsonb_array_elements(o.items) loop
    n:=(item->>'qty')::integer;
    select * into strict p from atom_private.products where id=item->>'id' for update;
    if o.fulfillment='delivered' then
     -- Returned units regain their historical cost in the weighted average.
     unit_cost:=coalesce((item->>'buy')::numeric,p.buy);
     update atom_private.products set qty=qty+n,buy=round((qty*buy+n*unit_cost)/(qty+n),2),version=version+1,updated_at=now() where id=p.id;
    else
     n:=0;
     update atom_private.products set reserved=reserved-(item->>'qty')::integer,version=version+1,updated_at=now() where id=p.id;
    end if;
    insert into atom_private.movements(product_id,product_name,kind,delta,stock_before,stock_after,reason,reference,actor,actor_name,unit_cost)
    values(p.id,p.name,'cancel',n,p.qty,p.qty+n,why,o.id,u.id,u.name,(item->>'buy')::numeric);
   end loop;
   if paid>0 then insert into atom_private.payments(order_id,amount,mode,reference,actor,actor_name) values(o.id,-paid,p_payload->>'mode','Remboursement : '||why,u.id,u.name); end if;
   update atom_private.orders set fulfillment='cancelled',cancelled_at=now(),note=note||E'\nAnnulation : '||why where id=o.id;
  end if;
 elsif p_action='expense' then
  insert into atom_private.expenses(label,category,amount,mode,actor,actor_name,beneficiary,reference,note) values(trim(p_payload->>'label'),coalesce(p_payload->>'category','Autre'),(p_payload->>'amount')::numeric,p_payload->>'mode',u.id,u.name,trim(coalesce(p_payload->>'beneficiary','')),trim(coalesce(p_payload->>'reference','')),trim(coalesce(p_payload->>'note','')));
 elsif p_action='void_expense' then
  why:=trim(coalesce(p_payload->>'reason',''));
  if length(why)<3 then raise exception 'Motif obligatoire'; end if;
  update atom_private.expenses set voided=true,void_reason=why,voided_at=now() where id=p_payload->>'id' and not voided;
  if not found then raise exception 'Dépense introuvable ou déjà annulée'; end if;
 elsif p_action='settings' then
  if length(trim(coalesce(p_payload->>'shop','')))=0 then raise exception 'Nom requis'; end if;
  if length(p_payload->>'shop')>200 or length(coalesce(p_payload->>'phone',''))>100 or length(coalesce(p_payload->>'address',''))>500 then raise exception 'Informations entreprise trop longues'; end if;
  if p_payload ? 'documents' then
    if jsonb_typeof(p_payload->'documents') <> 'object' then raise exception 'Paramètres de facture invalides'; end if;
    if exists(select 1 from jsonb_each(p_payload->'documents') e where e.key not in ('logo','logo_dark','app_name','company_name','email','website','registration','header','footer','note','payment_terms','payment_details','delivery_terms','warranty_terms') or jsonb_typeof(e.value)<>'string' or length(e.value#>>'{}')>1500) then raise exception 'Champ de facture invalide ou trop long'; end if;
    if length(coalesce(p_payload#>>'{documents,app_name}',''))>100 then raise exception 'Nom de l’application limité à 100 caractères'; end if;
    if exists(select 1 from jsonb_each_text(p_payload->'documents') e where e.key in ('logo','logo_dark') and e.value<>'' and not (
      (e.value ~ '^products/[0-9a-f-]{36}[.](jpg|png|webp)$' and exists(select 1 from storage.objects where bucket_id='product-photos' and name=e.value)) or
      (e.value ~ '^brand/[0-9a-f-]{36}[.]png$' and exists(select 1 from storage.objects where bucket_id='brand-assets' and name=e.value))
    )) then raise exception 'Logo non transféré'; end if;
  end if;
  update atom_private.settings set shop=trim(p_payload->>'shop'),phone=coalesce(p_payload->>'phone',''),address=coalesce(p_payload->>'address',''),documents=case when p_payload ? 'documents' then p_payload->'documents' else documents end where id=true;
 elsif p_action='profile' then
  ident:=p_payload->>'id';
  if p_payload->>'role' not in ('admin','gestionnaire','vendeur') then raise exception 'Rôle invalide'; end if;
  if ident=u.id::text then raise exception 'Vous ne pouvez pas modifier votre propre autorisation'; end if;
  if not exists(select 1 from auth.users where id=ident::uuid) then raise exception 'Créez ce compte dans Supabase Authentication avant de lui donner accès'; end if;
  insert into atom_private.profiles(id,name,role,active) values(ident::uuid,trim(p_payload->>'name'),p_payload->>'role',coalesce((p_payload->>'active')::boolean,true))
  on conflict(id) do update set name=excluded.name,role=excluded.role,active=excluded.active;
 elsif p_action='import' then
  if exists(select 1 from atom_private.products) or exists(select 1 from atom_private.orders) or exists(select 1 from atom_private.expenses) then raise exception 'Import initial uniquement : la base doit être vide'; end if;
  j:=p_payload->'data';
  if j->>'export_version' is not null then raise exception 'Cet import accepte uniquement la sauvegarde HTML historique'; end if;
  if jsonb_typeof(j->'products') is distinct from 'array' or jsonb_typeof(j->'orders') is distinct from 'array' or jsonb_typeof(j->'expenses') is distinct from 'array' then raise exception 'Sauvegarde invalide'; end if;
  for item in select value from jsonb_array_elements(j->'products') loop
   insert into atom_private.products(id,name,category,buy,sell,qty,minimum,photo)
   values(item->>'id',item->>'name',coalesce(item->>'cat',''),(item->>'buy')::numeric,(item->>'sell')::numeric,(item->>'qty')::integer,coalesce((item->>'min')::integer,2),coalesce(item->>'photo',''));
   insert into atom_private.movements(product_id,product_name,kind,delta,stock_before,stock_after,reason,actor,actor_name,unit_cost)
   values(item->>'id',item->>'name','opening',(item->>'qty')::integer,0,(item->>'qty')::integer,'Stock initial importé — historique antérieur non reconstituable',u.id,u.name,(item->>'buy')::numeric);
  end loop;
  for item in select value from jsonb_array_elements(j->'orders') loop
   if item->>'status' not in ('Payée','En attente','Annulée') then raise exception 'Statut historique invalide'; end if;
   lines:='[]'; subtotal:=0;
   for result in select value from jsonb_array_elements(item->'items') loop
    if (result->>'qty')::integer<=0 or (result->>'price')::numeric<0 then raise exception 'Ligne historique invalide'; end if;
    ident:=result->>'pid';
    if not exists(select 1 from atom_private.products where id=ident) then
     insert into atom_private.products(id,name,buy,sell,active) values(ident,coalesce(result->>'name','Produit historique'),coalesce((result->>'buy')::numeric,0),(result->>'price')::numeric,false);
    end if;
    select buy into unit_cost from atom_private.products where id=ident;
    lines:=lines||jsonb_build_array(jsonb_build_object('id',ident,'name',result->>'name','qty',(result->>'qty')::integer,'price',(result->>'price')::numeric,'buy',coalesce((result->>'buy')::numeric,unit_cost)));
    subtotal:=subtotal+(result->>'qty')::integer*(result->>'price')::numeric;
   end loop;
   delivery:=coalesce((item->>'delivery')::numeric,0);
   if abs(subtotal+delivery-(item->>'total')::numeric)>0.01 then raise exception 'Total historique incohérent : facture %',item->>'no'; end if;
   stamp:=((item->>'date')||' '||coalesce(nullif(item->>'time',''),'12:00'))::timestamp at time zone 'Indian/Antananarivo';
   insert into atom_private.orders(id,no,created_at,actor,actor_name,client,phone,address,items,subtotal,delivery,total,fulfillment,delivered_at,note,legacy,company)
   values(item->>'id',(item->>'no')::integer,stamp,u.id,coalesce(item->>'by','Import'),coalesce(item->>'client','Client comptoir'),coalesce(item->>'cphone',''),coalesce(item->>'caddr',''),lines,subtotal,delivery,subtotal+delivery,case when item->>'status'='Annulée' then 'cancelled' else 'delivered' end,case when item->>'status'<>'Annulée' then stamp end,'Import historique : livraison supposée, frais inclus dans le paiement total ; contrôler les remises livreur.',true,coalesce(j->'settings','{}'));
   if item->>'status'='Payée' and subtotal+delivery>0 then
    mode:=case item->>'pay' when 'Mvola' then 'MVola' when 'Orange Money' then 'Orange Money' else 'Espèces' end;
    insert into atom_private.payments(order_id,created_at,amount,mode,reference,actor,actor_name) values(item->>'id',(coalesce(nullif(item->>'paidDate',''),item->>'date')||' 12:00')::timestamp at time zone 'Indian/Antananarivo',subtotal+delivery,mode,coalesce(item->>'ref',''),u.id,'Import historique');
   end if;
  end loop;
  for item in select value from jsonb_array_elements(j->'expenses') loop
   mode:=case item->>'mode' when 'Mvola' then 'MVola' when 'Orange Money' then 'Orange Money' else 'Espèces' end;
   insert into atom_private.expenses(id,created_at,label,category,amount,mode,actor,actor_name) values(item->>'id',((item->>'date')||' 12:00')::timestamp at time zone 'Indian/Antananarivo',item->>'label',coalesce(item->>'cat','Autre'),(item->>'amount')::numeric,mode,u.id,'Import historique');
  end loop;
  update atom_private.settings set shop=coalesce(nullif(j#>>'{settings,shop}',''),'ATOM Store'),phone=coalesce(j#>>'{settings,phone}',''),address=coalesce(j#>>'{settings,address}',''),next_no=greatest(coalesce((j#>>'{settings,nextNo}')::integer,1),coalesce((select max(q.no)+1 from atom_private.orders q),1)) where id=true;
  result:=jsonb_build_object('imported',true);
 else raise exception 'Action inconnue'; end if;
 update atom_private.settings set revision=revision+1 where id=true;
 insert into atom_private.requests(id,actor,action,payload,result) values(p_request,u.id,p_action,p_payload,result);
 return result;
end $function$
;
create or replace function public.atom_branding() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('name',coalesce(nullif(documents->>'app_name',''),shop),
 'logo',case when documents->>'logo' like 'brand/%' then documents->>'logo' else '' end,
 'logo_dark',case when documents->>'logo_dark' like 'brand/%' then documents->>'logo_dark' else '' end)
 from atom_private.settings where id=true
$$;
revoke all on function public.atom_branding() from public;
grant execute on function public.atom_branding() to anon,authenticated;
notify pgrst,'reload schema';
commit;
