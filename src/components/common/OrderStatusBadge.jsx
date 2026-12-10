import { ESTADO_PEDIDO } from '@/utils/constants'

export default function OrderStatusBadge({ estado }) {
    const e = ESTADO_PEDIDO[estado] ?? { texto: estado, clase: 'bg-stone-100 text-stone-700' }
    return (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${e.clase}`}>
            {e.texto}
        </span>
    )
}