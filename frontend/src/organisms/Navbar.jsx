import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import NavbarBootstrap from 'react-bootstrap/Navbar';
import { Link, NavLink, useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCarrito } from '../context/CarritoContext';

const ENLACES = [
    { to: '/', label: 'Inicio' },
    { to: '/productos', label: 'Productos' },
    { to: '/nosotros', label: 'Nosotros' }
];

function Navbar() {
    const { totalItems } = useCarrito();
    const { sesion, estaAutenticado, esAdmin, logout } = useAuth();
    const history = useHistory();

    const manejarLogout = () => {
        logout();
        history.push('/');
    };

    return (
        <NavbarBootstrap expand="lg" className="navbar-huertohogar">
            <Container fluid>
                <NavbarBootstrap.Brand as={Link} to="/">
                    HuertoHogar
                </NavbarBootstrap.Brand>

                <NavbarBootstrap.Toggle aria-controls="navbar-principal" />
                <NavbarBootstrap.Collapse id="navbar-principal">
                    <Nav className="me-auto">
                        {ENLACES.map(({ to, label }) => (
                            <Nav.Link key={to} as={NavLink} to={to} exact>
                                {label}
                            </Nav.Link>
                        ))}

                        {esAdmin && (
                            <Nav.Link as={NavLink} to="/admin" exact className="fw-bold text-warning">
                                Panel Admin
                            </Nav.Link>
                        )}
                    </Nav>

                    <Nav className="align-items-lg-center gap-2">
                        {!estaAutenticado ? (
                            <>
                                <Nav.Link as={NavLink} to="/login" exact>
                                    Iniciar sesión
                                </Nav.Link>
                                <Nav.Link as={NavLink} to="/registro" exact>
                                    Registrarse
                                </Nav.Link>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={NavLink} to="/mis-pedidos" exact>
                                    Mis pedidos
                                </Nav.Link>
                                <span className="nav-link mb-0">
                                    Hola, <strong>{sesion.nombre}</strong>
                                </span>
                                <Button variant="outline-light" size="sm" onClick={manejarLogout}>
                                    Cerrar sesión
                                </Button>
                            </>
                        )}

                        <Nav.Link
                            as={NavLink}
                            to="/carrito"
                            exact
                            className="carrito-enlace"
                        >
                            {`Carrito (${totalItems})`}
                        </Nav.Link>
                    </Nav>
                </NavbarBootstrap.Collapse>
            </Container>
        </NavbarBootstrap>
    );
}

export default Navbar;
