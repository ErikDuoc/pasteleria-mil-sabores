import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Se parte con el usuario guardado para que la sesión sobreviva a una recarga.
  const [usuario, setUsuario] = useState(() => authService.leerSesion()?.usuario ?? null);

  // Al abrir la app, confirma con el backend que la sesión guardada sigue siendo válida.
  useEffect(() => {
    if (!authService.leerSesion()) return;
    authService
      .obtenerUsuarioActual()
      .then(setUsuario)
      .catch((error) => {
        if (error.status === 401) setUsuario(null);
      });
  }, []);

  // Si un refresh falla en cualquier parte de la app, se cierra la sesión.
  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener(authService.EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(authService.EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  const login = useCallback(async (email, password) => {
    const datos = await authService.login(email, password);
    setUsuario(datos.usuario);
    return datos;
  }, []);

  const registrar = useCallback(async (formulario) => {
    const datos = await authService.registrar(formulario);
    setUsuario(datos.usuario);
    return datos;
  }, []);

  const logout = useCallback(() => {
    authService.borrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, estaAutenticado: !!usuario, login, registrar, logout }),
    [usuario, login, registrar, logout]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}
