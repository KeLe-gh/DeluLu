-- RELEASE STEP ONLY: do not run while testing the development branch.
-- The frontend still needs VITE_ENABLE_POKEMON=true in its Production build.
begin;
set local lock_timeout='5s';
update public.pokemon_event_config set released=true where singleton;
select 'Pokemon access released; personal mode still defaults to off.' as result;
commit;
