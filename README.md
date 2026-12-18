# Lote de referencia L1N

Repositorio público y visor cartográfico del **lote de referencia L1N** (~24,2 ha), destinado a docencia, trabajos prácticos y pruebas de agricultura de precisión.

- **Sitio web (GitHub Pages):** https://labitw.github.io/L1N/
- **Institución:** UIB (EEA INTA Balcarce - FCA UNMdP), Lab de Geomática y Teledetección de la EEA INTA Balcarce
- **Ubicación:** Balcarce (centroide 37°46'S, 58°18'O)
- **Sistema de referencia oficial:** `EPSG:5348` — **POSGAR 2007 / Argentina 6**
- **Versión actual:** `v1.0`

## Estructura del repositorio

```text
INTA_L1N/
├── README.md
├── LICENSE
├── datos/
│   ├── QGIS_L1N_PES.qgz                       # Proyecto QGIS con simbología oficial
│   ├── 00_base/
│   │   ├── L1N_Perimetro_5348.gpkg            # Perímetro del lote (EPSG:5348)
│   │   └── METADATOS.md
│   ├── 01_suelo/
│       └── profundidad_efectiva/
│           ├── L1N_GrillaHex30m.gpkg          # Grilla hexagonal 30 m (EPSG:5348)
│           └── METADATOS.md
│
├── informes/                                  # PDFs, protocolos, etc
```

> **Nota sobre CRS:** Todos los archivos fuente y descargables (`.gpkg` y `.csv`) se conservan en **`EPSG:5348`**. El visor web utiliza una copia proyectada internamente a `EPSG:4326` únicamente para superponer las capas sobre mapas base satelitales; cada celda conserva su centroide original en `EPSG:5348` (`este_5348`, `norte_5348`).

## Licencia

- **Datos y documentación:** [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (ver `LICENSE`).

## Contacto
**Correo:** angelini.hernan@inta.gob.ar
