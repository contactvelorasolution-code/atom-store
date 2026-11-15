begin;
create index if not exists orders_delivered_date on atom_private.orders(delivered_at) where delivered_at is not null;
create index if not exists orders_cancelled_date on atom_private.orders(cancelled_at) where fulfillment='cancelled' and delivered_at is not null;
create index if not exists expenses_voided_date on atom_private.expenses(voided_at) where voided;
create or replace function atom_private.profit_core(p_from date,p_to date,p_detail boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a timestamptz; b timestamptz; result jsonb;
begin
 if not exists(select 1 from atom_private.profiles where id=auth.uid() and active and role='admin') then raise exception 'Administrateur requis'; end if;
 if p_from is null or p_to is null or p_from>p_to or p_to-p_from>3660 then raise exception 'Période invalide'; end if;
 perform pg_advisory_xact_lock_shared(614204,1);
 a:=p_from::timestamp at time zone 'Indian/Antananarivo'; b:=(p_to+1)::timestamp at time zone 'Indian/Antananarivo';
 with order_events as materialized (
  select o.*,o.delivered_at as event_at,1 as direction from atom_private.orders o where o.delivered_at>=a and o.delivered_at<b
  union all
  select o.*,o.cancelled_at,-1 from atom_private.orders o where o.delivered_at is not null and o.fulfillment='cancelled' and o.cancelled_at>=a and o.cancelled_at<b
 ), raw_lines as (
  select o.id,o.direction,o.event_at,o.legacy,o.actor,o.actor_name,o.subtotal,o.discount,o.delivery,
   i.ordinality as ordinal,i.value->>'id' as product_id,i.value->>'name' as product_name,
   (i.value->>'qty')::numeric as qty,(i.value->>'price')::numeric*(i.value->>'qty')::numeric as gross,
   coalesce((i.value->>'buy')::numeric,0)*(i.value->>'qty')::numeric as cost,
   i.value->>'buy' is null as missing_cost,
   coalesce((i.value->>'buy')::numeric,0)=0 as zero_cost
  from order_events o cross join lateral jsonb_array_elements(o.items) with ordinality i(value,ordinality)
 ), allocation as (
  select r.*,case when subtotal>0 then discount*100*gross/subtotal else 0 end as raw_discount_cents from raw_lines r
 ), ranked as (
  select r.*,floor(raw_discount_cents) as base_cents,
   row_number() over(partition by id,direction order by raw_discount_cents-floor(raw_discount_cents) desc,ordinal) as remainder_rank,
   round(discount*100)-sum(floor(raw_discount_cents)) over(partition by id,direction) as remaining_cents
  from allocation r
 ), lines as materialized (
  select r.*,direction*(gross-(base_cents+case when remainder_rank<=remaining_cents then 1 else 0 end)/100) as sales,
   direction*cost as signed_cost,direction*qty as signed_qty
  from ranked r
 ), expenses as materialized (
  select created_at as event_at,category,amount from atom_private.expenses where created_at>=a and created_at<b
  union all
  select voided_at,category,-amount from atom_private.expenses where voided and voided_at>=a and voided_at<b
 ), daily_sales as (
  select (event_at at time zone 'Indian/Antananarivo')::date as day_key,sum(sales) sales,sum(signed_cost) cost from lines group by 1
 ), daily_delivery as (
  select (event_at at time zone 'Indian/Antananarivo')::date as day_key,sum(direction*delivery) as delivery from order_events group by 1
 ), daily_expenses as (
  select (event_at at time zone 'Indian/Antananarivo')::date as day_key,
   coalesce(sum(amount) filter(where lower(trim(category))<>'achat de marchandises'),0) charges,
   coalesce(sum(amount) filter(where lower(trim(category))='achat de marchandises'),0) purchases
  from expenses group by 1
 ), totals as (
  select coalesce(sum(sales),0) sales,coalesce(sum(signed_cost),0) cost,
   coalesce(sum(signed_qty),0) units,count(*) filter(where missing_cost) missing_cost_lines,
   count(*) filter(where zero_cost) zero_cost_lines,
   count(*) filter(where direction=1 and sales-signed_cost<0) below_cost_lines from lines
 ), other_totals as (
  select coalesce(sum(direction*delivery),0) delivery,
   count(*) filter(where direction=1) delivered_orders,count(*) filter(where direction=-1) returned_orders,
   coalesce(sum(subtotal-discount) filter(where direction=1),0) delivered_sales,
   coalesce(sum(subtotal-discount) filter(where direction=-1),0) returned_sales,
   coalesce(sum(discount) filter(where direction=1),0) discounts,
   count(distinct id) filter(where legacy) imported_orders
  from order_events
 ), expense_totals as (
  select coalesce(sum(amount) filter(where lower(trim(category))<>'achat de marchandises'),0) charges,
   coalesce(sum(amount) filter(where lower(trim(category))='achat de marchandises'),0) purchases from expenses
 ), stock_events as (
  select coalesce(sum(delta*unit_cost),0) effect,count(*) filter(where unit_cost is null) missing_cost
  from atom_private.movements where kind in ('out','inventory') and created_at>=a and created_at<b
 ), products as materialized (
  select l.product_id,coalesce(max(p.name),max(l.product_name),'Produit historique') as name,
   coalesce(max(nullif(p.category,'')),'Sans catégorie') as category,
   sum(l.signed_qty) units,sum(l.sales) sales,sum(l.signed_cost) cost,sum(l.sales-l.signed_cost) margin
  from lines l left join atom_private.products p on p.id=l.product_id group by l.product_id
 )
 select jsonb_build_object('from',p_from,'to',p_to,
  'sales',t.sales,'cost',t.cost,'gross_margin',t.sales-t.cost,
  'delivery_income',o.delivery,'revenue',t.sales+o.delivery,
  'charges',e.charges,'purchases',e.purchases,'operating_result',t.sales-t.cost+o.delivery-e.charges,
  'gross_rate',case when t.sales>0 then round(100*(t.sales-t.cost)/t.sales,2) else null end,
  'markup_rate',case when t.cost>0 then round(100*(t.sales-t.cost)/t.cost,2) else null end,
  'operating_rate',case when t.sales+o.delivery>0 then round(100*(t.sales-t.cost+o.delivery-e.charges)/(t.sales+o.delivery),2) else null end,
  'units',t.units,'delivered_orders',o.delivered_orders,'returned_orders',o.returned_orders,
  'delivered_sales',o.delivered_sales,'returned_sales',o.returned_sales,'discounts',o.discounts,
  'average_basket',case when o.delivered_orders>0 then round(o.delivered_sales/o.delivered_orders,2) else null end,
  'stock_effect',s.effect,'stock_missing_cost',s.missing_cost,
  'result_after_stock',case when s.missing_cost=0 then t.sales-t.cost+o.delivery-e.charges+s.effect else null end,
  'below_cost_lines',t.below_cost_lines,'missing_cost_lines',t.missing_cost_lines,'zero_cost_lines',t.zero_cost_lines,'imported_orders',o.imported_orders,
  'series',(select jsonb_agg(jsonb_build_object('key',k.day_key,'sales',coalesce(d.sales,0),'margin',coalesce(d.sales,0)-coalesce(d.cost,0),
   'charges',coalesce(c.charges,0),'result',coalesce(d.sales,0)-coalesce(d.cost,0)+coalesce(f.delivery,0)-coalesce(c.charges,0)) order by k.day_key)
   from (select generate_series(p_from::timestamp,p_to::timestamp,interval '1 day')::date as day_key) k
   left join daily_sales d using(day_key) left join daily_expenses c using(day_key) left join daily_delivery f using(day_key)),
  'products',case when p_detail then coalesce((select jsonb_agg(to_jsonb(p) order by p.margin desc,p.name) from products p),'[]'::jsonb) else '[]'::jsonb end,
  'categories',case when p_detail then coalesce((select jsonb_agg(to_jsonb(c) order by c.margin desc,c.category) from (
   select category,sum(units) units,sum(sales) sales,sum(cost) cost,sum(margin) margin from products group by category) c),'[]'::jsonb) else '[]'::jsonb end,
  'sellers',case when p_detail then coalesce((select jsonb_agg(to_jsonb(v) order by v.margin desc,v.name) from (
   select actor,actor_name as name,sum(direction) as orders,sum(direction*(subtotal-discount)) as sales,
    sum(direction*(subtotal-discount-(select coalesce(sum((i->>'qty')::numeric*coalesce((i->>'buy')::numeric,0)),0) from jsonb_array_elements(items) i))) as margin
   from order_events group by actor,actor_name) v),'[]'::jsonb) else '[]'::jsonb end,
  'charge_categories',coalesce((select jsonb_agg(jsonb_build_object('category',c.category,'amount',c.amount) order by c.amount desc,c.category)
   from (select category,sum(amount) amount from expenses where lower(trim(category))<>'achat de marchandises' group by category having sum(amount)<>0) c),'[]'::jsonb)
 ) into result from totals t cross join other_totals o cross join expense_totals e cross join stock_events s;
 return result;
end $$;
revoke all on function atom_private.profit_core(date,date,boolean) from public,anon,authenticated;
grant execute on function atom_private.profit_core(date,date,boolean) to authenticated;

create or replace function atom_private.profit_report(p_from date,p_to date,p_detail boolean default true)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r jsonb; prev jsonb; cash jsonb; v_position jsonb;
begin
 perform pg_advisory_xact_lock_shared(614204,1);
 r:=atom_private.profit_core(p_from,p_to,p_detail);
 prev:=atom_private.profit_core(p_from-(p_to-p_from+1),p_from-1,false);
 cash:=atom_private.metrics(p_from,p_to,false);
 with paid as (select order_id,sum(amount) amount from atom_private.payments group by order_id)
 select jsonb_build_object(
  'receivables',coalesce(sum(greatest(0,o.total-coalesce(p.amount,0))) filter(where o.fulfillment='delivered'),0),
  'reserved_due',coalesce(sum(greatest(0,o.total-coalesce(p.amount,0))) filter(where o.fulfillment='reserved'),0),
  'advances',coalesce(sum(p.amount) filter(where o.fulfillment='reserved'),0),
  'stock_value',(select coalesce(sum(qty*buy),0) from atom_private.products where active)
 ) into v_position from atom_private.orders o left join paid p on p.order_id=o.id;
 return r||jsonb_build_object('previous',prev,'position',v_position,'incoming',cash->'incoming','outgoing',cash->'outgoing','cash_flow',cash->'net',
  'revision',(select revision from atom_private.settings where id=true),'generated_at',now());
end $$;
revoke all on function atom_private.profit_report(date,date,boolean) from public,anon,authenticated;
grant execute on function atom_private.profit_report(date,date,boolean) to authenticated;
create or replace function public.atom_profit(p_from date,p_to date,p_detail boolean default true)
returns jsonb language sql security invoker set search_path='' as $$ select atom_private.profit_report(p_from,p_to,p_detail) $$;
revoke all on function public.atom_profit(date,date,boolean) from public,anon;
grant execute on function public.atom_profit(date,date,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
