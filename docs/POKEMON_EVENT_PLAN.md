> Aktueller Stand: Pokédex-Update nach dem Handy-Fix. Testknöpfe/10-Sekunden-Override entfernt, regulär 30 Sekunden–5 Minuten. Legendäre Fangziele +30 %, Pokédex-Details und kontobezogene Normal-/Shiny-Bildauswahl ergänzt. Ältere Abschnitte dokumentieren den Verlauf; aktuelle Anleitung: POKEMON_RELEASE.md.

# deluLu Pokémon event — agreed scope

Work on dev/pokemon and a separate Preview. Kevin chose the EXISTING Supabase project and his existing account for testing. Restrict Pokémon RPCs to enrolled test accounts. No merge/deployment to Production until Kevin approves the completed event. The earlier proposal for a separate test project is superseded.

- Pokémon mode starts off. Enable/disable from a Poké Ball button on the home screen only. When on, encounters can appear while using lists. The connected preview saves this preference per account; the offline lab resets it on refresh.
- One Pokémon at a time walks across the screen using directional sprite frames. Lists remain usable until the encounter is opened.
- Tap a Pokémon, swipe from the ball to throw. Direction and swipe length determine aim/power. Three misses end the encounter. Cancelled gestures cost no ball. Keyboard alternative and reduced-motion support.
- Implemented: authenticated catch persistence, duplicate counters, reusable catalog portraits, rarity, shinies, full Pokédex, daily bonus encounter and optional event decoration. Remaining before publication: Kevin's final real-iPhone acceptance check and explicit release decision.
- Catches remain after the event and when mode is disabled. Catalog entries belong to the catcher; existing shared-list ownership rules continue to apply. Repeated catches increase a counter rather than duplicate catalog entries. Normal and shiny variants need separate collection identities.
- Normal artwork is stored/served once per species/form, not uploaded for each user. The existing personal-photo cleanup must never delete shared event artwork.
- Roster: 269 species = 151 Kanto + 67 further Legendaries + 22 further Mythicals + 5 further Eevee evolutions + 24 requested additions. The JSON counts species, not regional/Mega/gender forms or shinies. Both male and female Meowstic appearances are included.
- Requested extra families: Chikorita/Bayleef/Meganium; Ralts/Kirlia/Gardevoir/Gallade; Piplup/Prinplup/Empoleon; Shinx/Luxio/Luxray; Purrloin/Liepard.
- Requested extras: Quagsire (assumed from 'Quagmire'), Wobbuffet, Wooper, Sneasel, Teddiursa, Spinda, Swalot, Wynaut, Meowstic. Jigglypuff/Pummeluff is already in Kanto.

## Increment 1

Four test species (Pikachu, Evoli, Felino, Plinfa), home-only toggle, walking, touch/mouse throws, misses/fleeing and in-memory collection with duplicate counts. Standalone lab imports no Supabase or auth modules and makes no backend requests. No migrations, uploads or catalog writes. Full roster included as data for the next increments; no artwork is downloaded at runtime from third-party services.

## Next increments

1. Test and tune the walking/throwing on Kevin's phone.
2. Add the backwards-compatible Pokémon schema to the existing project and enroll only Kevin’s existing test account.
3. Add atomic, authenticated catches, catalog asset references and account isolation; verify no duplicate reward on retry.
4. Expand artwork/variants and implement rarity, daily encounters, Pokédex and optional theme.
5. iPhone, shared-list, image-cleanup and storage regression checks. Measure actual asset footprint before deciding on Production release.

## Increment 2

Connected mode uses the existing .env.local and account. It is launched explicitly with `node scripts/pokemon-dev.mjs --connected`; the default launcher stays the offline lab. All new database tables are private; only checked RPCs access them. Non-test users receive no event controls. No production environment variables are edited.

Catches save automatically on a hit. Retrying a lost response reuses the encounter ID and cannot duplicate a reward. Repeated species increment one counter/catalog entry; deleting the catalog entry preserves collection progress and the next catch recreates its catalog entry. A custom uploaded photo overrides the shared event portrait; removing that custom photo restores the default Pokémon portrait.

This is a casual collection game: the server selects a species, restricts account access and prevents duplicate rewards; it does not cryptographically verify the client’s gesture/collision result. Normal/shiny variants, rarities and daily encounters follow later.

## Increment 3

- Full 269-species roster, normal/shiny variants and both Meowstic appearances (540 portraits).
- Natural encounters use per-species weights: common 20, rare 8, Legendary 2, Mythical 1. Natural shiny chance 1/64. Rarity also modestly changes target movement speed; reduced motion always keeps it stationary.
- Four entrances: top/bottom crossings and left/right peeks. Automatic encounters avoid repeating the previous entrance. A non-interactive viewport layer clips the edge art while keeping the rest of the app interactive.
- Pokédex replaces all collection wording, appears only while mode is enabled, and offers search, caught/missing/shiny filters, silhouettes, catch counters and species progress. Disabling mode hides it without deleting catches.
- Test controls return in development. They can choose a species, shiny, Meowstic form and entrance, and immediately show a wild Pokémon. Test catches persist in the existing test account. The test RPC remains enrollment-gated; no ordinary account gains test access. In a compiled Preview, VITE_POKEMON_TEST_TOOLS=true enables the controls; it is omitted for normal Production builds.
- Existing catch rows upgrade to normal/default form; their counts and catalog IDs remain unchanged. Normal/shiny and male/female forms have distinct counters/catalog characters.
- All portraits/sheets are shared local assets, not per-catch uploads. Measure total asset bytes in the increment report. Fallbacks and original credits are documented in POKEMON_ASSET_CREDITS.md.
- Remaining: daily guaranteed encounter, optional event appearance, final iPhone balancing and release checks. No Production release until Kevin explicitly approves the finished event.

