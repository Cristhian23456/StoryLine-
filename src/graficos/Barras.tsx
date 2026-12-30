import { porcentaje, textoPorcentaje } from '../escenas/calculos/formato'
import type { PropsBarras } from './tipos'
import './graficos.css'

/**
 * Barras horizontales sobre 100 %. Versión provisional para no frenar a las escenas:
 * el diseño definitivo es parte del issue #7.
 *
 * @example
 * <Barras
 *   titulo="Fuentes de financiamiento"
 *   base="Base: 161 medios con plataforma web."
 *   total={161}
 *   datos={[{ id: 'publicidad', etiqueta: 'Publicidad', cantidad: 120 }]}
 * />
 */
export function Barras({ titulo, base, total, datos }: PropsBarras) {
  return (
    <figure className="graf-figura">
      <figcaption>
        <h3>{titulo}</h3>
        <p>{base}</p>
      </figcaption>
      <ul className="graf-barras">
        {datos.map(({ id, etiqueta, cantidad }) => {
          const valor = porcentaje(cantidad, total)
          return (
            <li key={id} title={`${etiqueta}: ${cantidad} de ${total} (${textoPorcentaje(valor)})`}>
              <span>{etiqueta}</span>
              <span className="graf-pista" aria-hidden="true">
                <span style={{ width: `${valor ?? 0}%` }} />
              </span>
              <span className="graf-valor">
                <strong>{textoPorcentaje(valor)}</strong> ({cantidad})
              </span>
            </li>
          )
        })}
      </ul>
    </figure>
  )
}
