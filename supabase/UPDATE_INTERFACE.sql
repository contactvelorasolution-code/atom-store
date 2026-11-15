-- Existing V1 installation only. Updates dashboard aggregates; preserves data.
begin;
create or replace function atom_private.state(p_export boolean default false, p_order_offset integer default 0, p_movement_offset integer default 0)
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
  'profiles',case when admin then coalesce((select jsonb_agg(to_jsonb(p) order by name) from atom_private.profiles p),'[]'::jsonb) else '[]'::jsonb end,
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

notify pgrst,'reload schema';
commit;
