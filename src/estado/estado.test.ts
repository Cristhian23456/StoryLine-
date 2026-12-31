import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { DatosMedios } from '../datos/tipos'
import { FACETAS } from './facetas'
import { alternarValor, contarFaceta, filtrarMedios } from './filtrar'
import { escribirUrl, leerUrl } from './url'

const ruta = new URL('../../public/datos/datos_medios.json', import.meta.url)
const { medios, catalogos }: DatosMedios = JSON.parse(readFileSync(ruta, 'utf8'))

describe('URL', () => {
  it('conserva el estado al escribir y volver a leer', () => {
    const estado = {
      busqueda: 'niñez & radio',
      filtros: { pais: ['ecuador', 'peru'], origen: ['nativo_digital'] },
      escena: 'panorama',
      pagina: 3,
    }
    expect(leerUrl(escribirUrl(estado))).toEqual(estado)
  })

  it('deja la URL limpia sin filtros', () => {
    expect(escribirUrl(leerUrl(''))).toBe('')
  })

  it('ignora páginas inválidas, valores repetidos y parámetros desconocidos', () => {
    const estado = leerUrl('?pagina=-2&pais=peru&pais=peru&pais=&otro=1')
    expect(estado).toEqual({ busqueda: '', filtros: { pais: ['peru'] }, escena: null, pagina: 1 })
  })
})

describe('filtrarMedios', () => {
  const contar = (filtros: Record<string, string[]>) => filtrarMedios(medios, filtros).length

  it('sin filtros devuelve los 200 medios', () => {
    expect(contar({})).toBe(200)
  })

  it('suma los valores de una misma faceta', () => {
    expect(contar({ pais: ['ecuador'] })).toBe(50)
    expect(contar({ pais: ['ecuador', 'peru'] })).toBe(64)
  })

  it('cruza facetas distintas', () => {
    const cruce = filtrarMedios(medios, { pais: ['ecuador', 'peru'], origen: ['nativo_digital'] })
    const esperados = medios.filter(
      (m) => ['ecuador', 'peru'].includes(m.medio_pais) && m.medio_origen === 'nativo_digital',
    )
    expect(cruce).toEqual(esperados)
    expect(cruce.length).toBeGreaterThan(0)
  })

  it('conserva "ninguno" y no lo confunde con los medios sin web', () => {
    const ninguno = filtrarMedios(medios, { diversificacion: ['ninguno'] })
    expect(ninguno).toHaveLength(82)
    expect(ninguno.every((m) => m.red_plataforma_web)).toBe(true)
  })
})

describe('búsqueda', () => {
  it('encuentra por país sin importar tildes ni mayúsculas', () => {
    for (const texto of ['peru', 'PERÚ', '  Perú ']) expect(filtrarMedios(medios, {}, texto)).toHaveLength(14)
    expect(filtrarMedios(medios, {}, 'costa rica').every((m) => m.medio_pais === 'costa_rica')).toBe(true)
  })

  it('encuentra un medio por su nombre y se cruza con los filtros', () => {
    const { medio_nombre, medio_pais, medio_id } = medios[0]
    const ids = (filtros: Record<string, string[]>) => filtrarMedios(medios, filtros, medio_nombre).map((m) => m.medio_id)
    expect(ids({ pais: [medio_pais] })).toContain(medio_id)
    expect(filtrarMedios(medios, { pais: ['peru'] }, 'ecuador zzz')).toEqual([])
  })
})

it('contarFaceta ignora los filtros de su propia faceta y aplica los demás', () => {
  const origen = FACETAS.find((f) => f.id === 'origen')!
  expect(Object.fromEntries(contarFaceta(medios, origen, { origen: ['nativo_digital'] }))).toEqual({
    nativo_digital: 96,
    migrante_digital: 104,
  })
  const enPeru = contarFaceta(medios, origen, { pais: ['peru'] })
  expect([...enPeru.values()].reduce((a, b) => a + b)).toBe(14)
})

it('alternarValor agrega, quita y elimina la faceta vacía', () => {
  const uno = alternarValor({}, 'pais', 'peru')
  expect(uno).toEqual({ pais: ['peru'] })
  expect(alternarValor(uno, 'pais', 'chile')).toEqual({ pais: ['peru', 'chile'] })
  expect(alternarValor(uno, 'pais', 'peru')).toEqual({})
})

it('todos los valores de las facetas tienen etiqueta en su catálogo', () => {
  for (const { id, catalogo, valores } of FACETAS) {
    if (!catalogo) continue
    for (const valor of medios.flatMap(valores)) expect(catalogos[catalogo], id).toHaveProperty(valor)
  }
})
