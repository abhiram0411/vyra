-- Storage probes INSERT permission before final object size is available.
-- Authorize the owner's reserved path and validate size on the final write.
alter policy add_photos on storage.objects with check (
  bucket_id = 'photos'
  and name = (select auth.uid()::text) || '/' || storage.filename(name)
  and exists (
    select from public.media m
    where m.user_id = (select auth.uid())
      and m.hash = storage.filename(name)
  )
);

create function vyra.verify_photo_size() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.bucket_id = 'photos' and new.metadata ? 'size' then
    if not exists (
      select from public.media m
      where new.name = m.user_id::text || '/' || m.hash
        and m.bytes = (new.metadata->>'size')::bigint
    ) then
      raise exception 'Photo size does not match its reservation';
    end if;
  end if;
  return new;
end $$;
revoke all on function vyra.verify_photo_size() from public, anon, authenticated;
create trigger vyra_verify_photo_size before insert or update of bucket_id, name, metadata
on storage.objects for each row execute function vyra.verify_photo_size();
