export const ROLE_LABEL = { admin: 'Administrador', mesero: 'Mesero', cocina: 'Cocina' }

export const ROLE_STYLE = {
    admin: 'bg-brand/10 text-brand',
    mesero: 'bg-amber-100 text-amber-700',
    cocina: 'bg-emerald-100 text-emerald-700',
}

export function generatePassword() {
    const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    const bytes = crypto.getRandomValues(new Uint32Array(10))
    return Array.from(bytes, (b) => chars[b % chars.length]).join('')
}