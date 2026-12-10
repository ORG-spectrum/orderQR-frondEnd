import { useCallback, useEffect, useMemo, useState } from 'react'
import { Armchair, Pencil, Plus, QrCode, Search, Trash2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ESTADOS, ESTADO_STYLE, mesaCode, mesaName, sortTables } from '../constants'
import { deactivateTable, deleteTable, listTables, updateTable } from '../api/tablesApi'
import { useQrPrint } from '../hooks/useQrPrint'
import TableFormModal from '../components/TableFormModal'
import QrModal from '../components/QrModal'

const PAGE_SIZE = 8
const ROW_GRID = 'md:grid md:grid-cols-[minmax(0,1.5fr)_1.4fr_1.2fr_auto] md:items-center md:gap-4'

export default function TablesPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId
    const storeName = usuario.tienda?.nombre ?? 'Mi local'
    const { printQr, sheet } = useQrPrint(storeName)

    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [modal, setModal] = useState(null) // null | 'new' | mesa
    const [qrMesa, setQrMesa] = useState(null)

    const load = useCallback(async () => {
        try {
            setTables(sortTables(await listTables(storeId)))
            setError('')
        } catch {
            setError('No se pudieron cargar las mesas.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => { load() }, [load])

    const zones = useMemo(() => [...new Set(tables.map((t) => t.zona).filter(Boolean))], [tables])
    const nextNumber = tables.reduce((m, t) => Math.max(m, Number(t.numero) || 0), 0) + 1

    const counts = useMemo(
        () => tables.reduce((acc, t) => ({ ...acc, [t.estado]: (acc[t.estado] ?? 0) + 1 }), {}),
        [tables],
    )

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return tables
        return tables.filter((t) =>
            [mesaName(t), mesaCode(t), t.zona ?? ''].some((s) => s.toLowerCase().includes(q)),
        )
    }, [tables, search])

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const current = Math.min(page, pages)
    const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

    async function changeStatus(t, estado) {
        const patch = (v) => setTables((l) => l.map((x) => (x.id === t.id ? { ...x, estado: v } : x)))
        patch(estado)
        try {
            await updateTable(t.id, { estado })
        } catch {
            patch(t.estado)
            setError('No se pudo cambiar el estado de la mesa.')
        }
    }

    async function remove(t) {
        if (!window.confirm(`¿Eliminar ${mesaName(t)}? Su código QR dejará de funcionar.`)) return
        try {
            await deleteTable(t.id)
            setTables((l) => l.filter((x) => x.id !== t.id))
        } catch (err) {
            if (err?.response?.data?.code === '23503') {
                if (window.confirm(`${mesaName(t)} tiene pedidos en el historial y no se puede borrar. ¿Desactivarla en su lugar?`)) {
                    try {
                        await deactivateTable(t.id)
                        setTables((l) => l.filter((x) => x.id !== t.id))
                    } catch {
                        setError('No se pudo desactivar la mesa.')
                    }
                }
            } else {
                setError('No se pudo eliminar la mesa.')
            }
        }
    }

    function afterSave(mesa, isNew) {
        setModal(null)
        load()
        if (isNew) setQrMesa(mesa)
    }

    return (
        <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
            <h1 className="text-2xl font-bold md:text-3xl">Gestión de mesas</h1>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <div className="relative min-w-0 flex-1 basis-60">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                        placeholder="Buscar por número de mesa o código QR…"
                        className="w-full rounded-xl bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none"
                    />
                </div>
                <button
                    onClick={() => setModal('new')}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                    <Plus size={18} /> Nueva mesa
                </button>
            </div>

            <div className="flex flex-wrap gap-2 text-sm">
                {ESTADOS.map((e) => (
                    <span key={e.value} className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-medium ${ESTADO_STYLE[e.value].pill}`}>
                        <span className={`h-2 w-2 rounded-full ${ESTADO_STYLE[e.value].dot}`} />
                        {counts[e.value] ?? 0} {e.label.toLowerCase()}{(counts[e.value] ?? 0) === 1 ? '' : 's'}
                    </span>
                ))}
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando mesas…</p>
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">
                    {tables.length === 0 ? 'Aún no tienes mesas. Crea la primera con “Nueva mesa”.' : 'Ninguna mesa coincide con la búsqueda.'}
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                    <div className={`hidden bg-gray-50 px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-600 ${ROW_GRID}`}>
                        <span>Mesa</span>
                        <span>Código QR asociado</span>
                        <span>Estado actual</span>
                        <span className="text-right">Acciones</span>
                    </div>
                    <ul className="divide-y divide-gray-100">
                        {visible.map((t) => {
                            const style = ESTADO_STYLE[t.estado] ?? ESTADO_STYLE.disponible
                            return (
                                <li key={t.id} className={`flex flex-wrap items-center gap-3 px-5 py-4 ${ROW_GRID}`}>
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-brand-dark">
                                            <Armchair size={18} />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{mesaName(t)}</p>
                                            {t.zona && <p className="truncate text-xs text-gray-500">{t.zona}</p>}
                                        </div>
                                    </div>

                                    <span className="w-fit rounded-lg bg-gray-50 px-3 py-2 font-mono text-xs text-gray-700">{mesaCode(t)}</span>

                                    <select
                                        value={t.estado}
                                        onChange={(e) => changeStatus(t, e.target.value)}
                                        aria-label={`Estado de ${mesaName(t)}`}
                                        className={`w-fit cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold outline-none ${style.pill}`}
                                    >
                                        {ESTADOS.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
                                    </select>

                                    <div className="ml-auto flex justify-end gap-2">
                                        <button onClick={() => setQrMesa(t)} aria-label="Ver QR" className="rounded-lg bg-gray-100 p-2.5 text-gray-600 hover:bg-gray-200"><QrCode size={16} /></button>
                                        <button onClick={() => setModal(t)} aria-label="Editar" className="rounded-lg bg-gray-100 p-2.5 text-gray-600 hover:bg-gray-200"><Pencil size={16} /></button>
                                        <button onClick={() => remove(t)} aria-label="Eliminar" className="rounded-lg bg-red-50 p-2.5 text-red-500 hover:bg-red-100"><Trash2 size={16} /></button>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
                        <span>Mostrando {visible.length} de {filtered.length} mesas registradas</span>
                        <div className="flex items-center gap-2">
                            <button disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-40">Anterior</button>
                            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                                <button
                                    key={n}
                                    onClick={() => setPage(n)}
                                    className={`h-8 w-8 rounded-lg text-sm font-semibold ${n === current ? 'bg-brand-dark text-white' : 'border border-gray-200'}`}
                                >
                                    {n}
                                </button>
                            ))}
                            <button disabled={current === pages} onClick={() => setPage(current + 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-40">Siguiente</button>
                        </div>
                    </div>
                </div>
            )}

            {modal && (
                <TableFormModal
                    table={modal === 'new' ? null : modal}
                    storeId={storeId}
                    nextNumber={nextNumber}
                    zones={zones}
                    onClose={() => setModal(null)}
                    onSaved={afterSave}
                />
            )}
            {qrMesa && <QrModal mesa={qrMesa} storeName={storeName} onClose={() => setQrMesa(null)} onPrint={printQr} />}
            {sheet}
        </div>
    )
}