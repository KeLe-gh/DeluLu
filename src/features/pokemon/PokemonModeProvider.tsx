import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PokemonModeContext } from './pokemon.context'
import { variantKey, chooseLocalPokemon } from './model/pokemon.types'
import { chooseEntrance } from './model/entrances'
import type { DemoCatch, EncounterResult, EntranceStyle } from './model/pokemon.types'
import type { PokemonDailyState, PokemonEncounterToken, PokemonRepository, PokemonState } from './model/pokemon.repository'
import { WalkingPokemon } from './components/WalkingPokemon'
import { PokemonEncounter } from './components/PokemonEncounter'
import { Pokedex } from './components/Pokedex'
import './Pokemon.css'
import { createEncounterId } from './model/createEncounterId'
import { EncounterCountdown } from './model/encounterTiming'
import { localDailyState } from './model/dailyEncounter'
import { PokemonEventDecoration } from './components/PokemonEventDecoration'

function subscribeVisibility(change: () => void) {
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
}
function errorCode(error: unknown) {
    return error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
}

export default function PokemonModeProvider({ children, lab = false, repository }: {
    children: ReactNode; lab?: boolean; repository?: PokemonRepository
}) {
    const [enabled, setEnabled] = useState(false)
    const [allowed, setAllowed] = useState(!repository)
    const [portraits, setPortraits] = useState<Record<string, boolean>>({})
    const [wild, setWild] = useState<PokemonEncounterToken | null>(null)
    const [encounter, setEncounter] = useState<PokemonEncounterToken | null>(null)
    const [confirmedEncounterId, setConfirmedEncounterId] = useState<string | null>(null)
    const [pokedexSpecies, setPokedexSpecies] = useState<number | null>(null)
    const [catches, setCatches] = useState<DemoCatch[]>([])
    const [decoration, setDecoration] = useState(false)
    const [daily, setDaily] = useState<PokemonDailyState | null>(() => repository ? null : localDailyState(null))
    const [busy, setBusy] = useState(Boolean(repository))
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [saveError, setSaveError] = useState('')
    const [request, setRequest] = useState(0)
    const visible = useSyncExternalStore(subscribeVisibility, () => !document.hidden)
    const busyUntil = useRef(0)
    const busyRef = useRef(Boolean(repository))
    const savingRef = useRef(false)
    const countdown = useRef(new EncounterCountdown())
    const lastLocalDaily = useRef<string | null>(null)
    const pendingDaily = useRef<string | null>(null)
    const lastEntrance = useRef<EntranceStyle | null>(null)
    const pendingStart = useRef<string | null>(null)
    const savedEncounter = useRef<string | null>(null)
    const mounted = useRef(false)

    function decorate(token: PokemonEncounterToken, forced?: EntranceStyle): PokemonEncounterToken {
        const entrance = forced ?? chooseEntrance(lastEntrance.current)
        lastEntrance.current = entrance
        return { ...token, entrance }
    }
    function localToken(id: string): PokemonEncounterToken {
        const pokemon = chooseLocalPokemon()
        return { id, pokemon, shiny: Math.random() < 1 / 64, form: pokemon.id === 678 && Math.random() < .5 ? 'female' : 'default' }
    }
    useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])
    const accept = useCallback((state: PokemonState) => {
        setAllowed(state.allowed); setEnabled(state.enabled); setCatches(state.catches)
        if (!state.allowed || !state.enabled) setPokedexSpecies(null)
        setPortraits(state.portraits); setDecoration(state.decoration); setDaily(state.daily)
    }, [])

    useEffect(() => {
        if (!repository || !visible) return
        let active = true
        async function load() {
            try {
                const state = await repository!.read()
                if (active) { accept(state); setError('') }
            } catch {
                if (active) setError('Der Pokémon-Spielstand konnte nicht geladen werden. Bitte versuche es erneut.')
            } finally {
                if (active) { busyRef.current = false; setBusy(false) }
            }
        }
        void load()
        return () => { active = false }
    }, [repository, request, visible, accept])

    useEffect(() => {
        if (!visible || !daily?.resetsAt || !repository) return
        const timer = setTimeout(() => setRequest((value) => value + 1), Math.max(1000, Date.parse(daily.resetsAt) - Date.now() + 250))
        return () => clearTimeout(timer)
    }, [daily, repository, visible])

    useEffect(() => {
        if (repository || !visible) return
        const timer = setInterval(() => setDaily(localDailyState(lastLocalDaily.current)), 60_000)
        return () => clearInterval(timer)
    }, [repository, visible])

    useEffect(() => {
        const down = () => { busyUntil.current = Infinity }
        const up = () => { busyUntil.current = performance.now() + 1200 }
        document.addEventListener('pointerdown', down)
        document.addEventListener('pointerup', up)
        document.addEventListener('pointercancel', up)
        window.addEventListener('blur', up)
        return () => {
            document.removeEventListener('pointerdown', down)
            document.removeEventListener('pointerup', up)
            document.removeEventListener('pointercancel', up)
            window.removeEventListener('blur', up)
        }
    }, [])

    useEffect(() => {
        if (!allowed || !enabled || !visible || wild || encounter) return
        let timer: ReturnType<typeof setTimeout>
        let active = true
        async function spawn() {
            if (busyRef.current || performance.now() < busyUntil.current || document.querySelector('dialog[open], [aria-modal="true"], input:focus, textarea:focus, select:focus')) {
                timer = setTimeout(() => void spawn(), 1500)
                return
            }
            busyRef.current = true
            try {
                pendingStart.current ??= createEncounterId()
                const token = repository ? await repository.begin(pendingStart.current) : localToken(pendingStart.current)
                if (active) { countdown.current.reset(); pendingStart.current = null; setWild(decorate(token)); setError('') }
            } catch (cause) {
                if (active) {
                    const code = errorCode(cause)
                    if (code === 'PT410' || code === 'PT403') pendingStart.current = null
                    if (code === '42501') { setAllowed(false); setEnabled(false) }
                    else {
                        setError('Die Begegnung konnte nicht geladen werden. Wir versuchen es erneut.')
                        timer = setTimeout(() => void spawn(), 5000)
                    }
                }
            } finally { busyRef.current = false }
        }
        const clock = countdown.current
        timer = setTimeout(() => void spawn(), clock.start(performance.now()))
        return () => { active = false; clearTimeout(timer); clock.pause(performance.now()) }
    }, [allowed, enabled, visible, wild, encounter, repository])

    const leave = useCallback(() => {
        setWild(null)
        if (repository && wild) void repository.finish(wild.id, 'dismissed').then((state) => {
            if (mounted.current) accept(state)
        }).catch(() => {
            // No reward is involved. A subsequent start can resume the active token.
        })
    }, [repository, wild, accept])

    async function toggle() {
        if (busyRef.current || savingRef.current) return
        if (!repository) {
            countdown.current.reset()
            setEnabled((value) => !value); setWild(null); setEncounter(null); setPokedexSpecies(null); busyUntil.current = 0
            return
        }
        busyRef.current = true; setBusy(true); setError('')
        try {
            const state = await repository.setMode(!enabled)
            if (mounted.current) { accept(state); countdown.current.reset(); setWild(null); setEncounter(null); setPokedexSpecies(null); pendingStart.current = null; busyUntil.current = 0 }
        } catch {
            if (mounted.current) setError('Der Pokémon-Modus konnte nicht gespeichert werden. Bitte versuche es erneut.')
        } finally { busyRef.current = false; if (mounted.current) setBusy(false) }
    }
    async function toggleDecoration() {
        if (!enabled || busyRef.current || savingRef.current) return
        if (!repository) { setDecoration((value) => !value); return }
        const next = !decoration
        setDecoration(next)
        busyRef.current = true; setBusy(true); setError('')
        try {
            const state = await repository.setDecoration(next)
            if (mounted.current) accept(state)
        } catch { if (mounted.current) { setDecoration(!next); setError('Die Poké-Deko konnte nicht gespeichert werden. Bitte versuche es erneut.') } }
        finally { busyRef.current = false; if (mounted.current) setBusy(false) }
    }
    async function dailyEncounter() {
        if (!enabled || !allowed || wild || encounter || busyRef.current || savingRef.current) return
        if (!repository) {
            const state = localDailyState(lastLocalDaily.current)
            if (!state.available) { setDaily(state); return }
            lastLocalDaily.current = state.day; setDaily(localDailyState(state.day))
            countdown.current.reset(); setWild(decorate({ ...localToken(createEncounterId()), daily: true }))
            return
        }
        busyRef.current = true; setBusy(true); setError('')
        try {
            pendingDaily.current ??= createEncounterId()
            const response = await repository.daily(pendingDaily.current)
            if (mounted.current) {
                accept(response.state); pendingDaily.current = null; pendingStart.current = null
                countdown.current.reset(); setWild(decorate(response.encounter))
            }
        } catch (cause) {
            if (mounted.current) {
                if (['PT409', 'PT410'].includes(errorCode(cause))) {
                    pendingDaily.current = null
                    try {
                        const state = await repository.read()
                        if (mounted.current) {
                            accept(state)
                            setError(state.daily?.available
                                ? 'Es ist noch eine Begegnung offen. Beende sie zuerst oder versuche es in ein paar Minuten erneut.'
                                : 'Diese Tagesbegegnung wurde bereits gestartet oder beendet. Versuche es morgen wieder.')
                        }
                    } catch { if (mounted.current) setError('Dein Spielstand konnte nicht bestätigt werden. Bitte lade ihn erneut.') }
                } else setError('Die Tagesbegegnung konnte nicht bestätigt werden. Bitte versuche es erneut; sie wird nicht doppelt verbraucht.')
            }
        } finally { busyRef.current = false; if (mounted.current) setBusy(false) }
    }
    function meet(token: PokemonEncounterToken) { setWild(null); setEncounter(token); setSaveError('') }

    async function finish(result: EncounterResult, close = true) {
        if (!encounter || savingRef.current) return
        if (savedEncounter.current === encounter.id) { if (close) setEncounter(null); return }
        if (!repository) {
            if (result === 'caught') setCatches((previous) => {
                const existing = previous.find((c) => variantKey(c.pokemon.id, c) === variantKey(encounter.pokemon.id, encounter))
                return existing ? previous.map((c) => variantKey(c.pokemon.id, c) === variantKey(encounter.pokemon.id, encounter) ? { ...c, count: c.count + 1 } : c)
                    : [...previous, { pokemon: encounter.pokemon, shiny: encounter.shiny, form: encounter.form, count: 1 }]
            })
            savedEncounter.current = encounter.id; setConfirmedEncounterId(encounter.id)
            if (close) setEncounter(null)
            busyUntil.current = performance.now() + 2000
            return
        }
        savingRef.current = true; setSaving(true); setSaveError('')
        try {
            const state = await repository.finish(encounter.id, result)
            if (!mounted.current) return
            accept(state); savedEncounter.current = encounter.id; setConfirmedEncounterId(encounter.id)
            if (close) setEncounter(null)
            busyUntil.current = performance.now() + 2000
        } catch (cause) {
            if (!mounted.current) return
            if (['PT410', 'PT409', 'PT404'].includes(errorCode(cause))) {
                try {
                    const state = await repository.read()
                    if (mounted.current) { accept(state); setEncounter(null); setError('Diese Begegnung ist bereits beendet oder abgelaufen. Deine Sammlung wurde aktualisiert.') }
                } catch { if (mounted.current) setSaveError('Dein Spielstand konnte nicht bestätigt werden. Bitte versuche es erneut.') }
            } else setSaveError('Speichern konnte nicht bestätigt werden. Bitte versuche es erneut; dein Fang wird nicht doppelt gezählt.')
        } finally { savingRef.current = false; if (mounted.current) setSaving(false) }
    }

    const caughtSaved = Boolean(encounter && confirmedEncounterId === encounter.id && catches.some((caught) =>
        variantKey(caught.pokemon.id, caught) === variantKey(encounter.pokemon.id, encounter),
    ))
    function openCaughtPokedex() {
        if (!encounter || !caughtSaved || savingRef.current) return
        setPokedexSpecies(encounter.pokemon.id)
        setEncounter(null)
    }

    async function selectPortrait(speciesId: number, shiny: boolean) {
        if (busyRef.current || savingRef.current) throw new Error('Bitte warte einen Moment und versuche es erneut.')
        if (!repository) { setPortraits((previous) => ({ ...previous, [speciesId]: shiny })); return }
        busyRef.current = true; setBusy(true)
        try {
            const state = await repository.selectPortrait(speciesId, shiny)
            if (mounted.current) accept(state)
        } catch { throw new Error('Das Pokédex-Bild konnte nicht gespeichert werden. Bitte versuche es erneut.') }
        finally { busyRef.current = false; if (mounted.current) setBusy(false) }
    }
    function reload() { if (!busyRef.current) { busyRef.current = true; setBusy(true); setRequest((value) => value + 1) } }
    return <PokemonModeContext.Provider value={{ enabled, allowed, persistent: Boolean(repository), busy: busy || saving, error, lab, catches, portraits, selectPortrait,
        decoration, daily, encounterActive: Boolean(wild || encounter),
        toggle: () => void toggle(), reload,
        toggleDecoration: () => void toggleDecoration(), dailyEncounter: () => void dailyEncounter(),
    }}>
        {children}
        {allowed && enabled && decoration && createPortal(<PokemonEventDecoration />, document.body)}
        {allowed && enabled && visible && wild && createPortal(
            <WalkingPokemon key={wild.id} pokemon={wild.pokemon} variant={wild} entrance={wild.entrance ?? 'bottom'} onMeet={() => meet(wild)} onLeave={leave} />, document.body,
        )}
        {allowed && enabled && encounter && createPortal(
            <PokemonEncounter key={encounter.id} pokemon={encounter.pokemon} variant={encounter}
                onFinish={(result) => void finish(result)}
                onCaught={() => void finish('caught', false)}
                caughtSaved={caughtSaved} onOpenPokedex={openCaughtPokedex}
                saving={saving} error={saveError} persistent={Boolean(repository)} />, document.body,
        )}
        {allowed && enabled && pokedexSpecies !== null && createPortal(
            <Pokedex initialSpeciesId={pokedexSpecies} catches={catches} persistent={Boolean(repository)} portraits={portraits}
                onSelectPortrait={selectPortrait} onClose={() => setPokedexSpecies(null)} />, document.body,
        )}
    </PokemonModeContext.Provider>
}
