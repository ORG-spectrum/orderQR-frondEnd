import { LogOut, Menu } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useNow } from '@/hooks/useNow'
import { estaAbierto } from '@/utils/businessHours'
import { ETIQUETA_ROL } from '@/utils/constants'

export default function Topbar({ onAbrirMenu }) {
    const { usuario, logout } = useAuth()
    const ahora = useNow(60000)
    const abierto = estaAbierto(usuario.tienda?.horario, new Date(ahora))

    const estado =
        abierto === null
            ? { texto: 'Horario sin configurar', clase: 'bg-stone-100 text-stone-600', punto: 'bg-stone-400' }
            : abierto
                ? { texto: 'Local abierto', clase: 'bg-emerald-100 text-emerald-800', punto: 'bg-emerald-600' }
                : { texto: 'Local cerrado', clase: 'bg-stone-200 text-stone-700', punto: 'bg-stone-500' }

    const iniciales = usuario.nombre
        .split(' ')
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()

    return (
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onAbrirMenu}
                    aria-label="Abrir menú"
                    className="grid size-10 place-items-center rounded-xl border border-stone-200 text-stone-700 lg:hidden"
                >
                    <Menu size={20} />
                </button>
                <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${estado.clase}`}>
                    <span className={`size-2 rounded-full ${estado.punto}`} />
                    {estado.texto}
                </span>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                        {iniciales}
                    </span>
                    <div className="hidden leading-tight sm:block">
                        <p className="text-sm font-semibold text-stone-900">{usuario.nombre}</p>
                        <p className="text-xs text-stone-500">{ETIQUETA_ROL[usuario.rol]}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={logout}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-stone-600 hover:bg-stone-100"
                >
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Cerrar sesión</span>
                </button>
            </div>
        </header>
    )
}