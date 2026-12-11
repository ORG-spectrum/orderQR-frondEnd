import { api } from '@/lib/axiosClient'
import { supabase } from '@/lib/supabaseClient'

export async function getPaymentConfig(storeId) {
    const { data } = await api.get('/tiendas', {
        params: { select: 'yape_numero,yape_titular,yape_qr_url', id: `eq.${storeId}` },
    })
    return data[0] ?? {}
}

export async function savePaymentConfig(storeId, patch) {
    await api.patch('/tiendas', patch, { params: { id: `eq.${storeId}` } })
}

export async function uploadPaymentQr(storeId, file, method) {
    const ext = file.name.split('.').pop().toLowerCase()
    const path = `${storeId}/${method}-qr-${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('imagenes-tienda').upload(path, file, { contentType: file.type })
    if (error) throw error
    return supabase.storage.from('imagenes-tienda').getPublicUrl(path).data.publicUrl
}