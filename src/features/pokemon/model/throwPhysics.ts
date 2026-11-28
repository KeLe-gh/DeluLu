export type Point = { x: number; y: number }
export type SwipePoint = Point & { at: number }
export const ballOrigin: Point = { x: 0.5, y: 0.85 }

// Keep normal encounters forgiving. Rare encounters gain speed without a
// smaller hit area, fewer balls or any random penalty on a well-aimed throw.
export function targetMotionSpeed(rarity: 'common' | 'rare' | 'legendary' | 'mythical'): number {
    return { common: 1, rare: 1.1, legendary: 2.21, mythical: 1.8 }[rarity]
}

const clamp = (value: number, min: number, max: number) =>
    Math.max(min, Math.min(max, value))

// A short flick supplies an impulse. Use the final stroke, so holding the ball
// before swiping doesn't weaken a throw. Taps, slow drags and pauses cost no ball.
export function throwDestination(samples: readonly SwipePoint[]): Point | null {
    if (samples.length < 2) return null
    const first = samples[0], last = samples[samples.length - 1]
    if (first.y - last.y < .045) return null
    const recent = samples.find((sample) => sample.at >= last.at - 120)!
    if (recent === last || last.at < recent.at) return null
    const seconds = Math.max(16, last.at - recent.at) / 1000
    const up = recent.y - last.y
    const velocity = up / seconds
    if (velocity < .3) return null
    const reach = clamp(.32 + velocity * .4, .35, 1.1)
    const direction = (last.x - recent.x) / Math.max(.025, up)
    return {
        x: clamp(ballOrigin.x + direction * reach * .85, -.3, 1.3),
        y: ballOrigin.y - reach,
    }
}

export function ballPosition(destination: Point, progress: number): Point {
    const t = clamp(progress, 0, 1)
    return {
        x: ballOrigin.x + (destination.x - ballOrigin.x) * t,
        y: ballOrigin.y + (destination.y - ballOrigin.y) * t - 0.16 * Math.sin(Math.PI * t),
    }
}

export function targetPosition(seconds: number, reducedMotion = false): Point {
    return reducedMotion ? { x: 0.5, y: 0.3 } : {
        x: 0.5 + 0.26 * Math.sin(seconds * 1.15),
        y: 0.3 + 0.025 * Math.sin(seconds * 1.7),
    }
}

export function hitsTarget(ball: Point, target: Point, width: number, height: number) {
    // A generous hit area on small phones, including the ball's radius.
    const rx = Math.max(36 / width, 0.075)
    const ry = Math.max(40 / height, 0.08)
    return ((ball.x - target.x) / rx) ** 2 + ((ball.y - target.y) / ry) ** 2 <= 1
}
