import { useEffect, useState } from 'react'
import type { DemoCatch, SamplePokemon } from '../model/pokemon.types'
import { pokemonArtwork, rarityLabels } from '../model/pokemon.types'
import { baseStatNames, pokedexEntry, pokedexPortrait, pokemonTypes, typeWeaknesses } from '../model/pokedex'
import { cachedSunMoonDescription, loadSunMoonDescription } from '../model/sunMoonDescriptions'

const format = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 1 })

export function PokedexEntry({ pokemon, catches, preference, onSelectPortrait }: {
    pokemon: SamplePokemon
    catches: readonly DemoCatch[]
    preference?: boolean
    onSelectPortrait: (speciesId: number, shiny: boolean) => Promise<void>
}) {
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const entry = pokedexEntry(pokemon.id)
    const [description, setDescription] = useState(() => cachedSunMoonDescription(pokemon.id) ?? entry.description)
    useEffect(() => {
        const controller = new AbortController()
        let active = true
        const timeout = setTimeout(() => controller.abort(), 8000)
        void loadSunMoonDescription(pokemon.id, controller.signal).then((text) => {
            if (active && text) setDescription(text)
        }).catch(() => {
            // Keep the local description offline, after a timeout or on API failure.
        }).finally(() => clearTimeout(timeout))
        return () => { active = false; controller.abort(); clearTimeout(timeout) }
    }, [pokemon.id])
    const portrait = pokedexPortrait(catches, preference)
    const weaknesses = typeWeaknesses(entry.types)
    const hasShiny = catches.some((caught) => caught.shiny)
    async function select(shiny: boolean) {
        if (saving || portrait.shiny === shiny) return
        setSaving(true); setError('')
        try { await onSelectPortrait(pokemon.id, shiny) }
        catch { setError('Das Bild konnte nicht gespeichert werden. Bitte versuche es erneut.') }
        finally { setSaving(false) }
    }
    return <div className="pokedex-entry" aria-busy={saving}>
        <div className="pokedex-entry__portrait">
            <img src={pokemonArtwork(pokemon.id, portrait)} alt={`${pokemon.name}${portrait.shiny ? ' (Shiny)' : ''}`} />
            <span className="pokemon-rarity" data-rarity={pokemon.rarity}>{rarityLabels[pokemon.rarity]}</span>
            <p>{catches.length ? `${catches.reduce((total, caught) => total + caught.count, 0)}× gefangen` : 'Noch nicht gefangen'}</p>
        </div>
        <p className="pokedex-description">{description}</p>
        {hasShiny && <fieldset className="pokedex-portrait-choice" disabled={saving}>
            <legend>Bild im Pokédex</legend>
            <div>{[false, true].map((shiny) => <button key={String(shiny)} type="button" className="pokemon-secondary" aria-pressed={portrait.shiny === shiny}
                onClick={() => void select(shiny)}>{shiny ? 'Shiny ✨' : 'Normal'}</button>)}</div>
            <p role="status">{saving ? 'Wird gespeichert …' : 'Deine Bildauswahl gilt auch in der Übersicht.'}</p>
        </fieldset>}
        {error && <p role="alert">{error}</p>}
        <section aria-label="Typen"><h3>Typ</h3><div className="pokedex-types">{entry.types.map((id) => {
            const type = pokemonTypes.find((type) => type.id === id)!
            return <span key={id} className="pokedex-type" data-type={type.key}>{type.name}</span>
        })}</div></section>
        <dl className="pokedex-measurements"><div><dt>Grösse</dt><dd>{format.format(entry.height)} m</dd></div><div><dt>Gewicht</dt><dd>{format.format(entry.weight)} kg</dd></div></dl>
        <section aria-label="Schwächen"><h3>Schwächen</h3><div className="pokedex-types">{weaknesses.map((type) =>
            <span key={type.id} className="pokedex-type" data-type={type.key}>{type.name} <b>{type.multiplier}×</b></span>,
        )}{weaknesses.length === 0 && <p>Keine typbedingten Schwächen.</p>}</div>
        </section>
        <section aria-label="Basiswerte"><h3>Basiswerte</h3><dl className="pokedex-stats">{entry.stats.map((value, index) =>
            <div key={baseStatNames[index]}><dt>{baseStatNames[index]}</dt><dd><span>{value}</span><meter min={0} max={255} value={value} aria-label={baseStatNames[index]} /></dd></div>,
        )}</dl><p className="pokedex-stats-total">Gesamt <strong>{entry.stats.reduce((sum, value) => sum + value, 0)}</strong></p></section>
    </div>
}
