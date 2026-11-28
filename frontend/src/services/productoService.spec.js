import productoService, { mapearProducto } from './productoService';

const PRODUCTO_BACKEND = {
    id: 1,
    nombre: 'Manzanas Fuji',
    descripcion: 'Manzanas Fuji crujientes',
    precio: 1500,
    stock: 20,
    imagenUrl: '/img/MANZANA-FUJI.jpg',
    unidadMedida: 'kg',
    activo: true,
    categoria: { id: 1, nombre: 'Frutas Frescas' }
};

function responder(datos, opciones = {}) {
    return Promise.resolve({
        ok: opciones.ok !== false,
        status: opciones.status || 200,
        json: () => Promise.resolve(datos)
    });
}

describe('productoService (API REST)', () => {
    beforeEach(() => {
        spyOn(window, 'fetch').and.returnValue(responder([PRODUCTO_BACKEND]));
    });

    it('pide los productos activos y los adapta al modelo del frontend', async () => {
        const productos = await productoService.listarProductos();

        expect(window.fetch.calls.mostRecent().args[0]).toContain('/productos?activo=true');
        expect(productos.length).toBe(1);
        expect(productos[0].codigo).toBe('1');
        expect(productos[0].categoria).toBe('Frutas Frescas');
        expect(productos[0].imagen).toBe('/img/MANZANA-FUJI.jpg');
        expect(productos[0].stock).toBe(20);
    });

    it('obtiene un producto por su codigo', async () => {
        window.fetch.and.returnValue(responder(PRODUCTO_BACKEND));

        const producto = await productoService.obtenerProducto('1');

        expect(window.fetch.calls.mostRecent().args[0]).toContain('/productos/1');
        expect(producto.nombre).toBe('Manzanas Fuji');
    });

    it('filtra por categoria sobre los productos de la API', async () => {
        const frutas = await productoService.listarPorCategoria('Frutas Frescas');
        const lacteos = await productoService.listarPorCategoria('Categoria Inventada');

        expect(frutas.length).toBe(1);
        expect(lacteos).toEqual([]);
    });

    it('lista las categorias como nombres', async () => {
        window.fetch.and.returnValue(responder([
            { id: 1, nombre: 'Frutas Frescas' },
            { id: 2, nombre: 'Verduras Orgánicas' }
        ]));

        const categorias = await productoService.listarCategorias();

        expect(categorias).toEqual(['Frutas Frescas', 'Verduras Orgánicas']);
    });

    it('propaga el mensaje de error del servidor', async () => {
        window.fetch.and.returnValue(responder(
            { message: 'Producto no encontrado con id 99' },
            { ok: false, status: 404 }
        ));

        await expectAsync(productoService.obtenerProducto('99'))
            .toBeRejectedWithError('Producto no encontrado con id 99');
    });

    it('avisa cuando no hay conexion con el servidor', async () => {
        window.fetch.and.returnValue(Promise.reject(new Error('NetworkError')));

        await expectAsync(productoService.listarProductos())
            .toBeRejectedWithError('No fue posible conectar con el servidor de HuertoHogar');
    });

    it('crea un producto enviando el categoriaId que espera el backend', async () => {
        window.fetch.and.callFake((url) => {
            if (url.includes('/categorias')) {
                return responder([{ id: 1, nombre: 'Frutas Frescas' }]);
            }
            return responder(PRODUCTO_BACKEND);
        });

        await productoService.crearProducto({
            nombre: 'Manzanas Fuji',
            categoria: 'Frutas Frescas',
            precio: 1500
        });

        const opciones = window.fetch.calls.mostRecent().args[1];
        expect(opciones.method).toBe('POST');
        expect(JSON.parse(opciones.body).categoriaId).toBe(1);
    });

    it('elimina un producto con DELETE', async () => {
        window.fetch.and.returnValue(responder(null, { status: 204 }));

        const resultado = await productoService.eliminarProducto('1');

        expect(window.fetch.calls.mostRecent().args[1].method).toBe('DELETE');
        expect(resultado).toBe(true);
    });

    it('reinicia los datos consultando de nuevo la API', async () => {
        const productos = await productoService.reiniciarDatos();

        expect(productos[0].codigo).toBe('1');
    });

    it('adapta un producto con valores ausentes sin fallar', () => {
        const adaptado = mapearProducto({ id: 7, nombre: 'Prueba', precio: 10 });

        expect(adaptado.categoria).toBe('');
        expect(adaptado.imagen).toBe('');
        expect(adaptado.stock).toBe(0);
        expect(adaptado.activo).toBe(true);
    });
});
