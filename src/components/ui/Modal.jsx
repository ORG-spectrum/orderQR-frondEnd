import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, onClose, children, footer }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose()
        document.addEventListener('keydown', onKey)
        document.body.style.overflow = 'hidden'
        return () => {
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = ''
        }
    }, [onClose])

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                className="flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:max-w-lg sm:rounded-2xl"
            >
                <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <h2 className="text-lg font-bold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1 text-gray-500 hover:bg-gray-100">
                        <X size={20} />
                    </button>
                </header>
                <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
                {footer && (
                    <footer className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 px-5 py-3 sm:rounded-b-2xl">
                        {footer}
                    </footer>
                )}
            </div>
        </div>
    )
}