import { useEffect, useState } from 'react'
import { Buscador } from './buscador/Buscador'
import { cargarDatos } from './datos/cargarDatos'
import type { DatosMedios } from './datos/tipos'
import { Apartados } from './escenas/Apartados'
import { Storyline } from './escenas/Storyline'
import { ProveedorStoryline } from './estado/ProveedorStoryline'
import { ListaFichas } from './fichas/ListaFichas'
import { Resumen } from './resumen/Resumen'

export function App() {
  const [datos, setDatos] = useState<DatosMedios | null>(null)
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    const control = new AbortController()
    cargarDatos(control.signal).then(setDatos, (error: unknown) => {
      if (control.signal.aborted) return
      console.error(error)
      setFallo(true)
    })
    return () => control.abort()
  }, [])

  return (
    <>
      <p className="aviso-datos" role="note">
        <span>
          <strong>Datos ficticios:</strong> no describen medios reales.
        </span>
      </p>
      <header className="cabecera">
        <h1>StoryLine: medios digitales</h1>
        <p>Una vista general, seis apartados y un buscador para explorar medios digitales de América Latina.</p>
      </header>
      {datos ? (
        <ProveedorStoryline datos={datos}>
          <main className="distribucion">
            <Buscador />
            <div className="contenido">
              <Resumen />
              <Apartados />
              <Storyline />
              <ListaFichas />
            </div>
          </main>
        </ProveedorStoryline>
      ) : (
        <main className="aviso">
          {fallo ? (
            <p role="alert">No se pudieron cargar los datos. Recarga la página para intentarlo de nuevo.</p>
          ) : (
            <p role="status">Cargando medios…</p>
          )}
        </main>
      )}
      <footer className="pie">
        <p>
          <strong>StoryLine</strong> usa datos ficticios, generados para esta demostración.
        </p>
        <p>Contornos del mapa: Natural Earth.</p>
      </footer>
    </>
  )
}
