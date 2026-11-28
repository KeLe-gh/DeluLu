const storageKey = 'delulu.pokemon.intro.v1'
let seenThisSession = false

// UI help preference only; all catches/settings still live in the repository.
export function hasSeenPokemonIntro(): boolean {
    if (seenThisSession) return true
    try { return localStorage.getItem(storageKey) === 'seen' }
    catch { return false }
}

export function markPokemonIntroSeen(): void {
    seenThisSession = true
    try { localStorage.setItem(storageKey, 'seen') }
    catch { /* Storage restrictions must not block activating the event. */ }
}
