import { useRef, useState } from 'react'
import { Plus, UploadCloud } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Switch from '@/components/ui/Switch'
import { createCategory, saveProduct, uploadProductImage } from '../api/catalogApi'

const TIPOS = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024
const inputCls =
    'w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand focus:bg-white'

export default function ProductFormModal({
    product,
    categories,
    defaultCategoryId,
    defaultEntrada = false,
    storeId,
    onClose,
    onSaved,
    onCategoryCreated,
}) {
    const [form, setForm] = useState({
        nombre: product?.nombre ?? '',
        categoria_id: product?.categoria_id ?? defaultCategoryId ?? categories[0]?.id ?? '',
        precio: product?.precio ?? '',
        descripcion: product?.descripcion ?? '',
        es_entrada: product?.es_entrada ?? defaultEntrada,
    })
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(product?.imagen_url ?? null)
    const [newCat, setNewCat] = useState(categories.length === 0 ? '' : null) // null = cerrado
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const fileRef = useRef(null)

    const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

    function pickFile(f) {
        if (!f) return
        if (!TIPOS.includes(f.type)) return setError('La imagen debe ser PNG, JPG o WEBP.')
        if (f.size > MAX_BYTES) return setError('La imagen no puede pesar más de 5 MB.')
        setError('')
        setFile(f)
        setPreview(URL.createObjectURL(f))
    }

    async function addCategory() {
        const nombre = newCat.trim()
        if (!nombre) return
        try {
            const cat = await createCategory(storeId, nombre, categories.length)
            onCategoryCreated(cat)
            setForm((f) => ({ ...f, categoria_id: cat.id }))
            setNewCat(null)
            setError('')
        } catch {
            setError('No se pudo crear la categoría (¿ya existe una con ese nombre?).')
        }
    }

    async function submit(e) {
        e.preventDefault()
        const precio = Number(form.precio)
        if (!form.nombre.trim()) return setError('Escribe el nombre del producto.')
        if (!form.categoria_id) return setError('Elige o crea una categoría.')
        // Las entradas no llevan precio: solo se valida en productos normales
        if (!form.es_entrada && (form.precio === '' || Number.isNaN(precio) || precio < 0)) {
            return setError('Ingresa un precio válido.')
        }

        setSaving(true)
        setError('')
        try {
            const imagen_url = file ? await uploadProductImage(storeId, file) : product?.imagen_url ?? null
            const id = await saveProduct(storeId, {
                id: product?.id,
                nombre: form.nombre.trim(),
                categoria_id: form.categoria_id,
                es_entrada: form.es_entrada,
                precio: form.es_entrada ? 0 : Math.round(precio * 100) / 100,
                descripcion: form.descripcion.trim() || null,
                imagen_url,
            })
            onSaved(id)
        } catch {
            setError('No se pudo guardar el producto. Intenta de nuevo.')
            setSaving(false)
        }
    }

    const title = product
        ? product.es_entrada ? 'Editar entrada' : 'Editar producto'
        : form.es_entrada ? 'Nueva entrada' : 'Nuevo producto'

    return (
        <Modal
            title={title}
            onClose={onClose}
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="product-form"
                        disabled={saving}
                        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                        {saving ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                </>
            }
        >
            <form id="product-form" onSubmit={submit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-medium">Nombre del producto</label>
                    <input className={inputCls} value={form.nombre} onChange={set('nombre')} maxLength={80} />
                </div>

                <label className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-3 text-sm">
                    <Switch
                        checked={form.es_entrada}
                        onChange={(v) => setForm((f) => ({ ...f, es_entrada: v }))}
                        label="Es una entrada"
                    />
                    <span>
                        <span className="font-medium">Es una entrada</span>
                        <span className="block text-xs text-gray-500">
                            Sin precio: se ofrece gratis con cualquier plato, en todas las cartas.
                        </span>
                    </span>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Categoría</label>
                        {newCat === null ? (
                            <>
                                <select className={inputCls} value={form.categoria_id} onChange={set('categoria_id')}>
                                    {categories.length === 0 && <option value="">Sin categorías</option>}
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.nombre}</option>
                                    ))}
                                </select>
                                <button type="button" onClick={() => setNewCat('')} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand">
                                    <Plus size={14} /> Nueva categoría
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="flex gap-2">
                                    <input autoFocus className={inputCls} placeholder="Ej. Entradas" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
                                    <button type="button" onClick={addCategory} className="rounded-xl bg-brand px-3 text-sm font-semibold text-white">OK</button>
                                    {categories.length > 0 && (
                                        <button type="button" onClick={() => setNewCat(null)} className="rounded-xl px-2 text-sm text-gray-500">✕</button>
                                    )}
                                </div>
                                {categories.length === 0 && (
                                    <p className="mt-1 text-xs text-gray-500">Aún no tienes categorías: crea la primera aquí (ej. Entradas, Bebidas).</p>
                                )}
                            </>
                        )}
                    </div>

                    {!form.es_entrada && (
                        <div>
                            <label className="mb-1 block text-sm font-medium">Precio (S/)</label>
                            <input className={inputCls} type="number" min="0" step="0.10" inputMode="decimal" value={form.precio} onChange={set('precio')} />
                        </div>
                    )}
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">Descripción corta</label>
                    <textarea className={inputCls} rows={3} maxLength={200} value={form.descripcion} onChange={set('descripcion')} />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">Imagen del plato</label>
                    <div
                        onClick={() => fileRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]) }}
                        className="flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-dashed border-brand/40 bg-gray-50 p-4 text-center text-sm text-gray-600 hover:bg-brand/5"
                    >
                        {preview ? (
                            <img src={preview} alt="" className="h-32 w-full rounded-lg object-cover" />
                        ) : (
                            <>
                                <UploadCloud className="text-brand" />
                                <span>Haz clic para cargar o arrastra la imagen</span>
                            </>
                        )}
                        <span className="text-xs text-gray-400">PNG, JPG o WEBP (máx. 5 MB)</span>
                    </div>
                    <input ref={fileRef} type="file" accept={TIPOS.join(',')} hidden onChange={(e) => pickFile(e.target.files[0])} />
                </div>

                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            </form>
        </Modal>
    )
}