import { useStoryline } from '../estado/contexto'
import { Barras } from '../graficos/Barras'
import { enumerar, plural, porcentaje, textoPorcentaje } from './calculos/formato'
import { resumirSostenibilidad, type ResumenSostenibilidad } from './calculos/sostenibilidad'
import { SinMedios } from './partes/SinMedios'
import './partes/escenas.css'

function Hallazgo({ r }: { r: ResumenSostenibilidad }) {
  const maximo = r.fuentes[0].cantidad
  const principales = r.fuentes.filter((f) => f.cantidad === maximo).map((f) => f.etiqueta.toLowerCase())
  const parte = (n: number) => `${n} de ${r.base} (${textoPorcentaje(porcentaje(n, r.base))})`
  return (
    <p className="esc-hallazgo">
      {maximo === 0
        ? 'Ninguno de estos medios registra una fuente de financiamiento. '
        : principales.length === 1
          ? `La fuente más frecuente es ${principales[0]}: ${parte(maximo)}. `
          : `Las fuentes más frecuentes empatan: ${enumerar(principales)}, cada una con ${parte(maximo)}. `}
      La publicidad es la única de las cuatro fuentes en {parte(r.soloPublicidad)}. Declaran alguna actividad para
      diversificar sus ingresos {parte(r.conDiversificacion)}.
    </p>
  )
}

export function Sostenibilidad() {
  const { medios, datos } = useStoryline()
  if (medios.length === 0) return <SinMedios>Ningún medio cumple los filtros elegidos.</SinMedios>

  const r = resumirSostenibilidad(medios, datos.catalogos.financiamiento_diversificacion)
  if (r.base === 0) {
    return (
      <SinMedios>
        Los medios elegidos no tienen plataforma web, así que estas preguntas no aplican.
      </SinMedios>
    )
  }

  const base = `Base: ${plural(r.base, 'medio', 'medios')} con plataforma web.`
  return (
    <div className="esc">
      <Hallazgo r={r} />
      <p className="esc-nota">
        {base}
        {r.noAplica > 0 &&
          ` ${r.noAplica === 1 ? 'Queda fuera 1 medio' : `Quedan fuera ${r.noAplica} medios`} sin web: no aplica, y no cuenta como "no".`}
      </p>
      <div className="esc-columnas">
        <Barras
          titulo="Fuentes de financiamiento"
          base={`${base} Un medio puede tener varias fuentes, así que no suman 100 %.`}
          total={r.base}
          datos={r.fuentes}
        />
        <Barras
          titulo="Cuántas de esas fuentes combina cada medio"
          base={`${base} Cada medio cuenta una sola vez.`}
          total={r.base}
          datos={r.porNumeroDeFuentes.map((cantidad, n) => ({
            id: String(n),
            etiqueta: n === 0 ? 'Ninguna' : plural(n, 'fuente', 'fuentes'),
            cantidad,
          }))}
        />
      </div>
      <Barras
        titulo="Actividades para diversificar los ingresos"
        base={`${base} Un medio puede tener varias actividades (aquí, ${r.conVariasRespuestas}), así que no suman 100 %.`}
        total={r.base}
        datos={r.diversificacion}
      />
      <p className="esc-nota">
        "Ninguno" es una respuesta válida: el medio declaró que no diversifica.
        {r.ningunoConOtra > 0 &&
          ` ${plural(r.ningunoConOtra, 'medio marcó', 'medios marcaron')} "ninguno" junto con otra actividad; se conservan ambas respuestas.`}
      </p>
    </div>
  )
}
