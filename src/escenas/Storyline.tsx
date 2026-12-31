import { useStoryline } from '../estado/contexto'
import { ESCENAS } from './escenas'

/** Navegación mínima entre escenas. Cada escena lee los medios filtrados con useStoryline(). */
export function Storyline() {
  const { escena, cambiarEscena } = useStoryline()
  const actual = ESCENAS.find((e) => e.id === escena) ?? ESCENAS[0]
  return (
    <section className="storyline" aria-labelledby="titulo-escena">
      <nav aria-label="Escenas">
        <ol>
          {ESCENAS.map(({ id, titulo }, i) => (
            <li key={id}>
              <button
                type="button"
                aria-current={id === actual.id ? 'step' : undefined}
                onClick={() => cambiarEscena(id)}
              >
                <span className="paso">{i + 1}</span> {titulo}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <h2 id="titulo-escena">{actual.titulo}</h2>
      <actual.Componente />
    </section>
  )
}
