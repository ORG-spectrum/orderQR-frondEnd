import { useEffect, useState } from 'react'
import { qrDataUrl } from '../qr'

export default function QrImage({ value, size = 160, className = '' }) {
    const [src, setSrc] = useState(null)

    useEffect(() => {
        let cancelled = false
        qrDataUrl(value, size * 3).then((s) => { if (!cancelled) setSrc(s) })
        return () => { cancelled = true }
    }, [value, size])

    if (!src) {
        return <div style={{ width: size, height: size }} className={`animate-pulse rounded bg-gray-100 ${className}`} />
    }
    return <img src={src} width={size} height={size} alt="Código QR" className={className} />
}