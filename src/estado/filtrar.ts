import type { Medio } from '../datos/tipos'
import { FACETAS, type Faceta } from './facetas'
import type { Filtros } from './url'

/** Sin tildes ni mayúsculas, para que "peru" encuentre "Perú". */
const simplificar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/**
 * O entre los valores de una misma faceta, Y entre facetas distintas.
 * La búsqueda exige todas sus palabras en el nombre o en el país.
 */
export function filtrarMedios(medios: Medio[], filtros: Filtros, busqueda = ''): Medio[] {
  const activas = FACETAS.filter((f) => filtros[f.id]?.length)
  const palabras = simplificar(busqueda).split(/\s+/).filter(Boolean)
  return medios.filter((medio) => {
    if (!activas.every((f) => f.valores(medio).some((valor) => filtros[f.id].includes(valor)))) return false
    if (palabras.length === 0) return true
    const texto = simplificar(`${medio.medio_nombre} ${medio.medio_pais.replaceAll('_', ' ')}`)
    return palabras.every((palabra) => texto.includes(palabra))
  })
}

/** Cuántos medios quedarían con cada valor de una faceta. Aplica todos los filtros menos los de esa faceta. */
export function contarFaceta(medios: Medio[], faceta: Faceta, filtros: Filtros, busqueda = ''): Map<string, number> {
  const { [faceta.id]: _, ...otros } = filtros
  const conteo = new Map<string, number>()
  for (const valor of filtrarMedios(medios, otros, busqueda).flatMap(faceta.valores)) {
    conteo.set(valor, (conteo.get(valor) ?? 0) + 1)
  }
  return conteo
}

/** Agrega el valor si no está y lo quita si ya estaba. */
export function alternarValor(filtros: Filtros, faceta: string, valor: string): Filtros {
  const { [faceta]: actuales = [], ...resto } = filtros
  const nuevos = actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor]
  return nuevos.length > 0 ? { ...resto, [faceta]: nuevos } : resto
}
