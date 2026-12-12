import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, ChevronRight, LayoutList, Pencil, Plus, Search, Smartphone, Trash2, Utensils } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { formatSoles } from '@/utils/formatters'
import Switch from '@/components/ui/Switch'
import { getMenuProductIds } from '@/features/menus/api/menusApi'
import { deleteProduct, listActiveMenus, listCategories, listProducts, setProductAvailable } from '../api/catalogApi'
import ProductFormModal from '../components/ProductFormModal'
import CustomerPreview from '../components/CustomerPreview'

const ROW_GRID = 'md:grid md:grid-cols-[72px_minmax(0,2.4fr)_1.2fr_1fr_1.3fr_auto] md:items-center md:gap-4'

export default function ProductsPage() {
    const { usuario } = useAuth()
    const storeId = usuario.tiendaId

    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const [menus, setMenus] = useState([]) // solo cartas activas
    const [menuIds, setMenuIds] = useState({}) // { [cartaId]: Set de ids de productos }
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [view, setView] = useState('list') // 'list' | 'preview'
    const [openMenuId, setOpenMenuId] = useState(null) // carta abierta cuando hay 2 o más
    const [category, setCategory] = useState('all')
    const [search, setSearch] = useState('')
    const [modal, setModal] = useState(null) // null | 'new' | product
    const [previewMenuId, setPreviewMenuId] = useState('all')

    const load = useCallback(async () => {
        try {
            const [cats, prods, activeMenus] = await Promise.all([
                listCategories(storeId),
                listProducts(storeId),
                listActiveMenus(storeId),
            ])
            const idsList = await Promise.all(activeMenus.map((m) => getMenuProductIds(m.id)))
            const map = {}
            activeMenus.forEach((m, i) => { map[m.id] = new Set(idsList[i]) })
            setCategories(cats)
            setProducts(prods)
            setMenus(activeMenus)
            setMenuIds(map)
            setError('')
        } catch {
            setError('No se pudieron cargar los productos.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    // Productos (y entradas) que están en al menos una carta activa
    const visibleProducts = useMemo(
        () => products.filter((p) => menus.some((m) => menuIds[m.id]?.has(p.id))),
        [products, menus, menuIds],
    )

    // Carta que se está viendo: la única activa, o la que se abrió
    const scopeMenu = menus.length === 1 ? menus[0] : menus.find((m) => m.id === openMenuId) ?? null
    const scopeProducts = useMemo(
        () => (scopeMenu ? products.filter((p) => menuIds[scopeMenu.id]?.has(p.id)) : []),
        [products, menuIds, scopeMenu],
    )
    const scopeCategories = useMemo(
        () => categories.filter((c) => scopeProducts.some((p) => p.categoria_id === c.id)),
        [categories, scopeProducts],
    )

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return scopeProducts.filter(
            (p) =>
                (category === 'all' || p.categoria_id === category) &&
                (!q || p.nombre.toLowerCase().includes(q) || (p.descripcion ?? '').toLowerCase().includes(q)),
        )
    }, [scopeProducts, category, search])

    const previewProducts =
        previewMenuId === 'all' ? visibleProducts : products.filter((p) => menuIds[previewMenuId]?.has(p.id))

    function openMenu(id) {
        setOpenMenuId(id)
        setCategory('all')
        setSearch('')
    }

    async function toggleAvailable(p, value) {
        const patch = (v) => setProducts((l) => l.map((x) => (x.id === p.id ? { ...x, disponible: v } : x)))
        patch(value)
        try {
            await setProductAvailable(p.id, value)
        } catch {
            patch(!value)
            setError('No se pudo cambiar la disponibilidad.')
        }
    }

    async function remove(p) {
        if (!window.confirm(`¿Eliminar "${p.nombre}"? Dejará de aparecer en todas las cartas.`)) return
        try {
            await deleteProduct(p.id)
            setProducts((l) => l.filter((x) => x.id !== p.id))
        } catch {
            setError('No se pudo eliminar el producto.')
        }
    }

    function afterSave() {
        setModal(null)
        load()
    }

    const showList = view === 'list'
    const showSearch = showList && scopeMenu

    return (
        <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="mr-auto text-2xl font-bold md:text-3xl">Gestión de productos</h1>
                {showSearch && (
                    <div className="relative w-full sm:w-64">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar plato, ingrediente…"
                            className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm outline-none"
                        />
                    </div>
                )}
                <Link
                    to="/pedidos/nuevo"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                    <Plus size={18} /> Nuevo pedido
                </Link>
            </div>

            <p className="text-sm text-gray-500">
                Aquí aparecen los productos de tus cartas activas. Para crear un producto nuevo, usa el editor de la carta.
            </p>

            <div className="inline-flex rounded-xl bg-white p-1 shadow-sm">
                {[
                    ['list', 'Lista', LayoutList],
                    ['preview', 'Vista cliente', Smartphone],
                ].map(([id, label, Icon]) => (
                    <button
                        key={id}
                        onClick={() => setView(id)}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${view === id ? 'bg-brand text-white' : 'text-gray-600'
                            }`}
                    >
                        <Icon size={16} /> {label}
                    </button>
                ))}
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando productos…</p>
            ) : view === 'preview' ? (
                <div className="space-y-4">
                    <div className="mx-auto flex max-w-sm items-center gap-2">
                        <label className="text-sm font-medium">Carta:</label>
                        <select
                            value={previewMenuId}
                            onChange={(e) => setPreviewMenuId(e.target.value)}
                            className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                        >
                            <option value="all">Todas las cartas activas</option>
                            {menus.map((m) => (
                                <option key={m.id} value={m.id}>{m.nombre}</option>
                            ))}
                        </select>
                    </div>
                    <CustomerPreview storeName={usuario.tienda?.nombre ?? 'Mi local'} products={previewProducts} categories={categories} />
                </div>
            ) : menus.length === 0 ? (
                <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">
                    No tienes cartas activas. Activa una carta en la sección Cartas para ver aquí sus productos.
                </div>
            ) : !scopeMenu ? (
                // Dos o más cartas activas: una tarjeta por carta
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {menus.map((m) => {
                        const list = products.filter((p) => menuIds[m.id]?.has(p.id))
                        const sold = list.filter((p) => !p.disponible).length
                        return (
                            <div key={m.id} className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-dark">
                                        <BookOpen size={22} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-lg font-bold">{m.nombre}</p>
                                        <p className="text-sm text-gray-500">
                                            {list.length} {list.length === 1 ? 'producto' : 'productos'}
                                            {sold > 0 && <span className="text-red-600"> · {sold} agotado{sold === 1 ? '' : 's'}</span>}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => openMenu(m.id)}
                                    className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:opacity-90"
                                >
                                    Ver productos <ChevronRight size={16} />
                                </button>
                            </div>
                        )
                    })}
                </div>
            ) : (
                <>
                    {menus.length > 1 && (
                        <button
                            onClick={() => setOpenMenuId(null)}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-dark hover:underline"
                        >
                            <ArrowLeft size={16} /> Volver a las cartas
                        </button>
                    )}
                    <h2 className="flex items-center gap-2 text-xl font-bold">
                        <BookOpen size={20} className="text-brand-dark" /> {scopeMenu.nombre}
                    </h2>

                    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm">
                        <div className="flex flex-1 gap-2 overflow-x-auto">
                            {[{ id: 'all', nombre: 'Todos' }, ...scopeCategories].map((c) => (
                                <button
                                    key={c.id}
                                    onClick={() => setCategory(c.id)}
                                    className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${category === c.id ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                >
                                    {c.nombre}
                                </button>
                            ))}
                        </div>
                        <span className="text-sm text-gray-500">Mostrando {filtered.length} de {scopeProducts.length} productos</span>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="rounded-2xl bg-white py-16 text-center text-gray-500 shadow-sm">
                            {scopeProducts.length === 0 ? 'Esta carta aún no tiene productos.' : 'Ningún producto coincide con el filtro.'}
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                            <div className={`hidden bg-gray-50 px-4 py-4 text-sm font-semibold text-gray-700 ${ROW_GRID}`}>
                                <span>Imagen</span>
                                <span>Nombre y descripción corta</span>
                                <span>Categoría</span>
                                <span>Precio (S/)</span>
                                <span>Disponibilidad</span>
                                <span className="text-right">Acciones</span>
                            </div>
                            <ul className="divide-y divide-gray-100">
                                {filtered.map((p) => (
                                    <ProductRow key={p.id} product={p} onEdit={() => setModal(p)} onDelete={() => remove(p)} onToggle={(v) => toggleAvailable(p, v)} />
                                ))}
                            </ul>
                        </div>
                    )}
                </>
            )}

            {modal && (
                <ProductFormModal
                    product={modal === 'new' ? null : modal}
                    categories={categories}
                    storeId={storeId}
                    onClose={() => setModal(null)}
                    onSaved={afterSave}
                    onCategoryCreated={(cat) => setCategories((l) => [...l, cat])}
                />
            )}
        </div>
    )
}

function ProductRow({ product, onEdit, onDelete, onToggle }) {
    const sold = !product.disponible
    return (
        <li className={`flex flex-wrap items-center gap-3 p-4 ${ROW_GRID}`}>
            <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-gray-300">
                {product.imagen_url ? (
                    <img src={product.imagen_url} alt="" className={`h-full w-full object-cover ${sold ? 'grayscale opacity-50' : ''}`} />
                ) : (
                    <Utensils size={24} />
                )}
            </div>

            <div className="min-w-0 flex-1 basis-40">
                <p className={`truncate font-semibold ${sold ? 'text-gray-400' : ''}`}>{product.nombre}</p>
                <p className="truncate text-sm text-gray-500">{product.descripcion}</p>
            </div>

            <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {product.categoria?.nombre}
            </span>

            <span className={`font-bold ${sold ? 'text-gray-400' : 'text-brand-dark'}`}>
                {product.es_entrada ? 'Incluida' : formatSoles(product.precio)}
            </span>

            <div className="flex items-center gap-2 text-sm">
                <Switch checked={!sold} onChange={onToggle} label={`Disponibilidad de ${product.nombre}`} />
                <span className={sold ? 'font-semibold text-red-600' : 'text-gray-600'}>{sold ? 'Agotado' : 'Disponible'}</span>
            </div>

            <div className="ml-auto flex justify-end gap-2">
                <button onClick={onEdit} aria-label="Editar" className="rounded-lg bg-gray-100 p-2.5 text-gray-600 hover:bg-gray-200"><Pencil size={16} /></button>
                <button onClick={onDelete} aria-label="Eliminar" className="rounded-lg bg-red-50 p-2.5 text-red-500 hover:bg-red-100"><Trash2 size={16} /></button>
            </div>
        </li>
    )
}