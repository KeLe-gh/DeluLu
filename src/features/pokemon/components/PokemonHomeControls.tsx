import { useContext, useState } from 'react'
import { PokemonModeContext } from '../pokemon.context'
import { allPokemon } from '../model/pokemon.types'
import { PokeBall } from './PokeBall'
import { Pokedex } from './Pokedex'
import { PokemonIntroDialog } from './PokemonIntroDialog'
import { hasSeenPokemonIntro, markPokemonIntroSeen } from '../model/pokemonIntro'

export function PokemonHomeControls() {
    const mode = useContext(PokemonModeContext)
    const [pokedexOpen, setPokedexOpen] = useState(false)
    const [introOpen, setIntroOpen] = useState(false)
    if (!mode) return null
    if (!mode.allowed) return mode.error ? <section className="pokemon-home"><p role="alert">{mode.error}</p><button className="pokemon-secondary" type="button" disabled={mode.busy} onClick={mode.reload}>Erneut laden</button></section> : null
    const discovered = new Set(mode.catches.map((c) => c.pokemon.id)).size
    const needsDatabaseUpdate = mode.persistent && mode.daily === null
    function toggleMode() {
        setPokedexOpen(false)
        if (!mode) return
        if (!mode.enabled && !hasSeenPokemonIntro()) { setIntroOpen(true); return }
        mode.toggle()
    }
    return <>
        {mode.enabled && <section className="pokemon-home" aria-label="Pokémon-Event">
            <div className="pokemon-home__intro"><span className="pokemon-eyebrow">Pokémon-Modus</span><h2>Ein kleines Abenteuer.</h2><p>Wer schaut wohl als Nächstes vorbei?</p>
                {mode.decoration && <span className="pokemon-theme-friends" aria-hidden="true"><img src="/pokemon/artwork/25.png" alt="" /><img src="/pokemon/artwork/133.png" alt="" /></span>}
            </div>
            <button type="button" className="pokemon-secondary" onClick={() => setPokedexOpen(true)}>Pokédex <span>{discovered} / {allPokemon.length}</span></button>
            {needsDatabaseUpdate && <div className="pokemon-update-note" role="status">
                <p>Die neuen Pokémon-Funktionen sind noch nicht bereit. Bitte versuche es später erneut.</p>
                <button type="button" className="pokemon-secondary" disabled={mode.busy} onClick={mode.reload}>Aktualisierung prüfen</button>
            </div>}
            {mode.daily && <div className="pokemon-daily">
                <button type="button" className="pokemon-secondary" disabled={mode.busy || mode.encounterActive || (!mode.daily.available && !mode.daily.resumable)} onClick={mode.dailyEncounter}>
                    {mode.daily.resumable ? 'Tagesbegegnung fortsetzen' : mode.daily.available ? 'Tägliche Begegnung' : 'Morgen wieder ✨'}
                </button>
                <p>{mode.daily.available ? 'Ein extra Besuch pro Tag. Die Pokémon unterwegs bleiben eine Überraschung.' : 'Dein heutiger Besuch ist eingelöst.'}</p>
            </div>}
            <label className="pokemon-decoration-option"><input type="checkbox" checked={mode.decoration} disabled={mode.busy || needsDatabaseUpdate} onChange={mode.toggleDecoration} />Poké-Deko</label>

        </section>}
        {mode.error && <p role="alert" className="pokemon-mode-error">{mode.error} <button type="button" className="pokemon-secondary" disabled={mode.busy} onClick={mode.reload}>Erneut laden</button></p>}
        <button type="button" className="pokemon-mode-toggle" aria-label="Pokémon-Modus" aria-pressed={mode.enabled} disabled={mode.busy}
            onClick={toggleMode}><PokeBall /><span>Pokémon {mode.enabled ? 'an' : 'aus'}</span></button>
        {introOpen && !mode.enabled && <PokemonIntroDialog onClose={() => setIntroOpen(false)} onStart={() => {
            markPokemonIntroSeen(); setIntroOpen(false); mode.toggle()
        }} />}
        {mode.enabled && pokedexOpen && <Pokedex catches={mode.catches} persistent={mode.persistent} portraits={mode.portraits} onSelectPortrait={mode.selectPortrait} onClose={() => setPokedexOpen(false)} />}
    </>
}
