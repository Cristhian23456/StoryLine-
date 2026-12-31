# StoryLine: medios digitales

Aplicación web para explorar 200 medios digitales de América Latina con un storyline de 6 escenas y un buscador por facetas conectado a las mismas fichas.

> Los datos son ficticios y se generaron para esta demostración. Los resultados no describen medios reales.

**Estado:** están listos la base, el diseño visual, la vista general y las escenas Sostenibilidad y Auditoría humano vs. IA. El buscador ya filtra por nombre, país y dos facetas. Las fichas y las otras 4 escenas están por construir.

Este proyecto se desarrolló con apoyo de inteligencia artificial.

## Empezar

Necesitas Node.js 22.12 o posterior.

```bash
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre la app en local |
| `npm test` | Ejecuta las pruebas |
| `npm run lint` | Revisa el código |
| `npm run build` | Comprueba los tipos y genera `dist/` |

## Dónde va cada cosa

| Módulo | Carpeta | Situación |
|---|---|---|
| Datos | `scripts/`, `public/datos/`, `src/datos/` | Cargados y con tipos |
| Estado de filtros y URL | `src/estado/` | Funciona con 3 facetas y búsqueda por nombre o país |
| Vista general | `src/resumen/` | Listo: mapa y lista de países, que también filtran. Contornos de Natural Earth (dominio público) |
| Buscador | `src/buscador/` | Panel, conteos cruzados y filtros activos listos; la búsqueda mira nombre y país. Faltan más facetas |
| Fichas | `src/fichas/` | Falta la lista paginada y la ficha |
| Escenas | `src/escenas/`, un archivo por escena | Listas Sostenibilidad y Auditoría; faltan 4 |
| Gráficos comunes | `src/graficos/` | Barras provisionales; faltan años y cifras destacadas |
| Diseño visual | `src/estilos.css` | Listo |

## Usar los filtros

Todo componente dentro de la app lee y cambia el estado con el mismo hook:

```tsx
import { useStoryline } from '../estado/contexto'

const { medios, datos, alternarFiltro } = useStoryline()

medios.length // medios que cumplen los filtros
datos.medios.length // siempre 200
alternarFiltro('pais', 'ecuador') // agrega o quita el valor
```

- El estado vive en la URL, así que cualquier vista se puede compartir: `?pais=ecuador&pais=peru&origen=nativo_digital&escena=panorama`.
- Dentro de una faceta los valores se suman (O). Entre facetas se cruzan (Y).
- Para agregar una faceta, añade una entrada en `src/estado/facetas.ts`.
- `busqueda` se guarda en la URL como `q` y filtra por nombre y país, sin importar tildes. Para que mire más campos, cambia `src/estado/filtrar.ts`.

## Piezas comunes

Estos nombres se mantienen para que los tres podamos trabajar a la vez. Si necesitas cambiar uno, avisa antes.

- **Datos:** los tipos están en `src/datos/tipos.ts`. `datos.catalogos` tiene las etiquetas de cada valor y `datos.variables_web`, el grupo y la etiqueta de cada variable sí/no de la web.
- **Gráfico de barras:** `Barras`, en `src/graficos/`, recibe los conteos ya calculados. Su aspecto es provisional (#7); sus propiedades están en `src/graficos/tipos.ts`.
- **Colores, letra y espacios:** usa las variables de `src/estilos.css`, como `var(--acento)`, `var(--letra-chica)` o `var(--espacio-l)`. Solo hay dos letras: `--fuente-titulos` para los títulos y `--fuente-texto` para el resto. Se cargan de Google Fonts en `index.html`; sin conexión se usan las del sistema.
- **Color de cada apartado:** de `--apartado-1` a `--apartado-6`. Dentro de su tarjeta y de su escena, `--acento` ya vale ese color, así que `Barras` lo toma solo.
- **Colores de gráficos:** de `--serie-1` a `--serie-4`, en ese orden, y `--sin-dato`. Se distinguen con daltonismo en cualquier combinación. Con más de cuatro categorías, usa barras de un solo color con etiqueta. Acompáñalos siempre de texto o leyenda.
- **Escenas:** el título y el indicador de cada tarjeta están en `src/escenas/escenas.ts`, y su cálculo en `calculos/indicadores.ts`, que también da los datos de su mini gráfico. `src/escenas/partes/SinMedios.tsx` es el aviso para cuando los filtros no dejan medios. `Sostenibilidad.tsx` sirve de ejemplo: el cálculo va en `calculos/`, con pruebas, y la escena solo lo muestra.

```tsx
const conWeb = medios.filter((m) => m.red_plataforma_web)

<Barras
  titulo="Interactividad"
  base={`Base: ${conWeb.length} medios con plataforma web.`}
  total={conWeb.length}
  datos={[{ id: 'interac_blogs', etiqueta: 'Blogs', cantidad: conWeb.filter((m) => m.interac_blogs).length }]}
/>
```

## Reglas de los datos

- `null` significa "no aplica" o "sin dato". Nunca lo cuentes como `false` ni como 0.
- 39 medios no tienen plataforma web. Los porcentajes web se calculan sobre los otros 161.
- Cada cuenta de redes tiene una sola medición, así que no se puede mostrar crecimiento de seguidores.
- Para filtrar por ciudad usa `medio_ciudad_canonica`.

El detalle está en [calidad_datos.md](public/datos/calidad_datos.md).

### Regenerar los datos

Los tres Excel de origen contienen correos y no se suben al repositorio.

```bash
pip install openpyxl
python scripts/preparar_datos.py --origen <carpeta con los .xlsx> --salida public/datos
```
