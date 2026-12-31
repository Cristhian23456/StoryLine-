import { plural, porcentaje, textoPorcentaje } from '../escenas/calculos/formato'
import { ALTO, ANCHO, CONTORNOS, VECINOS } from './contornos'
import { TRAMOS, tono } from './tonos'

/** Dónde se escribe el nombre. Con `hasta`, el texto va en el océano y una línea llega al país. */
const ROTULOS: Record<string, { x: number; y: number; hasta?: number }> = {
  mexico: { x: 136, y: 40, hasta: 98 },
  colombia: { x: 180, y: 164, hasta: 220 },
  ecuador: { x: 170, y: 197, hasta: 201 },
  peru: { x: 180, y: 232, hasta: 212 },
  brasil: { x: 344, y: 234 },
  chile: { x: 214, y: 372, hasta: 242 },
  argentina: { x: 330, y: 390, hasta: 290 },
}

/** Meridianos y paralelos cada 15°, con la escala y la proyección de los contornos. */
const POR_GRADO = 5.37
const ECUADOR = 189
const MERIDIANOS = Array.from({ length: 25 }, (_, n) => (n - 14) * 15 * POR_GRADO + 145)
const PARALELOS = [45, 30, 15, 0, -15, -30, -45].map((grados) => {
  const radianes = (grados * Math.PI) / 180
  return ECUADOR - ((POR_GRADO * 180) / Math.PI) * Math.log(Math.tan(Math.PI / 4 + radianes / 2))
})
const LEJOS = 3000

interface PropsMapa {
  porPais: Map<string, number>
  /** `catalogos.medio_pais`. */
  etiquetas: Record<string, string>
  elegidos: string[]
  /** País señalado aquí o en la lista. */
  activo: string | null
  alSenalar: (pais: string | null) => void
  alElegir: (pais: string) => void
}

/** Apoyo visual de ListaPaises, que da los mismos datos en texto y con teclado. */
export function Mapa({ porPais, etiquetas, elegidos, activo, alSenalar, alElegir }: PropsMapa) {
  const apagado = (id: string) => elegidos.length > 0 && !elegidos.includes(id)
  const orden = [...porPais].sort((a, b) => b[1] - a[1])
  const total = orden.reduce((n, [, cantidad]) => n + cantidad, 0)
  // Sin señalar nada, se describe el último país elegido o el que tiene más medios.
  const descrito = activo ?? elegidos.at(-1) ?? orden[0]?.[0]
  const suyos = porPais.get(descrito) ?? 0
  return (
    <div className="mapa" aria-hidden="true">
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} onMouseLeave={() => alSenalar(null)}>
        <g className="reticula">
          {MERIDIANOS.map((x) => (
            <line key={x} x1={x} x2={x} y1={-LEJOS} y2={LEJOS} />
          ))}
          {PARALELOS.map((y) => (
            <line key={y} x1={-LEJOS} x2={LEJOS} y1={y} y2={y} />
          ))}
        </g>
        <path className="vecinos" d={VECINOS} />
        {Object.entries(CONTORNOS).map(([id, d]) => {
          const cantidad = porPais.get(id) ?? 0
          const clases = [
            `tono-${tono(cantidad)}`,
            id === activo && 'activo',
            apagado(id) && 'apagado',
          ]
          return (
            <path
              key={id}
              d={d}
              className={clases.filter(Boolean).join(' ')}
              onMouseEnter={() => alSenalar(id)}
              onClick={() => alElegir(id)}
            >
              <title>{`${etiquetas[id]}: ${plural(cantidad, 'medio', 'medios')}`}</title>
            </path>
          )
        })}
        {Object.entries(ROTULOS).map(([id, { x, y, hasta }]) => {
          const cantidad = porPais.get(id) ?? 0
          if (cantidad === 0) return null
          return hasta ? (
            <g key={id} className={`rotulo ${hasta > x ? 'al-oeste' : 'al-este'}`}>
              <line x1={hasta > x ? x + 5 : x - 5} x2={hasta} y1={y - 5} y2={y - 5} />
              <circle cx={hasta} cy={y - 5} r={2.5} />
              <text x={x} y={y}>
                {etiquetas[id]} <tspan className="numero">{cantidad}</tspan>
              </text>
            </g>
          ) : (
            <text key={id} x={x} y={y} className={apagado(id) ? 'rotulo' : `rotulo sobre-${tono(cantidad)}`}>
              {etiquetas[id]}
              <tspan className="numero" x={x} dy="1.05em">
                {cantidad}
              </tspan>
            </text>
          )
        })}
        {descrito && (
          <g className="descrito">
            <text className="descrito-pais" x={0} y={446}>
              {etiquetas[descrito]}
            </text>
            <text x={0} y={472}>
              {plural(suyos, 'medio', 'medios')}
            </text>
            {suyos < total && (
              <text x={0} y={494}>
                {textoPorcentaje(porcentaje(suyos, total))} de los {total}
              </text>
            )}
          </g>
        )}
      </svg>
      <ul className="leyenda">
        {TRAMOS.map(({ desde, etiqueta }) => (
          <li key={desde}>
            <span className={`muestra tono-${tono(desde)}`} /> {etiqueta}
          </li>
        ))}
      </ul>
    </div>
  )
}
