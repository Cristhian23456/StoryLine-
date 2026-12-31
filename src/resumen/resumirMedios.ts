import type { Medio } from '../datos/tipos'

export interface ResumenMedios {
  total: number
  /** Cantidad de medios por país. Solo los países con alguno. */
  porPais: Map<string, number>
  /** País con más medios. `null` si hay un solo país o si varios empatan. */
  paisPrincipal: { id: string; cantidad: number } | null
  nativos: number
  migrantes: number
  conWeb: number
  sinWeb: number
  /** Primer y último año en que estos medios llegaron a internet. `null` sin medios. */
  aniosDigital: { primero: number; ultimo: number } | null
}

export function resumirMedios(medios: Medio[]): ResumenMedios {
  const porPais = new Map<string, number>()
  for (const { medio_pais } of medios) porPais.set(medio_pais, (porPais.get(medio_pais) ?? 0) + 1)
  const [primero, segundo] = [...porPais].sort((a, b) => b[1] - a[1])

  const anios = medios.map((m) => m.medio_anio_fundacion_digital)
  const nativos = medios.filter((m) => m.medio_origen === 'nativo_digital').length
  const conWeb = medios.filter((m) => m.red_plataforma_web).length

  return {
    total: medios.length,
    porPais,
    paisPrincipal: segundo && primero[1] > segundo[1] ? { id: primero[0], cantidad: primero[1] } : null,
    nativos,
    migrantes: medios.length - nativos,
    conWeb,
    sinWeb: medios.length - conWeb,
    aniosDigital: anios.length > 0 ? { primero: Math.min(...anios), ultimo: Math.max(...anios) } : null,
  }
}
