import { supabase } from './client'
import type { PokemonRepository, PokemonState, PokemonEncounterToken } from '../../features/pokemon/model/pokemon.repository'
import { allPokemon } from '../../features/pokemon/model/pokemon.types'
import type { PokemonVariant } from '../../features/pokemon/model/pokemon.types'

function record(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Ungültige Pokémon-Antwort.')
    return value as Record<string, unknown>
}
function variant(row: Record<string, unknown>): PokemonVariant {
    const shiny = row.shiny ?? false, form = row.form ?? 'default'
    if (typeof shiny !== 'boolean' || !['default', 'female'].includes(String(form)) || (form === 'female' && row.species_id !== 678)) {
        throw new Error('Ungültige Pokémon-Variante.')
    }
    return { shiny, form: form as PokemonVariant['form'] }
}
function readState(value: unknown): PokemonState {
    const data = record(value)
    if (typeof data.allowed !== 'boolean' || typeof data.enabled !== 'boolean' || !Array.isArray(data.catches)) throw new Error('Ungültiger Pokémon-Spielstand.')
    const daily = data.daily == null ? null : record(data.daily)
    if (daily && (typeof daily.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(daily.day) ||
        typeof daily.available !== 'boolean' || typeof daily.resumable !== 'boolean' ||
        (daily.resets_at != null && (typeof daily.resets_at !== 'string' || !Number.isFinite(Date.parse(daily.resets_at)))))) {
        throw new Error('Ungültige Tagesbegegnung.')
    }
    if (data.decoration != null && typeof data.decoration !== 'boolean') throw new Error('Ungültige Poké-Deko.')
    const portraits = data.portraits == null ? {} : record(data.portraits)
    for (const [id, shiny] of Object.entries(portraits)) {
        if (!allPokemon.some((p) => String(p.id) === id) || typeof shiny !== 'boolean') throw new Error('Ungültiges Pokédex-Bild.')
    }
    return { portraits: portraits as Record<string, boolean>, allowed: data.allowed, enabled: data.enabled, tester: data.tester === true, decoration: data.decoration === true,
        daily: daily ? { day: daily.day as string, available: daily.available as boolean, resumable: daily.resumable as boolean, resetsAt: daily.resets_at as string | null } : null,
        catches: data.catches.map((raw) => {
        const row = record(raw), pokemon = allPokemon.find((p) => p.id === row.species_id), count = Number(row.count)
        if (!pokemon || !Number.isSafeInteger(count) || count < 1) throw new Error('Ungültiger Fang.')
        return { pokemon, count, ...variant(row) }
    }) }
}
function token(value: unknown): PokemonEncounterToken {
    const row = record(value), pokemon = allPokemon.find((p) => p.id === row.species_id)
    if (!pokemon || typeof row.id !== 'string' || !/^[0-9a-f-]{36}$/.test(row.id)) throw new Error('Ungültige Begegnung.')
    return { id: row.id, pokemon, ...variant(row) }
}
export const supabasePokemonRepository: PokemonRepository = {
    async read() {
        const { data, error } = await supabase.rpc('pokemon_read_state')
        if (error) throw error
        return readState(data)
    },
    async setMode(enabled) {
        const { data, error } = await supabase.rpc('pokemon_set_mode', { p_enabled: enabled })
        if (error) throw error
        return readState(data)
    },
    async setDecoration(enabled) {
        const { data, error } = await supabase.rpc('pokemon_set_decoration', { p_enabled: enabled })
        if (error) throw error
        return readState(data)
    },
    async daily(id) {
        const { data, error } = await supabase.rpc('pokemon_daily_encounter', { p_id: id })
        if (error) throw error
        const response = record(data)
        return { encounter: { ...token(response.encounter), daily: true }, state: readState(response.state) }
    },
    async begin(id) {
        const { data, error } = await supabase.rpc('pokemon_start_encounter', { p_id: id })
        if (error) throw error
        return token(data)
    },
    async selectPortrait(speciesId, shiny) {
        const { data, error } = await supabase.rpc('pokemon_select_portrait', { p_species_id: speciesId, p_shiny: shiny })
        if (error) throw error
        return readState(data)
    },
    async finish(id, result) {
        const { data, error } = await supabase.rpc('pokemon_finish_encounter', { p_id: id, p_outcome: result })
        if (error) throw error
        return readState(data)
    },
}
