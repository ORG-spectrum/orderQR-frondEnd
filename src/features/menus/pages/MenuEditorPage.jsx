import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, GripVertical, Plus, Smartphone, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import Switch from '@/components/ui/Switch'
import { listCategories, listProducts } from '@/features/catalog/api/catalogApi'
import ProductFormModal from '@/features/catalog/components/ProductFormModal'
import CustomerPreview from '@/features/catalog/components/CustomerPreview'
import { getMenu, getMenuProductIds, saveMenu } from '../api/menusApi'
import { DAY_LABELS, DAY_NAMES } from '../constants'
import { formatSoles } from '@/utils/formatters'

const hm = (t) => (t ? String(t).slice(0, 5) : '')
const inputCls =
    'rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white'

export default function MenuEditorPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId

    const [form, setForm] = useState(null)
    const [ids, setIds] = useState([])
    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [modal, setModal] = useState(null) // null | { categoryId }
    const [showPreview, setShowPreview] = useState(false)
    const [dragId, setDragId] = useState(null)

    const load = useCallback(async () => {
        try {
            const [menu, productIds, cats, prods] = await Promise.all([
                getMenu(storeId, id),
                getMenuProductIds(id),
                listCategories(storeId),
                listProducts(storeId),
            ])
            if (!menu) {
                setError('No se encontró la carta.')
                return
            }
            setForm({
                nombre: menu.nombre,
                dias: menu.dias ?? [],
                todo_el_dia: menu.todo_el_dia,
                hora_inicio: hm(menu.hora_inicio),
                hora_fin: hm(menu.hora_fin),
            })
            setIds(productIds)
            setCategories(cats)
            setProducts(prods)
            setError('')
        } catch {
            setError('No se pudo cargar la carta.')
        } finally {
            setLoading(false)
        }
    }, [storeId, id])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
    const inMenu = useMemo(() => ids.filter((pid) => byId.has(pid)), [ids, byId])
    const inMenuSet = useMemo(() => new Set(inMenu), [inMenu])
    const menuProducts = useMemo(() => inMenu.map((pid) => byId.get(pid)), [inMenu, byId])

    const touch = () => setSaved(false)
    const setField = (key, value) => { setForm((f) => ({ ...f, [key]: value })); touch() }

    function toggleDay(n) {
        setField('dias', form.dias.includes(n) ? form.dias.filter((d) => d !== n) : [...form.dias, n].sort())
    }

    function addProduct(pid) {
        setIds((l) => [...l, pid])
        touch()
    }

    function removeProduct(pid) {
        setIds((l) => l.filter((x) => x !== pid))
        touch()
    }

    function dropOn(targetId) {
        if (!dragId || dragId === targetId) return
        setIds((l) => {
            const without = l.filter((x) => x !== dragId)
            const at = without.indexOf(targetId)
            without.splice(at, 0, dragId)
            return without
        })
        setDragId(null)
        touch()
    }

    async function handleProductCreated(newId) {
        setModal(null)
        try {
            setProducts(await listProducts(storeId))
            setIds((l) => [...l, newId])
            touch()
        } catch {
            setError('El producto se creó, pero no se pudo actualizar la lista. Recarga la página.')
        }
    }

    async function save() {
        if (!form.nombre.trim()) return setError('Escribe el nombre de la carta.')
        if (form.dias.length === 0) return setError('Elige al menos un día.')
        if (!form.todo_el_dia && (!form.hora_inicio || !form.hora_fin || form.hora_inicio === form.hora_fin)) {
            return setError('Indica un horario válido o marca "Todo el día".')
        }
        setSaving(true)
        setError('')
        try {
            await saveMenu(
                storeId,
                {
                    id,
                    nombre: form.nombre.trim(),
                    dias: form.dias,
                    todo_el_dia: form.todo_el_dia,
                    hora_inicio: form.hora_inicio,
                    hora_fin: form.hora_fin,
                },
                inMenu,
            )
            setSaved(true)
        } catch (err) {
            setError(err?.response?.status === 409 ? 'Ya tienes una carta con ese nombre.' : 'No se pudo guardar la carta.')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <p className="animate-pulse p-16 text-center text-gray-400">Cargando carta…</p>
    if (!form) {
        return (
            <div className="p-8 text-center">
                <p className="mb-4 text-red-700">{error}</p>
                <button onClick={() => navigate('/menus')} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">
                    Volver a cartas
                </button>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-7xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-center gap-3">
                <button onClick={() => navigate('/menus')} aria-label="Volver" className="rounded-lg bg-white p-2 shadow-sm hover:bg-gray-100">
                    <ArrowLeft size={18} />
                </button>
                <h1 className="mr-auto text-2xl font-bold md:text-3xl">Editar carta</h1>
                <button
                    onClick={() => setShowPreview((v) => !v)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-sm lg:hidden"
                >
                    <Smartphone size={16} /> {showPreview ? 'Ocultar vista' : 'Vista cliente'}
                </button>
                <button
                    onClick={() => setModal({ categoryId: categories[0]?.id })}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-gray-100"
                >
                    <Plus size={16} /> Nuevo producto
                </button>
                <button
                    onClick={save}
                    disabled={saving}
                    className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                >
                    {saving ? 'Guardando…' : saved ? 'Guardado ✓' : 'Guardar cambios'}
                </button>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-5">
                    {/* Configuración */}
                    <section className="space-y-4 rounded-2xl bg-white p-4 shadow-sm md:p-5">
                        <div>
                            <label className="mb-1 block text-sm font-medium">Nombre de la carta</label>
                            <input
                                className={`${inputCls} w-full`}
                                value={form.nombre}
                                maxLength={60}
                                onChange={(e) => setField('nombre', e.target.value)}
                            />
                        </div>

                        <div>
                            <p className="mb-2 text-sm font-medium">Días</p>
                            <div className="flex gap-2">
                                {DAY_LABELS.map((label, i) => {
                                    const n = i + 1
                                    const on = form.dias.includes(n)
                                    return (
                                        <button
                                            key={n}
                                            type="button"
                                            aria-label={DAY_NAMES[i]}
                                            aria-pressed={on}
                                            onClick={() => toggleDay(n)}
                                            className={`h-9 w-9 rounded-full text-sm font-semibold ${on ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-600'
                                                }`}
                                        >
                                            {label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <label className="flex items-center gap-2 text-sm">
                                <Switch checked={form.todo_el_dia} onChange={(v) => setField('todo_el_dia', v)} label="Todo el día" />
                                Todo el día
                            </label>
                            {!form.todo_el_dia && (
                                <div className="flex items-center gap-2 text-sm">
                                    <input type="time" className={inputCls} value={form.hora_inicio} onChange={(e) => setField('hora_inicio', e.target.value)} />
                                    <span>a</span>
                                    <input type="time" className={inputCls} value={form.hora_fin} onChange={(e) => setField('hora_fin', e.target.value)} />
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Productos por categoría */}
                    {categories.length === 0 ? (
                        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                            <p className="mb-4 text-gray-500">Aún no tienes productos. Crea el primero (y su categoría) para armar esta carta.</p>
                            <button
                                onClick={() => setModal({ categoryId: undefined })}
                                className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
                            >
                                <Plus size={16} /> Crear producto
                            </button>
                        </div>
                    ) : (
                        categories.map((cat) => {
                            const items = menuProducts.filter((p) => p.categoria_id === cat.id)
                            const available = products.filter((p) => p.categoria_id === cat.id && !inMenuSet.has(p.id))
                            return (
                                <section key={cat.id} className="rounded-2xl bg-white p-4 shadow-sm md:p-5">
                                    <div className="mb-3 flex flex-wrap items-center gap-2">
                                        <h2 className="mr-auto text-lg font-bold">{cat.nombre}</h2>

                                        {available.length > 0 ? (
                                            <select
                                                value=""
                                                onChange={(e) => e.target.value && addProduct(e.target.value)}
                                                className={`${inputCls} max-w-[14rem]`}
                                            >
                                                <option value="">Agregar producto…</option>
                                                {available.map((p) => (
                                                    <option key={p.id} value={p.id}>
                                                        {p.nombre} — {p.es_entrada ? 'Entrada (incluida)' : formatSoles(p.precio)}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-400">No hay más productos en esta categoría</span>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => setModal({ categoryId: cat.id })}
                                            className="inline-flex items-center gap-1 rounded-xl bg-brand/10 px-3 py-2.5 text-sm font-semibold text-brand hover:bg-brand/20"
                                        >
                                            <Plus size={14} /> Crear producto
                                        </button>
                                    </div>

                                    {items.length === 0 ? (
                                        <p className="rounded-xl bg-gray-50 py-6 text-center text-sm text-gray-400">
                                            Sin productos en esta carta todavía.
                                        </p>
                                    ) : (
                                        <ul className="space-y-2">
                                            {items.map((p) => (
                                                <li
                                                    key={p.id}
                                                    draggable
                                                    onDragStart={() => setDragId(p.id)}
                                                    onDragOver={(e) => e.preventDefault()}
                                                    onDrop={() => dropOn(p.id)}
                                                    className="flex items-center gap-3 rounded-xl border border-gray-100 p-2"
                                                >
                                                    <GripVertical size={16} className="shrink-0 cursor-grab text-gray-300" />
                                                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                                        {p.imagen_url && (
                                                            <img src={p.imagen_url} alt="" className={`h-full w-full object-cover ${p.disponible ? '' : 'grayscale opacity-50'}`} />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className={`truncate text-sm font-semibold ${p.disponible ? '' : 'text-gray-400'}`}>{p.nombre}</p>
                                                        <p className="text-xs text-gray-500">
                                                            {p.es_entrada ? 'Entrada · incluida' : formatSoles(p.precio)}
                                                        </p>
                                                    </div>
                                                    {!p.disponible && (
                                                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">Agotado</span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeProduct(p.id)}
                                                        aria-label={`Quitar ${p.nombre}`}
                                                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </section>
                            )
                        })
                    )}
                </div>

                <aside className={`${showPreview ? '' : 'hidden'} lg:block`}>
                    <div className="lg:sticky lg:top-6">
                        <CustomerPreview storeName={usuario.tienda?.nombre ?? 'Mi local'} products={menuProducts} categories={categories} />
                    </div>
                </aside>
            </div>

            {modal && (
                <ProductFormModal
                    categories={categories}
                    defaultCategoryId={modal.categoryId}
                    storeId={storeId}
                    onClose={() => setModal(null)}
                    onSaved={handleProductCreated}
                    onCategoryCreated={(c) => setCategories((l) => [...l, c])}
                />
            )}
        </div>
    )
}