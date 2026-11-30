-- Commandes en ligne, livreurs, colis régionaux (accusé de réception) et encaissements livreurs.
-- Additive migration: existing orders keep their data; delivery orders receive a delivery status.
begin;

-- 1. Driver role -----------------------------------------------------------------------------
alter table atom_private.profiles drop constraint if exists profiles_role_check;
alter table atom_private.profiles add constraint profiles_role_check check (role in ('admin','gestionnaire','vendeur','livreur'));

-- 2. Delivery tracking on orders --------------------------------------------------------------
alter table atom_private.orders
 add column if not exists channel text not null default 'pos',
 add column if not exists delivery_status text,
 add column if not exists parcel boolean not null default false,
 add column if not exists region text not null default '',
 add column if not exists eta_min integer,
 add column if not exists eta_max integer,
 add column if not exists courier_id uuid,
 add column if not exists courier_name text not null default '',
 add column if not exists assigned_at timestamptz,
 add column if not exists started_at timestamptz,
 add column if not exists shipped_at timestamptz,
 add column if not exists eta_at timestamptz,
 add column if not exists transporter text not null default '',
 add column if not exists tracking text not null default '',
 add column if not exists status_reason text not null default '',
 add column if not exists ack_at timestamptz,
 add column if not exists ack_name text not null default '',
 add column if not exists ack_note text not null default '',
 add column if not exists delivery_log jsonb not null default '[]'::jsonb;
alter table atom_private.orders drop constraint if exists orders_channel_check;
alter table atom_private.orders add constraint orders_channel_check check (channel in ('pos','online'));
alter table atom_private.orders drop constraint if exists orders_delivery_status_check;
alter table atom_private.orders add constraint orders_delivery_status_check check (delivery_status is null or delivery_status in ('to_assign','assigned','in_progress','postponed','failed','shipped','delivered','cancelled'));
create index if not exists orders_delivery_open on atom_private.orders(delivery_status) where distribution='delivery';
create index if not exists orders_courier on atom_private.orders(courier_id) where courier_id is not null;

update atom_private.orders set delivery_status=case fulfillment when 'reserved' then 'to_assign' when 'delivered' then 'delivered' else 'cancelled' end
 where distribution='delivery' and delivery_status is null;

-- Keeps the delivery status aligned when the sale engine delivers or cancels an order.
create or replace function atom_private.order_delivery_sync() returns trigger language plpgsql set search_path to '' as $$
begin
 if new.distribution='delivery' and new.delivery_status is null then
  new.delivery_status:=case new.fulfillment when 'reserved' then 'to_assign' when 'delivered' then 'delivered' else 'cancelled' end;
 end if;
 if tg_op='UPDATE' and new.distribution='delivery' and new.fulfillment is distinct from old.fulfillment then
  new.delivery_status:=case new.fulfillment when 'delivered' then 'delivered' when 'cancelled' then 'cancelled' else new.delivery_status end;
  new.delivery_log:=new.delivery_log||jsonb_build_array(jsonb_build_object('at',now(),'status',new.delivery_status,
   'by',coalesce((select name from atom_private.profiles where id=auth.uid()),'')));
 end if;
 return new;
end $$;
drop trigger if exists order_delivery_sync on atom_private.orders;
create trigger order_delivery_sync before insert or update on atom_private.orders for each row execute function atom_private.order_delivery_sync();

-- 3. Regions (estimated transit from Antananarivo, in days) -----------------------------------
create table if not exists atom_private.regions (
 name text primary key, hub text not null, min_days integer not null check(min_days>=0), max_days integer not null, sort integer not null default 0,
 check(max_days>=min_days)
);
alter table atom_private.regions enable row level security;
insert into atom_private.regions(name,hub,min_days,max_days,sort) values
 ('Analamanga','Antananarivo',0,1,1),('Itasy','Miarinarivo',1,1,2),('Vakinankaratra','Antsirabe',1,1,3),
 ('Bongolava','Tsiroanomandidy',1,2,4),('Alaotra-Mangoro','Ambatondrazaka',1,2,5),('Atsinanana','Toamasina',1,2,6),
 ('Amoron''i Mania','Ambositra',1,2,7),('Haute Matsiatra','Fianarantsoa',1,2,8),('Boeny','Mahajanga',1,2,9),
 ('Betsiboka','Maevatanana',1,2,10),('Analanjirofo','Fénérive-Est',2,3,11),('Vatovavy','Mananjary',2,3,12),
 ('Fitovinany','Manakara',2,3,13),('Ihorombe','Ihosy',2,3,14),('Menabe','Morondava',2,3,15),
 ('Sofia','Antsohihy',2,4,16),('Atsimo-Andrefana','Toliara',2,4,17),('Atsimo-Atsinanana','Farafangana',3,4,18),
 ('Diana','Antsiranana',3,5,19),('Melaky','Maintirano',3,6,20),('Androy','Ambovombe',4,6,21),
 ('Anosy','Taolagnaro',4,6,22),('Sava','Sambava',4,7,23)
