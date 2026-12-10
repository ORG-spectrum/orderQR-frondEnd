import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Info, Moon, Pencil, Plus, Sun, Trash2, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import Switch from '@/components/ui/Switch'
import { deleteMenu, listMenus, setMenuActive } from '../api/menusApi'
import MenuFormModal from '../components/MenuFormModal'
import { DAY_LABELS, DAY_NAMES, hhmm } from '../constants'

// Ícono y color según el horario de la carta
function menuVisual(menu) {
    if (menu.todo_el_dia) return { Icon: UtensilsCrossed, box: 'bg-gray-100 text-gray-600' }
    const hour = Number(menu.hora_inicio.slice(0, 2))
    if (hour < 11) return { Icon: Sun, box: 'bg-amber-50 text-amber-500' }
    if (hour < 17) return { Icon: UtensilsCrossed, box: 'bg-rose-50 text-rose-500' }
    return { Icon: Moon, box: 'bg-emerald-50 text-emerald-600' }
}

export default function MenusPage() {
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const storeId = usuario.tiendaId

    const [menus, setMenus] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [creating, setCreating] = useState(false)

    const load = useCallback(async () => {
        try {
            setMenus(await listMenus(storeId))
            setError('')
        } catch {
            setError('No se pudieron cargar las cartas.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => { load() }, [load])

    async function toggle(menu, value) {
        const patch = (v) => setMenus((l) => l.map((m) => (m.id === menu.id ? { ...m, activa: v } : m)))
        patch(value)
        try {
            await setMenuActive(menu.id, value)
            load() // recalcula "abierta ahora"
        } catch {
            patch(!value)
            setError('No se pudo cambiar el estado de la carta.')
        }
    }

    async function remove(menu) {
        if (!window.confirm(`¿Eliminar la carta "${menu.nombre}"? Los productos no se borran.`)) return
        try {
            await deleteMenu(menu.id)
            setMenus((l) => l.filter((m) => m.id !== menu.id))
        } catch {
            setError('No se pudo eliminar la carta.')
        }
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-3xl font-bold">Cartas y horarios</h1>
                    <p className="mt-1 text-gray-500">Gestiona los menús disponibles según el horario y los días de la semana</p>
                </div>
                <button
                    onClick={() => setCreating(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                >
                    <Plus size={18} /> Nueva carta
                </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-brand/20 bg-brand/10 px-5 py-4 text-sm">
                <Info size={20} className="shrink-0 text-brand-dark" />
                <p>Si tu local tiene una sola carta, déjala como <strong className="text-brand-dark">“Todo el día”</strong>.</p>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando cartas…</p>
            ) : menus.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-gray-500">
                    Aún no tienes cartas. Crea la primera con “Nueva carta”.
                </div>
            ) : (
                <div className="grid gap-5 md:grid-cols-2">
                    {menus.map((m) => (
                        <MenuCard
                            key={m.id}
                            menu={m}
                            onToggle={(v) => toggle(m, v)}
                            onEdit={() => navigate(`/menus/${m.id}`)}
                            onDelete={() => remove(m)}
                        />
                    ))}
                </div>
            )}

            {creating && (
                <MenuFormModal
                    storeId={storeId}
                    onClose={() => setCreating(false)}
                    onSaved={(id) => navigate(`/menus/${id}`)}
                />
            )}
        </div>
    )
}

function MenuCard({ menu, onToggle, onEdit, onDelete }) {
    const { Icon, box } = menuVisual(menu)
    const status = !menu.activa
        ? { label: 'Inactiva', cls: 'bg-gray-100 text-gray-600' }
        : menu.abierta_ahora
            ? { label: 'Activa', cls: 'bg-emerald-50 text-emerald-700' }
            : { label: 'Fuera de horario', cls: 'bg-amber-50 text-amber-700' }

    return (
        <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${box}`}>
                    <Icon size={26} />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-xl font-semibold">{menu.nombre}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-gray-500">
                        <Clock size={15} />
                        {menu.todo_el_dia ? 'Todo el día' : `${hhmm(menu.hora_inicio)} - ${hhmm(menu.hora_fin)}`}
                    </p>
                </div>
                <Switch checked={menu.activa} onChange={onToggle} label={`Activar ${menu.nombre}`} />
            </div>

            <p className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wider text-gray-600">Días activos</p>
            <div className="flex flex-wrap gap-2">
                {DAY_LABELS.map((label, i) => (
                    <span
                        key={label + i}
                        title={DAY_NAMES[i]}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${menu.dias.includes(i + 1) ? 'bg-brand text-white' : 'bg-gray-200 text-gray-500'
                            }`}
                    >
                        {label}
                    </span>
                ))}
            </div>

            <p className="mt-5 flex items-center gap-2 text-gray-600">
                <UtensilsCrossed size={16} /> {menu.cantidad_productos} productos asignados
            </p>

            <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-5">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.cls}`}>{status.label}</span>
                <button onClick={onEdit} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-gray-100">
                    <Pencil size={15} /> Editar
                </button>
                <button onClick={onDelete} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
                    <Trash2 size={15} /> Eliminar
                </button>
            </div>
        </div>
    )
}