import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import RutaAdmin from '../components/RutaAdmin';
import Navbar from '../organisms/Navbar';
import Login from '../pages/Login';
import { CarritoProvider } from './CarritoContext';
import { AuthProvider, useAuth } from './AuthContext';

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

describe('AuthContext, Login, Navbar y RutaAdmin', () => {
    beforeEach(() => {
        localStorage.clear();
        spyOn(window, 'fetch').and.callFake((url) => {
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
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve({
                    token: 'token-admin',
                    nombre: 'Administrador',
                    email: 'admin@huertohogar.cl',
                    rol: 'ROLE_ADMIN'
                })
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

    it('redirige a /login si un visitante intenta acceder a /admin', () => {
        render(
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
});