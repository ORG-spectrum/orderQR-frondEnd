const DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab']

// true = abierto, false = cerrado, null = el local no configuró su horario
export function estaAbierto(horario, ahora = new Date()) {
    if (!horario) return null
    const hoy = horario[DIAS[ahora.getDay()]]
    if (!hoy?.abre || !hoy?.cierra) return false

    const minutos = ahora.getHours() * 60 + ahora.getMinutes()
    const [ha, ma] = hoy.abre.split(':').map(Number)
    const [hc, mc] = hoy.cierra.split(':').map(Number)
    const abre = ha * 60 + ma
    const cierra = hc * 60 + mc

    return cierra > abre
        ? minutos >= abre && minutos < cierra
        : minutos >= abre || minutos < cierra // cruza la medianoche
}