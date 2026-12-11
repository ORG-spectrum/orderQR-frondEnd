import { useCallback, useEffect, useState } from 'react'
import { Banknote, Info, Save, Store, Truck } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getStore, updateStore, uploadStoreImage } from '../api/settingsApi'
import { normalizeHorario } from '../horario'
import { notifyBrandingChanged } from '@/hooks/useStoreBranding'
import IdentityCard from '../components/IdentityCard'
import ScheduleCard from '../components/ScheduleCard'
import PaymentsCard from '../components/PaymentsCard'
import DeleteStoreCard from '../components/DeleteStoreCard'


const TABS = [
    { id: 'datos', label: 'Datos del local', Icon: Store },
    { id: 'pagos', label: 'Pagos', Icon: Banknote },
    { id: 'pedidos', label: 'Pedidos', Icon: Truck },
]
const TIPOS = [
    { value: 'restaurante', label: 'Restaurante' },
    { value: 'cafeteria', label: 'Cafetería' },
]
const TIPOS_IMG = ['image/png', 'image/jpeg', 'image/webp']
const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white'

export default function SettingsPage() {
    const { usuario, actualizarTienda } = useAuth()
    const storeId = usuario.tiendaId

    const [tab, setTab] = useState('datos')
    const [form, setForm] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [uploading, setUploading] = useState(null)

    const load = useCallback(async () => {
        try {
            const s = await getStore(storeId)
            if (!s) return setError('No se encontró el local.')
            setForm({
                nombre: s.nombre ?? '',
                tipo: s.tipo,
                telefono: s.telefono ?? '',
                direccion: s.direccion ?? '',
                logo_url: s.logo_url,
                portada_url: s.portada_url,
                horario: normalizeHorario(s.horario),
            })
            setError('')
        } catch {
            setError('No se pudo cargar la configuración.')
        } finally {
            setLoading(false)
        }
    }, [storeId])

    useEffect(() => {
        const t = setTimeout(load, 0)
        return () => clearTimeout(t)
    }, [load])

    const set = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setSaved(false) }

    async function pickImage(kind, file) {
        if (!file) return
        if (!TIPOS_IMG.includes(file.type)) return setError('La imagen debe ser PNG, JPG o WEBP.')
        if (file.size > 5 * 1024 * 1024) return setError('La imagen no puede pesar más de 5 MB.')
        setError('')
        setUploading(kind)
        try {
            const url = await uploadStoreImage(storeId, file, kind)
            setForm((f) => ({ ...f, [kind === 'logo' ? 'logo_url' : 'portada_url']: url }))
            setSaved(false)
        } catch {
            setError('No se pudo subir la imagen.')
        } finally {
            setUploading(null)
        }
    }

    async function save() {
        if (!form.nombre.trim()) return setError('Escribe el nombre del local.')
        const bad = Object.values(form.horario).find((d) => d.abierto && (!d.desde || !d.hasta || d.desde === d.hasta))
        if (bad) return setError('Revisa el horario: cada día abierto necesita una hora de inicio y otra de cierre distintas.')

        setSaving(true)
        setError('')
        try {
            await updateStore(storeId, {
                nombre: form.nombre.trim(),
                tipo: form.tipo,
                telefono: form.telefono.trim() || null,
                direccion: form.direccion.trim() || null,
                logo_url: form.logo_url,
                portada_url: form.portada_url,
                horario: form.horario,
            })
            actualizarTienda({
                nombre: form.nombre.trim(),
                horario: form.horario,
            })
            notifyBrandingChanged()
            setSaved(true)
        } catch {
            setError('No se pudieron guardar los cambios.')
        } finally {
            setSaving(false)
        }
    }

    const SaveButton = (
        <button
            onClick={save}
            disabled={saving || loading || !form}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
            <Save size={16} /> {saving ? 'Guardando…' : saved ? 'Guardado ✓' : 'Guardar cambios'}
        </button>
    )

    return (
        <div className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
            <div className="flex flex-wrap items-start gap-3">
                <div className="mr-auto">
                    <h1 className="text-2xl font-bold md:text-3xl">Configuración del local</h1>
                    <p className="text-sm text-gray-500">Personaliza la información de tu establecimiento, métodos de pago y modalidades de entrega</p>
                </div>
                {tab === 'datos' && SaveButton}
            </div>

            <div className="flex gap-1 overflow-x-auto border-b border-gray-200">
                {TABS.map(({ id, label, Icon }) => (
                    <button
                        key={id}
                        onClick={() => setTab(id)}
                        className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold ${tab === id ? 'border-brand-dark text-brand-dark' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Icon size={16} /> {label}
                    </button>
                ))}
            </div>

            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            {tab === 'pagos' && (
                <PaymentsCard storeId={usuario.tiendaId} />
            )}
            {tab === 'pedidos' && (
                <ComingSoon
                    title="Modalidades de pedido"
                    text="Aquí elegirás si aceptas consumo en local, recojo o delivery, y el costo de envío."
                />
            )}

            {tab === 'datos' &&
                (loading || !form ? (
                    <p className="animate-pulse py-16 text-center text-gray-400">Cargando configuración…</p>
                ) : (
                    <>
                        <IdentityCard
                            name={form.nombre}
                            logoUrl={form.logo_url}
                            portadaUrl={form.portada_url}
                            uploading={uploading}
                            onPick={pickImage}
                        />

                        <section className="rounded-2xl bg-white p-5 shadow-sm">
                            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Info size={20} className="text-brand-dark" /> Información general</h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Nombre del local</label>
                                    <input className={inputCls} value={form.nombre} maxLength={80} onChange={set('nombre')} />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Tipo de negocio</label>
                                    <select className={inputCls} value={form.tipo} onChange={set('tipo')}>
                                        {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Teléfono de contacto</label>
                                    <input className={inputCls} type="tel" inputMode="tel" placeholder="+51 987 654 321" value={form.telefono} onChange={set('telefono')} />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Dirección fiscal</label>
                                    <input className={inputCls} value={form.direccion} onChange={set('direccion')} />
                                </div>
                            </div>
                        </section>

                        <ScheduleCard horario={form.horario} onChange={(h) => { setForm((f) => ({ ...f, horario: h })); setSaved(false) }} />

                        <div className="flex justify-end">{SaveButton}</div>

                        <DeleteStoreCard storeId={storeId} nombre={form.nombre} />
                    </>
                ))}
        </div>
    )
}

function ComingSoon({ title, text }) {
    return (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="mb-2 text-lg font-bold">{title}</h2>
            <p className="mx-auto max-w-md text-gray-500">{text}</p>
            <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Próximamente</span>
        </div>
    )
}