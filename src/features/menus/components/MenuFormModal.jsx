import { useState } from 'react'
import Modal from '@/components/ui/Modal'
import { saveMenu } from '../api/menusApi'
import { DAY_LABELS, DAY_NAMES } from '../constants'

const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white disabled:opacity-50'

export default function MenuFormModal({ storeId, onClose, onSaved }) {
    const [form, setForm] = useState({
        nombre: '',
        dias: [1, 2, 3, 4, 5, 6, 7],
        todo_el_dia: false,
        hora_inicio: '08:00',
        hora_fin: '16:00',
    })
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    function toggleDay(d) {
        setForm((f) => ({
            ...f,
            dias: f.dias.includes(d) ? f.dias.filter((x) => x !== d) : [...f.dias, d].sort((a, b) => a - b),
        }))
    }

    async function submit(e) {
        e.preventDefault()
        if (!form.nombre.trim()) return setError('Escribe el nombre de la carta.')
        if (form.dias.length === 0) return setError('Elige al menos un día.')
        if (!form.todo_el_dia && form.hora_fin <= form.hora_inicio) {
            return setError('La hora de fin debe ser mayor a la de inicio.')
        }
        setSaving(true)
        setError('')
        try {
            const id = await saveMenu(storeId, { ...form, nombre: form.nombre.trim() }, [])
            onSaved(id)
        } catch (err) {
            setError(err?.response?.status === 409 ? 'Ya existe una carta con ese nombre.' : 'No se pudo crear la carta.')
            setSaving(false)
        }
    }

    return (
        <Modal
            title="Nueva carta"
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="menu-form"
                        disabled={saving}
                        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                        {saving ? 'Creando…' : 'Crear y agregar productos'}
                    </button>
                </>
            }
        >
            <form id="menu-form" onSubmit={submit} className="space-y-5">
                <div>
                    <label className="mb-1 block text-sm font-medium">Nombre de la carta</label>
                    <input
                        autoFocus
                        className={inputCls}
                        value={form.nombre}
                        maxLength={40}
                        placeholder="Ej. Desayuno, Almuerzo, Menú ejecutivo"
                        onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                    />
                </div>

                <div>
                    <p className="mb-2 text-sm font-medium">Días activos</p>
                    <div className="flex flex-wrap gap-2">
                        {DAY_LABELS.map((label, i) => {
                            const on = form.dias.includes(i + 1)
                            return (
                                <button
                                    key={label + i}
                                    type="button"
                                    aria-label={DAY_NAMES[i]}
                                    aria-pressed={on}
                                    onClick={() => toggleDay(i + 1)}
                                    className={`h-9 w-9 rounded-full text-sm font-bold ${on ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-500'}`}
                                >
                                    {label}
                                </button>
                            )
                        })}
                    </div>
                </div>

                <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.todo_el_dia}
                        className="h-4 w-4 accent-brand"
                        onChange={(e) => setForm((f) => ({ ...f, todo_el_dia: e.target.checked }))}
                    />
                    Todo el día
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Hora de inicio</label>
                        <input type="time" className={inputCls} disabled={form.todo_el_dia} value={form.hora_inicio}
                            onChange={(e) => setForm((f) => ({ ...f, hora_inicio: e.target.value }))} />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Hora de fin</label>
                        <input type="time" className={inputCls} disabled={form.todo_el_dia} value={form.hora_fin}
                            onChange={(e) => setForm((f) => ({ ...f, hora_fin: e.target.value }))} />
                    </div>
                </div>

                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            </form>
        </Modal>
    )
}