import { api } from '@/lib/axiosClient'
import { supabase } from '@/lib/supabaseClient'

const REP = { Prefer: 'return=representation' }

/* ---------- Categorías ---------- */

// Solo activas (para el formulario de productos y la vista cliente)
export async function listCategories(storeId) {
    const { data } = await api.get('/categorias', {
        params: { select: '*', tienda_id: `eq.${storeId}`, activa: 'eq.true', order: 'orden.asc,nombre.asc' },
    })
    return data
}

// Todas, incluidas las desactivadas (para la página de Categorías)
export async function listAllCategories(storeId) {
    const { data } = await api.get('/categorias', {
        params: { select: '*', tienda_id: `eq.${storeId}`, order: 'orden.asc,nombre.asc' },
    })
    return data
}

export async function createCategory(storeId, nombre, orden = 0) {
    const { data } = await api.post('/categorias', { tienda_id: storeId, nombre, orden }, { headers: REP })
    return data[0]
}

export async function updateCategory(id, patch) {
    await api.patch('/categorias', patch, { params: { id: `eq.${id}` } })
}

export async function deleteCategory(id) {
    await api.delete('/categorias', { params: { id: `eq.${id}` } })
}

// { [categoria_id]: cantidad de productos activos }
export async function countProductsByCategory(storeId) {
    const { data } = await api.get('/productos', {
        params: { select: 'categoria_id', tienda_id: `eq.${storeId}`, activo: 'eq.true' },
    })
    return data.reduce((acc, p) => ({ ...acc, [p.categoria_id]: (acc[p.categoria_id] ?? 0) + 1 }), {})
}

/* ---------- Productos ---------- */

export async function listProducts(storeId) {
    const { data } = await api.get('/productos', {
        params: {
            select: '*,categoria:categorias(id,nombre)',
            tienda_id: `eq.${storeId}`,
            activo: 'eq.true',
            order: 'created_at.desc',
        },
    })
    return data
}

// Crea el producto, o lo edita si trae id. Devuelve el id.
export async function saveProduct(storeId, product) {
    const body = {
        categoria_id: product.categoria_id,
        nombre: product.nombre,
        descripcion: product.descripcion,
        es_entrada: Boolean(product.es_entrada),
        precio: product.es_entrada ? 0 : product.precio,
        imagen_url: product.imagen_url,
    }
    if (product.id) {
        await api.patch('/productos', body, { params: { id: `eq.${product.id}` } })
        return product.id
    }
    const { data } = await api.post('/productos', { ...body, tienda_id: storeId }, { headers: REP })
    return data[0].id
}

export async function setProductAvailable(id, disponible) {
    await api.patch('/productos', { disponible }, { params: { id: `eq.${id}` } })
}

// Borrado lógico: deja de aparecer en todas las cartas
export async function deleteProduct(id) {
    await api.patch('/productos', { activo: false }, { params: { id: `eq.${id}` } })
}

export async function uploadProductImage(storeId, file) {
    const ext = file.name.split('.').pop().toLowerCase()
    const path = `${storeId}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage
        .from('imagenes-productos')
        .upload(path, file, { contentType: file.type })
    if (error) throw error
    return supabase.storage.from('imagenes-productos').getPublicUrl(path).data.publicUrl
}

// Solo las cartas activas del local
export async function listActiveMenus(storeId) {
    const { data } = await api.get('/cartas_estado', {
        params: { select: '*', tienda_id: `eq.${storeId}`, activa: 'eq.true', order: 'nombre.asc' },
    })
    return data
}