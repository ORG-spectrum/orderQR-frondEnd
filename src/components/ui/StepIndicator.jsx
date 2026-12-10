import { Check } from 'lucide-react'

export default function StepIndicator({ pasos, actual }) {
    return (
        <ol className="flex items-center gap-3">
            {pasos.map((nombre, i) => {
                const n = i + 1
                const hecho = n < actual
                const activo = n === actual
                return (
                    <li key={nombre} className="flex flex-1 items-center gap-3 last:flex-none">
                        <span
                            className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${hecho
                                    ? 'bg-emerald-600 text-white'
                                    : activo
                                        ? 'bg-brand-500 text-white ring-4 ring-brand-500/20'
                                        : 'bg-stone-100 text-stone-500'
                                }`}
                        >
                            {hecho ? <Check size={18} /> : n}
                        </span>
                        <span
                            className={`hidden text-sm sm:inline ${activo ? 'font-semibold text-brand-700' : 'text-stone-600'
                                }`}
                        >
                            {nombre}
                        </span>
                        {n < pasos.length && (
                            <span className={`h-px flex-1 ${hecho ? 'bg-emerald-600' : 'bg-stone-300'}`} />
                        )}
                    </li>
                )
            })}
        </ol>
    )
}