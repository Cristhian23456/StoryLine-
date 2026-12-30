import type { DatosMedios } from './tipos'

export async function cargarDatos(signal?: AbortSignal): Promise<DatosMedios> {
  const respuesta = await fetch(`${import.meta.env.BASE_URL}datos/datos_medios.json`, { signal })
  if (!respuesta.ok) throw new Error(`No se pudo leer datos_medios.json (HTTP ${respuesta.status})`)
  return respuesta.json()
}
