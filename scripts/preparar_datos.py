"""Une las tres tablas de medios por medio_id y genera datos_medios.json y calidad_datos.md.

Uso:  pip install openpyxl
      python preparar_datos.py --origen ../ProyectoComunicación --salida .

Los Excel de origen solo se leen. tesista_email nunca se escribe en las salidas.
La misma entrada produce siempre la misma salida, byte a byte.
"""

import argparse
import hashlib
import json
import re
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
from statistics import mean, median

from openpyxl import load_workbook

TABLAS = ("medio_dimension", "medio_ia_dimension", "medio_redes_historico")
COLUMNA_PRIVADA = "tesista_email"
REDES = ("facebook", "instagram", "x", "youtube")
CAMPOS_IA = (
    "medio_ciudad",
    "medio_origen",
    "medio_tipo",
    "medio_anio_fundacion_tradicional",
    "medio_anio_fundacion_digital",
)
CAMPOS_TRADICIONAL = ("medio_tipo", "medio_anio_fundacion_tradicional")

# Nombres distintos de una misma ciudad que no se resuelven quitando mayúsculas y tildes.
# Clave: (país, ciudad normalizada). "Nueva Loja" y "Santiago de los Caballeros" NO están:
# son ciudades distintas de Loja y de Santiago.
ALIAS_CIUDAD = {
    ("argentina", "caba"): "Buenos Aires",
    ("brasil", "sao paulo - sp"): "São Paulo",
    ("chile", "santiago de chile"): "Santiago",
    ("ecuador", "cuenca, azuay"): "Cuenca",
    ("ecuador", "distrito metropolitano de quito"): "Quito",
    ("ecuador", "guayaquil - guayas"): "Guayaquil",
    ("ecuador", "quito, pichincha"): "Quito",
    ("mexico", "mexico d.f."): "Ciudad de México",
    ("peru", "lima metropolitana"): "Lima",
}

ESTADOS_COMPARACION = {
    "coincide": "Mismo valor (en ciudad, sin distinguir mayúsculas ni tildes)",
    "coincide_alias": "Misma ciudad escrita con otro nombre, según ALIAS_CIUDAD",
    "difiere": "Ambos dieron un valor válido y son distintos",
    "ia_no_sabe": "La IA respondió null",
    "ia_valor_invalido": "La IA respondió algo fuera de catálogo o con formato inválido; ver valor_crudo",
    "ia_valor_donde_no_aplica": "El medio es nativo digital y aun así la IA dio un dato de medio tradicional",
    "no_aplica": "El medio es nativo digital y la IA tampoco dio valor",
    "sin_consulta": "El medio no está en medio_ia_dimension",
}


def normalizar(texto):
    """Minúsculas, sin tildes y sin espacios repetidos."""
    sin_tildes = "".join(
        c for c in unicodedata.normalize("NFD", texto) if not unicodedata.combining(c)
    )
    return " ".join(sin_tildes.lower().split())


def leer_hoja(libro, hoja):
    filas = [
        [None if isinstance(v, str) and not v.strip() else v for v in fila]
        for fila in libro[hoja].iter_rows(values_only=True)
    ]
    return [f for f in filas if any(v is not None for v in f)]


def leer_datos(libro):
    cabecera, *filas = leer_hoja(libro, "datos")
    return [dict(zip(cabecera, fila)) for fila in filas]


def leer_diccionario(libro):
    """Devuelve {columna: {grupo, descripcion, permitidos}}."""
    filas = leer_hoja(libro, "diccionario")
    inicio = next(i for i, f in enumerate(filas) if f[0] == "#")
    cabecera = filas[inicio]
    return {
        f["Columna"]: f
        for f in (dict(zip(cabecera, fila)) for fila in filas[inicio + 1 :])
    }


def leer_catalogos(diccionario):
    """Extrae {columna: {valor: etiqueta}} de textos como "tv (Televisión); radio (Radio)"."""
    catalogos = {}
    for columna, info in diccionario.items():
        partes = str(info["Valores permitidos"] or "").split("; ")
        pares = [re.fullmatch(r"([a-z_]+) \((.+)\)", p.strip()) for p in partes]
        if len(pares) > 1 and all(pares):
            catalogos[columna] = {p[1]: p[2] for p in pares}
    return catalogos


