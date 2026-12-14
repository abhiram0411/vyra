-- All account mutations are versioned, atomic and serialized per owner.
create schema vyra;
revoke all on schema vyra from public;
create table vyra.members(user_id uuid primary key references auth.users on delete cascade);
alter table vyra.members enable row level security;
create function vyra.admit() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(267401);
  if (select count(*) from vyra.members)>=50 then raise exception 'Registration paused'; end if;
  insert into vyra.members values(new.id);
  return new;
end $$;
create trigger admit_vyra after insert on auth.users for each row execute function vyra.admit();

create table public.media(
 user_id uuid default auth.uid() references auth.users on delete cascade,
 hash text check(hash ~ '^[a-f0-9]{64}$'), bytes int not null check(bytes between 1 and 1048576),
 primary key(user_id,hash)
);
create table vyra.operations(user_id uuid references auth.users on delete cascade, op uuid, at_time timestamptz default now(), primary key(user_id,op));
alter table vyra.operations enable row level security;

-- Common provenance and scheduling columns, typed domain-specific columns below.
create function vyra.domain(t text, fields text) returns void language plpgsql as $$
begin
execute format($sql$
 create table public.%I(
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id uuid not null, rev int not null check(rev>0), created timestamptz not null, updated timestamptz not null,
  title text not null check(length(trim(title)) between 1 and 200),
  notes text check(length(notes)<=10000), reason text check(length(reason)<=1000), tags text check(length(tags)<=500),
  url text check(url ~ '^https://[^[:space:]@/]+(/[^[:space:]]*)?$' and length(url)<=2048),
  photo text, day date, clock time, dismissed boolean, snooze timestamptz,
  primary key(user_id,id), foreign key(user_id,photo) references public.media(user_id,hash),
  %s
 )$sql$,t,fields);
execute format('create index on public.%I(user_id,day)',t);
end $$;
select vyra.domain('profiles', $f$currency text not null check(currency in ('INR','USD','EUR','GBP','AUD','CAD')), zone text not null, units text check(units in ('kg','lb')), hidden text[], reminders boolean, unique(user_id)$f$);
select vyra.domain('captures','ocr text check(length(ocr)<=5000)');
select vyra.domain('tasks',$f$priority text check(priority in ('Low','Normal','High')), repeat text check(repeat in ('Never','Daily','Weekly','Monthly')), done boolean, parent uuid, foreign key(user_id,parent) references tasks(user_id,id) on delete set null (parent), unique(user_id,parent)$f$);
select vyra.domain('events','ends time');
select vyra.domain('notes','pinned boolean');
select vyra.domain('checklists','items jsonb not null check(jsonb_typeof(items)=''array''), template uuid, foreign key(user_id,template) references checklists(user_id,id) on delete restrict');
select vyra.domain('workouts',$f$status text not null check(status in ('Template','Planned','Active','Completed')), sets jsonb not null check(jsonb_typeof(sets)='array'), units text check(units in ('kg','lb'))$f$);
select vyra.domain('foods',$f$basis text not null check(basis in ('100 g','Serving')), calories numeric check(calories>=0), protein numeric check(protein>=0), carbs numeric check(carbs>=0), fat numeric check(fat>=0), fibre numeric check(fibre>=0), quantity numeric check(quantity>0), status text check(status in ('Reusable','Planned','Consumed')), category text$f$);
select vyra.domain('drinks',$f$category text check(category in ('Water','Supplement')), dose text, quantity numeric check(quantity>0)$f$);
select vyra.domain('wishes',$f$category text, variant text, price bigint check(price>=0), currency text, status text not null check(status in ('Saved','Considering','Planned','Ordered','Purchased','Archived'))$f$);
select vyra.domain('transactions',$f$amount bigint not null check(amount between 1 and 99999999999), currency text not null, category text, status text not null check(status in ('Expense','Income','Refund','Transfer')), wish uuid, unique(user_id,wish), foreign key(user_id,wish) references wishes(user_id,id) on delete restrict$f$);
select vyra.domain('budgets','amount bigint not null check(amount>0), currency text not null, unique(user_id,currency,day)');
select vyra.domain('inventory',$f$quantity numeric not null check(quantity>=0), threshold numeric check(threshold>=0), location text, category text, unit text, garment text check(garment in ('Top','Bottom','One-piece','Footwear','Layer','Accessory')), color text, occasion text, season text, status text check(status in ('Available','Laundry','Unavailable')), wish uuid, unique(user_id,wish), foreign key(user_id,wish) references wishes(user_id,id) on delete restrict$f$);
select vyra.domain('outfits','pieces uuid[] not null check(cardinality(pieces) between 1 and 8)');
select vyra.domain('shows',$f$category text, status text check(status in ('Want to watch','Watching','Completed','Paused','Dropped')), year int check(year between 1800 and 2200)$f$);
select vyra.domain('discoveries','category text, location text, unique(user_id,url)');
drop function vyra.domain(text,text);

create function vyra.domains() returns text[] immutable language sql as $$
 select array['profiles','captures','tasks','events','notes','checklists','workouts','foods','drinks','wishes','transactions','budgets','inventory','outfits','shows','discoveries']
