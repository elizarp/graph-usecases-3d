/* App: roteamento por hash, i18n (PT/EN/ES) sem recarregar, home e casos de uso. */
(function () {
  'use strict';
  var REG = window.REGISTRY;
  var App = { lang: 'en', token: 0 };
  var view = document.getElementById('view');
  var mainnav = document.getElementById('mainnav');
  var subnav = document.getElementById('subnav');

  /* ---------------- util / i18n ---------------- */
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* modo privado / file:// restrito */ }
    return null;
  }
  function detectLang() {
    var s = store('gu3d.lang');
    if (s && window.I18N[s]) return s;
    var n = ((navigator.language || 'en') + '').slice(0, 2).toLowerCase();
    return window.I18N[n] ? n : 'en';
  }
  function t(k) {
    var d = window.I18N[App.lang];
    if (d && d[k] != null) return d[k];
    return window.I18N.en[k] != null ? window.I18N.en[k] : k;
  }
  function L(o) {
    if (o == null) return '';
    if (typeof o !== 'object') return String(o);
    return o[App.lang] || o.en || o.pt || '';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function applyI18n(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = t(e.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-title]').forEach(function (e) {
      var v = t(e.getAttribute('data-i18n-title')); e.title = v; e.setAttribute('aria-label', v);
    });
    root.querySelectorAll('[data-i18n-ph]').forEach(function (e) { e.placeholder = t(e.getAttribute('data-i18n-ph')); });
  }
  var hooks = {
    text: L,
    label: function (l) { return t('label.' + l); },
    rel: function (r) { return t('rel.' + r); },
    prop: function (k) { var v = t('prop.' + k); return v === 'prop.' + k ? k : v; },
    ui: t
  };

  /* ---------------- registro ---------------- */
  var leaves = [];
  REG.usecases.forEach(function (uc) {
    if (uc.children) uc.children.forEach(function (c) { leaves.push({ key: uc.id + '/' + c.id, uc: uc, child: c, entry: c }); });
    else leaves.push({ key: uc.id, uc: uc, child: null, entry: uc });
  });
  function leafByKey(k) { return leaves.filter(function (l) { return l.key === k; })[0]; }
  function leafTitle(l) { return l.child ? L(l.uc.title) + ' · ' + L(l.child.title) : L(l.uc.title); }

  /* rotas antigas (em português) continuam funcionando */
  var OLD = {'fraude-banco': 'bank-fraud', 'fraude-saude': 'health-fraud', 'fraude-auto': 'auto-fraud', 'produtos': 'product-recommendation', 'recomendacao': 'realtime-recommendation', 'rede': 'network', 'privacidade': 'privacy', 'algoritmos': 'algorithms'};
  function parseHash() {
    var h = (location.hash || '#home').slice(1);
    var parts = h.split('/');
    if (OLD[parts[0]]) { parts[0] = OLD[parts[0]]; try { history.replaceState(null, '', '#' + parts.join('/')); } catch (e) { /* file:// */ } }
    if (parts[0] === 'home' || !parts[0]) return { type: 'home' };
    if (parts[0] === 'algorithms') return { type: 'gds' };
    var uc = REG.usecases.filter(function (u) { return u.id === parts[0]; })[0];
    if (!uc) return { type: 'home' };
    var cid = parts[1];
    if (uc.children) {
      var ch = uc.children.filter(function (c) { return c.id === cid; })[0] || uc.children[0];
      return { type: 'uc', leaf: leafByKey(uc.id + '/' + ch.id) };
    }
    return { type: 'uc', leaf: leafByKey(uc.id) };
  }

  /* ---------------- navegação ---------------- */
  function renderNav(r) {
    var items = [
      { href: '#home', key: 'nav.home', on: r.type === 'home' },
      { href: '#' + leaves[0].key, key: 'nav.usecases', on: r.type === 'uc' },
      { href: '#algorithms', label: L(window.GDS_VIEW.title), on: r.type === 'gds' }
    ];
    mainnav.innerHTML = items.map(function (i) {
      return '<a href="' + i.href + '" class="' + (i.on ? 'on' : '') + '">' + esc(i.label || t(i.key)) + '</a>';
    }).join('');

    var html = '';
    if (r.type === 'uc') {
      html += '<div class="row">' + REG.usecases.map(function (u) {
        var on = u.id === r.leaf.uc.id;
        var href = '#' + (u.children ? u.id + '/' + u.children[0].id : u.id);
        return '<a href="' + href + '" class="tab' + (on ? ' on' : '') + '">' + esc(L(u.title)) + '</a>';
      }).join('') + REG.soon.map(function (s) {
        return '<span class="tab soon" title="' + esc(t('nav.soon')) + '">' + esc(L(s)) + ' <em>' + esc(t('nav.soon')) + '</em></span>';
      }).join('') + '</div>';
      if (r.leaf.uc.children) {
        html += '<div class="row sub">' + r.leaf.uc.children.map(function (c) {
          return '<a href="#' + r.leaf.uc.id + '/' + c.id + '" class="tab' + (c === r.leaf.child ? ' on' : '') + '">' + esc(L(c.title)) + '</a>';
        }).join('') + '</div>';
      }
    }
    subnav.innerHTML = html;
    subnav.hidden = !html;
    document.querySelectorAll('.lang button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === App.lang); });
  }

  function setChrome() {
    var h = document.querySelector('.top').offsetHeight + (subnav.hidden ? 0 : subnav.offsetHeight);
    document.documentElement.style.setProperty('--chrome', h + 'px');
  }
  window.addEventListener('resize', setChrome);

  /* ---------------- estado da view atual ---------------- */
  var Cur = { r: null, cleanup: null, refresh: null };
  function teardown() {
    App.token++;
    if (Cur.cleanup) { try { Cur.cleanup(); } catch (e) { /* ignore */ } }
    Cur.cleanup = null; Cur.refresh = null;
    if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* ignore */ } }
  }

  function route() {
    var r = parseHash();
    Cur.r = r;
    teardown();
    renderNav(r);
    window.scrollTo(0, 0);
    document.body.className = 'v-' + r.type;
    setChrome();
    if (r.type === 'home') showHome();
    else if (r.type === 'gds') showGds();
    else showUseCase(r.leaf);
    applyI18n(document);
  }

  /* ---------------- ALGORITMOS GDS ---------------- */
  function showGds() {
    var h = window.GDS_VIEW.show({ view: view, L: L, esc: esc, lang: function () { return App.lang; } });
    Cur.refresh = h.refresh;
    Cur.cleanup = h.cleanup;
  }

  /* ---------------- HOME ---------------- */
  function showHome() {
    var peopleT = [[140, 112], [140, 162], [140, 212], [140, 262]];
    var phoneT = [[430, 112], [430, 162], [430, 212], [430, 262]];
    var peopleG = [[120, 90], [120, 170], [440, 90], [120, 250]];
    var phoneG = [[300, 170], [300, 170], [500, 240], [300, 170]];
    var names = ['Ana', 'Bruno', 'Carla', 'Diego'];
    var phones = ['555-0101', '555-0101', '555-0202', '555-0101'];
    var edges = [[0, 0], [1, 1], [2, 2], [3, 3]]; // pessoa i -> telefone i (telefones 0,1,3 coincidem no grafo)
    var svg = '<svg id="hsvg" viewBox="0 0 640 330" role="img" aria-label="">' +
      '<g class="tbl"><rect x="40" y="52" width="560" height="250" rx="10"/><line x1="40" y1="84" x2="600" y2="84"/>' +
      '<line x1="290" y1="52" x2="290" y2="302"/>' +
      '<text x="165" y="74" data-i18n="home.col.name"></text><text x="445" y="74" data-i18n="home.col.phone"></text>' +
      [0, 1, 2, 3].map(function (i) { return '<line x1="40" y1="' + (112 + i * 50 + 25) + '" x2="600" y2="' + (112 + i * 50 + 25) + '" class="faint"/>'; }).join('') + '</g>' +
      edges.map(function (e, i) {
        return '<line class="edge" data-i="' + i + '" x1="' + peopleG[e[0]][0] + '" y1="' + peopleG[e[0]][1] + '" x2="' + phoneG[e[1]][0] + '" y2="' + phoneG[e[1]][1] + '"/>';
      }).join('') +
      names.map(function (n, i) {
        return '<g class="itm person" data-t="' + peopleT[i] + '" data-g="' + peopleG[i] + '"><circle r="22"/><text y="5">' + n + '</text></g>';
      }).join('') +
      phones.map(function (p, i) {
        return '<g class="itm phone' + (i === 1 || i === 3 ? ' dup' : '') + '" data-t="' + phoneT[i] + '" data-g="' + phoneG[i] + '"><circle r="24"/><text y="4">' + p + '</text></g>';
      }).join('') +
      '<g class="bubble q"><rect x="150" y="6" width="340" height="34" rx="17"/><text x="320" y="28" data-i18n="home.q"></text></g>' +
      '<g class="bubble a"><rect x="150" y="288" width="340" height="34" rx="17"/><text x="320" y="310" data-i18n="home.a"></text></g>' +
      '</svg>';

    view.innerHTML =
      '<section class="home">' +
      '<div class="hero"><div class="hero-text"><h1 data-i18n="home.title"></h1><p class="lead" data-i18n="home.sub"></p>' +
      '<div class="hero-steps">' + [1, 2, 3].map(function (i) {
        return '<button class="hs" data-s="' + (i - 1) + '"><span class="num">' + i + '</span><b data-i18n="home.s' + i + '.t"></b><span data-i18n="home.s' + i + '.d"></span></button>';
      }).join('') + '</div>' +
      '<div class="hero-cta"><a class="btn primary big" href="#' + leaves[0].key + '" data-i18n="home.cta"></a></div></div>' +
      '<div class="hero-vis">' + svg + '</div></div>' +
      '<h2 class="sect" data-i18n="home.cases"></h2>' +
      '<div class="cards">' + leaves.map(function (l) {
        return '<a class="card" href="#' + l.key + '"><span class="dotc"></span><b>' + esc(leafTitle(l)) + '</b><span class="go">→</span></a>';
      }).join('') + REG.soon.map(function (s) {
        return '<div class="card soon"><span class="dotc"></span><b>' + esc(L(s)) + '</b><em>' + esc(t('nav.soon')) + '</em></div>';
      }).join('') + '</div></section>';

    var svgEl = document.getElementById('hsvg');
    var stage = 0, timer = null;
    function setStage(s) {
      stage = s;
      svgEl.setAttribute('data-stage', s);
      svgEl.querySelectorAll('.itm').forEach(function (g) {
        var p = (s === 0 ? g.getAttribute('data-t') : g.getAttribute('data-g')).split(',');
        g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
      });
      view.querySelectorAll('.hs').forEach(function (b, i) { b.classList.toggle('on', i === s); });
    }
    function loop() { clearInterval(timer); timer = setInterval(function () { setStage((stage + 1) % 3); }, 4600); }
    view.querySelectorAll('.hs').forEach(function (b) {
      b.addEventListener('click', function () { setStage(+b.getAttribute('data-s')); loop(); });
    });
    setStage(0); loop();
    Cur.cleanup = function () { clearInterval(timer); };
    Cur.refresh = function () { Cur.cleanup(); showHome(); applyI18n(view); };
  }

  /* ---------------- CASO DE USO ---------------- */
  function loadDataset(entry) {
    return new Promise(function (resolve, reject) {
      if (window.DATASETS && window.DATASETS[entry.dataset]) return resolve(window.DATASETS[entry.dataset]);
      var s = document.createElement('script');
      s.src = entry.file;
      s.onload = function () { window.DATASETS[entry.dataset] ? resolve(window.DATASETS[entry.dataset]) : reject(new Error('dataset ' + entry.dataset)); };
      s.onerror = function () { reject(new Error(entry.file)); };
      document.head.appendChild(s);
    });
  }

  function showUseCase(leaf) {
    var token = App.token;
    view.innerHTML = '<div class="loading"><span class="spin"></span></div>';
    loadDataset(leaf.entry).then(function (ds) {
      if (token !== App.token) return;
      mountUseCase(leaf, ds);
    }).catch(function (e) {
      if (token !== App.token) return;
      view.innerHTML = '<div class="loading err">⚠ ' + esc(e.message) + '</div>';
    });
  }

  function mountUseCase(leaf, ds) {
    view.innerHTML =
      '<section class="uc" id="uc">' +
      '<div class="stage" id="stage"><div class="graph" id="graph"></div>' +
      '<div class="tl"><input id="search" type="search" autocomplete="off" data-i18n-ph="search.ph" data-i18n-title="search.ph"><span id="scount"></span></div>' +
      '<div class="toolbar" id="toolbar"></div>' +
      '<div class="legend" id="legend"></div>' +
      '<div class="caption" id="caption" hidden></div>' +
      '<div class="bg" id="bg" hidden></div></div>' +
      '<aside class="panel"><div class="ptitle"><span class="kicker" id="kick"></span><h1 id="uctitle"></h1><div class="stats" id="stats"></div></div>' +
      '<div class="pw prob"><h4 data-i18n="panel.problem"></h4><p id="pprob"></p></div>' +
      '<div class="pw why"><h4 data-i18n="panel.why"></h4><p id="pwhy"></p></div>' +
      '<button class="btn practice" id="practice" data-i18n="btn.practice"></button>' +
      '<div id="steps" class="steps"></div></aside></section>';

    var el = {
      uc: document.getElementById('uc'), graph: document.getElementById('graph'), toolbar: document.getElementById('toolbar'),
      legend: document.getElementById('legend'), caption: document.getElementById('caption'), bg: document.getElementById('bg'),
      steps: document.getElementById('steps'), search: document.getElementById('search'), scount: document.getElementById('scount')
    };
    var engine = GraphEngine(el.graph, hooks);
    var story = Story({ engine: engine, ds: ds, t: t, L: L, els: { steps: el.steps, caption: el.caption }, onChange: renderToolbar });
    var ovOpen = false, autoTimer = null, cmp = null;

    engine.load(ds);
    App.engine = engine; App.story = story; // útil para depuração no console

    /* ----- textos que dependem do idioma ----- */
    function renderTexts() {
      document.getElementById('kick').textContent = L(leaf.uc.title) + (leaf.child ? ' · ' + L(leaf.child.title) : '');
      document.getElementById('uctitle').textContent = L(ds.title);
      document.getElementById('pprob').textContent = L(ds.problem);
      document.getElementById('pwhy').textContent = L(ds.why);
      var st = engine.stats();
      document.getElementById('stats').textContent = st.nodes + ' ' + t('stats.nodes') + ' · ' + st.links + ' ' + t('stats.links');
      renderToolbar(); renderLegend(); story.render(); if (ovOpen) renderOverlay(); if (cmp) { closeCompare(); openCompare(); }
      applyI18n(el.uc);
    }

    function btn(act, label, cls, title) {
      return '<button class="tb ' + (cls || '') + '" data-act="' + act + '" title="' + esc(title || label) + '">' + label + '</button>';
    }
    function renderToolbar() {
      var ts = story.tourState();
      var h = '';
      if (!ts.on) h += btn('tour', '▶ ' + esc(t('btn.tour')), 'hot', t('btn.tour') + ' [T]');
      else {
        h += ts.paused ? btn('resume', '▶ ' + esc(t('btn.resume')), 'hot', t('btn.resume') + ' [T]') : btn('pause', '⏸ ' + esc(t('btn.pause')), 'hot', t('btn.pause') + ' [T]');
        h += btn('exit', '✕ ' + esc(t('btn.exit')), '', t('btn.exit'));
      }
      var is3d = engine.getMode() === '3d';
      h += btn('xray', esc(t('btn.xray')), engine.isXray() ? 'on' : '', t('btn.xray.tip'));
      h += '<button class="tb' + (engine.isOrbit() ? ' on' : '') + '" data-act="orbit" ' + (is3d ? '' : 'disabled') + ' title="' + esc(t('btn.orbit.tip')) + '">' + esc(t('btn.orbit')) + '</button>';
      h += btn('reset', esc(t('btn.reset')), '', t('btn.reset'));
      h += btn('full', esc(t('btn.fullscreen')), '', t('btn.fullscreen') + ' [F]');
      h += btn('mode', is3d ? '2D' : '3D', '', is3d ? t('btn.to2d') : t('btn.to3d'));
      h += btn('help', '?', '', t('btn.help'));
      el.toolbar.innerHTML = h;
    }
    function renderLegend() {
      var hidden = engine.hiddenTypes();
      el.legend.innerHTML = engine.legend().map(function (e) {
        return '<button class="lg' + (hidden.has(e.label) ? ' off' : '') + '" data-label="' + esc(e.label) + '" title="' + esc(t('legend.tip')) + '"><i style="background:' + e.color + '"></i>' + esc(t('label.' + e.label)) + ' <em>' + e.count + '</em></button>';
      }).join('');
    }

    /* ----- pano de fundo ----- */
    function renderOverlay() {
      var b = ds.background;
      var blocks = [['scenario', '①'], ['problem', '②'], ['reveal', '③'], ['result', '④']].map(function (k) {
        return '<div class="bgb ' + k[0] + '"><span class="bgn">' + k[1] + '</span><div><h5>' + esc(t('bg.' + k[0])) + '</h5><p>' + esc(L(b[k[0]])) + '</p></div></div>';
      }).join('');
      el.bg.innerHTML = '<div class="bg-card"><h2>' + esc(L(ds.title)) + '</h2>' + blocks +
        '<div class="bg-actions"><button class="btn primary big" data-bg="go"><span class="auto"></span>' + esc(t('bg.go')) + '</button>' +
        '<button class="btn" data-bg="close">' + esc(t('bg.explore')) + '</button></div></div>';
    }
    function openOverlay() {
      ovOpen = true; renderOverlay(); el.bg.hidden = false;
      engine.setOrbit(true, 0.7); renderToolbar();
      if (!store('gu3d.seen')) { // primeira visita: o tour começa sozinho
        el.bg.classList.add('autostart');
        autoTimer = setTimeout(function () { store('gu3d.seen', '1'); closeOverlay(); story.startTour(); }, 18000);
      }
    }
    function cancelAuto() {
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; store('gu3d.seen', '1'); }
      el.bg.classList.remove('autostart');
    }
    function closeOverlay() {
      cancelAuto();
      if (!ovOpen) return;
      ovOpen = false; el.bg.hidden = true; engine.setOrbit(false); renderToolbar();
    }
    el.bg.addEventListener('pointerdown', cancelAuto);
    el.bg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bg]'); if (!b) return;
      cancelAuto();
      if (b.getAttribute('data-bg') === 'go') { closeOverlay(); story.startTour(); } else closeOverlay();
    });

    /* ----- comparação sem grafo / com grafo ----- */
    function openCompare() {
      var c = ds.compare;
      var ids = new Set(c.focus || ds.steps[ds.steps.length - 1].highlight || []);
      var m = document.createElement('div');
      m.className = 'modal';
      var tbl = '<table><thead><tr>' + c.table.cols.map(function (x) { return '<th>' + esc(L(x)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        c.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + esc(L(x)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      m.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true"><button class="x" data-close aria-label="' + esc(t('btn.close')) + '">✕</button>' +
        '<h3>' + esc(t('cmp.title')) + '</h3><div class="cmp">' +
        '<div class="cmp-col"><h4>' + esc(t('cmp.without')) + '<small>' + esc(t('cmp.table')) + '</small></h4><div class="cmp-table">' + tbl + '</div><p class="verdict bad">' + esc(L(c.without)) + '</p></div>' +
        '<div class="cmp-col"><h4>' + esc(t('cmp.with')) + '<small>' + esc(t('cmp.graph')) + '</small></h4><div class="cmp-graph" id="cmpg"></div><p class="verdict good">' + esc(L(c.with)) + '</p></div>' +
        '</div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) closeCompare(); });
      var colors = engine.colors();
      var nodes = ds.nodes.filter(function (n) { return ids.has(n.id); }).map(function (n) { return Object.assign({}, n); });
      var links = ds.links.filter(function (l) { return ids.has(l.source) && ids.has(l.target); }).map(function (l) { return Object.assign({}, l); });
      var box = m.querySelector('#cmpg');
      var g = ForceGraph()(box).width(box.clientWidth).height(box.clientHeight).backgroundColor(GraphEngine.BG)
        .graphData({ nodes: nodes, links: links }).nodeRelSize(6)
        .nodeCanvasObject(function (n, ctx, k) {
          ctx.beginPath(); ctx.arc(n.x, n.y, 6, 0, 6.283); ctx.fillStyle = colors[n.label] || '#888'; ctx.fill();
          var tx = L(n.name); ctx.font = '600 ' + (11 / k) + 'px system-ui,sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineWidth = 3 / k; ctx.strokeStyle = GraphEngine.BG;
          ctx.strokeText(tx, n.x, n.y + 8); ctx.fillStyle = '#fff'; ctx.fillText(tx, n.x, n.y + 8);
        })
        .linkColor(function () { return 'rgba(255,176,32,.85)'; }).linkWidth(1.6)
        .linkDirectionalArrowLength(4).linkDirectionalArrowRelPos(1)
        .linkLabel(function (l) { return t('rel.' + l.type); })
        .cooldownTicks(90).onEngineStop(function () { g.zoomToFit(400, 40); });
      g.d3Force('charge').strength(-90); g.d3Force('link').distance(48);
      cmp = { el: m, g: g };
    }
    function closeCompare() {
      if (!cmp) return;
      if (cmp.g._destructor) cmp.g._destructor();
      cmp.el.remove(); cmp = null;
    }

    /* ----- eventos ----- */
    el.toolbar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      var a = b.getAttribute('data-act');
      if (a === 'tour') { closeOverlay(); story.startTour(); }
      else if (a === 'resume') story.resumeTour();
      else if (a === 'pause') story.pauseTour();
      else if (a === 'exit') story.exitTour();
      else if (a === 'xray') { engine.toggleXray(); renderToolbar(); }
      else if (a === 'orbit') { engine.toggleOrbit(); renderToolbar(); }
      else if (a === 'reset') engine.reset();
      else if (a === 'full') engine.fullscreen(el.uc);
      else if (a === 'mode') {
        engine.setMode(engine.getMode() === '3d' ? '2d' : '3d');
        if (engine.getMode() === '2d') engine.setOrbit(false);
        var i = story.index(); if (i >= 0) story.go(i);
        renderToolbar();
      } else if (a === 'help') { story.pauseTour(); openOverlay(); }
    });
    el.legend.addEventListener('click', function (e) {
      var b = e.target.closest('[data-label]'); if (!b) return;
      engine.toggleType(b.getAttribute('data-label')); renderLegend();
    });
    el.search.addEventListener('input', function () {
      var n = engine.search(el.search.value);
      el.scount.textContent = el.search.value.trim() ? n + ' ' + t('search.found') : '';
    });
    document.getElementById('practice').addEventListener('click', function () { story.pauseTour(); if (!cmp) openCompare(); });

    function onKey(e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var k = e.key;
      if (k === 'Escape') { if (cmp) closeCompare(); else if (ovOpen) closeOverlay(); return; }
      if (cmp) return;
      if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); closeOverlay(); story.next(); }
      else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); closeOverlay(); story.prev(); }
      else if (k === 'f' || k === 'F') engine.fullscreen(el.uc);
      else if (k === 't' || k === 'T') {
        closeOverlay();
        var ts = story.tourState();
        if (!ts.on) story.startTour(); else if (ts.paused) story.resumeTour(); else story.pauseTour();
      }
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', engine.resize);

    renderTexts();
    openOverlay();

    Cur.refresh = function () { engine.setLang(); renderTexts(); };
    Cur.cleanup = function () {
      cancelAuto(); closeCompare();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', engine.resize);
      window.removeEventListener('resize', engine.resize);
      story.destroy(); engine.destroy();
    };
  }

  /* ---------------- idioma ---------------- */
  function setLang(l) {
    if (!window.I18N[l]) return;
    App.lang = l;
    store('gu3d.lang', l);
    document.documentElement.lang = l;
    document.title = t('app.title');
    renderNav(Cur.r);
    applyI18n(document);
    if (Cur.refresh) Cur.refresh();
    applyI18n(document);
    setChrome();
  }
  document.querySelector('.lang').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]'); if (b) setLang(b.getAttribute('data-lang'));
  });

  App.lang = detectLang();
  document.documentElement.lang = App.lang;
  document.title = t('app.title');
  window.addEventListener('hashchange', route);
  route();
  window.App = App;
})();
