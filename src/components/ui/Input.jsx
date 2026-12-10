import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function Input({
    label,
    error,
    hint,
    icon,
    prefix,
    type = 'text',
    className = '',
    ...props
}) {
    const id = useId()
    const [visible, setVisible] = useState(false)
    const esPassword = type === 'password'

    return (
        <div className={className}>
            {label && (
                <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-800">
                    {label}
                </label>
            )}
            <div
                className={`flex items-center overflow-hidden rounded-xl border bg-white transition focus-within:ring-2 ${error
                        ? 'border-red-500 focus-within:ring-red-500/20'
                        : 'border-stone-300 focus-within:border-brand-500 focus-within:ring-brand-500/20'
                    }`}
            >
                {prefix && (
                    <span className="flex min-h-12 items-center border-r border-stone-300 bg-stone-100 px-3 text-sm text-stone-600">
                        {prefix}
                    </span>
                )}
                {icon && <span className="pl-3 text-stone-400">{icon}</span>}
                <input
                    id={id}
                    type={esPassword && visible ? 'text' : type}
                    aria-invalid={Boolean(error)}
                    className="min-h-12 w-full bg-transparent px-3 text-base outline-none placeholder:text-stone-400"
                    {...props}
                />
                {esPassword && (
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="px-3 text-stone-500 hover:text-stone-800"
                    >
                        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                )}
            </div>
            {error ? (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            ) : hint ? (
                <p className="mt-1 text-sm text-stone-500">{hint}</p>
            ) : null}
        </div>
    )
}