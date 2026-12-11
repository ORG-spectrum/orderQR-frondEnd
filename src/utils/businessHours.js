// ScheduleCard guarda los días como "1".."7" (lunes..domingo)
// y cada día como { abierto, desde, hasta }
const claveDia = (fecha) => String(fecha.getDay() || 7) // domingo (0) -> "7"

const aMinutos = (hhmm) => {
    const [h, m = 0] = String(hhmm).split(':').map(Number)
    return h * 60 + m
}

// true = abierto, false = cerrado, null = el local no configuró su horario
export function estaAbierto(horario, ahora = new Date()) {
    if (!horario || Object.keys(horario).length === 0) return null

    const hoy = horario[claveDia(ahora)]
    if (!hoy?.abierto || !hoy.desde || !hoy.hasta) return false

    const minutos = ahora.getHours() * 60 + ahora.getMinutes()
    const abre = aMinutos(hoy.desde)
    const cierra = aMinutos(hoy.hasta)

    return cierra > abre
        ? minutos >= abre && minutos < cierra
        : minutos >= abre || minutos < cierra // cruza la medianoche
}