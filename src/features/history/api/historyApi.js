import { api } from '@/lib/axiosClient'

export async function listHistory(storeId, { from, to } = {}) {
    const conds = []
    if (from) conds.push(`created_at.gte.${from}`)
    if (to) conds.push(`created_at.lt.${to}`)

    const params = {
        select:
            '*,mesa:mesas(id,nombre),items:pedido_items(id,nombre_producto,cantidad,notas,subtotal),pagos(id,metodo,monto,estado,comprobante_url,confirmado_en,created_at)',
        tienda_id: `eq.${storeId}`,
        order: 'created_at.desc',
        limit: 1000,
    }
    if (conds.length) params.and = `(${conds.join(',')})`

    const { data } = await api.get('/pedidos', { params })
    return data
}