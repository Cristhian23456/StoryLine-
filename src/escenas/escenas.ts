import type { ComponentType } from 'react'
import { AuditoriaIA } from './AuditoriaIA'
import { EvolucionHistorica } from './EvolucionHistorica'
import { MadurezWeb } from './MadurezWeb'
import { Panorama } from './Panorama'
import { RedesWeb } from './RedesWeb'
import { Sostenibilidad } from './Sostenibilidad'

export interface Escena {
  /** Valor del parámetro `escena` en la URL. */
  id: string
  titulo: string
  Componente: ComponentType
}

export const ESCENAS: Escena[] = [
  { id: 'panorama', titulo: 'Panorama', Componente: Panorama },
  { id: 'evolucion', titulo: 'Evolución histórica', Componente: EvolucionHistorica },
  { id: 'madurez-web', titulo: 'Madurez web', Componente: MadurezWeb },
  { id: 'sostenibilidad', titulo: 'Sostenibilidad', Componente: Sostenibilidad },
  { id: 'redes-web', titulo: 'Redes vs. Web', Componente: RedesWeb },
  { id: 'auditoria-ia', titulo: 'Auditoría humano vs. IA', Componente: AuditoriaIA },
]
