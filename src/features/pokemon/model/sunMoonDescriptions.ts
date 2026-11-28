import sunMoonSpecies from './sunMoonSpecies.json'

const cache = new Map<number, string | null>()
function record(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
}

// Use the exact German Sun entry first, then Moon. Never substitute an English
// entry, an Ultra version or a description of an alternate species.
export function selectSunMoonDescription(value: unknown): string | null {
    const entries = record(value)?.flavor_text_entries
    if (!Array.isArray(entries)) return null
    for (const version of ['sun', 'moon']) {
        for (const raw of entries) {
            const entry = record(raw)
            if (record(entry?.language)?.name !== 'de' || record(entry?.version)?.name !== version || typeof entry?.flavor_text !== 'string') continue
            const text = entry.flavor_text.replace(/\u00ad/g, '').replace(/\s+/gu, ' ').trim()
            if (text && text.length <= 2000) return text
        }
    }
    return null
}

export function cachedSunMoonDescription(speciesId: number) { return cache.get(speciesId) }

// Only the displayed, caught species is requested. Public metadata stays in
// memory for this page session; no catch/account information is sent to PokéAPI.
// The small allowlist avoids requests for species with no German Sun/Moon entry.
export async function loadSunMoonDescription(speciesId: number, signal: AbortSignal): Promise<string | null> {
    if (!sunMoonSpecies.includes(speciesId)) return null
    if (cache.has(speciesId)) return cache.get(speciesId) ?? null
    const response = await fetch(`https://raw.githubusercontent.com/PokeAPI/api-data/master/data/api/v2/pokemon-species/${speciesId}/index.json`, {
        signal, credentials: 'omit', referrerPolicy: 'no-referrer',
    })
    if (!response.ok) throw new Error('pokemon_description_unavailable')
    const value: unknown = await response.json()
    if (record(value)?.id !== speciesId) throw new Error('invalid_pokemon_description')
    const text = selectSunMoonDescription(value)
    cache.set(speciesId, text)
    return text
}
