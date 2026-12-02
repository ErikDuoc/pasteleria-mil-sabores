export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";

// TODO: Que el backend entrege la URL completa de la imagen, para no tener que resolverla en el frontend.
const resolverImagen = (imagen) => {
  if (!imagen) return "";
  if (/^https?:\/\//.test(imagen)) return imagen;
  return new URL(`../assets/images/${imagen}`, import.meta.url).href;
};

export async function obtenerProductos({ signal } = {}) {
  const respuesta = await fetch(`${API_URL}/productos`, { signal });
  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status}. Lo sentimos, tuvimos problemas al obtener los productos.`);
  }
  const productos = await respuesta.json();
  return productos.map((p) => ({ ...p, imagen: resolverImagen(p.imagen) }));
}
