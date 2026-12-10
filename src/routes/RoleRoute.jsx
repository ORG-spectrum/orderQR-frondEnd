import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { RUTA_INICIO_POR_ROL } from '@/utils/constants'

export default function RoleRoute({ roles }) {
    const { usuario } = useAuth()
    if (!roles.includes(usuario.rol)) {
        return <Navigate to={RUTA_INICIO_POR_ROL[usuario.rol]} replace />
    }
    return <Outlet />
}