$$;
do $$
declare t text; views text[]:= '{}';
begin
 foreach t in array array_append(vyra.domains(),'media') loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon,authenticated,public',t);
  execute format('grant select on public.%I to authenticated',t);
  execute format('create policy read_own on public.%I for select to authenticated using (user_id=(select auth.uid()))',t);
  if t<>'media' then
   views:=array_append(views,format('select user_id,id,updated,%L as kind,jsonb_strip_nulls(to_jsonb(r)-''user_id'') as data from public.%I r',t,t));
  end if;
 end loop;
 execute 'create view public.workspace with (security_invoker=true) as '||array_to_string(views,' union all ');
end $$;
revoke all on public.workspace from public,anon,authenticated;
grant select on public.workspace to authenticated;

create function public.apply_changes(op_id uuid, changes jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); entry jsonb; t text; entity uuid; old_rev int; old_created timestamptz;
 payload jsonb; setters text; is_new boolean:=false;
begin
 if u is null or op_id is null or jsonb_typeof(changes)<>'array' or jsonb_array_length(changes) not between 1 and 8 then raise exception 'Invalid request'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 insert into vyra.operations(user_id,op) values(u,op_id) on conflict do nothing;
 if not found then return; end if;
 delete from vyra.operations where user_id=u and at_time<now()-interval '7 days';
 if (select count(*) from vyra.operations where user_id=u and at_time>now()-interval '1 minute')>100 then raise exception 'Please slow down'; end if;
 for entry in select * from jsonb_array_elements(changes) loop
  t:=entry->>'kind'; entity:=(entry->>'id')::uuid;
  if t is null or not t=any(vyra.domains()) or entity is null or octet_length(entry::text)>24576 then raise exception 'Invalid record'; end if;
  execute format('select rev,created from public.%I where user_id=$1 and id=$2',t) into old_rev,old_created using u,entity;
  if coalesce(old_rev,0) is distinct from (entry->>'rev')::int then raise exception 'Refresh to see newer changes'; end if;
  if entry->>'remove'='true' then
   execute format('delete from public.%I where user_id=$1 and id=$2',t) using u,entity;
   continue;
  end if;
  if old_rev is null then is_new:=true; end if;
  payload:=entry||jsonb_build_object('user_id',u,'rev',coalesce(old_rev,0)+1,'created',coalesce(old_created,now()),'updated',now());
  if t in ('transactions','budgets','wishes') and payload->>'currency' not in ('INR','USD','EUR','GBP','AUD','CAD') then raise exception 'Invalid currency'; end if;
  if t='workouts' and jsonb_array_length(payload->'sets')>100 then raise exception 'Set limit reached'; end if;
  if t='profiles' and not exists(select from pg_timezone_names where name=payload->>'zone') then raise exception 'Invalid timezone'; end if;
  if t='workouts' and exists(select from jsonb_array_elements(payload->'sets') s where jsonb_typeof(s)<>'object' or coalesce((s->>'reps')::int,-1)<0 or coalesce((s->>'weight')::numeric,-1)<0 or coalesce(length(s->>'exercise'),0) not between 1 and 100) then raise exception 'Invalid set'; end if;
  if t='checklists' and exists(select from jsonb_array_elements(payload->'items') i where jsonb_typeof(i)<>'object' or coalesce(length(i->>'text'),0) not between 1 and 200 or ((i->>'item') is not null and not exists(select from public.inventory where user_id=u and id=(i->>'item')::uuid))) then raise exception 'Invalid checklist'; end if;
  select string_agg(format('%I=excluded.%I',column_name,column_name),',') into setters from information_schema.columns where table_schema='public' and table_name=t and column_name not in ('id','user_id','created');
  execute format('insert into public.%I select * from jsonb_populate_record(null::public.%I,$1) on conflict(user_id,id) do update set %s',t,t,setters) using payload;
 end loop;
 if is_new and (select count(*) from public.workspace where user_id=u)>500 then raise exception 'Workspace limit reached'; end if;
 if exists(select from public.checklists c cross join jsonb_array_elements(c.items) a where c.user_id=u and a->>'item' is not null and not exists(select from public.inventory i where i.user_id=u and i.id=(a->>'item')::uuid)) then raise exception 'Check saved checklist links'; end if;
 if exists(select from public.outfits o cross join unnest(o.pieces) p where o.user_id=u and not exists(select from public.inventory i where i.user_id=u and i.id=p and i.garment is not null)) then raise exception 'Check saved outfit links'; end if;
end $$;
revoke all on function public.apply_changes(uuid,jsonb) from public,anon;
grant execute on function public.apply_changes(uuid,jsonb) to authenticated;
create unique index wishes_link on public.wishes(user_id,url,coalesce(variant,'')) where url is not null;
create function public.reserve_media(key_hash text, size_bytes int) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 insert into public.media values(u,key_hash,size_bytes) on conflict do nothing;
 if (select sum(bytes)>10485760 or count(*)>100 from public.media where user_id=u) then raise exception 'Storage limit reached'; end if;
end $$;
revoke all on function public.reserve_media(text,int) from public,anon;
grant execute on function public.reserve_media(text,int) to authenticated;
