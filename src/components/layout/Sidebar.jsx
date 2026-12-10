import { NavLink } from 'react-router-dom'
import { ExternalLink, QrCode, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { NAV_ITEMS } from '@/layouts/navigation'
import { NOMBRE_TIPO_NEGOCIO } from '@/utils/constants'

const base = 'flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition'

export default function Sidebar({ abierto, onCerrar }) {
    const { usuario } = useAuth()
    const tipo = NOMBRE_TIPO_NEGOCIO[usuario.tienda?.tipo] ?? 'Local'
    const items = NAV_ITEMS.filter((item) => item.roles.includes(usuario.rol))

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
                <div className="mb-6 flex items-center justify-between px-2 pt-2">
                    <div className="flex items-center gap-3">
                        <span className="grid size-11 place-items-center rounded-xl bg-brand-500 text-white">
                            <QrCode size={24} />
                        </span>
                        <div className="leading-tight">
                            <p className="text-lg font-extrabold text-brand-700">OrderQr</p>
                            <p className="text-xs text-stone-500">Gestión de {tipo}</p>
                        </div>
                    </div>
                    <button type="button" onClick={onCerrar} aria-label="Cerrar menú" className="text-stone-500 lg:hidden">
                        <X size={22} />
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

                {usuario.rol === 'admin' && (
                    <a
                        href={`/${usuario.tienda?.slug ?? ''}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brand-500 px-4 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                    >
                        <ExternalLink size={16} /> Ver sitio público
                    </a>
                )}
            </aside>
        </>
    )
}