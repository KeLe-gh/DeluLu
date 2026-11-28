import data from './pokedexData.json'
import type { DemoCatch, PokemonVariant } from './pokemon.types'

export const pokemonTypes = data.types
export const baseStatNames = ['KP', 'Angriff', 'Verteidigung', 'Spezial-Angriff', 'Spezial-Verteidigung', 'Initiative']
export function pokedexEntry(id: number) { return data.pokemon.find((entry) => entry.id === id)! }

// Multiply both defensive type matchups: an immunity also cancels a weakness.
// Abilities, battle transformations and historical generation rules are excluded.
export function typeWeaknesses(types: readonly number[]) {
    return pokemonTypes.map((type, index) => ({
        ...type,
        multiplier: types.reduce((value, defending) => value * data.matchups[index][defending - 1], 1),
    })).filter((type) => type.multiplier > 1)
}

export function pokedexPortrait(catches: readonly DemoCatch[], preference?: boolean): PokemonVariant {
    const hasShiny = catches.some((caught) => caught.shiny)
    const shiny = hasShiny && (preference ?? !catches.some((caught) => !caught.shiny))
    const caught = catches.find((entry) => entry.shiny === shiny) ?? catches[0]
    return { shiny, form: caught?.form ?? 'default' }
}
