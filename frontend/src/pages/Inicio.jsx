import { Link } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import useProductos from '../hooks/useProductos';

function Inicio() {
    const { productos, cargando, error } = useProductos();
    const destacados = productos.slice(0, 3);

    return (
        <>
            <section className="hero">
                <h1>Del campo a tu hogar</h1>

                <p>
                    Productos frescos, naturales y de calidad directamente para ti.
                </p>

                <a className="boton-principal" href="/productos">
                    Ver productos
                </a>
            </section>

            <section className="productos-destacados">
                <h2>Productos destacados</h2>

                {cargando && <p className="estado-catalogo">Cargando productos...</p>}

                {error && <Alert variant="danger">{error}</Alert>}

                {!cargando && !error && (
                    <div className="container text-center">
                        <div className="row">
                            {destacados.map((producto) => (
                                <div className="col-12 col-md-4" key={producto.codigo}>
                                    <div className="tarjeta-producto">
                                        <Link to={`/productos/${producto.codigo}`}>
                                            <img
                                                src={producto.imagen}
                                                alt={producto.nombre}
                                                className="imagen-producto"
                                            />
                                            <h3>{producto.nombre}</h3>
                                        </Link>
                                        <p>{producto.categoria}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <section className="sobre-nosotros">
                <h2>Conoce HuertoHogar</h2>

                <p>
                    Conectamos a productores locales con familias que buscan
                    productos frescos, naturales y de calidad.
                </p>

                <a className="boton-principal" href="/nosotros">
                    Conócenos
                </a>
            </section>
        </>
    );
}

export default Inicio;
