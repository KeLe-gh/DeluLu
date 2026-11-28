import type { ReactNode } from 'react'
import { supabasePokemonRepository } from '../../infrastructure/supabase/supabasePokemonRepository'
import PokemonModeProvider from './PokemonModeProvider'

export default function ConnectedPokemonProvider({ children }: { children: ReactNode }) {
    return <PokemonModeProvider repository={supabasePokemonRepository}>{children}</PokemonModeProvider>
}
