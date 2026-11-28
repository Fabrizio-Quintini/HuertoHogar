import { render, screen } from '@testing-library/react';
import { CATEGORIAS } from '../data/productos';
import productoService from '../services/productoService';
import useCategorias from './useCategorias';

function VistaCategorias() {
    const { categorias, cargando } = useCategorias();

    return (
        <div>
            <span>{cargando ? 'cargando' : 'listo'}</span>
            <ul>
                {categorias.map((categoria) => <li key={categoria}>{categoria}</li>)}
            </ul>
        </div>
    );
}

describe('useCategorias', () => {
    it('carga las categorias devueltas por la API', async () => {
        spyOn(productoService, 'listarCategorias').and.returnValue(
            Promise.resolve(['Frutas Frescas', 'Productos Lácteos'])
        );

        render(<VistaCategorias />);

        expect(screen.getByText('cargando')).toBeTruthy();
        expect(await screen.findByText('Productos Lácteos')).toBeTruthy();
        expect(screen.getByText('listo')).toBeTruthy();
    });

    it('usa las categorias iniciales cuando la API no responde', async () => {
        spyOn(productoService, 'listarCategorias').and.returnValue(
            Promise.reject(new Error('sin conexión'))
        );

        render(<VistaCategorias />);

        expect(await screen.findByText('listo')).toBeTruthy();
        expect(screen.getByText(CATEGORIAS[0])).toBeTruthy();
    });
});
