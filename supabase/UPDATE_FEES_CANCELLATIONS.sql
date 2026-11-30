-- ATOM Store: extra order fees, discounts on online orders, motivated cancellations with refunds,
-- and the data source of the automatic sales analysis. Safe to run more than once.

-- 1. Order columns -----------------------------------------------------------------------------
alter table atom_private.orders add column if not exists fees jsonb not null default '[]'::jsonb;
alter table atom_private.orders add column if not exists cancel_reason text not null default '';
alter table atom_private.orders add column if not exists cancel_category text not null default '';
alter table atom_private.orders add column if not exists cancelled_by text not null default '';
alter table atom_private.orders add column if not exists refunded numeric(16,2) not null default 0;
alter table atom_private.orders add column if not exists refund_mode text not null default '';

-- Older cancellations kept their reason in the note: expose it in the new column.
update atom_private.orders
set cancel_reason=trim(substring(note from position('Annulation : ' in note)+13)),cancel_category='Autre'
where fulfillment='cancelled' and cancel_reason='' and position('Annulation : ' in note)>0;

-- 2. Cancellation: reason category, chosen refund amount (0 to amount paid), refund trace -------
do $patch$
declare d text;
begin
 d:=pg_get_functiondef('atom_private.mutate(text,jsonb,uuid)'::regprocedure);
 if position('cancel_category' in d)=0 then
  if position('if paid>0 then insert into atom_private.payments(order_id,amount,mode,reference,actor,actor_name) values(o.id,-paid,' in d)=0
     or position('update atom_private.orders set fulfillment=''cancelled'',cancelled_at=now(),' in d)=0 then
   raise exception 'mutate: anchors not found';
  end if;
  d:=replace(d,'if paid>0 then insert into atom_private.payments(order_id,amount,mode,reference,actor,actor_name) values(o.id,-paid,',
   'amount:=round(coalesce(nullif(p_payload->>''refund'','''')::numeric,paid),2);
   if amount<0 or amount>paid then raise exception ''Montant remboursé invalide (0 à %)'',paid; end if;
   if amount>0 then insert into atom_private.payments(order_id,amount,mode,reference,actor,actor_name) values(o.id,-amount,');
  d:=replace(d,'update atom_private.orders set fulfillment=''cancelled'',cancelled_at=now(),',
   'update atom_private.orders set fulfillment=''cancelled'',cancelled_at=now(),cancel_reason=why,cancel_category=left(coalesce(nullif(trim(p_payload->>''category''),''''),''Autre''),60),cancelled_by=u.name,refunded=amount,refund_mode=case when amount>0 then coalesce(p_payload->>''mode'','''') else '''' end,');
  execute d;
 end if;
end $patch$;

