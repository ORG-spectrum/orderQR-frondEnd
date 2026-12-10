import { formatSoles } from '@/utils/formatters'

export default function SalesByHourChart({ datos }) {
    const porHora = new Map(datos.map((d) => [d.hora, Number(d.total)]))
    const horas = datos.map((d) => d.hora)
    const desde = Math.min(9, ...horas)
    const hasta = Math.max(22, ...horas)

    const serie = Array.from({ length: hasta - desde + 1 }, (_, i) => {
        const hora = desde + i
        return { hora, total: porHora.get(hora) ?? 0 }
    })
    const max = Math.max(...serie.map((s) => s.total), 1)
    const mejores = new Set(
        [...serie].filter((s) => s.total > 0).sort((a, b) => b.total - a.total).slice(0, 3).map((s) => s.hora)
    )

    return (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
            <header className="mb-4">
                <h2 className="text-lg font-bold text-stone-900">Ventas por hora</h2>
                <p className="text-sm text-stone-500">Ingresos con pago confirmado, en soles</p>
            </header>

            {datos.length === 0 ? (
                <p className="grid h-56 place-items-center text-sm text-stone-500">
                    Aún no hay ventas confirmadas en esta fecha.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <div className="flex h-56 min-w-[560px] gap-2">
                        {serie.map(({ hora, total }) => (
                            <div key={hora} className="flex h-full flex-1 flex-col" title={`${hora}:00 · ${formatSoles(total)}`}>
                                <div className="flex flex-1 items-end">
                                    <div
                                        className={`w-full rounded-t-lg ${mejores.has(hora) ? 'bg-brand-500' : 'bg-brand-100'}`}
                                        style={{ height: `${(total / max) * 100}%`, minHeight: total > 0 ? 4 : 0 }}
                                    />
                                </div>
                                <span className="mt-2 text-center text-[11px] text-stone-500">{hora}:00</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}