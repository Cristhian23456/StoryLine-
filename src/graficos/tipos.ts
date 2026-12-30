/** Una categoría ya contada. Es lo que recibe todo gráfico de categorías. */
export interface Conteo {
  id: string
  etiqueta: string
  cantidad: number
}

/**
 * Lo que las escenas le pasan a `Barras`. Es el acuerdo entre quien hace el gráfico (#7) y quien
 * lo usa: su aspecto puede cambiar por completo mientras estas propiedades se mantengan.
 */
export interface PropsBarras {
  titulo: string
  /** Se muestra bajo el título, por ejemplo "Base: 161 medios con plataforma web." */
  base: string
  /** Denominador de los porcentajes. No incluye los medios a los que la pregunta no aplica. */
  total: number
  /** Se dibujan en el orden recibido. */
  datos: Conteo[]
}
