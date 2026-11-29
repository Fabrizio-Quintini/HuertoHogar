import { Redirect, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function RutaAdmin({ children, ...resto }) {
    const { estaAutenticado, esAdmin } = useAuth();

    return (
        <Route
            {...resto}
            render={() => {
                if (!estaAutenticado) {
                    return <Redirect to="/login" />;
                }

                if (!esAdmin) {
                    return <Redirect to="/" />;
                }

                return children;
            }}
        />
    );
}

export default RutaAdmin;