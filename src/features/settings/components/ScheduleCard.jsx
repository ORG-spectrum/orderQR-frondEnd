import { Clock } from 'lucide-react'
import Switch from '@/components/ui/Switch'
import { DAYS } from '../horario'

const timeCls =
    'w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand'

export default function ScheduleCard({ horario, onChange }) {
    const setDay = (k, patch) => onChange({ ...horario, [k]: { ...horario[k], ...patch } })

    return (
        <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
                <Clock size={20} className="text-brand-dark" /> Horario de atención por día
            </h2>

            <ul className="space-y-2">
                {DAYS.map((name, i) => {
                    const k = String(i + 1)
                    const d = horario[k]
                    return (
                        <li key={k} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-gray-50 px-3 py-3 sm:px-4">
                            <div className="flex min-w-0 flex-1 items-center gap-3 sm:w-36 sm:flex-none">
                                <Switch checked={d.abierto} onChange={(v) => setDay(k, { abierto: v })} label={`Abierto el ${name}`} />
                                <span className="font-medium">{name}</span>
                            </div>

                            {d.abierto ? (
                                <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm text-gray-600 sm:ml-auto sm:w-auto sm:grid-cols-[8rem_auto_8rem]">
                                    <input
                                        type="time"
                                        aria-label={`${name}: hora de apertura`}
                                        className={timeCls}
                                        value={d.desde}
                                        onChange={(e) => setDay(k, { desde: e.target.value })}
                                    />
                                    <span>hasta</span>
                                    <input
                                        type="time"
                                        aria-label={`${name}: hora de cierre`}
                                        className={timeCls}
                                        value={d.hasta}
                                        onChange={(e) => setDay(k, { hasta: e.target.value })}
                                    />
                                </div>
                            ) : (
                                <span className="text-sm text-gray-400 sm:ml-auto">Cerrado</span>
                            )}
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}