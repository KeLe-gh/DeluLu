// No event code is loaded unless explicitly enabled for this build.
// Database access is independently restricted until the release switch is set.
export const pokemonEnabled = import.meta.env.VITE_ENABLE_POKEMON === 'true'
