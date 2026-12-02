export function ProductCardSkeleton() {
  return (
    <div className="tarjeta-producto tarjeta-base skeleton-tarjeta" aria-hidden="true">
      <div className="skeleton skeleton-imagen" />
      <div className="skeleton skeleton-titulo" />
      <div className="skeleton skeleton-linea" />
      <div className="skeleton skeleton-linea corta" />
      <div className="skeleton skeleton-precio" />
      <div className="skeleton skeleton-boton" />
    </div>
  )
}
