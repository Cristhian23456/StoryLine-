import { useStoryline } from '../../estado/contexto'

/** Aviso para cuando los filtros no dejan nada que graficar. */
export function SinMedios({ children }: { children: string }) {
  const { limpiarFiltros } = useStoryline()
  return (
    <div className="esc-aviso" role="status">
      <p>{children}</p>
      <button type="button" onClick={limpiarFiltros}>
        Quitar los filtros
      </button>
    </div>
  )
}
