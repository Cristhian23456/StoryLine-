import { Pendiente } from '../componentes/Pendiente'

export function ListaFichas() {
  return (
    <section className="fichas" aria-labelledby="titulo-fichas">
      <h2 id="titulo-fichas">Fichas de medios</h2>
      <Pendiente archivo="src/fichas/ListaFichas.tsx">
        Lista paginada de los medios filtrados y ficha de cada uno.
      </Pendiente>
    </section>
  )
}
