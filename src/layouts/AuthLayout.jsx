export default function AuthLayout({ children, panel }) {
    return (
        <div className="grid min-h-screen bg-white lg:grid-cols-2">
            <main className="flex px-6 py-8 sm:px-12 lg:px-20">
                <div className="mx-auto flex w-full max-w-md flex-col justify-center">{children}</div>
            </main>
            <aside className="relative hidden lg:block">
                <img
                    src="/images/restaurante.jpg"
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30" />
                <div className="relative flex h-full flex-col justify-between p-12 text-white">
                    {panel}
                </div>
            </aside>
        </div>
    )
}