def leer_variables_web(diccionario):
    """Devuelve {columna: {grupo, etiqueta}} de las preguntas sí/no sobre la web, según el diccionario.

    La etiqueta es la opción del Form: "Accesibilidad [Alto contraste]" da "Alto contraste"
    e "Idioma [¿Publica en inglés?]" da "Inglés".
    """
    variables = {}
    for columna, info in diccionario.items():
        grupo = re.match(r"(?:0[89]|1[0-3]) Web: (.+)", info["Grupo"])
        if not grupo or info["Tipo"] != "Verdadero/Falso":
            continue
        opcion = re.search(r"\[(?:¿Publica en )?(.+?)\??\]", info["Descripción"])
        if not opcion:
            raise SystemExit(f"El diccionario no trae la etiqueta de {columna}")
        texto = opcion[1]
        variables[columna] = {
            "grupo": normalizar(grupo[1]),
            "etiqueta": texto[0].upper() + texto[1:],
        }
    return variables


def ciudad_canonica(pais, ciudad, grafias):
    clave = normalizar(ciudad)
    return ALIAS_CIUDAD.get((pais, clave)) or grafias[(pais, clave)]


def elegir_grafias(medios):
    """Para cada ciudad elige la grafía con más tildes y formato de título; luego la más usada."""
    grupos = defaultdict(Counter)
    for m in medios:
        grupos[(m["medio_pais"], normalizar(m["medio_ciudad"]))][m["medio_ciudad"]] += 1

    def puntaje(item):
        texto, usos = item
        tildes = sum(ord(c) > 127 for c in texto)
        mayusculas = (
            0 if texto.isupper() else sum(p[0].isupper() for p in texto.split())
        )
        return (tildes, mayusculas, usos, texto)

    return {clave: max(c.items(), key=puntaje)[0] for clave, c in grupos.items()}


def comparar(medio, ia, campo):
    """Contrasta el valor del tesista con el de la IA en una variable."""
    if ia is None:
        return {"estado": "sin_consulta"}
    humano, valor = medio[campo], ia[campo]
    crudo = json.loads(ia["respuesta_cruda"]).get(campo)
    if valor is None and crudo is not None:
        return {"estado": "ia_valor_invalido", "valor_crudo": crudo}
    if humano is None:
        return {"estado": "no_aplica" if valor is None else "ia_valor_donde_no_aplica"}
    if valor is None:
        return {"estado": "ia_no_sabe"}
    if campo == "medio_ciudad":
        if normalizar(humano) == normalizar(valor):
            return {"estado": "coincide"}
        if normalizar(medio["medio_ciudad_canonica"]) == normalizar(valor):
            return {"estado": "coincide_alias"}
        return {"estado": "difiere"}
    if humano == valor:
        return {"estado": "coincide"}
    if isinstance(humano, int):
        return {"estado": "difiere", "diferencia_anios": valor - humano}
    return {"estado": "difiere"}


def armar_redes(medio, consultas):
    """Una entrada por red. sin_cuenta y sin_dato quedan en null, nunca en 0."""
    redes = {}
    for red in REDES:
        historial = sorted(
            (c for c in consultas if c["red_social"] == red),
            key=lambda c: c["fecha_extraccion"],
        )
        validas = [c for c in historial if c["seguidores"] is not None]
        ultima = validas[-1] if validas else None
        url = medio[f"red_{red}_url_usuario"]
        redes[red] = {
            "estado": "ok" if ultima else "sin_dato" if url else "sin_cuenta",
            "seguidores": ultima["seguidores"] if ultima else None,
            "historial": [
                {
                    "fecha": c["fecha_extraccion"].date().isoformat(),
                    "seguidores": c["seguidores"],
                    "fuente": c["fuente"],
                }
                for c in historial
            ],
        }
    return redes


