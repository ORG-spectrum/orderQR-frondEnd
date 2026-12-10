import { useRef } from 'react'
import { ImageIcon } from 'lucide-react'

export default function IdentityCard({ name, logoUrl, portadaUrl, uploading, onPick }) {
    const logoRef = useRef(null)
    const coverRef = useRef(null)

    return (
        <section className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold"><ImageIcon size={20} className="text-brand-dark" /> Identidad visual</h2>
            <div className="grid gap-6 md:grid-cols-[auto_1fr]">
                <div>
                    <p className="mb-2 text-xs text-gray-500">Logotipo circular</p>
                    <div className="flex items-center gap-4">
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-brand/30 bg-gray-100 text-3xl font-bold text-brand-dark">
                            {logoUrl ? <img src={logoUrl} alt="" className="h-full w-full object-cover" /> : (name?.[0]?.toUpperCase() ?? '?')}
                        </div>
                        <button
                            type="button"
                            onClick={() => logoRef.current?.click()}
                            disabled={uploading === 'logo'}
                            className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200 disabled:opacity-60"
                        >
                            {uploading === 'logo' ? 'Subiendo…' : 'Cambiar logo'}
                        </button>
                        <input ref={logoRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => onPick('logo', e.target.files[0])} />
                    </div>
                </div>

                <div>
                    <p className="mb-2 text-xs text-gray-500">Portada opcional del local</p>
                    <div className="relative h-32 overflow-hidden rounded-xl bg-gray-100 md:h-36">
                        {portadaUrl && <img src={portadaUrl} alt="" className="h-full w-full object-cover" />}
                        <button
                            type="button"
                            onClick={() => coverRef.current?.click()}
                            disabled={uploading === 'portada'}
                            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 px-4 py-2 text-sm font-medium shadow hover:bg-white disabled:opacity-60"
                        >
                            {uploading === 'portada' ? 'Subiendo…' : 'Actualizar portada'}
                        </button>
                        <input ref={coverRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => onPick('portada', e.target.files[0])} />
                    </div>
                </div>
            </div>
        </section>
    )
}