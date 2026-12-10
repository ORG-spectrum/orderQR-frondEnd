import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Coffee, Pencil, Sparkles, UtensilsCrossed } from 'lucide-react'
import AuthLayout from '@/layouts/AuthLayout'
import Logo from '@/components/common/Logo'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import StepIndicator from '@/components/ui/StepIndicator'
import { useAuth } from '@/hooks/useAuth'
import { CIUDADES, DOMINIO_MENU, TIPOS_NEGOCIO } from '@/utils/constants'
import {
    esCelularValido,
    esEmailValido,
    fortalezaContrasena,
    slugificar,
    slugValido,
} from '@/utils/validators'
import { slugDisponible } from '../api/authApi'
import BenefitsPanel from '../components/BenefitsPanel'

const PASOS = ['Tu cuenta', 'Tu negocio', 'Confirmar']

const INICIAL = {
    nombre: '', email: '', password: '', confirmar: '',
    tipo: '', negocio: '', slug: '', celular: '', ciudad: 'Lima', direccion: '',
}

const ETIQUETA_FUERZA = ['', 'Débil', 'Media', 'Fuerte']
const COLOR_FUERZA = ['', 'bg-red-500', 'bg-amber-500', 'bg-emerald-600']

const NOMBRE_TIPO = {
    [TIPOS_NEGOCIO.RESTAURANTE]: 'Restaurante',
    [TIPOS_NEGOCIO.CAFETERIA]: 'Cafetería',
}

function validarPaso1(d) {
    const e = {}
    if (d.nombre.trim().length < 3) e.nombre = 'Ingresa tu nombre completo'
    if (!esEmailValido(d.email)) e.email = 'Ingresa un correo válido'
    if (d.password.length < 8) e.password = 'Mínimo 8 caracteres'
    if (d.confirmar !== d.password) e.confirmar = 'Las contraseñas no coinciden'
    return e
}

function validarPaso2(d, estadoSlug) {
    const e = {}
    if (!d.tipo) e.tipo = 'Elige el tipo de negocio'
    if (d.negocio.trim().length < 2) e.negocio = 'Ingresa el nombre de tu negocio'
    if (!slugValido(d.slug)) e.slug = 'Usa de 3 a 40 letras, números o guiones, y no una palabra reservada'
    else if (estadoSlug === 'ocupado') e.slug = 'Este enlace ya está en uso'
    else if (estadoSlug === 'verificando') e.slug = 'Espera un momento, estamos verificando el enlace'
    if (!esCelularValido(d.celular)) e.celular = 'Ingresa 9 dígitos que empiecen con 9'
    if (!d.ciudad) e.ciudad = 'Elige tu ciudad'
    if (d.direccion.trim().length < 5) e.direccion = 'Ingresa la dirección del local'
    return e
}

function Tarjeta({ titulo, onEditar, filas }) {
    return (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-semibold text-stone-900">{titulo}</h3>
                <button
                    type="button"
                    onClick={onEditar}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
                >
                    <Pencil size={14} /> Editar
                </button>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {filas.map(([etiqueta, valor]) => (
                    <div key={etiqueta}>
                        <dt className="text-xs text-stone-500">{etiqueta}</dt>
                        <dd className="break-words text-sm font-medium text-stone-900">{valor}</dd>
                    </div>
                ))}
            </dl>
        </section>
    )
}

