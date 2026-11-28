import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const supported = JSON.parse(readFileSync(new URL('../src/features/pokemon/model/sunMoonSpecies.json', import.meta.url)))
const roster = JSON.parse(readFileSync(new URL('../src/features/pokemon/model/roster.json', import.meta.url)))
assert.equal(new Set(supported).size, supported.length)
assert.ok(supported.every((id) => roster.some((pokemon) => pokemon.id === id)))
const source = readFileSync(new URL('../src/features/pokemon/model/sunMoonDescriptions.ts', import.meta.url), 'utf8')
    .replace("import sunMoonSpecies from './sunMoonSpecies.json'", 'const sunMoonSpecies = ' + JSON.stringify(supported))
const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText
const { selectSunMoonDescription, loadSunMoonDescription, cachedSunMoonDescription } = await import('data:text/javascript;base64,' + Buffer.from(output).toString('base64'))
const entry = (text, version = 'sun', language = 'de') => ({ flavor_text: text, version: { name: version }, language: { name: language } })
const response = (...entries) => ({ flavor_text_entries: entries })
assert.equal(selectSunMoonDescription(response(entry('English', 'sun', 'en'), entry('Mond', 'moon'), entry('Sonne\nmit\fUmbruch'))), 'Sonne mit Umbruch')
assert.equal(selectSunMoonDescription(response(entry('Ultra', 'ultra-sun'), entry('Mond', 'moon'))), 'Mond')
assert.equal(selectSunMoonDescription(response(entry('English', 'sun', 'en'))), null)
assert.equal(selectSunMoonDescription(response(null, {}, entry('   '))), null)
assert.equal(selectSunMoonDescription(null), null)
assert.equal(selectSunMoonDescription({ flavor_text_entries: 'bad' }), null)

const originalFetch = globalThis.fetch
let requests = 0, fail = true
const controller = new AbortController()
try {
    globalThis.fetch = async (url, options) => {
        requests++
        assert.equal(options.credentials, 'omit')
        assert.equal(options.referrerPolicy, 'no-referrer')
        assert.equal(options.signal, controller.signal)
        assert.ok(String(url).startsWith('https://raw.githubusercontent.com/PokeAPI/api-data/'))
        const id = Number(String(url).split('/').at(-2))
        if (id === 26 && fail) throw new Error('offline')
        if (id === 27 && fail) return { ok: true, json: async () => ({ id: 999, ...response(entry('Wrong species')) }) }
        return { ok: true, json: async () => ({ id, ...response(entry('Sonne')) }) }
    }
    assert.equal(await loadSunMoonDescription(25, controller.signal), 'Sonne')
    assert.equal(cachedSunMoonDescription(25), 'Sonne')
    assert.equal(await loadSunMoonDescription(25, controller.signal), 'Sonne')
    assert.equal(requests, 1, 'reopening a loaded entry reuses its description')
    assert.equal(await loadSunMoonDescription(1025, controller.signal), null)
    assert.equal(await loadSunMoonDescription(-1, controller.signal), null)
    assert.equal(requests, 1, 'no requests for unsupported/missing species')
    await assert.rejects(() => loadSunMoonDescription(26, controller.signal), /offline/)
    await assert.rejects(() => loadSunMoonDescription(27, controller.signal), /invalid_pokemon_description/)
    assert.equal(cachedSunMoonDescription(26), undefined, 'failures are not cached')
    fail = false
    assert.equal(await loadSunMoonDescription(26, controller.signal), 'Sonne', 'failed requests can be retried')
    assert.equal(await loadSunMoonDescription(27, controller.signal), 'Sonne', 'wrong response cannot poison the cache')
} finally { globalThis.fetch = originalFetch }
console.log('PASS: German Sun before Moon; excludes English/Ultra; whitespace cleanup, invalid data, request cancellation signal, public request without credentials, caching, unsupported species, failure/retry and wrong-species rejection.')
