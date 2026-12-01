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
        let respuesta;
        try {
            respuesta = await fetch(`${API_AUTH}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password: contrasena })
            });
        } catch {
            throw new Error('No fue posible conectar con el servidor de HuertoHogar.');
        }

        const datos = await respuesta.json().catch(() => null);
        if (!respuesta.ok) {
            throw new Error(datos?.message || 'Correo o contraseña incorrectos.');
        }

        return guardarSesion(datos);
    };

    const registrar = async (formulario) => {
        let respuesta;
        try {
            respuesta = await fetch(`${API_AUTH}/registro`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: [formulario.nombre, formulario.apellido].filter(Boolean).join(' ').trim(),
                    email: formulario.email,
                    password: formulario.contrasena
                })
            });
        } catch {
            throw new Error('No fue posible conectar con el servidor de HuertoHogar.');
        }

        const datos = await respuesta.json().catch(() => null);
        if (!respuesta.ok) {
            throw new Error(datos?.message || 'No fue posible registrar el usuario.');
        }

        return guardarSesion(datos);
    };

    const logout = () => {
        localStorage.removeItem(CLAVE_SESION);
        setSesion(null);
    };

    const roles = Array.isArray(sesion?.roles) ? sesion.roles : (sesion?.rol ? [sesion.rol] : []);
    const valor = {
        sesion,
        token: sesion?.token || null,
        estaAutenticado: Boolean(sesion?.token),
        esAdmin: roles.includes('ROLE_ADMIN'),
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
