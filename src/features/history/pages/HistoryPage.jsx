import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, Eye, Search } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { formatSoles } from '@/utils/formatters'
import { getOrderStates } from '@/features/orders/api/ordersApi'
import { prettyState, stateStyle } from '@/features/orders/constants'
import { listHistory } from '../api/historyApi'
import { exportCsv } from '../csv'
import { PAGO_ESTADOS, RANGES, TIPOS, TIPO_LABEL, formatDate, paymentOf, paymentView, rangeBounds } from '../constants'
import OrderDetailModal from '../components/OrderDetailModal'

const PAGE_SIZE = 10
const ROW_GRID =
    'md:grid md:grid-cols-[80px_110px_minmax(0,1.6fr)_100px_1.1fr_1.4fr_auto] md:items-center md:gap-4'
const selectCls = 'rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand'

function pageList(cur, total) {
    const nums = [...new Set([1, total, cur - 1, cur, cur + 1])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
    const out = []
    nums.forEach((n, i) => {
        if (i > 0 && n - nums[i - 1] > 1) out.push('…')
        out.push(n)
    })
    return out
}

export default function HistoryPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId

    const [orders, setOrders] = useState([])
    const [states, setStates] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [range, setRange] = useState('hoy')
    const [search, setSearch] = useState('')
    const [tipo, setTipo] = useState('all')
    const [estado, setEstado] = useState('all')
    const [pago, setPago] = useState('all')
    const [page, setPage] = useState(1)
    const [detail, setDetail] = useState(null)

    useEffect(() => {
        getOrderStates().then(setStates).catch(() => { })
    }, [])

    const load = useCallback(async () => {
        try {
            const list = await listHistory(storeId, rangeBounds(range))
            setOrders(list)
            setError('')
        } catch {
            setError('No se pudo cargar el historial de pedidos.')
        } finally {
            setLoading(false)
        }
    }, [storeId, range])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase().replace('#', '')
        return orders.filter((o) => {
            if (tipo !== 'all' && o.tipo !== tipo) return false
            if (estado !== 'all' && o.estado !== estado) return false
            if (pago !== 'all' && (paymentOf(o)?.estado ?? 'sin_pago') !== pago) return false
            if (!q) return true
            return [String(o.numero), o.cliente_nombre ?? '', o.cliente_celular ?? '', o.mesa?.nombre ?? '']
                .some((s) => s.toLowerCase().includes(q))
        })
    }, [orders, tipo, estado, pago, search])

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const current = Math.min(page, pages)
    const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
    const from = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1
    const to = (current - 1) * PAGE_SIZE + visible.length

    const onFilter = (setter) => (e) => { setter(e.target.value); setPage(1) }

    function changeRange(e) {
        setRange(e.target.value)
        setLoading(true)
        setPage(1)
    }

    function download() {
        const header = ['N.º orden', 'Fecha y hora', 'Cliente', 'Mesa', 'Tipo', 'Total (S/)', 'Estado del pedido', 'Estado de pago']
        const rows = filtered.map((o) => [
            o.numero,
            formatDate(o.created_at),
            o.cliente_nombre ?? '',
            o.mesa?.nombre ?? '',
            TIPO_LABEL[o.tipo] ?? o.tipo,
            Number(o.total).toFixed(2),
            prettyState(o.estado),
            paymentView(paymentOf(o)).text,
        ])
        exportCsv([header, ...rows], `Historial de pedidos ${range}.csv`)
    }

    return (
        <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-2xl font-bold md:text-3xl">Historial de pedidos</h1>
                    <p className="text-sm text-gray-500">Registro completo de los pedidos y pagos del local</p>
                </div>
                <button
                    onClick={download}
                    disabled={filtered.length === 0}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                    <Download size={18} /> Exportar CSV
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <div className="relative min-w-0 flex-1 basis-64">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={onFilter(setSearch)}
                        placeholder="Buscar por número de orden, cliente o mesa…"
                        className="w-full rounded-xl bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none"
                    />
                </div>
                <select value={range} onChange={changeRange} className={selectCls} aria-label="Fecha">
                    {RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
                <select value={tipo} onChange={onFilter(setTipo)} className={selectCls} aria-label="Tipo">
                    <option value="all">Tipo: Todos</option>
                    {TIPOS.map((t) => <option key={t} value={t}>{TIPO_LABEL[t]}</option>)}
                </select>
                <select value={estado} onChange={onFilter(setEstado)} className={selectCls} aria-label="Estado del pedido">
                    <option value="all">Estado: Todos</option>
                    {states.map((s) => <option key={s} value={s}>{prettyState(s)}</option>)}
                </select>
                <select value={pago} onChange={onFilter(setPago)} className={selectCls} aria-label="Estado de pago">
                    <option value="all">Pago: Todos</option>
                    {PAGO_ESTADOS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando historial…</p>
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">No hay pedidos con esos filtros.</div>
            ) : (
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                    <div className={`hidden bg-gray-50 px-5 py-4 text-sm font-semibold text-gray-700 ${ROW_GRID}`}>
                        <span>N.º orden</span>
                        <span>Fecha y hora</span>
                        <span>Cliente / Mesa</span>
                        <span>Total</span>
                        <span>Estado del pedido</span>
                        <span>Estado de pago</span>
                        <span className="text-right">Acciones</span>
                    </div>
                    <ul className="divide-y divide-gray-100">
                        {visible.map((o) => {
                            const view = paymentView(paymentOf(o))
                            const primary = o.cliente_nombre || o.mesa?.nombre || 'Sin mesa'
                            const secondary = [o.cliente_nombre && o.mesa?.nombre, TIPO_LABEL[o.tipo]].filter(Boolean).join(' • ')
                            return (
                                <li key={o.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 ${ROW_GRID}`}>
                                    <span className="font-bold text-brand-dark">#{o.numero}</span>
                                    <span className="text-sm text-gray-600">{formatDate(o.created_at)}</span>
                                    <div className="min-w-0 flex-1 basis-40">
                                        <p className="truncate font-semibold">{primary}</p>
                                        <p className="truncate text-xs text-gray-500">{secondary}</p>
                                    </div>
                                    <span className="font-bold">{formatSoles(o.total)}</span>
                                    <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${stateStyle(o.estado)}`}>{prettyState(o.estado)}</span>
                                    <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${view.style}`}>{view.text}</span>
                                    <button
                                        onClick={() => setDetail(o)}
                                        aria-label="Ver detalle"
                                        className="ml-auto rounded-lg bg-gray-100 p-2.5 text-gray-600 hover:bg-gray-200"
                                    >
                                        <Eye size={16} />
                                    </button>
                                </li>
                            )
                        })}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 text-sm text-gray-500">
                        <span>Mostrando {from}–{to} de {filtered.length} pedidos registrados</span>
                        <div className="flex items-center gap-2">
                            <button disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 disabled:opacity-40">Anterior</button>
                            {pageList(current, pages).map((n, i) =>
                                n === '…' ? (
                                    <span key={`gap-${i}`} className="px-1">…</span>
                                ) : (
                                    <button
                                        key={n}
                                        onClick={() => setPage(n)}
                                        className={`h-8 min-w-8 rounded-lg px-2 text-sm font-semibold ${n === current ? 'bg-brand text-white' : 'border border-gray-200 bg-white'}`}
                                    >
                                        {n}
                                    </button>
                                ),
                            )}
                            <button disabled={current === pages} onClick={() => setPage(current + 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 disabled:opacity-40">Siguiente</button>
                        </div>
                    </div>
                </div>
            )}

            {detail && <OrderDetailModal order={detail} onClose={() => setDetail(null)} />}
        </div>
    )
}