import type { EntranceStyle } from './pokemon.types'

export const entranceStyles: readonly EntranceStyle[] = ['top', 'bottom', 'peek-left', 'peek-right']
export function chooseEntrance(previous: EntranceStyle | null, random = Math.random): EntranceStyle {
    const candidates = entranceStyles.filter((style) => style !== previous)
    return candidates[Math.min(candidates.length - 1, Math.floor(random() * candidates.length))]
}

// Fully local movement; no per-frame network traffic. Paths leave normal app
// controls interactive and keep at least a 44px tap target visible at an edge.
export function entrancePosition(style: EntranceStyle, progress: number, width: number, height: number, fromRight: boolean, reduced: boolean) {
    const w = Math.min(800, width), left = (width - w) / 2
    const topLane = Math.min(height - 144, Math.max(100, height * 0.2))
    const bottomLane = Math.max(100, height - 150)
    if (style === 'top' || style === 'bottom') {
        const x = reduced ? left + w / 2 - 48 : left + (fromRight ? 1 - progress : progress) * (w + 120) - 60
        return { x, y: style === 'top' ? topLane : bottomLane }
    }
    const reveal = reduced ? 1 : Math.min(1, progress * 6, (1 - progress) * 6)
    return {
        x: style === 'peek-left' ? -52 + 32 * reveal : width - 44 - 32 * reveal,
        y: Math.max(100, Math.min(height - 170, height * (style === 'peek-left' ? 0.42 : 0.58))),
    }
}
