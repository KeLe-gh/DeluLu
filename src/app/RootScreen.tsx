import { lazy, Suspense } from 'react'

const Screen = lazy(() => import('./Application'))

export function RootScreen() {
    return <Suspense fallback={<main><p role="status">deluLu wird geladen …</p></main>}>
        <Screen />
    </Suspense>
}
