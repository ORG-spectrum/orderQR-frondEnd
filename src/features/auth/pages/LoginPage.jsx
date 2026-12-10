import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Lock, Mail } from 'lucide-react'
import AuthLayout from '@/layouts/AuthLayout'
import Logo from '@/components/common/Logo'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { USE_MOCKS } from '../../../lib/config'
import { esEmailValido } from '@/utils/validators'
import BenefitsPanel from '../components/BenefitsPanel'

export default function LoginPage() {
    const { login } = useAuth()
    const [form, setForm] = useState({ email: '', password: '' })
    const [errores, setErrores] = useState({})
    const [errorGeneral, setErrorGeneral] = useState('')
    const [enviando, setEnviando] = useState(false)


    const cambiar = (campo) => (e) => {
        setForm((f) => ({ ...f, [campo]: e.target.value }))
        setErrores((er) => ({ ...er, [campo]: undefined }))
        setErrorGeneral('')
    }

    const enviar = async (e) => {
        e.preventDefault()
        const nuevos = {}
        if (!esEmailValido(form.email)) nuevos.email = 'Ingresa un correo válido'
        if (!form.password) nuevos.password = 'Ingresa tu contraseña'
        setErrores(nuevos)
        if (Object.keys(nuevos).length > 0) return

        setEnviando(true)
        try {
            await login(form.email.trim(), form.password)
        } catch (err) {
            setErrorGeneral(err.message)
            setEnviando(false)
        }
    }

    return (
        <AuthLayout panel={<BenefitsPanel />}>
            <div className="mb-10">
                <Logo />
            </div>
            <h1 className="text-3xl font-bold text-stone-900">Portal de Personal</h1>
            <p className="mt-2 text-stone-600">
                Inicia sesión para gestionar pedidos y mesas.
            </p>

            <form onSubmit={enviar} noValidate className="mt-8 space-y-5">
                <Input
                    label="Correo electrónico"
                    type="email"
                    autoComplete="email"
                    placeholder="personal@orderqr.com"
                    icon={<Mail size={20} />}
                    value={form.email}
                    onChange={cambiar('email')}
                    error={errores.email}
                />
                <Input
                    label="Contraseña"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    icon={<Lock size={20} />}
                    value={form.password}
                    onChange={cambiar('password')}
                    error={errores.password}
                />

                {errorGeneral && (
                    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                        {errorGeneral}
                    </p>
                )}

                <Button type="submit" loading={enviando} className="w-full">
                    Ingresar <ArrowRight size={18} />
                </Button>
            </form>

            {USE_MOCKS && (
                <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Modo de prueba: admin@orderqr.com, mesero@orderqr.com o cocina@orderqr.com, con la contraseña 12345678.
                </p>
            )}

            <p className="mt-8 text-center text-sm text-stone-600">
                ¿Aún no tienes tienda?{' '}
                <Link to="/registro" className="font-semibold text-brand-700 hover:underline">
                    Regístrala
                </Link>
            </p>
        </AuthLayout>
    )
}