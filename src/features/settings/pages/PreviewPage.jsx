import { useEffect, useState } from 'react'
import { Eye, Monitor, Smartphone } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getStore } from '../api/settingsApi'
import StoreView from '../components/StoreView'

export default function PreviewPage() {
    const { usuario } = useAuth()
    const [tienda, setTienda] = useState(null)
    const [error, setError] = useState('')
    const [modo, setModo] = useState('movil') // 'movil' | 'escritorio'

    useEffect(() => {
        let activo = true
        getStore(usuario.tiendaId)
            .then((s) => {
                if (!activo) return
                if (s) setTienda(s)
                else setError('No se encontró el local.')
            })
            .catch(() => activo && setError('No se pudo cargar la vista previa.'))
        return () => { activo = false }
    }, [usuario.tiendaId])

    const btn = (id, Icon, label) => (
        <button
            type="button"
            onClick={() => setModo(id)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${modo === id ? 'bg-brand-700 text-white' : 'bg-white text-stone-600 hover:bg-stone-100'
                }`}
        >
            <Icon size={16} /> {label}
        </button>
    )

    return (
        <div className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-center gap-3">
                <div className="mr-auto">
                    <h1 className="flex items-center gap-2 text-2xl font-bold md:text-3xl">
                        <Eye size={26} /> Vista previa
                    </h1>
                    <p className="text-sm text-gray-500">
                        Así verán tus clientes tu local. Si cambias algo en Configuración, guarda y vuelve aquí.
                    </p>
                </div>
                <div className="flex gap-2">
                    {btn('movil', Smartphone, 'Móvil')}
                    {btn('escritorio', Monitor, 'Escritorio')}
                </div>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {!tienda && !error && (
                <p className="animate-pulse py-16 text-center text-gray-400">Cargando vista previa…</p>
            )}

            {tienda && (
                <div
                    className={`mx-auto overflow-hidden border border-stone-300 shadow-lg ${modo === 'movil' ? 'w-full max-w-[390px] rounded-[2rem]' : 'w-full rounded-2xl'
                        }`}
                >
                    <StoreView tienda={tienda} />
                </div>
            )}
        </div>
    )
}