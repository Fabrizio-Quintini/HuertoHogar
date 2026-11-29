import { useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import { CATEGORIAS } from '../data/productos';
import useProductos from '../hooks/useProductos';
import productoService from '../services/productoService';

function AdminProductos() {
    const { productos, cargando, error, recargar } = useProductos();
    const [formulario, setFormulario] = useState({
        nombre: '',
        categoria: CATEGORIAS[0],
        precio: '',
        stock: '10',
        imagen: '/img/MANZANA-FUJI.jpg'
    });
    const [mensaje, setMensaje] = useState(null);
    const [errorForm, setErrorForm] = useState(null);

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setFormulario({ ...formulario, [name]: value });
    };

    const manejarCrear = async (e) => {
        e.preventDefault();
        setErrorForm(null);
        setMensaje(null);

        try {
            await productoService.crearProducto({
                ...formulario,
                precio: Number(formulario.precio),
                stock: Number(formulario.stock)
            });
            setMensaje('Producto creado exitosamente.');
            setFormulario({
                nombre: '',
                categoria: CATEGORIAS[0],
                precio: '',
                stock: '10',
                imagen: '/img/MANZANA-FUJI.jpg'
            });
            recargar();
        } catch (err) {
            setErrorForm(err.message);
        }
    };

    const manejarEliminar = async (codigo) => {
        try {
            await productoService.eliminarProducto(codigo);
            recargar();
        } catch (err) {
            setErrorForm(err.message);
        }
    };

    return (
        <section className="container my-4">
            <h1>Administración de Productos</h1>
            <p>Panel exclusivo para usuarios con rol Administrador.</p>

            {mensaje && <Alert variant="success">{mensaje}</Alert>}
            {errorForm && <Alert variant="danger">{errorForm}</Alert>}

            <Form onSubmit={manejarCrear} className="mb-5 p-4 border rounded bg-light">
                <h4>Agregar Nuevo Producto</h4>
                <div className="row g-3">
                    <div className="col-md-4">
                        <Form.Label>Nombre</Form.Label>
                        <Form.Control
                            name="nombre"
                            placeholder="Ej: Frutillas Orgánicas"
                            value={formulario.nombre}
                            onChange={manejarCambio}
                            required
                        />
                    </div>
                    <div className="col-md-3">
                        <Form.Label>Categoría</Form.Label>
                        <Form.Select name="categoria" value={formulario.categoria} onChange={manejarCambio}>
                            {CATEGORIAS.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </Form.Select>
                    </div>
                    <div className="col-md-3">
                        <Form.Label>Precio ($)</Form.Label>
                        <Form.Control
                            type="number"
                            name="precio"
                            placeholder="2500"
                            value={formulario.precio}
                            onChange={manejarCambio}
                            required
                        />
                    </div>
                    <div className="col-md-2">
                        <Form.Label>Stock</Form.Label>
                        <Form.Control
                            type="number"
                            name="stock"
                            value={formulario.stock}
                            onChange={manejarCambio}
                            required
                        />
                    </div>
                    <div className="col-md-9">
                        <Form.Label>Ruta de Imagen</Form.Label>
                        <Form.Control
                            name="imagen"
                            value={formulario.imagen}
                            onChange={manejarCambio}
                        />
                    </div>
                    <div className="col-md-3 d-flex align-items-end">
                        <Button type="submit" variant="success" className="w-100">
                            Crear Producto
                        </Button>
                    </div>
                </div>
            </Form>

            {cargando ? (
                <p>Cargando inventario...</p>
            ) : error ? (
                <Alert variant="danger">{error}</Alert>
            ) : (
                <Table striped bordered hover responsive>
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Nombre</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productos.map((prod) => (
                            <tr key={prod.codigo}>
                                <td>{prod.codigo}</td>
                                <td>{prod.nombre}</td>
                                <td>{prod.categoria}</td>
                                <td>${prod.precio}</td>
                                <td>
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => manejarEliminar(prod.codigo)}
                                    >
                                        Eliminar
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </section>
    );
}

export default AdminProductos;