import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, Printer, Search } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { mesaCode, mesaName, qrUrl, sortTables } from '../constants'
import { listTables } from '../api/tablesApi'
import { downloadQrCard } from '../qr'
import { useQrPrint } from '../hooks/useQrPrint'
import QrImage from '../components/QrImage'

export default function QrCodesPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId
    const storeName = usuario.tienda?.nombre ?? 'Mi local'
    const { printQr, sheet } = useQrPrint(storeName)

    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [zone, setZone] = useState('all')

    const load = useCallback(async () => {
        try {
            setTables(sortTables(await listTables(storeId)))
            setError('')
        } catch {
            setError('No se pudieron cargar los códigos QR.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    const zones = useMemo(() => [...new Set(tables.map((t) => t.zona).filter(Boolean))], [tables])
    const activeZone = zone === 'all' || zones.includes(zone) ? zone : 'all'

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return tables.filter(
            (t) =>
                (activeZone === 'all' || t.zona === activeZone) &&
                (!q || mesaName(t).toLowerCase().includes(q) || mesaCode(t).toLowerCase().includes(q)),
        )
    }, [tables, activeZone, search])

    return (
        <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-2xl font-bold md:text-3xl">Generación de códigos QR</h1>
                    <p className="text-sm text-gray-500">Un código único por mesa, listo para imprimir</p>
                </div>
                <button
                    onClick={() => printQr(filtered)}
                    disabled={filtered.length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                    <Printer size={18} /> Imprimir todos
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <div className="relative min-w-0 flex-1 basis-56">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar mesa por número…"
                        className="w-full rounded-xl bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none"
                    />
                </div>
                {zones.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto">
                        {['all', ...zones].map((z) => (
                            <button
                                key={z}
                                onClick={() => setZone(z)}
                                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold ${activeZone === z ? 'bg-brand-dark text-white' : 'border border-gray-200 text-gray-700'
                                    }`}
                            >
                                {z === 'all' ? 'Todas las zonas' : z}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando códigos QR…</p>
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">
                    {tables.length === 0 ? 'Crea mesas en la sección Mesas para generar sus códigos QR.' : 'Ninguna mesa coincide con el filtro.'}
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((t) => (
                        <article key={t.id} className="flex flex-col rounded-2xl bg-white p-4 shadow-sm">
                            <div className="mb-3 flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <h2 className="font-bold">{mesaName(t)}</h2>
                                    <p className="truncate font-mono text-xs text-gray-500">{mesaCode(t)}</p>
                                </div>
                                {t.zona && <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">{t.zona}</span>}
                            </div>
                            <div className="mb-4 flex justify-center rounded-xl bg-gray-50 p-4">
                                <QrImage value={qrUrl(t.codigo)} size={160} className="rounded-lg bg-white p-2" />
                            </div>
                            <div className="mt-auto grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => downloadQrCard(t, storeName)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                                >
                                    <Download size={15} /> Descargar
                                </button>
                                <button
                                    onClick={() => printQr([t])}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    <Printer size={15} /> Imprimir
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            {sheet}
        </div>
    )
}