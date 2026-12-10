import { api } from '@/lib/axiosClient'
import { supabase } from '@/lib/supabaseClient'

export async function listTeam(storeId) {
    const { data } = await api.get('/perfiles', {
        params: { select: '*', tienda_id: `eq.${storeId}`, order: 'created_at.asc' },
    })
    return data
}

export async function updateMember(id, { nombre, rol }) {
    await api.patch('/perfiles', { nombre, rol }, { params: { id: `eq.${id}` } })
}

export async function setMemberActive(id, activo) {
    await api.patch('/perfiles', { activo }, { params: { id: `eq.${id}` } })
}

// Crear usuarios y cambiar contraseñas requiere la Edge Function (clave de servicio)
async function callFunction(body) {
    const { data, error } = await supabase.functions.invoke('super-worker', { body })
    if (error) {
        let message = 'No se pudo completar la acción.'
        try {
            message = (await error.context.json()).error ?? message
        } catch {
            // sin detalle del servidor
        }
        throw new Error(message)
    }
    return data
}

export const createMember = (member) => callFunction({ accion: 'crear', ...member })
export const resetMemberPassword = (id, contrasena) => callFunction({ accion: 'cambiar_contrasena', id, contrasena })