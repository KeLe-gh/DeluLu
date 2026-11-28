import { pokemonRoster } from '../../pokemon/model/pokemonRoster'
const ids = new Set<number>(pokemonRoster.map((p) => p.id))

// Strict local-only resolver: database strings cannot become external URLs.
export function builtinProfileAssetUrl(id: string | null): string | null {
    const match = id?.match(/^pokemon:([0-9]{1,4})(-female)?(:shiny)?$/)
    if (!match || !ids.has(Number(match[1])) || (match[2] && match[1] !== '678')) return null
    return `/pokemon/artwork/${match[1]}${match[2] ?? ''}${match[3] ? '-shiny' : ''}.png`
}
export function uploadedProfileId(id: string | null): string | null {
    return id?.startsWith('pokemon:') ? null : id
}
