import type { CSSProperties } from 'react'
import { useStoryline } from '../estado/contexto'
import { ESCENAS } from './escenas'
import { MiniGrafico } from './MiniGrafico'
import { ID_APARTADOS, useEscena } from './useEscena'

/** Resumen y menú a la vez: cada tarjeta adelanta el indicador de su escena y la abre. */
export function Apartados() {
  const { medios, datos } = useStoryline()
  const { actual, abrir } = useEscena()
  return (
    <nav className="apartados" id={ID_APARTADOS} aria-labelledby="titulo-apartados">
      <h2 id="titulo-apartados">Lo esencial de cada apartado</h2>
      <ol>
        {ESCENAS.map(({ id, titulo, indicador, icono, color }, n) => {
          const dato = indicador(medios, datos)
          return (
            <li key={id} className="con-color" style={{ '--color': color } as CSSProperties}>
              <button type="button" aria-current={id === actual.id ? 'step' : undefined} onClick={() => abrir(id)}>
                <strong>
                  <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={icono} />
                  </svg>
                  {n + 1}. {titulo}
                </strong>
                <span className="cifra">{dato?.cifra ?? 'Sin base'}</span>
                <span className="detalle">{dato?.texto ?? 'No se puede calcular con estos medios'}</span>
                {dato && <MiniGrafico grafico={dato.grafico} />}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
