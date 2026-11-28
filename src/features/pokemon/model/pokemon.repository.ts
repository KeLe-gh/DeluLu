import type { DemoCatch, EncounterResult, SamplePokemon, PokemonVariant, EntranceStyle } from './pokemon.types'

export type PokemonDailyState = { day: string; available: boolean; resumable: boolean; resetsAt: string | null }
export type PokemonState = { allowed: boolean; enabled: boolean; tester: boolean; decoration: boolean; daily: PokemonDailyState | null; catches: DemoCatch[]; portraits: Record<string, boolean> }
export type PokemonEncounterToken = PokemonVariant & { id: string; pokemon: SamplePokemon; entrance?: EntranceStyle; daily?: boolean }
export interface PokemonRepository {
    read(): Promise<PokemonState>
    setMode(enabled: boolean): Promise<PokemonState>
    setDecoration(enabled: boolean): Promise<PokemonState>
    daily(id: string): Promise<{ encounter: PokemonEncounterToken; state: PokemonState }>
    begin(id: string): Promise<PokemonEncounterToken>
    selectPortrait(speciesId: number, shiny: boolean): Promise<PokemonState>
    finish(id: string, result: EncounterResult): Promise<PokemonState>
}