def validar(medios, ia, redes, diccionario, catalogos, campos_web):
    """Detiene la generación si los datos rompen una regla del diccionario."""
    errores = []

    def exigir(condicion, mensaje):
        if not condicion:
            errores.append(mensaje)

    ids = [m["medio_id"] for m in medios]
    exigir(len(ids) == len(set(ids)), "medio_id repetido en medio_dimension")
    exigir(
        set(medios[0]) == set(diccionario),
        "las columnas no coinciden con el diccionario",
    )
    ids_ia = [f["medio_id"] for f in ia]
    exigir(len(ids_ia) == len(set(ids_ia)), "medio_id repetido en medio_ia_dimension")
    exigir(set(ids_ia) <= set(ids), "medio_ia_dimension tiene medios inexistentes")
    exigir(
        {f["medio_id"] for f in redes} <= set(ids),
        "medio_redes_historico tiene medios inexistentes",
    )
    claves = [(f["medio_id"], f["red_social"], f["fecha_extraccion"]) for f in redes]
    exigir(len(claves) == len(set(claves)), "consulta de red repetida")
    exigir({f["red_social"] for f in redes} <= set(REDES), "red_social desconocida")
    exigir(
        all(
            f["seguidores"] is None
            or (isinstance(f["seguidores"], int) and f["seguidores"] >= 0)
            for f in redes
        ),
        "seguidores no numérico o negativo",
    )

    for m in medios:
        quien = m["medio_nombre"]
        for campo, catalogo in catalogos.items():
            valores = (
                (m[campo] or "").split(", ")
                if campo == "financiamiento_diversificacion"
                else [m[campo]]
            )
            exigir(
                all(v in catalogo for v in valores if v),
                f"{quien}: {campo} fuera de catálogo",
            )
        for campo in campos_web:
            exigir(
                (m[campo] is None) == (not m["red_plataforma_web"]),
                f"{quien}: vacío inesperado en {campo}",
            )
        for campo in CAMPOS_TRADICIONAL:
            exigir(
                (m[campo] is None) == (m["medio_origen"] == "nativo_digital"),
                f"{quien}: vacío inesperado en {campo}",
            )
        exigir(
            (m["medio_tema_especializado"] is None) == (m["medio_tema"] == "general"),
            f"{quien}: tema incoherente",
        )
        fundacion, digital = (
            m["medio_anio_fundacion_tradicional"],
            m["medio_anio_fundacion_digital"],
        )
        exigir(
            fundacion is None or 1600 <= fundacion <= digital,
            f"{quien}: años de fundación incoherentes",
        )
    if errores:
        raise SystemExit("Datos inválidos:\n- " + "\n- ".join(errores))


def serializar(valor):
    if isinstance(valor, datetime):
        return valor.isoformat()
    raise TypeError(type(valor))


