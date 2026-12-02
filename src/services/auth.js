import { API_URL } from "./api";

const CLAVE_SESION = "milsabores.sesion";
export const EVENTO_SESION_EXPIRADA = "milsabores:sesion-expirada";

// ===== Persistencia de la sesión (tokens + usuario) =====
export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
}

export function guardarSesion({ accessToken, refreshToken, usuario }) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify({ accessToken, refreshToken, usuario }));
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

// ===== Petición base: JSON de ida y vuelta, y error con el mensaje del backend =====
async function pedir(ruta, { headers, ...opciones } = {}) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: { ...(opciones.body && { "Content-Type": "application/json" }), ...headers },
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const error = new Error(datos?.message ?? `Error ${respuesta.status}. Intenta nuevamente más tarde.`);
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}

// ===== Endpoints de autenticación =====
export async function login(email, password) {
  const datos = await pedir("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  guardarSesion(datos);
  return datos;
}

export async function registrar({ nombre, email, password, fechaNacimiento, codigoPromocional }) {
  const datos = await pedir("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nombre, email, password, fechaNacimiento, codigoPromocional }),
  });
  guardarSesion(datos);
  return datos;
}

export function obtenerUsuarioActual() {
  return fetchConAuth("/auth/me");
}

// ===== Refresh del accessToken =====
// Si varias peticiones reciben 401 al mismo tiempo, comparten un solo refresh.
let refreshEnCurso = null;

function refrescarToken() {
  if (!refreshEnCurso) {
    const refreshToken = leerSesion()?.refreshToken;
    refreshEnCurso = (refreshToken
      ? pedir("/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) })
      : Promise.reject(new Error("Sin refreshToken"))
    )
      .then((datos) => {
        guardarSesion(datos);
        return datos.accessToken;
      })
      .finally(() => {
        refreshEnCurso = null;
      });
  }
  return refreshEnCurso;
}

/**
 * fetch para rutas protegidas: agrega el Bearer token y, si el backend
 * responde 401, renueva el token una vez y repite la petición.
 */
export async function fetchConAuth(ruta, opciones = {}) {
  const conToken = (token) =>
    pedir(ruta, {
      ...opciones,
      headers: { ...opciones.headers, ...(token && { Authorization: `Bearer ${token}` }) },
    });

  try {
    return await conToken(leerSesion()?.accessToken);
  } catch (error) {
    if (error.status !== 401) throw error;

    let nuevoToken;
    try {
      nuevoToken = await refrescarToken();
    } catch {
      borrarSesion();
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
      const expirada = new Error("Tu sesión expiró. Inicia sesión nuevamente.");
      expirada.status = 401;
      throw expirada;
    }
    return conToken(nuevoToken);
  }
}
