-- Complete searchable sales history, preserving the existing role model.
begin;
create or replace function atom_private.sales(p_query text default '',p_status text default 'all',p_from date default null,p_to date default null,p_offset integer default 0,p_id text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u atom_private.profiles; result jsonb;
begin
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null then raise exception 'Compte non autorisé'; end if;
 if p_offset is null or p_offset<0 or length(coalesce(p_query,''))>200 or p_status is null or p_status not in ('all','reserved','delivered','cancelled','unpaid') or (p_from is not null and p_to is not null and p_from>p_to) then raise exception 'Filtres de ventes invalides'; end if;
 perform pg_advisory_xact_lock_shared(614204,1);
 with candidates as materialized (
  select o.* from atom_private.orders o where
   (p_id is null or o.id=p_id) and
   (p_id is not null or (
    (p_from is null or o.created_at>=p_from::timestamp at time zone 'Indian/Antananarivo') and
    (p_to is null or o.created_at<(p_to+1)::timestamp at time zone 'Indian/Antananarivo') and
    (coalesce(trim(p_query),'')='' or position(lower(trim(p_query)) in lower('F-'||lpad(o.no::text,greatest(4,length(o.no::text)),'0')||' '||o.client||' '||o.phone||' '||coalesce(o.actor_name,'')))>0)
   ))
 ), matched as materialized (
  select o.*,coalesce(p.paid,0) paid from candidates o
  left join lateral (select sum(amount) paid from atom_private.payments where order_id=o.id) p on true
  where p_id is not null or p_status='all' or (p_status='unpaid' and o.fulfillment<>'cancelled' and coalesce(p.paid,0)<o.total) or o.fulfillment=p_status
 ), paged as (
  select * from matched order by created_at desc,id desc limit 100 offset p_offset
 )
 select jsonb_build_object(
  'count',(select count(*) from matched),
  'active_total',(select coalesce(sum(total) filter(where fulfillment<>'cancelled'),0) from matched),
  'paid',(select coalesce(sum(paid),0) from matched),
  'due',(select coalesce(sum(greatest(0,total-paid)) filter(where fulfillment<>'cancelled'),0) from matched),
  'revision',(select revision from atom_private.settings where id=true),
  'orders',coalesce((select jsonb_agg(
   (to_jsonb(o)-'items')||jsonb_build_object('items',case when u.role='admin' then o.items else (select jsonb_agg(i-'buy') from jsonb_array_elements(o.items) i) end,
   'payment_history',case when p_id is not null then (select coalesce(jsonb_agg(jsonb_build_object('date',p.created_at,'mode',p.mode,'amount',p.amount,'reference',p.reference) order by p.created_at,p.id),'[]'::jsonb) from atom_private.payments p where p.order_id=o.id) else '[]'::jsonb end)
   order by o.created_at desc,o.id desc) from paged o),'[]'::jsonb)
 ) into result;
 return result;
end $$;
revoke all on function atom_private.sales(text,text,date,date,integer,text) from public,anon,authenticated;
grant execute on function atom_private.sales(text,text,date,date,integer,text) to authenticated;
create or replace function public.atom_sales(p_query text default '',p_status text default 'all',p_from date default null,p_to date default null,p_offset integer default 0,p_id text default null)
returns jsonb language sql security invoker set search_path='' as $$ select atom_private.sales(p_query,p_status,p_from,p_to,p_offset,p_id) $$;
revoke all on function public.atom_sales(text,text,date,date,integer,text) from public,anon;
grant execute on function public.atom_sales(text,text,date,date,integer,text) to authenticated;
notify pgrst,'reload schema';
commit;
