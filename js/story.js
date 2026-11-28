/* Painel de passos (scrollytelling simplificado) + tour guiado + destaque de Cypher. */
(function () {
  'use strict';
  var TOUR_MS = 7500;

  function esc(s) {
    return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
  }

  /** Destaque de sintaxe Cypher mínimo (sem libs) */
  function cypherHtml(code) {
    var html = esc(code);
    html = html.replace(/(\/\/.*$)/gm, '<span class="c-com">$1</span>');
    html = html.replace(/('[^']*')/g, '<span class="c-str">$1</span>');
    html = html.replace(/\b(MATCH|OPTIONAL|WHERE|RETURN|WITH|ORDER BY|LIMIT|COUNT|DISTINCT|AS|AND|OR|NOT|IN|CALL|YIELD|UNWIND|MERGE|CREATE|SET|COLLECT|SIZE|DESC|ASC|CASE|WHEN|THEN|ELSE|END|EXISTS|SUM|AVG|MIN|MAX)\b/g, '<span class="c-kw">$1</span>');
    html = html.replace(/(:)([A-Z][A-Za-z_]*)/g, '$1<span class="c-lab">$2</span>');
    html = html.replace(/(\[:?)([A-Z_]{3,})/g, '$1<span class="c-rel">$2</span>');
    return html;
  }

  /**
   * ctx = { engine, ds, t(key), L(obj), els: { steps, caption }, onChange() }
   */
  function Story(ctx) {
    var ds = ctx.ds, eng = ctx.engine, t = ctx.t, L = ctx.L;
    var idx = -1;
    var tour = { on: false, paused: false, timer: null };
    var techOpen = false;

    function clamp(i) { return Math.max(0, Math.min(ds.steps.length - 1, i)); }

    function go(i, fly) {
      idx = clamp(i);
      var st = ds.steps[idx];
      eng.setHighlight(st.highlight);
      if (fly !== false) eng.focus(st.focus || st.highlight, 1300);
      render();
      if (ctx.onChange) ctx.onChange();
    }

    function clearTimer() { if (tour.timer) { clearTimeout(tour.timer); tour.timer = null; } }
    function schedule() {
      clearTimer();
      if (!tour.on || tour.paused) return;
      tour.timer = setTimeout(function () {
        if (idx >= ds.steps.length - 1) { api.stopTour(true); return; }
        go(idx + 1); schedule();
      }, TOUR_MS);
    }

    function render() {
      var root = ctx.els.steps;
      if (!root) return;
      var chips = ds.steps.map(function (s, i) {
        return '<button class="chip-step' + (i === idx ? ' on' : '') + (i < idx ? ' done' : '') +
          '" data-step="' + i + '" title="' + esc(L(s.title)) + '">' + (i + 1) + '</button>';
      }).join('');
      var st = idx >= 0 ? ds.steps[idx] : null;
      var card;
      if (!st) {
        card = '<div class="step-card empty"><p>' + esc(t('story.intro')) + '</p></div>';
      } else {
        card = '<div class="step-card"><div class="step-count">' + esc(t('story.step')) + ' ' + (idx + 1) + ' / ' + ds.steps.length + '</div>' +
          '<h3>' + esc(L(st.title)) + '</h3><p>' + esc(L(st.text)) + '</p>' +
          (st.cypher ? '<details class="tech"' + (techOpen ? ' open' : '') + '><summary>' + esc(t('tech.title')) + ' · ' + esc(t('tech.show')) + '</summary>' +
            '<div class="tech-body"><button class="copy" data-copy>' + esc(t('tech.copy')) + '</button><pre>' + cypherHtml(st.cypher) + '</pre></div></details>' : '') +
          '</div>';
      }
      root.innerHTML = '<div class="chips">' + chips + '</div>' + card +
        '<div class="step-nav"><button class="btn" data-prev ' + (idx <= 0 ? 'disabled' : '') + '>← ' + esc(t('btn.prev')) + '</button>' +
        '<button class="btn primary" data-next ' + (idx >= ds.steps.length - 1 ? 'disabled' : '') + '>' + esc(t('btn.next')) + ' →</button></div>';

      var cap = ctx.els.caption;
      if (cap) {
        if (tour.on && st) {
          cap.hidden = false;
          cap.innerHTML = '<div class="cap-bar' + (tour.paused ? ' paused' : '') + '" style="animation-duration:' + TOUR_MS + 'ms" data-k="' + idx + '"></div>' +
            '<div class="cap-step">' + esc(t('story.step')) + ' ' + (idx + 1) + ' / ' + ds.steps.length + '</div><b>' + esc(L(st.title)) + '</b><span>' + esc(L(st.text)) + '</span>';
        } else { cap.hidden = true; cap.innerHTML = ''; }
      }
    }

    function onClick(e) {
      var b = e.target.closest('[data-step],[data-prev],[data-next],[data-copy]');
      if (!b) return;
      if (b.hasAttribute('data-step')) { api.stopTour(false); go(+b.getAttribute('data-step')); }
      else if (b.hasAttribute('data-prev')) api.prev();
      else if (b.hasAttribute('data-next')) api.next();
      else if (b.hasAttribute('data-copy')) {
        var code = ds.steps[idx].cypher;
        try { navigator.clipboard.writeText(code); b.textContent = t('tech.copied'); } catch (err) { /* offline/file:// pode bloquear */ }
      }
    }
    function onToggle(e) { if (e.target.matches && e.target.matches('details.tech')) techOpen = e.target.open; }
    if (ctx.els.steps) {
      ctx.els.steps.addEventListener('click', onClick);
      ctx.els.steps.addEventListener('toggle', onToggle, true);
    }

    var api = {
      go: go,
      render: render,
      index: function () { return idx; },
      count: function () { return ds.steps.length; },
      next: function () { api.stopTour(false); go(idx < 0 ? 0 : idx + 1); },
      prev: function () { api.stopTour(false); go(idx <= 0 ? 0 : idx - 1); },
      startTour: function () {
        tour.on = true; tour.paused = false;
        eng.setOrbit(false);
        go(0); schedule();
      },
      resumeTour: function () { if (!tour.on) return api.startTour(); tour.paused = false; render(); schedule(); if (ctx.onChange) ctx.onChange(); },
      pauseTour: function () { if (!tour.on) return; tour.paused = true; clearTimer(); render(); if (ctx.onChange) ctx.onChange(); },
      /** keep=true mantém o último passo aceso (fim natural do tour) */
      stopTour: function (keep) {
        var was = tour.on;
        tour.on = false; tour.paused = false; clearTimer();
        if (was && keep !== true && keep !== false) keep = false;
        if (was && keep === false) { /* o usuário assumiu o controle: mantém o passo atual */ }
        render(); if (ctx.onChange) ctx.onChange();
      },
      exitTour: function () {
        tour.on = false; tour.paused = false; clearTimer();
        idx = -1; eng.setHighlight(null); eng.reset(900);
        render(); if (ctx.onChange) ctx.onChange();
      },
      tourState: function () { return { on: tour.on, paused: tour.paused }; },
      destroy: function () {
        clearTimer(); tour.on = false;
        if (ctx.els.steps) { ctx.els.steps.removeEventListener('click', onClick); ctx.els.steps.removeEventListener('toggle', onToggle, true); }
      }
    };
    return api;
  }

  window.Story = Story;
  window.Story.cypherHtml = cypherHtml;
})();
