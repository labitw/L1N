# Metadatos — Profundidad efectiva del suelo (grilla hexagonal 30 m)

## Identificación
- **Archivo:** `L1N_GrillaHex30m.gpkg`
- **Título:** Profundidad efectiva del suelo — Lote L1N (grilla hexagonal 30 m)
- **Versión:** 1.0
- **Fecha de relevamiento:** 2026-12-08
- **Fecha de publicación:** 2026-12-17

## Origen y autoría
- **Responsable de la capa de información:** Hernán P. Angelini
- **Contacto:** angelini.hernan@inta.gob.ar
- **Participantes:** HP Angelini, HR Sainz Rozas, F Gutheim, A Cerrudo, Agustín,  G Domínguez 
- **Institución:** UIB (EEA INTA Balcarce - FCA UNMdP), Lab de Geomática y Teledetección de la EEA INTA Balcarce

## Características espaciales
- **Sistema de referencia de coordenadas (CRS):** `EPSG:5348` — POSGAR 2007 / Argentina 6 (unidades: metros)
- **Tipo de geometría:** MultiPolygon (celdas hexagonales regulares de 30 m, ~779,4 m² por celda)
- **Cantidad de entidades:** 326 (sin valores nulos en `Prof`)
- **Extensión (EPSG:5348):** Este `6385459,00` a `6386067,00` m · Norte `5819022,50` a `5819803,50` m

## Resumen estadístico (`Prof`)
- **Mínimo / Máximo:** `20` – `120` cm
- **Media:** `80,6` cm
- **Mediana:** `80,0` cm
- **Desvío estándar:** `28,6` cm

Distribución por clases (simbología de `QGIS_L1N_PES.qgz`, paleta *Spectral*, intervalos de 20 cm):

| Clase (cm) | Celdas | Porcentaje | Color (HEX) |
| --- | --- | --- | --- |
| 20 – 40 | 38 | 11,7% | `#d7191c` |
| 40 – 60 | 65 | 19,9% | `#fdae61` |
| 60 – 80 | 64 | 19,6% | `#ffffbf` |
| 80 – 100 | 92 | 28,2% | `#abdda4` |
| 100 – 120 | 67 | 20,6% | `#2b83ba` |

*(En la clasificación graduada de QGIS, la primera clase es `[20, 40]` y las siguientes son `(40, 60]`, `(60, 80]`, `(80, 100]` y `(100, 120]`.)*

## Método de relevamiento y procesamiento
- **Instrumento:** penetrómetro (varilla de acero de 120 cm)
- **Criterio de tope / impedancia:** contacto con tosca o piedra; tope máximo de medición 120 cm
- **Diseño de muestreo:** Grilla hexagonal de 30 m 
- **Discretización de valores:** Los valores registrados están redondeados cada 5 cm.
- **Software y versión:** QGIS 3.44

## Limitaciones y notas de uso
- Los valores mayores a 100 cm representan profundidad >= 100 cm 
- En la descarga tabular (`L1N_GrillaHex30m_5348.csv`), cada fila incluye las coordenadas del centroide de la celda en `EPSG:5348` (`este_5348`, `norte_5348`) y su superficie (`area_m2`).

## Diccionario de campos

| Campo | Tipo | Unidad | Descripción |
| --- | --- | --- | --- |
| `fid` | Integer | — | Identificador interno del GeoPackage |
| `Prof` | Integer64 | cm | Profundidad efectiva del suelo medida/asignada a la celda |

## Cómo citar y licencia
- **Licencia:** CC-BY 4.0
- **Cita sugerida:** `[Completar]`

