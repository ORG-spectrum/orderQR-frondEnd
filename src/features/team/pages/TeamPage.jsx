import { useCallback, useEffect, useMemo, useState } from 'react'
import { KeyRound, Pencil, Search, UserPlus } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import Switch from '@/components/ui/Switch'
import { listTeam, setMemberActive } from '../api/teamApi'
import MemberFormModal from '../components/MemberFormModal'
import PasswordModal from '../components/PasswordModal'
import { ROLE_LABEL, ROLE_STYLE } from '../constants'

const PAGE_SIZE = 8
const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

export default function TeamPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId

    const [team, setTeam] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [modal, setModal] = useState(null) // null | 'new' | member
    const [passwordFor, setPasswordFor] = useState(null)

    const load = useCallback(async () => {
        try {
            setTeam(await listTeam(storeId))
            setError('')
        } catch {
            setError('No se pudo cargar el equipo.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    const stats = useMemo(() => {
        const active = team.filter((m) => m.activo)
        const by = (rol) => active.filter((m) => m.rol === rol).length
        return [
            ['Total miembros', active.length, 'activos'],
            ['Administradores', by('admin'), 'activos'],
            ['Meseros', by('mesero'), 'activos'],
            ['Cocina', by('cocina'), 'activos'],
        ]
    }, [team])

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return team.filter(
            (m) =>
                (roleFilter === 'all' || m.rol === roleFilter) &&
                (statusFilter === 'all' || (statusFilter === 'active' ? m.activo : !m.activo)) &&
                (!q || m.nombre.toLowerCase().includes(q) || (m.correo ?? '').toLowerCase().includes(q)),
        )
    }, [team, search, roleFilter, statusFilter])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

    async function toggleActive(member, value) {
        const patch = (v) => setTeam((l) => l.map((m) => (m.id === member.id ? { ...m, activo: v } : m)))
        patch(value)
        try {
            await setMemberActive(member.id, value)
        } catch {
            patch(!value)
            setError('No se pudo cambiar el estado de la cuenta.')
        }
    }

    function afterSave(message) {
        setModal(null)
        setPasswordFor(null)
        setNotice(message)
        load()
    }

    const filterCls = 'rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none'

    return (
        <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-2xl font-bold md:text-3xl">Equipo y accesos</h1>
                    <p className="text-sm text-gray-500">Administra los roles y accesos del personal al sistema</p>
                </div>
                <button
                    onClick={() => setModal('new')}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                    <UserPlus size={18} /> Agregar persona
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {stats.map(([label, value, sub]) => (
                    <div key={label} className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-sm text-gray-500">{label}</p>
                        <p className="text-2xl font-bold">{value} <span className="text-sm font-normal text-gray-400">{sub}</span></p>
                    </div>
                ))}
            </div>

            {notice && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <div className="flex flex-wrap gap-3 rounded-2xl bg-white p-3 shadow-sm">
                <div className="relative min-w-48 flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por nombre o correo…"
                        className="w-full rounded-xl bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none"
                    />
                </div>
                <select className={filterCls} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                    <option value="all">Rol: Todos</option>
                    {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <select className={filterCls} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">Estado: Todos</option>
                    <option value="active">Activos</option>
                    <option value="inactive">Inactivos</option>
                </select>
            </div>

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando equipo…</p>
            ) : visible.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">No hay personas que coincidan.</div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white shadow-sm">
                    {visible.map((m) => {
                        const isSelf = m.id === usuario.id
                        return (
                            <li key={m.id} className="flex flex-wrap items-center gap-3 p-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-bold text-brand">
                                    {initials(m.nombre)}
                                </div>
                                <div className="min-w-0 flex-1 basis-40">
                                    <p className="truncate font-semibold">{m.nombre}{isSelf && <span className="ml-2 text-xs font-normal text-gray-400">(tú)</span>}</p>
                                    <p className="truncate text-sm text-gray-500">{m.correo ?? 'Sin correo registrado'}</p>
                                </div>
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ROLE_STYLE[m.rol]}`}>{ROLE_LABEL[m.rol]}</span>
                                <div className="flex items-center gap-2 text-sm">
                                    <Switch checked={m.activo} disabled={isSelf} onChange={(v) => toggleActive(m, v)} label={`Activar a ${m.nombre}`} />
                                    <span className="w-16 text-gray-600">{m.activo ? 'Activo' : 'Inactivo'}</span>
                                </div>
                                <div className="ml-auto flex gap-2">
                                    <button onClick={() => setModal(m)} aria-label="Editar" className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"><Pencil size={16} /></button>
                                    <button onClick={() => setPasswordFor(m)} aria-label="Cambiar contraseña" className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"><KeyRound size={16} /></button>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
                <span>Mostrando {visible.length} de {filtered.length} miembros</span>
                <div className="flex items-center gap-1">
                    <button disabled={safePage === 1} onClick={() => setPage(safePage - 1)} className="rounded-lg bg-white px-3 py-1.5 shadow-sm disabled:opacity-40">‹</button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                        <button key={n} onClick={() => setPage(n)} className={`h-8 w-8 rounded-lg font-semibold ${n === safePage ? 'bg-brand text-white' : 'bg-white shadow-sm'}`}>{n}</button>
                    ))}
                    <button disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)} className="rounded-lg bg-white px-3 py-1.5 shadow-sm disabled:opacity-40">›</button>
                </div>
            </div>

            {modal && (
                <MemberFormModal
                    member={modal === 'new' ? null : modal}
                    isSelf={modal !== 'new' && modal.id === usuario.id}
                    onClose={() => setModal(null)}
                    onSaved={afterSave}
                />
            )}
            {passwordFor && <PasswordModal member={passwordFor} onClose={() => setPasswordFor(null)} onDone={afterSave} />}
        </div>
    )
}