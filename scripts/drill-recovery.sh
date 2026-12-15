#!/usr/bin/env bash
# Run from the repository root using a local postgres:17-alpine Docker image.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."

work=$(mktemp -d)
source_db=
restore_db=
cleanup() {
  for instance in "$source_db" "$restore_db"; do
    if [[ -n "$instance" ]]; then docker rm --force --volumes "$instance" >/dev/null; fi
  done
  rm -rf -- "$work"
}
trap cleanup EXIT

start_postgres() {
  docker run --pull=never --detach --network=none \
    --env POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
}
wait_for_postgres() {
  for ((attempt=0; attempt<30; attempt++)); do
    if docker exec "$1" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then return; fi
    sleep 1
  done
  docker logs "$1" >&2
  return 1
}
sql() {
  docker exec -i "$1" psql -X -qAt -v ON_ERROR_STOP=1 -U postgres
}
encrypt() {
  gpg --homedir "$work/gpg" --batch --pinentry-mode loopback --passphrase-file "$work/key" \
    --symmetric --cipher-algo AES256 --output "$1"
}
decrypt() {
  gpg --homedir "$work/gpg" --batch --pinentry-mode loopback --passphrase-file "$work/key" \
    --decrypt "$1"
}

mkdir "$work/gpg" "$work/photos" "$work/restored"
openssl rand -hex 32 > "$work/key"
source_db=$(start_postgres)
wait_for_postgres "$source_db"
sql "$source_db" < server/init.sql
# Build only the Auth and Storage tables that the VYRA migrations depend on.
sql "$source_db" <<'SQL'
create role service_role;
alter table auth.users add column raw_app_meta_data jsonb;
create table auth.identities (user_id uuid references auth.users on delete cascade, provider text, provider_id text);
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
create table storage.objects (bucket_id text references storage.buckets, name text, metadata jsonb, primary key (bucket_id,name));
create function storage.foldername(path text) returns text[] language sql immutable as $$ select string_to_array(path,'/') $$;
create function storage.filename(path text) returns text language sql immutable as $$ select regexp_replace(path,'^.*/','') $$;
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated;
grant select on storage.objects to anon, authenticated;
SQL
for migration in supabase/migrations/*.sql; do sql "$source_db" < "$migration" >/dev/null; done

owner=00000000-0000-4000-8000-000000000001
other=00000000-0000-4000-8000-000000000002
photo=public/design/living-orb.webp
digest=$(sha256sum "$photo" | cut -d ' ' -f 1)
length=$(wc -c < "$photo")
mkdir "$work/photos/$owner"
cp "$photo" "$work/photos/$owner/$digest"
sql "$source_db" <<SQL
insert into vyra.admission values ('owner@example.invalid','111'), ('other@example.invalid','222');
insert into auth.users(id,email,password,raw_app_meta_data) values
 ('$owner','owner@example.invalid','','{"provider":"github"}'),
 ('$other','other@example.invalid','','{"provider":"github"}');
insert into auth.identities values ('$owner','github','111'),('$other','github','222');
insert into public.media values ('$owner','$digest',$length);
insert into public.notes(user_id,id,rev,created,updated,title,photo) values
 ('$owner',gen_random_uuid(),1,now(),now(),'Recovery test','$digest');
insert into storage.objects values ('photos','$owner/$digest',jsonb_build_object('size',$length));
SQL

# Writes are quiescent after seeding. Encrypt the database and photo archive separately.
docker exec "$source_db" pg_dump -Fc -U postgres postgres | encrypt "$work/database.gpg"
tar -C "$work/photos" -cf - . | encrypt "$work/photos.gpg"
(cd "$work" && sha256sum database.gpg photos.gpg > SHA256SUMS && sha256sum --check SHA256SUMS)

restore_db=$(start_postgres)
wait_for_postgres "$restore_db"
printf 'create role anon; create role authenticated; create role service_role;\n' | sql "$restore_db"
decrypt "$work/database.gpg" |
  docker exec -i "$restore_db" pg_restore --exit-on-error --single-transaction -U postgres -d postgres
decrypt "$work/photos.gpg" | tar -C "$work/restored" -xf -
printf '%s  %s\n' "$digest" "$work/restored/$owner/$digest" | sha256sum --check --status

# A mismatched result, missing policy, open signup or wrong owner fails the drill.
actual=$(sql "$restore_db" <<SQL
select count(*) from vyra.members;
select public_open from vyra.registration;
select public from storage.buckets where id='photos';
set role anon;
select count(*) from storage.objects;
reset role;
set role authenticated;
set request.jwt.claim.sub = '$other';
select count(*) from public.workspace;
select count(*) from storage.objects;
set request.jwt.claim.sub = '$owner';
select data->>'title' from public.workspace where kind='notes' and data->>'photo'='$digest';
select count(*) from storage.objects where name='$owner/$digest' and metadata->>'size'='$length';
SQL
)
expected=$'2\nf\nf\n0\n0\n0\nRecovery test\n1'
if [[ "$actual" != "$expected" ]]; then
  printf 'Unexpected restored counts or ownership:\n%s\n' "$actual" >&2
  exit 1
fi
printf 'Recovery drill passed. PostgreSQL records, admission, photo bytes and owner-only access restored.\n'
