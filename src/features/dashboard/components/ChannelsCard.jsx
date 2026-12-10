import { Link } from 'react-router-dom'
import { TIPO_PEDIDO } from '@/utils/constants'
import { formatSoles } from '@/utils/formatters'

const COLOR = { local: 'bg-brand-500', recojo: 'bg-amber-500', delivery: 'bg-emerald-600' }

export default function ChannelsCard({ canales, pagos }) {
    const total = canales.reduce((suma, c) => suma + Number(c.pedidos), 0)
    const filas = ['local', 'recojo', 'delivery'].map((tipo) => {
        const n = Number(canales.find((c) => c.tipo === tipo)?.pedidos ?? 0)
        return { tipo, n, pct: total ? Math.round((n / total) * 100) : 0 }
    })

    return (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-stone-900">Resumen por canal y pago</h2>

            <ul className="mt-4 space-y-4">
                {filas.map(({ tipo, n, pct }) => (
                    <li key={tipo}>
                        <div className="mb-1 flex justify-between text-sm">
                            <span className="font-medium text-stone-800">{TIPO_PEDIDO[tipo]}</span>
                            <span className="text-stone-600">
                                {n} · <span className="font-semibold">{pct}%</span>
                            </span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-100">
                            <div className={`h-2 rounded-full ${COLOR[tipo]}`} style={{ width: `${pct}%` }} />
                        </div>
                    </li>
                ))}
            </ul>

            <div className="mt-6 border-t border-stone-100 pt-4">
                <p className="mb-3 text-sm font-medium text-stone-600">Pagos con Yape</p>
                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-stone-50 p-3 text-center">
                        <p className="text-xs text-stone-500">Confirmados</p>
                        <p className="text-lg font-bold text-stone-900">{pagos.confirmados.cantidad}</p>
                        <p className="text-xs text-stone-500">{formatSoles(pagos.confirmados.monto)}</p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-3 text-center">
                        <p className="text-xs text-amber-800">Por verificar</p>
                        <p className="text-lg font-bold text-amber-900">{pagos.por_verificar}</p>
                        {pagos.por_verificar > 0 ? (
                            <Link to="/pedidos" className="text-xs font-semibold text-brand-700 hover:underline">
                                Revisar
                            </Link>
                        ) : (
                            <p className="text-xs text-amber-800">Al día</p>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}