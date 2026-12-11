/* Wrapper do 3d-force-graph / force-graph: cores, destaque, x-ray, orbit, filtro, busca, 2D/3D.
   Nada de ES modules nem fetch: funciona direto em file://. */
(function () {
  'use strict';

  var PALETTE = ['#FFDF81', '#C990C0', '#F79767', '#56C7E4', '#F16767', '#D8C7AE', '#8DCC93',
    '#ECB4C9', '#4D8DDA', '#FFC354', '#DA7294', '#579380'];
  var ACCENT = '#5CC3C9';
  var BG = '#09090a';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /**
   * hooks: { text(x), label(l), rel(r), prop(k), ui(key) }  (tudo já traduzido pelo app)
   */
  /** Força de gravidade: evita que componentes soltos fujam para longe e encolham o grafo */
  function gravity(k) {
    var nodes;
    function f(alpha) {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.vx -= n.x * k * alpha; n.vy -= n.y * k * alpha;
        if (n.vz != null && n.z != null) n.vz -= n.z * k * alpha;
      }
    }
    f.initialize = function (_) { nodes = _; };
    return f;
  }

  function GraphEngine(container, hooks) {
    var S = {
      ds: null, nodes: [], links: [], colors: {}, hl: null, xray: false, orbit: false,
      orbitSpeed: 1.2, hidden: new Set(), query: '', matches: new Set(), mode: '3d',
      graph: null, hover: null, fitted: false, ro: null, dead: false
    };
    var SPHERES = {};

    function nodeText(n) { return hooks.text(n.name); }
    function isLit(n) {
      if (S.query) return S.matches.has(n.id);
      if (S.hl) return S.hl.has(n.id);
      return true;
    }
    function isHlLink(l) {
      if (!S.hl) return false;
      var a = l.source.id || l.source, b = l.target.id || l.target;
      return S.hl.has(a) && S.hl.has(b);
    }
    function linkDim(l) { return (S.hl || S.query) && !isHlLink(l); }
    function showLabel(n) {
      if (S.hidden.has(n.label)) return false;
      if (S.hover === n || S.matches.has(n.id)) return true;
      if (S.hl) return S.hl.has(n.id);
      return !n.noise && !S.query && S.nodes.length <= 60;
    }
    function radius(n) { return Math.cbrt(n.__val) * 4; }

    function tip(n) {
      var rows = Object.keys(n.props || {}).map(function (k) {
        return '<li><span>' + esc(hooks.prop(k)) + '</span> ' + esc(hooks.text(n.props[k])) + '</li>';
      });
      if (n.risk) rows.push('<li><span>' + esc(hooks.ui('tip.risk')) + '</span> ' + Math.round(n.risk * 100) + '%</li>');
      rows.push('<li><span>' + esc(hooks.ui('tip.links')) + '</span> ' + n.__deg + '</li>');
      return '<div class="tip"><b>' + esc(nodeText(n)) + '</b><i style="color:' + S.colors[n.label] + '">' +
        esc(hooks.label(n.label)) + '</i><ul>' + rows.join('') + '</ul></div>';
    }
    function linkTip(l) {
      var a = l.source.name ? hooks.text(l.source.name) : l.source;
      var b = l.target.name ? hooks.text(l.target.name) : l.target;
      return '<div class="tip"><b style="color:' + relColor(l) + '">' + esc(hooks.rel(l.type)) + '</b><ul><li>' + esc(a) + ' → ' + esc(b) + '</li></ul></div>';
    }

    /* ---------- estilo reativo (aplicado in-place para o layout não "pular") ---------- */
    function rgba(hex, a) {
      var v = parseInt(hex.slice(1, 7), 16);
      return 'rgba(' + (v >> 16) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',' + a + ')';
    }
    function relColor(l) { /* a aresta toma a cor do nó que a recebe (ou l.color, se definida) */
      if (l.color) return l.color;
      var t = typeof l.target === 'object' ? l.target : S.byId[l.target];
      return (t && S.colors[t.label]) || '#cfd1d4';
    }
    function linkColor(l) {
      var c = relColor(l);
      if (isHlLink(l)) return c;
      if (l.color) return rgba(c, linkDim(l) ? 0.12 : 0.95);
      if (S.xray) return rgba(c, linkDim(l) ? 0.1 : 0.8);
      return rgba(c, linkDim(l) ? 0.06 : 0.42);
    }
    function linkWidth(l) { return S.hoverLink === l ? Math.max(1.6, (l.w || 0) * 0.5 + 0.4) : l.w ? l.w * 0.5 : isHlLink(l) ? 1 : S.xray ? 0.55 : 0.35; }
    function particles(l) { return isHlLink(l) ? 2 : 0; }

    function applyState() {
      var g = S.graph;
      if (!g) return;
      if (S.mode === '3d') {
        S.nodes.forEach(function (n) {
          if (!n.__mesh) return;
          var lit = isLit(n);
          var m = n.__mesh.material;
          m.opacity = lit ? (S.xray ? 0.55 : 1) : 0.1;
          m.emissiveIntensity = (S.hl && lit) || S.matches.has(n.id) ? 0.45 : 0.22;
          n.__sprite.visible = showLabel(n);
          n.__sprite.material.opacity = lit ? 1 : 0.35;
          n.__glow.material.opacity = !lit ? 0.015 : (S.hl || S.matches.has(n.id)) ? 0.55 : (S.xray ? 0.12 : 0.22);
        });
        S.links.forEach(function (l) {
          if (l.__sprite) l.__sprite.visible = (isHlLink(l) || S.hoverLink === l) && !S.hidden.has(l.source.label) && !S.hidden.has(l.target.label);
        });
        g.linkColor(linkColor).linkWidth(linkWidth).linkDirectionalParticles(particles);
      }
      // 2D redesenha a cada frame; basta pedir um repaint se estiver parado
      if (S.mode === '2d' && g.resumeAnimation) g.resumeAnimation();
    }

    function visibility() {
      var g = S.graph;
      g.nodeVisibility(function (n) { return !S.hidden.has(n.label); });
      g.linkVisibility(function (l) { return !S.hidden.has(l.source.label) && !S.hidden.has(l.target.label); });
    }

    /* ---------- construção ---------- */
    function size() {
      return { w: Math.max(200, container.clientWidth), h: Math.max(200, container.clientHeight) };
    }

    var GLOW_TEX = null;
    function glowTex() { /* halo radial suave: opaco no centro, transparente na borda */
      if (GLOW_TEX) return GLOW_TEX;
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)');
      gr.addColorStop(0.7, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      GLOW_TEX = new THREE.CanvasTexture(c);
      return GLOW_TEX;
    }

    var DISC = {};
    function mix(hex, k) { /* clareia a cor em direção ao branco */
      var v = parseInt(hex.slice(1, 7), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
      return 'rgb(' + Math.round(r + (255 - r) * k) + ',' + Math.round(g + (255 - g) * k) + ',' + Math.round(b + (255 - b) * k) + ')';
    }
    function discTex(color) { /* disco com anel claro, estilo Neo4j */
      if (DISC[color]) return DISC[color];
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d');
      x.beginPath(); x.arc(64, 64, 38, 0, 6.2832);
      x.fillStyle = color; x.fill();
      x.lineWidth = 9; x.strokeStyle = mix(color, 0.6); x.stroke();
      DISC[color] = new THREE.CanvasTexture(c);
      return DISC[color];
    }

    function mk3DNode(n) {
      var color = S.colors[n.label];
      /* a esfera é o próprio objeto do nó (halo e rótulo são filhos sem raycast): assim o arrasto move o nó */
      var rk = Math.round(radius(n) * 4) / 4;
      var geo = SPHERES[rk] || (SPHERES[rk] = new THREE.SphereGeometry(rk, 28, 20));
      var mesh = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: color, emissive: color, emissiveIntensity: 0.22,
        specular: 0x777777, shininess: 45, transparent: true, opacity: 1 }));
      var sp = new SpriteText(nodeText(n), 3.4, '#ffffff');
      sp.fontFace = 'Public Sans, system-ui, sans-serif';
      sp.fontWeight = '500';
      sp.color = '#d9daddff';
      sp.strokeWidth = 0.8;
      sp.strokeColor = 'rgba(9,9,10,0.7)';
      sp.material.depthWrite = false;
      sp.raycast = function () {};
      sp.position.y = rk + 4.5;
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: color, transparent: true,
        opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.setScalar(rk * 4.6);
      glow.raycast = function () {}; /* o halo não deve capturar o mouse (atrapalhava o hover das arestas) */
      mesh.add(glow);
      mesh.add(sp);
      n.__glow = glow;
      n.__mesh = mesh;
      n.__sprite = sp;
      return mesh;
    }

    function build(mode, keepLayout) {
      if (S.graph && S.graph._destructor) S.graph._destructor();
      container.innerHTML = '';
      S.mode = mode;
      S.fitted = false;
      var sz = size();
      var data = { nodes: S.nodes, links: S.links };
      var g;

      if (mode === '3d') {
        g = ForceGraph3D({ controlType: 'orbit', rendererConfig: { alpha: true, antialias: true } })(container)
          .backgroundColor('rgba(0,0,0,0)').linkCurvature(0.16).showNavInfo(false).width(sz.w).height(sz.h)
          .nodeRelSize(4).nodeVal(function (n) { return n.__val; })
          .nodeLabel(tip).nodeThreeObject(mk3DNode)
          .linkLabel(linkTip).linkOpacity(0.9).linkResolution(5)
          .linkDirectionalArrowLength(3.2).linkDirectionalArrowRelPos(1)
          .linkDirectionalParticleSpeed(0.005).linkDirectionalParticleWidth(1.3).linkDirectionalParticleResolution(12)
          .linkDirectionalParticleColor(function () { return '#E7FAFB'; })
          .linkThreeObjectExtend(true)
          .linkThreeObject(function (l) {
            var sp = new SpriteText(hooks.rel(l.type), 2.8, relColor(l));
            sp.fontFace = 'system-ui, sans-serif';
            sp.fontWeight = '700';
            sp.strokeWidth = 1;
            sp.strokeColor = '#09090a';
            sp.material.depthWrite = false;
            sp.visible = false;
            l.__sprite = sp;
            return sp;
          })
          .linkPositionUpdate(function (sprite, ends) {
            sprite.position.set((ends.start.x + ends.end.x) / 2, (ends.start.y + ends.end.y) / 2, (ends.start.z + ends.end.z) / 2);
          })
          .linkHoverPrecision(8)
          .onLinkHover(function (l) { S.hoverLink = l; applyState(); container.style.cursor = l ? 'pointer' : ''; })
          .onNodeHover(function (n) { S.hover = n; applyState(); container.style.cursor = n ? 'pointer' : ''; })
          .onNodeClick(function (n) { flyTo(n); });
      } else {
        g = ForceGraph()(container)
          .backgroundColor('rgba(0,0,0,0)').linkCurvature(0.16).width(sz.w).height(sz.h)
          .nodeRelSize(4).nodeVal(function (n) { return n.__val; })
          .nodeLabel(tip).linkLabel(linkTip)
          .nodeCanvasObjectMode(function () { return 'replace'; })
          .nodeCanvasObject(function (n, ctx, k) {
            var r = Math.sqrt(n.__val) * 4, lit = isLit(n);
            ctx.globalAlpha = lit ? (S.xray ? 0.55 : 1) : 0.12;
            if (lit && isFinite(n.x) && isFinite(n.y)) {
              var gr = ctx.createRadialGradient(n.x, n.y, r * 0.6, n.x, n.y, r * 2.6);
              gr.addColorStop(0, S.colors[n.label] + '66'); gr.addColorStop(1, S.colors[n.label] + '00');
              ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(n.x, n.y, r * 2.6, 0, 2 * Math.PI); ctx.fill();
            }
            ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
            ctx.fillStyle = S.colors[n.label]; ctx.fill();
            ctx.lineWidth = 1.8 / k; ctx.strokeStyle = mix(S.colors[n.label], 0.6); ctx.stroke();
            if (S.hl && lit) { ctx.lineWidth = 1.6 / k; ctx.strokeStyle = ACCENT; ctx.stroke(); }
            if (showLabel(n) || (k > 3 && lit && !S.hidden.has(n.label))) {
              ctx.globalAlpha = lit ? 1 : 0.35;
              ctx.font = '500 ' + (11 / k) + 'px "Public Sans", system-ui, sans-serif';
              ctx.textAlign = 'center'; ctx.textBaseline = 'top';
              ctx.lineWidth = 3 / k; ctx.strokeStyle = 'rgba(9,9,10,0.7)'; ctx.strokeText(nodeText(n), n.x, n.y + r + 1.5);
              ctx.fillStyle = '#d9dadd'; ctx.fillText(nodeText(n), n.x, n.y + r + 1.5);
            }
            ctx.globalAlpha = 1;
          })
          .nodePointerAreaPaint(function (n, color, ctx) {
            ctx.fillStyle = color; ctx.beginPath(); ctx.arc(n.x, n.y, Math.sqrt(n.__val) * 4 + 2, 0, 2 * Math.PI); ctx.fill();
          })
          .linkColor(linkColor).linkWidth(linkWidth)
          .linkDirectionalArrowLength(4).linkDirectionalArrowRelPos(1)
          .linkDirectionalParticles(particles).linkDirectionalParticleSpeed(0.004).linkDirectionalParticleWidth(2.2)
          .linkDirectionalParticleColor(function () { return '#E7FAFB'; })
          .linkCanvasObjectMode(function (l) { return (isHlLink(l) || S.hoverLink === l) ? 'after' : undefined; })
          .linkCanvasObject(function (l, ctx, k) {
            var s = l.source, t = l.target;
            if (typeof s !== 'object' || typeof t !== 'object') return;
            var txt = hooks.rel(l.type);
            ctx.font = '700 ' + (9 / k) + 'px system-ui, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = 3 / k; ctx.strokeStyle = BG;
            var mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2;
            ctx.strokeText(txt, mx, my); ctx.fillStyle = relColor(l); ctx.fillText(txt, mx, my);
          })
          .linkHoverPrecision(6)
          .onLinkHover(function (l) { S.hoverLink = l; container.style.cursor = l ? 'pointer' : ''; })
          .onNodeHover(function (n) { S.hover = n; container.style.cursor = n ? 'pointer' : ''; })
          .onNodeClick(function (n) { flyTo(n); });
      }

      S.graph = g;
      if (mode === '3d') { /* luzes presas à câmera: o brilho acompanha a rotação e dá volume às esferas */
        var cam = g.camera(), key = new THREE.PointLight(0xffffff, 1.9, 0, 0), rim = new THREE.PointLight(0x8fe3e8, 0.7, 0, 0);
        key.position.set(-140, 180, 140); rim.position.set(160, -80, -100);
        cam.add(key); cam.add(rim); g.scene().add(cam);
      }
      g.d3Force('charge').strength(-45).distanceMax(140);
      g.d3Force('link').distance(30);
      g.d3Force('gravity', gravity(0.1));
      g.warmupTicks(keepLayout ? 0 : 160).cooldownTicks(keepLayout ? 0 : 100).cooldownTime(3000);
      g.onEngineStop(function () { if (!S.fitted && !S.hl) { S.fitted = true; g.zoomToFit(600, 50); } });
      visibility();
      g.graphData(data);
      applyState();
      if (mode === '3d') {
        var c = g.controls();
        c.autoRotate = S.orbit; c.autoRotateSpeed = S.orbitSpeed;
        c.enableDamping = true;
      }
      setTimeout(function () { if (!S.dead && S.graph === g && !S.hl) g.zoomToFit(0, 50); }, 80);
    }

    /** Enquadra um subconjunto de nós. (O filtro do zoomToFit 3D inclui as arestas no cálculo e
     *  quase não aproxima, então a câmera 3D é posicionada à mão: centro + raio do conjunto.) */
    function fitNodes(set, ms) {
      var g = S.graph;
      var pts = S.nodes.filter(function (n) { return set.has(n.id) && n.x != null; });
      if (!g || !pts.length) return;
      if (S.mode === '2d') {
        var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        pts.forEach(function (n) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); });
        var sz = size();
        var kz = Math.min((sz.w - 220) / Math.max(x1 - x0, 40), (sz.h - 220) / Math.max(y1 - y0, 40));
        g.centerAt((x0 + x1) / 2, (y0 + y1) / 2, ms);
        g.zoom(Math.max(0.4, Math.min(kz, 5)), ms);
        return;
      }
      var c = { x: 0, y: 0, z: 0 };
      pts.forEach(function (n) { c.x += n.x; c.y += n.y; c.z += n.z; });
      c.x /= pts.length; c.y /= pts.length; c.z /= pts.length;
      var r = 14;
      pts.forEach(function (n) {
        r = Math.max(r, Math.sqrt(Math.pow(n.x - c.x, 2) + Math.pow(n.y - c.y, 2) + Math.pow(n.z - c.z, 2)) + radius(n));
      });
      var cam = g.camera(), p = cam.position;
      var d = { x: p.x - c.x, y: p.y - c.y, z: p.z - c.z };
      var len = Math.sqrt(d.x * d.x + d.y * d.y + d.z * d.z) || 1;
      d.x /= len; d.y /= len; d.z /= len;
      var vf = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
      var half = Math.min(vf, hf) / 2;
      var dist = Math.max(70, (r * 1.35) / Math.sin(half));
      g.cameraPosition({ x: c.x + d.x * dist, y: c.y + d.y * dist, z: c.z + d.z * dist }, c, ms);
    }
    function flyTo(n) { fitNodes(new Set([n.id]), 900); }

    /* ---------- API ---------- */
    var api = {
      load: function (ds) {
        S.ds = ds;
        S.nodes = ds.nodes.map(function (n) { return Object.assign({}, n); });
        S.links = ds.links.map(function (l) { return Object.assign({}, l); });
        var deg = {};
        S.links.forEach(function (l) { deg[l.source] = (deg[l.source] || 0) + 1; deg[l.target] = (deg[l.target] || 0) + 1; });
        S.colors = {}; var ci = 0;
        S.byId = {}; S.nodes.forEach(function (n) { S.byId[n.id] = n; });
        S.nodes.forEach(function (n) {
          n.__deg = deg[n.id] || 0;
          n.__val = 1.1 + Math.min(n.__deg, 12) * 0.5 + (n.risk || 0) * 4;
          if (!S.colors[n.label]) S.colors[n.label] = PALETTE[ci++ % PALETTE.length];
        });
        if (ds.colors) Object.keys(ds.colors).forEach(function (k) { S.colors[k] = ds.colors[k]; });
        S.hl = null; S.hidden = new Set(); S.query = ''; S.matches = new Set();
        build(S.mode, false);
      },
      setLang: function () {
        if (S.mode === '3d') {
          S.nodes.forEach(function (n) { if (n.__sprite) n.__sprite.text = nodeText(n); });
          S.links.forEach(function (l) { if (l.__sprite) l.__sprite.text = hooks.rel(l.type); });
        }
        applyState();
      },
      setHighlight: function (ids) { S.hl = ids && ids.length ? new Set(ids) : null; applyState(); },
      focus: function (ids, ms) {
        if (!S.graph) return;
        var set = new Set(ids || []);
        S.fitted = true;
        if (!set.size) return api.reset(ms);
        fitNodes(set, ms == null ? 1200 : ms);
      },
      reset: function (ms) { if (S.graph) S.graph.zoomToFit(ms == null ? 900 : ms, 60); },
      setXray: function (on) { S.xray = !!on; applyState(); },
      toggleXray: function () { api.setXray(!S.xray); return S.xray; },
      setOrbit: function (on, speed) {
        S.orbit = !!on; if (speed) S.orbitSpeed = speed;
        if (S.mode === '3d' && S.graph) { var c = S.graph.controls(); c.autoRotate = S.orbit; c.autoRotateSpeed = S.orbitSpeed; }
        return S.orbit;
      },
      toggleOrbit: function () { return api.setOrbit(!S.orbit); },
      setMode: function (m) {
        if (m === S.mode) return;
        // layout novo por modo: projetar o 3D em 2D sobrepõe nós
        S.nodes.forEach(function (n) { delete n.x; delete n.y; delete n.z; delete n.vx; delete n.vy; delete n.vz; delete n.fx; delete n.fy; delete n.fz; });
        build(m, false);
      },
      getMode: function () { return S.mode; },
      isXray: function () { return S.xray; },
      isOrbit: function () { return S.orbit; },
      toggleType: function (label) {
        if (S.hidden.has(label)) S.hidden.delete(label); else S.hidden.add(label);
        visibility(); applyState();
      },
      hiddenTypes: function () { return S.hidden; },
      search: function (q) {
        S.query = (q || '').trim().toLowerCase();
        S.matches = new Set();
        if (S.query) {
          S.nodes.forEach(function (n) {
            if (hooks.text(n.name).toLowerCase().indexOf(S.query) > -1) S.matches.add(n.id);
          });
        }
        applyState();
        if (S.matches.size) api.focus(Array.from(S.matches).slice(0, 8), 900);
        return S.matches.size;
      },
      legend: function () {
        var c = {};
        S.nodes.forEach(function (n) { c[n.label] = (c[n.label] || 0) + 1; });
        return Object.keys(S.colors).map(function (l) { return { label: l, color: S.colors[l], count: c[l] }; });
      },
      colors: function () { return S.colors; },
      graph: function () { return S.graph; },
      stats: function () { return { nodes: S.nodes.length, links: S.links.length }; },
      resize: function () {
        if (!S.graph) return;
        var sz = size(); S.graph.width(sz.w).height(sz.h);
      },
      fullscreen: function (el) {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        var r = el.requestFullscreen || el.webkitRequestFullscreen;
        if (r) r.call(el);
      },
      destroy: function () {
        S.dead = true;
        if (S.ro) S.ro.disconnect();
        if (S.graph && S.graph._destructor) S.graph._destructor();
        container.innerHTML = '';
      }
    };

    if (window.ResizeObserver) {
      S.ro = new ResizeObserver(function () { api.resize(); });
      S.ro.observe(container);
    }
    window.addEventListener('resize', api.resize);
    return api;
  }

  window.GraphEngine = GraphEngine;
  window.GraphEngine.ACCENT = ACCENT;
  window.GraphEngine.BG = BG;
})();
