import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { formatSoles } from '@/utils/formatters'

export default function CartSheet({ lines, total, onQty, onClose, onSubmit, submitting, error }) {
    const [nota, setNota] = useState('')

    return (
        <Modal
            title="Tu pedido"
            onClose={onClose}
            footer={
                <div className="flex w-full items-center justify-between gap-3">
                    <div>
                        <p className="text-xs text-gray-500">Total</p>
                        <p className="text-lg font-bold text-brand-dark">{formatSoles(total)}</p>
                    </div>
                    <button
                        onClick={() => onSubmit(nota.trim())}
                        disabled={submitting || lines.length === 0}
                        className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                        {submitting ? 'Enviando…' : 'Enviar pedido'}
                    </button>
                </div>
            }
        >
            {lines.length === 0 ? (
                <p className="py-8 text-center text-gray-400">Tu pedido está vacío.</p>
            ) : (
                <div className="space-y-4">
                    <ul className="divide-y divide-gray-100">
                        {lines.map(({ product, qty, locked }) =>
                            locked ? (
                                // Entrada gratis: solo se muestra, no se puede quitar aparte
                                <li key={`entrada-${product.id}`} className="flex items-center gap-3 bg-emerald-50/40 py-3 pl-4 pr-2">
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-gray-700">
                                            {qty > 1 ? `${qty} × ` : ''}{product.nombre}
                                        </p>
                                        <p className="text-xs text-gray-500">Entrada incluida con tu plato</p>
                                    </div>
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                        Gratis
                                    </span>
                                </li>
                            ) : (
                                <li key={product.id} className="flex items-center gap-3 py-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-semibold">{product.nombre}</p>
                                        <p className="text-sm text-gray-500">{formatSoles(Number(product.precio) * qty)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => onQty(product, qty - 1)} aria-label="Quitar uno" className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"><Minus size={14} /></button>
                                        <span className="w-5 text-center text-sm font-semibold">{qty}</span>
                                        <button onClick={() => onQty(product, qty + 1)} aria-label="Agregar uno" className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white"><Plus size={14} /></button>
                                    </div>
                                </li>
                            ),
                        )}
                    </ul>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Nota para la cocina (opcional)</label>
                        <textarea
                            rows={2}
                            maxLength={200}
                            value={nota}
                            onChange={(e) => setNota(e.target.value)}
                            placeholder="Ej. sin cebolla, poco picante…"
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white"
                        />
                    </div>
                    {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                </div>
            )}
        </Modal>
    )
}