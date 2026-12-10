import Modal from '@/components/ui/Modal'
import { formatSoles } from '@/utils/formatters'
import { prettyState, stateStyle } from '@/features/orders/constants'
import { TIPO_LABEL, formatDate, paymentOf, paymentView } from '../constants'

export default function OrderDetailModal({ order, onClose }) {
    const pago = paymentOf(order)
    const view = paymentView(pago)

    return (
        <Modal title={`Pedido N.º ${order.numero}`} onClose={onClose}>
            <div className="space-y-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stateStyle(order.estado)}`}>{prettyState(order.estado)}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${view.style}`}>{view.text}</span>
                    <span className="text-gray-500">{formatDate(order.created_at)}</span>
                </div>

                <div className="space-y-1 rounded-xl bg-gray-50 p-3">
                    <p><span className="text-gray-500">Tipo:</span> {TIPO_LABEL[order.tipo] ?? order.tipo}</p>
                    {order.mesa && <p><span className="text-gray-500">Mesa:</span> {order.mesa.nombre}</p>}
                    {order.cliente_nombre && <p><span className="text-gray-500">Cliente:</span> {order.cliente_nombre}</p>}
                    {order.cliente_celular && <p><span className="text-gray-500">Celular:</span> {order.cliente_celular}</p>}
                    {order.direccion_entrega && <p><span className="text-gray-500">Dirección:</span> {order.direccion_entrega}</p>}
                    {order.referencia_entrega && <p><span className="text-gray-500">Referencia:</span> {order.referencia_entrega}</p>}
                </div>

                <ul className="divide-y divide-gray-100 border-y border-gray-100">
                    {(order.items ?? []).map((it) => (
                        <li key={it.id} className="flex justify-between gap-3 py-2">
                            <span>
                                <span className="font-semibold">{it.cantidad}×</span> {it.nombre_producto}
                                {it.notas && <span className="block text-xs italic text-gray-500">{it.notas}</span>}
                            </span>
                            <span className="shrink-0 text-gray-600">{formatSoles(it.subtotal)}</span>
                        </li>
                    ))}
                </ul>

                {order.notas && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">Nota: {order.notas}</p>}

                <div className="space-y-1">
                    <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatSoles(order.subtotal)}</span></div>
                    {Number(order.costo_delivery) > 0 && (
                        <div className="flex justify-between text-gray-600"><span>Delivery</span><span>{formatSoles(order.costo_delivery)}</span></div>
                    )}
                    <div className="flex justify-between text-base font-bold"><span>Total</span><span className="text-brand-dark">{formatSoles(order.total)}</span></div>
                </div>

                <div className="space-y-1 rounded-xl bg-gray-50 p-3">
                    <p className="font-semibold">Pago</p>
                    {pago ? (
                        <>
                            <p><span className="text-gray-500">Método:</span> {pago.metodo}</p>
                            <p><span className="text-gray-500">Monto:</span> {formatSoles(pago.monto)}</p>
                            {pago.confirmado_en && <p><span className="text-gray-500">Confirmado:</span> {formatDate(pago.confirmado_en)}</p>}
                            {pago.comprobante_url && (
                                <a href={pago.comprobante_url} target="_blank" rel="noreferrer" className="font-medium text-brand underline">
                                    Ver comprobante
                                </a>
                            )}
                        </>
                    ) : (
                        <p className="text-gray-500">Este pedido aún no tiene un pago registrado.</p>
                    )}
                </div>
            </div>
        </Modal>
    )
}