-- 3. Online orders: itemised fees (transport, packaging…) summed into the delivery amount -------
do $patch$
declare d text;
begin
 d:=pg_get_functiondef('atom_private.delivery_action(text,jsonb,uuid)'::regprocedure);
 if position('fee_list' in d)=0 then
  if position('result:=atom_private.mutate(''sale'',(p_payload-''parcel''-''region''-''transporter'')||jsonb_build_object(''distribution'',''delivery''),p_request);' in d)=0
     or position('transporter=left(trim(coalesce(p_payload->>''transporter'','''')),120)' in d)=0
     or position('mine boolean; manager boolean;' in d)=0 then
   raise exception 'delivery_action: anchors not found';
  end if;
  d:=replace(d,'mine boolean; manager boolean;','mine boolean; manager boolean; fee_list jsonb := ''[]''; fee_total numeric := 0; fee jsonb;');
  d:=replace(d,'result:=atom_private.mutate(''sale'',(p_payload-''parcel''-''region''-''transporter'')||jsonb_build_object(''distribution'',''delivery''),p_request);',
   'if jsonb_typeof(p_payload->''fees'')=''array'' then
   if jsonb_array_length(p_payload->''fees'')>10 then raise exception ''10 frais maximum''; end if;
   for fee in select value from jsonb_array_elements(p_payload->''fees'') loop
    if length(trim(coalesce(fee->>''label'','''')))<2 or (fee->>''amount'')::numeric is null or (fee->>''amount'')::numeric<0 or (fee->>''amount'')::numeric>999999999 then raise exception ''Frais invalide''; end if;
    if (fee->>''amount'')::numeric>0 then
     fee_list:=fee_list||jsonb_build_array(jsonb_build_object(''label'',left(trim(fee->>''label''),60),''amount'',round((fee->>''amount'')::numeric,2)));
     fee_total:=fee_total+round((fee->>''amount'')::numeric,2);
    end if;
   end loop;
   p_payload:=p_payload||jsonb_build_object(''delivery'',fee_total);
  end if;
  result:=atom_private.mutate(''sale'',(p_payload-''parcel''-''region''-''transporter''-''fees'')||jsonb_build_object(''distribution'',''delivery''),p_request);');
  d:=replace(d,'transporter=left(trim(coalesce(p_payload->>''transporter'','''')),120)',
   'transporter=left(trim(coalesce(p_payload->>''transporter'','''')),120),fees=case when jsonb_typeof(p_payload->''fees'')=''array'' then fee_list else fees end');
  execute d;
 end if;
end $patch$;

-- 4. Automatic sales analysis: orders of the period with payments, refunds and delivery history --
create or replace function atom_private.sales_audit(p_days integer default 90) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare u atom_private.profiles; since timestamptz;
begin
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null or u.role<>'admin' then raise exception 'Administrateur requis'; end if;
 if p_days is null or p_days<7 or p_days>365 then raise exception 'Période invalide'; end if;
 since:=now()-make_interval(days=>p_days*2);
 return jsonb_build_object(
  'days',p_days,'now',now(),
  'orders',coalesce((select jsonb_agg(jsonb_build_object(
    'id',o.id,'no',o.no,'created_at',o.created_at,'delivered_at',o.delivered_at,'cancelled_at',o.cancelled_at,
    'client',o.client,'phone',o.phone,'actor_name',o.actor_name,'items',o.items,'subtotal',o.subtotal,'discount',o.discount,
    'delivery',o.delivery,'fees',o.fees,'total',o.total,'fulfillment',o.fulfillment,'distribution',o.distribution,
    'payment_timing',o.payment_timing,'channel',coalesce(o.channel,'pos'),'parcel',coalesce(o.parcel,false),'region',coalesce(o.region,''),
    'courier_name',coalesce(o.courier_name,''),'delivery_status',o.delivery_status,'scheduled_at',o.scheduled_at,
    'assigned_at',o.assigned_at,'shipped_at',o.shipped_at,'eta_at',o.eta_at,'ack_at',o.ack_at,'delivery_log',o.delivery_log,
    'cancel_reason',o.cancel_reason,'cancel_category',o.cancel_category,'cancelled_by',o.cancelled_by,
    'refunded',o.refunded,'refund_mode',o.refund_mode,'note',o.note,
    'paid',coalesce((select sum(amount) from atom_private.payments x where x.order_id=o.id),0)
   ) order by o.created_at desc) from atom_private.orders o where o.created_at>=since),'[]'::jsonb),
  'stock',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'qty',p.qty,'reserved',p.reserved,'minimum',p.minimum,'buy',p.buy,'sell',p.sell))
   from atom_private.products p where p.active),'[]'::jsonb),
  'couriers',coalesce((select jsonb_agg(jsonb_build_object('name',c.name,'cash',atom_private.courier_cash(c.id)))
   from atom_private.profiles c where c.role='livreur'),'[]'::jsonb)
 );
end $$;
create or replace function public.atom_sales_audit(p_days integer default 90) returns jsonb
language sql set search_path to '' as $$ select atom_private.sales_audit(p_days) $$;
revoke all on function atom_private.sales_audit(integer), public.atom_sales_audit(integer) from public, anon;
grant execute on function atom_private.sales_audit(integer), public.atom_sales_audit(integer) to authenticated;

update atom_private.settings set revision=revision+1 where id=true;
