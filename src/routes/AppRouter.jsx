import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import AppLayout from '@/layouts/AppLayout'
import ProtectedRoute from './ProtectedRoute'
import PublicRoute from './PublicRoute'
import RoleRoute from './RoleRoute'
import Placeholder from '@/components/common/Placeholder'
import { useAuth } from '@/hooks/useAuth'
import { RUTA_INICIO_POR_ROL } from '@/utils/constants'
import LoginPage from '@/features/auth/pages/LoginPage'
import RegisterPage from '@/features/auth/pages/RegisterPage'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProductsPage from '@/features/catalog/pages/ProductsPage'
import MenusPage from '@/features/menus/pages/MenusPage'
import CategoriesPage from '@/features/catalog/pages/CategoriesPage'
import TeamPage from '@/features/team/pages/TeamPage'
import MenuEditorPage from '@/features/menus/pages/MenuEditorPage'
import TablesPage from '@/features/tables/pages/TablesPage'
import QrCodesPage from '@/features/tables/pages/QrCodesPage'
import CustomerMenuPage from '@/features/customer/pages/CustomerMenuPage'
import OrdersPage from '@/features/orders/pages/OrdersPage'
import HistoryPage from '@/features/history/pages/HistoryPage'
import SettingsPage from '@/features/settings/pages/SettingsPage'
import OrderDetailPage from '@/features/orders/pages/OrderDetailPage'
import NewOrderPage from '@/features/orders/pages/NewOrderPage'
import PreviewPage from '@/features/settings/pages/PreviewPage'
import OrderTrackingPage from '@/features/customer/pages/OrderTrackingPage'


// "/" lleva a cada rol a su pantalla de inicio
function RoleHome() {
    const { usuario } = useAuth()
    return <Navigate to={RUTA_INICIO_POR_ROL[usuario.rol]} replace />
}

const router = createBrowserRouter([
    { path: '/m/:codigo', element: <CustomerMenuPage /> },
    { path: '/m/:codigo/pedido/:seguimiento', element: <OrderTrackingPage /> },
    // Solo sin sesión
    {
        element: <PublicRoute />,
        children: [
            { path: '/login', element: <LoginPage /> },

        ],

    },

    // Fuera de PublicRoute a propósito: al terminar el registro ya hay sesión, y esta
    // página debe poder mostrar su pantalla "¡Tu tienda está lista!" antes de salir.
    { path: '/registro', element: <RegisterPage /> },

    // Solo con sesión
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/', element: <RoleHome /> },
            {
                element: <AppLayout />,
                children: [
                    // Solo administrador
                    {
                        element: <RoleRoute roles={['admin']} />,
                        children: [
                            { path: '/dashboard', element: <DashboardPage /> },
                            { path: '/menus', element: <MenusPage /> },
                            { path: '/menus/:id', element: <MenuEditorPage /> },
                            { path: '/categorias', element: <CategoriesPage /> },
                            { path: '/productos', element: <ProductsPage /> },
                            { path: '/mesas', element: <TablesPage /> },
                            { path: '/qr', element: <QrCodesPage /> },
                            { path: '/historial', element: <HistoryPage /> },
                            { path: '/equipo', element: <TeamPage /> },
                            { path: '/configuracion', element: <SettingsPage /> },
                            { path: '/vista-previa', element: <PreviewPage /> },

                        ],
                    },
                    // Administrador y mesero
                    {
                        element: <RoleRoute roles={['admin', 'mesero']} />,
                        children: [
                            { path: '/pedidos', element: <OrdersPage /> },
                            { path: '/pedidos/:id', element: <OrderDetailPage /> },
                            { path: '/pedidos/nuevo', element: <NewOrderPage /> },
                        ],
                    },
                    // Cocina (y administrador)
                    {
                        element: <RoleRoute roles={['admin', 'cocina']} />,
                        children: [{ path: '/cocina', element: <Placeholder title="Cocina" /> }],
                    },
                ],
            },
        ],
    },


    { path: '*', element: <NotFoundPage /> },
])

export default function AppRouter() {
    return <RouterProvider router={router} />

}