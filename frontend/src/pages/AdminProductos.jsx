import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import useProductos from '../hooks/useProductos';
import productoService from '../services/productoService';

const FORM_INICIAL = {
    nombre: '',
    descripcion: '',
    categoriaId: '',
    precio: '',
    stock: '10',
    unidadMedida: 'kg',
    imagen: '/img/MANZANA-FUJI.jpg',
    activo: true
};

function AdminProductos() {
    const { productos, cargando, error, recargar } = useProductos();
    const [categorias, setCategorias] = useState([]);
    const [formulario, setFormulario] = useState(FORM_INICIAL);
    const [mensaje, setMensaje] = useState(null);
    const [errorForm, setErrorForm] = useState(null);

    useEffect(() => {
        let activa = true;
        productoService.listarCategorias()
            .then((datos) => {
                if (!activa) return;
                const lista = Array.isArray(datos) ? datos : [];
                setCategorias(lista);
                if (lista.length > 0) {
                    setFormulario((prev) => ({ ...prev, categoriaId: prev.categoriaId || String(lista[0].id) }));
                }
            })
            .catch((err) => {
                if (activa) setErrorForm(err.message);
            });
        return () => { activa = false; };
    }, []);

    const manejarCambio = (e) => {
        const { name, value, type, checked } = e.target;
        setFormulario({ ...formulario, [name]: type === 'checkbox' ? checked : value });
    };

    const manejarCrear = async (e) => {
        e.preventDefault();
        setErrorForm(null);
        setMensaje(null);

        try {
            await productoService.crearProducto({
                ...formulario,
                precio: Number(formulario.precio),
                stock: Number(formulario.stock),
                categoriaId: Number(formulario.categoriaId),
                activo: Boolean(formulario.activo)
            });
            setMensaje('Producto creado exitosamente.');
            setFormulario((prev) => ({ ...FORM_INICIAL, categoriaId: prev.categoriaId || (categorias[0] ? String(categorias[0].id) : '') }));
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
            <p>Panel exclusivo para usuarios con rol Administrador. Las operaciones de escritura requieren JWT con ROLE_ADMIN.</p>

            {mensaje && <Alert variant="success">{mensaje}</Alert>}
            {errorForm && <Alert variant="danger">{errorForm}</Alert>}

            <Form onSubmit={manejarCrear} className="mb-5 p-4 border rounded bg-light">
                <h4>Agregar Nuevo Producto</h4>
                <div className="row g-3">
                    <div className="col-md-4">
                        <Form.Label>Nombre</Form.Label>
                        <Form.Control name="nombre" value={formulario.nombre} onChange={manejarCambio} required />
                    </div>
                    <div className="col-md-4">
                        <Form.Label>Categoría</Form.Label>
                        <Form.Select name="categoriaId" value={formulario.categoriaId} onChange={manejarCambio} required>
                            <option value="">Selecciona una categoría</option>
                            {categorias.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                            ))}
                        </Form.Select>
                    </div>
                    <div className="col-md-2">
                        <Form.Label>Precio ($)</Form.Label>
                        <Form.Control type="number" min="0" step="1" name="precio" value={formulario.precio} onChange={manejarCambio} required />
                    </div>
                    <div className="col-md-2">
                        <Form.Label>Stock</Form.Label>
                        <Form.Control type="number" min="0" step="1" name="stock" value={formulario.stock} onChange={manejarCambio} required />
                    </div>
                    <div className="col-md-8">
                        <Form.Label>Descripción</Form.Label>
                        <Form.Control name="descripcion" value={formulario.descripcion} onChange={manejarCambio} />
                    </div>
                    <div className="col-md-2">
                        <Form.Label>Unidad</Form.Label>
                        <Form.Control name="unidadMedida" value={formulario.unidadMedida} onChange={manejarCambio} required />
                    </div>
                    <div className="col-md-2 d-flex align-items-end">
                        <Form.Check type="checkbox" label="Activo" name="activo" checked={formulario.activo} onChange={manejarCambio} />
                    </div>
                    <div className="col-md-9">
                        <Form.Label>Ruta de Imagen</Form.Label>
                        <Form.Control name="imagen" value={formulario.imagen} onChange={manejarCambio} />
                    </div>
                    <div className="col-md-3 d-flex align-items-end">
                        <Button type="submit" variant="success" className="w-100" disabled={!formulario.categoriaId}>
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
                            <th>Stock</th>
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
                                <td>{prod.stock}</td>
                                <td>
                                    <Button variant="outline-danger" size="sm" onClick={() => manejarEliminar(prod.codigo)}>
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