def construir(origen):
    libros = {
        t: load_workbook(origen / f"{t}.xlsx", read_only=True, data_only=True)
        for t in TABLAS
    }
    medios, ia, redes = (leer_datos(libros[t]) for t in TABLAS)
    diccionario = leer_diccionario(libros["medio_dimension"])
    catalogos = leer_catalogos(diccionario)
    campos_web = [
        c
        for c, d in diccionario.items()
        if re.match(r"(0[7-9]|1[0-3]) Web", d["Grupo"])
    ]
    validar(medios, ia, redes, diccionario, catalogos, campos_web)

    ia_por_medio = {f["medio_id"]: f for f in ia}
    redes_por_medio = defaultdict(list)
    for f in redes:
        redes_por_medio[f["medio_id"]].append(f)
    grafias = elegir_grafias(medios)

    salida = []
    for m in medios:
        del m[COLUMNA_PRIVADA]
        m["medio_ciudad_canonica"] = ciudad_canonica(
            m["medio_pais"], m["medio_ciudad"], grafias
        )
        diversificacion = m["financiamiento_diversificacion"]
        m["financiamiento_diversificacion"] = (
            diversificacion.split(", ") if diversificacion else None
        )
        fila_ia = ia_por_medio.get(m["medio_id"])
        m["redes"] = armar_redes(m, redes_por_medio[m["medio_id"]])
        m["ia"] = (
            {k: v for k, v in fila_ia.items() if k != "medio_id"} if fila_ia else None
        )
        m["comparacion_ia"] = {c: comparar(m, fila_ia, c) for c in CAMPOS_IA}
        salida.append(m)

    meta = {
        "fuentes": {
            t: {
                "filas": n,
                "sha256": hashlib.sha256(
                    (origen / f"{t}.xlsx").read_bytes()
                ).hexdigest(),
            }
            for t, n in zip(TABLAS, (len(medios), len(ia), len(redes)))
        },
        "vacios_estructurales": {
            "red_plataforma_web = false": campos_web,
            "medio_origen = nativo_digital": list(CAMPOS_TRADICIONAL),
            "medio_tema = general": ["medio_tema_especializado"],
        },
        "estados_red": {
            "ok": "Hay número de seguidores",
            "sin_dato": "Hay cuenta, pero la consulta no dio número",
            "sin_cuenta": "El medio no registró cuenta en esa red",
        },
        "estados_comparacion_ia": ESTADOS_COMPARACION,
        "zonas_horarias": {
            "respuesta_marca_temporal": "America/Guayaquil",
            "medio_fecha_actualizacion": "UTC",
            "ia.fecha_consulta": "UTC",
        },
    }
    return {
        "meta": meta,
        "catalogos": catalogos,
        "variables_web": leer_variables_web(diccionario),
        "medios": salida,
    }


def pct(parte, total):
    return f"{100 * parte / total:.1f} %".replace(".", ",") if total else "n/d"


def miles(n):
    return f"{n:,.0f}".replace(",", ".")


