import { Pendiente } from '../componentes/Pendiente'
import { useStoryline } from '../estado/contexto'

export function Buscador() {
  const { datos, medios, busqueda, filtros, limpiarFiltros } = useStoryline()
  const hayFiltros = busqueda !== '' || Object.keys(filtros).length > 0
  return (
    <aside className="buscador" aria-label="Buscador">
      <h2>Buscador</h2>
      <p role="status">
        <strong>{medios.length}</strong> de {datos.medios.length} medios
      </p>
      {hayFiltros && (
        <button type="button" onClick={limpiarFiltros}>
          Quitar filtros
        </button>
      )}
      <Pendiente archivo="src/buscador/Buscador.tsx">
        Búsqueda libre, facetas con conteos cruzados y chips de filtros activos.
      </Pendiente>
    </aside>
  )
}
