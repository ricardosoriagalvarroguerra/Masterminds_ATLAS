# MasterMinds Atlas

Tablero de análisis e inteligencia económica para LATAM — visualización interactiva
de indicadores (cambiario, actividad, precios, mercados) con estética de terminal.

Construido con **React + TypeScript + D3** sobre **Vite**.

## Características

- Grilla de paneles con layouts configurables (1, 2, 2×2, 3×2…) y modo maximizado.
- Tipos de gráfico: líneas, área, columnas, dispersión y tabla pivote.
- Inspector por panel: variables, rango, transformación (nivel / índice 100),
  paleta, leyenda, líneas de tendencia / media / media móvil y marcado de extremos.
- Anotaciones sobre el gráfico (tendencia, líneas, texto) y crosshair sincronizado.
- Vistas guardadas, paleta de comandos (⌘K), temas claro/oscuro y control de densidad.
- Ticker en vivo y barra de estado.

## Datos (placeholders, sin base de datos)

> **Importante:** la app **no** se conecta a ninguna base de datos todavía.

Los datos son reales pero se sirven como **snapshots estáticos** desde
[`public/econ/`](public/econ/) (`catalog.json` + `series.json`). El acceso está
aislado tras la interfaz `DataSource` en [`src/data/index.ts`](src/data/index.ts):
hoy `EconDataSource` hace `fetch` de esos JSON. Cuando exista el data warehouse,
basta con implementar un `DwDataSource` detrás de la misma interfaz —
**la UI no cambia**.

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo (Vite)
npm run build      # build de producción
npm run preview    # sirve el build
npm run typecheck  # chequeo de tipos
```

## Estructura

```
public/econ/      snapshots de datos (catalog.json, series.json)
src/charts/       motor D3 + renderers
src/components/   shell de UI (topbar, editor, paneles, ⌘K, login…)
src/lib/          series, estadística, formato, paletas, layouts…
src/data/         el seam DataSource
```
