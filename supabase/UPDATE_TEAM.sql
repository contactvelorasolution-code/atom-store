-- ATOM Store 1.2: administrator-managed accounts. No existing account is changed.
begin;
create table atom_private.team_audit (
 request_id uuid primary key, actor uuid not null references auth.users(id), user_id uuid not null references auth.users(id),
 email text not null, display_name text not null, role text not null check(role in ('admin','gestionnaire','vendeur')),
 created_at timestamptz not null default now()
);
alter table atom_private.team_audit enable row level security;
revoke all on atom_private.team_audit from public,anon,authenticated;
create function atom_private.team_authorized() returns boolean language plpgsql security definer set search_path='' as $$
begin
 return auth.uid() is not null and exists(select 1 from atom_private.profiles where id=auth.uid() and role='admin' and active);
end $$;
create function public.atom_team_authorized() returns boolean language sql security invoker set search_path='' as $$select atom_private.team_authorized()$$;
revoke all on function atom_private.team_authorized(),public.atom_team_authorized() from public,anon;
grant execute on function atom_private.team_authorized(),public.atom_team_authorized() to authenticated;

-- Service-only boundary: browser users cannot call this provisioning function.
create function atom_private.team_account(p_action text,p_actor uuid,p_email text,p_name text,p_role text,p_request uuid,p_user uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare target auth.users; previous atom_private.team_audit;
begin
 if (auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'Accès serveur requis'; end if;
 if p_actor is null or not exists(select 1 from atom_private.profiles where id=p_actor and role='admin' and active) then raise exception 'Administrateur actif requis'; end if;
 if p_request is null or p_email is null or length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(trim(coalesce(p_name,''))) not between 1 and 100 or p_role not in ('admin','gestionnaire','vendeur') or p_role is null then raise exception 'Informations de compte invalides'; end if;
 perform pg_advisory_xact_lock(614204,1);
 select * into previous from atom_private.team_audit where request_id=p_request;
 if found then
  if previous.actor<>p_actor or previous.email<>lower(trim(p_email)) or previous.display_name<>trim(p_name) or previous.role<>p_role then raise exception 'Cette requête a déjà été utilisée'; end if;
  return jsonb_build_object('id',previous.user_id,'complete',true,'email',previous.email);
 end if;
 if (select count(*) from atom_private.team_audit where actor=p_actor and created_at>now()-interval '1 hour')>=20 then raise exception 'Limite de création atteinte. Réessayez plus tard.'; end if;
 select * into target from auth.users where lower(email)=lower(trim(p_email));
 if target.id is not null then
  if target.raw_app_meta_data->>'atom_request' is distinct from p_request::text or target.raw_app_meta_data->>'atom_actor' is distinct from p_actor::text or target.raw_app_meta_data->>'atom_name' is distinct from trim(p_name) or target.raw_app_meta_data->>'atom_role' is distinct from p_role then
   raise exception 'Cette adresse possède déjà un compte. Utilisez l’autorisation d’un compte existant.';
  end if;
 end if;
 if p_action='lookup' then return jsonb_build_object('id',target.id,'complete',false); end if;
 if p_action<>'finish' or target.id is null or target.id is distinct from p_user or target.email_confirmed_at is null then raise exception 'Création du compte non confirmée'; end if;
 insert into atom_private.profiles(id,name,role,active) values(target.id,trim(p_name),p_role,true) on conflict(id) do nothing;
 insert into atom_private.team_audit(request_id,actor,user_id,email,display_name,role) values(p_request,p_actor,target.id,lower(trim(p_email)),trim(p_name),p_role);
 update atom_private.settings set revision=revision+1 where id=true;
 return jsonb_build_object('id',target.id,'complete',true,'email',lower(trim(p_email)));
end $$;
create function public.atom_team_account(p_action text,p_actor uuid,p_email text,p_name text,p_role text,p_request uuid,p_user uuid default null)
returns jsonb language sql security invoker set search_path='' as $$ select atom_private.team_account(p_action,p_actor,p_email,p_name,p_role,p_request,p_user) $$;
revoke all on function atom_private.team_account(text,uuid,text,text,text,uuid,uuid),public.atom_team_account(text,uuid,text,text,text,uuid,uuid) from public,anon,authenticated;
grant usage on schema atom_private to service_role;
grant execute on function atom_private.team_account(text,uuid,text,text,text,uuid,uuid),public.atom_team_account(text,uuid,text,text,text,uuid,uuid) to service_role;
notify pgrst,'reload schema';
commit;
