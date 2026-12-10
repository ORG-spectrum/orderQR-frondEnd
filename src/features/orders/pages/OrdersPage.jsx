import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshCw, Plus } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { formatSoles } from '@/utils/formatters'
import { getOrderStates, listOrders, setOrderState } from '../api/ordersApi'
import { actionLabel, isCancel, isDone, nextState, prettyState, stateStyle, timeAgo } from '../constants'
import { Link } from 'react-router-dom'

const POLL_MS = 10000

export default function OrdersPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId

    const [orders, setOrders] = useState([])
    const [states, setStates] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [tab, setTab] = useState('activos')
    const [now, setNow] = useState(0)

    useEffect(() => {
        getOrderStates()
            .then(setStates)
            .catch(() => setError('No se pudieron cargar los estados de pedido. ¿Corriste el SQL de estados_pedido?'))
    }, [])

    const load = useCallback(async () => {
        try {
            setOrders(await listOrders(storeId))
            setError('')
        } catch {
            setError('No se pudieron cargar los pedidos.')
        } finally {
            setNow(Date.now())
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const first = setTimeout(load, 0)
        const t = setInterval(load, POLL_MS)
        return () => {
            clearTimeout(first)
            clearInterval(t)
        }
    }, [load])

    const cancelState = states.find(isCancel)

    const tabs = useMemo(
        () => [
            { id: 'activos', label: 'Activos', match: (o) => !isDone(o.estado) },
            ...states.filter((s) => !isDone(s)).map((s) => ({ id: s, label: prettyState(s), match: (o) => o.estado === s })),
            { id: 'finalizados', label: 'Finalizados', match: (o) => isDone(o.estado) },
        ],
        [states],
    )

    const current = tabs.find((t) => t.id === tab) ?? tabs[0]
    const visible = orders.filter(current.match)

    async function changeState(order, estado) {
        const prev = order.estado
        const patch = (v) => setOrders((l) => l.map((x) => (x.id === order.id ? { ...x, estado: v } : x)))
        patch(estado)
        try {
            await setOrderState(order.id, estado)
        } catch {
            patch(prev)
            setError('No se pudo cambiar el estado del pedido.')
        }
    }

    function cancel(order) {
        if (window.confirm(`¿Cancelar el pedido N.º ${order.numero}?`)) changeState(order, cancelState)
    }

    return (
        <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-2xl font-bold md:text-3xl">Pedidos</h1>
                    <Link
                        to="/pedidos/nuevo"
                        className="ml-auto inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                    >
                        <Plus size={18} /> Nuevo pedido
                    </Link>
                    <p className="text-sm text-gray-500">Últimas 24 horas · se actualiza cada 10 segundos</p>
                </div>
                <button
                    onClick={load}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-gray-100"
                >
                    <RefreshCw size={16} /> Actualizar
                </button>
            </div>

            <div className="flex gap-2 overflow-x-auto">
                {tabs.map((t) => {
                    const n = orders.filter(t.match).length
                    return (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${current.id === t.id ? 'bg-brand-dark text-white' : 'bg-white text-gray-600 shadow-sm hover:bg-gray-100'
                                }`}
                        >
                            {t.label} <span className="opacity-70">({n})</span>
                        </button>
                    )
                })}
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading || states.length === 0 ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando pedidos…</p>
            ) : visible.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">No hay pedidos en esta lista.</div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {visible.map((o) => {
                        const next = nextState(states, o.estado)
                        return (
                            <article key={o.id} className="flex flex-col rounded-2xl bg-white p-4 shadow-sm">
                                <div className="mb-3 flex items-start justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-bold">
                                            <Link to={`/pedidos/${o.id}`} className="hover:text-brand-dark hover:underline">
                                                Pedido N.º {o.numero}
                                            </Link>
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            {o.mesa?.nombre ?? 'Sin mesa'} · {timeAgo(o.created_at, now)}
                                        </p>
                                    </div>
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stateStyle(o.estado)}`}>{prettyState(o.estado)}</span>
                                </div>

                                <ul className="mb-3 space-y-1.5 border-y border-gray-100 py-3 text-sm">
                                    {(o.items ?? []).map((it) => (
                                        <li key={it.id} className="flex justify-between gap-3">
                                            <span>
                                                <span className="font-semibold">{it.cantidad}×</span> {it.nombre_producto}
                                                {it.notas && <span className="block text-xs italic text-gray-500">{it.notas}</span>}
                                            </span>
                                            <span className="shrink-0 text-gray-500">{formatSoles(it.subtotal)}</span>
                                        </li>
                                    ))}
                                </ul>

                                {o.notas && <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Nota: {o.notas}</p>}

                                <div className="mt-auto space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500">Total</span>
                                        <span className="text-lg font-bold text-brand-dark">{formatSoles(o.total)}</span>
                                    </div>
                                    <Link
                                        to={`/pedidos/${o.id}`}
                                        className="block rounded-xl bg-gray-100 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-200"
                                    >
                                        Ver detalle y cobrar
                                    </Link>
                                    {!isDone(o.estado) && (
                                        <div className="flex gap-2">
                                            {next && (
                                                <button
                                                    onClick={() => changeState(o, next)}
                                                    className="flex-1 rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:opacity-90"
                                                >
                                                    {actionLabel(next)}
                                                </button>
                                            )}
                                            {cancelState && (
                                                <button
                                                    onClick={() => cancel(o)}
                                                    className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                                                >
                                                    Cancelar
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}
        </div>
    )
}