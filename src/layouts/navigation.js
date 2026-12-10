import {
    Armchair, ChefHat, ClipboardList, Clock, History, LayoutDashboard,
    QrCode, Settings, Tags, Users, UtensilsCrossed,
} from 'lucide-react'

// Cada opción dice qué roles la ven. Agregar una pantalla nueva = agregar una línea.
export const NAV_ITEMS = [
    { to: '/dashboard', text: 'Dashboard', Icon: LayoutDashboard, roles: ['admin'] },
    { to: '/pedidos', text: 'Pedidos', Icon: ClipboardList, roles: ['admin', 'mesero'] },
    { to: '/cocina', text: 'Cocina', Icon: ChefHat, roles: ['cocina'] },
    { to: '/menus', text: 'Menús y horarios', Icon: Clock, roles: ['admin'] },
    { to: '/categorias', text: 'Categorías', Icon: Tags, roles: ['admin'] },
    { to: '/productos', text: 'Productos', Icon: UtensilsCrossed, roles: ['admin'] },
    { to: '/mesas', text: 'Mesas', Icon: Armchair, roles: ['admin'] },
    { to: '/qr', text: 'Códigos QR', Icon: QrCode, roles: ['admin'] },
    { to: '/historial', text: 'Historial', Icon: History, roles: ['admin'] },
    { to: '/equipo', text: 'Equipo', Icon: Users, roles: ['admin'] },
    { to: '/configuracion', text: 'Configuración', Icon: Settings, roles: ['admin'] },
]