export default function RegisterPage() {
    const { registrar } = useAuth()
    const [paso, setPaso] = useState(1)
    const [datos, setDatos] = useState(INICIAL)
    const [errores, setErrores] = useState({})
    const [slugEditado, setSlugEditado] = useState(false)
    const [disponibilidad, setDisponibilidad] = useState({}) // slug -> true | false | 'error'
    const [terminos, setTerminos] = useState(false)
    const [enviando, setEnviando] = useState(false)
    const [errorGeneral, setErrorGeneral] = useState('')
    const [listo, setListo] = useState(false)
    const enviandoRef = useRef(false)

    // Estado del enlace, calculado a partir de lo escrito y de lo ya consultado
    const slugOk = slugValido(datos.slug)
    const resultado = disponibilidad[datos.slug]
    const estadoSlug = !datos.slug
        ? 'vacio'
        : !slugOk
            ? 'invalido'
            : resultado === undefined
                ? 'verificando'
                : resultado === true
                    ? 'disponible'
                    : resultado === false
                        ? 'ocupado'
                        : 'error'

    useEffect(() => {
        if (!slugOk || datos.slug in disponibilidad) return
        const slug = datos.slug
        const t = setTimeout(async () => {
            let res
            try {
                res = await slugDisponible(slug)
            } catch {
                res = 'error'
            }
            setDisponibilidad((prev) => ({ ...prev, [slug]: res }))
        }, 450)
        return () => clearTimeout(t)
    }, [datos.slug, slugOk, disponibilidad])

    const actualizar = (campo, valor) => {
        setDatos((d) => ({ ...d, [campo]: valor }))
        setErrores((e) => ({ ...e, [campo]: undefined }))
    }

    const cambiarNegocio = (valor) => {
        setDatos((d) => ({ ...d, negocio: valor, slug: slugEditado ? d.slug : slugificar(valor) }))
        setErrores((e) => ({ ...e, negocio: undefined, ...(slugEditado ? {} : { slug: undefined }) }))
    }

    const cambiarSlug = (valor) => {
        setSlugEditado(true)
        actualizar('slug', valor.toLowerCase().replace(/[^a-z0-9-]/g, ''))
    }

    const siguiente = () => {
        const e = paso === 1 ? validarPaso1(datos) : validarPaso2(datos, estadoSlug)
        setErrores(e)
        if (Object.keys(e).length === 0) setPaso((p) => p + 1)
    }

    const crearTienda = async () => {
        if (enviandoRef.current) return
        enviandoRef.current = true
        setErrorGeneral('')
        setEnviando(true)

        try {
            await registrar({
                nombre: datos.nombre.trim(),
                email: datos.email.trim(),
                password: datos.password,
                tipo: datos.tipo,
                negocio: datos.negocio.trim(),
                slug: datos.slug,
                celular: `+51${datos.celular}`,
                ciudad: datos.ciudad,
                direccion: datos.direccion.trim(),
            })
            setListo(true)
        } catch (e) {
            console.error('Error en el registro:', e.message)
            setErrorGeneral(
                e.message === 'CONFIRMAR_CORREO'
                    ? 'Tu proyecto exige confirmar el correo. Desactiva «Confirm email» en Supabase para continuar.'
                    : e.message
            )
        } finally {
            enviandoRef.current = false
            setEnviando(false)
        }
    }

    const fuerza = fortalezaContrasena(datos.password)

    const badgeSlug = {
        verificando: { texto: 'Verificando…', clase: 'bg-stone-100 text-stone-600' },
        disponible: { texto: 'Disponible', clase: 'bg-emerald-100 text-emerald-700' },
        ocupado: { texto: 'Ya está en uso', clase: 'bg-red-100 text-red-700' },
        invalido: { texto: 'No válido', clase: 'bg-red-100 text-red-700' },
    }[estadoSlug]

    // ---------- Pantalla final ----------
    if (listo) {
        return (
            <AuthLayout panel={<BenefitsPanel />}>
                <div className="mb-10 lg:hidden">
                    <Logo />
                </div>
                <div className="text-center">
                    <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                        <Sparkles size={30} />
                    </span>
                    <h1 className="mt-6 text-3xl font-bold text-stone-900">¡Tu tienda está lista!</h1>
                    <p className="mt-2 text-stone-600">
                        Ya puedes cargar tu carta, crear tus mesas y generar sus códigos QR.
                    </p>
                    <Link
                        to="/dashboard"
                        className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 font-semibold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600"
                    >
                        Ir a mi panel <ArrowRight size={18} />
                    </Link>
                </div>
            </AuthLayout>
        )
    }

    return (
        <AuthLayout panel={<BenefitsPanel />}>
            <div className="mb-8 lg:hidden">
                <Logo />
            </div>

            <StepIndicator pasos={PASOS} actual={paso} />

            {/* ---------- Paso 1 ---------- */}
            {paso === 1 && (
                <section className="mt-10 space-y-5">
                    <header>
                        <h1 className="text-3xl font-bold text-stone-900">Crea tu cuenta en OrderQr</h1>
                        <p className="mt-1 text-stone-600">Digitaliza tu carta y empieza a recibir pedidos en minutos.</p>
                    </header>

                    <Input
                        label="Nombre completo"
                        autoComplete="name"
                        value={datos.nombre}
                        onChange={(e) => actualizar('nombre', e.target.value)}
                        error={errores.nombre}
                    />
                    <Input
                        label="Correo electrónico"
                        type="email"
                        autoComplete="email"
                        value={datos.email}
                        onChange={(e) => actualizar('email', e.target.value)}
                        error={errores.email}
                    />
                    <div>
                        <Input
                            label="Contraseña"
                            type="password"
                            autoComplete="new-password"
                            value={datos.password}
                            onChange={(e) => actualizar('password', e.target.value)}
                            error={errores.password}
                        />
                        {datos.password && (
                            <div className="mt-2">
                                <div className="mb-1 flex justify-between text-xs text-stone-600">
                                    <span>Fortaleza de contraseña</span>
                                    <span className="font-semibold">{ETIQUETA_FUERZA[fuerza]}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {[1, 2, 3].map((n) => (
                                        <span
                                            key={n}
                                            className={`h-1.5 rounded-full ${n <= fuerza ? COLOR_FUERZA[fuerza] : 'bg-stone-200'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <Input
                        label="Confirmar contraseña"
                        type="password"
                        autoComplete="new-password"
                        value={datos.confirmar}
                        onChange={(e) => actualizar('confirmar', e.target.value)}
                        error={errores.confirmar}
                    />

                    <Button onClick={siguiente} className="w-full">
                        Continuar <ArrowRight size={18} />
                    </Button>
                </section>
            )}

            {/* ---------- Paso 2 ---------- */}
            {paso === 2 && (
                <section className="mt-10 space-y-5">
                    <header>
                        <h1 className="text-3xl font-bold text-stone-900">Cuéntanos sobre tu negocio</h1>
                        <p className="mt-1 text-stone-600">Personalizaremos tu menú digital y tu enlace único.</p>
                    </header>

                    <div>
                        <p className="mb-1.5 text-sm font-medium text-stone-800">Tipo de negocio</p>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { valor: TIPOS_NEGOCIO.RESTAURANTE, Icono: UtensilsCrossed, texto: 'Mesas, carta y cocina' },
                                { valor: TIPOS_NEGOCIO.CAFETERIA, Icono: Coffee, texto: 'Café, postres y barra' },
                            ].map(({ valor, Icono, texto }) => {
                                const activo = datos.tipo === valor
                                return (
                                    <button
                                        key={valor}
                                        type="button"
                                        aria-pressed={activo}
                                        onClick={() => actualizar('tipo', valor)}
                                        className={`rounded-2xl border-2 p-4 text-center transition ${activo
                                            ? 'border-brand-500 bg-brand-50'
                                            : 'border-stone-200 bg-white hover:border-stone-300'
                                            }`}
                                    >
                                        <Icono className={`mx-auto ${activo ? 'text-brand-700' : 'text-stone-500'}`} size={30} />
                                        <p className={`mt-2 font-semibold ${activo ? 'text-brand-700' : 'text-stone-900'}`}>
                                            {NOMBRE_TIPO[valor]}
                                        </p>
                                        <p className="text-xs text-stone-600">{texto}</p>
                                    </button>
                                )
                            })}
                        </div>
                        {errores.tipo && <p className="mt-1 text-sm text-red-600">{errores.tipo}</p>}
                    </div>

                    <Input
                        label="Nombre del negocio"
                        value={datos.negocio}
                        onChange={(e) => cambiarNegocio(e.target.value)}
                        error={errores.negocio}
                    />

                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label htmlFor="slug" className="text-sm font-medium text-stone-800">
                                Enlace de tu menú
                            </label>
                            {badgeSlug && (
                                <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${badgeSlug.clase}`}>
                                    {badgeSlug.texto}
                                </span>
                            )}
                        </div>
                        <Input
                            id="slug"
                            prefix={`${DOMINIO_MENU}/`}
                            value={datos.slug}
                            onChange={(e) => cambiarSlug(e.target.value)}
                            error={errores.slug}
                        />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Input
                            label="Celular"
                            inputMode="numeric"
                            maxLength={9}
                            prefix="+51"
                            placeholder="987654321"
                            value={datos.celular}
                            onChange={(e) => actualizar('celular', e.target.value.replace(/\D/g, ''))}
                            error={errores.celular}
                        />
                        <div>
                            <label htmlFor="ciudad" className="mb-1.5 block text-sm font-medium text-stone-800">
                                Ciudad
                            </label>
                            <select
                                id="ciudad"
                                value={datos.ciudad}
                                onChange={(e) => actualizar('ciudad', e.target.value)}
                                className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                            >
                                {CIUDADES.map((c) => (
                                    <option key={c}>{c}</option>
                                ))}
                            </select>
                            {errores.ciudad && <p className="mt-1 text-sm text-red-600">{errores.ciudad}</p>}
                        </div>
                    </div>

                    <Input
                        label="Dirección"
                        placeholder="Av. Larco 450, Miraflores"
                        value={datos.direccion}
                        onChange={(e) => actualizar('direccion', e.target.value)}
                        error={errores.direccion}
                    />

                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={() => setPaso(1)}>
                            Atrás
                        </Button>
                        <Button onClick={siguiente} className="flex-1">
                            Continuar <ArrowRight size={18} />
                        </Button>
                    </div>
                </section>
            )}

            {/* ---------- Paso 3 ---------- */}
            {paso === 3 && (
                <section className="mt-10 space-y-5">
                    <header>
                        <h1 className="text-3xl font-bold text-stone-900">Confirma tus datos</h1>
                        <p className="mt-1 text-stone-600">
                            Revisa que tu información esté correcta antes de crear tu carta digital.
                        </p>
                    </header>

                    <Tarjeta
                        titulo="Tu cuenta"
                        onEditar={() => setPaso(1)}
                        filas={[
                            ['Nombre completo', datos.nombre],
                            ['Correo electrónico', datos.email],
                        ]}
                    />
                    <Tarjeta
                        titulo="Tu negocio"
                        onEditar={() => setPaso(2)}
                        filas={[
                            ['Nombre del negocio', datos.negocio],
                            ['Tipo de negocio', NOMBRE_TIPO[datos.tipo]],
                            ['Enlace del menú', `${DOMINIO_MENU}/${datos.slug}`],
                            ['Celular', `+51 ${datos.celular}`],
                            ['Ciudad', datos.ciudad],
                            ['Dirección', datos.direccion],
                        ]}
                    />

                    <label className="flex items-start gap-3 text-sm text-stone-700">
                        <input
                            type="checkbox"
                            checked={terminos}
                            onChange={(e) => setTerminos(e.target.checked)}
                            className="mt-0.5 size-5 accent-brand-500"
                        />
                        <span>Acepto los términos y la política de privacidad</span>
                    </label>

                    <p className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                        <Sparkles size={18} className="shrink-0" />
                        Crearemos categorías de ejemplo según tu tipo de negocio.
                    </p>

                    {errorGeneral && (
                        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                            {errorGeneral}
                        </p>
                    )}

                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={() => setPaso(2)} disabled={enviando}>
                            Atrás
                        </Button>
                        <Button onClick={crearTienda} loading={enviando} disabled={!terminos} className="flex-1">
                            Crear mi tienda <ArrowRight size={18} />
                        </Button>
                    </div>
                </section>
            )}

            <p className="mt-10 text-center text-sm text-stone-600">
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                    Inicia sesión
                </Link>
            </p>
        </AuthLayout>
    )
}