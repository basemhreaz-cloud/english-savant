/* ENGLISH SAVANT · KG2 Unit 1 inside the shell route #/kg/2/u/:unit
   Real data: sage/kg2-u1.json (8 activities + story), audio map inside it,
   assets under assets/kg2/u1/. Rendered with the same k2u tile and row system
   as u2, u3, u4 and the review, so u1 has no separate look.
   Exposes window.K2U1.mount(root, id) for kg.js to call when a unit is not in
   kg/engines/kg2-units.json. Nothing here runs on its own. */
(function () {
  'use strict';
  var EN = {
    'k2u1-a1': 'Listen and copy the action',
    'k2u1-a2': 'I can say a sentence',
    'k2u1-a3': 'Trace J, j, K and k',
    'k2u1-a4': 'Count and trace 1 and 2',
    'k2u1-a5': 'Listen and copy the song',
    'k2u1-a6': 'Talk about playing nicely',
    'k2u1-a7': 'Find the K and k kites',
    'k2u1-story': 'The movements story with Karma and Jad'
  };
  var DATA = null, PENDING = null, AUDIO = {}, player = null, SEL = null;
  var A = '../assets/kg2/u1/';

  function esc(s) {
    s = String(s == null ? '' : s);
    if (window.DS && DS.esc) return DS.esc(s);
    return s.replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] });
  }
  function isAr() { return !(window.DS && DS.lang && DS.lang() === 'en'); }
  function t(ar, en) { return isAr() || !en ? ar : en; }
  function build() { return (window.DS && DS.BUILD) || 'v'; }

  function pic(n) {
    if (!n) return '';
    var m = /^k2u1-act(\d+)\.png$/.exec(n);
    if (m) return A + 'act' + m[1] + '.webp';
    return A + n;
  }
  function clip(id) {
    if (!id || !AUDIO[id]) return null;
    return '../' + AUDIO[id];
  }
  function play(id, btn) {
    var src = clip(id);
    if (!src) return;
    if (!player) player = new Audio();
    player.pause();
    player.src = src;
    if (btn) {
      btn.setAttribute('aria-busy', 'true');
      var done = function () { btn.removeAttribute('aria-busy') };
      player.onended = done;
      player.onerror = done;
    }
    player.play().catch(function () { if (btn) btn.removeAttribute('aria-busy') });
  }
  function playSeq(btn, ids) {
    if (!ids || !ids.length) return;
    if (!player) player = new Audio();
    player.pause();
    btn.setAttribute('aria-busy', 'true');
    var i = 0, done = false;
    var advance = function () {
      if (done) return;
      done = true;
      clearTimeout(timer);
      player.onended = null; player.onerror = null; player.onloadedmetadata = null;
      step();
    };
    var timer = null;
    var step = function () {
      if (i >= ids.length) { btn.removeAttribute('aria-busy'); return; }
      var src = clip(ids[i++]);
      if (!src) { step(); return; }
      done = false;
      player.src = src;
      player.onended = advance;
      player.onerror = advance;
      player.onloadedmetadata = function () {
        var d = (isFinite(player.duration) && player.duration > 0) ? player.duration * 1000 : 1800;
        clearTimeout(timer);
        timer = setTimeout(advance, d + 400);
      };
      player.play().catch(function () { advance() });
    };
    step();
  }

  function playBtn(id, label) {
    if (!id || !AUDIO[id]) return '';
    return '<button type="button" class="k2u-play" data-audio="' + esc(id) + '" aria-label="' + esc(label || t('اسمع', 'Listen')) + '">▶</button>';
  }

  var EXTRA = '<style>' +
    '.k2u1-pics{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}' +
    '.k2u1-pic{border:1px solid var(--ds-edge,#1A124526);border-radius:14px;background:var(--ds-glass,#fff);padding:8px;font:inherit;color:inherit;display:flex;flex-direction:column;align-items:center;gap:6px}' +
    '.k2u1-pic img{width:100%;height:auto;border-radius:10px}' +
    '.k2u1-pic[aria-busy=true]{opacity:.6}' +
    '.k2u1-word{font-weight:700;font-size:15px}' +
    '.k2u1-line{display:flex;align-items:center;gap:10px;margin:0 0 10px}' +
    '.k2u1-line img{width:56px;height:56px;object-fit:cover;border-radius:10px}' +
    '.k2u1-line .txt{flex:1 1 auto;line-height:1.5}' +
    '.k2u1-trace{display:flex;flex-direction:column;gap:10px;margin:0 0 14px}' +
    '.k2u1-trace img,.k2u1-trace video{width:100%;max-width:220px;border-radius:12px;background:#fff}' +
    '.k2u1-glyph{font-weight:800;font-size:22px}' +
    '.k2u1-meaning{color:var(--ds-ink2,#5b5568);font-size:13px;line-height:1.6}' +
    '.k2u1-kites{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}' +
    '.k2u1-kites button{padding:0;border:0;background:none}' +
    '.k2u1-kites img{width:100%;height:auto;border-radius:10px}' +
    '.k2u1-kites button[aria-pressed=true] img{outline:3px solid var(--ds-accent,#6C4BD8);outline-offset:2px}' +
    '.k2u1-panel{margin:0 0 16px}' +
    '.k2u1-h2{font-size:17px;margin:0 0 8px}' +
    '</style>';

  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (PENDING) return PENDING;
    PENDING = fetch('kg2-u1.json?v=' + build(), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('u1 data ' + r.status);
      return r.json();
    }).then(function (d) {
      DATA = d;
      AUDIO = d.audio || {};
      return d;
    });
    return PENDING;
  }

  /* ---------- per-kind content ---------- */
  function wordsGrid(a) {
    var words = a.words || [];
    return '<div class="k2u1-pics">' + words.map(function (w) {
      var ar = 'ar-m-' + String(w.word || '').toLowerCase();
      return '<button type="button" class="k2u1-pic" data-pair="' + esc((AUDIO[ar] ? ar : '') + '|' + (w.audio || '')) + '">' +
        (w.image ? '<img loading="lazy" src="' + esc(pic(w.image)) + '" alt="' + esc(w.word) + '">' : '') +
        '<span class="k2u1-word" lang="en" dir="ltr">' + esc(w.word) + '</span></button>';
    }).join('') + '</div>';
  }
  function linesList(lines, withPic) {
    return (lines || []).map(function (l) {
      if (typeof l === 'string') return '<div class="k2u1-line"><span class="txt">' + esc(l) + '</span>' + playBtn(l) + '</div>';
      return '<div class="k2u1-line">' +
        (withPic && l.image ? '<img loading="lazy" src="' + esc(pic(l.image)) + '" alt="">' : '') +
        '<span class="txt" lang="en" dir="ltr">' + esc(l.text || '') + '</span>' + playBtn(l.audio) + '</div>';
    }).join('');
  }
  function traceList(items, withAudio) {
    return '<div class="k2u1-trace">' + (items || []).map(function (it) {
      var poster = it.poster || it.animation ? (it.poster || '') : '';
      return '<div>' +
        '<div class="k2u1-glyph">' + esc(it.glyph || '') + '</div>' +
        (it.animation ? '<video controls playsinline preload="none" poster="' + esc(pic(poster)) + '" src="' + esc(A + it.animation) + '"></video>' : (poster ? '<img loading="lazy" src="' + esc(pic(poster)) + '" alt="' + esc(it.glyph || '') + '">' : '')) +
        (it.strokes ? '<p class="k2u1-meaning">' + esc(it.strokes) + '</p>' : '') +
        (withAudio ? playBtn(it.audio) : '') +
        '</div>';
    }).join('') + '</div>';
  }
  function storyPanels(panels) {
    return (panels || []).map(function (p, i) {
      return '<div class="k2u1-panel"><h3 class="k2u1-h2">' + esc(t('مشهد', 'Scene') + ' ' + (i + 1)) + '</h3>' +
        (p.image ? '<img loading="lazy" src="' + esc(pic(p.image)) + '" alt="' + esc(p.alt || '') + '" style="width:100%;max-width:260px;border-radius:12px">' : '') +
        (p.lines || []).map(function (l) {
          return '<div class="k2u1-line"><span class="txt"><b>' + esc(isAr() ? (l.speaker_ar || l.speaker || '') : (l.speaker || '')) + '</b> ' +
            '<span lang="en" dir="ltr">' + esc(l.text || '') + '</span>' +
            (l.meaning_ar ? '<br><span class="k2u1-meaning">' + esc(l.meaning_ar) + '</span>' : '') + '</span>' + playBtn(l.audio) + '</div>';
        }).join('') + '</div>';
    }).join('');
  }
  function kiteHunt(d) {
    var hunt = d.hunt || [];
    if (!hunt.length) return '';
    return '<div class="k2u1-kites">' + hunt.map(function (k) {
      return '<button type="button" aria-pressed="false" data-kite="' + esc(k.id) + '">' +
        '<img loading="lazy" src="' + esc(A + k.id + '.webp') + '" alt="' + esc(k.letter || '') + '"></button>';
    }).join('') + '</div>' +
      '<p class="k2u1-meaning">' + esc(t('اضغط على الطايرة اللي عليها K أو k.', 'Tap the kite with K or k.')) + '</p>';
  }

  function content(a, d) {
    switch (a.kind) {
      case 'tap-to-hear': return wordsGrid(a);
      case 'say-it': return linesList(a.lines, true);
      case 'trace-letters': return traceList(a.items, false);
      case 'trace-numbers': return traceList(a.items, true);
      case 'song': return '<div class="k2u1-line">' + playBtn(a.audio) + '<span class="txt">' + (a.text || []).map(function (l) { return '<span lang="en" dir="ltr">' + esc(l) + '</span>' }).join('<br>') + '</span></div>';
      case 'manners-talk': return linesList((d.values || []).map(function (v) { return v; }), false);
      case 'kite-hunt': return kiteHunt(d);
      case 'story': return storyPanels(a.panels);
      default: return '';
    }
  }

  /* ---------- page ---------- */
  function render(root, id, d) {
    var unit = d.unit || {}, acts = d.activities || [];
    var ar = isAr();
    var title = ar ? (unit.title_ar || unit.title_en) : (unit.title_en || unit.title_ar);
    var practice = { 'kg2-t1-u1': 1 }[id] || 1;
    var tiles = acts.map(function (a, i) {
      var label = t(a.title_ar || a.id, EN[a.id] || a.title_ar || a.id);
      var audio = Array.isArray(a.instruction_audio_ar) ? a.instruction_audio_ar[0] : (a.instruction_audio_ar || a.instr || '');
      return '<button type="button" class="k2u-tile" data-act="' + esc(a.id) + '" data-i="' + i + '" aria-pressed="false">' +
        '<span class="k2u-tile-t">' + esc(label) + '</span>' +
        (audio ? '<span class="k2u-play" role="button" tabindex="0" data-audio="' + esc(audio) + '" aria-label="' + esc(t('اسمع المطلوب', 'Listen to the instruction')) + '">▶</span>' : '') +
        '</button>';
    }).join('');

    root.innerHTML = EXTRA +
      '<p class="k2u-eyebrow">' + esc(unit.eyebrow || 'KG2') + '</p>' +
      '<h1>' + esc(title) + '</h1>' +
      '<div class="k2u-row"><a class="ds-btn ds-btn--soft" href="#/kg/2/practice/' + practice + '">' + esc(t('ألعاب وتدريبات الوحدة', 'Unit games and practice')) + '</a></div>' +
      '<div class="k2u-tiles">' + tiles + '</div>' +
      '<div id="k2u1-panel" class="k2u1-panel"></div>' +
      '<p class="k2u-note">' + esc(t('اضغط على النشاط تفتحه تحت. ▶ تسمع المطلوب.', 'Tap an activity to open it below. ▶ plays the instruction.')) + '</p>';

    var panel = root.querySelector('#k2u1-panel');
    var selected = null;

    function openTile(btn, i) {
      var a = acts[i];
      var was = btn.getAttribute('aria-pressed') === 'true';
      Array.prototype.forEach.call(root.querySelectorAll('.k2u-tile'), function (b) { b.setAttribute('aria-pressed', 'false') });
      if (was) { panel.innerHTML = ''; selected = null; return; }
      btn.setAttribute('aria-pressed', 'true');
      selected = a.id;
      panel.innerHTML = '<h2 class="k2u1-h2">' + esc(t(a.title_ar || a.id, EN[a.id] || a.title_ar || a.id)) + '</h2>' +
        (a.help ? '<p class="k2u1-meaning">' + esc(a.help) + '</p>' : '') +
        (a.parent_text_ar ? '<p class="k2u1-meaning">' + esc(a.parent_text_ar) + '</p>' : '') +
        content(a, d);
      panel.scrollIntoView({ block: 'nearest' });
    }

    if (!window.__k2u1Bound) {
      window.__k2u1Bound = 1;
      document.addEventListener('click', function (e) { if (window.__k2u1Handler) window.__k2u1Handler(e) });
    }
    window.__k2u1Handler = function (e) {
      var r = document.getElementById('k2u-root');
      if (!r || !r.contains(e.target)) return;
      var play2 = e.target.closest ? e.target.closest('.k2u-play[data-audio]') : null;
      if (play2) {
        e.preventDefault(); e.stopPropagation();
        play(play2.getAttribute('data-audio'), play2);
        return;
      }
      var tile = e.target.closest ? e.target.closest('.k2u-tile') : null;
      if (tile) { openTile(tile, +tile.getAttribute('data-i')); return; }

      panel = document.getElementById('k2u1-panel') || panel;
      var picBtn = e.target.closest ? e.target.closest('.k2u1-pic[data-pair]') : null;
      if (picBtn) {
        var pair = (picBtn.getAttribute('data-pair') || '').split('|');
        playSeq(picBtn, [pair[0], pair[1]].filter(function (x) { return x && AUDIO[x] }));
        return;
      }
      var kite = e.target.closest ? e.target.closest('[data-kite]') : null;
      if (kite) {
        var on = kite.getAttribute('aria-pressed') === 'true';
        kite.setAttribute('aria-pressed', on ? 'false' : 'true');
        return;
      }
    };
  }

  var ID = null, OBS = null;
  function ensure() {
    var r = document.getElementById('k2u-root');
    if (!r || !DATA || !ID) return;
    if (r.dataset.k2u1 === ID && r.querySelector('.k2u-tile')) return;
    render(r, ID, DATA);
    r.dataset.k2u1 = ID;
  }
  function mount(root, id) {
    ID = String(id || '').toLowerCase();
    load().then(function (d) {
      DATA = d;
      ensure();
      setTimeout(ensure, 400);
      setTimeout(ensure, 1200);
      if (!OBS && window.MutationObserver) {
        OBS = new MutationObserver(function () { ensure() });
        OBS.observe(document.body, { childList: true, subtree: true });
      }
    }).catch(function () {
      var r = document.getElementById('k2u-root');
      if (!r) return;
      r.innerHTML = '<h1>' + esc(t('الوحدة غير متاحة', 'Unit not available')) + '</h1><p class="k2u-note">' +
        esc(t('ارجع لصفحة KG2 واختار وحدة متاحة.', 'Go back to KG2 and pick an available unit.')) + '</p>';
    });
  }

  window.K2U1 = { mount: mount };
})();
