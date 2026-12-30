/** Forma de public/datos/datos_medios.json, generado por scripts/preparar_datos.py. */

export type Red = 'facebook' | 'instagram' | 'x' | 'youtube'

export type CampoIA =
  | 'medio_ciudad'
  | 'medio_origen'
  | 'medio_tipo'
  | 'medio_anio_fundacion_tradicional'
  | 'medio_anio_fundacion_digital'

export type EstadoComparacion =
  | 'coincide'
  | 'coincide_alias'
  | 'difiere'
  | 'ia_no_sabe'
  | 'ia_valor_invalido'
  | 'ia_valor_donde_no_aplica'
  | 'no_aplica'
  | 'sin_consulta'

/** Variables sí/no de la plataforma web. */
export type CampoWeb =
  | 'idioma_espaniol'
  | 'idioma_ingles'
  | 'idioma_portugues'
  | 'idioma_otros'
  | 'acceso_busqueda_simple'
  | 'acceso_busqueda_avanzada'
  | 'acceso_hemeroteca'
  | 'acceso_mapa_sitio'
  | 'acceso_descripcion_fotos'
  | 'acceso_opcion_escucha'
  | 'acceso_tamano_letra'
  | 'acceso_alto_contraste'
  | 'acceso_autor_noticia'
  | 'acceso_enlace_interno'
  | 'acceso_enlace_relacionado'
  | 'acceso_enlace_externo'
  | 'acceso_noticias_agencias'
  | 'interac_cobertura_vivo'
  | 'interac_blogs'
  | 'interac_foros'
  | 'interac_whatsapp'
  | 'interac_encuestas'
  | 'interac_chatbot'
  | 'actualizacion_fecha_portal'
  | 'actualizacion_hora_noticia'
  | 'actualizacion_fecha_noticia'
  | 'actualizacion_ultima_hora'
  | 'tendencia_inmersivo'
  | 'tendencia_open_data'
  | 'tendencia_mojo'
  | 'tendencia_drone'
  | 'tendencia_mashup'
  | 'tendencia_otros'
  | 'financiamiento_publicidad'
  | 'financiamiento_patrocinado'
  | 'financiamiento_suscripcion'
  | 'financiamiento_donativo'

export type CampoCatalogo =
  | 'medio_pais'
  | 'contexto_alcance'
  | 'contexto_sector'
  | 'medio_origen'
  | 'medio_tipo'
  | 'medio_tema'
  | 'medio_tema_especializado'
  | 'contexto_temporalidad'
  | 'financiamiento_diversificacion'

export type GrupoWeb =
  | 'idioma'
  | 'accesibilidad'
  | 'interactividad'
  | 'actualizacion'
  | 'tendencias'
  | 'financiamiento'

/** `null` significa "sin plataforma web": no aplica. No lo cuentes como `false`. */
type VariablesWeb = Record<CampoWeb, boolean | null>

export interface RedMedio {
  estado: 'ok' | 'sin_dato' | 'sin_cuenta'
  /** `null` si no hay cuenta o la consulta no dio número. Nunca lo reemplaces por 0. */
  seguidores: number | null
  historial: { fecha: string; seguidores: number | null; fuente: string }[]
}

export interface RespuestaIA {
  medio_ciudad: string | null
  medio_origen: string | null
  medio_tipo: string | null
  medio_anio_fundacion_tradicional: number | null
  medio_anio_fundacion_digital: number | null
  fecha_consulta: string
  modelo: string
  prompt_version: string
  /** JSON tal como lo devolvió la IA, incluidos los valores fuera de catálogo. */
  respuesta_cruda: string
}

export interface ComparacionIA {
  estado: EstadoComparacion
  /** Presente cuando `estado` es `ia_valor_invalido`. */
  valor_crudo?: string | number
  /** Año de la IA menos año del tesista, cuando ambos existen y difieren. */
  diferencia_anios?: number
}

export interface Medio extends VariablesWeb {
  medio_id: string
  respuesta_marca_temporal: string
  medio_fecha_actualizacion: string
  medio_pais: string
  /** Texto original. Para filtrar y agrupar usa `medio_ciudad_canonica`. */
  medio_ciudad: string
  medio_nombre: string
  medio_nombre_normalizado: string
  contexto_alcance: 'global' | 'nacional' | 'local' | 'hiperlocal'
  contexto_sector: 'publico' | 'privado'
  medio_origen: 'nativo_digital' | 'migrante_digital'
  /** `null` en los nativos digitales: no aplica. */
  medio_tipo: string | null
  /** `null` en los nativos digitales: no aplica. */
  medio_anio_fundacion_tradicional: number | null
  medio_anio_fundacion_digital: number
  medio_tema: 'general' | 'especializado'
  medio_tema_especializado: string | null
  red_app_movil: boolean
  red_x_url_usuario: string | null
  red_facebook_url_usuario: string | null
  red_instagram_url_usuario: string | null
  red_youtube_url_usuario: string | null
  red_plataforma_web: boolean
  medio_url: string | null
  medio_url_normalizada: string | null
  medio_num_secciones: number | null
  contexto_temporalidad: string | null
  /** `null` sin plataforma web. "ninguno" es una respuesta válida. */
  financiamiento_diversificacion: string[] | null
  medio_ciudad_canonica: string
  redes: Record<Red, RedMedio>
  /** `null` en los medios que no se consultaron a la IA. */
  ia: RespuestaIA | null
  comparacion_ia: Record<CampoIA, ComparacionIA>
}

export interface DatosMedios {
  meta: {
    fuentes: Record<string, { filas: number; sha256: string }>
    vacios_estructurales: Record<string, string[]>
    estados_red: Record<RedMedio['estado'], string>
    estados_comparacion_ia: Record<EstadoComparacion, string>
    zonas_horarias: Record<string, string>
  }
  /** Etiqueta legible de cada valor: `catalogos.medio_pais.peru` es "Perú". */
  catalogos: Record<CampoCatalogo, Record<string, string>>
  /** Grupo y etiqueta de cada variable sí/no: `variables_web.interac_blogs` es "Blogs", de interactividad. */
  variables_web: Record<CampoWeb, { grupo: GrupoWeb; etiqueta: string }>
  medios: Medio[]
}
