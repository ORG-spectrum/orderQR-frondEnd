import { useState } from 'react'
import Modal from '@/components/ui/Modal'
import { resetMemberPassword } from '../api/teamApi'
import { generatePassword } from '../constants'

export default function PasswordModal({ member, onClose, onDone }) {
    const [contrasena, setContrasena] = useState('')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    async function submit(e) {
        e.preventDefault()
        if (contrasena.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
        setSaving(true)
        setError('')
        try {
            await resetMemberPassword(member.id, contrasena)
            onDone(`Contraseña de ${member.nombre} actualizada. Compártela con la persona.`)
        } catch (err) {
            setError(err.message)
            setSaving(false)
        }
    }

    return (
        <Modal
            title={`Nueva contraseña · ${member.nombre}`}
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">Cancelar</button>
                    <button type="submit" form="password-form" disabled={saving} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
                        {saving ? 'Guardando…' : 'Cambiar contraseña'}
                    </button>
                </>
            }
        >
            <form id="password-form" onSubmit={submit} className="space-y-3">
                <div className="flex gap-2">
                    <input
                        autoFocus
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                        placeholder="Mínimo 8 caracteres"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white"
                    />
                    <button type="button" onClick={() => setContrasena(generatePassword())} className="shrink-0 rounded-xl bg-gray-100 px-3 text-sm font-medium hover:bg-gray-200">
                        Generar
                    </button>
                </div>
                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            </form>
        </Modal>
    )
}