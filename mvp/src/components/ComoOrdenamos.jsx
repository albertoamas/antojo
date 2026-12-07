import Sello from './Sello.jsx'

// Explicación del ranking (RN-04) para mostrar dentro de una HojaInferior
export default function ComoOrdenamos() {
  return (
    <div className="flex flex-col gap-4 text-base text-gris">
      <div className="flex items-center gap-4 rounded-2xl bg-aji-suave p-4">
        <Sello promedio={4.6} resenas={1} tamano="grande" />
        <p className="text-tinta">
          El sello amarillo es la <strong>calificación del plato</strong>, no la del restaurante.
        </p>
      </div>
      <p>
        El orden combina la <strong className="text-tinta">calificación del plato (70 %)</strong> y su{' '}
        <strong className="text-tinta">precio frente a platos parecidos (30 %)</strong>.
      </p>
      <p>Las reseñas hechas en el local con el código QR valen el doble. Un plato con pocas reseñas no sube al primer lugar por una sola nota alta.</p>
      <p className="font-semibold text-tinta">Ningún restaurante puede pagar para cambiar este orden.</p>
    </div>
  )
}
