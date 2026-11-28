begin;
set local lock_timeout='5s';

-- Extends increment 2 in place; existing catches/catalog entries are preserved.
alter table public.pokemon_species add column rarity text not null default 'common'
 check(rarity in ('common','rare','legendary','mythical'));
alter table public.pokemon_species add column weight integer not null default 10 check(weight between 1 and 1000);
insert into public.pokemon_species(id,name,asset_key,active,rarity,weight) values
(1,'Bisasam','1',true,'common',20),
(2,'Bisaknosp','2',true,'common',20),
(3,'Bisaflor','3',true,'rare',8),
(4,'Glumanda','4',true,'common',20),
(5,'Glutexo','5',true,'common',20),
(6,'Glurak','6',true,'rare',8),
(7,'Schiggy','7',true,'common',20),
(8,'Schillok','8',true,'common',20),
(9,'Turtok','9',true,'rare',8),
(10,'Raupy','10',true,'common',20),
(11,'Safcon','11',true,'common',20),
(12,'Smettbo','12',true,'common',20),
(13,'Hornliu','13',true,'common',20),
(14,'Kokuna','14',true,'common',20),
(15,'Bibor','15',true,'common',20),
(16,'Taubsi','16',true,'common',20),
(17,'Tauboga','17',true,'common',20),
(18,'Tauboss','18',true,'common',20),
(19,'Rattfratz','19',true,'common',20),
(20,'Rattikarl','20',true,'common',20),
(21,'Habitak','21',true,'common',20),
(22,'Ibitak','22',true,'common',20),
(23,'Rettan','23',true,'common',20),
(24,'Arbok','24',true,'common',20),
(25,'Pikachu','25',true,'common',20),
(26,'Raichu','26',true,'rare',8),
(27,'Sandan','27',true,'common',20),
(28,'Sandamer','28',true,'common',20),
(29,'Nidoran♀','29',true,'common',20),
(30,'Nidorina','30',true,'common',20),
(31,'Nidoqueen','31',true,'rare',8),
(32,'Nidoran♂','32',true,'common',20),
(33,'Nidorino','33',true,'common',20),
(34,'Nidoking','34',true,'rare',8),
(35,'Piepi','35',true,'common',20),
(36,'Pixi','36',true,'rare',8),
(37,'Vulpix','37',true,'common',20),
(38,'Vulnona','38',true,'rare',8),
(39,'Pummeluff','39',true,'common',20),
(40,'Knuddeluff','40',true,'common',20),
(41,'Zubat','41',true,'common',20),
(42,'Golbat','42',true,'common',20),
(43,'Myrapla','43',true,'common',20),
(44,'Duflor','44',true,'common',20),
(45,'Giflor','45',true,'rare',8),
(46,'Paras','46',true,'common',20),
(47,'Parasek','47',true,'common',20),
(48,'Bluzuk','48',true,'common',20),
(49,'Omot','49',true,'common',20),
(50,'Digda','50',true,'common',20),
(51,'Digdri','51',true,'common',20),
(52,'Mauzi','52',true,'common',20),
(53,'Snobilikat','53',true,'common',20),
(54,'Enton','54',true,'common',20),
(55,'Entoron','55',true,'common',20),
(56,'Menki','56',true,'common',20),
(57,'Rasaff','57',true,'common',20),
(58,'Fukano','58',true,'common',20),
(59,'Arkani','59',true,'rare',8),
(60,'Quapsel','60',true,'common',20),
(61,'Quaputzi','61',true,'common',20),
(62,'Quappo','62',true,'common',20),
(63,'Abra','63',true,'common',20),
(64,'Kadabra','64',true,'common',20),
(65,'Simsala','65',true,'rare',8),
(66,'Machollo','66',true,'common',20),
(67,'Maschock','67',true,'common',20),
(68,'Machomei','68',true,'rare',8),
(69,'Knofensa','69',true,'common',20),
(70,'Ultrigaria','70',true,'common',20),
(71,'Sarzenia','71',true,'rare',8),
(72,'Tentacha','72',true,'common',20),
(73,'Tentoxa','73',true,'common',20),
(74,'Kleinstein','74',true,'common',20),
(75,'Georok','75',true,'common',20),
(76,'Geowaz','76',true,'rare',8),
(77,'Ponita','77',true,'common',20),
(78,'Gallopa','78',true,'common',20),
(79,'Flegmon','79',true,'common',20),
(80,'Lahmus','80',true,'rare',8),
(81,'Magnetilo','81',true,'common',20),
(82,'Magneton','82',true,'common',20),
(83,'Porenta','83',true,'common',20),
(84,'Dodu','84',true,'common',20),
(85,'Dodri','85',true,'common',20),
(86,'Jurob','86',true,'common',20),
(87,'Jugong','87',true,'common',20),
(88,'Sleima','88',true,'common',20),
(89,'Sleimok','89',true,'common',20),
(90,'Muschas','90',true,'common',20),
(91,'Austos','91',true,'rare',8),
(92,'Nebulak','92',true,'common',20),
(93,'Alpollo','93',true,'common',20),
(94,'Gengar','94',true,'rare',8),
(95,'Onix','95',true,'common',20),
(96,'Traumato','96',true,'common',20),
(97,'Hypno','97',true,'common',20),
(98,'Krabby','98',true,'common',20),
(99,'Kingler','99',true,'common',20),
(100,'Voltobal','100',true,'common',20),
(101,'Lektrobal','101',true,'common',20),
(102,'Owei','102',true,'common',20),
(103,'Kokowei','103',true,'rare',8),
(104,'Tragosso','104',true,'common',20),
(105,'Knogga','105',true,'common',20),
(106,'Kicklee','106',true,'common',20),
(107,'Nockchan','107',true,'common',20),
(108,'Schlurp','108',true,'common',20),
(109,'Smogon','109',true,'common',20),
(110,'Smogmog','110',true,'common',20),
(111,'Rihorn','111',true,'common',20),
(112,'Rizeros','112',true,'rare',8),
(113,'Chaneira','113',true,'rare',8),
(114,'Tangela','114',true,'common',20),
(115,'Kangama','115',true,'rare',8),
(116,'Seeper','116',true,'common',20),
(117,'Seemon','117',true,'common',20),
(118,'Goldini','118',true,'common',20),
(119,'Golking','119',true,'common',20),
(120,'Sterndu','120',true,'common',20),
(121,'Starmie','121',true,'rare',8),
(122,'Pantimos','122',true,'common',20),
(123,'Sichlor','123',true,'rare',8),
(124,'Rossana','124',true,'common',20),
(125,'Elektek','125',true,'rare',8),
(126,'Magmar','126',true,'rare',8),
(127,'Pinsir','127',true,'rare',8),
(128,'Tauros','128',true,'common',20),
(129,'Karpador','129',true,'common',20),
(130,'Garados','130',true,'rare',8),
(131,'Lapras','131',true,'rare',8),
(132,'Ditto','132',true,'common',20),
(133,'Evoli','133',true,'rare',8),
(134,'Aquana','134',true,'rare',8),
(135,'Blitza','135',true,'rare',8),
(136,'Flamara','136',true,'rare',8),
(137,'Porygon','137',true,'common',20),
(138,'Amonitas','138',true,'common',20),
(139,'Amoroso','139',true,'rare',8),
(140,'Kabuto','140',true,'common',20),
(141,'Kabutops','141',true,'rare',8),
(142,'Aerodactyl','142',true,'rare',8),
(143,'Relaxo','143',true,'rare',8),
(144,'Arktos','144',true,'legendary',2),
(145,'Zapdos','145',true,'legendary',2),
(146,'Lavados','146',true,'legendary',2),
(147,'Dratini','147',true,'common',20),
(148,'Dragonir','148',true,'common',20),
(149,'Dragoran','149',true,'rare',8),
(150,'Mewtu','150',true,'legendary',2),
(151,'Mew','151',true,'mythical',1),
(152,'Endivie','152',true,'common',20),
(153,'Lorblatt','153',true,'common',20),
(154,'Meganie','154',true,'rare',8),
(194,'Felino','194',true,'common',20),
(195,'Morlord','195',true,'rare',8),
(196,'Psiana','196',true,'rare',8),
(197,'Nachtara','197',true,'rare',8),
(202,'Woingenau','202',true,'common',20),
(215,'Sniebel','215',true,'rare',8),
(216,'Teddiursa','216',true,'rare',8),
(243,'Raikou','243',true,'legendary',2),
(244,'Entei','244',true,'legendary',2),
(245,'Suicune','245',true,'legendary',2),
(249,'Lugia','249',true,'legendary',2),
(250,'Ho-Oh','250',true,'legendary',2),
(251,'Celebi','251',true,'mythical',1),
(280,'Trasla','280',true,'common',20),
(281,'Kirlia','281',true,'common',20),
(282,'Guardevoir','282',true,'rare',8),
(317,'Schlukwech','317',true,'rare',8),
(327,'Pandir','327',true,'rare',8),
(360,'Isso','360',true,'common',20),
(377,'Regirock','377',true,'legendary',2),
(378,'Regice','378',true,'legendary',2),
(379,'Registeel','379',true,'legendary',2),
(380,'Latias','380',true,'legendary',2),
(381,'Latios','381',true,'legendary',2),
(382,'Kyogre','382',true,'legendary',2),
(383,'Groudon','383',true,'legendary',2),
(384,'Rayquaza','384',true,'legendary',2),
(385,'Jirachi','385',true,'mythical',1),
(386,'Deoxys','386',true,'mythical',1),
(393,'Plinfa','393',true,'common',20),
(394,'Pliprin','394',true,'common',20),
(395,'Impoleon','395',true,'rare',8),
(403,'Sheinux','403',true,'common',20),
(404,'Luxio','404',true,'common',20),
(405,'Luxtra','405',true,'rare',8),
(470,'Folipurba','470',true,'rare',8),
(471,'Glaziola','471',true,'rare',8),
(475,'Galagladi','475',true,'rare',8),
(480,'Selfe','480',true,'legendary',2),
(481,'Vesprit','481',true,'legendary',2),
(482,'Tobutz','482',true,'legendary',2),
(483,'Dialga','483',true,'legendary',2),
(484,'Palkia','484',true,'legendary',2),
(485,'Heatran','485',true,'legendary',2),
(486,'Regigigas','486',true,'legendary',2),
(487,'Giratina','487',true,'legendary',2),
(488,'Cresselia','488',true,'legendary',2),
(489,'Phione','489',true,'mythical',1),
(490,'Manaphy','490',true,'mythical',1),
(491,'Darkrai','491',true,'mythical',1),
(492,'Shaymin','492',true,'mythical',1),
(493,'Arceus','493',true,'mythical',1),
(494,'Victini','494',true,'mythical',1),
(509,'Felilou','509',true,'common',20),
(510,'Kleoparda','510',true,'rare',8),
(638,'Kobalium','638',true,'legendary',2),
(639,'Terrakium','639',true,'legendary',2),
(640,'Viridium','640',true,'legendary',2),
(641,'Boreos','641',true,'legendary',2),
(642,'Voltolos','642',true,'legendary',2),
(643,'Reshiram','643',true,'legendary',2),
(644,'Zekrom','644',true,'legendary',2),
(645,'Demeteros','645',true,'legendary',2),
(646,'Kyurem','646',true,'legendary',2),
(647,'Keldeo','647',true,'mythical',1),
(648,'Meloetta','648',true,'mythical',1),
(649,'Genesect','649',true,'mythical',1),
(678,'Psiaugon','678',true,'rare',8),
(700,'Feelinara','700',true,'rare',8),
(716,'Xerneas','716',true,'legendary',2),
(717,'Yveltal','717',true,'legendary',2),
(718,'Zygarde','718',true,'legendary',2),
(719,'Diancie','719',true,'mythical',1),
(720,'Hoopa','720',true,'mythical',1),
(721,'Volcanion','721',true,'mythical',1),
(772,'Typ:Null','772',true,'legendary',2),
(773,'Amigento','773',true,'legendary',2),
(785,'Kapu-Riki','785',true,'legendary',2),
(786,'Kapu-Fala','786',true,'legendary',2),
(787,'Kapu-Toro','787',true,'legendary',2),
(788,'Kapu-Kime','788',true,'legendary',2),
(789,'Cosmog','789',true,'legendary',2),
(790,'Cosmovum','790',true,'legendary',2),
(791,'Solgaleo','791',true,'legendary',2),
(792,'Lunala','792',true,'legendary',2),
(800,'Necrozma','800',true,'legendary',2),
(801,'Magearna','801',true,'mythical',1),
(802,'Marshadow','802',true,'mythical',1),
(807,'Zeraora','807',true,'mythical',1),
(808,'Meltan','808',true,'mythical',1),
(809,'Melmetal','809',true,'mythical',1),
(888,'Zacian','888',true,'legendary',2),
(889,'Zamazenta','889',true,'legendary',2),
(890,'Endynalos','890',true,'legendary',2),
(891,'Dakuma','891',true,'legendary',2),
(892,'Wulaosu','892',true,'legendary',2),
(893,'Zarude','893',true,'mythical',1),
(894,'Regieleki','894',true,'legendary',2),
(895,'Regidrago','895',true,'legendary',2),
(896,'Polaross','896',true,'legendary',2),
(897,'Phantoross','897',true,'legendary',2),
(898,'Coronospa','898',true,'legendary',2),
(905,'Cupidos','905',true,'legendary',2),
(1001,'Chongjian','1001',true,'legendary',2),
(1002,'Baojian','1002',true,'legendary',2),
(1003,'Dinglu','1003',true,'legendary',2),
(1004,'Yuyu','1004',true,'legendary',2),
(1007,'Koraidon','1007',true,'legendary',2),
(1008,'Miraidon','1008',true,'legendary',2),
(1014,'Boninu','1014',true,'legendary',2),
(1015,'Benesaru','1015',true,'legendary',2),
(1016,'Beatori','1016',true,'legendary',2),
(1017,'Ogerpon','1017',true,'legendary',2),
(1024,'Terapagos','1024',true,'legendary',2),
(1025,'Infamomo','1025',true,'mythical',1)
on conflict(id) do update set name=excluded.name,rarity=excluded.rarity,weight=excluded.weight,active=true;

