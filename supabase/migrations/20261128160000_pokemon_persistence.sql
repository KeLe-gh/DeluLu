begin;
set local lock_timeout = '5s';

-- Additive development feature. Existing users are not enrolled automatically.
create table public.pokemon_testers (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default true
);
create table public.pokemon_species (
 id integer primary key,
 name text not null,
 asset_key text not null unique check(asset_key ~ '^[0-9]{1,4}$'),
 active boolean not null default true
);
insert into public.pokemon_species(id,name,asset_key) values
 (25,'Pikachu','25'),(133,'Evoli','133'),(194,'Felino','194'),(393,'Plinfa','393');

alter table public.catalog_items add column pokemon_asset_key text
 references public.pokemon_species(asset_key);

-- The normal client keeps all its existing column permissions. A marker can
-- only be assigned by an administrator or our security-definer catch function.
create function public.protect_pokemon_catalog_asset()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if (TG_OP='INSERT' and new.pokemon_asset_key is not null)
    or (TG_OP='UPDATE' and new.pokemon_asset_key is distinct from old.pokemon_asset_key) then
  if current_user not in ('postgres','service_role') then
   raise exception 'pokemon_asset_is_managed' using errcode='42501';
  end if;
 end if;
 return new;
end; $$;
revoke all on function public.protect_pokemon_catalog_asset() from public,anon,authenticated;
create trigger catalog_pokemon_asset_guard before insert or update of pokemon_asset_key
 on public.catalog_items for each row execute function public.protect_pokemon_catalog_asset();

create table public.pokemon_settings (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false,
 updated_at timestamptz not null default now()
);
create table public.pokemon_encounters (
 id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 species_id integer not null references public.pokemon_species(id),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default(now()+interval '3 minutes'),
 outcome text check(outcome in ('caught','fled','dismissed')),
 finished_at timestamptz
);
create unique index pokemon_one_active_encounter on public.pokemon_encounters(user_id) where outcome is null;
create index pokemon_encounters_owner on public.pokemon_encounters(user_id,created_at desc);
create table public.pokemon_catches (
 user_id uuid not null references auth.users(id) on delete cascade,
 species_id integer not null references public.pokemon_species(id),
 count bigint not null check(count between 1 and 9007199254740991),
 catalog_id uuid references public.catalog_items(id) on delete set null,
 first_caught_at timestamptz not null default now(),
 last_caught_at timestamptz not null default now(),
 primary key(user_id,species_id)
);

alter table public.pokemon_testers enable row level security;
alter table public.pokemon_species enable row level security;
alter table public.pokemon_settings enable row level security;
alter table public.pokemon_encounters enable row level security;
alter table public.pokemon_catches enable row level security;
revoke all on public.pokemon_testers,public.pokemon_species,public.pokemon_settings,
 public.pokemon_encounters,public.pokemon_catches from public,anon,authenticated,service_role;

create function public.pokemon_require_tester()
returns uuid language plpgsql stable security definer set search_path='' as $$
declare owner uuid := auth.uid();
begin
 if owner is null or not exists(select 1 from public.pokemon_testers where user_id=owner and enabled) then
  raise exception 'pokemon_test_not_enabled' using errcode='42501';
 end if;
 return owner;
end; $$;
revoke all on function public.pokemon_require_tester() from public,anon,authenticated,service_role;

create function public.pokemon_read_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare owner uuid:=auth.uid();
begin
 if owner is null or not exists(select 1 from public.pokemon_testers where user_id=owner and enabled) then
  return jsonb_build_object('allowed',false,'enabled',false,'catches','[]'::jsonb);
 end if;
 return jsonb_build_object(
  'allowed',true,
  'enabled',coalesce((select enabled from public.pokemon_settings where user_id=owner),false),
  'catches',coalesce((select jsonb_agg(jsonb_build_object('species_id',species_id,'count',count,'catalog_id',catalog_id) order by species_id)
   from public.pokemon_catches where user_id=owner),'[]'::jsonb)
 );
end; $$;

