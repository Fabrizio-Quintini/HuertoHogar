import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import RutaAdmin from '../components/RutaAdmin';
import { CATEGORIAS } from '../data/productos';
import Navbar from '../organisms/Navbar';
import AdminProductos from '../pages/AdminProductos';
import Login from '../pages/Login';
import Registro from '../pages/Registro';
import productoService from '../services/productoService';
import { AuthProvider, useAuth } from './AuthContext';
import { CarritoProvider } from './CarritoContext';

function ConsumidorAuth() {
    const { sesion, estaAutenticado, esAdmin, login, registrar, logout } = useAuth();

    return (
        <div>
            <span data-testid="auth">{estaAutenticado ? 'si' : 'no'}</span>
            <span data-testid="admin">{esAdmin ? 'si' : 'no'}</span>
            <span data-testid="nombre">{sesion?.nombre || ''}</span>
            <button onClick={() => login('admin@huertohogar.cl', 'admin123')}>LoginDemo</button>
            <button onClick={() => registrar({ nombre: 'Ana', apellido: 'Pérez', email: 'ana@test.cl', contrasena: '123456' })}>
                RegistrarDemo
            </button>
            <button onClick={logout}>Salir</button>
        </div>
    );
}

describe('AuthContext, Login, Registro, AdminProductos y RutaAdmin', () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(window, 'fetch').and.callFake((url, opts = {}) => {
            if (url.includes('/registro')) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        token: 'token-cliente',
                        nombre: 'Ana',
                        email: 'ana@test.cl',
                        rol: 'ROLE_CLIENTE'
                    })
                });
            }
            if (url.includes('/login')) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        token: 'token-admin',
                        nombre: 'Administrador',
                        email: 'admin@huertohogar.cl',
                        rol: 'ROLE_ADMIN'
                    })
                });
            }
            if (url.includes('/categorias')) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve([{ id: 1, nombre: CATEGORIAS[0] }])
                });
            }
            if (url.includes('/productos') && opts.method === 'POST') {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        id: 10,
                        nombre: 'Frutillas Orgánicas',
                        precio: 2500,
                        categoria: { id: 1, nombre: CATEGORIAS[0] }
                    })
                });
            }
            if (url.includes('/productos') && opts.method === 'PUT') {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        id: 1,
                        nombre: 'Manzanas Fuji',
                        precio: 1800,
                        categoria: { id: 1, nombre: CATEGORIAS[0] }
                    })
                });
            }
            if (url.includes('/productos') && opts.method === 'DELETE') {
                return Promise.resolve({ ok: true, status: 204 });
            }
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve([
                    {
                        id: 1,
                        nombre: 'Manzanas Fuji',
                        precio: 1500,
                        stock: 10,
                        activo: true,
                        categoria: { id: 1, nombre: CATEGORIAS[0] }
                    }
                ])
            });
        });
    });

    it('gestiona login, logout y registro en AuthContext', async () => {
        render(
            <AuthProvider>
                <ConsumidorAuth />
            </AuthProvider>
        );

        expect(screen.getByTestId('auth').textContent).toBe('no');

        await act(async () => {
            fireEvent.click(screen.getByText('LoginDemo'));
        });

        expect(screen.getByTestId('auth').textContent).toBe('si');
        expect(screen.getByTestId('admin').textContent).toBe('si');
        expect(screen.getByTestId('nombre').textContent).toBe('Administrador');

        act(() => {
            fireEvent.click(screen.getByText('Salir'));
        });

        expect(screen.getByTestId('auth').textContent).toBe('no');

        await act(async () => {
            fireEvent.click(screen.getByText('RegistrarDemo'));
        });

        expect(screen.getByTestId('auth').textContent).toBe('si');
        expect(screen.getByTestId('admin').textContent).toBe('no');
        expect(screen.getByTestId('nombre').textContent).toBe('Ana');
    });

    it('redirige a /login si un visitante intenta acceder a /admin y bloquea a ROLE_CLIENTE', () => {
        const { unmount } = render(
            <AuthProvider>
                <MemoryRouter initialEntries={['/admin']}>
                    <Switch>
                        <Route path="/login" component={Login} />
                        <RutaAdmin path="/admin">
                            <div>Panel Secreto</div>
                        </RutaAdmin>
                    </Switch>
                </MemoryRouter>
            </AuthProvider>
        );

        expect(screen.getByRole('heading', { name: /iniciar sesión/i })).toBeTruthy();
        unmount();

        localStorage.setItem('hh_sesion', JSON.stringify({
            token: 'tk',
            nombre: 'Cliente',
            rol: 'ROLE_CLIENTE'
        }));

        render(
            <AuthProvider>
                <MemoryRouter initialEntries={['/admin']}>
                    <Switch>
                        <Route exact path="/">
                            <div>Inicio Publico</div>
                        </Route>
                        <RutaAdmin path="/admin">
                            <div>Panel Secreto</div>
                        </RutaAdmin>
                    </Switch>
                </MemoryRouter>
            </AuthProvider>
        );

        expect(screen.getByText('Inicio Publico')).toBeTruthy();
    });

    it('permite iniciar sesion en Login, muestra Panel Admin en Navbar y cierra sesion', async () => {
        render(
            <AuthProvider>
                <CarritoProvider>
                    <MemoryRouter initialEntries={['/login']}>
                        <Navbar />
                        <Switch>
                            <Route path="/login" component={Login} />
                            <RutaAdmin path="/admin">
                                <div>Panel Secreto</div>
                            </RutaAdmin>
                        </Switch>
                    </MemoryRouter>
                </CarritoProvider>
            </AuthProvider>
        );

        fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
            target: { value: 'admin@huertohogar.cl' }
        });
        fireEvent.change(screen.getByLabelText(/contraseña/i), {
            target: { value: 'admin123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /ingresar/i }));

        await waitFor(() => {
            expect(screen.getByText('Panel Secreto')).toBeTruthy();
            expect(screen.getByText('Panel Admin')).toBeTruthy();
        });

        fireEvent.click(screen.getByRole('button', { name: /cerrar sesión/i }));
        expect(screen.queryByText('Panel Admin')).toBeNull();
    });

    it('permite crear y eliminar productos en AdminProductos y envia token Bearer', async () => {
        localStorage.setItem('hh_sesion', JSON.stringify({
            token: 'jwt-admin-123',
            nombre: 'Administrador',
            rol: 'ROLE_ADMIN'
        }));

        const { container } = render(<AdminProductos />);

        await waitFor(() => {
            expect(screen.getByText('Manzanas Fuji')).toBeTruthy();
        });

        fireEvent.change(container.querySelector('input[name="nombre"]'), {
            target: { value: 'Frutillas Orgánicas' }
        });
        fireEvent.change(container.querySelector('input[name="precio"]'), {
            target: { value: '2500' }
        });
        fireEvent.click(screen.getByRole('button', { name: /crear producto/i }));

        await waitFor(() => {
            expect(screen.getByText(/producto creado exitosamente/i)).toBeTruthy();
        });

        const llamadaPost = window.fetch.calls.all().find((c) => c.args[1]?.method === 'POST');
        expect(llamadaPost.args[1].headers.Authorization).toBe('Bearer jwt-admin-123');

        fireEvent.click(screen.getByRole('button', { name: /eliminar/i }));
        await waitFor(() => {
            const llamadaDelete = window.fetch.calls.all().find((c) => c.args[1]?.method === 'DELETE');
            expect(llamadaDelete).toBeTruthy();
        });

        const actualizado = await productoService.actualizarProducto('1', { precio: 1800 });
        expect(actualizado.codigo).toBe('1');
    });

    it('valida campos y registra usuario en Registro', async () => {
        const { container } = render(
            <AuthProvider>
                <MemoryRouter initialEntries={['/registro']}>
                    <Switch>
                        <Route path="/registro" component={Registro} />
                        <Route path="/">
                            <div>Inicio Registrado</div>
                        </Route>
                    </Switch>
                </MemoryRouter>
            </AuthProvider>
        );

        fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));
        expect(container.querySelectorAll('.invalid-feedback').length).toBeGreaterThan(0);

        container.querySelectorAll('input').forEach((input) => {
            const valor = input.type === 'email'
                ? 'ana@test.cl'
                : input.type === 'password'
                    ? '123456'
                    : 'Ana Prueba';
            fireEvent.change(input, { target: { value: valor } });
        });
        container.querySelectorAll('select').forEach((select) => {
            if (select.options.length > 1) {
                fireEvent.change(select, { target: { value: select.options[1].value } });
            }
        });

        fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

        await waitFor(() => {
            expect(screen.getByText('Inicio Registrado')).toBeTruthy();
        });
    });
});