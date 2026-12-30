/** Marca un espacio por construir. Bórralo cuando el módulo tenga contenido. */
export function Pendiente({ archivo, children }: { archivo: string; children: string }) {
  return (
    <div className="pendiente">
      <strong>Por construir</strong>
      <p>{children}</p>
      <code>{archivo}</code>
    </div>
  )
}
