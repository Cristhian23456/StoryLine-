import { createContext, useContext } from 'react'
import type { DatosMedios, Medio } from '../datos/tipos'
import type { EstadoUrl } from './url'

export interface Storyline extends EstadoUrl {
  /** Todos los medios, catálogos y metadatos, sin filtrar. */
  datos: DatosMedios
  /** Medios que cumplen los filtros activos. Es lo que muestran las escenas y las fichas. */
  medios: Medio[]
  cambiarBusqueda: (texto: string) => void
  alternarFiltro: (faceta: string, valor: string) => void
  /** Quita la búsqueda y todos los filtros. Conserva la escena. */
  limpiarFiltros: () => void
  cambiarEscena: (escena: string) => void
  cambiarPagina: (pagina: number) => void
}

export const ContextoStoryline = createContext<Storyline | null>(null)

export function useStoryline(): Storyline {
  const valor = useContext(ContextoStoryline)
  if (!valor) throw new Error('useStoryline debe usarse dentro de <ProveedorStoryline>')
  return valor
}
