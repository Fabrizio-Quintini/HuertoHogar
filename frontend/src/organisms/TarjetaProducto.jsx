import { Link } from 'react-router-dom';
import Card from 'react-bootstrap/Card';
import BadgeCategoria from '../atoms/BadgeCategoria';
import Boton from '../atoms/Boton';
import EtiquetaPrecio from '../atoms/EtiquetaPrecio';

function TarjetaProducto({ producto, onAgregar }) {
    const rutaDetalle = `/productos/${producto.codigo}`;

    return (
        <Card className="tarjeta-producto h-100">
            <Card.Body>
                <Link to={rutaDetalle} className="tarjeta-producto-enlace">
                    <img
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="imagen-producto"
                    />
                </Link>

                <BadgeCategoria>{producto.categoria}</BadgeCategoria>
                <Card.Title as="h3">
                    <Link to={rutaDetalle} className="tarjeta-producto-enlace">
                        {producto.nombre}
                    </Link>
                </Card.Title>
                <EtiquetaPrecio valor={producto.precio} />
            </Card.Body>

            <Card.Footer className="tarjeta-producto-accion">
                <Boton onClick={() => onAgregar(producto)}>Agregar</Boton>
            </Card.Footer>
        </Card>
    );
}

export default TarjetaProducto;
