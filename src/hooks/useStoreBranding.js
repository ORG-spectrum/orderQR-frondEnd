import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { getStore } from '@/features/settings/api/settingsApi'

const EVENT = 'tienda-actualizada'

// Avisa a quien muestre el logo o nombre del local que hubo cambios
export function notifyBrandingChanged() {
    window.dispatchEvent(new Event(EVENT))
}

export function useStoreBranding() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId
    const [store, setStore] = useState(null)

    useEffect(() => {
        let cancelled = false
        const run = () =>
            getStore(storeId)
                .then((r) => { if (!cancelled) setStore(Array.isArray(r) ? r[0] : r) })
                .catch(() => { })
        run()
        window.addEventListener(EVENT, run)
        return () => {
            cancelled = true
            window.removeEventListener(EVENT, run)
        }
    }, [storeId])

    return {
        nombre: store?.nombre ?? usuario.tienda?.nombre ?? '',
        tipo: store?.tipo ?? usuario.tienda?.tipo,
        logoUrl: store?.logo_url ?? null,
        portadaUrl: store?.portada_url ?? null,
    }
}