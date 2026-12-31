/** Coma decimal en todos los navegadores, sin separador de miles. */
const numero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: false })

const cantidad = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: 'always' })

/** Con punto de miles, para cantidades grandes: "1.735". */
export function textoCantidad(valor: number): string {
  return cantidad.format(valor)
}

/** Porcentaje con un decimal como máximo. Sin base no hay porcentaje: devuelve `null`, no 0. */
export function porcentaje(parte: number, base: number): number | null {
  return base > 0 ? (parte / base) * 100 : null
}

export function textoPorcentaje(valor: number | null): string {
  return valor === null ? 'sin base' : `${numero.format(valor)} %`
}

/** "a", "a y b", "a, b y c". */
export function enumerar(textos: string[]): string {
  return new Intl.ListFormat('es', { type: 'conjunction' }).format(textos)
}

export function plural(n: number, uno: string, varios: string): string {
  return `${n} ${n === 1 ? uno : varios}`
}
