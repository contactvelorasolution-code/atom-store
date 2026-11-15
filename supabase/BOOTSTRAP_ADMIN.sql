-- Run AFTER INSTALL.sql and AFTER creating your account in Authentication > Users.
-- Replace only the e-mail and displayed name below. No password or key belongs here.
begin;
do $$
declare account_id uuid; admin_email text := 'VOTRE_EMAIL@example.com';
begin
 select id into account_id from auth.users where lower(email)=lower(admin_email);
 if account_id is null then raise exception 'Créez d’abord ce compte dans Authentication > Users et remplacez VOTRE_EMAIL@example.com dans ce script'; end if;
 insert into atom_private.profiles(id,name,role,active) values(account_id,'Mickael','admin',true)
 on conflict(id) do update set role='admin',active=true;
 update atom_private.settings set revision=revision+1 where id=true;
end $$;
commit;
