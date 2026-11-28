# Pokémon event artwork and data

Pokémon characters and original game artwork belong to their respective rights holders (The Pokémon Company / Nintendo / Creatures / GAME FREAK; Mystery Dungeon sprites include CHUNSOFT artwork). These are reference sprites, not generated artwork. Redistribution does not grant additional artwork rights.

## Portraits

Normal and shiny portraits for all 279 planned species, plus normal/shiny female Meowstic (PokeAPI form 10025):
https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon

560 portraits are stored once in public/pokemon/artwork. No Mega forms are included. The roster counts species, while the artwork also distinguishes male/female Meowstic and normal/shiny variants. Assets are loaded from the same app origin; the app does not hotlink a third-party image service.

## Walking sheets

https://github.com/PMDCollab/SpriteCollab/tree/master/sprite

272 valid eight-direction Walk sheets are included in public/pokemon/walk. Every sheet retains its source credit file as ID-credits.txt, including original authors/contributors and source license labels. Only the Walk animation is used.

No valid matching walking sheet was available in this source snapshot for Zarude, Wo-Chien, Chien-Pao, Ting-Lu, Miraidon Okidogi and Shiinotic. These species use their proper portrait with small bobbing movement while crossing the screen or peeking. Shiny and female appearances also use their correctly colored/form-specific portrait rather than an incorrect normal walking sheet.

## Data

Species IDs, German/English names and Legendary/Mythical flags:
https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv

279-species roster: Kanto 151, all additional Legendaries and Mythicals, all Eevee evolutions, and Kevin's requested extras/evolution families. Rarity weighting is our event balancing, not official Pokémon game data.

Retrieved and validated 2026-11-28. Preserve these credits and the per-sheet source credits in future increments.

## Pokédex-Datensatz

Typen (deutsche Namen), heutige Standard-Typenmatrix, sechs Basiswerte sowie Grösse/Gewicht der Standardform stammen aus PokéAPI, abgerufen am 28.11.2026:
https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv
https://pokeapi.co/docs/v2

Verwendete Tabellen: pokemon.csv, pokemon_types.csv, pokemon_stats.csv, types.csv, type_names.csv, type_efficacy.csv. Daraus ist src/features/pokemon/model/pokedexData.json mit 279 Datensätzen und der 18×18-Typenmatrix erzeugt. Typen, Werte und die lokale Kurzbeschreibung benötigen keine API-Abfrage. Für gefangene Arten mit einem deutschen Sonne-/Mond-Eintrag kann die Detailansicht zusätzlich den Originaltext nachladen. Die Basiswerte der vorhandenen männlichen/weiblichen Psiaugon-Formen sind identisch. Sonder-/Mega-Formen und Fähigkeiten sind nicht Teil der Schwächenberechnung; Shinys verändern keine Basiswerte. Der lokale Datensatz enthält eigenständig formulierte deutsche Kurzbeschreibungen als Fallback. Originaleinträge werden getrennt und nur für die gerade angezeigte gefangene Art geladen.

SHA-256 der verwendeten Quelldateien:

- pokemon.csv: eb8a7f59134bf3763a0f3072a7794cb097413e6f6027c380a92dd8d63082ab80
- pokemon_types.csv: f1fc4bfd657a034ea3bf6972423b10276424aa068577b304a78a08996425ba05
- pokemon_stats.csv: fa2c44263a3706468682fefc3e0b3c4f5487fe9febed7d4ebcd6939c34b16aa8
- types.csv: 37f039c8d722f47d51ba1c5c5ecf9b7007235b1a9a1af2827645c777b70307c8
- type_names.csv: bb92d0439a08b7dae00909a8db6d1af27422959f13f6c5e9ae065b99730cf863
- type_efficacy.csv: cdd7de4066680414d0a2433af805f139f425d6350cbf998ecab559a0fe8ff587

Die 279 Kurzbeschreibungen sind statisch im gleichen Datensatz hinterlegt. Sachliche Grundlage sind die Artbeschreibungen aus pokemon_species_flavor_text.csv (PokéAPI); keine Supabase-Einträge. Der nachfolgend beschriebene optionale Originaltext ersetzt diese lokale Kurzbeschreibung nach erfolgreichem Laden. Bei Legenden werden die entsprechenden Aussagen als Überlieferung bezeichnet. Quellen-/Berechnungshinweise bleiben in der Dokumentation, werden aber im Pokédex nicht angezeigt.

## Sonne/Mond und zusätzliche Arten

Für gefangene Pokémon bevorzugt die Detailansicht den deutschen Originaleintrag aus Sonne, sonst aus Mond. Quelle ist das offizielle PokéAPI-Datenarchiv:
https://github.com/PokeAPI/api-data/tree/master/data/api/v2/pokemon-species

Die App lädt nur den Datensatz der ausgewählten gefangenen Art, ohne Kontodaten, Cookies oder Referrer, und hält das Ergebnis für die laufende Seitensitzung im Speicher. Bei Fehler/Timeout/fehlendem deutschen Eintrag bleibt die lokale Kurzbeschreibung. sunMoonSpecies.json enthält nur die überprüften Art-IDs mit entsprechenden Texten (aktuell 118 der 279 Arten), keine Originaltexte. Zeilen-/Seitenumbrüche der Spieltexte werden für die Darstellung vereinheitlicht. Ultra-Sonne/-Mond und andere Sprachen werden nicht als Ersatz für Sonne/Mond gewählt.

Zusätzlich: Kosturso, Garstella, Corasonn, Frosdedje, Sankabuh (#769), Paragoni, Aggrostella, Gufa, Vibrava, Lamellux. Gengar und Rasaff waren bereits vorhanden. Für alle zehn neuen Arten sind normale und Shiny-Portraits ergänzt; neun besitzen passende Lauf-Sheets. Lamellux verwendet sein korrektes Portrait mit der bisherigen Bewegungsanimation. Mega-Pokémon sind auf Wunsch nicht ergänzt.
