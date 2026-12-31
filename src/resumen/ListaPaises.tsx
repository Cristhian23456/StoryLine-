import { tono } from './tonos'

const A_LA_VISTA = 6

interface PropsLista {
  porPais: Map<string, number>
  etiquetas: Record<string, string>
  elegidos: string[]
  activo: string | null
  alSenalar: (pais: string | null) => void
  alElegir: (pais: string) => void
  /** Advertencia sobre la muestra. */
  nota: string | null
}

/** Países de más a menos medios. Cada uno es un botón que filtra toda la página. */
export function ListaPaises({ porPais, etiquetas, elegidos, activo, alSenalar, alElegir, nota }: PropsLista) {
  const orden = [...porPais].sort((a, b) => b[1] - a[1] || etiquetas[a[0]].localeCompare(etiquetas[b[0]], 'es'))
  const maximo = orden[0]?.[1] ?? 1
  const resto = orden.slice(A_LA_VISTA)

  const fila = ([id, cantidad]: [string, number]) => (
    <li key={id}>
      <button
        type="button"
        className={id === activo ? 'activo' : undefined}
        aria-pressed={elegidos.includes(id)}
        onClick={() => alElegir(id)}
        onMouseEnter={() => alSenalar(id)}
        onMouseLeave={() => alSenalar(null)}
        onFocus={() => alSenalar(id)}
        onBlur={() => alSenalar(null)}
      >
        <span>{etiquetas[id]}</span>
        <span className="barra" aria-hidden="true">
          <span className={`tono-${tono(cantidad)}`} style={{ width: `${(cantidad / maximo) * 100}%` }} />
        </span>
        <strong>{cantidad}</strong>
      </button>
    </li>
  )

  return (
    <div className="paises">
      <h3>Medios por país</h3>
      <p>Pulsa un país para ver solo sus medios.</p>
      <ul>{orden.slice(0, A_LA_VISTA).map(fila)}</ul>
      {resto.length > 0 && (
        <details>
          <summary>
            Ver {resto.length === 1 ? 'el país restante' : `los otros ${resto.length} países`}
          </summary>
          <ul>{resto.map(fila)}</ul>
        </details>
      )}
      {nota && <p className="resumen-nota">{nota}</p>}
    </div>
  )
}
