import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TarjetaProducto from './TarjetaProducto';
import { formatearPrecio } from '../utils/formato';

const producto = {
    codigo: 'FR001',
    nombre: 'Manzanas Fuji',
    categoria: 'Frutas Frescas',
    precio: 1500
};

function renderTarjeta(onAgregar) {
    return render(
        <MemoryRouter>
            <TarjetaProducto producto={producto} onAgregar={onAgregar} />
        </MemoryRouter>
    );
}

describe('TarjetaProducto', () => {
    it('muestra nombre, categoria y precio recibidos por props', () => {
        renderTarjeta(() => {});

        expect(screen.getByText('Manzanas Fuji')).toBeTruthy();
        expect(screen.getByText('Frutas Frescas')).toBeTruthy();
        expect(screen.getByText(formatearPrecio(producto.precio))).toBeTruthy();
    });

    it('enlaza al detalle del producto', () => {
        renderTarjeta(() => {});

        const enlaces = screen.getAllByRole('link', { name: 'Manzanas Fuji' });
        expect(enlaces[0].getAttribute('href')).toBe('/productos/FR001');
    });

    it('entrega el producto al callback onAgregar cuando se hace clic', () => {
        const spyAgregar = jasmine.createSpy('agregar');

        renderTarjeta(spyAgregar);
        fireEvent.click(screen.getByRole('button', { name: 'Agregar' }));

        expect(spyAgregar).toHaveBeenCalledWith(producto);
    });
});