create table public.pokemon_artwork (
 key text primary key check(key ~ '^[0-9]{1,4}(-female)?(:shiny)?$'),
 species_id integer not null references public.pokemon_species(id),
 form text not null default 'default' check(form='default' or (form='female' and species_id=678)),
 shiny boolean not null,
 unique(species_id,form,shiny)
);
alter table public.pokemon_artwork enable row level security;
revoke all on public.pokemon_artwork from public,anon,authenticated,service_role;
insert into public.pokemon_artwork(key,species_id,shiny)
select asset_key||case when shiny then ':shiny' else '' end,id,shiny
from public.pokemon_species cross join(values(false),(true)) as variants(shiny);
insert into public.pokemon_artwork(key,species_id,form,shiny) values
 ('678-female',678,'female',false),('678-female:shiny',678,'female',true);
alter table public.catalog_items drop constraint catalog_items_pokemon_asset_key_fkey;
alter table public.catalog_items add constraint catalog_items_pokemon_asset_key_fkey
 foreign key(pokemon_asset_key) references public.pokemon_artwork(key);

alter table public.pokemon_encounters add column shiny boolean not null default false;
alter table public.pokemon_encounters add column form text not null default 'default'
 check(form='default' or(form='female' and species_id=678));
alter table public.pokemon_catches add column shiny boolean not null default false;
alter table public.pokemon_catches add column form text not null default 'default'
 check(form='default' or(form='female' and species_id=678));
