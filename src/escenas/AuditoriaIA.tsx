import type { CampoCatalogo, DatosMedios } from '../datos/tipos'
import { useStoryline } from '../estado/contexto'
import {
  resumirAuditoria,
  type FueraDeCatalogo,
  type ResumenVariable,
} from './calculos/auditoria'
import { enumerar, plural, porcentaje, textoPorcentaje } from './calculos/formato'
import { SinMedios } from './partes/SinMedios'
import './partes/escenas.css'

const SEGMENTOS = [
  { clave: 'coincide', etiqueta: 'Coincide' },
  { clave: 'difiere', etiqueta: 'Difiere' },
  { clave: 'noSabe', etiqueta: 'La IA no sabe' },
  { clave: 'invalido', etiqueta: 'Fuera de catálogo o formato' },
] as const

const acuerdo = (v: ResumenVariable) => porcentaje(v.coincide, v.comparables)

function Hallazgo({ variables }: { variables: ResumenVariable[] }) {
  const conBase = variables.filter((v) => v.comparables > 0)
  const respuestas = variables.reduce((n, v) => n + v.aplicables, 0)
  const vacias = variables.reduce((n, v) => n + v.noSabe, 0)
  const valores = conBase.map((v) => acuerdo(v) ?? 0)
  const alto = Math.max(...valores)
  const bajo = Math.min(...valores)
  const nombres = (valor: number) =>
    enumerar(
      conBase
        .filter((v) => acuerdo(v) === valor)
        .map((v) => `${v.etiqueta.toLowerCase()} (${v.coincide} de ${v.comparables})`),
    )
  return (
    <p className="esc-hallazgo">
      {conBase.length === 0
        ? 'No hay respuestas comparables entre el tesista y la IA en esta selección. '
        : alto === bajo
          ? `El acuerdo es del ${textoPorcentaje(alto)} en todo lo comparable: ${nombres(alto)}. `
          : `El mayor acuerdo es del ${textoPorcentaje(alto)}, en ${nombres(alto)}; el menor, del ${textoPorcentaje(bajo)}, en ${nombres(bajo)}. `}
      {respuestas > 0 &&
        `La IA no supo responder en ${vacias} de ${respuestas} casos (${textoPorcentaje(porcentaje(vacias, respuestas))}), y esos casos no entran en el acuerdo.`}
    </p>
  )
}

function Variable({ v }: { v: ResumenVariable }) {
  return (
    <li>
      <h4>{v.etiqueta}</h4>
      {v.aplicables === 0 ? (
        <p className="esc-nota">No aplica o no se consultó en ninguno de los medios elegidos.</p>
      ) : (
        <>
          <p>
            <strong>Acuerdo: {textoPorcentaje(acuerdo(v))}</strong> ({v.coincide} de {v.comparables} comparables)
            {' · '}
            <strong>La IA no sabe: {textoPorcentaje(porcentaje(v.noSabe, v.aplicables))}</strong> ({v.noSabe} de{' '}
            {v.aplicables} consultados)
          </p>
          <div className="esc-apilada" aria-hidden="true">
            {SEGMENTOS.map(
              ({ clave, etiqueta }) =>
                v[clave] > 0 && (
                  <span
                    key={clave}
                    className={`esc-${clave}`}
                    style={{ flexGrow: v[clave] }}
                    title={`${etiqueta}: ${v[clave]} de ${v.aplicables}`}
                  />
                ),
            )}
          </div>
        </>
      )}
    </li>
  )
}

function TablaDetalle({ variables }: { variables: ResumenVariable[] }) {
  return (
    <details>
      <summary>Ver todos los conteos en una tabla</summary>
      <div className="esc-desliza" role="region" aria-label="Conteos por variable" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Variable</th>
              {SEGMENTOS.map((s) => (
                <th key={s.clave} scope="col">
                  {s.etiqueta}
                </th>
              ))}
              <th scope="col">La IA dio un valor donde no aplica</th>
              <th scope="col">No aplica</th>
            </tr>
          </thead>
          <tbody>
            {variables.map((v) => (
              <tr key={v.campo}>
                <th scope="row">{v.etiqueta}</th>
                {SEGMENTOS.map((s) => (
                  <td key={s.clave}>{v[s.clave]}</td>
                ))}
                <td>{v.valorDondeNoAplica}</td>
                <td>{v.noAplica}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

function etiquetaTesista(f: FueraDeCatalogo, catalogos: DatosMedios['catalogos']) {
  if (f.valorTesista === null) return 'no aplica'
  const catalogo: Record<string, string> | undefined = catalogos[f.campo as CampoCatalogo]
  return catalogo?.[f.valorTesista] ?? String(f.valorTesista)
}

export function AuditoriaIA() {
  const { medios, datos } = useStoryline()
  if (medios.length === 0) return <SinMedios>Ningún medio cumple los filtros elegidos.</SinMedios>

  const { total, consultados, variables, fueraDeCatalogo } = resumirAuditoria(medios)
  if (consultados === 0) {
    return <SinMedios>Ninguno de los medios elegidos se consultó a la IA.</SinMedios>
  }

  const ia = medios.find((m) => m.ia)?.ia
  const alias = variables.reduce((n, v) => n + v.coincideAlias, 0)
  return (
    <div className="esc">
      <Hallazgo variables={variables} />
      <p className="esc-nota">
        Se consultaron {consultados} de {plural(total, 'medio', 'medios')} con <code>{ia?.modelo}</code> (prompt{' '}
        <code>{ia?.prompt_version}</code>). El dato del tesista es la referencia para comparar, no una verdad
        comprobada: una diferencia no indica quién se equivoca.
      </p>

      <section aria-labelledby="esc-acuerdo">
        <h3 id="esc-acuerdo">Acuerdo por variable</h3>
        <ul className="esc-leyenda" aria-hidden="true">
          {SEGMENTOS.map(({ clave, etiqueta }) => (
            <li key={clave}>
              <span className={`esc-${clave}`} /> {etiqueta}
            </li>
          ))}
        </ul>
        <ul className="esc-variables">
          {variables.map((v) => (
            <Variable key={v.campo} v={v} />
          ))}
        </ul>
        <p className="esc-nota">
          El acuerdo se calcula solo donde ambos dieron un valor válido. El tipo y el año tradicional no aplican a los
          nativos digitales.
          {alias > 0 &&
            ` En ciudad, ${plural(alias, 'coincidencia es', 'coincidencias son')} de la misma ciudad escrita con otro nombre.`}
        </p>
        <TablaDetalle variables={variables} />
      </section>

      <section aria-labelledby="esc-crudas">
        <h3 id="esc-crudas">Valores fuera de catálogo o de formato ({fueraDeCatalogo.length})</h3>
        {fueraDeCatalogo.length === 0 ? (
          <p className="esc-nota">No hay ninguno entre los medios elegidos.</p>
        ) : (
          <ul className="esc-crudas">
            {fueraDeCatalogo.map((f) => (
              <li key={`${f.medioId}-${f.campo}`}>
                <h4>{f.nombre}</h4>
                <p>
                  {f.etiqueta}: la IA respondió <code>{JSON.stringify(f.valorCrudo)}</code>
                  {f.campo.includes('_anio_') && ' como texto, no como número'}. El tesista registró{' '}
                  {etiquetaTesista(f, datos.catalogos)}.
                </p>
                <p className="esc-nota">Respuesta cruda:</p>
                <pre>{f.respuestaCruda}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
