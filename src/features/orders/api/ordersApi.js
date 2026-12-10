import { api } from '@/lib/axiosClient'

// Pedidos de las últimas 24 horas, con su mesa y sus productos
export async function listOrders(storeId) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { data } = await api.get('/pedidos', {
        params: {
            select: '*,mesa:mesas(id,nombre,numero),items:pedido_items(id,nombre_producto,cantidad,notas,subtotal)',
            tienda_id: `eq.${storeId}`,
            created_at: `gte.${since}`,
            order: 'created_at.desc',
            limit: 100,
        },
    })
    return data
}

export async function getOrderStates() {
    const { data } = await api.post('/rpc/estados_pedido', {})
    return data
}

export async function setOrderState(id, estado) {
    await api.patch('/pedidos', { estado }, { params: { id: `eq.${id}` } })
}