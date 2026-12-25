create or replace function vyra.check_github_identity() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  -- New members still pass the GitHub-only auth.users trigger in 005.
  -- Trust provider assertions from auth.identities, never editable profile metadata.
  if new.provider in ('google', 'apple') then
    if nullif(btrim(new.provider_id), '') is null
       or (new.identity_data->>'email_verified') is distinct from 'true'
       or not exists (
         select from auth.users u join vyra.members m on m.user_id=u.id
         where u.id=new.user_id and u.email_confirmed_at is not null
           and lower(u.email)=lower(nullif(new.identity_data->>'email', ''))
           and exists (
             select from auth.identities i where i.user_id=u.id and i.provider='github'
           )
       )
    then raise exception 'Registration paused'; end if;
    return new;
  end if;

  if new.provider is distinct from 'github'
     or new.provider_id is null
     or new.provider_id !~ '^[1-9][0-9]{0,19}$'
     or not exists (
       select from auth.users u join vyra.members m on m.user_id=u.id
       where u.id=new.user_id and (
         exists (select from vyra.registration where public_open)
         or exists (
           select from vyra.admission a where a.email=lower(u.email) and a.github_id=new.provider_id
         )
       )
     )
  then raise exception 'Registration paused'; end if;
  return new;
end $$;
