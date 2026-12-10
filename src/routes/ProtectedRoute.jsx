import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import Spinner from '@/components/ui/Spinner'

export default function ProtectedRoute() {
    const { usuario, cargando } = useAuth()
    const location = useLocation()

    if (cargando) {
        return (
            <div className="grid min-h-screen place-items-center text-brand-500">
                <Spinner className="size-8" />
            </div>
        )
    }
    if (!usuario) return <Navigate to="/login" replace state={{ from: location }} />
    return <Outlet />
}