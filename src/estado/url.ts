import { FACETAS } from './facetas'

/** Valores elegidos por faceta. Solo aparecen las facetas con al menos un valor. */
export type Filtros = Record<string, string[]>

export interface EstadoUrl {
  busqueda: string
  filtros: Filtros
  /** `null` cuando la URL no indica escena. */
  escena: string | null
  pagina: number
}

export function leerUrl(search: string): EstadoUrl {
  const params = new URLSearchParams(search)
  const filtros: Filtros = {}
  for (const { id } of FACETAS) {
    const valores = [...new Set(params.getAll(id).filter(Boolean))]
    if (valores.length > 0) filtros[id] = valores
  }
  const pagina = Number(params.get('pagina'))
  return {
    busqueda: params.get('q') ?? '',
    filtros,
    escena: params.get('escena'),
    pagina: Number.isSafeInteger(pagina) && pagina > 0 ? pagina : 1,
  }
}

/** Ejemplo: `?pais=ecuador&pais=peru&escena=panorama`. Omite los valores por defecto. */
export function escribirUrl({ busqueda, filtros, escena, pagina }: EstadoUrl): string {
  const params = new URLSearchParams()
  if (busqueda) params.set('q', busqueda)
  for (const { id } of FACETAS) {
    for (const valor of filtros[id] ?? []) params.append(id, valor)
  }
  if (escena) params.set('escena', escena)
  if (pagina > 1) params.set('pagina', String(pagina))
  const texto = params.toString()
  return texto && `?${texto}`
}
