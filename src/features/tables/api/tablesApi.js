import { api } from '@/lib/axiosClient'

const REP = { Prefer: 'return=representation' }

export async function listTables(storeId) {
    const { data } = await api.get('/mesas', {
        params: { select: '*', tienda_id: `eq.${storeId}`, activa: 'eq.true' },
    })
    return data
}

export async function createTable(storeId, { numero, nombre, zona }) {
    const { data } = await api.post('/mesas', { tienda_id: storeId, numero, nombre, zona }, { headers: REP })
    return data[0]
}

// Solo número, zona y estado. El token del QR no se puede cambiar.
export async function updateTable(id, patch) {
    const { data } = await api.patch('/mesas', patch, { params: { id: `eq.${id}` }, headers: REP })
    return data[0]
}

export async function deleteTable(id) {
    await api.delete('/mesas', { params: { id: `eq.${id}` } })
}

export const deactivateTable = (id) => updateTable(id, { activa: false })