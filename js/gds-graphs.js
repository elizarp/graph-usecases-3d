/* js/gds-graphs.js — mini-grafos 3D que ilustram cada algoritmo GDS.
   Cada "padrão" é um grafo pequeno e determinístico; vários algoritmos
   compartilham o mesmo padrão. Rótulos e relações são trilíngues (PT/EN/ES).

   Sintaxe compacta:
     nós:     "id:rótulo:score:Nome_exibido"  (score 0..1 define o tamanho; "_" vira espaço)
     arestas: "a-b" ou "a>b"; sufixos opcionais
              *  destaque (amarelo, grosso)   ?  prevista (amarelo)   !  cortada (vermelho)
              ~  alternativa (laranja)        +  nova (verde)         #  reservada p/ teste (roxo)
              e um dígito de espessura após o sufixo (ex.: "a>b*4"). */
(function () {
  'use strict';

  var COLORS = {
    node: '#9FA3AA', key: '#FFDF81', g1: '#5CC3C9', g2: '#F79767', g3: '#C990C0', g4: '#8DCC93',
    src: '#4D8DDA', dst: '#F16767', ent: '#5CC3C9', feat: '#F79767', 'new': '#FFDF81',
    lv1: '#5CC3C9', lv2: '#8DCC93', lv3: '#F79767', lv4: '#C990C0', k3: '#F16767', k2: '#F79767', k1: '#5CC3C9'
  };
  var T = function (pt, en, es) { return { pt: pt, en: en, es: es }; };
  var LABELS = {
    node: T('Nó comum', 'Plain node', 'Nodo común'),
    key: T('Nó destacado', 'Highlighted node', 'Nodo destacado'),
    g1: T('Grupo 1', 'Group 1', 'Grupo 1'), g2: T('Grupo 2', 'Group 2', 'Grupo 2'),
    g3: T('Grupo 3', 'Group 3', 'Grupo 3'), g4: T('Grupo 4', 'Group 4', 'Grupo 4'),
    src: T('Origem', 'Source', 'Origen'), dst: T('Destino', 'Target', 'Destino'),
    ent: T('Entidade', 'Entity', 'Entidad'), feat: T('Característica', 'Feature', 'Característica'),
    'new': T('Alvo da previsão', 'Prediction target', 'Objetivo de la predicción'),
    lv1: T('Nível 1', 'Level 1', 'Nivel 1'), lv2: T('Nível 2', 'Level 2', 'Nivel 2'),
    lv3: T('Nível 3', 'Level 3', 'Nivel 3'), lv4: T('Nível 4', 'Level 4', 'Nivel 4'),
    k3: T('Núcleo denso (k=3)', 'Dense core (k=3)', 'Núcleo denso (k=3)'),
    k2: T('Camada intermediária (k=2)', 'Middle layer (k=2)', 'Capa intermedia (k=2)'),
    k1: T('Periferia (k=1)', 'Periphery (k=1)', 'Periferia (k=1)')
  };
  var RELS = {
    link: T('conectado a', 'connected to', 'conectado con'),
    pred: T('previsto', 'predicted', 'previsto'),
    cut: T('cortado', 'cut', 'cortado'),
    alt: T('alternativo', 'alternative', 'alternativo'),
    'new': T('novo', 'new', 'nuevo'),
    test: T('reservado p/ teste', 'held out for testing', 'reservado para prueba'),
    key: T('caminho / destaque', 'path / highlight', 'camino / destaque')
  };
  var UI = {
    'tip.risk': T('Pontuação', 'Score', 'Puntuación'),
    'tip.links': T('Conexões', 'Connections', 'Conexiones')
  };

  var EDGE = { '*': ['key', '#FFDF81', 3], '?': ['pred', '#FFDF81', 2], '!': ['cut', '#F16767', 2],
               '~': ['alt', '#F79767', 2], '+': ['new', '#8DCC93', 3], '#': ['test', '#C990C0', 2] };

  function G(ns, es) {
    var nodes = ns.split(/\s+/).filter(Boolean).map(function (s) {
      var p = s.split(':');
      return { id: p[0], name: (p[3] || p[0]).replace(/_/g, ' '), label: p[1] || 'node', risk: p[2] ? +p[2] : 0, props: {} };
    });
    var links = es.split(/\s+/).filter(Boolean).map(function (s) {
      var m = s.match(/^(\w+)[->](\w+)(?:([*?!~+#])(\d)?)?$/);
      if (!m) throw new Error('aresta inválida: ' + s);
      var l = { source: m[1], target: m[2], type: 'link', props: {} };
      if (m[3]) { var e = EDGE[m[3]]; l.type = e[0]; l.color = e[1]; l.w = m[4] ? +m[4] : e[2]; }
      return l;
    });
    return { nodes: nodes, links: links, colors: COLORS };
  }
  /* anel de n nós (rótulo L) com prefixo p; cordas opcionais criam densidade */
  function ring(p, n, L, chords) {
    var ns = [], es = [], i;
    for (i = 1; i <= n; i++) ns.push(p + i + ':' + L);
    for (i = 1; i <= n; i++) es.push(p + i + '-' + p + (i % n + 1));
    (chords || []).forEach(function (c) { es.push(p + c[0] + '-' + p + c[1]); });
    return { ns: ns.join(' '), es: es.join(' ') };
  }
  function join() {
    var a = Array.prototype.slice.call(arguments);
    return { ns: a.map(function (x) { return x.ns; }).filter(Boolean).join(' '), es: a.map(function (x) { return x.es; }).filter(Boolean).join(' ') };
  }
  function P(ns, es) { return { ns: ns, es: es }; }
  function fromParts(x) { return G(x.ns, x.es); }

  /* ---------------- padrões ---------------- */
  var B = {};

  B.rank = function () { return G('a:key:.95 b:node:.5 c:node:.45 d:node:.15 e:node:.15 f:node:.15 g:node:.15 h:node:.1 i:node:.1',
    'b>a c>a h>a i>a d>b e>b f>c g>c a>d'); };
  B.degree = function () { return G('h:key:.9 a1:node a2:node a3:node a4:node a5:node a6:node a7:node b1:node b2:node',
    'h-a1 h-a2 h-a3 h-a4 h-a5 h-a6 h-a7 a1-a2 a5-b1 b1-b2'); };
  B.closeness = function () { return G('c:key:.9 p:node:.55 q:node:.55 r:node:.55 s:node:.3 t:node:.3 u:node:.3 v:node:.15 w:node:.15',
    'c-p c-q c-r p-s q-t r-u s-v u-w'); };
  B.bridge = function () {
    var a = ring('a', 5, 'g1', [[1, 3]]), b = ring('b', 5, 'g2', [[1, 3]]);
    var x = P('x:key:.9', 'a1-x*4 x-b1*4');
    return fromParts(join(a, b, x));
  };
  B.hits = function () { return G('h1:g1:.6 h2:g1:.9 h3:g1:.4 a1:g2:.9 a2:g2:.6 a3:g2:.3',
    'h1>a1 h1>a2 h2>a1 h2>a2 h2>a3 h3>a1 h3>a3'); };
  B.spread = function () { return G('s1:key:.9 s2:key:.9 a:g4:.4 b:g4:.4 c:g4:.4 d:g4:.4 e:g4:.4 f:g4:.4 x:node y:node z:node',
    's1>a* s1>b* s1>c* s2>d* s2>e* s2>f* a>x b>x e>y f>z c-d y-z'); };
  B.communities = function () {
    var a = ring('a', 5, 'g1', [[1, 3], [2, 4]]), b = ring('b', 5, 'g2', [[1, 3], [2, 4]]), c = ring('c', 5, 'g3', [[1, 3], [2, 4]]);
    return fromParts(join(a, b, c, P('', 'a1-b2 b4-c1 c3-a4')));
  };
  B.components = function () {
    var a = ring('a', 5, 'g1', [[1, 3]]), b = ring('b', 4, 'g2', [[1, 3]]);
    return fromParts(join(a, b, P('c1:g3 c2:g3 c3:g3', 'c1-c2 c2-c3')));
  };
  B.scc = function () { return G('a:g1 b:g1 c:g1 d:g2 e:g2 f:g2 g:g3',
    'a>b b>c c>a d>e e>f f>d c>d f>g'); };
  B.overlap = function () {
    var a = ring('a', 5, 'g1', [[1, 3]]), b = ring('b', 5, 'g2', [[1, 3]]);
    return fromParts(join(a, b, P('o:key:.8', 'o-a1 o-a2 o-b1 o-b2')));
  };
  B.kcore = function () { return G('c1:k3 c2:k3 c3:k3 c4:k3 m1:k2 m2:k2 m3:k2 o1:k1 o2:k1 o3:k1 o4:k1',
    'c1-c2 c1-c3 c1-c4 c2-c3 c2-c4 c3-c4 m1-c1 m1-c2 m2-c3 m2-c4 m3-c2 m3-c3 o1-m1 o2-m2 o3-m3 o4-c1'); };
  B.triangles = function () { return G('a:g1 b:g1 c:g1 d:g2 e:g2 f:g2 g:node h:node',
    'a-b* b-c* c-a* c-d d-e* e-f* f-d* f-g g-h'); };
  B.coloring = function () { return G('a:g1 b:g2 c:g3 d:g1 e:g2 f:g3',
    'a-b b-c c-a c-d d-e e-f f-d b-f'); };
  B.kcut = function () {
    var a = ring('a', 5, 'g1', [[1, 3], [2, 4]]), b = ring('b', 5, 'g2', [[1, 3], [2, 4]]);
    return fromParts(join(a, b, P('', 'a1-b1! a3-b4! a5-b3!')));
  };
  B.kmeans = function () { return G('m1:key:.8:c1 m2:key:.8:c2 m3:key:.8:c3 a1:g1 a2:g1 a3:g1 a4:g1 b1:g2 b2:g2 b3:g2 b4:g2 c1:g3 c2:g3 c3:g3 c4:g3',
    'a1-m1 a2-m1 a3-m1 a4-m1 b1-m2 b2-m2 b3-m2 b4-m2 c1-m3 c2-m3 c3-m3 c4-m3'); };
  B.hdbscan = function () {
    var a = ring('a', 5, 'g1', [[1, 3], [2, 4]]), b = ring('b', 5, 'g2', [[1, 3], [2, 4]]);
    return fromParts(join(a, b, P('n1:node n2:node n3:node', 'n1-a2 n2-b4 n3-n1')));
  };
  B.cliques = function () { return G('a:g1 b:g1 c:g1 d:g1 e:node f:node g:node',
    'a-b* a-c* a-d* b-c* b-d* c-d* d-e e-f f-g e-g'); };
  B.similarity = function () { return G('u1:ent u2:ent u3:ent i1:feat i2:feat i3:feat i4:feat i5:feat',
    'u1>i1 u1>i2 u1>i3 u2>i1 u2>i2 u2>i4 u3>i5 u3>i4 u1>u2?4'); };
  B.knn = function () { return G('q:key:.9 p1:ent p2:ent p3:ent p4:ent p5:ent p6:ent p7:ent',
    'q-p1* q-p2* q-p3* p1-p2 p2-p3 p3-p4 p4-p5 p5-p6 p6-p7 p7-p4 p1-p6'); };
  B.path = function () { return G('s:src a:node b:node c:node d:node t:dst',
    's>a*4 a>b*4 b>t*4 s>c c>d d>t a>d b>d'); };
  B.sssp = function () { return G('s:src a:g1 b:g1 c:g2 d:g2 e:g2 f:g2',
    's>a* s>b* a>c* a>d* b>e* b>f* c-d d-e e-f'); };
  B.yens = function () { return G('s:src a:node b:node c:node d:node e:node t:dst',
    's>a*4 a>b*4 b>t*4 s>c~ c>t~ s>d~ d>e~ e>t~ a>c'); };
  B.traversal = function () { return G('r:src a:lv1 b:lv1 c:lv2 d:lv2 e:lv2 f:lv2 g:lv3 h:lv3',
    'r>a r>b a>c a>d b>e b>f e>g f>h'); };
  B.walk = function () { return G('a:src b:node c:node d:node e:node f:node g:node h:node',
    'a>b* b>c* c>b* b>d* d>e* e>f* a>g c>h g>h f>h d>g'); };
  B.mst = function () { return G('a:g1 b:g1 c:g1 d:g1 e:g1 f:g1',
    'a-b* b-c* c-d* b-e* e-f* a-c a-e d-e d-f c-f'); };
  B.kspan = function () { return G('a:g1 b:g1 c:g1 d:g2 e:g2 f:g2',
    'a-b* b-c* d-e* e-f* c-d! a-d! b-e! c-f!'); };
  B.steiner = function () { return G('a:key:.8 b:key:.8 c:key:.8 x:node y:node z:node',
    'a-x* b-x* c-x* a-y y-z z-b y-c'); };
  B.dag = function () { return G('a:lv1 b:lv2 d:lv2 c:lv3 e:lv4 f:lv3',
    'a>b* b>c* a>d d>c c>e* d>f f>e'); };
  B.flow = function () { return G('s:src a:node b:node c:node t:dst',
    's>a*4 s>b*2 a>c*3 b>c*2 a>t*1 c>t*5'); };
  B.embed = function () { return G('a1:g1:0:[.9,.1] a2:g1:0:[.8,.2] a3:g1:0:[.9,.2] b1:g2:0:[.1,.9] b2:g2:0:[.2,.8] b3:g2:0:[.1,.8] c1:g3:0:[.5,.5]',
    'a1-a2 a2-a3 a3-a1 b1-b2 b2-b3 b3-b1 a3-c1 b3-c1'); };
  B.candidate = function () { return G('a:new b:new c:node d:node e:node f:node g:node',
    'a-c a-d a-e b-c b-d b-e a-f b-g a-b?4'); };
  B.pa = function () { return G('h1:key:.9 h2:key:.9 x1:node x2:node x3:node x4:node y1:node y2:node y3:node y4:node s1:node s2:node',
    'h1-x1 h1-x2 h1-x3 h1-x4 h2-y1 h2-y2 h2-y3 h2-y4 s1-s2 h1-h2?4'); };
  B.samecomm = function () {
    var a = ring('a', 5, 'g1', [[1, 3]]), b = ring('b', 4, 'g2', [[1, 3]]);
    return fromParts(join(a, b, P('', 'a2-a4? a5-b1')));
  };
  B.classify = function () { return G('a:g1 b:g1 c:g1 d:g2 e:g2 q:new',
    'a-b b-c a-c d-e a-q b-q d-q q-c?3'); };
  B.regress = function () { return G('a:node:0:12 b:node:0:15 c:node:0:14 d:node:0:30 q:new:0:? e:node:0:13',
    'a-b b-c c-e a-e a-q b-q c-q d-q d-e'); };
  B.linkpipe = function () {
    var a = ring('a', 6, 'g1', [[1, 4]]);
    return fromParts(join(a, P('', 'a2-a5? a3-a6? a1-a3#')));
  };
  B.scale = function () { return G('a:node:.9:1000_→_1.0 b:node:.45:500_→_0.5 c:node:.2:200_→_0.2 d:node:.1:100_→_0.1',
    'a-b b-c c-d a-c'); };
  B.onehot = function () { return G('u1:ent:0:1_0_0 u2:ent:0:0_1_0 u3:ent:0:0_0_1 u4:ent:0:1_0_0 x:feat:0:A y:feat:0:B z:feat:0:C',
    'u1-x u4-x u2-y u3-z'); };
  B.collapse = function () { return G('a:g1 b:g1 c:g2 m1:node m2:node m3:node',
    'a>m1 m1>c b>m2 m2>c a>m3 m3>b a>c+4 b>c+4'); };
  B.sample = function () {
    var a = ring('a', 6, 'g1', [[1, 4]]), b = ring('b', 6, 'node', [[2, 5]]);
    return fromParts(join(a, b, P('', 'a3-b1 a5-b4 a6-b3')));
  };
  B.split = function () { return G('a:node b:node c:node d:node e:node f:node',
    'a-b b-c c-d d-e e-f f-a a-d# b-e# c-f#'); };
  B.pregel = function () { return G('a:key:.9:3 b:node:0:2 c:node:0:2 d:node:0:1 e:node:0:1 f:node:0:0',
    'a>b* a>c* b>d* c>e* d>f e>f b-c'); };

  /* ---------------- algoritmo → padrão ---------------- */
  var MAP = {
    'PageRank': 'rank', 'ArticleRank': 'rank', 'Eigenvector Centrality': 'rank',
    'Degree Centrality': 'degree', 'Closeness Centrality': 'closeness', 'Harmonic Centrality': 'closeness',
    'Betweenness Centrality': 'bridge', 'HITS': 'hits', 'Articulation Points': 'bridge', 'Bridges': 'bridge',
    'CELF (Influence Maximization)': 'spread',
    'Louvain': 'communities', 'Leiden': 'communities', 'Weakly Connected Components (WCC)': 'components',
    'Strongly Connected Components (SCC)': 'scc', 'Label Propagation': 'communities',
    'Speaker-Listener Label Propagation (SLLPA)': 'overlap', 'K-Core Decomposition': 'kcore',
    'Triangle Count': 'triangles', 'Local Clustering Coefficient': 'triangles', 'K-1 Coloring': 'coloring',
    'Modularity Optimization': 'communities', 'Modularity Metric': 'communities', 'Conductance Metric': 'kcut',
    'Approximate Maximum k-cut': 'kcut', 'K-Means Clustering': 'kmeans', 'HDBSCAN': 'hdbscan', 'Clique Counting': 'cliques',
    'Node Similarity': 'similarity', 'Filtered Node Similarity': 'similarity', 'K-Nearest Neighbors (KNN)': 'knn',
    'Filtered KNN': 'knn', 'Similarity functions': 'similarity',
    'Dijkstra Source-Target': 'path', 'Dijkstra Single-Source': 'sssp', 'A* Shortest Path': 'path', "Yen's k-Shortest Paths": 'yens',
    'Bellman-Ford': 'path', 'Delta-Stepping': 'sssp', 'All Pairs Shortest Path': 'sssp',
    'Breadth First Search (BFS)': 'traversal', 'Depth First Search (DFS)': 'traversal', 'Random Walk': 'walk',
    'Minimum Weight Spanning Tree': 'mst', 'K-Spanning Tree': 'kspan', 'Minimum Directed Steiner Tree': 'steiner',
    'Prize-Collecting Steiner Tree': 'steiner', 'Longest Path for DAG': 'dag', 'Topological Sort': 'dag',
    'Fast Random Projection (FastRP)': 'embed', 'GraphSAGE': 'embed', 'Node2Vec': 'embed', 'HashGNN': 'embed',
    'Knowledge Graph Embeddings': 'embed',
    'Adamic Adar': 'candidate', 'Common Neighbors': 'candidate', 'Preferential Attachment': 'pa',
    'Resource Allocation': 'candidate', 'Same Community': 'samecomm', 'Total Neighbors': 'candidate',
    'Node Classification Pipeline': 'classify', 'Node Regression Pipeline': 'regress', 'Link Prediction Pipeline': 'linkpipe',
    'Scale Properties': 'scale', 'One Hot Encoding': 'onehot', 'Collapse Path': 'collapse', 'Graph Sampling': 'sample',
    'Max Flow': 'flow', 'Min Cost Max Flow': 'flow', 'Split Relationships': 'split', 'Pregel API': 'pregel'
  };

  window.GDS_GRAPHS = {
    patterns: B, map: MAP, labels: LABELS, rels: RELS, ui: UI,
    build: function (algoName) { var k = MAP[algoName]; return k && B[k] ? B[k]() : null; }
  };
})();
