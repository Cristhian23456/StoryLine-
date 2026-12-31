import type { ComponentType } from 'react'
import { AuditoriaIA } from './AuditoriaIA'
import {
  accesibilidad,
  acuerdoConIA,
  nacidosEnInternet,
  seguidoresFacebook,
  sinSitioWeb,
  soloPublicidad,
  type CalcularIndicador,
} from './calculos/indicadores'
import { EvolucionHistorica } from './EvolucionHistorica'
import { MadurezWeb } from './MadurezWeb'
import { Panorama } from './Panorama'
import { RedesWeb } from './RedesWeb'
import { Sostenibilidad } from './Sostenibilidad'

export interface Escena {
  /** Valor del parámetro `escena` en la URL. */
  id: string
  titulo: string
  /** Cifra que adelanta la escena en su tarjeta. */
  indicador: CalcularIndicador
  /** Trazo del ícono de su tarjeta, en un cuadro de 24 × 24. */
  icono: string
  /** Color que identifica al apartado en su tarjeta y en su escena. */
  color: string
  Componente: ComponentType
}

export const ESCENAS: Escena[] = [
  {
    id: 'panorama',
    titulo: 'Panorama',
    indicador: sinSitioWeb,
    icono: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    color: 'var(--apartado-1)',
    Componente: Panorama,
  },
  {
    id: 'evolucion',
    titulo: 'Evolución histórica',
    indicador: nacidosEnInternet,
    icono: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3.5 2',
    color: 'var(--apartado-2)',
    Componente: EvolucionHistorica,
  },
  {
    id: 'madurez-web',
    titulo: 'Madurez web',
    indicador: accesibilidad,
    icono: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M3 9.5h18M6 7.3h.01M8.5 7.3h.01',
    color: 'var(--apartado-3)',
    Componente: MadurezWeb,
  },
  {
    id: 'sostenibilidad',
    titulo: 'Sostenibilidad',
    indicador: soloPublicidad,
    icono: 'M4 10v4h3l8 4V6l-8 4zM18.5 9a4 4 0 0 1 0 6M8 14l1.5 5',
    color: 'var(--apartado-4)',
    Componente: Sostenibilidad,
  },
  {
    id: 'redes-web',
    titulo: 'Redes vs. Web',
    indicador: seguidoresFacebook,
    icono: 'M6 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5M17.5 3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5M17.5 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5M8.2 10.8l7.1-3.6M8.2 13.2l7.1 3.6',
    color: 'var(--apartado-5)',
    Componente: RedesWeb,
  },
  {
    id: 'auditoria-ia',
    titulo: 'Auditoría humano vs. IA',
    indicador: acuerdoConIA,
    icono: 'M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5c-4.5-1.5-7.5-5-7.5-9.5V6zM8.5 12l2.5 2.5l4.5-5',
    color: 'var(--apartado-6)',
    Componente: AuditoriaIA,
  },
]
