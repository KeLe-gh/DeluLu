import { useMemo, useRef, useState } from 'react'
import type { DemoCatch } from '../model/pokemon.types'
import { allPokemon, pokemonArtwork } from '../model/pokemon.types'
import { PokemonDialog } from './PokemonDialog'
import { PokedexEntry } from './PokedexEntry'
import { pokedexPortrait } from '../model/pokedex'

export function Pokedex({ catches, persistent, portraits, onSelectPortrait, onClose, initialSpeciesId }: {
    initialSpeciesId?: number
    catches: readonly DemoCatch[]; persistent: boolean; portraits: Record<string, boolean>
    onSelectPortrait: (speciesId: number, shiny: boolean) => Promise<void>; onClose: () => void
}) {
    const [selected, setSelected] = useState<number | null>(initialSpeciesId ?? null)
    const grid = useRef<HTMLDivElement>(null)
    const back = useRef<HTMLButtonElement>(null)
    const pokemon = allPokemon.find((p) => p.id === selected && catches.some((caught) => caught.pokemon.id === p.id))
    function open(id: number) {
        if (!catches.some((caught) => caught.pokemon.id === id)) return
        setSelected(id)
        requestAnimationFrame(() => { back.current?.focus(); back.current?.closest('dialog')?.scrollTo(0, 0) })
    }
    function returnToGrid() {
        const id = selected
        setSelected(null)
        requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-species="${id}"]`)?.focus())
    }
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')
    const index = useMemo(() => {
        const result = new Map<number, DemoCatch[]>()
        for (const caught of catches) result.set(caught.pokemon.id, [...(result.get(caught.pokemon.id) ?? []), caught])
        return result
    }, [catches])
    const shinyCount = catches.filter((c) => c.shiny).length
    const total = catches.reduce((sum, c) => sum + c.count, 0)
    const query = search.trim().toLocaleLowerCase('de-CH')
    const visible = allPokemon.filter((p) => {
        const caught = index.get(p.id) ?? []
        return `${p.id} ${p.name} ${p.englishName}`.toLocaleLowerCase('de-CH').includes(query)
            && (filter === 'all' || (filter === 'caught' && caught.length) || (filter === 'missing' && !caught.length) || (filter === 'shiny' && caught.some((c) => c.shiny)))
    })
    return <PokemonDialog label={pokemon ? `Pokédex: ${pokemon.name}` : 'Pokédex'} onClose={onClose} wide>
        <header className="pokemon-dialog__header">{pokemon && <button ref={back} type="button" className="pokemon-close" aria-label="Zurück zum Pokédex" onClick={returnToGrid}>←</button>}<div><span className="pokemon-eyebrow">{pokemon ? `#${String(pokemon.id).padStart(3, '0')}` : 'Deine Entdeckungen'}</span><h2>{pokemon?.name ?? 'Pokédex'}</h2></div>
            <button type="button" className="pokemon-close" aria-label="Pokédex schliessen" onClick={onClose}>×</button></header>
        {pokemon && <PokedexEntry key={pokemon.id} pokemon={pokemon} catches={index.get(pokemon.id) ?? []} preference={portraits[pokemon.id]} onSelectPortrait={onSelectPortrait} />}
        <div hidden={Boolean(pokemon)}>
        <div className="pokedex-toolbar">
            <p><strong>{index.size} / {allPokemon.length}</strong> Arten entdeckt <span>· {shinyCount} Shiny-Varianten ✨ · {total} Fänge</span></p>
            <progress value={index.size} max={allPokemon.length} aria-label="Entdeckte Pokémon-Arten" />
            <label className="sr-only" htmlFor="pokedex-search">Pokédex durchsuchen</label>
            <input id="pokedex-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name oder Pokédex-Nummer …" />
            <label className="sr-only" htmlFor="pokedex-filter">Pokédex filtern</label>
            <select id="pokedex-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">Alle Pokémon</option><option value="caught">Gefangen</option><option value="missing">Noch nicht gefangen</option><option value="shiny">Shinys ✨</option>
            </select>
        </div>
        <div ref={grid} className="pokedex-grid">{visible.map((p) => {
            const entries = index.get(p.id) ?? []
            const normal = entries.filter((c) => !c.shiny).reduce((n, c) => n + c.count, 0)
            const shiny = entries.filter((c) => c.shiny).reduce((n, c) => n + c.count, 0)
            const portrait = pokedexPortrait(entries, portraits[p.id])
            return <button type="button" disabled={entries.length === 0} onClick={() => open(p.id)} aria-label={entries.length ? `${p.name} – Details öffnen` : `Pokémon #${p.id} – Noch nicht entdeckt`} key={p.id} className="pokedex-card" data-caught={entries.length > 0} data-species={p.id}>
                <span className="pokedex-number">#{String(p.id).padStart(3, '0')}{shiny > 0 ? ' ✨' : ''}</span>
                <img src={pokemonArtwork(p.id, portrait)} alt="" loading="lazy" decoding="async" />
                <strong>{entries.length ? p.name : '???'}</strong>
                <span>{normal || shiny ? `${normal}× normal${shiny ? ` · ${shiny}× shiny` : ''}` : 'Noch nicht entdeckt'}</span>
                {p.id === 678 && entries.length > 0 && <span>{entries.some((c) => c.form === 'default') ? '♂ ' : ''}{entries.some((c) => c.form === 'female') ? '♀' : ''}</span>}
            </button>
        })}</div>
        {visible.length === 0 && <p className="pokedex-empty">Keine Pokémon gefunden.</p>}
        <p className="pokemon-demo-note pokemon-collection-note">{persistent ? 'Deine Fänge bleiben auch bei ausgeschaltetem Pokémon-Modus gespeichert.' : 'Offline-Fanglabor · diese Sammlung wird beim Neuladen zurückgesetzt.'}</p>
        </div>
    </PokemonDialog>
}
