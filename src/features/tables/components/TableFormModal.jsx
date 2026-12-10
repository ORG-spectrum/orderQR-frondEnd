import { useState } from 'react'
import { Lock } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { defaultMesaName, mesaCode } from '../constants'
import { createTable, updateTable } from '../api/tablesApi'

const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white'

export default function TableFormModal({ table, storeId, nextNumber, zones, onClose, onSaved }) {
    const [numero, setNumero] = useState(table?.numero ?? nextNumber)
    const [nombre, setNombre] = useState(table?.nombre ?? defaultMesaName(nextNumber))
    const [nombreEditado, setNombreEditado] = useState(Boolean(table))
    const [zona, setZona] = useState(table?.zona ?? '')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    function changeNumero(value) {
        setNumero(value)
        // Mientras no hayas escrito un nombre propio, se sugiere "Mesa NN"
        if (!nombreEditado && Number(value) > 0) setNombre(defaultMesaName(value))
    }

    async function submit(e) {
        e.preventDefault()
        const n = Number(numero)
        if (!Number.isInteger(n) || n <= 0) return setError('Ingresa un número de mesa válido.')
        if (!nombre.trim()) return setError('Escribe el nombre de la mesa.')
        setSaving(true)
        setError('')
        const body = { numero: n, nombre: nombre.trim(), zona: zona.trim() || null }
        try {
            const mesa = table ? await updateTable(table.id, body) : await createTable(storeId, body)
            onSaved(mesa, !table)
        } catch (err) {
            setError(
                err?.response?.data?.code === '23505'
                    ? 'Ya existe una mesa con ese número o nombre.'
                    : 'No se pudo guardar la mesa.',
            )
            setSaving(false)
        }
    }

    return (
        <Modal
            title={table ? 'Editar mesa' : 'Nueva mesa'}
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="table-form"
                        disabled={saving}
                        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                        {saving ? 'Guardando…' : table ? 'Guardar' : 'Crear mesa y generar QR'}
                    </button>
                </>
            }
        >
            <form id="table-form" onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Número de mesa</label>
                        <input className={inputCls} type="number" min="1" inputMode="numeric" autoFocus value={numero} onChange={(e) => changeNumero(e.target.value)} />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Nombre</label>
                        <input
                            className={inputCls}
                            maxLength={40}
                            value={nombre}
                            onChange={(e) => { setNombre(e.target.value); setNombreEditado(true) }}
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">Zona (opcional)</label>
                    <input className={inputCls} list="zonas" placeholder="Ej. Terraza" maxLength={30} value={zona} onChange={(e) => setZona(e.target.value)} />
                    <datalist id="zonas">
                        {zones.map((z) => <option key={z} value={z} />)}
                    </datalist>
                </div>

                {table ? (
                    <div className="flex items-start gap-2 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                        <Lock size={16} className="mt-0.5 shrink-0 text-gray-400" />
                        <p>
                            Código QR: <span className="font-mono">{mesaCode(table)}</span>
                            <br />
                            <span className="text-xs text-gray-500">No se puede cambiar, así los QR ya impresos siguen funcionando y nunca se repiten.</span>
                        </p>
                    </div>
                ) : (
                    <p className="text-xs text-gray-500">Al crear la mesa se genera su código QR único automáticamente.</p>
                )}

                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            </form>
        </Modal>
    )
}