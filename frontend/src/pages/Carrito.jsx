import { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import Table from 'react-bootstrap/Table';
import Alert from 'react-bootstrap/Alert';
import FilaCarrito from '../organisms/FilaCarrito';
import ResumenCarrito from '../molecules/ResumenCarrito';
import { useCarrito } from '../context/CarritoContext';
import { useAuth } from '../context/AuthContext';
import pedidoService from '../services/pedidoService';

function Carrito() {
    const {
        items,
        totalItems,
        subtotal,
        envio,
        total,
        actualizarCantidad,
        eliminar,
        vaciar
    } = useCarrito();
    const { estaAutenticado } = useAuth();
    const history = useHistory();

    const [comprando, setComprando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('success');

    const finalizarCompra = async () => {
        if (comprando || items.length === 0) return;

        if (!estaAutenticado) {
            setTipoMensaje('warning');
            setMensaje('Debes iniciar sesión para finalizar la compra.');
            history.push('/login');
            return;
        }

        setComprando(true);
        setMensaje('');

        try {
            const datos = await pedidoService.crearPedido(items);
            vaciar();
            setTipoMensaje('success');
            setMensaje(`Compra realizada. Pedido N° ${datos.id}. Total: $${Number(datos.total).toLocaleString('es-CL')}.`);
        } catch (error) {
            setTipoMensaje('danger');
            setMensaje(error.message || 'No fue posible completar la compra.');
        } finally {
            setComprando(false);
        }
    };

    if (items.length === 0) {
        return (
            <section className="carrito">
                <h1>Carrito de compras</h1>
                {mensaje && <Alert variant={tipoMensaje}>{mensaje}</Alert>}
                {!mensaje && <Alert variant="warning" className="carrito-vacio">Tu carrito está vacío.</Alert>}
                <Link className="boton-principal" to="/productos">Ver productos</Link>
            </section>
        );
    }

    return (
        <section className="carrito">
            <h1>Carrito de compras</h1>
            <p>Revisa los productos que agregaste antes de finalizar tu compra.</p>
            {!estaAutenticado && (
                <Alert variant="info">Debes <Link to="/login">iniciar sesión</Link> para finalizar la compra.</Alert>
            )}
            {mensaje && <Alert variant={tipoMensaje}>{mensaje}</Alert>}
            <Table responsive className="tabla-carrito">
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Subtotal</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <FilaCarrito
                            key={item.codigo}
                            item={item}
                            onCantidadChange={(producto, cantidad) => actualizarCantidad(producto.codigo, cantidad)}
                            onEliminar={(producto) => eliminar(producto.codigo)}
                        />
                    ))}
                </tbody>
            </Table>
            <ResumenCarrito
                subtotal={subtotal}
                envio={envio}
                total={total}
                totalItems={totalItems}
                onVaciar={vaciar}
                onComprar={finalizarCompra}
                comprando={comprando}
            />
        </section>
    );
}

export default Carrito;
