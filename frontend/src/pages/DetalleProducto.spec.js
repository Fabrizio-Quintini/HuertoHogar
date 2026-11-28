import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import { CarritoProvider, CLAVE_CARRITO } from '../context/CarritoContext';
import productoService from '../services/productoService';
import DetalleProducto from './DetalleProducto';

const PRODUCTO = {
    codigo: '1',
    nombre: 'Manzanas Fuji',
    categoria: 'Frutas Frescas',
    descripcion: 'Manzanas Fuji crujientes',
    precio: 1500,
    stock: 20,
    imagen: '/img/MANZANA-FUJI.jpg',
    unidadMedida: 'kg'
};

function renderDetalle() {
    return render(
        <MemoryRouter initialEntries={['/productos/1']}>
            <CarritoProvider>
                <Route path="/productos/:codigo">
                    <DetalleProducto />
                </Route>
            </CarritoProvider>
        </MemoryRouter>
    );
}

describe('Pagina DetalleProducto', () => {
    it('muestra el producto solicitado', async () => {
        spyOn(productoService, 'obtenerProducto').and.returnValue(Promise.resolve(PRODUCTO));

        renderDetalle();

        expect(screen.getByText('Cargando producto...')).toBeTruthy();
        expect(await screen.findByText('Manzanas Fuji')).toBeTruthy();
        expect(productoService.obtenerProducto).toHaveBeenCalledWith('1');
        expect(screen.getByText('20 kg disponibles')).toBeTruthy();
    });

    it('muestra el error cuando el producto no existe', async () => {
        spyOn(productoService, 'obtenerProducto').and.returnValue(
            Promise.reject(new Error('Producto no encontrado con id 99'))
        );

        renderDetalle();

        expect(await screen.findByText('Producto no encontrado con id 99')).toBeTruthy();
        expect(screen.getByText('Volver al catálogo')).toBeTruthy();
    });

    it('agrega el producto al carrito', async () => {
        spyOn(productoService, 'obtenerProducto').and.returnValue(Promise.resolve(PRODUCTO));

        renderDetalle();
        await screen.findByText('Manzanas Fuji');
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

        expect(JSON.parse(localStorage.getItem(CLAVE_CARRITO)).length).toBe(1);
    });
});
