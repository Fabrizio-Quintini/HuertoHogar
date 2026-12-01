const API_BASE = 'http://localhost:8080/api';
export const CLAVE_SESION = 'hh_sesion';

function obtenerSesion() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null');
    } catch {
        return null;
    }
}

function obtenerHeaders(conAuth = false) {
    const headers = { 'Content-Type': 'application/json' };
    if (conAuth) {
        const sesion = obtenerSesion();
        if (sesion?.token) {
            headers.Authorization = `Bearer ${sesion.token}`;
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
        categoriaId: item?.categoria?.id ?? null,
        categoria: typeof item?.categoria === 'object' && item?.categoria !== null
            ? item.categoria.nombre || ''
            : item?.categoria || ''
    };
}

async function solicitar(url, opciones = {}, { requiereAuth = false } = {}) {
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

    if (respuesta.status === 401 && requiereAuth) {
        localStorage.removeItem(CLAVE_SESION);
        throw new Error('Tu sesión expiró o no es válida. Inicia sesión nuevamente.');
    }

    if (respuesta.status === 403) {
        throw new Error(datos?.message || 'No tienes permisos para realizar esta acción.');
    }

    if (!respuesta.ok) {
        throw new Error(datos?.message || `Error en el servidor (${respuesta.status})`);
    }

    return datos;
}

function construirPayload(producto, categoriaId) {
    const idCategoria = Number(categoriaId ?? producto.categoriaId);
    return {
        nombre: (producto.nombre || '').trim(),
        descripcion: (producto.descripcion || '').trim(),
        precio: Number(producto.precio),
        stock: Number.isFinite(Number(producto.stock)) ? Number(producto.stock) : 0,
        imagenUrl: (producto.imagenUrl || producto.imagen || '').trim(),
        unidadMedida: (producto.unidadMedida || 'unidad').trim(),
        activo: producto.activo !== undefined ? Boolean(producto.activo) : true,
        categoriaId: Number.isFinite(idCategoria) ? idCategoria : null
    };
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
    return Array.isArray(datos) ? datos : [];
}

async function crearProducto(producto) {
    let categoriaId = producto.categoriaId;
    if (!categoriaId) {
        const categorias = await listarCategorias();
        const encontrada = categorias.find((c) => c.nombre === producto.categoria);
        categoriaId = encontrada?.id;
    }

    const payload = construirPayload(producto, categoriaId);
    const creado = await solicitar(`${API_BASE}/productos`, {
        method: 'POST',
        headers: obtenerHeaders(true),
        body: JSON.stringify(payload)
    }, { requiereAuth: true });

    return mapearProducto(creado);
}

async function actualizarProducto(codigo, cambios) {
    const actual = await obtenerProducto(codigo);
    const combinado = { ...actual, ...cambios };

    let categoriaId = combinado.categoriaId;
    if (!categoriaId && combinado.categoria) {
        const categorias = await listarCategorias();
        const encontrada = categorias.find((c) => c.nombre === combinado.categoria);
        categoriaId = encontrada?.id;
    }

    const payload = construirPayload(combinado, categoriaId);
    const actualizado = await solicitar(`${API_BASE}/productos/${codigo}`, {
        method: 'PUT',
        headers: obtenerHeaders(true),
        body: JSON.stringify(payload)
    }, { requiereAuth: true });
    return mapearProducto(actualizado);
}

async function eliminarProducto(codigo) {
    await solicitar(`${API_BASE}/productos/${codigo}`, {
        method: 'DELETE',
        headers: obtenerHeaders(true)
    }, { requiereAuth: true });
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