def informe(datos):
    medios = datos["medios"]
    n = len(medios)
    con_web = sum(m["red_plataforma_web"] for m in medios)
    grafias = len({m["medio_ciudad"] for m in medios})
    canonicas = len({(m["medio_pais"], m["medio_ciudad_canonica"]) for m in medios})
    sin_ia = [m["medio_nombre"] for m in medios if m["ia"] is None]
    contradictorios = [
        m["medio_nombre"]
        for m in medios
        if "ninguno" in (m["financiamiento_diversificacion"] or [])
        and len(m["financiamiento_diversificacion"]) > 1
    ]
    invalidos = [
        (m["medio_nombre"], c, r["valor_crudo"])
        for m in medios
        for c, r in m["comparacion_ia"].items()
        if r["estado"] == "ia_valor_invalido"
    ]
    consultas = [len(r["historial"]) for m in medios for r in m["redes"].values()]
    fechas = [
        h["fecha"] for m in medios for r in m["redes"].values() for h in r["historial"]
    ]

    filas_red = []
    for red in REDES:
        estados = Counter(m["redes"][red]["estado"] for m in medios)
        v = [
            m["redes"][red]["seguidores"]
            for m in medios
            if m["redes"][red]["seguidores"] is not None
        ]
        filas_red.append(
            f"| {red} | {estados['ok']} | {estados['sin_dato']} | {estados['sin_cuenta']} "
            f"| {miles(median(v))} | {miles(mean(v))} |"
        )
    filas_ia = []
    for campo in CAMPOS_IA:
        e = Counter(m["comparacion_ia"][campo]["estado"] for m in medios)
        bien = e["coincide"] + e["coincide_alias"]
        filas_ia.append(
            f"| {campo} | {bien} | {e['difiere']} | {pct(bien, bien + e['difiere'])} | {e['ia_no_sabe']} "
            f"| {e['ia_valor_invalido']} | {e['ia_valor_donde_no_aplica']} | {e['no_aplica']} | {e['sin_consulta']} |"
        )
    ciudad = Counter(m["comparacion_ia"]["medio_ciudad"]["estado"] for m in medios)
    estricto = pct(
        ciudad["coincide"],
        ciudad["coincide"] + ciudad["coincide_alias"] + ciudad["difiere"],
    )
    nl = "\n"
    una_medicion = (
        "Cada cuenta tiene una sola medición, así que no se puede mostrar crecimiento de seguidores en el tiempo."
        if max(consultas) == 1
        else f"Hay hasta {max(consultas)} mediciones por cuenta."
    )
    return f"""# Calidad de los datos de medios

Generado por `preparar_datos.py`. No editar a mano.

## Qué se unió

{n} medios, {n - len(sin_ia)} con respuesta de la IA y {len(fechas)} consultas a redes. No hay `medio_id` repetidos ni filas huérfanas.

## Problemas encontrados y qué se hizo

1. **Seguidores.** {una_medicion} Las consultas van del {min(fechas)} al {max(fechas)}, de modo que las cifras no son del mismo día.
2. **Seguidores faltantes.** {sum(m["redes"][r]["estado"] == "sin_dato" for m in medios for r in REDES)} consultas no dieron número. Quedan en `null`, separadas de los medios sin cuenta, y no entran en promedios ni medianas.
3. **Ciudades.** Había {grafias} grafías para {canonicas} ciudades. `medio_ciudad` conserva el original y `medio_ciudad_canonica` es la que conviene usar en filtros. Los alias están en `ALIAS_CIUDAD`.
4. **Medios sin web.** {n - con_web} de {n}. Sus campos web quedan en `null` (no aplica). Los porcentajes web se calculan sobre {con_web}, no sobre {n}.
5. **Medios sin consulta a la IA.** {len(sin_ia)}: {", ".join(sin_ia)}.
6. **Valores de la IA rechazados.** {len(invalidos)}: {"; ".join(f"{q} (`{c}` = `{json.dumps(v, ensure_ascii=False)}`)" for q, c, v in invalidos)}. El texto original está en `ia.respuesta_cruda` y en `valor_crudo`.
7. **"ninguno" junto a otra opción.** {len(contradictorios)} medios en `financiamiento_diversificacion`: {", ".join(contradictorios)}. Se conservan ambas opciones.
8. **Datos de demostración.** Las webs usan el dominio reservado `.example` y las cuentas empiezan por `demo`. Los enlaces no llevan a sitios reales.

## Seguidores por red

La media supera con mucho a la mediana porque pocos medios concentran la audiencia. Conviene mostrar la mediana.

| Red | Con número | Sin dato | Sin cuenta | Mediana | Media |
|---|---:|---:|---:|---:|---:|
{nl.join(filas_red)}

## Tesista frente a IA

El acuerdo se calcula solo donde ambos dieron un valor válido. Debe mostrarse junto a "IA no sabe", porque la IA dejó muchas respuestas en blanco. El valor del tesista es la referencia, no una verdad comprobada.

| Variable | Coincide | Difiere | Acuerdo | IA no sabe | Valor inválido | IA dio valor sin aplicar | No aplica | Sin consulta |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
{nl.join(filas_ia)}

En ciudad, {ciudad["coincide_alias"]} coincidencias dependen de los alias (por ejemplo "Santiago de Chile" y "Santiago"). Solo con mayúsculas y tildes el acuerdo sería {estricto}. En el JSON se distinguen como `coincide` y `coincide_alias`.

## Privacidad

`tesista_email` no aparece en ninguna salida, pero sí en `medio_dimension.xlsx`. Ese Excel no debe subirse al repositorio; `.gitignore` ya excluye los `.xlsx`.
"""


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument(
        "--origen", type=Path, required=True, help="carpeta con los tres .xlsx"
    )
    parser.add_argument(
        "--salida", type=Path, default=Path("."), help="carpeta de destino"
    )
    args = parser.parse_args()
    datos = construir(args.origen)
    args.salida.mkdir(parents=True, exist_ok=True)
    texto = json.dumps(datos, ensure_ascii=False, indent=1, default=serializar)
    (args.salida / "datos_medios.json").write_text(texto + "\n", encoding="utf-8")
    (args.salida / "calidad_datos.md").write_text(informe(datos), encoding="utf-8")
    print(
        f"{len(datos['medios'])} medios escritos en {args.salida / 'datos_medios.json'}"
    )


if __name__ == "__main__":
    main()
