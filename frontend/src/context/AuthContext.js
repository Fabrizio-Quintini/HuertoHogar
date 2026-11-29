import { createContext, useContext, useState } from 'react';

export const CLAVE_SESION = 'hh_sesion';
const API_AUTH = 'http://localhost:8080/api/auth';

const AuthContext = createContext(null);

function leerSesionGuardada() {
    try {
        const contenido = localStorage.getItem(CLAVE_SESION);
        return contenido ? JSON.parse(contenido) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(leerSesionGuardada);

    const guardarSesion = (datosSesion) => {
        localStorage.setItem(CLAVE_SESION, JSON.stringify(datosSesion));
        setSesion(datosSesion);
        return datosSesion;
    };

    const login = async (email, contrasena) => {
        try {
            const respuesta = await fetch(`${API_AUTH}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, contrasena })
            });

            if (!respuesta.ok) {
                throw new Error('Correo o contraseña incorrectos.');
            }

            const datos = await respuesta.json();
            return guardarSesion(datos);
        } catch (error) {
            // Respaldo local si el backend Spring Boot aún no está encendido
            if (error.name === 'TypeError') {
                if (email === 'admin@huertohogar.cl' && contrasena === 'admin123') {
                    return guardarSesion({
                        token: 'token-demo-admin-jwt',
                        nombre: 'Administrador',
                        email,
                        rol: 'ROLE_ADMIN'
                    });
                }
                if (email && contrasena.length >= 6) {
                    return guardarSesion({
                        token: 'token-demo-cliente-jwt',
                        nombre: email.split('@')[0],
                        email,
                        rol: 'ROLE_CLIENTE'
                    });
                }
                throw new Error('Credenciales inválidas (usa admin@huertohogar.cl / admin123).');
            }
            throw error;
        }
    };

    const registrar = async (formulario) => {
        try {
            const respuesta = await fetch(`${API_AUTH}/registro`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: formulario.nombre,
                    apellido: formulario.apellido,
                    email: formulario.email,
                    contrasena: formulario.contrasena
                })
            });

            if (!respuesta.ok) {
                throw new Error('No fue posible registrar el usuario.');
            }

            const datos = await respuesta.json();
            return guardarSesion(datos);
        } catch (error) {
            if (error.name === 'TypeError') {
                return guardarSesion({
                    token: 'token-demo-cliente-jwt',
                    nombre: formulario.nombre,
                    email: formulario.email,
                    rol: 'ROLE_CLIENTE'
                });
            }
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem(CLAVE_SESION);
        setSesion(null);
    };

    const valor = {
        sesion,
        token: sesion?.token || null,
        estaAutenticado: Boolean(sesion?.token),
        esAdmin: sesion?.rol === 'ROLE_ADMIN',
        login,
        registrar,
        logout
    };

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) {
        return {
            sesion: null,
            token: null,
            estaAutenticado: false,
            esAdmin: false,
            login: async () => { },
            registrar: async () => { },
            logout: () => { }
        };
    }
    return contexto;
}

export default AuthContext;