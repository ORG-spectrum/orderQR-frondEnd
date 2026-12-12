import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Clock, Minus, Plus, QrCode, Receipt, Search, ShoppingBag } from 'lucide-react'
import { formatSoles } from '@/utils/formatters'
import { DAY_NAMES } from '@/features/menus/constants'
import { createOrder, getMenuProducts, getTableByCode, listStoreMenus } from '../api/customerApi'
import { guardarPedidoActivo, leerPedidoActivo } from '../trackingStorage'
import CartSheet from '../components/CartSheet'

const hm = (t) => (t ? String(t).slice(0, 5) : '')
const schedule = (m) =>
    `${m.todo_el_dia ? 'Todo el día' : `${hm(m.hora_inicio)} – ${hm(m.hora_fin)}`} · ${(m.dias ?? []).map((d) => DAY_NAMES[d - 1]).join(', ')}`



export default function CustomerMenuPage() {
    const { codigo } = useParams()
    const [activo, setActivo] = useState(() => leerPedidoActivo(codigo))
    const [status, setStatus] = useState('loading') // loading | notfound | error | ready
    const [mesa, setMesa] = useState(null)
    const [menus, setMenus] = useState([])
    const [menuId, setMenuId] = useState(null)
    const [rows, setRows] = useState({ id: null, products: [] })
    const [picking, setPicking] = useState(null) // plato que espera que elijan su entrada
    const [search, setSearch] = useState('')
    const [cat, setCat] = useState('all')

    // Solo platos: productId -> { product, qty, picks }
    // picks = una entrada (o null) por cada unidad del plato; si el plato se quita, sus entradas se van con él
    const [cart, setCart] = useState({})
    const [cartOpen, setCartOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [orderError, setOrderError] = useState('')
    const [sent, setSent] = useState(null)


    useEffect(() => {
        let off = false
        async function run() {
            try {
                const m = await getTableByCode(codigo)
                if (off) return
                if (!m) return setStatus('notfound')
                const all = await listStoreMenus(m.tienda_id)
                if (off) return
                setMesa(m)
                setMenus(all)
                setMenuId(all.find((x) => x.abierta_ahora)?.id ?? null)
                setStatus('ready')
            } catch {
                if (!off) setStatus('error')
            }
        }
        run()
        return () => { off = true }
    }, [codigo])

    useEffect(() => {
        if (!menuId) return
        let off = false
        getMenuProducts(menuId)
            .then((products) => { if (!off) setRows({ id: menuId, products }) })
            .catch(() => { if (!off) setStatus('error') })
        return () => { off = true }
    }, [menuId])

    const openMenus = menus.filter((m) => m.abierta_ahora)
    const closedMenus = menus.filter((m) => !m.abierta_ahora)
    const loadingProducts = menuId && rows.id !== menuId

    // Platos de la carta: las entradas no se listan, se ofrecen al elegir un plato
    const products = useMemo(
        () =>
            (rows.id === menuId ? rows.products : []).filter(
                (p) => p.activo && !p.es_entrada && p.categoria?.activa !== false,
            ),
        [rows, menuId],
    )

    // Entradas ancladas a la carta que se está viendo
    const entradas = useMemo(
        () => (rows.id === menuId ? rows.products : []).filter((p) => p.es_entrada && p.activo && p.disponible),
        [rows, menuId],
    )

    const categories = useMemo(() => {
        const map = new Map()
        products.forEach((p) => p.categoria && map.set(p.categoria.id, p.categoria))
        return [...map.values()].sort((a, b) => a.orden - b.orden)
    }, [products])

    const activeCat = cat === 'all' || categories.some((c) => c.id === cat) ? cat : 'all'

    const groups = useMemo(() => {
        const q = search.trim().toLowerCase()
        return categories
            .filter((c) => activeCat === 'all' || c.id === activeCat)
            .map((c) => ({
                category: c,
                items: products.filter(
                    (p) => p.categoria?.id === c.id && (!q || p.nombre.toLowerCase().includes(q) || (p.descripcion ?? '').toLowerCase().includes(q)),
                ),
            }))
            .filter((g) => g.items.length > 0)
    }, [categories, products, activeCat, search])

    // Líneas del pedido: platos + sus entradas gratis (derivadas, no editables por separado)
    const lines = useMemo(() => {
        const dishes = Object.values(cart)
        const free = new Map()
        dishes.forEach((l) =>
            l.picks.forEach((e) => {
                if (!e) return
                const prev = free.get(e.id)
                free.set(e.id, { product: e, qty: (prev?.qty ?? 0) + 1, locked: true })
            }),
        )
        return [...dishes, ...free.values()]
    }, [cart])

    const count = Object.values(cart).reduce((s, l) => s + l.qty, 0)
    const total = lines.reduce((s, l) => s + l.qty * Number(l.product.precio), 0)

    // ¿Este plato ofrece entrada? Solo si su categoría lo permite y la carta tiene entradas
    const ofreceEntrada = (p) => Boolean(p.categoria?.ofrece_entrada) && entradas.length > 0

    function addUnit(product, entrada = null) {
        setCart((c) => {
            const line = c[product.id]
            const picks = product.categoria?.ofrece_entrada ? [...(line?.picks ?? []), entrada] : []
            return { ...c, [product.id]: { product, qty: (line?.qty ?? 0) + 1, picks } }
        })
    }

    function removeUnit(product) {
        setCart((c) => {
            const line = c[product.id]
            if (!line) return c
            const next = { ...c }
            if (line.qty <= 1) delete next[product.id] // al quitar el plato, se va con su entrada
            else next[product.id] = { ...line, qty: line.qty - 1, picks: line.picks.slice(0, line.qty - 1) }
            return next
        })
    }

    // "+" sobre un plato: si ofrece entrada, primero se elige; si no, se agrega directo
    function onAdd(product) {
        if (ofreceEntrada(product)) setPicking(product)
        else addUnit(product)
    }

    function chooseEntrada(entrada) {
        if (!picking) return
        addUnit(picking, entrada)
        setPicking(null)
    }

    // Para el carrito: las entradas no se editan; solo el plato (y su entrada va con él)
    function changeQty(product, qty) {
        if (product.es_entrada) return
        const current = cart[product.id]?.qty ?? 0
        if (qty <= 0) {
            setCart((c) => {
                const next = { ...c }
                delete next[product.id]
                return next
            })
        } else if (qty > current) onAdd(product)
        else removeUnit(product)
    }

    async function submitOrder(nota) {
        setSubmitting(true)
        setOrderError('')
        try {
            const order = await createOrder({ codigo, lines, nota })
            setCart({})
            setCartOpen(false)
            setSent(order)
            if (order.seguimiento) {
                guardarPedidoActivo(codigo, order.seguimiento)
                setActivo(order.seguimiento)
            }
        } catch (err) {
            const d = err?.response?.data
            setOrderError(d?.details === 'cliente' ? d.message : 'No se pudo enviar el pedido. Intenta de nuevo.')
        } finally {
            setSubmitting(false)
        }
    }

    if (status === 'loading') return <p className="animate-pulse p-16 text-center text-gray-400">Cargando carta…</p>
    if (status === 'notfound') {
        return <Message title="Mesa no encontrada" text="Este código QR no es válido o la mesa fue desactivada. Pide ayuda al personal." />
    }
    if (status === 'error') {
        return <Message title="No pudimos cargar la carta" text="Revisa tu conexión y vuelve a escanear el código." />
    }
    if (sent) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-8 text-center">
                <CheckCircle2 size={56} className="text-emerald-500" />
                <h1 className="text-2xl font-bold">¡Pedido enviado!</h1>
                <p className="text-lg font-semibold text-brand-dark">Pedido N.º {sent.pedido_numero}</p>
                <p className="text-gray-500">Ya lo recibió la cocina. Puedes seguir pidiendo cuando quieras.</p>
                {sent.seguimiento && (
                    <Link
                        to={`/m/${codigo}/pedido/${sent.seguimiento}`}
                        className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white"
                    >
                        Seguir mi pedido
                    </Link>
                )}
                <button onClick={() => setSent(null)} className="text-sm font-semibold text-gray-500">
                    Volver a la carta
                </button>
            </div>
        )
    }

    return (
        <div className="mx-auto min-h-screen max-w-2xl bg-gray-50 pb-28">
            <header className="sticky top-0 z-10 space-y-3 bg-white px-4 pb-3 pt-4 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white"><QrCode size={20} /></div>
                    <p className="min-w-0 flex-1 truncate text-lg font-bold text-brand-dark">{mesa.tienda?.nombre}</p>
                    <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-semibold text-brand-dark">{mesa.nombre}</span>
                </div>

                {activo && (
                    <Link
                        to={`/m/${codigo}/pedido/${activo}`}
                        className="flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white"
                    >
                        <Receipt size={16} /> Ver estado de mi pedido
                    </Link>
                )}

                {openMenus.length > 0 && (
                    <>
                        {openMenus.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto">
                                {openMenus.map((m) => (
                                    <button
                                        key={m.id}
                                        onClick={() => { setMenuId(m.id); setCat('all') }}
                                        className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold ${menuId === m.id ? 'bg-brand-dark text-white' : 'border border-gray-200 text-gray-700'}`}
                                    >
                                        {m.nombre}
                                    </button>
                                ))}
                            </div>
                        )}
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar platos, bebidas…"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none"
                            />
                        </div>
                        <div className="-mx-4 flex gap-2 overflow-x-auto px-4">
                            {[{ id: 'all', nombre: 'Todos' }, ...categories].map((c) => (
                                <button
                                    key={c.id}
                                    onClick={() => setCat(c.id)}
                                    className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${activeCat === c.id ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'}`}
                                >
                                    {c.nombre}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </header>

            <main className="space-y-6 p-4">

                {openMenus.length === 0 ? (
                    <div className="space-y-4 rounded-2xl bg-white p-6 text-center shadow-sm">
                        <Clock className="mx-auto text-gray-300" size={40} />
                        <h2 className="text-lg font-bold">Por ahora no hay carta disponible</h2>
                        {closedMenus.length > 0 && (
                            <ul className="space-y-2 text-left text-sm">
                                {closedMenus.map((m) => (
                                    <li key={m.id} className="rounded-xl bg-gray-50 p-3">
                                        <p className="font-semibold">{m.nombre}</p>
                                        <p className="text-gray-500">{schedule(m)}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : loadingProducts ? (
                    <p className="animate-pulse py-10 text-center text-gray-400">Cargando productos…</p>
                ) : groups.length === 0 ? (
                    <p className="py-10 text-center text-gray-400">No hay productos para mostrar.</p>
                ) : (
                    groups.map(({ category, items }) => (
                        <section key={category.id}>
                            <h2 className="mb-3 text-lg font-bold">{category.nombre}</h2>
                            <ul className="space-y-3">
                                {items.map((p) => (
                                    <ProductCard
                                        key={p.id}
                                        product={p}
                                        qty={cart[p.id]?.qty ?? 0}
                                        onAdd={() => onAdd(p)}
                                        onRemove={() => removeUnit(p)}
                                    />
                                ))}
                            </ul>
                        </section>
                    ))
                )}
            </main>

            {count > 0 && (
                <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-2xl p-4">
                    <button
                        onClick={() => setCartOpen(true)}
                        className="flex w-full items-center justify-between rounded-2xl bg-brand px-5 py-4 font-semibold text-white shadow-lg"
                    >
                        <span className="flex items-center gap-2"><ShoppingBag size={20} /> Ver pedido ({count})</span>
                        <span>{formatSoles(total)}</span>
                    </button>
                </div>
            )}

            {cartOpen && (
                <CartSheet
                    lines={lines}
                    total={total}
                    onQty={changeQty}
                    onClose={() => setCartOpen(false)}
                    onSubmit={submitOrder}
                    submitting={submitting}
                    error={orderError}
                />
            )}

            {picking && (
                <EntradaSheet
                    plato={picking}
                    entradas={entradas}
                    onPick={chooseEntrada}
                    onClose={() => setPicking(null)}
                />
            )}
        </div>
    )
}

function EntradaSheet({ plato, entradas, onPick, onClose }) {
    return (
        <div className="fixed inset-0 z-[60] flex items-end bg-black/40" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                className="mx-auto w-full max-w-2xl rounded-t-3xl bg-white p-5"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-lg font-bold">Elige tu entrada</h2>
                <p className="text-sm text-gray-500">Va incluida con «{plato.nombre}», sin costo adicional.</p>

                <ul className="mt-4 max-h-[50vh] space-y-2 overflow-y-auto">
                    {entradas.map((e) => (
                        <li key={e.id}>
                            <button
                                onClick={() => onPick(e)}
                                className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 p-3 text-left hover:border-brand"
                            >
                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                    {e.imagen_url && <img src={e.imagen_url} alt="" className="h-full w-full object-cover" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">{e.nombre}</p>
                                    <p className="line-clamp-2 text-xs text-gray-500">{e.descripcion}</p>
                                </div>
                                <span className="text-sm font-bold text-emerald-600">Gratis</span>
                            </button>
                        </li>
                    ))}
                </ul>

                <button
                    onClick={() => onPick(null)}
                    className="mt-3 w-full rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-700"
                >
                    Continuar sin entrada
                </button>
            </div>
        </div>
    )
}

function ProductCard({ product: p, qty, onAdd, onRemove }) {
    const sold = !p.disponible
    return (
        <li className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                {p.imagen_url && <img src={p.imagen_url} alt="" className={`h-full w-full object-cover ${sold ? 'grayscale opacity-60' : ''}`} />}
                {sold && (
                    <span className="absolute inset-x-0 bottom-0 bg-gray-900/70 py-0.5 text-center text-[10px] font-bold uppercase text-white">Agotado</span>
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
                <p className={`font-semibold ${sold ? 'text-gray-400' : ''}`}>{p.nombre}</p>
                <p className="line-clamp-2 text-xs text-gray-500">{p.descripcion}</p>
                <div className="mt-auto flex items-center justify-between pt-2">
                    <span className={`font-bold ${sold ? 'text-gray-400' : 'text-brand-dark'}`}>{formatSoles(p.precio)}</span>
                    {sold ? (
                        <span className="text-xs font-semibold text-gray-400">No disponible</span>
                    ) : qty > 0 ? (
                        <div className="flex items-center gap-2">
                            <button onClick={onRemove} aria-label="Quitar uno" className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"><Minus size={14} /></button>
                            <span className="w-5 text-center text-sm font-semibold">{qty}</span>
                            <button onClick={onAdd} aria-label="Agregar uno" className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white"><Plus size={14} /></button>
                        </div>
                    ) : (
                        <button onClick={onAdd} aria-label={`Agregar ${p.nombre}`} className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white"><Plus size={18} /></button>
                    )}
                </div>
            </div>
        </li>
    )
}

function Message({ title, text }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-gray-50 p-8 text-center">
            <h1 className="text-xl font-bold">{title}</h1>
            <p className="max-w-sm text-gray-500">{text}</p>
        </div>
    )
}