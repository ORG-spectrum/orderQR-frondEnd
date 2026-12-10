import { SLUGS_RESERVADOS } from './constants'

export const esEmailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

// 9 dígitos y empieza con 9 (el +51 se agrega al guardar)
export const esCelularValido = (v) => /^9\d{8}$/.test(v)

// 0 a 3 (vacía, débil, media, fuerte)
export const fortalezaContrasena = (v) => {
    if (!v) return 0
    const mezcla = /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v)
    if (v.length < 8 || !mezcla) return 1
    return v.length >= 12 || /[^A-Za-z0-9]/.test(v) ? 3 : 2
}

export const slugificar = (texto) =>
    texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)

export const slugValido = (s) => /^[a-z0-9-]{3,40}$/.test(s) && !SLUGS_RESERVADOS.includes(s)