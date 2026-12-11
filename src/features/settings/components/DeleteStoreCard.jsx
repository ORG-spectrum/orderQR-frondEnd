import { useState } from 'react'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { deleteStore } from '../api/settingsApi'

export default function DeleteStoreCard({ storeId, nombre }) {
    const { logout } = useAuth()
    const [abierto, setAbierto] = useState(false)
    const [texto, setTexto] = useState('')
    const [eliminando, setEliminando] = useState(false)
    const [error, setError] = useState('')

    const coincide = texto.trim() === nombre.trim()

    function cerrar() {
        if (eliminando) return
        setAbierto(false)
        setTexto('')
        setError('')
    }

    async function eliminar() {
        setEliminando(true)
        setError('')
        try {
            await deleteStore(storeId)
        } catch (e) {
            setError(`No se pudo eliminar el local. ${e?.message ?? ''}`)
            setEliminando(false)
            return
        }
        // La cuenta ya no existe: cerrar sesión puede fallar y no importa
        try { await logout() } catch { /* sesión ya inválida */ }
        window.location.assign('/login')
    }

    return (
        <>
            <section className="rounded-2xl border border-red-200 bg-red-50/50 p-5">
                <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-red-700">
                    <AlertTriangle size={20} /> Zona de peligro
                </h2>
                <p className="mb-4 text-sm text-stone-600">
                    Eliminar el local borra de forma permanente sus productos, menús, mesas, pedidos, equipo y
                    configuración. Esta acción no se puede deshacer.
                </p>
                <button
                    type="button"
                    onClick={() => setAbierto(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700"
                >
                    <Trash2 size={16} /> Eliminar local
                </button>
            </section>

            {abierto && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={cerrar}>
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-bold text-stone-900">¿Eliminar «{nombre}»?</h3>
                        <p className="mt-2 text-sm text-stone-600">
                            Se borrará todo lo que pertenece a este local y se cerrará tu sesión. Para confirmar,
                            escribe el nombre del local:
                        </p>
                        <input
                            autoFocus
                            value={texto}
                            onChange={(e) => setTexto(e.target.value)}
                            placeholder={nombre}
                            className="mt-3 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                        />
                        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={cerrar}
                                disabled={eliminando}
                                className="min-h-10 rounded-xl px-4 text-sm font-medium text-stone-600 hover:bg-stone-100"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={eliminar}
                                disabled={!coincide || eliminando}
                                className="min-h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {eliminando ? 'Eliminando…' : 'Eliminar definitivamente'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}