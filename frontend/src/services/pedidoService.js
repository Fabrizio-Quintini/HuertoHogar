const API_BASE = 'http://localhost:8080/api';
const CLAVE_SESION = 'hh_sesion';

function obtenerHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    try {
        const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null');
        if (sesion?.token) {
            headers.Authorization = `Bearer ${sesion.token}`;
        }
    } catch {
        // sin sesión
    }
    return headers;
}

async function solicitar(url, opciones = {}) {
    let respuesta;
    try {
        respuesta = await fetch(url, { ...opciones, headers: obtenerHeaders() });
    } catch {
        throw new Error('No fue posible conectar con el servidor de HuertoHogar');
    }

    if (respuesta.status === 204) return null;

    let datos = null;
    try { datos = await respuesta.json(); } catch { datos = null; }

    if (respuesta.status === 401) {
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

export async function crearPedido(items) {
    const pedido = {
        detalles: items.map((item) => ({
            productoId: Number(item.codigo),
            cantidad: Number(item.cantidad)
        }))
    };
    return solicitar(`${API_BASE}/pedidos`, {
        method: 'POST',
        body: JSON.stringify(pedido)
    });
}

export async function listarMisPedidos() {
    const datos = await solicitar(`${API_BASE}/pedidos`);
    return Array.isArray(datos) ? datos : [];
}

export const pedidoService = { crearPedido, listarMisPedidos };
export default pedidoService;
