import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { BookOpen, Minus, Plus, Search, ShoppingBag, Trash2, Utensils, X } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { formatSoles } from '@/utils/formatters'
import { getMenuProductIds } from '@/features/menus/api/menusApi'
import { listActiveMenus, listCategories, listProducts } from '@/features/catalog/api/catalogApi'
import { listTables } from '@/features/tables/api/tablesApi'
import { createInternalOrder } from '../api/orderDetailApi'

const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-base outline-none focus:border-brand focus:bg-white sm:text-sm'
const card = 'rounded-2xl bg-white p-4 shadow-sm sm:p-5'
const DOT = { disponible: 'bg-emerald-500', ocupada: 'bg-red-500', reservada: 'bg-amber-500' }
const ESTADO_TXT = { disponible: 'Disponible', ocupada: 'Ocupada', reservada: 'Reservada' }

export default function NewOrderPage() {
    const { usuario } = useAuth()
    const navigate = useNavigate()
    const storeId = usuario.tiendaId

    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const [menus, setMenus] = useState([])
    const [menuIds, setMenuIds] = useState({})
    const [tables, setTables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [sheetOpen, setSheetOpen] = useState(false)

    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [cart, setCart] = useState({}) // { [productId]: { qty, nota } }
    const [mesaId, setMesaId] = useState('')
    const [cliente, setCliente] = useState('')
    const [notas, setNotas] = useState('')

    const load = useCallback(async () => {
        try {
            const [cats, prods, ms, tbs] = await Promise.all([
                listCategories(storeId),
                listProducts(storeId),
                listActiveMenus(storeId),
                listTables(storeId),
            ])
            const idsList = await Promise.all(ms.map((m) => getMenuProductIds(m.id)))
            const map = {}
            ms.forEach((m, i) => { map[m.id] = new Set(idsList[i]) })
            setCategories(cats)
            setProducts(prods)
            setMenus(ms)
            setMenuIds(map)
            setTables([...tbs].sort((a, b) => (a.numero ?? 0) - (b.numero ?? 0)))
            setError('')
        } catch {
            setError('No se pudo cargar el menú.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products])

    const matches = useCallback(
        (p) => {
            const q = search.trim().toLowerCase()
            return (
                (category === 'all' || p.categoria_id === category) &&
                (!q || p.nombre.toLowerCase().includes(q) || (p.descripcion ?? '').toLowerCase().includes(q))
            )
        },
        [search, category],
    )

    // Una sección por carta activa
    const sections = useMemo(
        () =>
            menus
                .map((menu) => ({
                    menu,
                    items: products.filter((p) => menuIds[menu.id]?.has(p.id) && matches(p)),
                }))
                .filter((s) => s.items.length > 0),
        [menus, products, menuIds, matches],
    )

    const chips = useMemo(
        () =>
            categories.filter((c) =>
                products.some((p) => p.categoria_id === c.id && menus.some((m) => menuIds[m.id]?.has(p.id))),
            ),
        [categories, products, menus, menuIds],
    )

    const lines = Object.entries(cart)
        .filter(([id]) => byId[id])
        .map(([id, l]) => ({ product: byId[id], ...l }))
    const total = lines.reduce((s, l) => s + Number(l.product.precio) * l.qty, 0)
    const count = lines.reduce((s, l) => s + l.qty, 0)

    const add = (p) => setCart((c) => ({ ...c, [p.id]: { qty: (c[p.id]?.qty ?? 0) + 1, nota: c[p.id]?.nota ?? '' } }))
    const dec = (p) =>
        setCart((c) => {
            const qty = (c[p.id]?.qty ?? 0) - 1
            if (qty > 0) return { ...c, [p.id]: { ...c[p.id], qty } }
            const next = { ...c }
            delete next[p.id]
            return next
        })

    const remove = (id) =>
        setCart((c) => {
            const next = { ...c }
            delete next[id]
            return next
        })
    const setNota = (id, nota) => setCart((c) => ({ ...c, [id]: { ...c[id], nota } }))

    async function submit() {
        if (!mesaId) return setError('Elige la mesa del pedido.')
        if (lines.length === 0) return setError('Agrega al menos un producto.')
        setSaving(true)
        setError('')
        try {
            const res = await createInternalOrder({
                storeId,
                mesaId,
                cliente: cliente.trim(),
                notas: notas.trim(),
                items: lines.map((l) => ({ producto_id: l.product.id, cantidad: l.qty, notas: l.nota.trim() || null })),
            })
            navigate(`/pedidos/${res.id}`)
        } catch (err) {
            const d = err.response?.data
            setError(d?.details === 'cliente' ? d.message : 'No se pudo registrar el pedido. Intenta de nuevo.')
            setSaving(false)
        }
    }

    const mesa = tables.find((t) => t.id === mesaId)

    // Resumen del pedido: se usa en la columna (escritorio) y en el panel (celular)
    const summary = (
        <div className="space-y-4 sm:space-y-5">
            <section className={card}>
                <h2 className="mb-4 text-lg font-bold">Datos del pedido</h2>
                <p className="mb-1 text-sm text-gray-500">Tipo de pedido</p>
                <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 text-center text-xs font-semibold">
                    <span className="flex items-center justify-center rounded-lg bg-brand py-2.5 text-white">En el local</span>
                    <span className="rounded-lg py-1.5 text-gray-400">Recojo<br /><span className="font-normal">Próximamente</span></span>
                    <span className="rounded-lg py-1.5 text-gray-400">Delivery<br /><span className="font-normal">Próximamente</span></span>
                </div>

                <label className="mb-1 block text-sm text-gray-500">Mesa</label>
                <div className="relative">
                    {mesa && (
                        <span className={`pointer-events-none absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${DOT[mesa.estado] ?? 'bg-gray-400'}`} />
                    )}
                    <select value={mesaId} onChange={(e) => setMesaId(e.target.value)} className={`${inputCls} ${mesa ? 'pl-8' : ''}`}>
                        <option value="">Elige una mesa…</option>
                        {tables.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.nombre} · {ESTADO_TXT[t.estado] ?? t.estado}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="mb-4 mt-2 flex gap-3 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-500" /> Disponible</span>
                    <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-red-500" /> Ocupada</span>
                </div>

                <label className="mb-1 block text-sm text-gray-500">Nombre del cliente (opcional)</label>
                <input
                    className={inputCls}
                    value={cliente}
                    onChange={(e) => setCliente(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    maxLength={60}
                />
            </section>

            <section className={card}>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold">Pedido actual</h2>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">
                        {lines.length} {lines.length === 1 ? 'ítem' : 'ítems'}
                    </span>
                </div>

                {lines.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-8 text-sm text-gray-400">
                        <ShoppingBag size={32} />
                        Aún no agregaste productos
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {lines.map(({ product: p, qty, nota }) => (
                            <li key={p.id}>
                                <div className="flex gap-3">
                                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                        {p.imagen_url && <img src={p.imagen_url} alt="" className="h-full w-full object-cover" />}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex justify-between gap-2">
                                            <p className="truncate text-sm font-semibold">{p.nombre}</p>
                                            <p className="shrink-0 text-sm font-semibold">{formatSoles(Number(p.precio) * qty)}</p>
                                        </div>
                                        <div className="mt-1 flex items-center justify-between">
                                            <Counter qty={qty} onDec={() => dec(p)} onInc={() => add(p)} />
                                            <button onClick={() => remove(p.id)} aria-label="Quitar" className="p-2 text-gray-400 hover:text-red-600">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <input
                                    value={nota}
                                    onChange={(e) => setNota(p.id, e.target.value)}
                                    placeholder="Nota para cocina (ej. sin ají)"
                                    maxLength={120}
                                    className="mt-2 w-full rounded-lg bg-gray-50 px-3 py-2 text-base outline-none focus:bg-white focus:ring-2 focus:ring-brand/30 sm:text-xs"
                                />
                            </li>
                        ))}
                    </ul>
                )}

                <label className="mb-1 mt-5 block text-sm font-medium">
                    Nota general del pedido <span className="font-normal text-gray-500">(opcional)</span>
                </label>
                <textarea
                    className={inputCls}
                    rows={2}
                    maxLength={200}
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Indicaciones adicionales para todo el pedido…"
                />

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-lg font-semibold">Total a pagar</span>
                    <span className="text-2xl font-bold text-brand-dark">{formatSoles(total)}</span>
                </div>
                <button
                    onClick={submit}
                    disabled={saving}
                    className="mt-4 w-full rounded-xl bg-brand py-4 text-base font-semibold text-white hover:opacity-90 disabled:opacity-60 sm:py-3.5 sm:text-sm"
                >
                    {saving ? 'Registrando…' : 'Registrar pedido'}
                </button>
                <p className="mt-2 text-center text-xs text-gray-500">Después podrás cobrar y subir la captura del pago</p>
            </section>
        </div>
    )

    return (
        <div className="mx-auto w-full min-w-0 max-w-7xl space-y-4 overflow-x-clip p-3 pb-28 sm:space-y-5 sm:p-4 md:p-8 lg:pb-8">
            <div className="flex items-end gap-3">
                <div className="mr-auto">
                    <p className="mb-1 text-sm text-gray-500">
                        <Link to="/pedidos" className="hover:underline">Pedidos</Link> › Nuevo pedido
                    </p>
                    <h1 className="text-2xl font-bold md:text-3xl">Nuevo pedido</h1>
                </div>
                <button
                    onClick={() => navigate('/pedidos')}
                    className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-gray-100 sm:px-5"
                >
                    Cancelar
                </button>
            </div>

            {error && !sheetOpen && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {loading ? (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando menú…</p>
            ) : (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
                    {/* ---------- Menú ---------- */}
                    <div className="min-w-0 space-y-4 sm:space-y-5">
                        <div className="sticky top-0 z-20 -mx-3 space-y-3 bg-gray-50 px-3 py-2 sm:static sm:mx-0 sm:rounded-2xl sm:bg-white sm:p-5 sm:shadow-sm">
                            <div className="relative">
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar plato o bebida…"
                                    className="w-full rounded-xl bg-white py-3 pl-10 pr-3 text-base shadow-sm outline-none focus:ring-2 focus:ring-brand/30 sm:bg-gray-50 sm:text-sm sm:shadow-none"
                                />
                            </div>
                            <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
                                {[{ id: 'all', nombre: 'Todos' }, ...chips].map((c) => (
                                    <button
                                        key={c.id}
                                        onClick={() => setCategory(c.id)}
                                        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold sm:px-5 ${category === c.id ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        {c.nombre}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {menus.length === 0 ? (
                            <div className={`${card} py-16 text-center text-gray-500`}>
                                No tienes cartas activas. Activa una carta para poder registrar pedidos.
                            </div>
                        ) : sections.length === 0 ? (
                            <div className={`${card} py-16 text-center text-gray-500`}>Ningún producto coincide con la búsqueda.</div>
                        ) : (
                            sections.map(({ menu, items }) => (
                                <section key={menu.id}>
                                    {menus.length > 1 && (
                                        <div className="mb-3 flex items-center gap-2 sm:gap-3">
                                            <BookOpen size={20} className="shrink-0 text-brand-dark" />
                                            <h2 className="text-lg font-bold">{menu.nombre}</h2>
                                            <span className="shrink-0 text-sm text-gray-500">
                                                {items.length} {items.length === 1 ? 'producto' : 'productos'}
                                            </span>
                                            <div className="h-px flex-1 bg-gray-200" />
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                                        {items.map((p) => (
                                            <ProductCard
                                                key={p.id}
                                                product={p}
                                                qty={cart[p.id]?.qty ?? 0}
                                                onAdd={() => add(p)}
                                                onDec={() => dec(p)}
                                            />
                                        ))}
                                    </div>
                                </section>
                            ))
                        )}
                    </div>

                    {/* ---------- Resumen (escritorio) ---------- */}
                    <aside className="hidden lg:sticky lg:top-4 lg:block lg:self-start">{summary}</aside>
                </div>
            )}

            {/* ---------- Barra inferior (celular) ---------- */}
            {!loading && count > 0 && !sheetOpen && (
                <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 bg-white p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] lg:hidden">
                    <div className="min-w-0 pl-1">
                        <p className="truncate text-sm font-semibold">
                            {count} {count === 1 ? 'producto' : 'productos'}
                            {mesa ? ` · ${mesa.nombre}` : ''}
                        </p>
                        <p className="text-lg font-bold text-brand-dark">{formatSoles(total)}</p>
                    </div>
                    <button onClick={() => setSheetOpen(true)} className="shrink-0 rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white">
                        Ver pedido
                    </button>
                </div>
            )}

            {/* ---------- Panel deslizable (celular) ---------- */}
            {sheetOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setSheetOpen(false)} />
                    <div className="absolute inset-x-0 bottom-0 flex max-h-[92vh] flex-col rounded-t-3xl bg-gray-50">
                        <div className="flex items-center justify-between px-4 pb-2 pt-4">
                            <h2 className="text-lg font-bold">Tu pedido</h2>
                            <button onClick={() => setSheetOpen(false)} aria-label="Cerrar" className="rounded-full bg-white p-2 shadow-sm">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="overflow-y-auto px-3 pb-6">
                            {error && <p className="mb-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                            {summary}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function Counter({ qty, onDec, onInc }) {
    return (
        <div className="inline-flex shrink-0 items-center rounded-full bg-brand/10 p-0.5">
            <button onClick={onDec} aria-label="Quitar uno" className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-dark">
                <Minus size={15} />
            </button>
            <span className="w-6 text-center text-sm font-semibold">{qty}</span>
            <button onClick={onInc} aria-label="Agregar uno" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
                <Plus size={15} />
            </button>
        </div>
    )
}

function ProductCard({ product: p, qty, onAdd, onDec }) {
    const sold = !p.disponible
    return (
        <div className={`flex gap-3 rounded-2xl bg-white p-3 shadow-sm sm:flex-col ${qty > 0 ? 'ring-2 ring-brand/40' : ''}`}>
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:aspect-square sm:h-auto sm:w-full">
                {p.imagen_url ? (
                    <img src={p.imagen_url} alt="" className={`h-full w-full object-cover ${sold ? 'grayscale opacity-60' : ''}`} />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-300"><Utensils size={28} /></div>
                )}
                {sold && (
                    <span className="absolute left-1 top-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white sm:left-2 sm:top-2 sm:px-2.5 sm:py-1 sm:text-xs">
                        Agotado
                    </span>
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
                <p className={`line-clamp-2 font-semibold leading-tight ${sold ? 'text-gray-400' : ''}`}>{p.nombre}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-gray-500 sm:text-sm">{p.descripcion}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className={`font-bold ${sold ? 'text-gray-400' : 'text-brand-dark'}`}>{formatSoles(p.precio)}</span>
                    {sold ? null : qty > 0 ? (
                        <Counter qty={qty} onDec={onDec} onInc={onAdd} />
                    ) : (
                        <button
                            onClick={onAdd}
                            aria-label={`Agregar ${p.nombre}`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:opacity-90"
                        >
                            <Plus size={22} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}