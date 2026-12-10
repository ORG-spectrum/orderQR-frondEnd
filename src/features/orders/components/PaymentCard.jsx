import { useRef, useState } from 'react'
import { Banknote, CheckCircle2, Smartphone, UploadCloud, XCircle } from 'lucide-react'
import { formatSoles } from '@/utils/formatters'
import { formatDate, paymentView } from '@/features/history/constants'
import { savePayment, uploadReceipt } from '../api/orderDetailApi'

const TIPOS = ['image/png', 'image/jpeg', 'image/webp']

export default function PaymentCard({ order, pago, userId, storeId, onChanged, onError }) {
    const [method, setMethod] = useState(pago?.metodo === 'efectivo' ? 'efectivo' : 'yape')
    const [busy, setBusy] = useState(false)
    const fileRef = useRef(null)

    const estado = pago?.estado ?? 'sin_pago'
    const view = paymentView(pago)
    const paid = estado === 'confirmado'
    const canChooseMethod = estado === 'sin_pago' || estado === 'rechazado'

    async function run(fn, failMsg) {
        onError('')
        setBusy(true)
        try {
            await fn()
            await onChanged()
        } catch {
            onError(failMsg)
        } finally {
            setBusy(false)
        }
    }

    function pickFile(file) {
        if (!file) return
        if (!TIPOS.includes(file.type)) return onError('La captura debe ser PNG, JPG o WEBP.')
        if (file.size > 5 * 1024 * 1024) return onError('La captura no puede pesar más de 5 MB.')
        run(async () => {
            const url = await uploadReceipt(storeId, file)
            await savePayment(order, pago, {
                metodo: 'yape',
                monto: order.total,
                estado: 'en_verificacion',
                comprobante_url: url,
                confirmado_por: null,
                confirmado_en: null,
            })
        }, 'No se pudo subir la captura del pago.')
    }

    const confirmNow = (extra = {}) => ({
        estado: 'confirmado',
        confirmado_por: userId,
        confirmado_en: new Date().toISOString(),
        ...extra,
    })

    const confirmYape = () => run(() => savePayment(order, pago, confirmNow()), 'No se pudo confirmar el pago.')

    const payCash = () =>
        run(
            () => savePayment(order, pago, confirmNow({ metodo: 'efectivo', monto: order.total, comprobante_url: null })),
            'No se pudo registrar el pago en efectivo.',
        )

    function reject() {
        if (!window.confirm('¿Rechazar este pago? Podrás subir otra captura.')) return
        run(() => savePayment(order, pago, { estado: 'rechazado', confirmado_por: null, confirmado_en: null }), 'No se pudo rechazar el pago.')
    }

    return (
        <section className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                    <Smartphone size={20} className="text-brand-dark" /> Pago del pedido
                </h2>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${view.style}`}>{view.text}</span>
            </div>

            {pago?.comprobante_url && (
                <a href={pago.comprobante_url} target="_blank" rel="noreferrer" className="mb-4 block">
                    <img src={pago.comprobante_url} alt="Captura del pago" className="max-h-80 w-full rounded-xl bg-gray-100 object-contain" />
                </a>
            )}

            <div className="mb-4 flex justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm">
                <span className="text-gray-500">Monto a cobrar</span>
                <span className="font-bold text-brand-dark">{formatSoles(order.total)}</span>
            </div>

            {paid ? (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 size={18} /> Pago confirmado{pago.confirmado_en ? ` el ${formatDate(pago.confirmado_en)}` : ''}.
                </p>
            ) : (
                <div className="space-y-3">
                    {canChooseMethod && (
                        <div className="inline-flex rounded-xl bg-gray-100 p-1 text-sm font-semibold">
                            {[['yape', 'Yape', Smartphone], ['efectivo', 'Efectivo', Banknote]].map(([id, label, Icon]) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setMethod(id)}
                                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 ${method === id ? 'bg-white shadow-sm' : 'text-gray-500'}`}
                                >
                                    <Icon size={16} /> {label}
                                </button>
                            ))}
                        </div>
                    )}

                    {(estado === 'en_verificacion' || method === 'yape') && (
                        <>
                            <button
                                type="button"
                                disabled={busy}
                                onClick={() => fileRef.current?.click()}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand/40 px-4 py-4 text-sm font-medium text-gray-600 hover:bg-brand/5 disabled:opacity-60"
                            >
                                <UploadCloud size={18} className="text-brand" />
                                {busy ? 'Subiendo…' : pago?.comprobante_url ? 'Cambiar captura del pago' : 'Subir captura del pago'}
                            </button>
                            <input
                                ref={fileRef}
                                type="file"
                                accept={TIPOS.join(',')}
                                hidden
                                onChange={(e) => { pickFile(e.target.files[0]); e.target.value = '' }}
                            />
                        </>
                    )}

                    {estado === 'en_verificacion' && (
                        <div className="flex gap-2">
                            <button
                                onClick={confirmYape}
                                disabled={busy}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                            >
                                <CheckCircle2 size={18} /> Confirmar pago (validado)
                            </button>
                            <button
                                onClick={reject}
                                disabled={busy}
                                className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                            >
                                <XCircle size={18} /> Rechazar
                            </button>
                        </div>
                    )}

                    {canChooseMethod && method === 'efectivo' && (
                        <button
                            onClick={payCash}
                            disabled={busy}
                            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                        >
                            Registrar pago en efectivo
                        </button>
                    )}
                </div>
            )}
        </section>
    )
}