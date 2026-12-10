import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { mesaCode, mesaName, qrUrl } from '../constants'
import { downloadQrCard } from '../qr'
import QrImage from './QrImage'

export default function QrModal({ mesa, storeName, onClose, onPrint }) {
    const [busy, setBusy] = useState(false)

    async function download() {
        setBusy(true)
        try {
            await downloadQrCard(mesa, storeName)
        } finally {
            setBusy(false)
        }
    }

    return (
        <Modal
            title={`Código QR · ${mesaName(mesa)}`}
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={download} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-60">
                        <Download size={16} /> Descargar
                    </button>
                    <button type="button" onClick={() => onPrint([mesa])} className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">
                        <Printer size={16} /> Imprimir
                    </button>
                </>
            }
        >
            <div className="flex flex-col items-center gap-3 text-center">
                <p className="font-bold text-brand-dark">{storeName}</p>
                <QrImage value={qrUrl(mesa.codigo)} size={240} className="rounded-xl border border-gray-100 p-2" />
                <p className="text-xl font-bold">{mesaName(mesa)}</p>
                {mesa.zona && <p className="text-sm text-gray-500">{mesa.zona}</p>}
                <p className="font-mono text-xs text-gray-500">{mesaCode(mesa)}</p>
                <p className="break-all text-xs text-gray-400">{qrUrl(mesa.codigo)}</p>
            </div>
        </Modal>
    )
}