-- First administrator enrollment. Ownership must be proved by confirming this e-mail.
begin;
create table atom_private.owner_enrollment (
 id boolean primary key default true check(id), email text not null, display_name text not null, consumed_at timestamptz
);
alter table atom_private.owner_enrollment enable row level security;
revoke all on atom_private.owner_enrollment from public,anon,authenticated;
insert into atom_private.owner_enrollment(id,email,display_name) values(true,'contact.velorasolution@gmail.com','Mickael');
create function atom_private.enroll_owner() returns trigger language plpgsql security definer set search_path='' as $$
declare expected atom_private.owner_enrollment;
begin
 select * into expected from atom_private.owner_enrollment where id=true for update;
 if expected.consumed_at is null and lower(new.email)=lower(expected.email) and new.email_confirmed_at is not null then
  if not exists(select 1 from atom_private.profiles where role='admin' and active) then
   insert into atom_private.profiles(id,name,role,active) values(new.id,expected.display_name,'admin',true)
   on conflict(id) do nothing;
   update atom_private.owner_enrollment set consumed_at=now() where id=true;
   update atom_private.settings set revision=revision+1 where id=true;
  end if;
 end if;
 return new;
end $$;
revoke all on function atom_private.enroll_owner() from public,anon,authenticated;
create trigger atom_enroll_owner after insert or update of email_confirmed_at on auth.users for each row execute function atom_private.enroll_owner();
commit;
