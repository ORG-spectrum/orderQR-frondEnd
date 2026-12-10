import { Link } from 'react-router-dom'

export default function NotFoundPage() {
    return (
        <div className="grid min-h-screen place-items-center px-6 text-center">
            <div>
                <p className="text-5xl font-extrabold text-brand-500">404</p>
                <h1 className="mt-2 text-2xl font-bold">Esta página no existe</h1>
                <Link to="/login" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
                    Ir al inicio
                </Link>
            </div>
        </div>
    )
}