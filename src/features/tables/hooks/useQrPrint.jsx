import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { mesaName, qrUrl } from '../constants'
import { qrDataUrl } from '../qr'

// printQr(listaDeMesas) abre el diálogo de impresión solo con los QR.
// Renderiza {sheet} una vez en la página.
export function useQrPrint(storeName) {
    const [items, setItems] = useState(null)

    async function printQr(mesas) {
        const list = await Promise.all(
            mesas.map(async (mesa) => ({ mesa, src: await qrDataUrl(qrUrl(mesa.codigo), 700) })),
        )
        setItems(list)
    }

    useEffect(() => {
        if (!items) return
        const clear = () => setItems(null)
        window.addEventListener('afterprint', clear)
        const t = setTimeout(() => window.print(), 300)
        return () => {
            clearTimeout(t)
            window.removeEventListener('afterprint', clear)
        }
    }, [items])

    const sheet = items
        ? createPortal(
            <div className="print-sheet">
                {items.map(({ mesa, src }) => (
                    <div key={mesa.id} className="print-card">
                        <p className="print-store">{storeName}</p>
                        <p className="print-title">{mesaName(mesa)}</p>
                        {mesa.zona && <p className="print-zone">{mesa.zona}</p>}
                        <img src={src} alt="" />
                        <p className="print-hint">Escanea para ver la carta y pedir</p>
                    </div>
                ))}
            </div>,
            document.body,
        )
        : null

    return { printQr, sheet }
}