create function public.pokemon_set_mode(p_enabled boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester();
begin
 if p_enabled is null then raise exception 'invalid_mode' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 insert into public.pokemon_settings(user_id,enabled) values(owner,p_enabled)
 on conflict(user_id) do update set enabled=excluded.enabled,updated_at=now();
 if not p_enabled then
  update public.pokemon_encounters set outcome='dismissed',finished_at=now() where user_id=owner and outcome is null;
 end if;
 return public.pokemon_read_state();
end; $$;

create function public.pokemon_start_encounter(p_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester(); found public.pokemon_encounters; chosen integer;
begin
 if p_id is null then raise exception 'invalid_encounter' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 if not coalesce((select enabled from public.pokemon_settings where user_id=owner),false) then
  raise exception 'pokemon_mode_disabled' using errcode='PT403';
 end if;
 select * into found from public.pokemon_encounters where id=p_id;
 if found.id is not null then
  if found.user_id<>owner then raise exception 'encounter_not_found' using errcode='PT404'; end if;
  if found.outcome is not null or found.expires_at<=now() then
   raise exception 'encounter_expired' using errcode='PT410';
  end if;
 else
  update public.pokemon_encounters set outcome='dismissed',finished_at=now() where user_id=owner and outcome is null and expires_at<=now();
  select * into found from public.pokemon_encounters where user_id=owner and outcome is null;
  if found.id is null then
   if exists(select 1 from public.pokemon_encounters where user_id=owner and created_at>now()-interval '3 seconds') then
    raise exception 'encounter_cooldown' using errcode='PT429';
   end if;
   select id into chosen from public.pokemon_species where active order by random() limit 1;
   if chosen is null then raise exception 'no_active_pokemon' using errcode='PT503'; end if;
   insert into public.pokemon_encounters(id,user_id,species_id) values(p_id,owner,chosen) returning * into found;
  end if;
 end if;
 return jsonb_build_object('id',found.id,'species_id',found.species_id,'expires_at',found.expires_at);
end; $$;

create function public.pokemon_finish_encounter(p_id uuid,p_outcome text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester(); found public.pokemon_encounters;
 caught public.pokemon_catches; species public.pokemon_species; profile uuid;
begin
 if p_outcome is null or p_outcome not in ('caught','fled','dismissed') then
  raise exception 'invalid_outcome' using errcode='22023';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 select * into found from public.pokemon_encounters where id=p_id and user_id=owner for update;
 if found.id is null then raise exception 'encounter_not_found' using errcode='PT404'; end if;
 -- Same request retried after a lost response is read-only, never a second reward.
 if found.outcome is not null then
  if found.outcome<>p_outcome then raise exception 'encounter_already_finished' using errcode='PT409'; end if;
  return public.pokemon_read_state();
 end if;
 if found.expires_at<=now() then raise exception 'encounter_expired' using errcode='PT410'; end if;
 if p_outcome='caught' then
  select * into species from public.pokemon_species where id=found.species_id;
  select * into caught from public.pokemon_catches where user_id=owner and species_id=found.species_id;
  profile:=caught.catalog_id;
  if profile is null then
   profile:=gen_random_uuid();
   insert into public.catalog_items(id,owner_id,name,description,pokemon_asset_key)
    values(profile,owner,species.name,'Gefangen im deluLu Pokémon-Event',species.asset_key);
  end if;
  insert into public.pokemon_catches(user_id,species_id,count,catalog_id)
   values(owner,found.species_id,1,profile)
  on conflict(user_id,species_id) do update set
   count=public.pokemon_catches.count+1,catalog_id=excluded.catalog_id,last_caught_at=now();
 end if;
 update public.pokemon_encounters set outcome=p_outcome,finished_at=now() where id=found.id;
 -- Keep recent receipts without a cron job; retries older than 1 day are deliberately 404.
 delete from public.pokemon_encounters e where e.user_id=owner and e.finished_at<now()-interval '1 day';
 return public.pokemon_read_state();
end; $$;

revoke all on function public.pokemon_read_state(),public.pokemon_set_mode(boolean),
 public.pokemon_start_encounter(uuid),public.pokemon_finish_encounter(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.pokemon_read_state(),public.pokemon_set_mode(boolean),
 public.pokemon_start_encounter(uuid),public.pokemon_finish_encounter(uuid,text) to authenticated;

commit;
