import { spawn } from 'node:child_process'

// Launch the real development app with existing account/data and regular timing.
// Older --connected / --normal-timing commands remain compatible.
const args = process.argv.slice(2).filter((arg) => !['--connected', '--normal-timing'].includes(arg))
const child = spawn('npm', ['run', 'dev', '--', '--host', '0.0.0.0', ...args], {
    stdio: 'inherit',
    env: { ...process.env, VITE_ENABLE_POKEMON: 'true' },
})
console.log('\nPokémon-Entwicklung mit bestehendem Konto. Begegnungen: zufällig 30 Sekunden bis 5 Minuten. Keine Testknöpfe.\n')
child.on('exit', (code) => { process.exitCode = code ?? 1 })
process.on('SIGINT', () => child.kill('SIGINT'))
process.on('SIGTERM', () => child.kill('SIGTERM'))
