import type { PokemonDailyState } from './pokemon.repository'

export function swissDay(now = new Date()): string {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(now)
    const part = (type: string) => parts.find((p) => p.type === type)!.value
    return `${part('year')}-${part('month')}-${part('day')}`
}

// Offline lab only. Connected accounts use the database's clock and receipt.
export function localDailyState(lastDay: string | null, now = new Date()): PokemonDailyState {
    const day = swissDay(now)
    return { day, available: lastDay !== day, resumable: false, resetsAt: null }
}
