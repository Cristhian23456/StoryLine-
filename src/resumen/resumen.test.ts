import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DatosMedios } from '../datos/tipos'
import { CONTORNOS } from './contornos'
import { resumirMedios } from './resumirMedios'
import { tono } from './tonos'

const ruta = new URL('../../public/datos/datos_medios.json', import.meta.url)
const { medios, catalogos }: DatosMedios = JSON.parse(readFileSync(ruta, 'utf8'))
const de = (pais: string) => medios.filter((m) => m.medio_pais === pais)

describe('vista general', () => {
  it('resume los 200 medios', () => {
    const { porPais, ...r } = resumirMedios(medios)
    expect(r).toEqual({
      total: 200,
      paisPrincipal: { id: 'ecuador', cantidad: 50 },
      nativos: 96,
      migrantes: 104,
      conWeb: 161,
      sinWeb: 39,
      aniosDigital: { primero: 1996, ultimo: 2024 },
    })
    expect(porPais.size).toBe(20)
    expect([...porPais.values()].reduce((a, b) => a + b)).toBe(200)
  })

  it('no destaca un país si es el único o si hay empate', () => {
    expect(resumirMedios(de('ecuador')).paisPrincipal).toBeNull()
    // México tiene 20 medios; Colombia y Brasil, 18 cada uno.
    expect(resumirMedios([...de('colombia'), ...de('brasil')]).paisPrincipal).toBeNull()
    expect(resumirMedios([...de('mexico'), ...de('brasil')]).paisPrincipal).toEqual({ id: 'mexico', cantidad: 20 })
  })

  it('sin medios no inventa años', () => {
    const r = resumirMedios([])
    expect([r.total, r.porPais.size, r.aniosDigital]).toEqual([0, 0, null])
  })
})

describe('mapa', () => {
  it('dibuja todos los países del catálogo', () => {
    expect(Object.keys(CONTORNOS).sort()).toEqual(Object.keys(catalogos.medio_pais).sort())
    expect(Object.values(CONTORNOS).every((d) => d.startsWith('M'))).toBe(true)
  })

  it('elige el tono según la cantidad', () => {
    expect([0, 1, 4, 5, 14, 15, 29, 30, 50].map(tono)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4])
  })
})
