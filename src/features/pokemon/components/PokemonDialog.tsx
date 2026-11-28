import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

export function PokemonDialog({ label, onClose, children, wide = false }: {
    wide?: boolean
    label: string
    onClose: () => void
    children: ReactNode
}) {
    const dialog = useRef<HTMLDialogElement>(null)
    useEffect(() => {
        const element = dialog.current
        if (!element) return
        const overflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        element.showModal()
        return () => {
            element.close()
            document.body.style.overflow = overflow
        }
    }, [])
    return (
        <dialog ref={dialog} className={wide ? 'pokemon-dialog pokemon-dialog--wide' : 'pokemon-dialog'} aria-label={label}
            onCancel={(event) => { event.preventDefault(); onClose() }}>
            {children}
        </dialog>
    )
}
