import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Table from 'react-bootstrap/Table';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import pedidoService from '../services/pedidoService';

function MisPedidos() {
    const { estaAutenticado } = useAuth();
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!estaAutenticado) {
            setCargando(false);
            return;
        }
        let activa = true;
        pedidoService.listarMisPedidos()
            .then((datos) => { if (activa) setPedidos(datos); })
            .catch((err) => { if (activa) setError(err.message); })
            .finally(() => { if (activa) setCargando(false); });
        return () => { activa = false; };
    }, [estaAutenticado]);

    if (!estaAutenticado) {
        return (
            <section className="container my-4">
                <Alert variant="warning">Debes <Link to="/login">iniciar sesión</Link> para ver tus pedidos.</Alert>
            </section>
        );
    }

    return (
        <section className="container my-4">
            <h1>Mis pedidos</h1>
            {cargando && <p>Cargando pedidos...</p>}
            {error && <Alert variant="danger">{error}</Alert>}
            {!cargando && !error && pedidos.length === 0 && (
                <Alert variant="info">Aún no tienes pedidos. <Link to="/productos">Ir al catálogo</Link>.</Alert>
            )}
            {!cargando && !error && pedidos.length > 0 && (
                <Table striped bordered hover responsive>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Fecha</th>
                            <th>Estado</th>
                            <th>Total</th>
                            <th>Detalle</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pedidos.map((p) => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td>{p.fechaCreacion ? new Date(p.fechaCreacion).toLocaleString('es-CL') : '-'}</td>
                                <td>{p.estado}</td>
                                <td>${Number(p.total).toLocaleString('es-CL')}</td>
                                <td>
                                    {(p.detalles || []).map((d) => `${d.nombreProducto} x${d.cantidad}`).join(', ')}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </section>
    );
}

export default MisPedidos;
