import { useEffect, useState } from 'react'
import { Buscador } from './buscador/Buscador'
import { cargarDatos } from './datos/cargarDatos'
import type { DatosMedios } from './datos/tipos'
import { Storyline } from './escenas/Storyline'
import { ProveedorStoryline } from './estado/ProveedorStoryline'
import { ListaFichas } from './fichas/ListaFichas'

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
        <p>Seis escenas y un buscador para explorar medios digitales de América Latina.</p>
      </header>
      {datos ? (
        <ProveedorStoryline datos={datos}>
          <main className="distribucion">
            <Buscador />
            <div className="contenido">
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
    </>
  )
}
