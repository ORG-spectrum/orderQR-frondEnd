import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ExternalLink, QrCode, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useStoreBranding } from '@/hooks/useStoreBranding'
import { NAV_ITEMS } from '@/layouts/navigation'
import { NOMBRE_TIPO_NEGOCIO } from '@/utils/constants'
import { api } from '@/lib/axiosClient'

const base = 'flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition'

export default function Sidebar({ abierto, onCerrar }) {
    const { usuario } = useAuth()
    const { nombre, tipo: tipoTienda, logoUrl, portadaUrl } = useStoreBranding()
    const tipo = NOMBRE_TIPO_NEGOCIO[tipoTienda] ?? 'Local'
    const items = NAV_ITEMS.filter((item) => item.roles.includes(usuario.rol))
    const conPortada = Boolean(portadaUrl)

    // Mesa 1 activa de esta tienda (para el botón "Ver vista del cliente")
    const [codigoMesa1, setCodigoMesa1] = useState(null)
    const tiendaId = usuario.tienda?.id ?? usuario.tienda_id ?? usuario.tiendaId ?? null

    useEffect(() => {
        if (usuario.rol !== 'admin') return
        let off = false
        api
            .get('/mesas', {
                params: {
                    select: 'codigo',
                    tienda_id: `eq.${tiendaId}`,
                    activa: 'eq.true',
                    order: 'numero.asc',
                    limit: 1,
                },
            })
            .then(({ data }) => {
                if (!off) setCodigoMesa1(data?.[0]?.codigo ?? null)
            })
            .catch(() => {
                if (!off) setCodigoMesa1(null)
            })
        return () => { off = true }
    }, [usuario.rol, tiendaId])

    return (
        <>
            {abierto && (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    onClick={onCerrar}
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-stone-200 bg-white p-4 transition-transform lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Cabecera: portada + logo + nombre del local */}
                <div
                    className={`relative mb-6 overflow-hidden rounded-2xl ${conPortada ? 'h-32' : 'bg-stone-50 py-3'}`}
                >
                    {conPortada && (
                        <>
                            <img src={portadaUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                        </>
                    )}

                    <div className={`relative flex gap-3 ${conPortada ? 'h-full items-end p-3' : 'items-center px-3'}`}>
                        {logoUrl ? (
                            <img src={logoUrl} alt="" className="size-11 shrink-0 rounded-xl bg-white object-cover" />
                        ) : (
                            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-500 text-white">
                                <QrCode size={24} />
                            </span>
                        )}
                        <div className="min-w-0 leading-tight">
                            <p className={`truncate text-lg font-extrabold ${conPortada ? 'text-white' : 'text-brand-700'}`}>
                                {nombre || 'OrderQr'}
                            </p>
                            <p className={`truncate text-xs ${conPortada ? 'text-white/80' : 'text-stone-500'}`}>
                                Gestión de {tipo}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        aria-label="Cerrar menú"
                        className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-stone-600 shadow-sm lg:hidden"
                    >
                        <X size={18} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto">
                    {items.map(({ to, text, Icon, soon }) =>
                        soon ? (
                            <span
                                key={to}
                                aria-disabled="true"
                                className={`${base} cursor-not-allowed justify-between text-stone-400`}
                            >
                                <span className="flex items-center gap-3">
                                    <Icon size={20} /> {text}
                                </span>
                                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-500">
                                    Pronto
                                </span>
                            </span>
                        ) : (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={onCerrar}
                                className={({ isActive }) =>
                                    `${base} ${isActive ? 'bg-brand-700 text-white' : 'text-stone-700 hover:bg-stone-100'}`
                                }
                            >
                                <Icon size={20} /> {text}
                            </NavLink>
                        )
                    )}
                </nav>

                {usuario.rol === 'admin' &&
                    (codigoMesa1 ? (
                        <a
                            href={`/m/${codigoMesa1}`}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brand-500 px-4 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                        >
                            <ExternalLink size={16} /> Ver vista del cliente
                        </a>
                    ) : (
                        <p className="mt-4 rounded-xl bg-stone-50 px-4 py-3 text-center text-xs text-stone-500">
                            Crea una mesa para poder ver la vista del cliente.
                        </p>
                    ))}
            </aside>
        </>
    )
}