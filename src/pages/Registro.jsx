import { useState } from 'react';
import { Link } from 'react-router-dom';
import fullImg from '../assets/images/hero.png';
import { useAuth } from '../context/AuthContext';

const FORMULARIO_INICIAL = {
  nombre: '',
  email: '',
  password: '',
  fechaNacimiento: '',
  codigoPromocional: '',
};

export function Registro() {
  const { registrar } = useAuth();

  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [beneficios, setBeneficios] = useState(null);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      // Los beneficios (FELICES50, correo @duocuc.cl) los calcula el backend.
      const datos = await registrar({
        ...formulario,
        nombre: formulario.nombre.trim(),
        email: formulario.email.trim(),
        codigoPromocional: formulario.codigoPromocional.trim(),
      });
      setBeneficios(datos.beneficios ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <img className="bienvenida-imagen" src={fullImg} alt="Torta Cuadrada de Frutas de la pastelería" />
      <main className="form-wrap">
        <div className="form-container tarjeta-base">
          {beneficios ? (
            <div id="resultadoBeneficios" className="benefits-box">
              <h3>¡Registro exitoso! Ya iniciaste sesión.</h3>
              {beneficios.length > 0 ? (
                <>
                  <p>Tus beneficios activados:</p>
                  <ul id="listaBeneficios">
                    {beneficios.map((beneficio) => (
                      <li key={beneficio}>{beneficio}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>Registro exitoso sin promociones especiales aplicadas.</p>
              )}
              <Link to="/tienda" className="button small">Ir a la tienda</Link>
            </div>
          ) : (
            <>
              <h2>Formulario de Registro</h2>
              <form id="registroForm" onSubmit={handleSubmit}>

                <div className="form-group">
                  <label htmlFor="nombre">Nombre *</label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    required
                    autoComplete="name"
                    placeholder="Ana Pérez"
                    value={formulario.nombre}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="correo">Correo Electrónico *</label>
                  <input
                    type="email"
                    id="correo"
                    name="email"
                    required
                    autoComplete="email"
                    placeholder="ejemplo@dominio.cl"
                    value={formulario.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Contraseña *</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    required
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    placeholder="Mínimo 8 caracteres"
                    value={formulario.password}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="fechaNacimiento">Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    id="fechaNacimiento"
                    name="fechaNacimiento"
                    required
                    value={formulario.fechaNacimiento}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="codigoPromocional">Código Promocional (Opcional)</label>
                  <input
                    type="text"
                    id="codigoPromocional"
                    name="codigoPromocional"
                    placeholder="Ej: FELICES50"
                    value={formulario.codigoPromocional}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group checkbox-group">
                  <input type="checkbox" id="terminos" required />
                  <label htmlFor="terminos">Acepto los términos y condiciones *</label>
                </div>

                {error && <p role="alert" className="error">{error}</p>}

                <button type="submit" disabled={enviando}>
                  {enviando ? 'Registrando...' : 'Registrarse'}
                </button>
              </form>
            </>
          )}
        </div>

        {!beneficios && (
          <div>
            ¿Ya tienes cuenta? <Link to="/login" className="button small">Inicia sesión</Link>
          </div>
        )}
      </main>
    </>
  );
}
