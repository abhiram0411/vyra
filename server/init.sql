create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key default gen_random_uuid(), email text not null unique, password text not null);
create table auth.sessions(token text primary key, user_id uuid references auth.users on delete cascade, expires timestamptz default now()+interval '12 hours');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated,anon;
