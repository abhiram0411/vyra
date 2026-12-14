-- The private pilot binds each invited address to a specific GitHub account.
-- This check is only on provider-created accounts at registration. Never use
-- editable user metadata for subsequent authorization. RLS uses auth.uid().
alter table vyra.admission add column github_id text unique
  check (github_id ~ '^[1-9][0-9]{0,19}$');
create or replace function vyra.admit() returns trigger
  language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(267401);
 if new.raw_app_meta_data->>'provider' is distinct from 'github'
    or not exists (
       select from vyra.admission a where a.email=lower(new.email)
       and a.github_id is not null
    )
    or (select count(*) from vyra.members)>=50
 then raise exception 'Registration paused'; end if;
 insert into vyra.members values(new.id);
 return new;
end $$;
revoke all on vyra.admission from public,anon,authenticated;
revoke all on function vyra.admit() from public,anon,authenticated;

-- The immutable numeric ID comes from the identity created by GoTrue.
-- Abort the signup transaction on a mismatch, including a linked identity.
create function vyra.check_github_identity() returns trigger
 language plpgsql security definer set search_path='' as $$
begin
 if new.provider is distinct from 'github' or not exists (
   select from auth.users u join vyra.admission a on a.email=lower(u.email)
   where u.id=new.user_id and a.github_id=new.provider_id
 ) then raise exception 'Registration paused'; end if;
 return new;
end $$;
revoke all on function vyra.check_github_identity() from public,anon,authenticated;
create trigger verify_vyra_identity after insert on auth.identities
 for each row execute function vyra.check_github_identity();
