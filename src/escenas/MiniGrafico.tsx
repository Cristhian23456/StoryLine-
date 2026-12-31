import type { MiniGrafico as Datos } from './calculos/indicadores'

/** Dibujo de apoyo de una tarjeta. La cifra y su texto ya dicen lo mismo, así que se oculta al lector de pantalla. */
export function MiniGrafico({ grafico }: { grafico: Datos }) {
  return (
    <span className={`mini mini-${grafico.tipo}`} aria-hidden="true">
      <Dibujo grafico={grafico} />
    </span>
  )
}

function Dibujo({ grafico }: { grafico: Datos }) {
  switch (grafico.tipo) {
    case 'parte':
      return (
        <span className="mini-pista">
          <span style={{ width: `${grafico.valor * 100}%` }} />
        </span>
      )
    case 'pasos':
      return Array.from({ length: grafico.total }, (_, n) => (
        <span key={n} className="mini-pista">
          <span style={{ width: `${Math.min(Math.max(grafico.llenos - n, 0), 1) * 100}%` }} />
        </span>
      ))
    case 'comparar': {
      const maximo = Math.max(...grafico.barras.map((b) => b.valor), 1)
      return grafico.barras.map(({ etiqueta, valor }) => (
        <span key={etiqueta} className="mini-fila">
          {etiqueta}
          <span className="mini-pista">
            <span style={{ width: `${(valor / maximo) * 100}%` }} />
          </span>
        </span>
      ))
    }
    case 'anios': {
      const maximo = Math.max(...grafico.anios.map((a) => a.parte + a.resto))
      const primero = grafico.anios[0].anio
      const ultimo = grafico.anios[grafico.anios.length - 1].anio
      return (
        <>
          <span className="mini-columnas">
            {grafico.anios.map(({ anio, parte, resto }) => (
              <span key={anio}>
                <span className="mini-anio-resto" style={{ height: `${(resto / maximo) * 100}%` }} />
                <span className="mini-anio-parte" style={{ height: `${(parte / maximo) * 100}%` }} />
              </span>
            ))}
          </span>
          <span className="mini-extremos">
            <span>{primero}</span>
            {ultimo > primero && <span>{ultimo}</span>}
          </span>
        </>
      )
    }
  }
}
