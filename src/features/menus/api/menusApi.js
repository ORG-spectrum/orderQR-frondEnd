import { api } from '@/lib/axiosClient'

const REP = { Prefer: 'return=representation' }

export async function listMenus(storeId) {
    const { data } = await api.get('/cartas_estado', {
        params: { select: '*', tienda_id: `eq.${storeId}`, order: 'orden.asc,created_at.asc' },
    })
    return data
}

export async function getMenu(storeId, id) {
    const { data } = await api.get('/cartas_estado', {
        params: { select: '*', tienda_id: `eq.${storeId}`, id: `eq.${id}` },
    })
    return data[0] ?? null
}

// Ids de productos de la carta, en el orden guardado
export async function getMenuProductIds(menuId) {
    const { data } = await api.get('/carta_productos', {
        params: { select: 'producto_id', carta_id: `eq.${menuId}`, order: 'orden.asc' },
    })
    return data.map((r) => r.producto_id)
}

export async function saveMenu(storeId, menu, productIds) {
    const body = {
        nombre: menu.nombre,
        dias: menu.dias,
        todo_el_dia: menu.todo_el_dia,
        hora_inicio: menu.todo_el_dia ? null : menu.hora_inicio,
        hora_fin: menu.todo_el_dia ? null : menu.hora_fin,
        ...(menu.activa === undefined ? {} : { activa: menu.activa }),
    }
    let id = menu.id
    if (id) {
        await api.patch('/cartas', body, { params: { id: `eq.${id}` } })
    } else {
        const { data } = await api.post('/cartas', { ...body, tienda_id: storeId }, { headers: REP })
        id = data[0].id
    }
    await api.delete('/carta_productos', { params: { carta_id: `eq.${id}` } })
    if (productIds.length) {
        await api.post('/carta_productos', productIds.map((pid, i) => ({ carta_id: id, producto_id: pid, orden: i })))
    }
    return id
}

export async function setMenuActive(id, activa) {
    await api.patch('/cartas', { activa }, { params: { id: `eq.${id}` } })
}

export async function deleteMenu(id) {
    await api.delete('/cartas', { params: { id: `eq.${id}` } })
}