on conflict(name) do nothing;

-- 4. Cash handed over by drivers --------------------------------------------------------------
create table if not exists atom_private.courier_remittances (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 courier_id uuid not null, courier_name text not null, amount numeric(16,2) not null check(amount>0),
 note text not null default '', actor uuid not null, actor_name text not null
);
alter table atom_private.courier_remittances enable row level security;

-- Cash (Espèces) collected by a driver at delivery, minus what was handed over (oldest first).
create or replace function atom_private.courier_cash(p_courier uuid) returns jsonb language sql stable security definer set search_path to '' as $$
 with c as (
  select p.created_at,p.amount,o.no,o.client,sum(p.amount) over(order by p.created_at,p.id) running
  from atom_private.payments p join atom_private.orders o on o.id=p.order_id
  where p.actor=p_courier and p.mode='Espèces' and p.amount>0
 ), r as (select coalesce(sum(amount),0) remitted, max(created_at) last_at from atom_private.courier_remittances where courier_id=p_courier)
 select jsonb_build_object(
  'collected',coalesce((select sum(amount) from c),0),
  'remitted',r.remitted,
  'due',greatest(0,coalesce((select sum(amount) from c),0)-r.remitted),
  'last_remittance',r.last_at,
  'oldest_due',(select min(created_at) from c where running>r.remitted),
  'open_items',coalesce((select jsonb_agg(jsonb_build_object('at',created_at,'no',no,'client',client,'amount',amount) order by created_at) from c where running>r.remitted),'[]'::jsonb)
 ) from r
$$;

-- 5. Delivery workflow ------------------------------------------------------------------------
create or replace function atom_private.delivery_action(p_action text, p_payload jsonb, p_request uuid) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
 u atom_private.profiles; o atom_private.orders; r atom_private.regions; c atom_private.profiles; old_request atom_private.requests;
 result jsonb := '{}'; why text; stamp timestamptz; amount numeric; status text; mine boolean; manager boolean;
