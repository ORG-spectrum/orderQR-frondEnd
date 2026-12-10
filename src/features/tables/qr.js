import QRCode from 'qrcode'
import { mesaName, qrUrl } from './constants'

export function qrDataUrl(text, size = 512) {
    return QRCode.toDataURL(text, { width: size, margin: 1, errorCorrectionLevel: 'M' })
}

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = src
    })
}

// Descarga una tarjeta PNG lista para imprimir: local, mesa, QR e indicación
export async function downloadQrCard(mesa, storeName) {
    const qr = await loadImage(await qrDataUrl(qrUrl(mesa.codigo), 800))
    const W = 900
    const H = 1150
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#ddd'
    ctx.lineWidth = 4
    ctx.strokeRect(10, 10, W - 20, H - 20)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#b02f14'
    ctx.font = 'bold 40px sans-serif'
    ctx.fillText(storeName, W / 2, 90)
    ctx.fillStyle = '#111'
    ctx.font = 'bold 84px sans-serif'
    ctx.fillText(mesaName(mesa), W / 2, 200)
    if (mesa.zona) {
        ctx.fillStyle = '#666'
        ctx.font = '36px sans-serif'
        ctx.fillText(mesa.zona, W / 2, 255)
    }
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(qr, 100, 300, 700, 700)
    ctx.fillStyle = '#444'
    ctx.font = '34px sans-serif'
    ctx.fillText('Escanea para ver la carta y pedir', W / 2, 1075)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${mesaName(mesa)}.png`
    a.click()
    URL.revokeObjectURL(url)
}