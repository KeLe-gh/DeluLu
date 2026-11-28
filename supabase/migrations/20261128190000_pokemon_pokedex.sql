begin;
set local lock_timeout='5s';

-- One bounded boolean preference per species, no extra artwork or catch copies.
alter table public.pokemon_settings add column if not exists pokedex_portraits jsonb not null default '{}'::jsonb
 check(jsonb_typeof(pokedex_portraits)='object' and octet_length(pokedex_portraits::text)<=8192);

create or replace function public.pokemon_read_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare owner uuid:=auth.uid(); today date:=(now() at time zone 'Europe/Zurich')::date;
 settings public.pokemon_settings; resume_daily boolean;
begin
 if not public.pokemon_has_access() then
  return jsonb_build_object('allowed',false,'enabled',false,'tester',false,'decoration',false,'daily',null,'portraits','{}'::jsonb,'catches','[]'::jsonb);
 end if;
 select * into settings from public.pokemon_settings where user_id=owner;
 resume_daily:=settings.last_daily_day=today and exists(
  select 1 from public.pokemon_encounters where id=settings.daily_encounter_id
   and user_id=owner and outcome is null and expires_at>now());
 return jsonb_build_object('allowed',true,'enabled',coalesce(settings.enabled,false),
  'tester',exists(select 1 from public.pokemon_testers where user_id=owner and enabled),
  'decoration',coalesce(settings.decoration_enabled,false),
  'portraits',coalesce(settings.pokedex_portraits,'{}'::jsonb),
  'daily',jsonb_build_object('day',today,'available',settings.last_daily_day is distinct from today,
   'resumable',coalesce(resume_daily,false),
   'resets_at',((today+1)::timestamp at time zone 'Europe/Zurich')),
  'catches',coalesce((select jsonb_agg(jsonb_build_object('species_id',species_id,'shiny',shiny,'form',form,'count',count,'catalog_id',catalog_id) order by species_id,form,shiny)
   from public.pokemon_catches where user_id=owner),'[]'::jsonb));
end; $$;

create or replace function public.pokemon_select_portrait(p_species_id integer,p_shiny boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester();
begin
 if p_species_id is null or p_shiny is null then raise exception 'invalid_portrait' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 -- Only an owned shiny unlocks both choices. A normal preview does not grant a catch.
 if not exists(select 1 from public.pokemon_catches where user_id=owner and species_id=p_species_id and shiny) then
  raise exception 'shiny_not_caught' using errcode='42501';
 end if;
 insert into public.pokemon_settings(user_id,pokedex_portraits)
 values(owner,jsonb_build_object(p_species_id::text,p_shiny))
 on conflict(user_id) do update
 set pokedex_portraits=public.pokemon_settings.pokedex_portraits||excluded.pokedex_portraits,updated_at=now();
 return public.pokemon_read_state();
end; $$;
revoke all on function public.pokemon_select_portrait(integer,boolean) from public,anon,authenticated,service_role;
grant execute on function public.pokemon_select_portrait(integer,boolean) to authenticated;

-- Remove the legacy species/shiny-override RPC from browser access as well.
revoke all on function public.pokemon_test_encounter(uuid,integer,boolean,text) from public,anon,authenticated,service_role;
notify pgrst,'reload schema';
commit;
