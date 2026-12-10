export const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export const DEFAULT_HORARIO = Object.fromEntries(
    DAYS.map((_, i) => [String(i + 1), { abierto: true, desde: '08:00', hasta: '22:00' }]),
)

// Completa lo que falte (la columna puede venir vacía)
export function normalizeHorario(h) {
    return Object.fromEntries(
        DAYS.map((_, i) => {
            const k = String(i + 1)
            return [k, { ...DEFAULT_HORARIO[k], ...(h?.[k] ?? {}) }]
        }),
    )
}