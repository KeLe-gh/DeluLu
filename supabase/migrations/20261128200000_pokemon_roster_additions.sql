begin;
set local lock_timeout='5s';

-- Ten new ordinary species. Existing catches, profiles and release gates stay intact.
insert into public.pokemon_species(id,name,asset_key,active,rarity,weight) values
(760,'Kosturso','760',true,'rare',8),(747,'Garstella','747',true,'common',20),(222,'Corasonn','222',true,'common',20),(478,'Frosdedje','478',true,'rare',8),(769,'Sankabuh','769',true,'common',20),(708,'Paragoni','708',true,'common',20),(748,'Aggrostella','748',true,'rare',8),(771,'Gufa','771',true,'common',20),(329,'Vibrava','329',true,'common',20),(756,'Lamellux','756',true,'rare',8)
on conflict(id) do nothing;
insert into public.pokemon_artwork(key,species_id,shiny)
select asset_key||case when shiny then ':shiny' else '' end,id,shiny
from public.pokemon_species cross join(values(false),(true)) as variants(shiny)
where id in (760,747,222,478,769,708,748,771,329,756)
on conflict(key) do nothing;
notify pgrst,'reload schema';
commit;