begin
 if auth.uid() is null or p_request is null or jsonb_typeof(p_payload) is distinct from 'object' then raise exception 'Requête invalide'; end if;
 perform pg_advisory_xact_lock(614204,1);
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null then raise exception 'Compte non autorisé'; end if;
 manager := u.role in ('admin','gestionnaire');

 -- Online order: created by the sale engine (stock reservation, numbering, payment, idempotency).
 if p_action='online_order' then
  if u.role='livreur' then raise exception 'Accès réservé à l’équipe boutique'; end if;
  if coalesce((p_payload->>'parcel')::boolean,false) then
   select * into r from atom_private.regions where name=p_payload->>'region';
   if r.name is null then raise exception 'Choisissez la région de destination du colis'; end if;
  end if;
  result:=atom_private.mutate('sale',(p_payload-'parcel'-'region'-'transporter')||jsonb_build_object('distribution','delivery'),p_request);
  update atom_private.orders set channel='online',parcel=r.name is not null,region=coalesce(r.name,''),eta_min=r.min_days,eta_max=r.max_days,
   transporter=left(trim(coalesce(p_payload->>'transporter','')),120)
  where id=result->>'id';
  return result;
 end if;

 -- Completion: stock leaves the shop through the sale engine.
 if p_action in ('deliver','acknowledge') then
  select * into old_request from atom_private.requests where id=p_request;
  if found then
   if old_request.actor<>u.id then raise exception 'Identifiant de requête déjà utilisé'; end if;
   return old_request.result;
  end if;
  select * into o from atom_private.orders where id=p_payload->>'id' for update;
  if o.id is null or o.distribution<>'delivery' then raise exception 'Livraison introuvable'; end if;
  if o.fulfillment<>'reserved' then raise exception 'Livraison déjà clôturée'; end if;
  if p_action='deliver' then
   if o.parcel then raise exception 'Colis régional : la réception se valide par l’accusé de réception'; end if;
   if u.role='livreur' and (o.courier_id is distinct from u.id or o.delivery_status not in ('assigned','in_progress','postponed')) then raise exception 'Livraison non assignée à votre compte'; end if;
  else
   if u.role<>'admin' then raise exception 'Administrateur requis pour l’accusé de réception'; end if;
   if not o.parcel then raise exception 'Accusé réservé aux colis régionaux'; end if;
   if o.delivery_status not in ('shipped','in_progress','assigned') then raise exception 'Le colis doit d’abord être expédié'; end if;
   update atom_private.orders set ack_at=now(),ack_name=u.name,ack_note=left(trim(coalesce(p_payload->>'note','')),300) where id=o.id;
  end if;
  return atom_private.mutate('deliver',jsonb_build_object('id',o.id,'amount',coalesce(nullif(p_payload->>'amount',''),'0'),
   'mode',coalesce(p_payload->>'mode',''),'reference',left(coalesce(p_payload->>'reference',''),120)),p_request);
 end if;

 select * into old_request from atom_private.requests where id=p_request;
 if found then
  if old_request.actor<>u.id or old_request.action<>'delivery_'||p_action or old_request.payload<>p_payload then raise exception 'Identifiant de requête déjà utilisé'; end if;
  return old_request.result;
 end if;

 if p_action='remit' then
  if u.role<>'admin' then raise exception 'Administrateur requis'; end if;
  select * into c from atom_private.profiles where id=(p_payload->>'courier_id')::uuid and role='livreur';
  if c.id is null then raise exception 'Livreur introuvable'; end if;
  amount:=round((p_payload->>'amount')::numeric,2);
  if amount is null or amount<=0 or amount>(atom_private.courier_cash(c.id)->>'due')::numeric then raise exception 'Montant supérieur à la somme due par le livreur'; end if;
  insert into atom_private.courier_remittances(courier_id,courier_name,amount,note,actor,actor_name)
  values(c.id,c.name,amount,left(trim(coalesce(p_payload->>'note','')),300),u.id,u.name);
 else
  select * into o from atom_private.orders where id=p_payload->>'id' for update;
  if o.id is null or o.distribution<>'delivery' then raise exception 'Livraison introuvable'; end if;
  if o.fulfillment<>'reserved' then raise exception 'Livraison déjà clôturée'; end if;
  mine := o.courier_id is not distinct from u.id;
  why := left(trim(coalesce(p_payload->>'reason','')),300);
  if p_action='assign' then
   if not manager then raise exception 'Administrateur requis'; end if;
   select * into c from atom_private.profiles where id=(p_payload->>'courier_id')::uuid and role='livreur' and active;
   if c.id is null then raise exception 'Choisissez un livreur actif'; end if;
   status:='assigned';
   update atom_private.orders set courier_id=c.id,courier_name=c.name,assigned_at=now(),delivery_status=status,status_reason='' where id=o.id;
   why:='Assignée à '||c.name;
  elsif p_action='unassign' then
   if not manager then raise exception 'Administrateur requis'; end if;
   status:='to_assign';
   update atom_private.orders set courier_id=null,courier_name='',assigned_at=null,started_at=null,delivery_status=status where id=o.id;
  else
   if not (mine or manager) then raise exception 'Livraison non assignée à votre compte'; end if;
   if p_action='start' then
    if o.courier_id is null then raise exception 'Assignez d’abord un livreur'; end if;
    if o.delivery_status not in ('assigned','postponed') then raise exception 'Statut incompatible'; end if;
    status:='in_progress';
    update atom_private.orders set started_at=now(),delivery_status=status where id=o.id;
   elsif p_action='postpone' then
    stamp:=nullif(p_payload->>'scheduled_at','')::timestamptz;
    if stamp is null or stamp<now()-interval '10 minutes' then raise exception 'Choisissez une nouvelle date à venir'; end if;
    status:='postponed';
    update atom_private.orders set scheduled_at=stamp,delivery_status=status,status_reason=why where id=o.id;
    why:='Reportée au '||to_char(stamp at time zone 'Indian/Antananarivo','DD/MM/YYYY HH24:MI')||case when why<>'' then ' · '||why else '' end;
   elsif p_action='fail' then
    if length(why)<3 then raise exception 'Le motif d’annulation est obligatoire'; end if;
    status:='failed';
    update atom_private.orders set delivery_status=status,status_reason=why where id=o.id;
   elsif p_action='ship' then
    if not o.parcel then raise exception 'Expédition réservée aux colis régionaux'; end if;
    if o.delivery_status not in ('to_assign','assigned','in_progress','postponed') then raise exception 'Statut incompatible'; end if;
    if length(trim(coalesce(p_payload->>'transporter','')))<2 then raise exception 'Indiquez le transporteur'; end if;
    status:='shipped';
    update atom_private.orders set shipped_at=now(),eta_at=now()+make_interval(days=>coalesce(o.eta_max,3)),delivery_status=status,
     transporter=left(trim(p_payload->>'transporter'),120),tracking=left(trim(coalesce(p_payload->>'tracking','')),120) where id=o.id;
    why:='Expédié via '||trim(p_payload->>'transporter')||case when trim(coalesce(p_payload->>'tracking',''))<>'' then ' · réf. '||trim(p_payload->>'tracking') else '' end;
   else raise exception 'Action inconnue'; end if;
  end if;
  update atom_private.orders set delivery_log=delivery_log||jsonb_build_array(jsonb_build_object('at',now(),'status',status,'by',u.name,'note',why)) where id=o.id;
 end if;
 update atom_private.settings set revision=revision+1 where id=true;
 insert into atom_private.requests(id,actor,action,payload,result) values(p_request,u.id,'delivery_'||p_action,p_payload,result);
 return result;
