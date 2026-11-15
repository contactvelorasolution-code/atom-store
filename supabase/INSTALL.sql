-- ATOM Store v1. Fresh dedicated Supabase project. Run once in SQL Editor.
-- No public table grants. Authorized RPCs are the only data access path.
begin;
create schema if not exists atom_private;
revoke all on schema atom_private from public, anon, authenticated;
grant usage on schema atom_private to authenticated;

create table atom_private.profiles (
 id uuid primary key references auth.users(id), name text not null check(length(name) between 1 and 100),
 role text not null check(role in ('admin','gestionnaire','vendeur')), active boolean not null default true
);
create table atom_private.settings (
 id boolean primary key default true check(id), shop text not null default 'ATOM Store',
 phone text not null default '', address text not null default '', next_no integer not null default 1 check(next_no>0), revision bigint not null default 0
);
insert into atom_private.settings(id) values(true);
create table atom_private.products (
 id text primary key default gen_random_uuid()::text,
 name text not null check(length(name) between 1 and 200), sku text not null default '', category text not null default '',
 location text not null default '', serial text not null default '', photo text not null default '',
 buy numeric(16,2) not null default 0 check(buy>=0), sell numeric(16,2) not null check(sell>=0),
 qty integer not null default 0 check(qty>=0), reserved integer not null default 0 check(reserved>=0 and reserved<=qty),
 minimum integer not null default 2 check(minimum>=0), active boolean not null default true,
 version integer not null default 1, updated_at timestamptz not null default now(),
 check(serial='' or qty<=1)
);
create unique index products_sku_unique on atom_private.products(lower(sku)) where sku<>'';
create unique index products_serial_unique on atom_private.products(lower(serial)) where serial<>'';
create table atom_private.contacts (
 id text primary key default gen_random_uuid()::text, kind text not null check(kind in ('client','fournisseur')),
 name text not null check(length(name) between 1 and 200), phone text not null default '', address text not null default ''
);
create table atom_private.orders (
 id text primary key default gen_random_uuid()::text, no integer not null unique check(no>0),
 created_at timestamptz not null default now(), actor uuid references auth.users(id), actor_name text not null,
 client text not null, phone text not null default '', address text not null default '',
 items jsonb not null check(jsonb_typeof(items)='array' and jsonb_array_length(items)>0),
 subtotal numeric(16,2) not null check(subtotal>=0), discount numeric(16,2) not null default 0 check(discount>=0 and discount<=subtotal),
 delivery numeric(16,2) not null default 0 check(delivery>=0), total numeric(16,2) not null check(total>=0),
 check(total=subtotal-discount+delivery),
 fulfillment text not null check(fulfillment in ('reserved','delivered','cancelled')),
 delivered_at timestamptz, cancelled_at timestamptz, note text not null default '',
 legacy boolean not null default false, company jsonb not null default '{}'
);
create table atom_private.movements (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 product_id text not null references atom_private.products(id), product_name text not null,
 kind text not null, delta integer not null, stock_before integer not null, stock_after integer not null check(stock_after>=0),
 reason text not null check(length(reason)>0), reference text not null default '',
 actor uuid references auth.users(id), actor_name text not null, unit_cost numeric(16,2), supplier text not null default ''
);
create table atom_private.payments (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 order_id text not null references atom_private.orders(id), amount numeric(16,2) not null check(amount<>0),
 mode text not null check(mode in ('Espèces','MVola','Orange Money','Airtel Money','Virement')),
 reference text not null default '', actor uuid references auth.users(id), actor_name text not null
);
create table atom_private.expenses (
 id text primary key default gen_random_uuid()::text, created_at timestamptz not null default now(),
 label text not null check(length(label)>0), category text not null, beneficiary text not null default '' check(length(beneficiary)<=200), reference text not null default '' check(length(reference)<=100), note text not null default '' check(length(note)<=1000), amount numeric(16,2) not null check(amount>0),
 mode text not null check(mode in ('Espèces','MVola','Orange Money','Airtel Money','Virement')),
 actor uuid references auth.users(id), actor_name text not null, voided boolean not null default false, void_reason text not null default '', voided_at timestamptz
);
create table atom_private.requests (
 id uuid primary key, actor uuid not null, action text not null, payload jsonb not null, result jsonb not null,
 created_at timestamptz not null default now()
);
create index movements_recent on atom_private.movements(created_at desc);
create index movements_product on atom_private.movements(product_id,created_at desc);
create index payments_order on atom_private.payments(order_id);
create index orders_recent on atom_private.orders(created_at desc);
create index expenses_recent on atom_private.expenses(created_at desc);
-- Private tables have RLS and zero direct privileges: only checked private functions use them.
alter table atom_private.profiles enable row level security;
alter table atom_private.settings enable row level security;
alter table atom_private.products enable row level security;
alter table atom_private.contacts enable row level security;
alter table atom_private.orders enable row level security;
alter table atom_private.movements enable row level security;
alter table atom_private.payments enable row level security;
alter table atom_private.expenses enable row level security;
alter table atom_private.requests enable row level security;
revoke all on all tables in schema atom_private from public, anon, authenticated;

