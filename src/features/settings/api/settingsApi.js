import { api } from '@/lib/axiosClient'
import { supabase } from '@/lib/supabaseClient'

const COLS = 'id,nombre,tipo,telefono,direccion,logo_url,portada_url,horario'

export async function getStore(storeId) {
    const { data } = await api.get('/tiendas', { params: { select: COLS, id: `eq.${storeId}` } })
    return data[0] ?? null
}

export async function updateStore(storeId, patch) {
    await api.patch('/tiendas', patch, { params: { id: `eq.${storeId}` } })
}

export async function uploadStoreImage(storeId, file, kind) {
    const ext = file.name.split('.').pop().toLowerCase()
    const path = `${storeId}/${kind}-${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('imagenes-tienda').upload(path, file, { contentType: file.type })
    if (error) throw error
    return supabase.storage.from('imagenes-tienda').getPublicUrl(path).data.publicUrl
}

export async function deleteStore(storeId) {
    const { error } = await supabase.rpc('eliminar_tienda', { p_tienda_id: storeId })
    if (error) throw error
}