import { useState } from 'react'
import { plural } from '../escenas/calculos/formato'
import { useStoryline } from '../estado/contexto'
import { filtrarMedios } from '../estado/filtrar'
import { ListaPaises } from './ListaPaises'
import { Mapa } from './Mapa'
import { resumirMedios, type ResumenMedios } from './resumirMedios'
import './resumen.css'

/** "entre 1996 y 2024" o "en 2005". */
function periodo({ primero, ultimo }: { primero: number; ultimo: number }) {
  return primero === ultimo ? `en ${primero}` : `entre ${primero} y ${ultimo}`
}

function origen({ total, nativos, migrantes }: ResumenMedios) {
  if (total === 1) return ''
  if (nativos === 0) return 'Todos vienen de un medio tradicional, como un diario o una radio.'
  if (migrantes === 0) return 'Todos nacieron en internet.'
  return `${migrantes} ${migrantes === 1 ? 'viene' : 'vienen'} de un medio tradicional, como un diario o una radio, y ${nativos} ${nativos === 1 ? 'nació' : 'nacieron'} en internet.`
}

/** Portada: de cuántos medios se habla y dónde están. */
export function Resumen() {
  const { medios, datos, busqueda, filtros, alternarFiltro } = useStoryline()
  const [activo, setActivo] = useState<string | null>(null)
  const r = resumirMedios(medios)
  const todos = datos.medios.length
  const completo = r.total === todos
  const etiquetas = datos.catalogos.medio_pais

  // El mapa aplica los demás filtros, pero no el de país: así se puede pasar de un país a otro.
  const { pais: elegidos = [], ...otros } = filtros
  const { porPais } = resumirMedios(filtrarMedios(datos.medios, otros, busqueda))
  const comunes = {
    porPais,
    etiquetas,
    elegidos,
    activo,
    alSenalar: setActivo,
    alElegir: (pais: string) => alternarFiltro('pais', pais),
  }

  return (
    <section className="resumen" aria-labelledby="titulo-resumen">
      <div className="resumen-texto">
        <h2 id="titulo-resumen">
          {r.total === 0
            ? 'Ningún medio cumple los filtros'
            : completo
              ? `${todos} medios digitales de ${plural(r.porPais.size, 'país', 'países')}`
              : `${r.total} de ${todos} medios, en ${plural(r.porPais.size, 'país', 'países')}`}
        </h2>
        {r.aniosDigital && (
          <p className="resumen-entrada">
            {r.total === 1 ? 'Llegó' : 'Llegaron'} a internet {periodo(r.aniosDigital)}. {origen(r)}
          </p>
        )}
      </div>
      <Mapa {...comunes} />
      <ListaPaises
        {...comunes}
        nota={
          completo && r.paisPrincipal
            ? `${etiquetas[r.paisPrincipal.id]} tiene ${r.paisPrincipal.cantidad} de los ${todos} medios: la muestra no representa a toda la región.`
            : null
        }
      />
    </section>
  )
}
