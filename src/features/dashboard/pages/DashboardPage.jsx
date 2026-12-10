import { useEffect, useState } from 'react'
import { Armchair, ExternalLink, Receipt, RefreshCw, Ticket, Wallet } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useNow } from '@/hooks/useNow'
import { formatSoles, hoyISO, tiempoRelativo } from '@/utils/formatters'
import { obtenerResumen } from '../api/dashboardApi'
import StatCard, { VariationBadge } from '../components/StatCard'
import SalesByHourChart from '../components/SalesByHourChart'
import ChannelsCard from '../components/ChannelsCard'
import RecentOrdersCard from '../components/RecentOrdersCard'
import TopProductsCard from '../components/TopProductsCard'

function Esqueleto() {
    return (
        <div className="animate-pulse space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-36 rounded-2xl bg-stone-200" />
                ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="h-80 rounded-2xl bg-stone-200 lg:col-span-2" />
                <div className="h-80 rounded-2xl bg-stone-200" />
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const { usuario } = useAuth()
    const ahora = useNow(60000)
    const [fecha, setFecha] = useState(hoyISO)
    const [datos, setDatos] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [actualizadoEn, setActualizadoEn] = useState(null)
    const [recarga, setRecarga] = useState(0)

    useEffect(() => {
        let vigente = true

        const cargar = async () => {
            try {
                const resumen = await obtenerResumen(usuario.tiendaId, fecha)
                if (!vigente) return
                setDatos(resumen)
                setError('')
                setActualizadoEn(new Date())
            } catch (e) {
                if (vigente) setError(e.message)
            } finally {
                if (vigente) setCargando(false)
            }
        }

        cargar()
        // Solo se refresca solo si se está viendo el día de hoy
        const id = fecha === hoyISO() ? setInterval(cargar, 30000) : null
        return () => {
            vigente = false
            if (id) clearInterval(id)
        }
    }, [fecha, recarga, usuario.tiendaId])

    const cambiarFecha = (valor) => {
        if (!valor) return
        setCargando(true)
        setFecha(valor)
    }

    const recargar = () => {
        setCargando(true)
        setRecarga((r) => r + 1)
    }

    const esHoy = fecha === hoyISO()

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-stone-900">Dashboard</h1>
                    <p className="mt-1 text-stone-600">Resumen general de ventas y operación del local</p>
                    {actualizadoEn && (
                        <p className="mt-1 text-xs text-stone-500">Actualizado {tiempoRelativo(actualizadoEn, ahora)}</p>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex min-h-11 items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 text-sm">
                        <span className="font-medium text-stone-600">{esHoy ? 'Hoy' : 'Fecha'}</span>
                        <input
                            type="date"
                            value={fecha}
                            max={hoyISO()}
                            onChange={(e) => cambiarFecha(e.target.value)}
                            className="bg-transparent outline-none"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={recargar}
                        aria-label="Actualizar"
                        className="grid size-11 place-items-center rounded-xl border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                    >
                        <RefreshCw size={18} className={cargando ? 'animate-spin' : ''} />
                    </button>
                    <a
                        href={`/${usuario.tienda?.slug ?? ''}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-50 px-4 text-sm font-semibold text-brand-700 hover:bg-brand-100"
                    >
                        <ExternalLink size={16} /> Ver menú público
                    </a>
                </div>
            </header>

            {!datos && cargando && <Esqueleto />}

            {!datos && !cargando && error && (
                <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="font-semibold text-red-800">No se pudo cargar el dashboard</p>
                    <p className="mt-1 text-sm text-red-700">{error}</p>
                    <button
                        type="button"
                        onClick={recargar}
                        className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {datos && (
                <div className={`space-y-6 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
                    {error && (
                        <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            No se pudo actualizar ({error}). Se muestran los últimos datos cargados.
                        </p>
                    )}

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard titulo="Ventas del día" valor={formatSoles(datos.ventas.hoy)} Icono={Wallet}>
                            <VariationBadge actual={datos.ventas.hoy} anterior={datos.ventas.ayer} />
                        </StatCard>

                        <StatCard
                            titulo="Pedidos totales"
                            valor={`${datos.pedidos.hoy} pedidos`}
                            Icono={Receipt}
                            tono="bg-amber-100 text-amber-700"
                        >
                            <span className="inline-flex items-center gap-2 text-xs text-stone-500">
                                <span className="size-2 rounded-full bg-brand-500" />
                                {datos.pedidos.preparando} en preparación
                            </span>
                        </StatCard>

                        <StatCard
                            titulo="Ticket promedio"
                            valor={formatSoles(datos.ticket_promedio.hoy)}
                            Icono={Ticket}
                            tono="bg-emerald-100 text-emerald-700"
                        >
                            <VariationBadge actual={datos.ticket_promedio.hoy} anterior={datos.ticket_promedio.ayer} />
                        </StatCard>

                        <StatCard
                            titulo="Mesas con pedido activo"
                            valor={`${datos.mesas.con_pedido} de ${datos.mesas.total}`}
                            Icono={Armchair}
                            tono="bg-stone-100 text-stone-700"
                        >
                            {(() => {
                                const pct = datos.mesas.total
                                    ? Math.round((datos.mesas.con_pedido / datos.mesas.total) * 100)
                                    : 0
                                return (
                                    <div className="flex items-center gap-3">
                                        <div className="h-2 flex-1 rounded-full bg-stone-100">
                                            <div className="h-2 rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                                        </div>
                                        <span className="text-xs text-stone-500">{pct}%</span>
                                    </div>
                                )
                            })()}
                        </StatCard>
                    </section>

                    <p className="text-xs text-stone-500">
                        Las ventas incluyen solo pedidos con el pago confirmado. Las mesas con pedido activo son las que
                        tienen un pedido pendiente, en preparación o listo en este momento.
                    </p>

                    <section className="grid gap-6 lg:grid-cols-3">
                        <SalesByHourChart datos={datos.ventas_por_hora} />
                        <ChannelsCard canales={datos.canales} pagos={datos.pagos} />
                    </section>

                    <section className="grid gap-6 lg:grid-cols-5">
                        <RecentOrdersCard pedidos={datos.ultimos_pedidos} />
                        <TopProductsCard productos={datos.top_productos} />
                    </section>
                </div>
            )}
        </div>
    )
}