import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import productoService from '../services/productoService';
import Inicio from './Inicio';

const CATALOGO = [
    { codigo: '1', nombre: 'Manzanas Fuji', categoria: 'Frutas Frescas', precio: 1500, imagen: '/img/a.jpg' },
    { codigo: '2', nombre: 'Naranjas Valencia', categoria: 'Frutas Frescas', precio: 1200, imagen: '/img/b.jpg' },
    { codigo: '3', nombre: 'Plátanos Cavendish', categoria: 'Frutas Frescas', precio: 990, imagen: '/img/c.jpg' },
    { codigo: '4', nombre: 'Miel Orgánica', categoria: 'Productos Orgánicos', precio: 4500, imagen: '/img/d.jpg' }
];

function renderInicio() {
    return render(
        <MemoryRouter>
            <Inicio />
        </MemoryRouter>
    );
}

describe('Pagina Inicio', () => {
    it('muestra solo los tres primeros productos de la API como destacados', async () => {
        spyOn(productoService, 'listarProductos').and.returnValue(Promise.resolve(CATALOGO));

        renderInicio();

        expect(await screen.findByText('Manzanas Fuji')).toBeTruthy();
        expect(screen.getByText('Plátanos Cavendish')).toBeTruthy();
        expect(screen.queryByText('Miel Orgánica')).toBeNull();
        expect(document.querySelectorAll('.tarjeta-producto').length).toBe(3);
    });

    it('informa cuando la API no responde', async () => {
        spyOn(productoService, 'listarProductos').and.returnValue(
            Promise.reject(new Error('No fue posible cargar los productos'))
        );

        renderInicio();

        expect(await screen.findByText('No fue posible cargar los productos')).toBeTruthy();
    });
});
