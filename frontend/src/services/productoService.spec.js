const API_BASE = 'http://localhost:8080/api';

function obtenerHeaders(conAuth = false) {
    const headers = { 'Content-Type': 'application/json' };
    if (conAuth) {
        try {
            const sesion = JSON.parse(localStorage.getItem('hh_sesion') || 'null');
            if (sesion?.token) {
                headers.Authorization = `Bearer ${sesion.token}`;
            }
        } catch {
            // Sin sesión guardada
        }
    }
    return headers;
}

export function mapearProducto(item) {
    return {
        codigo: item?.id != null ? String(item.id) : '',
        nombre: item?.nombre || '',
        descripcion: item?.descripcion || '',
        precio: item?.precio ?? 0,
        stock: item?.stock ?? 0,
        imagen: item?.imagenUrl || item?.imagen || '',
        unidadMedida: item?.unidadMedida || '',
        activo: item?.activo !== undefined ? item.activo : true,
        categoria: typeof item?.categoria === 'object' && item?.categoria !== null
            ? item.categoria.nombre || ''
            : item?.categoria || ''
    };
}

async function solicitar(url, opciones = {}) {
    let respuesta;
    try {
        respuesta = await fetch(url, opciones);
    } catch {
        throw new Error('No fue posible conectar con el servidor de HuertoHogar');
    }

    if (respuesta.status === 204) {
        return null;
    }

    let datos = null;
    try {
        datos = await respuesta.json();
    } catch {
        datos = null;
    }

    if (!respuesta.ok) {
        throw new Error(datos?.message || `Error en el servidor (${respuesta.status})`);
    }

    return datos;
}

async function listarProductos() {
    const datos = await solicitar(`${API_BASE}/productos?activo=true`);
    return Array.isArray(datos) ? datos.map(mapearProducto) : [];
}

async function obtenerProducto(codigo) {
    const dato = await solicitar(`${API_BASE}/productos/${codigo}`);
    return mapearProducto(dato);
}

async function listarPorCategoria(categoria) {
    const productos = await listarProductos();
    return productos.filter((p) => p.categoria === categoria);
}

async function listarCategorias() {
    const datos = await solicitar(`${API_BASE}/categorias`);
    return Array.isArray(datos) ? datos.map((c) => c.nombre) : [];
}

async function crearProducto(producto) {
    const categorias = await solicitar(`${API_BASE}/categorias`);
    const encontrada = Array.isArray(categorias)
        ? categorias.find((c) => c.nombre === producto.categoria)
        : null;

    const payload = {
        nombre: producto.nombre,
        descripcion: producto.descripcion || '',
        precio: Number(producto.precio),
        stock: producto.stock ?? 10,
        imagenUrl: producto.imagen || '',
        activo: true,
        categoriaId: encontrada ? encontrada.id : null
    };

    const creado = await solicitar(`${API_BASE}/productos`, {
        method: 'POST',
        headers: obtenerHeaders(true),
        body: JSON.stringify(payload)
    });

    return mapearProducto(creado);
}

async function actualizarProducto(codigo, cambios) {
    const actualizado = await solicitar(`${API_BASE}/productos/${codigo}`, {
        method: 'PUT',
        headers: obtenerHeaders(true),
        body: JSON.stringify(cambios)
    });
    return mapearProducto(actualizado);
}

async function eliminarProducto(codigo) {
    await solicitar(`${API_BASE}/productos/${codigo}`, {
        method: 'DELETE',
        headers: obtenerHeaders(true)
    });
    return true;
}

async function reiniciarDatos() {
    return listarProductos();
}

export const productoService = {
    listarProductos,
    obtenerProducto,
    listarPorCategoria,
    listarCategorias,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    reiniciarDatos
};

export default productoService;