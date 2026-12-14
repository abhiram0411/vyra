-- Enable public enrollment only after the live release checks pass.
create table vyra.registration (
  singleton boolean primary key default true check (singleton),
  public_open boolean not null default false
);
insert into vyra.registration default values;
alter table vyra.registration enable row level security;
revoke all on vyra.registration from public, anon, authenticated;

create or replace function vyra.admit() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(267401);
  if new.raw_app_meta_data->>'provider' is distinct from 'github'
     or not (
       exists (select from vyra.registration where public_open)
       or exists (
         select from vyra.admission where email=lower(new.email) and github_id is not null
       )
     )
     or (select count(*) from vyra.members) >= 50
  then raise exception 'Registration paused'; end if;
  insert into vyra.members values (new.id);
  return new;
end $$;

create or replace function vyra.check_github_identity() returns trigger
language plpgsql security definer set search_path='' as $$
begin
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
