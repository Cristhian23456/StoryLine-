import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import type { CampoWeb, DatosMedios } from './tipos'

const ruta = new URL('../../public/datos/datos_medios.json', import.meta.url)
const { medios, variables_web }: DatosMedios = JSON.parse(readFileSync(ruta, 'utf8'))
const campos = Object.keys(variables_web) as CampoWeb[]

it('cada variable web tiene grupo y etiqueta', () => {
  const porGrupo: Record<string, number> = {}
  for (const { grupo } of Object.values(variables_web)) porGrupo[grupo] = (porGrupo[grupo] ?? 0) + 1
  expect(porGrupo).toEqual({
    idioma: 4,
    accesibilidad: 13,
    interactividad: 6,
    actualizacion: 4,
    tendencias: 6,
    financiamiento: 4,
  })
  expect(variables_web.idioma_ingles.etiqueta).toBe('Inglés')
  expect(variables_web.acceso_alto_contraste.etiqueta).toBe('Alto contraste')
})

it('las variables web son null solo en los medios sin plataforma web', () => {
  for (const medio of medios) {
    for (const campo of campos) {
      expect(typeof medio[campo], `${medio.medio_nombre}: ${campo}`).toBe(
        medio.red_plataforma_web ? 'boolean' : 'object',
      )
    }
  }
})
