import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Printer, ReceiptText, Utensils } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { formatSoles } from '@/utils/formatters'
import { TIPO_LABEL, paymentOf } from '@/features/history/constants'
import { ESTADOS as MESA_ESTADOS, ESTADO_STYLE as MESA_STYLE } from '@/features/tables/constants'
import { updateTable } from '@/features/tables/api/tablesApi'
import { getOrderStates, setOrderState } from '../api/ordersApi'
import { getOrder } from '../api/orderDetailApi'
import { actionLabel, isCancel, isDone, nextState, prettyState, stateStyle } from '../constants'
import PaymentCard from '../components/PaymentCard'
import OrderTicket from '../components/OrderTicket'

const card = 'rounded-2xl bg-white p-5 shadow-sm'

export default function OrderDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId
    const storeName = usuario.tienda?.nombre ?? 'Mi local'

    const [order, setOrder] = useState(null)
    const [states, setStates] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const [printing, setPrinting] = useState(false)

    const load = useCallback(async () => {
        try {
            const data = await getOrder(storeId, id)
            setOrder(data)
            setError(data ? '' : 'No se encontró el pedido.')
        } catch {
            setError('No se pudo cargar el pedido.')
        } finally {
            setLoading(false)
        }
    }, [storeId, id])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    useEffect(() => {
        getOrderStates().then(setStates).catch(() => { })
    }, [])

    useEffect(() => {
        if (!printing) return
        const clear = () => setPrinting(false)
        window.addEventListener('afterprint', clear)
        const t = setTimeout(() => window.print(), 200)
        return () => {
            clearTimeout(t)
            window.removeEventListener('afterprint', clear)
        }
    }, [printing])

    async function act(fn, failMsg) {
        setError('')
        setBusy(true)
        try {
            await fn()
            await load()
        } catch {
            setError(failMsg)
        } finally {
            setBusy(false)
        }
    }

    if (loading) return <p className="animate-pulse p-16 text-center text-gray-400">Cargando pedido…</p>
    if (!order) {
        return (
            <div className="p-8 text-center">
                <p className="mb-4 text-red-700">{error || 'No se encontró el pedido.'}</p>
                <button onClick={() => navigate('/pedidos')} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">
                    Volver a pedidos
                </button>
            </div>
        )
    }

    const pago = paymentOf(order)
    const next = nextState(states, order.estado)
    const cancelState = states.find(isCancel)
    const mesa = order.mesa
    const hora = new Date(order.created_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false })
    const nombre = order.cliente_nombre || 'Cliente en mesa'

    return (
        <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
            <div>
                <p className="mb-2 text-sm text-gray-500">
                    <Link to="/pedidos" className="hover:underline">Pedidos</Link> › Detalle de orden
                </p>
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-bold md:text-3xl">Orden #{order.numero}</h1>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-semibold text-brand-dark">
                        {mesa ? `${mesa.nombre} / ` : ''}{TIPO_LABEL[order.tipo] ?? order.tipo}
                    </span>
                    <div className="ml-auto flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => navigate('/pedidos')}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-gray-100"
                        >
                            <ArrowLeft size={16} /> Volver
                        </button>
                        <span className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-semibold text-amber-900">
                            <Clock size={16} /> Recibido a las {hora} hrs
                        </span>
                    </div>
                </div>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
                <div className="space-y-5">
                    <section className={card}>
                        <div className="flex items-center gap-3">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-lg font-bold text-brand-dark">
                                {nombre.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-lg font-bold">{nombre}</p>
                                <p className="text-sm text-gray-500">Pedido vía {order.origen === 'qr' ? 'QR' : order.origen}</p>
                            </div>
                        </div>
                        <div className="mt-4 grid gap-4 border-t border-gray-100 pt-4 text-sm sm:grid-cols-2">
                            <div>
                                <p className="text-gray-500">Tipo de servicio</p>
                                <p className="flex items-center gap-2 font-semibold"><Utensils size={16} /> {TIPO_LABEL[order.tipo] ?? order.tipo}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Ubicación asignada</p>
                                <p className="font-semibold">{mesa ? `${mesa.nombre}${mesa.zona ? ` (${mesa.zona})` : ''}` : 'Sin mesa'}</p>
                            </div>
                            {order.cliente_celular && (
                                <div><p className="text-gray-500">Celular</p><p className="font-semibold">{order.cliente_celular}</p></div>
                            )}
                            {order.direccion_entrega && (
                                <div><p className="text-gray-500">Dirección de entrega</p><p className="font-semibold">{order.direccion_entrega}</p></div>
                            )}
                        </div>
                    </section>

                    <section className={card}>
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-lg font-bold"><ReceiptText size={20} className="text-brand-dark" /> Lista detallada de productos</h2>
                            <span className="text-sm text-gray-500">{(order.items ?? []).length} ítems</span>
                        </div>
                        <ul className="divide-y divide-gray-100">
                            {(order.items ?? []).map((it) => (
                                <li key={it.id} className="flex gap-3 py-4">
                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                        {it.producto?.imagen_url && <img src={it.producto.imagen_url} alt="" className="h-full w-full object-cover" />}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-3">
                                            <p className="font-semibold">{it.nombre_producto}</p>
                                            <p className="shrink-0 font-semibold">{formatSoles(it.subtotal)}</p>
                                        </div>
                                        {it.producto?.descripcion && <p className="line-clamp-1 text-sm text-gray-500">{it.producto.descripcion}</p>}
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-semibold">Cantidad: {it.cantidad}</span>
                                            {it.notas && <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs italic text-amber-900">{it.notas}</span>}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-2 space-y-1 border-t border-gray-100 pt-4 text-sm">
                            <div className="flex justify-between text-gray-600"><span>Subtotal productos</span><span>{formatSoles(order.subtotal)}</span></div>
                            {Number(order.costo_delivery) > 0 && (
                                <div className="flex justify-between text-gray-600"><span>Delivery</span><span>{formatSoles(order.costo_delivery)}</span></div>
                            )}
                            <div className="flex justify-between pt-2 text-lg font-bold">
                                <span>Total a pagar</span><span className="text-brand-dark">{formatSoles(order.total)}</span>
                            </div>
                        </div>
                        {order.notas && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Nota del cliente: {order.notas}</p>}
                    </section>
                </div>

                <div className="space-y-5">
                    <PaymentCard
                        key={pago?.id ?? 'sin-pago'}
                        order={order}
                        pago={pago}
                        userId={usuario.id}
                        storeId={storeId}
                        onChanged={load}
                        onError={setError}
                    />

                    <section className={card}>
                        <h2 className="mb-3 text-lg font-bold">Acciones de cocina / caja</h2>
                        <div className="mb-4 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm">
                            <span className="text-gray-500">Estado actual</span>
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stateStyle(order.estado)}`}>{prettyState(order.estado)}</span>
                        </div>
                        <div className="space-y-2">
                            {!isDone(order.estado) && next && (
                                <button
                                    onClick={() => act(() => setOrderState(order.id, next), 'No se pudo cambiar el estado del pedido.')}
                                    disabled={busy}
                                    className="w-full rounded-xl bg-brand py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                                >
                                    {actionLabel(next)}
                                </button>
                            )}
                            {!isDone(order.estado) && cancelState && (
                                <button
                                    onClick={() => {
                                        if (window.confirm(`¿Cancelar el pedido N.º ${order.numero}?`)) {
                                            act(() => setOrderState(order.id, cancelState), 'No se pudo cancelar el pedido.')
                                        }
                                    }}
                                    disabled={busy}
                                    className="w-full rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                                >
                                    Cancelar pedido
                                </button>
                            )}
                            <button
                                onClick={() => setPrinting(true)}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                            >
                                <Printer size={16} /> Imprimir ticket
                            </button>
                        </div>
                    </section>

                    {mesa && (
                        <section className={card}>
                            <h2 className="mb-3 text-lg font-bold">Estado de {mesa.nombre}</h2>
                            <div className="grid grid-cols-3 gap-2">
                                {MESA_ESTADOS.map((e) => {
                                    const active = mesa.estado === e.value
                                    return (
                                        <button
                                            key={e.value}
                                            disabled={busy || active}
                                            onClick={() => act(() => updateTable(mesa.id, { estado: e.value }), 'No se pudo cambiar el estado de la mesa.')}
                                            className={`rounded-xl px-2 py-2.5 text-xs font-semibold ${active ? `${MESA_STYLE[e.value].pill} ring-2 ring-current` : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                        >
                                            {e.label}
                                        </button>
                                    )
                                })}
                            </div>
                            <p className="mt-2 text-xs text-gray-500">Al entregar o cancelar el último pedido de la mesa, queda disponible sola.</p>
                        </section>
                    )}
                </div>
            </div>

            {printing && createPortal(<OrderTicket order={order} storeName={storeName} />, document.body)}
        </div>
    )
}