import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import fullImg from '../assets/images/hero.png';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { usuario, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await login(email.trim(), password);
      // Vuelve a la página que pidió el login, o a la tienda por defecto.
      navigate(location.state?.from ?? '/tienda', { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <>
      <img className="bienvenida-imagen" src={fullImg} alt="Torta Cuadrada de Frutas de la pastelería" />
      <main className="form-wrap">
        {usuario ? (
          <div className="form-container tarjeta-base">
            <h2>¡Hola, {usuario.nombre}!</h2>
            <p>Sesión iniciada como <strong>{usuario.email}</strong>.</p>
            {(usuario.descuentoPorcentaje > 0 || usuario.tortaCumpleanos) && (
              <div className="benefits-box">
                <h3>Tus beneficios:</h3>
                <ul>
                  {usuario.descuentoPorcentaje > 0 && (
                    <li>{usuario.descuentoPorcentaje}% de descuento en todas tus compras.</li>
                  )}
                  {usuario.tortaCumpleanos && <li>Torta gratis en tu cumpleaños.</li>}
                </ul>
              </div>
            )}
            <button type="button" onClick={logout}>Cerrar sesión</button>
          </div>
        ) : (
          <>
            <div className="form-container tarjeta-base">
              <h2>Inicio de sesión</h2>
              <form id="loginForm" onSubmit={handleSubmit}>

                <div className="form-group">
                  <label htmlFor="correo">Correo Electrónico *</label>
                  <input
                    type="email"
                    id="correo"
                    required
                    autoComplete="email"
                    placeholder="ejemplo@dominio.cl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Contraseña *</label>
                  <input
                    type="password"
                    id="password"
                    required
                    autoComplete="current-password"
                    placeholder="********"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                {error && <p role="alert" className="error">{error}</p>}

                <button type="submit" disabled={enviando}>
                  {enviando ? 'Ingresando...' : 'Iniciar sesión'}
                </button>
              </form>
            </div>
            <div>¿No tienes cuenta? <Link to="/registro" className="button small">Regístrate</Link></div>
          </>
        )}
      </main>
    </>
  );
}
