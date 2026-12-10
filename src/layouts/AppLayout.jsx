import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'

export default function AppLayout() {
    const [menuAbierto, setMenuAbierto] = useState(false)

    return (
        <div className="min-h-screen bg-stone-50 lg:pl-72">
            <Sidebar abierto={menuAbierto} onCerrar={() => setMenuAbierto(false)} />
            <div className="flex min-h-screen flex-col">
                <Topbar onAbrirMenu={() => setMenuAbierto(true)} />
                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}