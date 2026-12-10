import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { RUTA_INICIO_POR_ROL } from '@/utils/constants'
import Spinner from '@/components/ui/Spinner'

export default function PublicRoute() {
    const { usuario, cargando } = useAuth()
    const location = useLocation()

    if (cargando) {
        return (
            <div className="grid min-h-screen place-items-center text-brand-500">
                <Spinner className="size-8" />
            </div>
        )
    }
    if (usuario) {
        const destino = location.state?.from?.pathname ?? RUTA_INICIO_POR_ROL[usuario.rol]
        return <Navigate to={destino} replace />
    }
    return <Outlet />
}