## Increment 4 — small UI polish

Roaming sprites have no visible name tag; accessible names remain for assistive technology, and names still appear inside encounters and Pokédex. Legendary/Mythical catching targets move at multipliers 1.7/1.8 (previously 1.3/1.4), while common/rare remain 1/1.1. Hit area, balls, rarity odds and storage are unchanged; reduced motion still holds targets still.

On the first activation per browser/device, a brief German dialog explains encounters, swipe throws, the three attempts, Pokédex/catalog and the home toggle. Closing/cancelling leaves mode off and does not acknowledge the tutorial; Los geht’s marks it seen and activates the existing mode setting. The seen flag is a local UI preference only, with an in-memory fallback when storage is blocked. No new database migration. The modal is not auto-shown just because a saved account setting was already on.

## Increment 5 — timing, daily bonus and release preparation

- The regular natural wait, including the first, is uniformly random between 30 seconds and 5 minutes. The current development launcher temporarily uses a 10-second test interval. No initial instant spawn. Countdown pauses while the browser tab/app is hidden, preserving remaining time rather than rerolling. A full reload starts a fresh random wait. When due, typing, dragging or a modal delays the appearance until the interface is free. Debug encounters remain immediate.
- Home-only daily bonus button while mode is on. One server-chosen encounter per account per Swiss calendar day; resets at Europe/Zurich midnight with DST respected. This guarantees an opportunity, not a catch: three attempts still apply, and dismissing/missing the visit consumes it. Normal encounters remain independent and unlimited.
- Daily claim is serialized with existing encounters. Cross-tab/lost-response retries resume the same active encounter; replayed catches cannot duplicate rewards. An expired/finished daily visit cannot be claimed again that day. A single receipt in pokemon_settings avoids a growing claim-history table.
- Optional Poké-Deko checkbox on the home panel, saved per account. A Pokémon-style game-menu theme changes frames, header, menus and controls while mode is enabled. It preserves the user's app background and makes no extra image uploads or animations.
- New additive migration leaves the global release switch false. Existing testers can use the update; ordinary accounts remain excluded. A future deliberate release allows authenticated accounts, each with mode off by default. Test overrides remain restricted to enrolled testers even after release; normal accounts never get test UI. Production builds hide test tools and ignore the lab flag unless explicitly built as a Preview.
- Release and pause SQL plus exact environment/acceptance instructions are in POKEMON_RELEASE.md. Neither is automatically run by the importer/migration. The default frontend build still leaves Pokémon disabled.

### Increment 5 follow-up

The decoration is called Poké-Deko. When an older database response lacks daily/tester/decoration fields, the home panel now explains that the SQL update is pending, disables the unavailable decoration control and offers Aktualisierung prüfen. The explicit SQL filename is shown only on development/explicit test Preview builds; normal builds use a neutral availability message. Existing catches remain usable. Running the already included increment-5 migration and checking again restores daily/test controls and decoration persistence; no additional migration is required for this follow-up.

The follow-up replaces corner grass/flowers with an app-wide Pokémon-style game-menu skin: Pokédex-red header and blue lens, framed cream panels, Poké Ball menu icons, blue/gold controls and monospace text. Existing artwork provides Pikachu/Evoli on the mode panel. The scope is removed on disable, mode off and unmount, restoring the previous theme. No personal photos/backgrounds or tier colours are rewritten. Kevin changed the natural encounter interval again: the current regular delay is uniformly random 30 seconds–5 minutes, with a temporary 10-second development override. Daily and test encounters stay immediate.

## Increment 6 — short swipe throws and one app-wide timer

- The intro explains the mode without giving an encounter interval. Its throw explanation uses a short, brisk upward swipe and release.
- One existing provider above DeluluApp owns the timer across home, catalog, media, owned/shared Top lists, tiers and cakes. Route changes do not remount this provider or reset the countdown. Background time remains paused and modal/input blocking remains in place.
- Regular interval: uniform 30 seconds–5 minutes. For this testing increment, the launcher sets 10 seconds. `--normal-timing` restores the regular interval without editing an env file. Overrides are available only to enrolled testers in development/explicit test Preview builds, and are ignored by normal Production builds.
- Recent swipe velocity and direction give the ball an impulse. A short flick can reach a Pokémon; there is no need to drag all the way towards the target. An enlarged invisible touch region makes it easier to start a throw. Taps, cancellation, slow dragging and paused gestures cost no ball. A hold followed by a flick remains valid. Flight is a little quicker; three throws, hit area, keyboard alternative and rarity movement remain unchanged.
- Poké-Deko adds the existing normal Teddiursa sprite beside deluLu and its purple heart. Disabling the theme removes it. No new artwork file or storage object.
- Pokédex behaviour was inspected, not changed: a caught normal variant is the portrait when both normal and shiny exist, regardless of catch order. Shiny counts and the sparkle remain visible. If only shiny exists, its shiny portrait is used.
- No database migration, release toggle, push or Production change in this increment.

## Local-phone compatibility fix after increment 6

HTTP LAN testing on a phone exposes getRandomValues but not randomUUID. The old direct calls crashed the Tier add dialog during rendering and produced the Top-list save-confirmation error before sending its write. Both failures were reproduced against the previous build. Shared createId now supplies the existing secure UUID v4 fallback across the app: rankings, tiers, catalog/media dialogs, uploads, chat and Pokémon encounters. Native UUID generation remains preferred where available. No database or timing changes. See LOCAL_PHONE_TESTING.md.
