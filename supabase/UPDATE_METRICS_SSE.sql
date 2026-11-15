-- Additive update: authoritative decimal reports and private change notifications.
begin;
create or replace function atom_private.metrics(p_from date,p_to date,p_detail boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u atom_private.profiles; a timestamptz; b timestamptz; result jsonb;
begin
 select * into u from atom_private.profiles where id=auth.uid() and active;
 if u.id is null then raise exception 'Compte non autorisé'; end if;
 if u.role<>'admin' then raise exception 'Administrateur requis'; end if;
 if p_from is null or p_to is null or p_from>p_to or p_to-p_from>3660 then raise exception 'Période invalide (10 ans maximum)'; end if;
 perform pg_advisory_xact_lock_shared(614204,1);
 a:=p_from::timestamp at time zone 'Indian/Antananarivo';
 b:=(p_to+1)::timestamp at time zone 'Indian/Antananarivo';
 with payment_events as (
  select created_at as at,mode,amount from atom_private.payments where created_at>=a and created_at<b
 ), expense_events as (
  select created_at as at,mode,category,amount from atom_private.expenses where created_at>=a and created_at<b
  union all
  select voided_at,mode,category,-amount from atom_private.expenses where voided and voided_at>=a and voided_at<b
 ), sale_events as (
  select delivered_at as at,subtotal-discount as sales,
   (select coalesce(sum((i->>'buy')::numeric*(i->>'qty')::numeric),0) from jsonb_array_elements(items) i) as cost
  from atom_private.orders where delivered_at>=a and delivered_at<b
  union all
  select cancelled_at,-(subtotal-discount),
   -(select coalesce(sum((i->>'buy')::numeric*(i->>'qty')::numeric),0) from jsonb_array_elements(items) i)
  from atom_private.orders where delivered_at is not null and fulfillment='cancelled' and cancelled_at>=a and cancelled_at<b
 ), series_keys as (
  select generate_series(p_from::timestamp,p_to::timestamp,interval '1 day')::date as bucket_day
 ), grouped_categories as (
  select category,sum(amount) as amount from expense_events group by category having sum(amount)<>0
 ), totals as (
  select (select coalesce(sum(amount),0) from payment_events) incoming,
   (select coalesce(sum(amount),0) from expense_events) outgoing,
   (select coalesce(sum(sales),0) from sale_events) sales,
   (select coalesce(sum(cost),0) from sale_events) cost
 )
 select jsonb_build_object('from',p_from,'to',p_to,'generated_at',now(),
  'incoming',t.incoming,'outgoing',t.outgoing,'net',t.incoming-t.outgoing,
  'sales',t.sales,'cost',t.cost,'margin',t.sales-t.cost,
  'series',coalesce((select jsonb_agg(jsonb_build_object('key',s.bucket_day,
    'incoming',coalesce(p.amount,0),'outgoing',coalesce(e.amount,0)) order by s.bucket_day)
   from series_keys s
   left join (select (at at time zone 'Indian/Antananarivo')::date as bucket_day,sum(amount) amount from payment_events group by 1) p using(bucket_day)
   left join (select (at at time zone 'Indian/Antananarivo')::date as bucket_day,sum(amount) amount from expense_events group by 1) e using(bucket_day)),'[]'::jsonb),
  'categories',coalesce((select jsonb_agg(jsonb_build_object('category',category,'amount',amount) order by amount desc,category) from grouped_categories),'[]'::jsonb),
  'balances',(select jsonb_agg(jsonb_build_object('mode',m.mode,
    'in',coalesce(p.amount,0),'out',coalesce(e.amount,0),'net',coalesce(p.amount,0)-coalesce(e.amount,0)) order by m.ordinality)
   from unnest(array['Espèces','MVola','Orange Money','Airtel Money','Virement']) with ordinality m(mode,ordinality)
   left join (select mode,sum(amount) amount from payment_events group by mode) p using(mode)
   left join (select mode,sum(amount) amount from expense_events group by mode) e using(mode)),
  'payments',case when p_detail then (select coalesce(jsonb_agg(to_jsonb(p) order by created_at desc,id),'[]'::jsonb) from atom_private.payments p where created_at>=a and created_at<b) else '[]'::jsonb end,
  'expenses',case when p_detail then (select coalesce(jsonb_agg(to_jsonb(e) order by created_at desc,id),'[]'::jsonb) from atom_private.expenses e where (created_at>=a and created_at<b) or (voided and voided_at>=a and voided_at<b)) else '[]'::jsonb end
 ) into result from totals t;
 return result;
end $$;
revoke all on function atom_private.metrics(date,date,boolean) from public,anon,authenticated;
grant execute on function atom_private.metrics(date,date,boolean) to authenticated;
create or replace function public.atom_report(p_from date,p_to date)
returns jsonb language sql security invoker set search_path='' as $$ select atom_private.metrics(p_from,p_to,true) $$;
revoke all on function public.atom_report(date,date) from public,anon;
grant execute on function public.atom_report(date,date) to authenticated;

create or replace function atom_private.state_with_metrics(p_export boolean default false,p_order_offset integer default 0,p_movement_offset integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r jsonb; d date:=(now() at time zone 'Indian/Antananarivo')::date; stock jsonb;
begin
 perform pg_advisory_xact_lock_shared(614204,1);
 r:=atom_private.state(p_export,p_order_offset,p_movement_offset);
 select jsonb_build_object('physical',coalesce(sum(qty),0),'reserved',coalesce(sum(reserved),0),
  'available',coalesce(sum(qty-reserved),0),'references',count(*),
  'low',count(*) filter(where qty-reserved<=minimum),
  'health',case when count(*)=0 then null else round(100.0*count(*) filter(where qty-reserved>minimum)/count(*)) end,
  'value',case when r->'me'->>'role'='admin' then coalesce(sum(qty*buy),0) else null end)
 into stock from atom_private.products where active;
 r:=r||jsonb_build_object('stock',stock,'server_day',d);
 if not p_export and r->'me'->>'role'='admin' then
  r:=r||jsonb_build_object('metrics',jsonb_build_object(
   'week',atom_private.metrics(d-6,d),
   'month',atom_private.metrics(date_trunc('month',d)::date,d),
   'year',atom_private.metrics(date_trunc('year',d)::date,d)));
 end if;
 return r;
end $$;
revoke all on function atom_private.state_with_metrics(boolean,integer,integer) from public,anon,authenticated;
grant execute on function atom_private.state_with_metrics(boolean,integer,integer) to authenticated;
create or replace function public.atom_state(p_export boolean default false,p_order_offset integer default 0,p_movement_offset integer default 0)
returns jsonb language sql security invoker set search_path='' as $$ select atom_private.state_with_metrics(p_export,p_order_offset,p_movement_offset) $$;

-- Broadcast only a revision; never rows, costs, personal data or credentials.
create or replace function atom_private.notify_revision() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.revision is distinct from old.revision then
  perform realtime.send(jsonb_build_object('revision',new.revision),'change','atom:store:events',true);
 end if;
 return null;
end $$;
revoke all on function atom_private.notify_revision() from public,anon,authenticated;
create trigger atom_revision_broadcast after update of revision on atom_private.settings
 for each row execute function atom_private.notify_revision();
create policy atom_receive_changes on realtime.messages for select to authenticated
 using (extension='broadcast' and realtime.topic()='atom:store:events' and atom_private.storage_access(false));
notify pgrst,'reload schema';
commit;
