import { useEffect, useRef } from 'react'
import type { EntranceStyle, PokemonVariant, SamplePokemon } from '../model/pokemon.types'
import { pokemonArtwork, pokemonDisplayName } from '../model/pokemon.types'
import { entrancePosition } from '../model/entrances'

export function WalkingPokemon({ pokemon, variant, entrance, onMeet, onLeave }: {
    pokemon: SamplePokemon; variant: PokemonVariant; entrance: EntranceStyle
    onMeet: () => void; onLeave: () => void
}) {
    const walker = useRef<HTMLButtonElement>(null)
    const sprite = useRef<HTMLSpanElement>(null)
    const walk = !variant.shiny && variant.form === 'default' ? pokemon.walk : undefined
    const scale = walk ? Math.min(2, 88 / walk.frameWidth, 88 / walk.frameHeight) : 1
    useEffect(() => {
        const fromRight = Math.random() > 0.5
        let frame = 0, elapsed = 0, last = performance.now()
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const tick = (now: number) => {
            const delta = Math.min(now - last, 50); last = now
            const blocked = document.hidden || Boolean(document.querySelector('dialog[open], [aria-modal="true"]'))
            if (!blocked) elapsed += delta
            if (elapsed >= 18000) { onLeave(); return }
            const position = entrancePosition(entrance, Math.min(elapsed / 18000, 1), innerWidth, innerHeight, fromRight, reduced)
            if (walker.current) {
                walker.current.style.left = position.x + 'px'
                walker.current.style.top = position.y + 'px'
                walker.current.style.visibility = blocked ? 'hidden' : 'visible'
            }
            if (sprite.current && walk) {
                const column = reduced ? 0 : Math.floor(elapsed / 140) % walk.frames
                const row = entrance === 'peek-left' ? 6 : entrance === 'peek-right' ? 2 : fromRight ? 2 : 6
                sprite.current.style.backgroundPosition = `${-column * walk.frameWidth * scale}px ${-row * walk.frameHeight * scale}px`
            } else if (sprite.current) {
                sprite.current.style.transform = reduced ? '' : `translateY(${-Math.abs(Math.sin(elapsed / 170)) * 4}px)`
            }
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [pokemon, entrance, walk, scale, onLeave])
    return <div className="pokemon-world-layer"><button ref={walker} type="button" className="pokemon-walker" data-entrance={entrance} data-shiny={variant.shiny}
        aria-label={`Wildes ${pokemonDisplayName(pokemon, variant)} – begegnen`} onClick={onMeet}>
        <span className="pokemon-walker__shadow" />
        {walk ? <span ref={sprite} className="pokemon-walker__sprite" style={{
            width: walk.frameWidth * scale, height: walk.frameHeight * scale,
            backgroundImage: `url(/pokemon/walk/${pokemon.id}.png)`,
            backgroundSize: `${walk.frameWidth * walk.frames * scale}px ${walk.frameHeight * 8 * scale}px`,
        }} /> : <span ref={sprite} className="pokemon-walker__portrait"><img src={pokemonArtwork(pokemon.id, variant)} alt="" draggable={false} /></span>}
        {variant.shiny && <span className="pokemon-walker__sparkle" aria-hidden="true">✦</span>}
    </button></div>
}
