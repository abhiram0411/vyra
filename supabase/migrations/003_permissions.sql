-- Privileged implementations are private. Only invoker wrappers are Data API endpoints.
alter function vyra.domains() set search_path='';
revoke execute on function vyra.admit(),vyra.domains() from public,anon,authenticated;
do $$ begin
 if to_regprocedure('public.rls_auto_enable()') is not null then
  revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
 end if;
end $$;
alter function public.apply_changes(uuid,jsonb) set schema vyra;
alter function public.reserve_media(text,int) set schema vyra;
grant usage on schema vyra to authenticated;
revoke all on all tables in schema vyra from authenticated,anon,public;
create function public.apply_changes(op_id uuid,changes jsonb) returns void
 language sql security invoker set search_path='' as $$ select vyra.apply_changes(op_id,changes) $$;
create function public.reserve_media(key_hash text,size_bytes int) returns void
 language sql security invoker set search_path='' as $$ select vyra.reserve_media(key_hash,size_bytes) $$;
revoke all on function public.apply_changes(uuid,jsonb),public.reserve_media(text,int) from public,anon;
grant execute on function public.apply_changes(uuid,jsonb),public.reserve_media(text,int) to authenticated;
