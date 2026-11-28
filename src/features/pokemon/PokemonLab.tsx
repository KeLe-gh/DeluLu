import { useState } from 'react'
import { HomePage } from '../../app/HomePage'
import { AppHeader } from '../../app/AppHeader'
import { useAppNavigation } from '../../app/hooks/useAppNavigation'
import PokemonModeProvider from './PokemonModeProvider'
import '../../App.css'

function LabScreens() {
    const { path, navigate } = useAppNavigation()
    const [selected, setSelected] = useState<string | null>(null)
    const [note, setNote] = useState('')
    return <>
        <p className="pokemon-lab-banner">Fanglabor · ohne Anmeldung und Datenbank · Änderungen werden nicht gespeichert</p>
        <div className="app-shell">
            <AppHeader onHome={() => navigate('/')} onBack={path !== '/' ? () => navigate('/') : undefined} />
            {path === '/' ? <HomePage onOpenLists={() => navigate('/lists')} onOpenCatalog={() => navigate('/catalog')} /> :
                <main className="page">
                    <div className="page-heading"><h1>{path === '/catalog' ? 'Testkatalog' : path.startsWith('/media') ? 'Serien/Filme · Demo' : 'Meine Testliste'}</h1></div>
                    <p className="field-hint">Hier kannst du während einer Begegnung weiter scrollen und Einträge antippen.</p>
                    <ul className="pokemon-lab-list">{['Lieblingsfiguren', 'Filmabend', 'Ideen für morgen', 'Meine Favoriten', 'Eine neue Liste', 'Noch mehr Ideen'].map((name, i) =>
                        <li key={name}><button type="button" onClick={() => setSelected(name)}><strong>{i + 1}</strong><span>{name}</span><span aria-hidden="true">›</span></button></li>,
                    )}</ul>
                    <label htmlFor="pokemon-lab-note">Testnotiz</label>
                    <input id="pokemon-lab-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Beim Schreiben erscheint kein neues Pokémon …" />
                    <p className="pokemon-lab-saved" role="status">{selected ? `Angetippt: ${selected}` : 'Noch kein Eintrag angetippt.'}</p>
                </main>}
        </div>
    </>
}

export default function PokemonLab() {
    return <PokemonModeProvider lab><LabScreens /></PokemonModeProvider>
}
