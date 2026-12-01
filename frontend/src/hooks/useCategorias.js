import { useCallback, useEffect, useState } from 'react';
import { CATEGORIAS } from '../data/productos';
import productoService from '../services/productoService';

/**
 * Carga las categorías desde la API. Si el backend no responde, conserva el
 * listado original para que el filtro siga siendo utilizable.
 */
export function useCategorias() {
    const [categorias, setCategorias] = useState(CATEGORIAS);
    const [cargando, setCargando] = useState(true);

    const cargarCategorias = useCallback(() => {
        setCargando(true);
        productoService
            .listarCategorias()
            .then((datos) => {
                if (Array.isArray(datos) && datos.length > 0) {
                    const nombres = datos
                        .map((c) => (typeof c === 'string' ? c : c?.nombre))
                        .filter(Boolean);
                    if (nombres.length > 0) {
                        setCategorias(nombres);
                    }
                }
            })
            .catch(() => setCategorias(CATEGORIAS))
            .finally(() => setCargando(false));
    }, []);

    useEffect(() => {
        cargarCategorias();
    }, [cargarCategorias]);

    return { categorias, cargando, recargar: cargarCategorias };
}

export default useCategorias;
