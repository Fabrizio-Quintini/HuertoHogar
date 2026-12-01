import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import RutaAdmin from './components/RutaAdmin';
import AdminProductos from './pages/AdminProductos';
import Carrito from './pages/Carrito';
import DetalleProducto from './pages/DetalleProducto';
import MisPedidos from './pages/MisPedidos';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Nosotros from './pages/Nosotros';
import Placeholder from './pages/Placeholder';
import Productos from './pages/Productos';
import Registro from './pages/Registro';
import LayoutTienda from './templates/LayoutTienda';

function App() {
    return (
        <Router>
            <Switch>
                <Route
                    exact
                    path="/"
                    render={() => (
                        <LayoutTienda>
                            <Inicio />
                        </LayoutTienda>
                    )}
                />

                <Route
                    exact
                    path="/productos"
                    render={() => (
                        <LayoutTienda>
                            <Productos />
                        </LayoutTienda>
                    )}
                />

                <Route
                    exact
                    path="/productos/:codigo"
                    render={() => (
                        <LayoutTienda>
                            <DetalleProducto />
                        </LayoutTienda>
                    )}
                />

                <Route
                    exact
                    path="/carrito"
                    render={() => (
                        <LayoutTienda>
                            <Carrito />
                        </LayoutTienda>
                    )}
                />

                <Route
                    exact
                    path="/mis-pedidos"
                    render={() => (
                        <LayoutTienda>
                            <MisPedidos />
                        </LayoutTienda>
                    )}
                />

                <Route
                    path="/nosotros"
                    render={() => (
                        <LayoutTienda>
                            <Nosotros />
                        </LayoutTienda>
                    )}
                />

                <Route
                    path="/login"
                    render={() => (
                        <LayoutTienda>
                            <Login />
                        </LayoutTienda>
                    )}
                />

                <Route
                    path="/registro"
                    render={() => (
                        <LayoutTienda>
                            <Registro />
                        </LayoutTienda>
                    )}
                />

                <RutaAdmin path="/admin">
                    <LayoutTienda>
                        <AdminProductos />
                    </LayoutTienda>
                </RutaAdmin>

                <Route
                    render={() => (
                        <LayoutTienda>
                            <Placeholder
                                titulo="PÃ¡gina no encontrada"
                                descripcion="La ruta solicitada no existe en HuertoHogar."
                            />
                        </LayoutTienda>
                    )}
                />
            </Switch>
        </Router>
    );
}

export default App;

