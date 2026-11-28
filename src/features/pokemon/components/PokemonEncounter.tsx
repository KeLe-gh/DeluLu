import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { EncounterResult, SamplePokemon, PokemonVariant } from '../model/pokemon.types'
import { ballOrigin, ballPosition, hitsTarget, targetPosition, targetMotionSpeed, throwDestination } from '../model/throwPhysics'
import type { Point, SwipePoint } from '../model/throwPhysics'
import { pokemonArtwork, pokemonDisplayName, rarityLabels } from '../model/pokemon.types'
import { PokeBall } from './PokeBall'
import { PokemonDialog } from './PokemonDialog'

type Phase = 'ready' | 'flying' | 'caught' | 'fled'
type Flight = { destination: Point; elapsed: number }

export function PokemonEncounter({ pokemon, onFinish, onCaught, onOpenPokedex, caughtSaved = false, saving = false, error = '', persistent = false, variant = { shiny: false, form: 'default' } }: {
    pokemon: SamplePokemon
    variant?: PokemonVariant
    onFinish: (result: EncounterResult) => void
    onCaught?: () => void
    onOpenPokedex?: () => void
    caughtSaved?: boolean
    saving?: boolean
    error?: string
    persistent?: boolean
}) {
    const arena = useRef<HTMLDivElement>(null)
    const target = useRef<HTMLDivElement>(null)
    const ball = useRef<HTMLButtonElement>(null)
    const phaseRef = useRef<Phase>('ready')
    const attemptsRef = useRef(3)
    const flight = useRef<Flight | null>(null)
    const drag = useRef<{ id: number; samples: SwipePoint[] } | null>(null)
    const [phase, setPhase] = useState<Phase>('ready')
    const [attempts, setAttempts] = useState(3)
    const [aim, setAim] = useState<Point | null>(null)
    const [hint, setHint] = useState('Wische den Pokéball kurz und zügig nach oben und lass los.')
    const reported = useRef(false)

    useEffect(() => {
        if (phase === 'caught' && !reported.current) {
            reported.current = true
            onCaught?.()
        }
    }, [phase, onCaught])

    function updatePhase(next: Phase) {
        phaseRef.current = next
        setPhase(next)
    }

    useEffect(() => {
        let frame = 0
        let last = performance.now()
        let seconds = 0
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const moveBall = (point: Point) => {
            if (!ball.current) return
            ball.current.style.left = point.x * 100 + '%'
            ball.current.style.top = point.y * 100 + '%'
        }
        const tick = (now: number) => {
            const delta = Math.min(now - last, 40) / 1000
            last = now
            if (!document.hidden) {
                seconds += delta
                const speed = targetMotionSpeed(pokemon.rarity)
                const position = targetPosition(seconds * speed, reduced)
                if (target.current) {
                    target.current.style.left = position.x * 100 + '%'
                    target.current.style.top = position.y * 100 + '%'
                }
                if (flight.current && phaseRef.current === 'flying') {
                    const shot = flight.current
                    shot.elapsed += delta
                    const progress = Math.min(1, shot.elapsed / 0.72)
                    const point = ballPosition(shot.destination, progress)
                    moveBall(point)
                    const rect = arena.current?.getBoundingClientRect()
                    if (rect && progress > 0.15 && hitsTarget(point, position, rect.width, rect.height)) {
                        flight.current = null
                        phaseRef.current = 'caught'
                        setPhase('caught')
                        setHint(`${pokemon.name} gefangen!`)
                    } else if (progress >= 1) {
                        flight.current = null
                        attemptsRef.current -= 1
                        setAttempts(attemptsRef.current)
                        const next = attemptsRef.current > 0 ? 'ready' : 'fled'
                        phaseRef.current = next
                        setPhase(next)
                        setHint(next === 'ready' ? 'Daneben! Du kannst es nochmals versuchen.' : `${pokemon.name} ist weitergezogen.`)
                        moveBall(ballOrigin)
                    }
                }
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [pokemon])

    function normalized(clientX: number, clientY: number): Point {
        const rect = arena.current!.getBoundingClientRect()
        return { x: (clientX - rect.left) / rect.width, y: (clientY - rect.top) / rect.height }
    }

    function launch(destination: Point | null) {
        if (!destination || phaseRef.current !== 'ready') return
        flight.current = { destination, elapsed: 0 }
        updatePhase('flying')
        setHint('…')
    }

    function sample(event: PointerEvent<HTMLButtonElement>): SwipePoint {
        return { ...normalized(event.clientX, event.clientY), at: event.timeStamp }
    }

    function recordSample(event: PointerEvent<HTMLButtonElement>) {
        if (!drag.current) return
        drag.current.samples.push(sample(event))
        // Keep the gesture origin and recent history without growing on holds.
        if (drag.current.samples.length > 64) drag.current.samples.splice(1, 1)
    }

    function pointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (phaseRef.current !== 'ready' || !event.isPrimary || event.button !== 0) return
        event.preventDefault()
        drag.current = { id: event.pointerId, samples: [sample(event)] }
        event.currentTarget.setPointerCapture(event.pointerId)
        setAim(ballOrigin)
    }

    function pointerMove(event: PointerEvent<HTMLButtonElement>) {
        if (drag.current?.id !== event.pointerId) return
        recordSample(event)
        setAim(normalized(event.clientX, event.clientY))
    }

    function pointerUp(event: PointerEvent<HTMLButtonElement>) {
        if (drag.current?.id !== event.pointerId) return
        recordSample(event)
        const destination = throwDestination(drag.current.samples)
        drag.current = null
        setAim(null)
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
        if (destination) launch(destination)
        else setHint('Wische kurz und mit etwas Schwung nach oben. Ein Antippen verbraucht keinen Ball.')
    }

    function cancelDrag() { drag.current = null; setAim(null) }
    function close() { if (!saving) onFinish(phaseRef.current === 'caught' ? 'caught' : phaseRef.current === 'fled' ? 'fled' : 'dismissed') }

    return (
        <PokemonDialog label={`Begegnung mit ${pokemon.name}`} onClose={close}>
            <header className="pokemon-dialog__header">
                <div><span className="pokemon-eyebrow">Ein wildes Pokémon!</span><h2>{pokemonDisplayName(pokemon, variant)}</h2><span className="pokemon-rarity" data-rarity={pokemon.rarity}>{rarityLabels[pokemon.rarity]}{variant.shiny ? ' · Shiny ✨' : ''}</span></div>
                <button type="button" className="pokemon-close" aria-label="Begegnung schliessen" disabled={saving} onClick={close}>×</button>
            </header>
            <div ref={arena} className="pokemon-arena" data-phase={phase} data-shiny={variant.shiny}>
                <div className="pokemon-arena__cloud pokemon-arena__cloud--one" />
                <div className="pokemon-arena__cloud pokemon-arena__cloud--two" />
                <div className="pokemon-arena__grass" />
                <div ref={target} className="pokemon-target" data-testid="pokemon-target">
                    <span className="pokemon-target__ring" />
                    <img src={pokemonArtwork(pokemon.id, variant)} alt={pokemon.name} draggable={false} />
                </div>
                {aim && <svg className="pokemon-aim" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d={`M 50 85 L ${Math.max(0, Math.min(100, aim.x * 100))} ${Math.max(0, Math.min(100, aim.y * 100))}`} />
                </svg>}
                <button ref={ball} type="button" className="pokemon-throw"
                    aria-label="Pokéball werfen" aria-disabled={phase !== 'ready'}
                    onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
                    onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
                    onKeyDown={(event) => {
                        if (event.key === ' ' || event.key === 'Enter') {
                            event.preventDefault()
                            launch({ x: 0.5, y: 0.2 })
                        }
                    }}>
                    <PokeBall />
                </button>
                <span className="pokemon-attempts" aria-label={`${attempts} Würfe übrig`}>
                    {[0, 1, 2].map((i) => <PokeBall key={i} className={i >= attempts ? 'poke-ball--used' : ''} />)}
                </span>
                {phase === 'caught' && <div className="pokemon-caught" aria-hidden="true">✦<br /><PokeBall /><br />✧</div>}
            </div>
            <footer className="pokemon-encounter-footer">
                <p role="status" className="pokemon-encounter-hint">{hint}</p>
                {error && <p role="alert">{error}</p>}
                {(phase === 'caught' || phase === 'fled' || error) && <button type="button" className="pokemon-primary" disabled={saving} onClick={close}>
                    {saving ? 'Wird gespeichert …' : error ? 'Erneut versuchen' : phase === 'caught' ? 'Fertig' : 'Weiter'}
                </button>}
                {phase === 'caught' && onOpenPokedex && <button type="button" className="pokemon-secondary" disabled={saving || !caughtSaved} onClick={onOpenPokedex}>
                    Pokédex-Eintrag ansehen
                </button>}
                <p className="pokemon-demo-note">{persistent ? 'Fänge werden in deinem Konto und Katalog gespeichert.' : 'Fangdemo · Sammlung nur für diese Sitzung'}</p>
                <span className="sr-only">Mit Tastatur: Pokéball fokussieren und mit Leertaste einen geraden Wurf versuchen.</span>
            </footer>
        </PokemonDialog>
    )
}
