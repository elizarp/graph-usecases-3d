/* Pequenos helpers para escrever datasets de forma compacta.
   Nada aqui é obrigatório: um dataset pode ser um objeto literal puro. */
(function () {
  'use strict';
  window.DATASETS = window.DATASETS || {};
  var DSL = (window.DSL = {});

  /** Texto trilíngue */
  DSL.t = function (pt, en, es) { return { pt: pt, en: en, es: es }; };
  /** Nó */
  DSL.n = function (id, label, name, props, risk) {
    return { id: id, label: label, name: name, props: props || {}, risk: risk || 0 };
  };
  /** Aresta */
  DSL.l = function (source, target, type, props) {
    return { source: source, target: target, type: type, props: props || {} };
  };
  /** Gerador pseudo-aleatório determinístico (o grafo é sempre o mesmo) */
  DSL.rng = function (seed) {
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  };

  /**
   * Gera "ruído": nós anônimos que dão volume realista ao grafo.
   * spec = { label, count, prefix, links: [ regra ] }
   * regra = { type, pool: 'Label' | [ids] | 'self', dir: 'out'|'in', p: 0..1 }
   *       | { type, make: { label, prefix }, dir }   (cria um nó novo por item)
   */
  DSL.noise = function (ds, seed, specs) {
    var rnd = DSL.rng(seed || 7);
    var byLabel = function (label) {
      return ds.nodes.filter(function (n) { return n.label === label; }).map(function (n) { return n.id; });
    };
    var pick = function (arr) { return arr[Math.floor(rnd() * arr.length)]; };
    specs.forEach(function (s, si) {
      var mine = [];
      for (var i = 0; i < s.count; i++) {
        var id = 'z' + si + '_' + i;
        var name = (s.prefix || '') + ((s.start || 100) + i);
        var node = DSL.n(id, s.label, name, s.props ? s.props(i, rnd) : {}, 0);
        node.noise = true;
        ds.nodes.push(node);
        (s.links || []).forEach(function (r, ri) {
          if (r.p != null && rnd() > r.p) return;
          var other;
          if (r.make) {
            other = id + '_m' + ri;
            var m = DSL.n(other, r.make.label, (r.make.prefix || '') + ((s.start || 100) + i), {}, 0);
            m.noise = true;
            ds.nodes.push(m);
          } else {
            var pool = r.pool === 'self' ? mine : Array.isArray(r.pool) ? r.pool : byLabel(r.pool);
            if (!pool.length) return;
            other = pick(pool);
          }
          ds.links.push(r.dir === 'in' ? DSL.l(other, id, r.type) : DSL.l(id, other, r.type));
        });
        mine.push(id);
      }
    });
    return ds;
  };

  /** Ids gerados por DSL.noise: spec de índice si com "count" nós */
  DSL.ids = function (si, count) {
    var a = [];
    for (var i = 0; i < count; i++) a.push('z' + si + '_' + i);
    return a;
  };

  /** Registra o dataset no global esperado pelo app */
  DSL.register = function (id, ds) {
    ds.id = id;
    window.DATASETS[id] = ds;
    return ds;
  };
})();
