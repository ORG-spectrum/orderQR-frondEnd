import { api } from '@/lib/axiosClient'

export async function getTableByCode(codigo) {
    const { data } = await api.get('/mesas', {
        params: {
            select: 'id,numero,nombre,zona,tienda_id,tienda:tiendas(id,nombre)',
            codigo: `eq.${codigo}`,
            activa: 'eq.true',
        },
    })
    return data[0] ?? null
}

// Cartas activas del local; abierta_ahora ya viene calculado con la hora de Lima
export async function listStoreMenus(storeId) {
    const { data } = await api.get('/cartas_estado', {
        params: { select: '*', tienda_id: `eq.${storeId}`, activa: 'eq.true', order: 'orden.asc,created_at.asc' },
    })
    return data
}

export async function getMenuProducts(menuId) {
    const { data } = await api.get('/carta_productos', {
        params: {
            select:
                'orden,producto:productos(id,nombre,descripcion,precio,imagen_url,disponible,activo,es_entrada,categoria:categorias(id,nombre,orden,activa,ofrece_entrada))',
            carta_id: `eq.${menuId}`,
            order: 'orden.asc',
        },
    })
    return data.map((r) => r.producto).filter(Boolean)
}

export async function createOrder({ codigo, lines, nota }) {
    const { data } = await api.post('/rpc/crear_pedido_qr', {
        p_codigo: codigo,
        p_items: lines.map((l) => ({ producto_id: l.product.id, cantidad: l.qty })),
        p_notas: nota || null,
    })
    return data[0] // { pedido_id, pedido_numero, seguimiento }
}

export async function getTracking(seguimiento) {
    const { data } = await api.post('/rpc/obtener_seguimiento', { p_seguimiento: seguimiento })
    return data ?? null
}