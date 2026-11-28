-- Reversible event pause: ordinary accounts lose event access; catches/catalog
-- entries are preserved. Enrolled test accounts retain development access.
begin;
set local lock_timeout='5s';
update public.pokemon_event_config set released=false where singleton;
select 'Pokemon access restricted to enrolled test accounts again.' as result;
commit;
