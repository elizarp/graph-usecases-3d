# Graph Use Cases 3D

🌐 [English](README.md) · [Português (Brasil)](README_ptbr.md) · **Español**

Una **demostración de prueba de concepto sobre grafos**, 100 % front-end y offline (HTML + JavaScript puro). Muestra en 3D cómo los grafos ayudan en cada caso de uso: fraude (banca, seguro de salud, seguro de autos), recomendación (de productos y en tiempo real), Customer 360, entity resolution, identidad y acceso, red y TI, cadena de suministro, privacidad y compliance, gemelo digital industrial y GraphRAG. Tiene también una pestaña de **algoritmos GDS**: un catálogo de 71 algoritmos de grafos, cada uno con un pequeño grafo 3D que lo explica. Disponible en PT, EN y ES.

> Sitio publicado: https://eliezerzarpelao.eti.br/graph-usecases-3d/

## Abrir sin conexión

1. Descarga el ZIP del repositorio (o clónalo).
2. Haz doble clic en `index.html`. No hace falta servidor, internet ni compilación.

Todo lo que usa el sitio está en el repositorio: bibliotecas en `/vendor`, datos en archivos `.js` (los navegadores bloquean `fetch()` y los módulos ES en `file://`, por eso no hay JSON ni `import`).

## Publicar en GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / `(root)`. El archivo `.nojekyll` ya está en la raíz.

## Cómo usarlo

- **Contexto**: cada pestaña se abre con el escenario, el problema, lo que revela el grafo y el resultado. `?` lo vuelve a abrir.
- **Tour** (▶), **X-ray**, **Orbit**, **Reset view**, **Fullscreen** y **2D/3D** en la barra del grafo.
- Pasos a la derecha; **Para técnicos** muestra el Cypher. **Verlo en la práctica** compara tabla × grafo.
- Atajos: `→` / `←` paso, `T` tour (inicia/pausa), `F` pantalla completa, `Esc` cierra.
- La leyenda clicable filtra por tipo de nodo; la búsqueda encuentra nodos por nombre.
- Primera visita: el tour empieza solo tras ~18 s en la pantalla de contexto (si la persona no interactúa).
- Pestaña **Algoritmos GDS** (`#algoritmos`): catálogo con búsqueda de 71 algoritmos en 8 familias. Cada tarjeta explica qué responde, cómo funciona y su procedimiento en Cypher, y tiene un botón **Ver en 3D** que abre un pequeño grafo con leyenda y explicación en lenguaje sencillo (PT/EN/ES).

## Estructura

```
graph-usecases-3d/
├── index.html           shell (pestañas, pie de página)
├── css/
│   └── style.css
├── js/
│   ├── app.js           rutas por hash (#fraude-banco, #iam…), i18n, inicio, caso de uso
│   ├── graph-engine.js  wrapper de 3d-force-graph / force-graph: colores, tour, x-ray, orbit, filtro, búsqueda, 2D/3D
│   ├── story.js         panel de pasos, tour guiado, resaltado de Cypher
│   ├── registry.js      registro de pestañas
│   ├── dsl.js           helpers para escribir datasets (opcionales)
│   ├── gds.js           pestaña de algoritmos GDS: catálogo, búsqueda, modal 3D
│   ├── gds-graphs.js    los mini-grafos 3D (un patrón compartido por varios algoritmos)
│   └── gds-text.js      textos en español y leyendas sencillas de los algoritmos
├── data/
│   └── *.js             un dataset por caso de uso
├── i18n/
│   └── pt|en|es.js      textos de interfaz, tipos de nodo y de relación
├── vendor/              three, 3d-force-graph, force-graph, three-spritetext (copiados, sin CDN)
├── fonts/               Public Sans, Syne Neo, Fira Code (SIL OFL)
├── tests/
│   └── check.js         prueba de consistencia (i18n, datasets, ids)
└── scripts/
    └── vendor.sh        descarga/actualiza las libs de /vendor (opcional)
```

## Añadir una pestaña nueva

1. Crea `data/mi-caso.js`, copiando uno existente. El archivo termina con `DSL.register('mi_caso', ds)` (o `window.DATASETS.mi_caso = {...}`).
   Campos: `title`, `background {scenario, problem, reveal, result}`, `problem`, `why`, `nodes`, `links`, `steps [{title, text, highlight, cypher}]`, `compare {without, with, table, focus}`. Todo texto es `{pt, en, es}`.
2. Añade **una línea** en `usecases` de `js/registry.js`:
   ```js
   { id: 'micaso', title: t('Meu caso', 'My case', 'Mi caso'), dataset: 'mi_caso', file: 'data/mi-caso.js' },
   ```
3. Si usas un tipo de nodo, de relación o una propiedad nuevos, traduce `label.X`, `rel.X` o `prop.X` en los tres archivos de `i18n/`.
4. Ejecuta la prueba:
   ```bash
   node tests/check.js
   ```
   Falla si falta alguna clave en PT/EN/ES, si un texto del dataset no tiene los tres idiomas, si un id está roto, si el contexto supera las 5 frases, etc.

## Bibliotecas

- `3d-force-graph` 1.73.4 (incluye three.js r168), `force-graph` 1.43.5 (2D) y `three-spritetext` 1.8.2, todas MIT.
- `vendor/three.js` es el build CJS de three r168 envuelto para exponer `window.THREE` (`3d-force-graph` no lo expone y `three-spritetext` lo necesita). `scripts/vendor.sh` lo rehace todo.
- Fuentes Public Sans, Syne Neo y Fira Code (SIL OFL), copiadas a `/fonts`.
- El Cypher se resalta con un resaltador propio (sin highlight.js).

Datos sintéticos, solo para demostración.
