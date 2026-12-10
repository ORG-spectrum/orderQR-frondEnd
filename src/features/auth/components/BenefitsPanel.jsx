import { Banknote, QrCode, Zap } from 'lucide-react'
import Logo from '@/components/common/Logo'

const BENEFICIOS = [
    { Icono: QrCode, titulo: 'Menú digital con QR', texto: 'Tus clientes escanean y piden directo desde su mesa.' },
    { Icono: Zap, titulo: 'Pedidos al instante', texto: 'Recibe cada pedido en caja y cocina sin demoras.' },
    { Icono: Banknote, titulo: 'Pagos con Yape', texto: 'Tus clientes pagan con Yape y tú confirmas el pago desde el panel.' },
]

export default function PanelBeneficios() {
    return (
        <>
            <Logo claro />
            <div>
                <h2 className="max-w-md text-4xl font-bold leading-tight">
                    La forma más rápida de recibir pedidos en tu local.
                </h2>
                <p className="mt-3 max-w-md text-white/80">
                    Diseñado para restaurantes y cafeterías.
                </p>
                <ul className="mt-8 space-y-3">
                    {BENEFICIOS.map(({ Icono, titulo, texto }) => (
                        <li key={titulo} className="flex items-center gap-4 rounded-2xl bg-white p-4 text-stone-900 shadow-lg">
                            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                                <Icono size={22} />
                            </span>
                            <div>
                                <p className="font-semibold">{titulo}</p>
                                <p className="text-sm text-stone-600">{texto}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    )
}