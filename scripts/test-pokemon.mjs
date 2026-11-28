import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/features/pokemon/model/throwPhysics.ts', import.meta.url), 'utf8')
const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { throwDestination, ballPosition, targetPosition, targetMotionSpeed, hitsTarget } = await import('data:text/javascript;base64,' + Buffer.from(output).toString('base64'))
const swipe = (dx, dy, duration = 100, hold = 0) => [
 { x: .5, y: .85, at: 0 },
 ...(hold ? [{ x: .5, y: .85, at: hold }] : []),
 { x: .5 + dx / 2, y: .85 + dy / 2, at: hold + duration / 2 },
 { x: .5 + dx, y: .85 + dy, at: hold + duration },
]
assert.equal(throwDestination([]), null)
assert.equal(throwDestination(swipe(0, .1)), null, 'downward swipes do not spend a ball')
assert.equal(throwDestination(swipe(0, -.02)), null, 'a tap or tiny movement is not a throw')
assert.equal(throwDestination(swipe(0, -.13, 1000)), null, 'slow dragging does not launch the ball')
const good = throwDestination(swipe(0, -.13, 90))
const bad = throwDestination(swipe(.32, -.13, 90))
assert.ok(good && bad)
assert.ok(bad.x > good.x, 'swiping right changes the trajectory')
assert.ok(throwDestination(swipe(0, -.13, 70)).y < throwDestination(swipe(0, -.13, 120)).y, 'faster flicks have greater reach at the same swipe distance')
assert.deepEqual(throwDestination(swipe(0, -.13, 90, 2000)), good, 'holding before a short flick does not weaken it')
const pausedSwipe = [...swipe(0, -.13, 90), { x: .5, y: .72, at: 400 }]
assert.equal(throwDestination(pausedSwipe), null, 'pausing after dragging is not a flick')
assert.deepEqual(ballPosition(good, 0), { x: .5, y: .85 })
assert.ok(Math.abs(ballPosition(good, 1).y - good.y) < 1e-10)
assert.notEqual(targetPosition(0).x, targetPosition(1).x, 'normal target moves')
assert.deepEqual(targetPosition(0, true), targetPosition(10, true), 'reduced motion holds the target still')
for (const [width, height] of [[390, 405], [320, 273], [1000, 420]]) {
 const samples = Array.from({ length: 91 }, (_, i) => i / 90)
 assert.ok(samples.some(t => hitsTarget(ballPosition(good, t), targetPosition(0, true), width, height)), 'well aimed throw can hit')
 assert.ok(!samples.some(t => hitsTarget(ballPosition(bad, t), targetPosition(0, true), width, height)), 'poor aim can miss')
}
const roster = JSON.parse(readFileSync(new URL('../src/features/pokemon/model/roster.json', import.meta.url)))
assert.equal(roster.length, 279)
assert.equal(new Set(roster.map(p => p.id)).size, 279)
assert.equal(roster.filter(p => p.rarity === 'legendary').length, 71)
assert.equal(roster.filter(p => p.rarity === 'mythical').length, 23)
for (const id of [133, 134, 135, 136, 196, 197, 470, 471, 700, 152, 153, 154, 195, 202, 194, 215, 216, 280, 281, 282, 475, 327, 317, 360, 393, 394, 395, 403, 404, 405, 509, 510, 678, 760, 747, 222, 478, 769, 708, 748, 771, 329, 756]) {
 assert.ok(roster.some(p => p.id === id), `requested species ${id} is present`)
}
console.log('PASS: short swipe velocity/direction, hold-then-flick, no-cost taps/slow drags/pauses, hit/miss across phone sizes, movement, reduced motion, 279 unique species, all requested additions.')

