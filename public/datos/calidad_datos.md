# Calidad de los datos de medios

Generado por `preparar_datos.py`. No editar a mano.

## Qué se unió

200 medios, 195 con respuesta de la IA y 674 consultas a redes. No hay `medio_id` repetidos ni filas huérfanas.

## Problemas encontrados y qué se hizo

1. **Seguidores.** Cada cuenta tiene una sola medición, así que no se puede mostrar crecimiento de seguidores en el tiempo. Las consultas van del 2026-11-18 al 2026-12-10, de modo que las cifras no son del mismo día.
2. **Seguidores faltantes.** 59 consultas no dieron número. Quedan en `null`, separadas de los medios sin cuenta, y no entran en promedios ni medianas.
3. **Ciudades.** Había 76 grafías para 60 ciudades. `medio_ciudad` conserva el original y `medio_ciudad_canonica` es la que conviene usar en filtros. Los alias están en `ALIAS_CIUDAD`.
4. **Medios sin web.** 39 de 200. Sus campos web quedan en `null` (no aplica). Los porcentajes web se calculan sobre 161, no sobre 200.
5. **Medios sin consulta a la IA.** 5: El Altavoz Hoy, El Vigía del Litoral, A Janela do Norte, Diario Telar del Valle, El Atalaya Libre.
6. **Valores de la IA rechazados.** 3: La Cometa del Norte (`medio_anio_fundacion_tradicional` = `"1987"`); La Veleta de la Costa (`medio_origen` = `"hibrido"`); El Telar Central (`medio_tipo` = `"television"`). El texto original está en `ia.respuesta_cruda` y en `valor_crudo`.
7. **"ninguno" junto a otra opción.** 2 medios en `financiamiento_diversificacion`: La Veleta Regional, La Ventana al Día. Se conservan ambas opciones.
8. **Datos de demostración.** Las webs usan el dominio reservado `.example` y las cuentas empiezan por `demo`. Los enlaces no llevan a sitios reales.

## Seguidores por red

La media supera con mucho a la mediana porque pocos medios concentran la audiencia. Conviene mostrar la mediana.

| Red | Con número | Sin dato | Sin cuenta | Mediana | Media |
|---|---:|---:|---:|---:|---:|
| facebook | 174 | 22 | 4 | 38.066 | 119.501 |
| instagram | 167 | 16 | 17 | 15.182 | 77.405 |
| x | 135 | 17 | 48 | 10.507 | 44.912 |
| youtube | 139 | 4 | 57 | 3.320 | 13.864 |

## Tesista frente a IA

El acuerdo se calcula solo donde ambos dieron un valor válido. Debe mostrarse junto a "IA no sabe", porque la IA dejó muchas respuestas en blanco. El valor del tesista es la referencia, no una verdad comprobada.

| Variable | Coincide | Difiere | Acuerdo | IA no sabe | Valor inválido | IA dio valor sin aplicar | No aplica | Sin consulta |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| medio_ciudad | 113 | 18 | 86,3 % | 64 | 0 | 0 | 0 | 5 |
| medio_origen | 113 | 24 | 82,5 % | 57 | 1 | 0 | 0 | 5 |
| medio_tipo | 46 | 16 | 74,2 % | 37 | 1 | 7 | 88 | 5 |
| medio_anio_fundacion_tradicional | 28 | 17 | 62,2 % | 54 | 1 | 2 | 93 | 5 |
| medio_anio_fundacion_digital | 65 | 45 | 59,1 % | 85 | 0 | 0 | 0 | 5 |

En ciudad, 7 coincidencias dependen de los alias (por ejemplo "Santiago de Chile" y "Santiago"). Solo con mayúsculas y tildes el acuerdo sería 80,9 %. En el JSON se distinguen como `coincide` y `coincide_alias`.

## Privacidad

`tesista_email` no aparece en ninguna salida, pero sí en `medio_dimension.xlsx`. Ese Excel no debe subirse al repositorio; `.gitignore` ya excluye los `.xlsx`.
