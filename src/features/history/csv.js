export function exportCsv(rows, filename) {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const content = '\ufeff' + rows.map((r) => r.map(esc).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}