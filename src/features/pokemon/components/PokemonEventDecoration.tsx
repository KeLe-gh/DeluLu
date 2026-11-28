import { useLayoutEffect } from 'react'
import '../PokeTheme.css'

export function PokemonEventDecoration() {
    useLayoutEffect(() => {
        const root = document.documentElement
        const previous = root.getAttribute('data-pokemon-theme')
        root.setAttribute('data-pokemon-theme', 'on')
        return () => {
            if (previous === null) root.removeAttribute('data-pokemon-theme')
            else root.setAttribute('data-pokemon-theme', previous)
        }
    }, [])
    return null
}
