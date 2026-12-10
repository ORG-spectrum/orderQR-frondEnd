const HORARIO = {
    lun: { abre: '08:00', cierra: '22:00' },
    mar: { abre: '08:00', cierra: '22:00' },
    mie: { abre: '08:00', cierra: '22:00' },
    jue: { abre: '08:00', cierra: '22:00' },
    vie: { abre: '08:00', cierra: '23:00' },
    sab: { abre: '09:00', cierra: '23:00' },
    dom: { abre: '09:00', cierra: '17:00' },
}


export const usuariosMock = [
    {
        id: 'u-admin',
        email: 'admin@orderqr.com',
        password: '12345678',
        nombre: 'Carlos Mendoza',
        rol: 'admin',
        tiendaId: 't-1',
        tienda: { nombre: 'Café Demo', slug: 'demo-cafe', tipo: 'cafeteria', logo_url: null, horario: HORARIO },
    },
    {
        id: 'u-mesero',
        email: 'mesero@orderqr.com',
        password: '12345678',
        nombre: 'Ana Torres',
        rol: 'mesero',
        tiendaId: 't-1',
        tienda: { nombre: 'Café Demo', slug: 'demo-cafe', tipo: 'cafeteria', logo_url: null, horario: HORARIO },
    },
    {
        id: 'u-cocina',
        email: 'cocina@orderqr.com',
        password: '12345678',
        nombre: 'Luis Ramos',
        rol: 'cocina',
        tiendaId: 't-1',
        tienda: { nombre: 'Café Demo', slug: 'demo-cafe', tipo: 'cafeteria', logo_url: null, horario: HORARIO },
    },
]