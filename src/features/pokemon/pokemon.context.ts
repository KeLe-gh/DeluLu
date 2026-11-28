import { createContext } from 'react'
import type { DemoCatch } from './model/pokemon.types'
import type { PokemonDailyState } from './model/pokemon.repository'

export type PokemonMode = {
    enabled: boolean
    allowed: boolean
    persistent: boolean
    busy: boolean
    error: string
    lab: boolean
    decoration: boolean
    daily: PokemonDailyState | null
    encounterActive: boolean
    catches: readonly DemoCatch[]
    toggle: () => void
    toggleDecoration: () => void
    dailyEncounter: () => void
    portraits: Record<string, boolean>
    selectPortrait: (speciesId: number, shiny: boolean) => Promise<void>
    reload: () => void
}

export const PokemonModeContext = createContext<PokemonMode | null>(null)
