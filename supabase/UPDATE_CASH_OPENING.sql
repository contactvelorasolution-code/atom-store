begin;
create table atom_private.cash_opening(mode text primary key check(mode in ('Espèces','MVola','Orange Money','Airtel Money','Virement')),amount numeric(18,2) not null default 0,as_of timestamptz not null default now(),reason text not null);
alter table atom_private.cash_opening enable row level security;
revoke all on atom_private.cash_opening from public,anon,authenticated;
insert into atom_private.cash_opening(mode,amount,reason) select m,0,'Solde de départ à zéro demandé par le propriétaire ; historique conservé' from unnest(array['Espèces','MVola','Orange Money','Airtel Money','Virement']) m;
create function atom_private.cash_balance() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare r jsonb;
begin
 if not exists(select 1 from atom_private.profiles where id=auth.uid() and active and role='admin') then return null;end if;
 with balances as (
 select o.mode,o.as_of,o.amount
 +coalesce((select sum(p.amount) from atom_private.payments p where p.mode=o.mode and p.created_at>=o.as_of),0)
 -coalesce((select sum(e.amount) from atom_private.expenses e where e.mode=o.mode and e.created_at>=o.as_of),0)
 +coalesce((select sum(e.amount) from atom_private.expenses e where e.mode=o.mode and e.voided and e.voided_at>=o.as_of),0) as balance
 from atom_private.cash_opening o)
 select jsonb_build_object('total',coalesce(sum(balance),0),'as_of',min(as_of),'balances',jsonb_agg(jsonb_build_object('mode',mode,'balance',balance) order by mode)) into r from balances;
 return r;
end $$;
revoke all on function atom_private.cash_balance() from public,anon;
grant execute on function atom_private.cash_balance() to authenticated;
create or replace function public.atom_state(p_export boolean default false,p_order_offset integer default 0,p_movement_offset integer default 0)
returns jsonb language sql security invoker set search_path='' as $$
 select atom_private.state_with_metrics(p_export,p_order_offset,p_movement_offset)||jsonb_build_object('cash',atom_private.cash_balance())
$$;
update atom_private.settings set revision=revision+1 where id=true;
notify pgrst,'reload schema';
commit;
