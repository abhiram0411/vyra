-- Hosted signups require an explicit provider and pre-approved email until beta opens.
create table vyra.admission(email text primary key);
alter table vyra.admission enable row level security;
create or replace function vyra.admit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(267401);
 if coalesce(new.raw_app_meta_data->>'provider','') not in ('github','google')
    or not exists(select from vyra.admission where email=lower(new.email))
    or (select count(*) from vyra.members)>=50 then raise exception 'Registration paused'; end if;
 insert into vyra.members values(new.id);
 return new;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('photos','photos',false,1048576,array['image/webp']);
create policy read_photos on storage.objects for select to authenticated using
 (bucket_id='photos' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy add_photos on storage.objects for insert to authenticated with check
 (bucket_id='photos' and name=(select auth.uid()::text)||'/'||storage.filename(name)
  and exists(select from public.media m where m.user_id=(select auth.uid())
     and m.hash=storage.filename(name) and m.bytes=(metadata->>'size')::bigint));
grant select,delete on public.media to service_role;
grant select on public.workspace to service_role;
