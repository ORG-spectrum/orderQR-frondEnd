const key = (codigo) => `orderqr:pedido-activo:${codigo}`

export function leerPedidoActivo(codigo) {
    try {
        return localStorage.getItem(key(codigo))
    } catch {
        return null // almacenamiento no disponible
    }
}

export function guardarPedidoActivo(codigo, seguimiento) {
    try {
        localStorage.setItem(key(codigo), seguimiento)
    } catch {
        /* almacenamiento no disponible: el seguimiento sigue funcionando por URL */
    }
}

export function limpiarPedidoActivo(codigo) {
    try {
        localStorage.removeItem(key(codigo))
    } catch {
        /* nada que limpiar */
    }
}