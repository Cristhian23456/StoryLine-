import { useMemo, useSyncExternalStore, type ReactNode } from 'react'
import type { DatosMedios } from '../datos/tipos'
import { ContextoStoryline, type Storyline } from './contexto'
import { alternarValor, filtrarMedios } from './filtrar'
import { escribirUrl, leerUrl, type EstadoUrl } from './url'

const CAMBIO_URL = 'storyline:url'

function suscribir(avisar: () => void) {
  window.addEventListener('popstate', avisar)
  window.addEventListener(CAMBIO_URL, avisar)
  return () => {
    window.removeEventListener('popstate', avisar)
    window.removeEventListener(CAMBIO_URL, avisar)
  }
}

function navegar(cambios: Partial<EstadoUrl>, modo: 'pushState' | 'replaceState' = 'pushState') {
  const { pathname, search, hash } = window.location
  const nueva = escribirUrl({ ...leerUrl(search), ...cambios })
  if (nueva === search) return
  window.history[modo](null, '', pathname + nueva + hash)
  window.dispatchEvent(new Event(CAMBIO_URL))
}

// Todo cambio de filtros vuelve a la página 1.
const acciones = {
  // replaceState: escribir una palabra no debe llenar el historial del navegador.
  cambiarBusqueda: (busqueda: string) => navegar({ busqueda, pagina: 1 }, 'replaceState'),
  alternarFiltro: (faceta: string, valor: string) =>
    navegar({ filtros: alternarValor(leerUrl(window.location.search).filtros, faceta, valor), pagina: 1 }),
  limpiarFiltros: () => navegar({ busqueda: '', filtros: {}, pagina: 1 }),
  cambiarEscena: (escena: string) => navegar({ escena }),
  cambiarPagina: (pagina: number) => navegar({ pagina }),
}

/** La URL es la única fuente de verdad: aquí no hay otra copia de los filtros. */
export function ProveedorStoryline({ datos, children }: { datos: DatosMedios; children: ReactNode }) {
  const search = useSyncExternalStore(suscribir, () => window.location.search)
  const valor = useMemo<Storyline>(() => {
    const estado = leerUrl(search)
    return { ...estado, ...acciones, datos, medios: filtrarMedios(datos.medios, estado.filtros, estado.busqueda) }
  }, [search, datos])
  return <ContextoStoryline value={valor}>{children}</ContextoStoryline>
}