create function atom_private.state(p_export boolean default false, p_order_offset integer default 0, p_movement_offset integer default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u atom_private.profiles; result jsonb; admin boolean;
begin
 if auth.uid() is null then raise exception 'Connexion requise'; end if;
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null then raise exception 'Compte non autorisé. Contactez votre administrateur.'; end if;
 admin := u.role='admin';
 if p_export and not admin then raise exception 'Administrateur requis'; end if;
 if p_order_offset<0 or p_movement_offset<0 then raise exception 'Pagination invalide'; end if;
 select jsonb_build_object(
  'me',to_jsonb(u), 'settings',(select to_jsonb(s) from atom_private.settings s),
  'products',coalesce((select jsonb_agg(case when admin then to_jsonb(p) else to_jsonb(p)-'buy' end order by p.name) from atom_private.products p),'[]'::jsonb),
  'contacts',coalesce((select jsonb_agg(to_jsonb(c) order by c.name) from atom_private.contacts c where admin or u.role='gestionnaire' or c.kind='client'),'[]'::jsonb),
  'orders',coalesce((select jsonb_agg(to_jsonb(q)-'items' || jsonb_build_object('items',
   case when admin then q.items else (select jsonb_agg(i-'buy') from jsonb_array_elements(q.items) i) end,
   'paid',coalesce((select sum(amount) from atom_private.payments where order_id=q.id),0)) order by q.created_at desc)
   from (select * from atom_private.orders order by created_at desc,id limit case when p_export then null else 100 end offset case when p_export then 0 else p_order_offset end) q),'[]'::jsonb),
  'order_count',(select count(*) from atom_private.orders),
  'movements',case when u.role='vendeur' then '[]'::jsonb else coalesce((select jsonb_agg(case when admin then to_jsonb(m) else to_jsonb(m)-'unit_cost' end order by m.created_at desc) from
   (select * from atom_private.movements order by created_at desc,id limit case when p_export then null else 100 end offset case when p_export then 0 else p_movement_offset end) m),'[]'::jsonb) end,
  'movement_count',case when u.role='vendeur' then 0 else (select count(*) from atom_private.movements) end,
  'expenses',case when admin then coalesce((select jsonb_agg(to_jsonb(e) order by created_at desc) from atom_private.expenses e),'[]'::jsonb) else '[]'::jsonb end,
  'payments',case when admin then coalesce((select jsonb_agg(to_jsonb(p) order by created_at desc) from atom_private.payments p),'[]'::jsonb) else '[]'::jsonb end,
  'profiles',case when admin then coalesce((select jsonb_agg(to_jsonb(p)||jsonb_build_object('email',au.email) order by p.name) from atom_private.profiles p left join auth.users au on au.id=p.id),'[]'::jsonb) else '[]'::jsonb end,
  'summary',jsonb_build_object(
   'orders_today',(select count(*) from atom_private.orders where fulfillment<>'cancelled' and (created_at at time zone 'Indian/Antananarivo')::date=(now() at time zone 'Indian/Antananarivo')::date),
   'pending',(select count(*) from atom_private.orders where fulfillment='reserved'),
   'receipts_today',case when admin then (select coalesce(sum(amount),0) from atom_private.payments where (created_at at time zone 'Indian/Antananarivo')::date=(now() at time zone 'Indian/Antananarivo')::date) else null end),
  'dashboard',jsonb_build_object(
   'months',(
    with months as (
     select (date_trunc('month',now() at time zone 'Indian/Antananarivo')-interval '11 months'+g*interval '1 month')::date as start
     from generate_series(0,11) g
    )
    select jsonb_agg(jsonb_build_object(
     'month',to_char(m.start,'YYYY-MM'),
     'delivered',coalesce(v.delivered,0),'reserved',coalesce(v.reserved,0),'cancelled',coalesce(v.cancelled,0),
     'sales',case when admin then coalesce((select sum(o.subtotal-o.discount) from atom_private.orders o where o.fulfillment='delivered'
      and o.created_at >= m.start::timestamp at time zone 'Indian/Antananarivo'
      and o.created_at < (m.start+interval '1 month')::timestamp at time zone 'Indian/Antananarivo'),0) else null end
    ) order by m.start)
    from months m left join lateral (
     select sum((i->>'qty')::integer) filter(where o.fulfillment='delivered') as delivered,
      sum((i->>'qty')::integer) filter(where o.fulfillment='reserved') as reserved,
      sum((i->>'qty')::integer) filter(where o.fulfillment='cancelled') as cancelled
     from atom_private.orders o cross join lateral jsonb_array_elements(o.items) i
     where o.created_at >= m.start::timestamp at time zone 'Indian/Antananarivo'
      and o.created_at < (m.start+interval '1 month')::timestamp at time zone 'Indian/Antananarivo'
    ) v on true
   ),
   'product_sales',coalesce((select jsonb_agg(to_jsonb(v)) from (
    select i->>'id' as id,sum((i->>'qty')::integer) as qty
    from atom_private.orders o cross join lateral jsonb_array_elements(o.items) i
    where o.fulfillment='delivered' group by i->>'id'
   ) v),'[]'::jsonb)
  ),
  'export_version',1,'exported_at',now()
 ) into result;
 return result;
end $$;

create function atom_private.mutate(p_action text, p_payload jsonb, p_request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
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
  update atom_private.settings set shop=trim(p_payload->>'shop'),phone=coalesce(p_payload->>'phone',''),address=coalesce(p_payload->>'address','') where id=true;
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
end $$;

create function atom_private.revision() returns bigint language plpgsql security definer set search_path = '' as $$
begin
 if auth.uid() is null or not exists(select 1 from atom_private.profiles where id=auth.uid() and active) then raise exception 'Compte non autorisé'; end if;
 return (select revision from atom_private.settings where id=true);
end $$;

-- Exposed functions are invokers; internal definers authenticate and authorize every call.
create function public.atom_state(p_export boolean default false,p_order_offset integer default 0,p_movement_offset integer default 0)
returns jsonb language sql security invoker set search_path = '' as $$ select atom_private.state(p_export,p_order_offset,p_movement_offset) $$;
create function public.atom_revision() returns bigint language sql security invoker set search_path = '' as $$ select atom_private.revision() $$;
create function public.atom_mutate(p_action text,p_payload jsonb,p_request uuid)
returns jsonb language sql security invoker set search_path = '' as $$ select atom_private.mutate(p_action,p_payload,p_request) $$;
revoke all on all functions in schema atom_private from public,anon,authenticated;
revoke all on function public.atom_state(boolean,integer,integer) from public,anon;
revoke all on function public.atom_mutate(text,jsonb,uuid) from public,anon;
revoke all on function public.atom_revision() from public,anon;
grant execute on function atom_private.state(boolean,integer,integer),atom_private.mutate(text,jsonb,uuid),atom_private.revision() to authenticated;
grant execute on function public.atom_state(boolean,integer,integer),public.atom_mutate(text,jsonb,uuid),public.atom_revision() to authenticated;
notify pgrst,'reload schema';
commit;
