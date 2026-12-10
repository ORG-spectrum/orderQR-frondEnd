const TONES = { brand: 'bg-brand', green: 'bg-emerald-500' }

export default function Switch({ checked, onChange, disabled, label, tone = 'brand' }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${checked ? TONES[tone] : 'bg-gray-300'
                }`}
        >
            <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
            />
        </button>
    )
}