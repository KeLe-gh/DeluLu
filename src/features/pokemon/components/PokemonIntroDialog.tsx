import { PokeBall } from './PokeBall'
import { PokemonDialog } from './PokemonDialog'

export function PokemonIntroDialog({ onStart, onClose }: { onStart: () => void; onClose: () => void }) {
    return <PokemonDialog label="Pokémon-Modus erklärt" onClose={onClose}>
        <header className="pokemon-dialog__header"><h2>Ein kleines Abenteuer!</h2>
            <button type="button" className="pokemon-close" aria-label="Erklärung schliessen" onClick={onClose}>×</button></header>
        <div className="pokemon-intro">
            <PokeBall />
            <p>Wilde Pokémon schauen ab und zu in deluLu vorbei. <strong>Tippe eines an</strong>, um es zu fangen. Auf der Startseite wartet ausserdem eine tägliche Begegnung.</p>
            <p><strong>Wische den Pokéball kurz und zügig nach oben und lass los.</strong> Die Richtung und dein Schwung bestimmen den Wurf. Du hast drei Versuche.</p>
            <p>Deine Fänge findest du im <strong>Pokédex und Katalog</strong>. Mit dem Pokéball auf der Startseite schaltest du den Modus ein oder aus.</p>
            <button type="button" className="pokemon-primary" onClick={onStart}>Los geht’s!</button>
        </div>
    </PokemonDialog>
}
