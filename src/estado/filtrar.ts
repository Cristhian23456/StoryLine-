import type { Medio } from '../datos/tipos'
import { FACETAS } from './facetas'
import type { Filtros } from './url'

/** O entre los valores de una misma faceta, Y entre facetas distintas. */
export function filtrarMedios(medios: Medio[], filtros: Filtros): Medio[] {
  const activas = FACETAS.filter((f) => filtros[f.id]?.length)
  return medios.filter((medio) =>
    activas.every((f) => f.valores(medio).some((valor) => filtros[f.id].includes(valor))),
  )
}

/** Agrega el valor si no está y lo quita si ya estaba. */
export function alternarValor(filtros: Filtros, faceta: string, valor: string): Filtros {
  const { [faceta]: actuales = [], ...resto } = filtros
  const nuevos = actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor]
  return nuevos.length > 0 ? { ...resto, [faceta]: nuevos } : resto
}
