import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import Modal from '@/components/ui/Modal'
import Switch from '@/components/ui/Switch'
import {
    countProductsByCategory, createCategory, deleteCategory, listAllCategories, updateCategory,
} from '../api/catalogApi'

export default function CategoriesPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId

    const [cats, setCats] = useState([])
    const [counts, setCounts] = useState({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [modal, setModal] = useState(null) // null | 'new' | category

    const load = useCallback(async () => {
        try {
            const [list, count] = await Promise.all([listAllCategories(storeId), countProductsByCategory(storeId)])
            setCats(list)
            setCounts(count)
            setError('')
        } catch {
            setError('No se pudieron cargar las categorías.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    async function move(index, dir) {
        const j = index + dir
        if (j < 0 || j >= cats.length) return
        const old = new Map(cats.map((c) => [c.id, c.orden]))
        const next = [...cats]
            ;[next[index], next[j]] = [next[j], next[index]]
        const renumbered = next.map((c, i) => ({ ...c, orden: i }))
        setCats(renumbered)
        try {
            await Promise.all(
                renumbered.filter((c) => c.orden !== old.get(c.id)).map((c) => updateCategory(c.id, { orden: c.orden })),
            )
        } catch {
            setError('No se pudo guardar el orden.')
            load()
        }
    }

    async function toggle(cat, value) {
        const patch = (v) => setCats((l) => l.map((c) => (c.id === cat.id ? { ...c, activa: v } : c)))
        patch(value)
        try {
            await updateCategory(cat.id, { activa: value })
        } catch {
            patch(!value)
            setError('No se pudo cambiar el estado de la categoría.')
        }
    }

    // Los platos de esta categoría ofrecerán una entrada gratis al pedirlos
    async function toggleEntrada(cat, value) {
        const patch = (v) => setCats((l) => l.map((c) => (c.id === cat.id ? { ...c, ofrece_entrada: v } : c)))
        patch(value)
        try {
            await updateCategory(cat.id, { ofrece_entrada: value })
        } catch {
            patch(!value)
            setError('No se pudo cambiar la opción de entrada gratis.')
        }
    }

    async function remove(cat) {
        if (!window.confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) return
        try {
            await deleteCategory(cat.id)
            setCats((l) => l.filter((c) => c.id !== cat.id))
        } catch {
            setError('No se puede eliminar: tiene productos asociados. Puedes desactivarla en su lugar.')
        }
    }

    return (
        <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-2xl font-bold md:text-3xl">Categorías</h1>
                    <p className="text-sm text-gray-500">Ordénalas como quieres que las vea el cliente en la carta</p>
                </div>
                <button
                    onClick={() => setModal('new')}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                    <Plus size={18} /> Nueva categoría
                </button>
            </div>

            <p className="rounded-xl bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
                Activa <strong>Entrada gratis</strong> en las categorías cuyos platos incluyen entrada (por ejemplo, Segundos).
                Al pedir un plato de esa categoría, el cliente elige su entrada; en las demás categorías no aparece.
            </p>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando categorías…</p>
            ) : cats.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">
                    Aún no tienes categorías. Crea la primera con “Nueva categoría”.
                </div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white shadow-sm">
                    {cats.map((c, i) => (
                        <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                            <div className="flex flex-col">
                                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir" className="text-gray-400 hover:text-brand disabled:opacity-30"><ArrowUp size={16} /></button>
                                <button onClick={() => move(i, 1)} disabled={i === cats.length - 1} aria-label="Bajar" className="text-gray-400 hover:text-brand disabled:opacity-30"><ArrowDown size={16} /></button>
                            </div>
                            <div className="min-w-0 flex-1 basis-32">
                                <p className={`truncate font-semibold ${c.activa ? '' : 'text-gray-400'}`}>{c.nombre}</p>
                                <p className="text-sm text-gray-500">{counts[c.id] ?? 0} productos</p>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <Switch
                                    checked={Boolean(c.ofrece_entrada)}
                                    onChange={(v) => toggleEntrada(c, v)}
                                    label={`Entrada gratis en ${c.nombre}`}
                                />
                                <span className="w-24 leading-tight text-gray-600">Entrada gratis</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <Switch checked={c.activa} onChange={(v) => toggle(c, v)} label={`Activar ${c.nombre}`} />
                                <span className="w-16 text-gray-600">{c.activa ? 'Activa' : 'Inactiva'}</span>
                            </div>
                            <div className="ml-auto flex gap-2">
                                <button onClick={() => setModal(c)} aria-label="Editar" className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"><Pencil size={16} /></button>
                                <button onClick={() => remove(c)} aria-label="Eliminar" className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"><Trash2 size={16} /></button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {modal && (
                <CategoryFormModal
                    category={modal === 'new' ? null : modal}
                    storeId={storeId}
                    nextOrder={cats.length}
                    onClose={() => setModal(null)}
                    onSaved={() => { setModal(null); load() }}
                />
            )}
        </div>
    )
}

function CategoryFormModal({ category, storeId, nextOrder, onClose, onSaved }) {
    const [nombre, setNombre] = useState(category?.nombre ?? '')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    async function submit(e) {
        e.preventDefault()
        if (!nombre.trim()) return setError('Escribe el nombre de la categoría.')
        setSaving(true)
        setError('')
        try {
            if (category) await updateCategory(category.id, { nombre: nombre.trim() })
            else await createCategory(storeId, nombre.trim(), nextOrder)
            onSaved()
        } catch (err) {
            setError(err?.response?.status === 409 ? 'Ya existe una categoría con ese nombre.' : 'No se pudo guardar la categoría.')
            setSaving(false)
        }
    }

    return (
        <Modal
            title={category ? 'Editar categoría' : 'Nueva categoría'}
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">Cancelar</button>
                    <button type="submit" form="category-form" disabled={saving} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
                        {saving ? 'Guardando…' : 'Guardar'}
                    </button>
                </>
            }
        >
            <form id="category-form" onSubmit={submit} className="space-y-3">
                <label className="block text-sm font-medium">Nombre</label>
                <input
                    autoFocus
                    value={nombre}
                    maxLength={40}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Postres"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white"
                />
                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            </form>
        </Modal>
    )
}