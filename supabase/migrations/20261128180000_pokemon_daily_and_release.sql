begin;
set local lock_timeout='5s';

-- Installing this migration does not release the event to ordinary accounts.
create table public.pokemon_event_config (
 singleton boolean primary key default true check(singleton),
 released boolean not null default false
);
insert into public.pokemon_event_config(singleton,released) values(true,false);
alter table public.pokemon_event_config enable row level security;
revoke all on public.pokemon_event_config from public,anon,authenticated,service_role;

alter table public.pokemon_settings add column decoration_enabled boolean not null default false;
-- One small receipt per account; no growing daily-claim history.
alter table public.pokemon_settings add column last_daily_day date;
alter table public.pokemon_settings add column daily_encounter_id uuid;

create function public.pokemon_has_access()
returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and (
  exists(select 1 from public.pokemon_event_config where singleton and released)
  or exists(select 1 from public.pokemon_testers where user_id=auth.uid() and enabled)
 );
$$;
revoke all on function public.pokemon_has_access() from public,anon,authenticated,service_role;

-- Keep the existing internal function name/signature for already shipped RPCs.
create or replace function public.pokemon_require_tester()
returns uuid language plpgsql stable security definer set search_path='' as $$
begin
 if not public.pokemon_has_access() then
  raise exception 'pokemon_event_not_enabled' using errcode='42501';
 end if;
 return auth.uid();
end; $$;

create or replace function public.pokemon_read_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare owner uuid:=auth.uid(); today date:=(now() at time zone 'Europe/Zurich')::date;
 settings public.pokemon_settings; resume_daily boolean;
begin
 if not public.pokemon_has_access() then
  return jsonb_build_object('allowed',false,'enabled',false,'tester',false,'decoration',false,'daily',null,'catches','[]'::jsonb);
 end if;
 select * into settings from public.pokemon_settings where user_id=owner;
 resume_daily:=settings.last_daily_day=today and exists(
  select 1 from public.pokemon_encounters where id=settings.daily_encounter_id
   and user_id=owner and outcome is null and expires_at>now());
 return jsonb_build_object('allowed',true,'enabled',coalesce(settings.enabled,false),
  'tester',exists(select 1 from public.pokemon_testers where user_id=owner and enabled),
  'decoration',coalesce(settings.decoration_enabled,false),
  'daily',jsonb_build_object('day',today,'available',settings.last_daily_day is distinct from today,
   'resumable',coalesce(resume_daily,false),
   'resets_at',((today+1)::timestamp at time zone 'Europe/Zurich')),
  'catches',coalesce((select jsonb_agg(jsonb_build_object('species_id',species_id,'shiny',shiny,'form',form,'count',count,'catalog_id',catalog_id) order by species_id,form,shiny)
   from public.pokemon_catches where user_id=owner),'[]'::jsonb));
end; $$;

create function public.pokemon_set_decoration(p_enabled boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester();
begin
 if p_enabled is null then raise exception 'invalid_decoration' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 insert into public.pokemon_settings(user_id,decoration_enabled) values(owner,p_enabled)
 on conflict(user_id) do update set decoration_enabled=excluded.decoration_enabled,updated_at=now();
 return public.pokemon_read_state();
end; $$;
revoke all on function public.pokemon_set_decoration(boolean) from public,anon,authenticated,service_role;
grant execute on function public.pokemon_set_decoration(boolean) to authenticated;

-- The global release switch NEVER grants species/shiny overrides to players.
create or replace function public.pokemon_test_encounter(p_id uuid,p_species_id integer default null,p_shiny boolean default null,p_form text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.pokemon_testers where user_id=auth.uid() and enabled) then
  raise exception 'pokemon_test_not_enabled' using errcode='42501';
 end if;
 return public.pokemon_create_encounter(p_id,true,p_species_id,p_shiny,p_form);
end; $$;

create function public.pokemon_daily_encounter(p_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester(); today date:=(now() at time zone 'Europe/Zurich')::date;
 settings public.pokemon_settings; found public.pokemon_encounters;
 chosen integer; selected_shiny boolean; selected_form text;
begin
 if p_id is null then raise exception 'invalid_encounter' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 select * into settings from public.pokemon_settings where user_id=owner for update;
 if not coalesce(settings.enabled,false) then raise exception 'pokemon_mode_disabled' using errcode='PT403'; end if;
 if settings.last_daily_day=today then
  select * into found from public.pokemon_encounters where id=settings.daily_encounter_id and user_id=owner;
  -- Lost responses or another tab resume the very same opportunity.
  if found.id is null or found.outcome is not null or found.expires_at<=now() then
   raise exception 'daily_already_used' using errcode='PT409';
  end if;
 else
  if exists(select 1 from public.pokemon_encounters where id=p_id) then
   raise exception 'encounter_id_already_used' using errcode='PT409';
  end if;
  update public.pokemon_encounters set outcome='dismissed',finished_at=now()
   where user_id=owner and outcome is null and expires_at<=now();
  if exists(select 1 from public.pokemon_encounters where user_id=owner and outcome is null) then
   raise exception 'finish_active_encounter_first' using errcode='PT409';
  end if;
  select id into chosen from public.pokemon_species where active
   order by -ln(greatest(random(),0.000000001))/weight limit 1;
  if chosen is null then raise exception 'no_active_pokemon' using errcode='PT503'; end if;
  selected_shiny:=random()<1.0/64;
  selected_form:=case when chosen=678 and random()<0.5 then 'female' else 'default' end;
  insert into public.pokemon_encounters(id,user_id,species_id,shiny,form)
   values(p_id,owner,chosen,selected_shiny,selected_form) returning * into found;
  update public.pokemon_settings set last_daily_day=today,daily_encounter_id=found.id,updated_at=now()
   where user_id=owner;
 end if;
 return jsonb_build_object('encounter',jsonb_build_object('id',found.id,'species_id',found.species_id,'shiny',found.shiny,'form',found.form,'expires_at',found.expires_at),
  'state',public.pokemon_read_state());
end; $$;
revoke all on function public.pokemon_daily_encounter(uuid) from public,anon,authenticated,service_role;
grant execute on function public.pokemon_daily_encounter(uuid) to authenticated;

notify pgrst,'reload schema';
commit;
