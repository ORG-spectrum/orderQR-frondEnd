export const ESTADOS = [
    { value: 'disponible', label: 'Disponible' },
    { value: 'ocupada', label: 'Ocupada' },
    { value: 'reservada', label: 'Reservada' },
]

export const ESTADO_STYLE = {
    disponible: { pill: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
    ocupada: { pill: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
    reservada: { pill: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
}

const pad = (n) => String(n).padStart(2, '0')

export const defaultMesaName = (numero) => `Mesa ${pad(numero)}`
export const mesaName = (m) => m.nombre || defaultMesaName(m.numero)
export const mesaCode = (m) => m.codigo

// En producción define VITE_PUBLIC_URL en tu .env (ej. https://orderqr.vercel.app)
export const qrUrl = (codigo) =>
    `${import.meta.env.VITE_PUBLIC_URL ?? window.location.origin}/m/${encodeURIComponent(codigo)}`

export const sortTables = (list) => [...list].sort((a, b) => Number(a.numero) - Number(b.numero))