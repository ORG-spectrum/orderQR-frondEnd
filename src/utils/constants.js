export const ROLES = { ADMIN: 'admin', MESERO: 'mesero', COCINA: 'cocina' }

export const TIPOS_NEGOCIO = { RESTAURANTE: 'restaurante', CAFETERIA: 'cafeteria' }

export const NOMBRE_TIPO_NEGOCIO = { restaurante: 'Restaurante', cafeteria: 'Cafetería' }

export const ETIQUETA_ROL = { admin: 'Administrador', mesero: 'Mesero', cocina: 'Cocina' }


export const RUTA_INICIO_POR_ROL = {
    admin: '/dashboard',
    mesero: '/pedidos',
    cocina: '/cocina',
}

export const SLUGS_RESERVADOS = [
    'login', 'registro', 'recuperar', 'restablecer', 'confirmacion',
    'dashboard', 'pedidos', 'cocina', 'categorias', 'productos', 'mesas',
    'qr', 'historial', 'equipo', 'configuracion', 'menus',
    'admin', 'mesero', 'menu', 'pedido', 'pago', 'pagos', 'api', 'qr-invalido',
    'images', 'assets',
]


export const DOMINIO_MENU = 'orderqr.app'

export const CIUDADES = [
    'Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Chiclayo', 'Piura',
    'Huancayo', 'Iquitos', 'Tacna', 'Otra',
]


export const ESTADO_PEDIDO = {
    pendiente: { texto: 'Pendiente', clase: 'bg-amber-100 text-amber-800' },
    preparando: { texto: 'En proceso', clase: 'bg-blue-100 text-blue-800' },
    listo: { texto: 'Listo', clase: 'bg-emerald-100 text-emerald-800' },
    entregado: { texto: 'Entregado', clase: 'bg-stone-200 text-stone-700' },
    cancelado: { texto: 'Cancelado', clase: 'bg-red-100 text-red-700' },
}

export const TIPO_PEDIDO = {
    local: 'Consumo local',
    recojo: 'Para llevar',
    delivery: 'Delivery',
}
