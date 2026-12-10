const moneda = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export const formatSoles = (n) => moneda.format(Number(n) || 0)

// Fecha de hoy en Lima, formato YYYY-MM-DD
export const hoyISO = () =>
    new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })

export function tiempoRelativo(desde, ahora = Date.now()) {
    if (!desde) return ''
    const seg = Math.max(0, Math.round((ahora - desde.getTime()) / 1000))
    if (seg < 45) return 'hace unos segundos'
    const min = Math.round(seg / 60)
    if (min < 60) return `hace ${min} min`
    return `hace ${Math.round(min / 60)} h`
}

// Variación porcentual; null si no hay dato anterior
export const variacion = (actual, anterior) =>
    anterior ? ((actual - anterior) / anterior) * 100 : null