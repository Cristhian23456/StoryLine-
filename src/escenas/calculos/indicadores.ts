import type { CampoWeb, DatosMedios, Medio } from '../../datos/tipos'
import { resumirAuditoria } from './auditoria'
import { porcentaje, textoCantidad, textoPorcentaje } from './formato'
import { resumirSostenibilidad } from './sostenibilidad'

/** Dibujo pequeño de la tarjeta. Sale de los mismos datos que la cifra. */
export type MiniGrafico =
  /** Parte de un total, de 0 a 1. */
  | { tipo: 'parte'; valor: number }
  /** Cuántos pasos de un total, por ejemplo 6 de 13. */
  | { tipo: 'pasos'; llenos: number; total: number }
  /** Barras con nombre sobre la misma escala. */
  | { tipo: 'comparar'; barras: { etiqueta: string; valor: number }[] }
  /** Medios por año; `parte` son los que cuenta la cifra. */
  | { tipo: 'anios'; anios: { anio: number; parte: number; resto: number }[] }

/** Lo esencial de un apartado: se muestra en su tarjeta. */
export interface Indicador {
  cifra: string
  texto: string
  grafico: MiniGrafico
}

/** Recibe los medios filtrados. Devuelve `null` si no hay base para calcularlo. */
export type CalcularIndicador = (medios: Medio[], datos: DatosMedios) => Indicador | null

export function mediana(valores: number[]): number | null {
  if (valores.length === 0) return null
  const orden = [...valores].sort((a, b) => a - b)
  const mitad = Math.floor(orden.length / 2)
  return orden.length % 2 === 1 ? orden[mitad] : (orden[mitad - 1] + orden[mitad]) / 2
}

function parte(cantidad: number, base: number, texto: string): Indicador | null {
  return base > 0
    ? {
        cifra: textoPorcentaje(porcentaje(cantidad, base)),
        texto,
        grafico: { tipo: 'parte', valor: cantidad / base },
      }
    : null
}

/** Todos los años entre el primero y el último, también los que no tienen medios. */
function porAnio(medios: Medio[]): MiniGrafico {
  const anios = medios.map((m) => m.medio_anio_fundacion_digital)
  const primero = Math.min(...anios)
  const lista = Array.from({ length: Math.max(...anios) - primero + 1 }, (_, n) => ({
    anio: primero + n,
    parte: 0,
    resto: 0,
  }))
  for (const m of medios) {
    lista[m.medio_anio_fundacion_digital - primero][m.medio_origen === 'nativo_digital' ? 'parte' : 'resto']++
  }
  return { tipo: 'anios', anios: lista }
}

export const sinSitioWeb: CalcularIndicador = (medios) =>
  parte(medios.filter((m) => !m.red_plataforma_web).length, medios.length, 'no tiene sitio web')

export const nacidosEnInternet: CalcularIndicador = (medios) => {
  const nativos = medios.filter((m) => m.medio_origen === 'nativo_digital').length
  const indicador = parte(nativos, medios.length, 'nació en internet')
  return indicador && { ...indicador, grafico: porAnio(medios) }
}

export const accesibilidad: CalcularIndicador = (medios, { variables_web }) => {
  const campos = (Object.keys(variables_web) as CampoWeb[]).filter((c) => variables_web[c].grupo === 'accesibilidad')
  const tipico = mediana(
    medios.filter((m) => m.red_plataforma_web).map((m) => campos.filter((c) => m[c] === true).length),
  )
  return tipico === null
    ? null
    : {
        cifra: `${textoCantidad(tipico)} de ${campos.length}`,
        texto: 'funciones de accesibilidad en un medio típico con web',
        grafico: { tipo: 'pasos', llenos: tipico, total: campos.length },
      }
}

export const soloPublicidad: CalcularIndicador = (medios, { catalogos }) => {
  const r = resumirSostenibilidad(medios, catalogos.financiamiento_diversificacion)
  return parte(r.soloPublicidad, r.base, 'de los que tienen web solo usa publicidad como fuente')
}

export const seguidoresFacebook: CalcularIndicador = (medios) => {
  const tipico = (conWeb: boolean) =>
    mediana(
      medios
        .filter((m) => m.red_plataforma_web === conWeb)
        .flatMap((m) => m.redes.facebook.seguidores ?? []),
    )
  const con = tipico(true)
  const sin = tipico(false)
  if (con === null) return null
  return {
    cifra: textoCantidad(Math.round(con)),
    texto: `seguidores en Facebook de un medio típico con web${sin === null ? '' : `; sin web, ${textoCantidad(Math.round(sin))}`}`,
    grafico: {
      tipo: 'comparar',
      barras: [
        { etiqueta: 'Con web', valor: con },
        ...(sin === null ? [] : [{ etiqueta: 'Sin web', valor: sin }]),
      ],
    },
  }
}

export const acuerdoConIA: CalcularIndicador = (medios) => {
  const { variables } = resumirAuditoria(medios)
  const sumar = (campo: 'coincide' | 'comparables') => variables.reduce((n, v) => n + v[campo], 0)
  return parte(sumar('coincide'), sumar('comparables'), 'de acuerdo con el tesista, cuando la IA responde')
}
