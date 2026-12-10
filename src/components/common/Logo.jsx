import { QrCode } from 'lucide-react'

export default function Logo({ claro = false }) {
    return (
        <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-500 text-white">
                <QrCode size={24} />
            </span>
            <span className={`text-2xl font-extrabold ${claro ? 'text-white' : 'text-brand-700'}`}>
                OrderQr
            </span>
        </div>
    )
}