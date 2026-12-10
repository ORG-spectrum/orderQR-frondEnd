import { UtensilsCrossed } from 'lucide-react'
import { formatSoles } from '@/utils/formatters'

export default function TopProductsCard({ productos }) {
    return (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
            <header className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-900">Productos más vendidos</h2>
                <span className="text-xs text-stone-500">Top 4</span>
            </header>

            {productos.length === 0 ? (
                <p className="py-10 text-center text-sm text-stone-500">Aún no hay ventas confirmadas en esta fecha.</p>
            ) : (
                <ul className="space-y-4">
                    {productos.map((p) => (
                        <li key={p.nombre} className="flex items-center gap-3">
                            {p.imagen_url ? (
                                <img src={p.imagen_url} alt="" className="size-14 rounded-xl object-cover" />
                            ) : (
                                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500">
                                    <UtensilsCrossed size={22} />
                                </span>
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold text-stone-900">{p.nombre}</p>
                                <p className="text-sm text-stone-500">{p.cantidad} vendidos</p>
                            </div>
                            <p className="font-semibold text-stone-900">{formatSoles(p.monto)}</p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}