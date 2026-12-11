import { Clock, MapPin, Phone, QrCode } from 'lucide-react'
import { useNow } from '@/hooks/useNow'
import { estaAbierto } from '@/utils/businessHours'
import { DAYS, normalizeHorario } from '../horario'

export default function StoreView({ tienda }) {
    const ahora = useNow(60000)
    const horario = normalizeHorario(tienda.horario)
    const abierto = estaAbierto(horario, new Date(ahora))
    const hoy = String(new Date(ahora).getDay() || 7)

    const estado =
        abierto === null
            ? { texto: 'Horario no disponible', clase: 'bg-stone-100 text-stone-600' }
            : abierto
                ? { texto: 'Abierto ahora', clase: 'bg-emerald-100 text-emerald-800' }
                : { texto: 'Cerrado ahora', clase: 'bg-stone-200 text-stone-700' }

    return (
        <div className="bg-white">
            {/* Portada */}
            <div className="relative h-40 bg-stone-100">
                {tienda.portada_url && (
                    <img src={tienda.portada_url} alt="" className="h-full w-full object-cover" />
                )}
            </div>

            {/* Logo + nombre */}
            <div className="-mt-8 px-4">
                {tienda.logo_url ? (
                    <img src={tienda.logo_url} alt="" className="size-16 rounded-2xl border-4 border-white bg-white object-cover" />
                ) : (
                    <span className="grid size-16 place-items-center rounded-2xl border-4 border-white bg-brand-500 text-white">
                        <QrCode size={28} />
                    </span>
                )}
                <h1 className="mt-2 text-xl font-extrabold text-stone-900">{tienda.nombre}</h1>
                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${estado.clase}`}>
                    {estado.texto}
                </span>
            </div>

            {/* Contacto */}
            <ul className="mt-4 space-y-2 px-4 text-sm text-stone-600">
                {tienda.direccion && (
                    <li className="flex items-center gap-2"><MapPin size={16} /> {tienda.direccion}</li>
                )}
                {tienda.telefono && (
                    <li className="flex items-center gap-2"><Phone size={16} /> {tienda.telefono}</li>
                )}
            </ul>

            {/* Horario */}
            <section className="mt-5 px-4 pb-6">
                <h2 className="mb-2 flex items-center gap-2 text-sm font-bold text-stone-900">
                    <Clock size={16} /> Horario de atención
                </h2>
                <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 text-sm">
                    {DAYS.map((nombre, i) => {
                        const k = String(i + 1)
                        const d = horario[k]
                        return (
                            <li
                                key={k}
                                className={`flex justify-between px-3 py-2 ${k === hoy ? 'bg-brand-50 font-semibold' : ''}`}
                            >
                                <span>{nombre}</span>
                                <span className="text-stone-600">
                                    {d?.abierto ? `${d.desde} - ${d.hasta}` : 'Cerrado'}
                                </span>
                            </li>
                        )
                    })}
                </ul>
            </section>

            {/* Aquí irá el menú / carta de productos */}
        </div>
    )
}