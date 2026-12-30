import type { Conteo } from '../calculos/sostenibilidad'
import { porcentaje, textoPorcentaje } from '../calculos/formato'

interface Props {
  titulo: string
  /** Se muestra bajo el título, por ejemplo "Base: 161 medios con web". */
  base: string
  total: number
  datos: Conteo[]
}

/**
 * Barras horizontales sobre 100 %. Provisional: el issue #7 trae los gráficos comunes
 * y, como recibe los datos ya calculados, se puede sustituir sin tocar los cálculos.
 */
export function Barras({ titulo, base, total, datos }: Props) {
  return (
    <figure className="esc-figura">
      <figcaption>
        <h3>{titulo}</h3>
        <p className="esc-nota">{base}</p>
      </figcaption>
      <ul className="esc-barras">
        {datos.map(({ id, etiqueta, cantidad }) => {
          const valor = porcentaje(cantidad, total)
          return (
            <li key={id} title={`${etiqueta}: ${cantidad} de ${total} (${textoPorcentaje(valor)})`}>
              <span>{etiqueta}</span>
              <span className="esc-pista" aria-hidden="true">
                <span style={{ width: `${valor ?? 0}%` }} />
              </span>
              <span className="esc-valor">
                <strong>{textoPorcentaje(valor)}</strong> ({cantidad})
              </span>
            </li>
          )
        })}
      </ul>
    </figure>
  )
}
