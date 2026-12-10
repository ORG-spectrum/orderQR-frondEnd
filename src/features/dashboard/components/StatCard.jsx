import { TrendingDown, TrendingUp } from 'lucide-react'
import { variacion } from '@/utils/formatters'

export function VariationBadge({ actual, anterior }) {
    const v = variacion(actual, anterior)
    if (v === null) return <span className="text-xs text-stone-500">Sin datos del día anterior</span>

    const sube = v >= 0
    const Icono = sube ? TrendingUp : TrendingDown
    return (
        <span className="inline-flex items-center gap-2 text-xs text-stone-500">
            <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${sube ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
            >
                <Icono size={12} />
                {sube ? '+' : ''}
                {Math.round(v)}%
            </span>
            vs día anterior
        </span>
    )
}

export default function StatCard({ titulo, valor, Icono, tono = 'bg-brand-50 text-brand-700', children }) {
    return (
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-medium text-stone-600">{titulo}</h3>
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tono}`}>
                    <Icono size={20} />
                </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-stone-900">{valor}</p>
            <div className="mt-2">{children}</div>
        </article>
    )
}