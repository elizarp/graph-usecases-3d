# Graph Use Cases 3D

🌐 [English](README.md) · **Português (Brasil)** · [Español](README_es.md)

Uma **demonstração de prova de conceito sobre grafos**, 100% front-end e offline (HTML + JavaScript puro). Mostra em 3D como grafos ajudam em cada caso de uso: fraude (banco, seguro saúde, seguro auto), recomendação (de produtos e em tempo real), Customer 360, entity resolution, identidade e acesso, rede e TI, supply chain, privacidade e compliance, digital twin industrial e GraphRAG. Tem também uma aba de **algoritmos GDS**: um catálogo com 71 algoritmos de grafos, cada um com um pequeno grafo 3D que o explica. Disponível em PT, EN e ES.

> Site publicado: https://eliezerzarpelao.eti.br/graph-usecases-3d/

## Como abrir offline

1. Baixe o ZIP do repositório (ou clone).
2. Abra `index.html` com dois cliques. Não precisa de servidor, internet ou build.

Tudo o que o site usa está no repositório: bibliotecas em `/vendor`, dados em arquivos `.js` (navegadores bloqueiam `fetch()` e ES modules em `file://`, por isso não há JSON nem `import`).

## Publicar no GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / `(root)`. O arquivo `.nojekyll` já está na raiz.

## Como usar

- **Pano de fundo**: cada aba abre com cenário, problema, o que o grafo revela e resultado. `?` reabre.
- **Tour** (▶), **X-ray**, **Orbit**, **Reset view**, **Fullscreen** e **2D/3D** na barra do grafo.
- Passos à direita; **Para técnicos** mostra o Cypher. **Ver na prática** compara tabela × grafo.
- Atalhos: `→` / `←` passo, `T` tour (inicia/pausa), `F` tela cheia, `Esc` fecha.
- Legenda clicável filtra por tipo de nó; a busca encontra nós pelo nome.
- Primeira visita: o tour começa sozinho após ~18 s no pano de fundo (se a pessoa não interagir).
- Aba **Algoritmos GDS** (`#algoritmos`): catálogo pesquisável com 71 algoritmos em 8 famílias. Cada card explica o que ele responde, como funciona e o procedimento em Cypher, e tem um botão **Ver em 3D** que abre um pequeno grafo com legenda e explicação em linguagem simples (PT/EN/ES).

## Estrutura

```
graph-usecases-3d/
├── index.html           shell (abas, rodapé)
├── css/
│   └── style.css
├── js/
│   ├── app.js           rotas por hash (#fraude-banco, #iam…), i18n, home, caso de uso
│   ├── graph-engine.js  wrapper do 3d-force-graph / force-graph: cores, tour, x-ray, orbit, filtro, busca, 2D/3D
│   ├── story.js         painel de passos, tour guiado, destaque de Cypher
│   ├── registry.js      registro de abas
│   ├── dsl.js           helpers para escrever datasets (opcionais)
│   ├── gds.js           aba de algoritmos GDS: catálogo, busca, modal 3D
│   ├── gds-graphs.js    os mini-grafos 3D (um padrão compartilhado por vários algoritmos)
│   └── gds-text.js      textos em espanhol e legendas simples dos algoritmos
├── data/
│   └── *.js             um dataset por caso de uso
├── i18n/
│   └── pt|en|es.js      textos de interface, tipos de nó e de relação
├── vendor/              three, 3d-force-graph, force-graph, three-spritetext (copiados, sem CDN)
├── fonts/               Public Sans, Syne Neo, Fira Code (SIL OFL)
├── tests/
│   └── check.js         teste de consistência (i18n, datasets, ids)
└── scripts/
    └── vendor.sh        baixa/atualiza as libs de /vendor (opcional)
```

## Adicionar uma aba nova

1. Crie `data/meu-caso.js`, copiando um existente. O arquivo termina com `DSL.register('meu_caso', ds)` (ou `window.DATASETS.meu_caso = {...}`).
   Campos: `title`, `background {scenario, problem, reveal, result}`, `problem`, `why`, `nodes`, `links`, `steps [{title, text, highlight, cypher}]`, `compare {without, with, table, focus}`. Todo texto é `{pt, en, es}`.
2. Adicione **uma linha** em `usecases` no `js/registry.js`:
   ```js
   { id: 'meucaso', title: t('Meu caso', 'My case', 'Mi caso'), dataset: 'meu_caso', file: 'data/meu-caso.js' },
   ```
3. Se usar um tipo de nó, relação ou propriedade novo, traduza `label.X`, `rel.X` ou `prop.X` nos três arquivos de `i18n/`.
4. Rode o teste:
   ```bash
   node tests/check.js
   ```
   Ele falha se faltar qualquer chave em PT/EN/ES, se um texto do dataset não tiver os três idiomas, se um id estiver quebrado, se o pano de fundo passar de 5 frases, etc.

## Bibliotecas

- `3d-force-graph` 1.73.4 (embute three.js r168), `force-graph` 1.43.5 (2D) e `three-spritetext` 1.8.2, todos MIT.
- `vendor/three.js` é o build CJS do three r168 embrulhado para expor `window.THREE` (o `3d-force-graph` não o expõe, e o `three-spritetext` precisa dele). `scripts/vendor.sh` refaz tudo.
- Fontes Public Sans, Syne Neo e Fira Code (SIL OFL), copiadas para `/fonts`.
- Cypher é colorido por um destacador próprio (sem highlight.js).

Dados sintéticos, apenas para demonstração.
