import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BellRing, Check, ChefHat, ClipboardCheck, Receipt, XCircle } from 'lucide-react'
import { useNow } from '@/hooks/useNow'
import { formatSoles, tiempoRelativo } from '@/utils/formatters'
import { getTracking } from '../api/customerApi'
import { limpiarPedidoActivo } from '../trackingStorage'

const PASOS = [
    { id: 'pendiente', label: 'Recibido', Icon: Receipt },
    { id: 'preparando', label: 'Preparando', Icon: ChefHat },
    { id: 'listo', label: 'Listo', Icon: BellRing },
    { id: 'entregado', label: 'Entregado', Icon: ClipboardCheck },
]

const MENSAJE = {
    pendiente: 'Recibimos tu pedido. En breve la cocina empezará a prepararlo.',
    preparando: 'La cocina está preparando tu pedido.',
    listo: '¡Tu pedido está listo! Pronto llegará a tu mesa.',
    entregado: 'Pedido entregado. ¡Buen provecho!',
    cancelado: 'Este pedido fue cancelado. Si crees que es un error, consúltalo con el personal.',
}

const FINALES = ['entregado', 'cancelado']
const CADA_MS = 8000
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function OrderTrackingPage() {
    const { codigo, seguimiento } = useParams()
    const ahora = useNow(15000)

    const [status, setStatus] = useState('loading') // loading | notfound | error | ready
    const [pedido, setPedido] = useState(null)
    const [actualizado, setActualizado] = useState(null)
    const [sinConexion, setSinConexion] = useState(false)
    const invalido = !UUID.test(seguimiento)

    useEffect(() => {
        if (invalido) return
        let off = false
        let timer

        async function cargar() {
            try {
                const d = await getTracking(seguimiento)
                if (off) return
                if (!d) return setStatus('notfound')
                setPedido(d)
                setStatus('ready')
                setSinConexion(false)
                setActualizado(new Date())
                if (FINALES.includes(d.estado)) {
                    limpiarPedidoActivo(codigo) // ya no está "en curso"
                    return
                }
            } catch {
                if (off) return
                setSinConexion(true)
                setStatus((s) => (s === 'loading' ? 'error' : s)) // si ya había datos, se conservan
            }
            timer = setTimeout(cargar, CADA_MS)
        }

        cargar()
        return () => {
            off = true
            clearTimeout(timer)
        }
    }, [seguimiento, codigo, invalido])

    if (invalido || status === 'notfound') {
        return <Message title="Pedido no encontrado" text="Este enlace no corresponde a ningún pedido." codigo={codigo} />
    }

    if (status === 'loading') return <p className="animate-pulse p-16 text-center text-gray-400">Buscando tu pedido…</p>
    if (status === 'notfound') {
        return <Message title="Pedido no encontrado" text="Este enlace no corresponde a ningún pedido." codigo={codigo} />
    }
    if (status === 'error') {
        return <Message title="No pudimos cargar tu pedido" text="Revisa tu conexión e inténtalo de nuevo." codigo={codigo} />
    }

    const cancelado = pedido.estado === 'cancelado'
    const idx = PASOS.findIndex((p) => p.id === pedido.estado)

    return (
        <div className="mx-auto min-h-screen max-w-2xl space-y-5 bg-gray-50 p-4 pb-10">
            <header className="pt-2 text-center">
                <p className="text-sm font-semibold text-brand-dark">{pedido.tienda}</p>
                <h1 className="text-2xl font-bold">Pedido N.º {pedido.numero}</h1>
                {pedido.mesa && <p className="text-sm text-gray-500">{pedido.mesa}</p>}
            </header>

            {sinConexion && (
                <p role="status" className="rounded-xl bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
                    Sin conexión. Reintentando…
                </p>
            )}

            <section className="rounded-2xl bg-white p-5 shadow-sm">
                {cancelado ? (
                    <div className="flex flex-col items-center gap-2 text-center">
                        <XCircle size={44} className="text-red-500" />
                        <h2 className="text-lg font-bold text-red-700">Pedido cancelado</h2>
                    </div>
                ) : (
                    <ol className="grid grid-cols-4">
                        {PASOS.map(({ id, label, Icon }, i) => {
                            const hecho = i < idx
                            const actual = i === idx
                            return (
                                <li key={id} className="relative flex flex-col items-center gap-2 text-center">
                                    {i > 0 && (
                                        <span
                                            className={`absolute left-[-50%] top-5 h-1 w-full -translate-y-1/2 ${i <= idx ? 'bg-brand' : 'bg-gray-200'}`}
                                        />
                                    )}
                                    <span
                                        className={`relative z-10 grid size-10 place-items-center rounded-full ${hecho || actual ? 'bg-brand text-white' : 'bg-gray-200 text-gray-400'
                                            } ${actual ? 'ring-4 ring-brand/20' : ''}`}
                                    >
                                        {hecho ? <Check size={18} /> : <Icon size={18} />}
                                    </span>
                                    <span className={`text-xs font-semibold ${hecho || actual ? 'text-gray-900' : 'text-gray-400'}`}>
                                        {label}
                                    </span>
                                </li>
                            )
                        })}
                    </ol>
                )}
                <p className="mt-5 text-center text-sm text-gray-600">{MENSAJE[pedido.estado]}</p>
                {actualizado && !FINALES.includes(pedido.estado) && (
                    <p className="mt-1 text-center text-xs text-gray-400">Actualizado {tiempoRelativo(actualizado, ahora)}</p>
                )}
            </section>

            <section className="rounded-2xl bg-white p-5 shadow-sm">
                <h2 className="mb-2 font-bold">Tu pedido</h2>
                <ul className="divide-y divide-gray-100">
                    {pedido.items.map((it, i) => {
                        const gratis = Number(it.precio) === 0
                        return (
                            <li key={i} className="flex items-center gap-3 py-2.5 text-sm">
                                <span className="w-8 shrink-0 font-semibold text-gray-500">{it.cantidad}×</span>
                                <span className="min-w-0 flex-1 truncate">{it.nombre}</span>
                                <span className={gratis ? 'font-semibold text-emerald-600' : 'text-gray-700'}>
                                    {gratis ? 'Gratis' : formatSoles(Number(it.subtotal))}
                                </span>
                            </li>
                        )
                    })}
                </ul>
                {pedido.notas && (
                    <p className="mt-3 rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-600">Nota: {pedido.notas}</p>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                    <span className="text-sm text-gray-500">Total</span>
                    <span className="text-lg font-bold text-brand-dark">{formatSoles(Number(pedido.total))}</span>
                </div>
            </section>

            <Link
                to={`/m/${codigo}`}
                className="block rounded-xl bg-brand px-6 py-3 text-center text-sm font-semibold text-white"
            >
                Volver a la carta
            </Link>
        </div>
    )
}

function Message({ title, text, codigo }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 p-8 text-center">
            <h1 className="text-xl font-bold">{title}</h1>
            <p className="max-w-sm text-gray-500">{text}</p>
            <Link to={`/m/${codigo}`} className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white">
                Ir a la carta
            </Link>
        </div>
    )
}