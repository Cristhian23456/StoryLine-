# StoryLine: medios digitales

Aplicación web para explorar 200 medios digitales de América Latina con un storyline de 6 escenas y un buscador por facetas conectado a las mismas fichas.

> Los datos son ficticios y se generaron para esta demostración. Los resultados no describen medios reales.

**Estado:** están listas la base y las escenas Sostenibilidad y Auditoría humano vs. IA. El buscador, las fichas y las otras 4 escenas están por construir.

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
| Estado de filtros y URL | `src/estado/` | Funciona con 3 facetas de ejemplo |
| Buscador | `src/buscador/` | Falta búsqueda libre, conteos cruzados, panel y chips |
| Fichas | `src/fichas/` | Falta la lista paginada y la ficha |
| Escenas | `src/escenas/`, un archivo por escena | Listas Sostenibilidad y Auditoría; faltan 4 |
| Diseño visual | `src/estilos.css` | Provisional |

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
- `busqueda` ya se guarda en la URL como `q`, pero todavía no filtra. Eso se agrega en `src/estado/filtrar.ts`.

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
