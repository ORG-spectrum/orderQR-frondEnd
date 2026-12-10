const HORAS = [
    [11, 180], [12, 310], [13, 640], [14, 720], [15, 380], [16, 210],
    [17, 260], [18, 330], [19, 520], [20, 690], [21, 430], [22, 150],
]

const PRODUCTOS = [
    ['Ceviche Mixto', 38, 18],
    ['Lomo Saltado', 42, 14],
    ['Ají de Gallina', 32, 11],
    ['Chicha Morada 1L', 18, 16],
]

const vacio = (fecha) => ({
    fecha,
    ventas: { hoy: 0, ayer: 0 },
    pedidos: { hoy: 0, ayer: 0, preparando: 0 },
    ticket_promedio: { hoy: 0, ayer: 0 },
    mesas: { con_pedido: 0, total: 8 },
    ventas_por_hora: [],
    canales: [],
    pagos: { confirmados: { cantidad: 0, monto: 0 }, por_verificar: 0 },
    ultimos_pedidos: [],
    top_productos: [],
})

export function crearResumenMock(fecha) {
    const dia = Number(fecha.slice(8, 10))
    if (dia === 1) return vacio(fecha)

    const k = 0.7 + (dia % 5) * 0.1
    const ventasPorHora = HORAS.map(([hora, total]) => ({ hora, total: Math.round(total * k) }))
    const ventasHoy = ventasPorHora.reduce((suma, x) => suma + x.total, 0)
    const pedidosHoy = Math.round(48 * k)
    const pagados = Math.max(pedidosHoy - 3, 1)
    const ticketHoy = Math.round((ventasHoy / pagados) * 100) / 100
    const local = Math.round(pedidosHoy * 0.65)
    const recojo = Math.round(pedidosHoy * 0.2)

    return {
        fecha,
        ventas: { hoy: ventasHoy, ayer: Math.round(ventasHoy / 1.14) },
        pedidos: { hoy: pedidosHoy, ayer: Math.max(pedidosHoy - 4, 0), preparando: 3 },
        ticket_promedio: {
            hoy: ticketHoy,
            ayer: Math.round((ticketHoy / 1.05) * 100) / 100,
        },
        mesas: { con_pedido: 8, total: 15 },
        ventas_por_hora: ventasPorHora,
        canales: [
            { tipo: 'local', pedidos: local },
            { tipo: 'recojo', pedidos: recojo },
            { tipo: 'delivery', pedidos: pedidosHoy - local - recojo },
        ],
        pagos: { confirmados: { cantidad: pagados, monto: ventasHoy }, por_verificar: 3 },
        ultimos_pedidos: [
            { id: 'o-5', numero: pedidosHoy, tipo: 'local', mesa: 'Mesa 04', total: 84.5, estado: 'preparando' },
            { id: 'o-4', numero: pedidosHoy - 1, tipo: 'recojo', mesa: null, total: 42, estado: 'listo' },
            { id: 'o-3', numero: pedidosHoy - 2, tipo: 'local', mesa: 'Mesa 11', total: 118, estado: 'entregado' },
            { id: 'o-2', numero: pedidosHoy - 3, tipo: 'delivery', mesa: null, total: 67.5, estado: 'pendiente' },
            { id: 'o-1', numero: pedidosHoy - 4, tipo: 'local', mesa: 'Mesa 02', total: 55, estado: 'entregado' },
        ],
        top_productos: PRODUCTOS.map(([nombre, precio, vendidos]) => {
            const cantidad = Math.max(Math.round(vendidos * k), 1)
            return { nombre, imagen_url: null, cantidad, monto: cantidad * precio }
        }),
    }
}