import { useEffect, useRef, useState } from 'react'
import { Banknote, CheckCircle2, CreditCard, Smartphone, Trash2, UploadCloud } from 'lucide-react'
import { getPaymentConfig, savePaymentConfig, uploadPaymentQr } from '../api/paymentsApi'

const TIPOS = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024
const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-base outline-none focus:border-brand focus:bg-white sm:text-sm'

const METHODS = [
    { id: 'yape', label: 'Yape', badge: 'bg-purple-100 text-purple-700' },
    { id: 'plin', label: 'Plin', badge: 'bg-cyan-100 text-cyan-700' },
]

export default function PaymentsCard({ storeId }) {
    const [config, setConfig] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        getPaymentConfig(storeId)
            .then((c) => { if (!cancelled) setConfig(c) })
            .catch(() => { if (!cancelled) setError('No se pudo cargar la configuración de pagos.') })
        return () => { cancelled = true }
    }, [storeId])

    if (error) return <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
    if (!config) return <p className="animate-pulse py-10 text-center text-gray-400">Cargando…</p>

    return (
        <div className="space-y-5">
            {METHODS.map((m) => (
                <MethodForm
                    key={m.id}
                    storeId={storeId}
                    method={m.id}
                    label={m.label}
                    badge={m.badge}
                    initial={{
                        numero: config[`${m.id}_numero`] ?? '',
                        titular: config[`${m.id}_titular`] ?? '',
                        qr: config[`${m.id}_qr_url`] ?? null,
                    }}
                />
            ))}

            <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                <h2 className="mb-3 text-lg font-bold">Otros medios de pago</h2>
                <ul className="divide-y divide-gray-100 text-sm">
                    <li className="flex items-center gap-3 py-3">
                        <Banknote size={20} className="text-emerald-600" />
                        <span className="mr-auto font-medium">Efectivo</span>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">Siempre disponible</span>
                    </li>
                    <li className="flex items-center gap-3 py-3 text-gray-400">
                        <CreditCard size={20} />
                        <span className="mr-auto font-medium">Tarjeta</span>
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">Próximamente</span>
                    </li>
                </ul>
            </div>
        </div>
    )
}

function MethodForm({ storeId, method, label, badge, initial }) {
    const [numero, setNumero] = useState(initial.numero)
    const [titular, setTitular] = useState(initial.titular)
    const [qrUrl, setQrUrl] = useState(initial.qr)
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [msg, setMsg] = useState('')
    const fileRef = useRef(null)

    function pickFile(f) {
        if (!f) return
        if (!TIPOS.includes(f.type)) return setError('El QR debe ser PNG, JPG o WEBP.')
        if (f.size > MAX_BYTES) return setError('El QR no puede pesar más de 5 MB.')
        setError('')
        setMsg('')
        setFile(f)
        setPreview(URL.createObjectURL(f))
    }

    function removeQr() {
        setFile(null)
        setPreview(null)
        setQrUrl(null)
        setMsg('')
    }

    async function save(e) {
        e.preventDefault()
        const num = numero.replace(/\s/g, '')
        if (num && !/^9\d{8}$/.test(num)) return setError(`El número de ${label} debe tener 9 dígitos y empezar con 9.`)
        setSaving(true)
        setError('')
        setMsg('')
        try {
            const url = file ? await uploadPaymentQr(storeId, file, method) : qrUrl
            await savePaymentConfig(storeId, {
                [`${method}_numero`]: num || null,
                [`${method}_titular`]: titular.trim() || null,
                [`${method}_qr_url`]: url,
            })
            setQrUrl(url)
            setFile(null)
            setPreview(null)
            setMsg(`Datos de ${label} guardados.`)
        } catch {
            setError('No se pudo guardar. Intenta de nuevo.')
        } finally {
            setSaving(false)
        }
    }

    const shownQr = preview ?? qrUrl
    const configured = Boolean(numero && (qrUrl || file))

    return (
        <form onSubmit={save} className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className={`grid size-11 place-items-center rounded-xl ${badge}`}>
                    <Smartphone size={22} />
                </span>
                <div className="mr-auto">
                    <h2 className="text-lg font-bold">{label}</h2>
                    <p className="text-sm text-gray-500">Número y QR para recibir los pagos de tus clientes.</p>
                </div>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${configured ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'
                        }`}
                >
                    {configured ? 'Configurado' : 'Sin configurar'}
                </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_200px]">
                <div className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Número de {label}</label>
                        <input
                            className={inputCls}
                            inputMode="numeric"
                            maxLength={9}
                            placeholder="987654321"
                            value={numero}
                            onChange={(e) => setNumero(e.target.value.replace(/\D/g, ''))}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Nombre del titular</label>
                        <input
                            className={inputCls}
                            maxLength={60}
                            placeholder="Ej. Restaurante Don Pepe SAC"
                            value={titular}
                            onChange={(e) => setTitular(e.target.value)}
                        />
                        <p className="mt-1 text-xs text-gray-500">Es el nombre que le aparece al cliente al pagar.</p>
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">QR de {label}</label>
                    <div
                        onClick={() => fileRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]) }}
                        className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-dashed border-brand/40 bg-gray-50 p-2 text-center text-xs text-gray-600 hover:bg-brand/5"
                    >
                        {shownQr ? (
                            <img src={shownQr} alt={`QR de ${label}`} className="h-full w-full object-contain" />
                        ) : (
                            <>
                                <UploadCloud className="text-brand" />
                                <span>Toca para subir tu QR</span>
                                <span className="text-gray-400">PNG, JPG o WEBP (máx. 5 MB)</span>
                            </>
                        )}
                    </div>
                    <input ref={fileRef} type="file" accept={TIPOS.join(',')} hidden onChange={(e) => { pickFile(e.target.files[0]); e.target.value = '' }} />
                    {shownQr && (
                        <div className="mt-2 flex gap-2">
                            <button type="button" onClick={() => fileRef.current?.click()} className="flex-1 rounded-lg bg-gray-100 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200">
                                Cambiar
                            </button>
                            <button type="button" onClick={removeQr} aria-label="Quitar QR" className="rounded-lg bg-red-50 px-3 text-red-500 hover:bg-red-100">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {msg && (
                <p className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 size={18} /> {msg}
                </p>
            )}

            <div className="mt-6 flex justify-end">
                <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 sm:w-auto"
                >
                    {saving ? 'Guardando…' : `Guardar ${label}`}
                </button>
            </div>
        </form>
    )
}