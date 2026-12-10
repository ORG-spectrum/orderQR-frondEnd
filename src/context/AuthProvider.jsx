import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import * as authApi from '@/features/auth/api/authApi'

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null)
    const [cargando, setCargando] = useState(true)

    useEffect(() => {
        let activo = true

        authApi
            .restaurarSesion()
            .then((u) => activo && setUsuario(u))
            .catch(() => activo && setUsuario(null))
            .finally(() => activo && setCargando(false))

        const desuscribir = authApi.alCerrarSesion(() => setUsuario(null))

        return () => {
            activo = false
            desuscribir()
        }
    }, [])

    const login = useCallback(async (email, password) => {
        const u = await authApi.iniciarSesion(email, password)
        setUsuario(u)
        return u
    }, [])

    const registrar = useCallback(async (datos) => {
        const u = await authApi.registrarTienda(datos)
        setUsuario(u)
        return u
    }, [])

    const logout = useCallback(async () => {
        await authApi.cerrarSesion()
        setUsuario(null)
    }, [])

    const value = useMemo(
        () => ({
            usuario,
            cargando,
            login,
            registrar,
            logout,
        }),
        [usuario, cargando, login, registrar, logout]
    )

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}