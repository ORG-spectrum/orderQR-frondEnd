import { api } from '@/lib/axiosClient'
import { supabase } from '@/lib/supabaseClient'

const REP = { Prefer: 'return=representation' }

export async function getOrder(storeId, id) {
    const { data } = await api.get('/pedidos', {
        params: {
            select:
                '*,mesa:mesas(id,nombre,zona,estado),items:pedido_items(id,nombre_producto,cantidad,notas,precio_unitario,subtotal,producto:productos(imagen_url,descripcion)),pagos(*)',
            tienda_id: `eq.${storeId}`,
            id: `eq.${id}`,
        },
    })
    return data[0] ?? null
}

export async function uploadReceipt(storeId, file) {
    const ext = file.name.split('.').pop().toLowerCase()
    const path = `${storeId}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('comprobantes').upload(path, file, { contentType: file.type })
    if (error) throw error
    return supabase.storage.from('comprobantes').getPublicUrl(path).data.publicUrl
}

// Crea el pago del pedido, o actualiza el que ya existe
export async function savePayment(order, pago, patch) {
    if (pago) {
        const { data } = await api.patch('/pagos', patch, { params: { id: `eq.${pago.id}` }, headers: REP })
        return data[0]
    }
    const body = { pedido_id: order.id, monto: order.total, metodo: 'yape', estado: 'sin_pago', ...patch }
    const { data } = await api.post('/pagos', body, { headers: REP })
    return data[0]
}

// Pedido registrado por el mesero. items: [{ producto_id, cantidad, notas }]
export async function createInternalOrder({ storeId, mesaId, items, notas, cliente }) {
    const { data } = await api.post('/rpc/crear_pedido_interno', {
        p_tienda_id: storeId,
        p_mesa_id: mesaId,
        p_items: items,
        p_notas: notas || null,
        p_cliente_nombre: cliente || null,
    })
    return data // { id, numero }
}