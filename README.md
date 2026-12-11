# Graph Use Cases 3D

🌐 **English** · [Português (Brasil)](README_ptbr.md) · [Español](README_es.md)

A **proof-of-concept demo of graph concepts**, 100% front-end and offline (plain HTML + JavaScript). It shows in 3D how graphs help in each use case: fraud (banking, health insurance, auto insurance), recommendations (products and real-time), Customer 360, entity resolution, identity and access, network and IT, supply chain, privacy and compliance, industrial digital twin and GraphRAG. It also has a **GDS algorithms** tab: a catalog of 71 graph algorithms, each with a small 3D graph that explains it. Available in PT, EN and ES.

> Live site: https://eliezerzarpelao.eti.br/graph-usecases-3d/

## Open it offline

1. Download the repository ZIP (or clone it).
2. Double-click `index.html`. No server, internet connection or build step needed.

Everything the site uses lives in the repository: libraries in `/vendor`, data in `.js` files (browsers block `fetch()` and ES modules on `file://`, so there is no JSON and no `import`).

## Publish on GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / `(root)`. The `.nojekyll` file is already at the root.

## How to use it

- **Background**: every tab opens with the scenario, the problem, what the graph reveals and the result. `?` reopens it.
- **Tour** (▶), **X-ray**, **Orbit**, **Reset view**, **Fullscreen** and **2D/3D** in the graph toolbar.
- Steps on the right; **For techies** shows the Cypher. **See it in practice** compares table × graph.
- Shortcuts: `→` / `←` step, `T` tour (start/pause), `F` fullscreen, `Esc` closes.
- The clickable legend filters by node type; search finds nodes by name.
- First visit: the tour starts by itself after ~18 s on the background screen (if the person does not interact).
- **GDS algorithms** tab (`#algoritmos`): a searchable catalog of 71 algorithms in 8 families. Each card explains what it answers, how it works and its Cypher procedure, and has a **View in 3D** button that opens a small graph with a plain-language caption and legend (PT/EN/ES).

## Structure

```
graph-usecases-3d/
├── index.html           shell (tabs, footer)
├── css/
│   └── style.css
├── js/
│   ├── app.js           hash routes (#fraude-banco, #iam…), i18n, home, use case
│   ├── graph-engine.js  wrapper for 3d-force-graph / force-graph: colors, tour, x-ray, orbit, filter, search, 2D/3D
│   ├── story.js         steps panel, guided tour, Cypher highlighting
│   ├── registry.js      tab registry
│   ├── dsl.js           helpers to write datasets (optional)
│   ├── gds.js           GDS algorithms tab: catalog, search, 3D modal
│   ├── gds-graphs.js    the 3D mini-graphs (one pattern shared by several algorithms)
│   └── gds-text.js      Spanish texts and plain-language captions for the algorithms
├── data/
│   └── *.js             one dataset per use case
├── i18n/
│   └── pt|en|es.js      UI texts, node types and relationship types
├── vendor/              three, 3d-force-graph, force-graph, three-spritetext (copied, no CDN)
├── fonts/               Public Sans, Syne Neo, Fira Code (SIL OFL)
├── tests/
│   └── check.js         consistency test (i18n, datasets, ids)
└── scripts/
    └── vendor.sh        downloads/updates the libs in /vendor (optional)
```

## Add a new tab

1. Create `data/my-case.js`, copying an existing one. The file ends with `DSL.register('my_case', ds)` (or `window.DATASETS.my_case = {...}`).
   Fields: `title`, `background {scenario, problem, reveal, result}`, `problem`, `why`, `nodes`, `links`, `steps [{title, text, highlight, cypher}]`, `compare {without, with, table, focus}`. Every text is `{pt, en, es}`.
2. Add **one line** to `usecases` in `js/registry.js`:
   ```js
   { id: 'mycase', title: t('Meu caso', 'My case', 'Mi caso'), dataset: 'my_case', file: 'data/my-case.js' },
   ```
3. If you use a new node type, relationship type or property, translate `label.X`, `rel.X` or `prop.X` in the three files under `i18n/`.
4. Run the test:
   ```bash
   node tests/check.js
   ```
   It fails if any key is missing in PT/EN/ES, if a dataset text lacks the three languages, if an id is broken, if the background has more than 5 sentences, and so on.

## Libraries

- `3d-force-graph` 1.73.4 (bundles three.js r168), `force-graph` 1.43.5 (2D) and `three-spritetext` 1.8.2, all MIT.
- `vendor/three.js` is the CJS build of three r168 wrapped to expose `window.THREE` (`3d-force-graph` does not expose it, and `three-spritetext` needs it). `scripts/vendor.sh` rebuilds everything.
- Fonts Public Sans, Syne Neo and Fira Code (SIL OFL), copied into `/fonts`.
- Cypher is highlighted by a custom highlighter (no highlight.js).

Synthetic data, for demonstration only.
