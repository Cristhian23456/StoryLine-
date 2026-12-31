import { flushSync } from 'react-dom'
import { useStoryline } from '../estado/contexto'
import { ESCENAS } from './escenas'

export const ID_APARTADOS = 'apartados'
export const ID_ESCENA = 'escena'

/** Escena elegida, sus vecinas y cómo abrir otra. */
export function useEscena() {
  const { escena, cambiarEscena } = useStoryline()
  const i = Math.max(
    ESCENAS.findIndex((e) => e.id === escena),
    0,
  )

  const abrir = (id: string) => {
    // flushSync: la escena nueva ya está puesta al desplazarse, aunque su alto sea distinto.
    flushSync(() => cambiarEscena(id))
    const apartados = document.getElementById(ID_APARTADOS)
    const panel = document.getElementById(ID_ESCENA)
    if (!apartados || !panel) return
    // Deja a la vista las tarjetas y la escena; si las tarjetas ocupan media pantalla (celular), solo la escena.
    const alto = panel.getBoundingClientRect().top - apartados.getBoundingClientRect().top
    const destino = alto > window.innerHeight / 2 ? panel : apartados
    destino.scrollIntoView()
  }

  return {
    i,
    actual: ESCENAS[i],
    anterior: i > 0 ? ESCENAS[i - 1] : null,
    siguiente: i < ESCENAS.length - 1 ? ESCENAS[i + 1] : null,
    abrir,
  }
}
