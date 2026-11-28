import type { Json } from './database.types'

export type PokemonFunctions = {
    pokemon_select_portrait: { Args: { p_species_id: number; p_shiny: boolean }; Returns: Json }
    pokemon_read_state: { Args: Record<string, never>; Returns: Json }
    pokemon_set_mode: { Args: { p_enabled: boolean }; Returns: Json }
    pokemon_set_decoration: { Args: { p_enabled: boolean }; Returns: Json }
    pokemon_daily_encounter: { Args: { p_id: string }; Returns: Json }
    pokemon_start_encounter: { Args: { p_id: string }; Returns: Json }
    pokemon_finish_encounter: { Args: { p_id: string; p_outcome: string }; Returns: Json }
}
