export const prettyState = (s) => {
    const t = s.replace(/_/g, ' ')
    return t.charAt(0).toUpperCase() + t.slice(1)
}

export const isCancel = (s) => /cancel/i.test(s)
export const isDone = (s) => /entreg|cancel|complet|finaliz|pagad/i.test(s)

export function stateStyle(s) {
    if (/cancel/i.test(s)) return 'bg-red-50 text-red-700'
    if (/entreg|complet|finaliz|pagad/i.test(s)) return 'bg-gray-100 text-gray-600'
    if (/list/i.test(s)) return 'bg-emerald-100 text-emerald-800'
    if (/prepar|cocin/i.test(s)) return 'bg-sky-100 text-sky-800'
    return 'bg-amber-100 text-amber-800'
}

// Siguiente estado del flujo (el siguiente del enum que no sea "cancelado")
export function nextState(states, current) {
    if (isDone(current)) return null
    const i = states.indexOf(current)
    return states.slice(i + 1).find((x) => !isCancel(x)) ?? null
}

export function actionLabel(s) {
    if (/prepar/i.test(s)) return 'Empezar a preparar'
    if (/list/i.test(s)) return 'Marcar listo'
    if (/entreg/i.test(s)) return 'Marcar entregado'
    return `Pasar a ${prettyState(s).toLowerCase()}`
}

export function timeAgo(iso, now) {
    const min = Math.floor((now - new Date(iso).getTime()) / 60000)
    if (min < 1) return 'Ahora'
    if (min < 60) return `hace ${min} min`
    const h = Math.floor(min / 60)
    return h < 24 ? `hace ${h} h` : `hace ${Math.floor(h / 24)} d`
}