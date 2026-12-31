import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DatosMedios } from '../../datos/tipos'
import * as indicadores from './indicadores'

const ruta = new URL('../../../public/datos/datos_medios.json', import.meta.url)
const datos: DatosMedios = JSON.parse(readFileSync(ruta, 'utf8'))
const { medios } = datos
const { mediana, ...calculos } = indicadores
const cifras = (lista: typeof medios) =>
  Object.fromEntries(Object.entries(calculos).map(([id, calcular]) => [id, calcular(lista, datos)?.cifra ?? null]))

describe('indicadores de los apartados', () => {
  it('calcula los seis con los 200 medios', () => {
    expect(cifras(medios)).toEqual({
      sinSitioWeb: '19,5 %',
      nacidosEnInternet: '48 %',
      accesibilidad: '6 de 13',
      soloPublicidad: '26,7 %',
      seguidoresFacebook: '53.366',
      acuerdoConIA: '75,3 %',
    })
    expect(indicadores.seguidoresFacebook(medios, datos)?.texto).toContain('sin web, 1.735')
  })

  it('sin sitio web, lo que depende de la web no se calcula', () => {
    const r = cifras(medios.filter((m) => !m.red_plataforma_web))
    expect([r.sinSitioWeb, r.accesibilidad, r.soloPublicidad, r.seguidoresFacebook]).toEqual(['100 %', null, null, null])
  })

  it('los mini gráficos usan los mismos datos que la cifra', () => {
    const anios = indicadores.nacidosEnInternet(medios, datos)?.grafico
    if (anios?.tipo !== 'anios') throw new Error('se esperaba un gráfico por año')
    expect([anios.anios[0].anio, anios.anios.at(-1)?.anio, anios.anios.length]).toEqual([1996, 2024, 29])
    expect(anios.anios.reduce((n, a) => n + a.parte, 0)).toBe(96)
    expect(anios.anios.reduce((n, a) => n + a.resto, 0)).toBe(104)
    expect(indicadores.accesibilidad(medios, datos)?.grafico).toEqual({ tipo: 'pasos', llenos: 6, total: 13 })
    expect(indicadores.sinSitioWeb(medios, datos)?.grafico).toEqual({ tipo: 'parte', valor: 0.195 })
  })

  it('sin medios no hay indicadores', () => {
    expect(Object.values(cifras([])).every((c) => c === null)).toBe(true)
  })

  it('la mediana promedia los dos valores centrales', () => {
    expect([mediana([3, 1, 2]), mediana([4, 1, 2, 3]), mediana([])]).toEqual([2, 2.5, null])
  })
})
