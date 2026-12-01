
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Table from 'react-bootstrap/Table';
import Alert from 'react-bootstrap/Alert';
import FilaCarrito from '../organisms/FilaCarrito';
import ResumenCarrito from '../molecules/ResumenCarrito';
import { useCarrito } from '../context/CarritoContext';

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

    const [comprando, setComprando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState('success');

    const finalizarCompra = async () => {
        if (comprando || items.length === 0) return;

        setComprando(true);
        setMensaje('');

        try {
            const pedido = {
                detalles: items.map((item) => ({
                    productoId: Number(item.codigo),
                    cantidad: Number(item.cantidad)
                }))
            };

            const respuesta = await fetch(
                'http://localhost:8080/api/pedidos',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(pedido)
                }
            );

            const datos = await respuesta.json().catch(() => null);

            if (!respuesta.ok) {
                throw new Error(
                    datos?.message ||
                    datos?.mensaje ||
                    `Error al registrar el pedido (${respuesta.status})`
                );
            }

            vaciar();

            setTipoMensaje('success');
            setMensaje(
                `¡Compra realizada! Pedido N.º ${datos.id}. Total registrado: $${Number(datos.total).toLocaleString('es-CL')}.`
            );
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

                {mensaje && (
                    <Alert variant={tipoMensaje}>
                        {mensaje}
                    </Alert>
                )}

                {!mensaje && (
                    <Alert variant="warning" className="carrito-vacio">
                        Tu carrito está vacío.
                    </Alert>
                )}

                <Link className="boton-principal" to="/productos">
                    Ver productos
                </Link>
            </section>
        );
    }

    return (
        <section className="carrito">
            <h1>Carrito de compras</h1>
            <p>Revisa los productos que agregaste antes de finalizar tu compra.</p>

            {mensaje && (
                <Alert variant={tipoMensaje}>
                    {mensaje}
                </Alert>
            )}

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
                        onCantidadChange={(producto, cantidad) =>
                            actualizarCantidad(producto.codigo, cantidad)
                        }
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
