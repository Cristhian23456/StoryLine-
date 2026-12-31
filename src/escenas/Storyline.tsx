import { useRef, type CSSProperties } from 'react'
import { ESCENAS } from './escenas'
import { ID_ESCENA, useEscena } from './useEscena'

/** Escena elegida, con botones para leerlas en orden. Cada escena lee los medios filtrados con useStoryline(). */
export function Storyline() {
  const { i, actual, anterior, siguiente, abrir } = useEscena()
  const titulo = useRef<HTMLHeadingElement>(null)
  const pasarA = (id: string) => {
    abrir(id)
    titulo.current?.focus({ preventScroll: true })
  }

  return (
    <section
      className="storyline con-color"
      id={ID_ESCENA}
      aria-labelledby="titulo-escena"
      style={{ '--color': actual.color } as CSSProperties}
    >
      <header className="storyline-titulo">
        <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
          <path d={actual.icono} />
        </svg>
        <h2 id="titulo-escena" ref={titulo} tabIndex={-1}>
          {actual.titulo}
        </h2>
        <p className="avance">
          Apartado {i + 1} de {ESCENAS.length}
        </p>
      </header>
      <div className="storyline-cuerpo">
        <actual.Componente />
        <div className="pasar">
          {anterior && (
            <button type="button" onClick={() => pasarA(anterior.id)}>
              Anterior: {anterior.titulo}
            </button>
          )}
          {siguiente && (
            <button type="button" className="siguiente" onClick={() => pasarA(siguiente.id)}>
              Siguiente: {siguiente.titulo}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
