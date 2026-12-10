import { supabase } from '@/lib/supabaseClient'
import { USE_MOCKS } from '@/lib/config'
import { SLUGS_RESERVADOS } from '@/utils/constants'
import { usuariosMock } from '../mocks/users.mock'
import { api } from '@/lib/axiosClient'

const MOCK_KEY = 'orderqr_mock_sesion'

const esperar = (ms = 400) =>
    new Promise((r) => setTimeout(r, ms))

const traducirErrorAuth = (error) => {
    const msg = error?.message ?? ''

    if (/invalid login credentials/i.test(msg))
        return 'Correo o contraseña incorrectos'

    if (/already registered/i.test(msg))
        return 'Este correo ya está registrado'

    if (/failed to fetch|network/i.test(msg))
        return 'No hay conexión con el servidor'

    return msg || 'Ocurrió un error. Inténtalo de nuevo'
}


// ---------- Perfil ----------
export async function obtenerPerfil(userId) {
    const { data } = await api.get('/perfiles', {
        params: { select: '*,tiendas(nombre,slug,tipo,logo_url,horario)', id: `eq.${userId}` },
    })
    const p = data[0]
    if (!p) return null
    if (!p.activo) throw new Error('Tu cuenta está desactivada')
    return {
        id: p.id,
        nombre: p.nombre,
        rol: p.rol,
        tiendaId: p.tienda_id,
        tienda: p.tiendas,
    }
}

// ---------- Sesión ----------
export async function restaurarSesion() {
    if (USE_MOCKS) {
        const raw = localStorage.getItem(MOCK_KEY)
        return raw ? JSON.parse(raw) : null
    }

    const { data } = await supabase.auth.getSession()

    if (!data.session) return null

    return obtenerPerfil(data.session.user.id)
}


export async function iniciarSesion(email, password) {

    if (USE_MOCKS) {
        await esperar()

        const u = usuariosMock.find(
            (x) => x.email === email && x.password === password
        )

        if (!u) {
            throw new Error('Correo o contraseña incorrectos')
        }

        const sesion = Object.fromEntries(
            Object.entries(u).filter(([key]) => key !== 'password')
        )

        localStorage.setItem(
            MOCK_KEY,
            JSON.stringify(sesion)
        )

        return sesion
    }


    const { data, error } =
        await supabase.auth.signInWithPassword({
            email,
            password,
        })


    if (error) {
        throw new Error(traducirErrorAuth(error), {
            cause: error,
        })
    }


    const perfil = await obtenerPerfil(data.user.id)

    if (!perfil) {
        await supabase.auth.signOut()
        throw new Error('Tu usuario no pertenece a ninguna tienda')
    }

    return perfil
}


export async function cerrarSesion() {

    if (USE_MOCKS) {
        localStorage.removeItem(MOCK_KEY)
        return
    }

    await supabase.auth.signOut()
}


// ---------- Validar slug ----------
export async function slugDisponible(slug) {

    if (USE_MOCKS) {
        await esperar(300)

        return (
            slug !== 'demo-cafe' &&
            !SLUGS_RESERVADOS.includes(slug)
        )
    }


    const { data, error } =
        await supabase
            .from('tiendas')
            .select('id')
            .eq('slug', slug)
            .maybeSingle()


    if (error) {
        throw new Error(error.message, {
            cause: error,
        })
    }


    return !data
}


// ---------- Registro ----------
export async function registrarTienda(d) {

    if (USE_MOCKS) {
        await esperar(800)

        if (
            usuariosMock.some(
                (u) => u.email === d.email
            )
        ) {
            throw new Error('Este correo ya está registrado')
        }


        const sesion = {
            id: crypto.randomUUID(),
            nombre: d.nombre,
            rol: 'admin',
            tiendaId: crypto.randomUUID(),
            tienda: {
                nombre: d.negocio,
                slug: d.slug,
                tipo: d.tipo,
                logo_url: null,
            },
        }


        localStorage.setItem(
            MOCK_KEY,
            JSON.stringify(sesion)
        )

        return sesion
    }


    // 1. Crear usuario
    const { data, error } =
        await supabase.auth.signUp({
            email: d.email,
            password: d.password,
        })

    console.log('AUTH DATA:', data)
    console.log('AUTH ERROR:', error)

    if (error) {
        throw new Error(traducirErrorAuth(error), {
            cause: error,
        })
    }


    if (!data.user) {
        throw new Error('No se pudo crear el usuario')
    }

    console.log('DATOS TIENDA:', {
        nombre: d.negocio,
        tipo: d.tipo,
        slug: d.slug,
        telefono: d.celular,
        direccion: d.direccion,
        ciudad: d.ciudad,
    })

    // 2. Crear tienda
    const { data: tienda, error: tiendaError } =
        await supabase
            .from('tiendas')
            .insert({
                nombre: d.negocio,
                tipo: d.tipo,
                slug: d.slug,
                telefono: d.celular,
                direccion: d.direccion,
                ciudad: d.ciudad,
            })
            .select()
            .single()

    console.log('TIENDA CREADA:', tienda)
    console.log('ERROR TIENDA:', tiendaError)

    if (tiendaError) {
        throw new Error(tiendaError.message, {
            cause: tiendaError,
        })
    }


    // 3. Crear perfil administrador
    const { error: perfilError } =
        await supabase
            .from('perfiles')
            .insert({
                id: data.user.id,
                nombre: d.nombre,
                rol: 'admin',
                tienda_id: tienda.id,
            })
    console.log('PERFIL ERROR:', perfilError)


    if (perfilError) {
        throw new Error(perfilError.message, {
            cause: perfilError,
        })
    }


    return obtenerPerfil(data.user.id)
}


// ---------- Detectar cierre de sesión ----------
export function alCerrarSesion(callback) {

    if (USE_MOCKS) {
        return () => { }
    }


    const { data } =
        supabase.auth.onAuthStateChange((evento) => {

            if (evento === 'SIGNED_OUT') {
                callback()
            }

        })


    return () =>
        data.subscription.unsubscribe()
}