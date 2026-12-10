import { api } from '@/lib/axiosClient'
import { USE_MOCKS } from '@/lib/config'
import { crearResumenMock } from '../mocks/dashboard.mock'

export async function obtenerResumen(tiendaId, fecha) {
    if (USE_MOCKS) {
        await new Promise((r) => setTimeout(r, 500))
        return crearResumenMock(fecha)
    }
    try {
        const { data } = await api.post('/rpc/resumen_dashboard', {
            p_tienda_id: tiendaId,
            p_fecha: fecha,
        })
        return data
    } catch (e) {
        throw new Error(e?.response?.data?.message ?? 'No se pudo cargar el dashboard', e)
    }
}