import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DatosMedios } from '../../datos/tipos'
import { resumirAuditoria } from './auditoria'
import { porcentaje, textoPorcentaje } from './formato'
import { resumirSostenibilidad } from './sostenibilidad'

const ruta = new URL('../../../public/datos/datos_medios.json', import.meta.url)
const { medios, catalogos }: DatosMedios = JSON.parse(readFileSync(ruta, 'utf8'))
const etiquetas = catalogos.financiamiento_diversificacion

describe('sostenibilidad', () => {
  const r = resumirSostenibilidad(medios, etiquetas)
  const cantidad = (id: string) => [...r.fuentes, ...r.diversificacion].find((c) => c.id === id)?.cantidad

  it('usa como base los 161 medios con web', () => {
    expect([r.base, r.noAplica]).toEqual([161, 39])
  })

  it('cuenta las cuatro fuentes', () => {
    expect(cantidad('financiamiento_publicidad')).toBe(144)
    expect(cantidad('financiamiento_patrocinado')).toBe(50)
    expect(cantidad('financiamiento_suscripcion')).toBe(77)
    expect(cantidad('financiamiento_donativo')).toBe(27)
    expect(r.porNumeroDeFuentes.reduce((a, b) => a + b)).toBe(161)
  })

  it('separa los valores múltiples y conserva "ninguno"', () => {
    expect(cantidad('ninguno')).toBe(82)
    expect(cantidad('eventos')).toBe(32)
    expect(r.ningunoConOtra).toBe(2)
    expect(r.conDiversificacion).toBe(161 - 80)
  })

  it('no cuenta los medios sin web como "no"', () => {
    const sinWeb = resumirSostenibilidad(medios.filter((m) => !m.red_plataforma_web), etiquetas)
    expect([sinWeb.base, sinWeb.noAplica]).toEqual([0, 39])
    expect(sinWeb.porNumeroDeFuentes).toEqual([0, 0, 0, 0, 0])
  })
})

describe('auditoría', () => {
  const r = resumirAuditoria(medios)

  it('indica 195 de 200 consultados', () => {
    expect([r.consultados, r.total]).toEqual([195, 200])
  })

  it('coincide con la tabla de calidad_datos.md', () => {
    const filas = r.variables.map((v) => [
      v.coincide, v.difiere, textoPorcentaje(porcentaje(v.coincide, v.comparables)),
      v.noSabe, v.invalido, v.valorDondeNoAplica, v.noAplica,
    ])
    expect(filas).toEqual([
      [113, 18, '86,3 %', 64, 0, 0, 0],
      [113, 24, '82,5 %', 57, 1, 0, 0],
      [46, 16, '74,2 %', 37, 1, 7, 88],
      [28, 17, '62,2 %', 54, 1, 2, 93],
      [65, 45, '59,1 %', 85, 0, 0, 0],
    ])
  })

  it('conserva los 3 valores fuera de catálogo con su respuesta cruda', () => {
    expect(r.fueraDeCatalogo.map((f) => f.valorCrudo).sort()).toEqual(['1987', 'hibrido', 'television'])
    for (const f of r.fueraDeCatalogo) expect(f.respuestaCruda).toContain(`"${f.valorCrudo}"`)
  })
})

it('sin base no hay porcentaje', () => {
  expect(porcentaje(0, 0)).toBeNull()
  expect(textoPorcentaje(null)).toBe('sin base')
})
