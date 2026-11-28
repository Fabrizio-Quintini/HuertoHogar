// CRA sustituye `process.env.REACT_APP_API_URL` en el build; Karma ejecuta el
// mismo modulo en el navegador, donde `process` no existe.
const URL_API = typeof process !== 'undefined' && process.env
    ? process.env.REACT_APP_API_URL
    : null;
const API_BASE = (URL_API || 'http://localhost:8080/api').replace(/\/+$/, '');

/**
 * Adapta la respuesta del backend al modelo que ya usa el frontend:
 * { codigo, categoria (string), imagen }. Así el carrito, las tarjetas y los
 * filtros no necesitan conocer los nombres del API.
 */
export function mapearProducto(productoBackend) {
    return {
        codigo: String(productoBackend.id),
        nombre: productoBackend.nombre,
        categoria: productoBackend.categoria?.nombre ?? '',
        descripcion: productoBackend.descripcion ?? '',
        precio: productoBackend.precio,
        stock: productoBackend.stock ?? 0,
        imagen: productoBackend.imagenUrl ?? '',
        unidadMedida: productoBackend.unidadMedida ?? '',
        activo: productoBackend.activo ?? true
    };
}

async function solicitar(ruta, opciones = {}) {
    let respuesta;

    try {
        respuesta = await fetch(`${API_BASE}${ruta}`, {
            method: opciones.method || 'GET',
            headers: { 'Content-Type': 'application/json' },
            body: opciones.body
        });
    } catch (error) {
        throw new Error('No fue posible conectar con el servidor de HuertoHogar');
    }

    if (!respuesta.ok) {
        let mensaje = `Error ${respuesta.status} al consultar la API`;

        try {
            const cuerpo = await respuesta.json();
            if (cuerpo && cuerpo.message) {
                mensaje = cuerpo.message;
            }
        } catch (error) {
            // El servidor no devolvió un cuerpo JSON; se conserva el mensaje genérico.
        }

        throw new Error(mensaje);
    }

    if (respuesta.status === 204) {
        return null;
    }

    return respuesta.json();
}

function aCuerpoBackend(producto, categorias) {
    const categoria = (Array.isArray(categorias) ? categorias : [])
        .find((item) => item.nombre === producto.categoria);

    return {
        nombre: producto.nombre,
        descripcion: producto.descripcion || '',
        precio: Number(producto.precio) || 0,
        stock: Number(producto.stock ?? 0),
        imagenUrl: producto.imagen || '',
        unidadMedida: producto.unidadMedida || 'unidad',
        activo: producto.activo !== false,
        categoriaId: categoria ? categoria.id : null
    };
}

function listarProductos() {
    return solicitar('/productos?activo=true').then((datos) =>
        (Array.isArray(datos) ? datos : []).map(mapearProducto)
    );
}

function listarPorCategoria(categoria) {
    return listarProductos().then((productos) =>
        productos.filter((producto) => producto.categoria === categoria)
    );
}

function obtenerProducto(codigo) {
    return solicitar(`/productos/${encodeURIComponent(codigo)}`).then(mapearProducto);
}

function listarCategorias() {
    return solicitar('/categorias').then((datos) =>
        (Array.isArray(datos) ? datos : []).map((categoria) => categoria.nombre ?? categoria)
    );
}

async function crearProducto(producto) {
    const categorias = await solicitar('/categorias');
    const creado = await solicitar('/productos', {
        method: 'POST',
        body: JSON.stringify(aCuerpoBackend(producto, categorias))
    });

    return mapearProducto(creado);
}

async function actualizarProducto(codigo, cambios) {
    const [productoActual, categorias] = await Promise.all([
        obtenerProducto(codigo),
        solicitar('/categorias')
    ]);
    const fusionado = { ...productoActual, ...cambios };
    const actualizado = await solicitar(`/productos/${encodeURIComponent(codigo)}`, {
        method: 'PUT',
        body: JSON.stringify(aCuerpoBackend(fusionado, categorias))
    });

    return mapearProducto(actualizado);
}

function eliminarProducto(codigo) {
    return solicitar(`/productos/${encodeURIComponent(codigo)}`, { method: 'DELETE' })
        .then(() => true);
}

// El backend es la fuente de verdad: "reiniciar" significa volver a consultarlo.
function reiniciarDatos() {
    return listarProductos();
}

export const productoService = {
    listarProductos,
    listarPorCategoria,
    obtenerProducto,
    listarCategorias,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    reiniciarDatos
};

export default productoService;
