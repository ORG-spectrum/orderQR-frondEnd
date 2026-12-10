import { useMemo, useState } from 'react'
import { Plus, QrCode, Search } from 'lucide-react'
import { formatSoles } from '@/utils/formatters'

export default function CustomerPreview({ storeName, products, categories }) {
    const [search, setSearch] = useState('')
    const [cat, setCat] = useState('all')

    const present = useMemo(
        () => categories.filter((c) => products.some((p) => p.categoria_id === c.id)),
        [categories, products],
    )
    const activeCat = present.some((c) => c.id === cat) ? cat : 'all'

    const groups = useMemo(() => {
        const q = search.trim().toLowerCase()
        return present
            .filter((c) => activeCat === 'all' || c.id === activeCat)
            .map((c) => ({
                category: c,
                items: products.filter((p) => p.categoria_id === c.id && (!q || p.nombre.toLowerCase().includes(q))),
            }))
            .filter((g) => g.items.length > 0)
    }, [present, products, activeCat, search])

    return (
        <div className="mx-auto w-full max-w-sm">
            <p className="mb-3 text-center text-sm text-gray-500">Así verán tus clientes la carta en su celular.</p>
            <div className="overflow-hidden rounded-[2rem] border-[6px] border-gray-900 bg-gray-50 shadow-xl">
                <div className="h-[640px] overflow-y-auto">
                    <div className="sticky top-0 z-10 space-y-3 bg-white px-4 pb-3 pt-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white"><QrCode size={18} /></div>
                            <p className="truncate font-bold text-brand">{storeName}</p>
                        </div>
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar platos, bebidas…"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm outline-none"
                            />
                        </div>
                        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                            {[{ id: 'all', nombre: 'Todos' }, ...present].map((c) => (
                                <button
                                    key={c.id}
                                    onClick={() => setCat(c.id)}
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${activeCat === c.id ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'
                                        }`}
                                >
                                    {c.nombre}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-5 p-4">
                        {groups.length === 0 && <p className="py-10 text-center text-sm text-gray-400">No hay productos para mostrar.</p>}
                        {groups.map(({ category, items }) => (
                            <section key={category.id}>
                                <h3 className="mb-2 font-bold">{category.nombre}</h3>
                                <ul className="space-y-3">
                                    {items.map((p) => {
                                        const sold = !p.disponible
                                        return (
                                            <li key={p.id} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
                                                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                                    {p.imagen_url && (
                                                        <img src={p.imagen_url} alt="" className={`h-full w-full object-cover ${sold ? 'grayscale opacity-60' : ''}`} />
                                                    )}
                                                    {sold && (
                                                        <span className="absolute inset-x-0 bottom-0 bg-gray-900/70 py-0.5 text-center text-[10px] font-bold uppercase text-white">
                                                            Agotado
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex min-w-0 flex-1 flex-col">
                                                    <p className={`truncate font-semibold ${sold ? 'text-gray-400' : ''}`}>{p.nombre}</p>
                                                    <p className="line-clamp-2 text-xs text-gray-500">{p.descripcion}</p>
                                                    <div className="mt-auto flex items-center justify-between pt-1">
                                                        <span className={`font-bold ${sold ? 'text-gray-400' : 'text-brand'}`}>{formatSoles(p.precio)}</span>
                                                        {sold ? (
                                                            <span className="text-xs font-semibold text-gray-400">No disponible</span>
                                                        ) : (
                                                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white"><Plus size={16} /></span>
                                                        )}
                                                    </div>
                                                </div>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}