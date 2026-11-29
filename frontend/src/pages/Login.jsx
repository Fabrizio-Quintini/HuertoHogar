import { useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
    const { login } = useAuth();
    const history = useHistory();

    const [email, setEmail] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [error, setError] = useState(null);
    const [cargando, setCargando] = useState(false);

    const manejarEnvio = async (evento) => {
        evento.preventDefault();
        setError(null);
        setCargando(true);

        try {
            const datos = await login(email.trim(), contrasena);
            if (datos.rol === 'ROLE_ADMIN') {
                history.push('/admin');
            } else {
                history.push('/productos');
            }
        } catch (fallo) {
            setError(fallo.message || 'No fue posible iniciar sesión.');
        } finally {
            setCargando(false);
        }
    };

    return (
        <section className="registro">
            <h1>Iniciar sesión</h1>
            <p className="text-muted">
                Acceso Admin demo: <strong>admin@huertohogar.cl</strong> / <strong>admin123</strong>
            </p>

            {error && <Alert variant="danger">{error}</Alert>}

            <form onSubmit={manejarEnvio}>
                <div className="mb-3">
                    <label htmlFor="login-email" className="form-label">
                        Correo electrónico
                    </label>
                    <input
                        type="email"
                        className="form-control"
                        id="login-email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label htmlFor="login-contrasena" className="form-label">
                        Contraseña
                    </label>
                    <input
                        type="password"
                        className="form-control"
                        id="login-contrasena"
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="boton-principal" disabled={cargando}>
                    {cargando ? 'Ingresando...' : 'Ingresar'}
                </button>

                <p className="mt-3">
                    ¿Aún no tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
                </p>
            </form>
        </section>
    );
}

export default Login;