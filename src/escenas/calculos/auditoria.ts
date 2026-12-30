import type { CampoIA, EstadoComparacion, Medio } from '../../datos/tipos'

export const VARIABLES: { campo: CampoIA; etiqueta: string }[] = [
  { campo: 'medio_ciudad', etiqueta: 'Ciudad' },
  { campo: 'medio_origen', etiqueta: 'Origen' },
  { campo: 'medio_tipo', etiqueta: 'Tipo de medio' },
  { campo: 'medio_anio_fundacion_tradicional', etiqueta: 'Año de fundación tradicional' },
  { campo: 'medio_anio_fundacion_digital', etiqueta: 'Año de fundación digital' },
]

export interface ResumenVariable {
  campo: CampoIA
  etiqueta: string
  /** Incluye las ciudades que coinciden por alias. */
  coincide: number
  coincideAlias: number
  difiere: number
  noSabe: number
  invalido: number
  valorDondeNoAplica: number
  noAplica: number
  /** Base del acuerdo: ambos dieron un valor válido. */
  comparables: number
  /** Base de "no sabe": medios consultados a los que la variable sí aplica. */
  aplicables: number
}

export interface FueraDeCatalogo {
  medioId: string
  nombre: string
  campo: CampoIA
  etiqueta: string
  valorTesista: string | number | null
  valorCrudo: string | number | undefined
  respuestaCruda: string
}

export function resumirVariable(medios: Medio[], campo: CampoIA, etiqueta: string): ResumenVariable {
  const n = (estado: EstadoComparacion) =>
    medios.filter((m) => m.comparacion_ia[campo].estado === estado).length
  const coincideAlias = n('coincide_alias')
  const coincide = n('coincide') + coincideAlias
  const difiere = n('difiere')
  const noSabe = n('ia_no_sabe')
  const invalido = n('ia_valor_invalido')
  const comparables = coincide + difiere
  return {
    campo,
    etiqueta,
    coincide,
    coincideAlias,
    difiere,
    noSabe,
    invalido,
    valorDondeNoAplica: n('ia_valor_donde_no_aplica'),
    noAplica: n('no_aplica'),
    comparables,
    aplicables: comparables + noSabe + invalido,
  }
}

export function resumirAuditoria(medios: Medio[]) {
  const fueraDeCatalogo: FueraDeCatalogo[] = medios.flatMap((m) =>
    VARIABLES.filter(({ campo }) => m.comparacion_ia[campo].estado === 'ia_valor_invalido').map(
      ({ campo, etiqueta }) => ({
        medioId: m.medio_id,
        nombre: m.medio_nombre,
        campo,
        etiqueta,
        valorTesista: m[campo],
        valorCrudo: m.comparacion_ia[campo].valor_crudo,
        respuestaCruda: m.ia?.respuesta_cruda ?? '',
      }),
    ),
  )
  return {
    total: medios.length,
    consultados: medios.filter((m) => m.ia !== null).length,
    variables: VARIABLES.map(({ campo, etiqueta }) => resumirVariable(medios, campo, etiqueta)),
    fueraDeCatalogo,
  }
}
