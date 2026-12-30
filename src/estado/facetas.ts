import type { CampoCatalogo, Medio } from '../datos/tipos'

export interface Faceta {
  /** Nombre del parámetro en la URL. */
  id: string
  etiqueta: string
  /** Catálogo con las etiquetas legibles. Sin catálogo, se muestra el valor tal cual. */
  catalogo?: CampoCatalogo
  /** Valores del medio en esta faceta. Una lista vacía significa "no aplica". */
  valores: (medio: Medio) => string[]
}

/**
 * Para agregar una faceta basta con sumar una entrada aquí: la URL y el filtrado la toman solos.
 * No uses como id los nombres reservados de url.ts: q, escena y pagina.
 */
export const FACETAS: Faceta[] = [
  { id: 'pais', etiqueta: 'País', catalogo: 'medio_pais', valores: (m) => [m.medio_pais] },
  { id: 'origen', etiqueta: 'Origen', catalogo: 'medio_origen', valores: (m) => [m.medio_origen] },
  {
    id: 'diversificacion',
    etiqueta: 'Diversificación del financiamiento',
    catalogo: 'financiamiento_diversificacion',
    valores: (m) => m.financiamiento_diversificacion ?? [],
  },
]
