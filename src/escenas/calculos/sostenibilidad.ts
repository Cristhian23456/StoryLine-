import type { CampoWeb, Medio } from '../../datos/tipos'

export const FUENTES = [
  { campo: 'financiamiento_publicidad', etiqueta: 'Publicidad' },
  { campo: 'financiamiento_patrocinado', etiqueta: 'Contenido patrocinado' },
  { campo: 'financiamiento_suscripcion', etiqueta: 'Suscripción' },
  { campo: 'financiamiento_donativo', etiqueta: 'Donativos' },
] as const satisfies { campo: CampoWeb; etiqueta: string }[]

export interface Conteo {
  id: string
  etiqueta: string
  cantidad: number
}

export interface ResumenSostenibilidad {
  /** Medios con plataforma web: el denominador de todos los porcentajes. */
  base: number
  /** Medios sin plataforma web: sus campos son `null` (no aplica). */
  noAplica: number
  fuentes: Conteo[]
  /** Cuántos medios usan 0, 1, 2, 3 y 4 de las fuentes. */
  porNumeroDeFuentes: number[]
  soloPublicidad: number
  diversificacion: Conteo[]
  /** Medios con al menos una actividad distinta de "ninguno". */
  conDiversificacion: number
  /** Medios con más de una respuesta: la razón de que los porcentajes no sumen 100. */
  conVariasRespuestas: number
  /** Medios que marcaron "ninguno" junto con otra opción. */
  ningunoConOtra: number
}

/** `etiquetas` es `catalogos.financiamiento_diversificacion`: así aparecen también los valores con 0 medios. */
export function resumirSostenibilidad(
  medios: Medio[],
  etiquetas: Record<string, string>,
): ResumenSostenibilidad {
  const conWeb = medios.filter((m) => m.red_plataforma_web)
  const contar = (cumple: (m: Medio) => boolean) => conWeb.filter(cumple).length
  const usadas = (m: Medio) => FUENTES.filter(({ campo }) => m[campo] === true)
  const respuestas = (m: Medio) => m.financiamiento_diversificacion ?? []

  const diversificacion = Object.entries(etiquetas)
    .map(([id, etiqueta]) => ({ id, etiqueta, cantidad: contar((m) => respuestas(m).includes(id)) }))
    .sort((a, b) => b.cantidad - a.cantidad)

  return {
    base: conWeb.length,
    noAplica: medios.length - conWeb.length,
    fuentes: FUENTES.map(({ campo, etiqueta }) => ({
      id: campo,
      etiqueta,
      cantidad: contar((m) => m[campo] === true),
    })).sort((a, b) => b.cantidad - a.cantidad),
    porNumeroDeFuentes: [0, 1, 2, 3, 4].map((n) => contar((m) => usadas(m).length === n)),
    soloPublicidad: contar((m) => {
      const fuentes = usadas(m)
      return fuentes.length === 1 && fuentes[0].campo === 'financiamiento_publicidad'
    }),
    diversificacion,
    conDiversificacion: contar((m) => respuestas(m).some((v) => v !== 'ninguno')),
    conVariasRespuestas: contar((m) => respuestas(m).length > 1),
    ningunoConOtra: contar((m) => respuestas(m).includes('ninguno') && respuestas(m).length > 1),
  }
}
