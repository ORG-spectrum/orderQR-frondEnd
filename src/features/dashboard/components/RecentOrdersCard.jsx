import { Link } from 'react-router-dom'
import OrderStatusBadge from '@/components/common/OrderStatusBadge'
import { TIPO_PEDIDO } from '@/utils/constants'
import { formatSoles } from '@/utils/formatters'

export default function RecentOrdersCard({ pedidos }) {
    return (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-3">
            <header className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-900">Últimos pedidos</h2>
                <Link to="/historial" className="text-sm font-semibold text-brand-700 hover:underline">
                    Ver todos
                </Link>
            </header>

            {pedidos.length === 0 ? (
                <p className="py-10 text-center text-sm text-stone-500">Aún no hay pedidos en esta fecha.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left text-sm">
                        <thead className="text-xs text-stone-500">
                            <tr className="border-b border-stone-100">
                                <th className="pb-2 font-medium">N° Orden</th>
                                <th className="pb-2 font-medium">Mesa / Tipo</th>
                                <th className="pb-2 font-medium">Total</th>
                                <th className="pb-2 text-right font-medium">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pedidos.map((p) => (
                                <tr key={p.id} className="border-b border-stone-50 last:border-0">
                                    <td className="py-3 font-semibold text-stone-900">#{p.numero}</td>
                                    <td className="py-3 text-stone-700">
                                        {p.tipo === 'local' && p.mesa ? `${p.mesa} (Local)` : TIPO_PEDIDO[p.tipo]}
                                    </td>
                                    <td className="py-3 font-medium text-stone-900">{formatSoles(p.total)}</td>
                                    <td className="py-3 text-right">
                                        <OrderStatusBadge estado={p.estado} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}