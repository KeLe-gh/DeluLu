// One app-wide wait, including the first visit: 30 seconds to 5 minutes.
export function encounterDelay(random: () => number = Math.random): number {
    return 30_000 + random() * 270_000
}

// Preserve the remaining active-app time when switching tabs or backgrounding.
// Construction does not draw randomness, so React StrictMode cannot reroll it.
export class EncounterCountdown {
    private remaining: number | null = null
    private started: number | null = null

    start(now: number, random: () => number = Math.random): number {
        this.remaining ??= encounterDelay(random)
        this.started ??= now
        return Math.max(0, this.remaining - (now - this.started))
    }

    pause(now: number) {
        if (this.started !== null && this.remaining !== null) {
            this.remaining = Math.max(0, this.remaining - (now - this.started))
        }
        this.started = null
    }

    reset() { this.remaining = null; this.started = null }
}
