export const TIPO_LABEL = { local: 'Consumo local', recojo: 'Para llevar', delivery: 'Delivery' }
export const TIPOS = ['local', 'recojo', 'delivery']

export const PAGO_ESTADOS = [
    { value: 'sin_pago', label: 'Sin pago' },
    { value: 'en_verificacion', label: 'En verificación' },
    { value: 'confirmado', label: 'Confirmado' },
    { value: 'rechazado', label: 'Rechazado' },
]

const PAGO_STYLE = {
    sin_pago: 'bg-gray-100 text-gray-600',
    en_verificacion: 'bg-amber-100 text-amber-800',
    confirmado: 'bg-emerald-100 text-emerald-800',
    rechazado: 'bg-red-50 text-red-700',
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

export const RANGES = [
    { id: 'hoy', label: 'Hoy' },
    { id: 'ayer', label: 'Ayer' },
    { id: '7d', label: 'Últimos 7 días' },
    { id: '30d', label: 'Últimos 30 días' },
    { id: 'todo', label: 'Todo (máx. 1000)' },
]

export function rangeBounds(id) {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const day = 24 * 60 * 60 * 1000
    switch (id) {
        case 'hoy': return { from: start.toISOString() }
        case 'ayer': return { from: new Date(start.getTime() - day).toISOString(), to: start.toISOString() }
        case '7d': return { from: new Date(start.getTime() - 6 * day).toISOString() }
        case '30d': return { from: new Date(start.getTime() - 29 * day).toISOString() }
        default: return {}
    }
}

export function paymentOf(order) {
    const p = order?.pagos
    if (!p) return null
    if (!Array.isArray(p)) return p
    if (p.length === 0) return null
    return [...p].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
}

export function paymentView(p) {
    if (!p || p.estado === 'sin_pago') return { text: 'Sin pago', style: PAGO_STYLE.sin_pago }
    const m = cap(p.metodo)
    const text =
        p.estado === 'confirmado' ? `${m} validado` : p.estado === 'en_verificacion' ? `${m} en verificación` : `${m} rechazado`
    return { text, style: PAGO_STYLE[p.estado] }
}

export function formatDate(iso) {
    const d = new Date(iso)
    const date = d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).replace('.', '')
    const time = d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false })
    return `${date}, ${time}`
}