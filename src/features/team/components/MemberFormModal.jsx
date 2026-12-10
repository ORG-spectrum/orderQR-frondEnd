import { useState } from 'react'
import Modal from '@/components/ui/Modal'
import { esEmailValido } from '@/utils/validators'
import { createMember, updateMember } from '../api/teamApi'
import { ROLE_LABEL, generatePassword } from '../constants'

const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white disabled:opacity-60'

export default function MemberFormModal({ member, isSelf, onClose, onSaved }) {
    const isNew = !member
    const [form, setForm] = useState({
        nombre: member?.nombre ?? '',
        correo: member?.correo ?? '',
        contrasena: '',
        rol: member?.rol ?? 'mesero',
    })
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

    async function submit(e) {
        e.preventDefault()
        if (!form.nombre.trim()) return setError('Escribe el nombre.')
        if (isNew) {
            if (!esEmailValido(form.correo)) return setError('Ingresa un correo válido.')
            if (form.contrasena.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
        }
        setSaving(true)
        setError('')
        try {
            if (isNew) {
                await createMember({ nombre: form.nombre.trim(), correo: form.correo.trim().toLowerCase(), contrasena: form.contrasena, rol: form.rol })
            } else {
                await updateMember(member.id, { nombre: form.nombre.trim(), rol: form.rol })
            }
            onSaved(isNew ? `Cuenta creada para ${form.nombre.trim()}.` : 'Cambios guardados.')
        } catch (err) {
            setError(isNew ? err.message : 'No se pudieron guardar los cambios.')
            setSaving(false)
        }
    }

    return (
        <Modal
            title={isNew ? 'Agregar persona' : 'Editar persona'}
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">Cancelar</button>
                    <button type="submit" form="member-form" disabled={saving} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
                        {saving ? 'Guardando…' : isNew ? 'Crear cuenta' : 'Guardar cambios'}
                    </button>
                </>
            }
        >
            <form id="member-form" onSubmit={submit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-medium">Nombre completo</label>
                    <input className={inputCls} value={form.nombre} onChange={set('nombre')} maxLength={60} />
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium">Correo electrónico</label>
                    <input className={inputCls} type="email" value={form.correo} onChange={set('correo')} disabled={!isNew} />
                </div>
                {isNew && (
                    <div>
                        <label className="mb-1 block text-sm font-medium">Contraseña inicial</label>
                        <div className="flex gap-2">
                            <input className={inputCls} value={form.contrasena} onChange={set('contrasena')} placeholder="Mínimo 8 caracteres" />
                            <button type="button" onClick={() => setForm((f) => ({ ...f, contrasena: generatePassword() }))} className="shrink-0 rounded-xl bg-gray-100 px-3 text-sm font-medium hover:bg-gray-200">
                                Generar
                            </button>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">Compártela con la persona; podrás cambiarla después.</p>
                    </div>
                )}
                <div>
                    <label className="mb-1 block text-sm font-medium">Rol</label>
                    <select className={inputCls} value={form.rol} onChange={set('rol')} disabled={isSelf}>
                        {Object.entries(ROLE_LABEL).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                    {isSelf && <p className="mt-1 text-xs text-gray-500">No puedes cambiar tu propio rol.</p>}
                </div>
                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            </form>
        </Modal>
    )
}