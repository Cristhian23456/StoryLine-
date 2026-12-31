/** Límite inferior de cada tono del mapa, de menos a más medios. */
export const TRAMOS = [
  { desde: 1, etiqueta: '1 a 4' },
  { desde: 5, etiqueta: '5 a 14' },
  { desde: 15, etiqueta: '15 a 29' },
  { desde: 30, etiqueta: '30 o más' },
]

/** De 0 (sin medios) a 4 (30 o más). */
export function tono(cantidad: number): number {
  return TRAMOS.filter((t) => cantidad >= t.desde).length
}
