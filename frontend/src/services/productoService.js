import productosIniciales from '../data/productos';

export const CLAVE_PRODUCTOS = 'hh_productos';
const API_PRODUCTOS = 'http://localhost:8080/api/productos';

function obtenerHeadersAuth() {
    try {
        const sesion = JSON.parse(localStorage.getItem('hh_sesion') || 'null');
        return {
            'Content-Type': 'application/json',
            ...(sesion?.token ? { Authorization: `Bearer ${sesion.token}` } : {})
        };
    } catch {
        return { 'Content-Type': 'application/json' };
    }
}

function leerLocal() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS) || 'null');
        return Array.isArray(datos) ? datos : [...productosIniciales];
    } catch {
        return [...productosIniciales];
    }
}

function guardarLocal(lista) {
    localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(lista));
    return lista;
}

async function listarProductos() {
    try {
        const res = await fetch(API_PRODUCTOS);
        if (!res.ok) throw new Error('Error al listar productos');
        return await res.json();
    } catch {
        return leerLocal();
    }
}

async function listarPorCategoria(categoria) {
    const productos = await listarProductos();
    return productos.filter((p) => p.categoria === categoria);
}

async function crearProducto(producto) {
    try {
        const res = await fetch(API_PRODUCTOS, {
            method: 'POST',
            headers: obtenerHeadersAuth(),
            body: JSON.stringify(producto)
        });
        if (!res.ok) throw new Error('No autorizado o datos inválidos');
        return await res.json();
    } catch (error) {
        if (error.name === 'TypeError') {
            const actuales = leerLocal();
            guardarLocal([...actuales, { ...producto }]);
            return producto;
        }
        throw error;
    }
}

async function actualizarProducto(codigo, cambios) {
    try {
        const res = await fetch(`${API_PRODUCTOS}/${codigo}`, {
            method: 'PUT',
            headers: obtenerHeadersAuth(),
            body: JSON.stringify(cambios)
        });
        if (!res.ok) throw new Error('No autorizado al actualizar');
        return await res.json();
    } catch (error) {
        if (error.name === 'TypeError') {
            const actualizados = leerLocal().map((p) =>
                p.codigo === codigo ? { ...p, ...cambios } : p
            );
            return guardarLocal(actualizados);
        }
        throw error;
    }
}

async function eliminarProducto(codigo) {
    try {
        const res = await fetch(`${API_PRODUCTOS}/${codigo}`, {
            method: 'DELETE',
            headers: obtenerHeadersAuth()
        });
        if (!res.ok) throw new Error('No autorizado al eliminar');
    } catch (error) {
        if (error.name === 'TypeError') {
            const restantes = leerLocal().filter((p) => p.codigo !== codigo);
            guardarLocal(restantes);
            return;
        }
        throw error;
    }
}

function reiniciarDatos() {
    return guardarLocal([...productosIniciales]);
}

export const productoService = {
    listarProductos,
    listarPorCategoria,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    reiniciarDatos
};

export default productoService;