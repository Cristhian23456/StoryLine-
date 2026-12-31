import { useStoryline } from '../estado/contexto'
import { FACETAS, type Faceta } from '../estado/facetas'
import { contarFaceta } from '../estado/filtrar'
import './buscador.css'

/** El país se elige en el mapa o en su lista; aquí solo aparece como filtro activo. */
const EN_EL_PANEL = FACETAS.filter((f) => f.id !== 'pais')

/** Búsqueda por nombre o país y facetas. Siempre a la izquierda; filtra toda la página. */
export function Buscador() {
  const { datos, medios, busqueda, filtros, cambiarBusqueda, alternarFiltro, limpiarFiltros } = useStoryline()
  const etiqueta = (f: Faceta, valor: string) => {
    const catalogo: Record<string, string> | undefined = f.catalogo && datos.catalogos[f.catalogo]
    return catalogo?.[valor] ?? valor
  }
  const activos = FACETAS.flatMap((f) =>
    (filtros[f.id] ?? []).map((valor) => ({ faceta: f.id, valor, texto: etiqueta(f, valor) })),
  )
  const hayFiltros = busqueda !== '' || activos.length > 0

  return (
    <aside className="buscador" aria-label="Buscador">
      <h2>Buscador</h2>
      <label className="buscador-campo">
        <span>Nombre o país</span>
        <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5L20 20" />
        </svg>
        <input
          type="search"
          value={busqueda}
          placeholder="Ej.: Perú"
          onChange={(e) => cambiarBusqueda(e.target.value)}
        />
      </label>
      <p className="buscador-total" role="status">
        <strong>{medios.length}</strong> de {datos.medios.length} medios
      </p>

      {hayFiltros && (
        <div className="buscador-activos">
          {activos.length > 0 && (
            <ul aria-label="Filtros activos">
              {activos.map(({ faceta, valor, texto }) => (
                <li key={`${faceta}-${valor}`}>
                  <button type="button" aria-label={`Quitar ${texto}`} onClick={() => alternarFiltro(faceta, valor)}>
                    {texto}
                    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 7l10 10M17 7L7 17" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="buscador-limpiar" onClick={limpiarFiltros}>
            Quitar todo
          </button>
        </div>
      )}

      {EN_EL_PANEL.map((f) => {
        const conteo = contarFaceta(datos.medios, f, filtros, busqueda)
        const valores = f.catalogo ? Object.keys(datos.catalogos[f.catalogo]) : [...conteo.keys()]
        return (
          <fieldset key={f.id}>
            <legend>{f.etiqueta}</legend>
            {valores.map((valor) => {
              const elegido = filtros[f.id]?.includes(valor) ?? false
              const cantidad = conteo.get(valor) ?? 0
              return (
                <label key={valor}>
                  <input
                    type="checkbox"
                    checked={elegido}
                    disabled={cantidad === 0 && !elegido}
                    onChange={() => alternarFiltro(f.id, valor)}
                  />
                  <span>{etiqueta(f, valor)}</span>
                  <span className="buscador-conteo">{cantidad}</span>
                </label>
              )
            })}
          </fieldset>
        )
      })}
    </aside>
  )
}