alter table public.pokemon_catches drop constraint pokemon_catches_pkey;
alter table public.pokemon_catches add primary key(user_id,species_id,form,shiny);

create or replace function public.pokemon_read_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare owner uuid:=auth.uid();
begin
 if owner is null or not exists(select 1 from public.pokemon_testers where user_id=owner and enabled) then
  return jsonb_build_object('allowed',false,'enabled',false,'catches','[]'::jsonb);
 end if;
 return jsonb_build_object('allowed',true,
  'enabled',coalesce((select enabled from public.pokemon_settings where user_id=owner),false),
  'catches',coalesce((select jsonb_agg(jsonb_build_object('species_id',species_id,'shiny',shiny,'form',form,'count',count,'catalog_id',catalog_id) order by species_id,form,shiny)
   from public.pokemon_catches where user_id=owner),'[]'::jsonb));
end; $$;

-- Internal factory. Even manual/test requests require an enrolled authenticated
-- account. Normal callers cannot choose a species, shiny or form.
create function public.pokemon_create_encounter(p_id uuid,p_test boolean,p_species_id integer,p_shiny boolean,p_form text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester(); found public.pokemon_encounters;
 chosen integer; selected_shiny boolean; selected_form text;
begin
 if p_id is null then raise exception 'invalid_encounter' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 if not coalesce((select enabled from public.pokemon_settings where user_id=owner),false) then
  raise exception 'pokemon_mode_disabled' using errcode='PT403';
 end if;
 select * into found from public.pokemon_encounters where id=p_id;
 if found.id is not null then
  if found.user_id<>owner then raise exception 'encounter_not_found' using errcode='PT404'; end if;
  if found.outcome is not null or found.expires_at<=now() then raise exception 'encounter_expired' using errcode='PT410'; end if;
 else
  update public.pokemon_encounters set outcome='dismissed',finished_at=now()
   where user_id=owner and outcome is null and(expires_at<=now() or p_test);
  select * into found from public.pokemon_encounters where user_id=owner and outcome is null;
  if found.id is null then
   if not p_test and exists(select 1 from public.pokemon_encounters where user_id=owner and created_at>now()-interval '3 seconds') then
    raise exception 'encounter_cooldown' using errcode='PT429';
   end if;
   if p_test and p_species_id is not null then
    select id into chosen from public.pokemon_species where id=p_species_id and active;
   else
    select id into chosen from public.pokemon_species where active
     order by -ln(greatest(random(),0.000000001))/weight limit 1;
   end if;
   if chosen is null then raise exception 'no_active_pokemon' using errcode='22023'; end if;
   selected_shiny:=case when p_test and p_shiny is not null then p_shiny else random()<1.0/64 end;
   selected_form:=case when p_test and p_form is not null then p_form
                       when chosen=678 and random()<0.5 then 'female' else 'default' end;
   if not exists(select 1 from public.pokemon_artwork where species_id=chosen and form=selected_form and shiny=selected_shiny) then
    raise exception 'invalid_pokemon_variant' using errcode='22023';
   end if;
   insert into public.pokemon_encounters(id,user_id,species_id,shiny,form)
    values(p_id,owner,chosen,selected_shiny,selected_form) returning * into found;
  end if;
 end if;
 return jsonb_build_object('id',found.id,'species_id',found.species_id,'shiny',found.shiny,'form',found.form,'expires_at',found.expires_at);
end; $$;
revoke all on function public.pokemon_create_encounter(uuid,boolean,integer,boolean,text) from public,anon,authenticated,service_role;

create or replace function public.pokemon_start_encounter(p_id uuid)
returns jsonb language sql security definer set search_path='' as $$
 select public.pokemon_create_encounter(p_id,false,null,null,null);
$$;
create function public.pokemon_test_encounter(p_id uuid,p_species_id integer default null,p_shiny boolean default null,p_form text default null)
returns jsonb language sql security definer set search_path='' as $$
 select public.pokemon_create_encounter(p_id,true,p_species_id,p_shiny,p_form);
$$;
revoke all on function public.pokemon_test_encounter(uuid,integer,boolean,text) from public,anon,authenticated,service_role;
grant execute on function public.pokemon_test_encounter(uuid,integer,boolean,text) to authenticated;

create or replace function public.pokemon_finish_encounter(p_id uuid,p_outcome text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner uuid:=public.pokemon_require_tester(); found public.pokemon_encounters;
 caught public.pokemon_catches; species public.pokemon_species; profile uuid; artwork text; title text;
begin
 if p_outcome is null or p_outcome not in ('caught','fled','dismissed') then raise exception 'invalid_outcome' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,281126));
 select * into found from public.pokemon_encounters where id=p_id and user_id=owner for update;
 if found.id is null then raise exception 'encounter_not_found' using errcode='PT404'; end if;
 if found.outcome is not null then
  if found.outcome<>p_outcome then raise exception 'encounter_already_finished' using errcode='PT409'; end if;
  return public.pokemon_read_state();
 end if;
 if found.expires_at<=now() then raise exception 'encounter_expired' using errcode='PT410'; end if;
 if p_outcome='caught' then
  select * into species from public.pokemon_species where id=found.species_id;
  select * into caught from public.pokemon_catches where user_id=owner and species_id=found.species_id and shiny=found.shiny and form=found.form;
  select key into artwork from public.pokemon_artwork where species_id=found.species_id and shiny=found.shiny and form=found.form;
  if artwork is null then raise exception 'missing_pokemon_artwork' using errcode='22023'; end if;
  profile:=caught.catalog_id;
  if profile is null then
   profile:=gen_random_uuid();
   title:=species.name||case when found.species_id=678 then case when found.form='female' then ' ♀' else ' ♂' end else '' end
    ||case when found.shiny then ' ✨' else '' end;
   insert into public.catalog_items(id,owner_id,name,description,pokemon_asset_key)
    values(profile,owner,title,'Gefangen im deluLu Pokémon-Event',artwork);
  end if;
  insert into public.pokemon_catches(user_id,species_id,shiny,form,count,catalog_id)
   values(owner,found.species_id,found.shiny,found.form,1,profile)
  on conflict(user_id,species_id,form,shiny) do update set count=public.pokemon_catches.count+1,catalog_id=excluded.catalog_id,last_caught_at=now();
 end if;
 update public.pokemon_encounters set outcome=p_outcome,finished_at=now() where id=found.id;
 delete from public.pokemon_encounters e where e.user_id=owner and e.finished_at<now()-interval '1 day';
 return public.pokemon_read_state();
end; $$;
notify pgrst,'reload schema';
commit;