end $$;

-- Board: everything the delivery pages need, scoped by role.
create or replace function atom_private.delivery_board() returns jsonb language plpgsql security definer set search_path to '' as $$
declare u atom_private.profiles; admin boolean; courier boolean;
begin
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null then raise exception 'Compte non autorisé'; end if;
 admin := u.role='admin'; courier := u.role='livreur';
 perform pg_advisory_xact_lock_shared(614204,1);
 return jsonb_build_object(
  'now',now(),
  'orders',coalesce((select jsonb_agg((to_jsonb(o)-'items'-'company')||jsonb_build_object(
    'items',(select jsonb_agg(i-'buy') from jsonb_array_elements(o.items) i),
    'paid',coalesce((select sum(amount) from atom_private.payments where order_id=o.id),0)) order by coalesce(o.scheduled_at,o.created_at),o.no)
   from (select * from atom_private.orders o where o.distribution='delivery' and
     (case when courier then o.courier_id=u.id else true end) and
     (o.fulfillment='reserved' or coalesce(o.delivered_at,o.cancelled_at,o.created_at)>now()-interval '30 days')
    order by o.created_at desc limit 400) o),'[]'::jsonb),
  'couriers',case when courier then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'active',p.active,
    'open',(select count(*) from atom_private.orders x where x.courier_id=p.id and x.fulfillment='reserved'),
    'cash',case when admin then atom_private.courier_cash(p.id) else null end) order by p.name)
   from atom_private.profiles p where p.role='livreur'),'[]'::jsonb) end,
  'my_cash',case when courier then atom_private.courier_cash(u.id) else null end,
  'remittances',case when admin then coalesce((select jsonb_agg(to_jsonb(m) order by m.created_at desc) from
    (select * from atom_private.courier_remittances order by created_at desc limit 50) m),'[]'::jsonb) else '[]'::jsonb end,
  'regions',coalesce((select jsonb_agg(jsonb_build_object('name',name,'hub',hub,'min',min_days,'max',max_days) order by sort) from atom_private.regions),'[]'::jsonb)
 );
end $$;

create or replace function public.atom_delivery(p_action text, p_payload jsonb, p_request uuid) returns jsonb language sql set search_path to '' as $$ select atom_private.delivery_action(p_action,p_payload,p_request) $$;
create or replace function public.atom_delivery_board() returns jsonb language sql set search_path to '' as $$ select atom_private.delivery_board() $$;
revoke all on function atom_private.delivery_action(text,jsonb,uuid), atom_private.delivery_board(), atom_private.courier_cash(uuid), atom_private.order_delivery_sync() from public, anon;
revoke all on function public.atom_delivery(text,jsonb,uuid), public.atom_delivery_board() from public, anon;
grant execute on function atom_private.delivery_action(text,jsonb,uuid), atom_private.delivery_board(), atom_private.courier_cash(uuid) to authenticated;
grant execute on function public.atom_delivery(text,jsonb,uuid), public.atom_delivery_board() to authenticated;

-- 6. Targeted patches of existing functions (each anchor must exist exactly once) ------------
do $patch$
declare d text;
 procedure_patch text;
