import { pokemonRoster } from './pokemonRoster'
import { walkSprites } from './walkSprites'

export type PokemonRarity = 'common' | 'rare' | 'legendary' | 'mythical'
export type PokemonForm = 'default' | 'female'
export type EntranceStyle = 'top' | 'bottom' | 'peek-left' | 'peek-right'
export type WalkSprite = { frameWidth: number; frameHeight: number; frames: number }
export type SamplePokemon = {
    id: number
    name: string
    englishName: string
    rarity: PokemonRarity
    walk?: WalkSprite
}
export type PokemonVariant = { shiny: boolean; form: PokemonForm }
export type DemoCatch = PokemonVariant & { pokemon: SamplePokemon; count: number }
export type EncounterResult = 'caught' | 'fled' | 'dismissed'

export const allPokemon: readonly SamplePokemon[] = pokemonRoster.map((p) => ({ ...p, walk: walkSprites[p.id] }))
// Kept for the small offline regression fixture; connected encounters use allPokemon.
export const samplePokemon = allPokemon.filter((p) => [25, 133, 194, 393].includes(p.id))
export const rarityLabels: Record<PokemonRarity, string> = {
    common: 'Häufig', rare: 'Selten', legendary: 'Legendär', mythical: 'Mysteriös',
}
export function variantKey(pokemonId: number, variant: PokemonVariant) {
    return `${pokemonId}:${variant.form}:${variant.shiny ? 'shiny' : 'normal'}`
}
export function pokemonArtwork(pokemonId: number, variant: Partial<PokemonVariant> = {}) {
    return `/pokemon/artwork/${pokemonId}${variant.form === 'female' && pokemonId === 678 ? '-female' : ''}${variant.shiny ? '-shiny' : ''}.png`
}
export function pokemonDisplayName(pokemon: SamplePokemon, variant: PokemonVariant) {
    return pokemon.name + (pokemon.id === 678 ? variant.form === 'female' ? ' ♀' : ' ♂' : '') + (variant.shiny ? ' ✨' : '')
}

export function chooseLocalPokemon(random = Math.random): SamplePokemon {
    const weights: Record<PokemonRarity, number> = { common: 20, rare: 8, legendary: 2, mythical: 1 }
    let point = random() * allPokemon.reduce((sum, p) => sum + weights[p.rarity], 0)
    for (const pokemon of allPokemon) { point -= weights[pokemon.rarity]; if (point < 0) return pokemon }
    return allPokemon[allPokemon.length - 1]
}
