import { formatSoles } from '@/utils/formatters'
import { TIPO_LABEL, formatDate, paymentOf, paymentView } from '@/features/history/constants'

export default function OrderTicket({ order, storeName }) {
    const pago = paymentView(paymentOf(order)).text
    return (
        <div className="print-ticket">
            <p className="tk-center tk-title">{storeName}</p>
            <p className="tk-center">Pedido N.º {order.numero}</p>
            <p className="tk-center">
                {order.mesa?.nombre ?? 'Sin mesa'} · {TIPO_LABEL[order.tipo] ?? order.tipo}
            </p>
            <p className="tk-center">{formatDate(order.created_at)}</p>
            <div className="tk-line" />

            {(order.items ?? []).map((it) => (
                <div key={it.id}>
                    <div className="tk-row">
                        <span>{it.cantidad} x {it.nombre_producto}</span>
                        <span>{formatSoles(it.subtotal)}</span>
                    </div>
                    {it.notas && <p className="tk-note">* {it.notas}</p>}
                </div>
            ))}

            {order.notas && (
                <>
                    <div className="tk-line" />
                    <p>Nota: {order.notas}</p>
                </>
            )}

            <div className="tk-line" />
            {Number(order.costo_delivery) > 0 && (
                <div className="tk-row"><span>Delivery</span><span>{formatSoles(order.costo_delivery)}</span></div>
            )}
            <div className="tk-row tk-total"><span>TOTAL</span><span>{formatSoles(order.total)}</span></div>
            <p>Pago: {pago}</p>
            <div className="tk-line" />
            <p className="tk-center">¡Gracias por su visita!</p>
        </div>
    )
}