begin
 -- Sale engine: drivers may only complete their own home deliveries; delivery time becomes optional; driver role accepted.
 d:=pg_get_functiondef('atom_private.mutate(text,jsonb,uuid)'::regprocedure);
 if position('''livreur''' in d)=0 then
  if (length(d)-length(replace(d,'and u.role<>''admin'' then raise exception ''Administrateur requis''; end if;','')))/length('and u.role<>''admin'' then raise exception ''Administrateur requis''; end if;')<>1 then raise exception 'mutate anchor 1'; end if;
  d:=replace(d,'and u.role<>''admin'' then raise exception ''Administrateur requis''; end if;',
   'and u.role<>''admin'' then raise exception ''Administrateur requis''; end if;
 if u.role=''livreur'' and (p_action<>''deliver'' or not exists(select 1 from atom_private.orders x where x.id=p_payload->>''id'' and x.courier_id=u.id and not x.parcel)) then raise exception ''Action réservée à l’équipe boutique''; end if;');
  if position(' or nullif(p_payload->>''scheduled_at'','''') is null) then raise exception ''Client, téléphone, adresse et date/heure requis''' in d)=0 then raise exception 'mutate anchor 2'; end if;
  d:=replace(d,' or nullif(p_payload->>''scheduled_at'','''') is null) then raise exception ''Client, téléphone, adresse et date/heure requis''',') then raise exception ''Client, téléphone et adresse requis''');
  if position('if p_payload->>''role'' not in (''admin'',''gestionnaire'',''vendeur'')' in d)=0 then raise exception 'mutate anchor 3'; end if;
  d:=replace(d,'if p_payload->>''role'' not in (''admin'',''gestionnaire'',''vendeur'')','if p_payload->>''role'' not in (''admin'',''gestionnaire'',''vendeur'',''livreur'')');
  execute d;
 end if;

 -- State: drivers receive no catalogue, customer, sales or cash data.
 d:=pg_get_functiondef('atom_private.state(boolean,integer,integer)'::regprocedure);
 if position('''livreur''' in d)=0 then
  if position(' admin := u.role=''admin'';' in d)=0 then raise exception 'state anchor'; end if;
  d:=replace(d,' admin := u.role=''admin'';',' if u.role=''livreur'' then
  return jsonb_build_object(''me'',to_jsonb(u),''settings'',(select to_jsonb(s) from atom_private.settings s),''products'',''[]''::jsonb,''contacts'',''[]''::jsonb,
   ''orders'',''[]''::jsonb,''order_count'',0,''movements'',''[]''::jsonb,''movement_count'',0,''expenses'',''[]''::jsonb,''payments'',''[]''::jsonb,
   ''profiles'',''[]''::jsonb,''summary'',''{}''::jsonb,''dashboard'',jsonb_build_object(''months'',''[]''::jsonb,''product_sales'',''[]''::jsonb),''export_version'',1,''exported_at'',now());
 end if;
 admin := u.role=''admin'';');
  execute d;
 end if;

 -- Sales and legacy delivery lists: shop team only.
 foreach procedure_patch in array array['atom_private.sales(text,text,date,date,integer,text)','atom_private.deliveries(text,text,date,date,integer,text)'] loop
  d:=pg_get_functiondef(procedure_patch::regprocedure);
  if position('''livreur''' in d)=0 then
   if position('if u.id is null then raise exception ''Compte non autorisé''; end if;' in d)=0 then raise exception 'list anchor %',procedure_patch; end if;
   d:=replace(d,'if u.id is null then raise exception ''Compte non autorisé''; end if;','if u.id is null then raise exception ''Compte non autorisé''; end if;
 if u.role=''livreur'' then raise exception ''Accès réservé à l’équipe boutique''; end if;');
   execute d;
  end if;
 end loop;

 -- Team accounts created by an administrator may be drivers.
 d:=pg_get_functiondef('atom_private.team_account(text,uuid,text,text,text,uuid,uuid)'::regprocedure);
 if position('''livreur''' in d)=0 then
  if position('p_role not in (''admin'',''gestionnaire'',''vendeur'')' in d)=0 then raise exception 'team anchor'; end if;
  d:=replace(d,'p_role not in (''admin'',''gestionnaire'',''vendeur'')','p_role not in (''admin'',''gestionnaire'',''vendeur'',''livreur'')');
  execute d;
 end if;
end $patch$;

update atom_private.settings set revision=revision+1 where id=true;
notify pgrst, 'reload schema';
commit;