const entranceSource = readFileSync(new URL('../src/features/pokemon/model/entrances.ts', import.meta.url), 'utf8')
const entranceOutput = ts.transpileModule(entranceSource, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { chooseEntrance, entrancePosition } = await import('data:text/javascript;base64,' + Buffer.from(entranceOutput).toString('base64'))
for (const style of ['top', 'bottom', 'peek-left', 'peek-right']) {
    assert.notEqual(chooseEntrance(style, () => 0), style, 'automatic entrances must vary')
    for (const [width, height] of [[320, 568], [390, 844], [900, 600]]) {
        const pos = entrancePosition(style, .5, width, height, false, true)
        assert.ok(pos.y >= 60 && pos.y + 124 <= height, 'walker remains inside vertical viewport')
        assert.ok(Math.min(width, pos.x + 96) - Math.max(0, pos.x) >= 44, 'edge encounter keeps a usable touch target')
    }
}
console.log('PASS: varied entrances and visible edge touch targets on phone/desktop.')

assert.equal(targetMotionSpeed('common'), 1, 'normal encounter movement stays unchanged')
assert.ok(targetMotionSpeed('legendary') > targetMotionSpeed('rare'), 'Legendary targets move noticeably faster')
assert.equal(targetMotionSpeed('legendary'), 1.7 * 1.3, 'Legendary speed increases exactly 30% from the previous release')
assert.equal(targetMotionSpeed('mythical'), 1.8, 'Mythical speed stays unchanged')
const start = targetPosition(0).x
const normalMove = targetPosition(.15 * targetMotionSpeed('common')).x - start
const legendaryMove = targetPosition(.15 * targetMotionSpeed('legendary')).x - start
assert.ok(legendaryMove / normalMove > 2 && legendaryMove / normalMove < 2.3, 'faster targets remain within a moderate range')
assert.deepEqual(targetPosition(2 * targetMotionSpeed('legendary'), true), targetPosition(2, true), 'reduced-motion preference still wins')
console.log('PASS: unchanged normal speed, 30% faster Legendary targets and reduced-motion support.')

const timingSource = readFileSync(new URL('../src/features/pokemon/model/encounterTiming.ts', import.meta.url), 'utf8')
const timingOutput = ts.transpileModule(timingSource, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { encounterDelay, EncounterCountdown } = await import('data:text/javascript;base64,' + Buffer.from(timingOutput).toString('base64'))
let seed = 7781
const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
const waits = Array.from({ length: 100_000 }, () => encounterDelay(random))
assert.ok(waits.every((wait) => wait >= 30_000 && wait <= 300_000))
const meanWait = waits.reduce((sum, wait) => sum + wait, 0) / waits.length / 60_000
assert.ok(meanWait > 2.70 && meanWait < 2.80, 'waits cover the 30-second–5-minute range evenly')
const clock = new EncounterCountdown()
assert.equal(clock.start(0, () => .5), 2.75 * 60_000, 'even the first natural encounter uses the full wait')
clock.pause(60_000)
assert.equal(clock.start(9_000_000), 1.75 * 60_000, 'background time is not counted')
assert.equal(clock.start(9_060_000), .75 * 60_000, 'resuming does not reroll or reset the timer')
clock.pause(99_000_000)
assert.equal(clock.start(99_000_001), 0, 'overdue timers remain due')
clock.reset()
assert.equal(clock.start(99_000_001, () => .9), 273_000, 'a completed encounter draws a fresh delay')
console.log('PASS: uniform 30-second–5-minute range, no instant first spawn, and pause/resume without rerolling.')

const dailySource = readFileSync(new URL('../src/features/pokemon/model/dailyEncounter.ts', import.meta.url), 'utf8')
const dailyOutput = ts.transpileModule(dailySource, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { swissDay, localDailyState } = await import('data:text/javascript;base64,' + Buffer.from(dailyOutput).toString('base64'))
assert.equal(swissDay(new Date('2026-11-28T22:59:59Z')), '2026-11-28')
assert.equal(swissDay(new Date('2026-11-28T23:00:00Z')), '2026-11-29')
assert.equal(swissDay(new Date('2026-07-28T22:00:00Z')), '2026-07-29', 'Swiss daylight-saving time is respected')
assert.equal(localDailyState('2026-11-28', new Date('2026-11-28T12:00Z')).available, false)
assert.equal(localDailyState('2026-11-28', new Date('2026-11-28T23:00Z')).available, true)
console.log('PASS: offline daily receipt and Swiss winter/summer day boundaries.')

const configSource = readFileSync(new URL('../src/features/pokemon/pokemon.config.ts', import.meta.url), 'utf8')
async function configFor(env) {
    const source = configSource.replaceAll('import.meta.env', '(' + JSON.stringify(env) + ')')
    const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
    return import('data:text/javascript;base64,' + Buffer.from(output).toString('base64'))
}
for (const env of [
    { DEV: true, VITE_ENABLE_POKEMON: 'true', VITE_POKEMON_TEST_INTERVAL_SECONDS: '10' },
    { DEV: false, VITE_POKEMON_PREVIEW: 'true', VITE_POKEMON_TEST_TOOLS: 'true', VITE_POKEMON_TEST_INTERVAL_SECONDS: '10' },
]) {
    const config = await configFor(env)
    assert.equal(config.pokemonLabEnabled, undefined, 'offline test entry point is retired')
    assert.equal(config.pokemonTestInterval, undefined, 'legacy debug environment no longer creates a short interval')
    assert.equal(config.pokemonTestTools, undefined, 'test controls are removed')
}
assert.equal((await configFor({})).pokemonEnabled, false, 'feature stays off unless enabled explicitly')
console.log('PASS: old test flags cannot restore acceleration or test controls; default release stays off.')

const data = JSON.parse(readFileSync(new URL('../src/features/pokemon/model/pokedexData.json', import.meta.url)))
assert.deepEqual(data.pokemon.map((p) => p.id), roster.map((p) => p.id).sort((a,b) => a-b))
assert.equal(data.types.length, 18)
assert.equal(data.matchups.length, 18)
for (const row of data.matchups) {
    assert.equal(row.length, 18)
    assert.ok(row.every((value) => [0, .5, 1, 2].includes(value)))
}
for (const p of data.pokemon) {
    assert.equal(p.stats.length, 6)
    assert.ok(p.stats.every((value) => Number.isInteger(value) && value > 0 && value <= 255))
    assert.ok(p.types.length > 0 && p.types.length <= 2 && p.types.every((id) => id >= 1 && id <= 18))
    assert.ok(p.height > 0 && p.weight > 0)
}
const dexSource = readFileSync(new URL('../src/features/pokemon/model/pokedex.ts', import.meta.url), 'utf8')
    .replace("import data from './pokedexData.json'", 'const data = ' + JSON.stringify(data))
const dexOutput = ts.transpileModule(dexSource, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { pokedexEntry, typeWeaknesses, pokedexPortrait } = await import('data:text/javascript;base64,' + Buffer.from(dexOutput).toString('base64'))
const weakness = (id, key) => typeWeaknesses(pokedexEntry(id).types).find((t) => t.key === key)?.multiplier ?? 1
assert.deepEqual(pokedexEntry(25).stats, [35,55,40,50,50,90])
assert.deepEqual(pokedexEntry(6).types, [10,3])
assert.equal(weakness(6, 'rock'), 4, 'Charizard has a 4x Rock weakness')
assert.equal(weakness(6, 'ground'), 1, 'Flying immunity prevents a Ground weakness')
assert.equal(weakness(130, 'electric'), 4, 'Gyarados has a 4x Electric weakness')
assert.equal(weakness(195, 'grass'), 4, 'Quagsire has a 4x Grass weakness')
assert.equal(weakness(195, 'electric'), 1, 'Ground immunity cancels Water weakness')
assert.equal(weakness(282, 'dragon'), 1, 'Fairy immunity is respected')
const normal = { shiny:false, form:'default' }, shiny = { shiny:true, form:'default' }
assert.deepEqual(pokedexPortrait([normal,shiny]), normal, 'both caught keeps existing normal default')
assert.deepEqual(pokedexPortrait([normal,shiny],true), shiny, 'shiny preference is used')
assert.deepEqual(pokedexPortrait([shiny]), shiny, 'a first shiny is visible by default')
assert.deepEqual(pokedexPortrait([shiny],false), normal, 'owning a shiny unlocks normal preview too')
assert.deepEqual(pokedexPortrait([normal],true), normal, 'a missing shiny cannot be previewed by a stale preference')
assert.deepEqual(pokedexPortrait([{shiny:true,form:'female'}],false), {shiny:false,form:'female'}, 'female Meowstic keeps its form')
console.log('PASS: 279 complete Pokédex records, six stats, full type chart, doubled weaknesses/immunities, shiny/normal and female portraits.')
