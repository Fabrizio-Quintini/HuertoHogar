import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import BadgeCategoria from '../atoms/BadgeCategoria';
import Boton from '../atoms/Boton';
import EtiquetaPrecio from '../atoms/EtiquetaPrecio';
import { useCarrito } from '../context/CarritoContext';
import productoService from '../services/productoService';

function DetalleProducto() {
    const { codigo } = useParams();
    const { agregar } = useCarrito();
    const [producto, setProducto] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let vigente = true;
        setCargando(true);

        productoService
            .obtenerProducto(codigo)
            .then((datos) => {
                if (vigente) {
                    setProducto(datos);
                    setError(null);
                }
            })
            .catch((fallo) => {
                if (vigente) {
                    setProducto(null);
                    setError(fallo && fallo.message ? fallo.message : 'No fue posible cargar el producto');
                }
            })
            .finally(() => {
                if (vigente) {
                    setCargando(false);
                }
            });

        return () => {
            vigente = false;
        };
    }, [codigo]);

    if (cargando) {
        return <p className="estado-catalogo">Cargando producto...</p>;
    }

    if (error) {
        return (
            <Alert variant="danger">
                <p>{error}</p>
                <Link to="/productos" className="boton-principal">Volver al catálogo</Link>
            </Alert>
        );
    }

    if (!producto) {
        return <p className="sin-resultados">No se encontraron productos</p>;
    }

    return (
        <section className="detalle-producto">
            <Link to="/productos" className="enlace-volver">← Volver al catálogo</Link>

            <div className="row detalle-producto-contenido">
                <div className="col-12 col-md-6">
                    <img
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="imagen-producto detalle-producto-imagen"
                    />
                </div>

                <div className="col-12 col-md-6">
                    <BadgeCategoria>{producto.categoria}</BadgeCategoria>
                    <h1>{producto.nombre}</h1>
                    <EtiquetaPrecio valor={producto.precio} />

                    <p className="detalle-producto-stock">
                        {producto.stock} {producto.unidadMedida} disponibles
                    </p>

                    {producto.descripcion && <p>{producto.descripcion}</p>}

                    <Boton onClick={() => agregar(producto)}>Agregar al carrito</Boton>
                </div>
            </div>
        </section>
    );
}

export default DetalleProducto;
