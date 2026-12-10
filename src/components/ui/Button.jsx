import Spinner from './Spinner'

const VARIANTES = {
    primary: 'bg-brand-500 text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600',
    secondary: 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50',
    ghost: 'text-brand-700 hover:bg-brand-50',
}

export default function Button({
    children,
    variant = 'primary',
    loading = false,
    disabled = false,
    type = 'button',
    className = '',
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variant]} ${className}`}
            {...props}
        >
            {loading && <Spinner className="size-4" />}
            {children}
        </button>
    )
}