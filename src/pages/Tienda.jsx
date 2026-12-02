import { useEffect, useState } from "react";
import { ProductCard } from "../components/ProductCard"
import { ProductCardSkeleton } from "../components/ProductCardSkeleton";
import { ReviewCard } from "../components/ReviewCard";
import { TESTIMONIOS_MOCK } from "../data/testimonios";
import { obtenerProductos } from "../services/api";

export function Tienda() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // useEffect para obtener los productos al montar el componente
  useEffect(() => {
    const controller = new AbortController();

    obtenerProductos({ signal: controller.signal })
      .then(setProductos)
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error(err);
          setError("No pudimos cargar los productos. Intenta nuevamente más tarde.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, []);

  const handleAddToCart = (product) => {
    console.log('Añadido al carrito:', product.nombre);
  };

  return (
    <main>
      <section className="contenedor-productos">
        {cargando && (
          <>
            <span className="sr-only" role="status">Cargando productos...</span>
            {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </>
        )}
        {error && <p role="alert" className='error'>{error}</p>}
        {!cargando && !error && productos.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={handleAddToCart}
          />
        ))}
      </section>

      <section className="seccion-testimonios no-border">
        <h2>💬 Lo que dice la gente de Mil Sabores</h2>
        <div className="contenedor-testimonios">
          {TESTIMONIOS_MOCK.map((testimonio) => (
            <ReviewCard key={testimonio.id} testimonio={testimonio} />
          ))}
        </div>
      </section>
    </main>
  )
}
