/* Twin Eggs (18th mode — AAA Pixar/Disney Remake):
   An ear-memory sanctuary of luminous Pixar 3D eggs in a full-bleed animated sunlit meadow.
   Every egg hides a fluffy Pixar 3D baby hatchling that sings one of jj's real C4..B4 recordings.
   Tap an egg and it hatches in a burst of golden stardust; tap a second egg and if it sings the
   SAME note, the two are twins — they dance together with a sparkling rainbow-gold arc and stay out!
   If different, they give a cute wiggle and tuck back in so Blue remembers by ear.
   When all twins are found, a full-bleed animated 7-chick celebration video plays while the twins
   sing up the scale lowest-to-highest with glowing note & scale-degree pills (1..7, C..B, never solfège). */
(function () {
  "use strict";

  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
  var COL = ["#ff5a4e", "#ff9429", "#ffd43b", "#4fd17b", "#3fa9ff", "#a77bff", "#ff68a8"];
  var GLOW = [
    "rgba(255, 98, 86, 0.72)",
    "rgba(255, 154, 48, 0.72)",
    "rgba(255, 218, 72, 0.78)",
    "rgba(88, 224, 132, 0.72)",
    "rgba(72, 178, 255, 0.75)",
    "rgba(176, 130, 255, 0.74)",
    "rgba(255, 114, 176, 0.75)"
  ];
  var STEP = 0.72;
  var LEVELS = [
    { pairs: 3, pool: [0, 2, 4, 6] },
    { pairs: 4, pool: [0, 1, 2, 4, 5, 6] },
    { pairs: 5, pool: [0, 1, 2, 3, 4, 5, 6] },
    { pairs: 6, pool: [0, 1, 2, 3, 4, 5, 6] },
    { pairs: 7, pool: [0, 1, 2, 3, 4, 5, 6] }
  ];
  var FONT = '"Fredoka","Nunito",system-ui,sans-serif';

  var SPRITE_BASE = "img/twins/";
  var VIDEO_BASE = "video/twins/";

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function now() { return performance.now() / 1000; }
  function rng(s) {
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, R) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(R() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function pickDegrees(lv, R) {
    var spec = LEVELS[Math.min(lv, LEVELS.length - 1)];
    if (lv === 0) return [0, 2, 4];
    var p = spec.pool.slice();
    shuffle(p, R);
    return p.slice(0, spec.pairs).sort(function (a, b) { return a - b; });
  }

  /* ---- Sprite Loader (WebP with PNG fallback, shared singleton cache) ---- */
  var spriteCache = { egg: null, chicks: [], card: null, started: false };
  function loadImgWithFallback(webpUrl, pngUrl) {
    var img = new Image();
    img.decoding = "async";
    img._ready = false;
    img.onload = function () { img._ready = true; };
    img.onerror = function () {
      if (pngUrl && img.src.indexOf(".webp") >= 0) {
        img.src = pngUrl;
      }
    };
    img.src = webpUrl;
    return img;
  }
  function ensureSprites() {
    if (spriteCache.started) return spriteCache;
    spriteCache.started = true;
    spriteCache.egg = loadImgWithFallback(SPRITE_BASE + "egg_closed.webp", SPRITE_BASE + "egg_closed.png");
    for (var i = 0; i < 7; i++) {
      spriteCache.chicks[i] = loadImgWithFallback(SPRITE_BASE + "chick_" + i + ".webp", SPRITE_BASE + "chick_" + i + ".png");
    }
    spriteCache.card = loadImgWithFallback(SPRITE_BASE + "card-preview.jpg", null);
    return spriteCache;
  }

  /* ---- Sparkle / Heart / Star Particle Primitives ---- */
  function drawStar4(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      var rad = i % 2 === 0 ? r : r * 0.34;
      if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
    c.fill();
    c.restore();
  }
  function drawHeart(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, s * 0.32);
    c.bezierCurveTo(-s * 1.15, -s * 0.42, -s * 0.55, -s * 1.32, 0, -s * 0.52);
    c.bezierCurveTo(s * 0.55, -s * 1.32, s * 1.15, -s * 0.42, 0, s * 0.32);
    c.closePath();
    c.fill();
    c.restore();
  }

  /* ---- Zero-Flash Video Stage Controller (Mode 47 v9c pattern) ---- */
  function createStage(stageEl) {
    var activeLayer = null;
    var activeKey = "";
    var swapId = 0;
    var preloaded = {};

    function mediaFor(key) {
      if (key === "victory") {
        return { mp4: VIDEO_BASE + "victory.mp4", jpg: VIDEO_BASE + "victory.jpg" };
      }
      var wide = (window.innerWidth || 390) > (window.innerHeight || 844) * 1.1;
      return wide
        ? { mp4: VIDEO_BASE + "meadow-bg-wide.mp4", jpg: VIDEO_BASE + "meadow-bg-wide.jpg" }
        : { mp4: VIDEO_BASE + "meadow-bg.mp4", jpg: VIDEO_BASE + "meadow-bg.jpg" };
    }

    function preload(key) {
      var m = mediaFor(key);
      if (preloaded[m.jpg]) return;
      preloaded[m.jpg] = true;
      var img = new Image();
      img.src = m.jpg;
    }

    function destroyLayer(layer) {
      if (!layer) return;
      var v = layer.querySelector("video");
      if (v) {
        try { v.pause(); } catch (e) {}
        try { v.removeAttribute("src"); v.load(); } catch (e) {}
      }
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }

    function show(key, immediate) {
      if (!stageEl) return;
      var m = mediaFor(key);
      var fullKey = key + "|" + m.mp4;
      if (activeKey === fullKey && activeLayer) return;
      activeKey = fullKey;
      var mySwap = ++swapId;

      var layer = document.createElement("div");
      layer.className = "te-layer";

      var poster = document.createElement("img");
      poster.alt = "";
      poster.decoding = "async";
      poster.src = m.jpg;
      layer.appendChild(poster);

      var vid = document.createElement("video");
      vid.muted = true;
      vid.defaultMuted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute("muted", "");
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      vid.preload = "auto";
      vid.src = m.mp4;
      layer.appendChild(vid);

      var revealed = false;
      function revealVideo() {
        if (revealed || mySwap !== swapId) return;
        revealed = true;
        vid.classList.add("ready");
      }
      function armVideoFrame() {
        if (typeof vid.requestVideoFrameCallback === "function") {
          vid.requestVideoFrameCallback(function () { revealVideo(); });
        } else {
          setTimeout(revealVideo, 80);
        }
      }
      vid.addEventListener("playing", armVideoFrame, { once: true });
      vid.addEventListener("canplay", function () {
        var p = vid.play();
        if (p && p.catch) p.catch(function () {});
      }, { once: true });

      stageEl.appendChild(layer);
      var p0 = vid.play();
      if (p0 && p0.catch) p0.catch(function () {});

      var prev = activeLayer;
      activeLayer = layer;

      if (immediate) {
        layer.style.transition = "none";
        layer.classList.add("show");
        if (prev && prev !== layer) destroyLayer(prev);
        requestAnimationFrame(function () { layer.style.transition = ""; });
      } else {
        requestAnimationFrame(function () {
          if (mySwap !== swapId) { destroyLayer(layer); return; }
          layer.classList.add("show");
          if (prev && prev !== layer) {
            setTimeout(function () {
              if (prev !== activeLayer) destroyLayer(prev);
            }, 620);
          }
        });
      }
    }

    function clear() {
      swapId++;
      activeKey = "";
      activeLayer = null;
      if (!stageEl) return;
      Array.prototype.slice.call(stageEl.querySelectorAll(".te-layer")).forEach(destroyLayer);
    }

    return { show: show, preload: preload, clear: clear };
  }

  /* ------------------------------ The Game ------------------------------ */
  function create(canvas, hooks) {
    hooks = hooks || {};
    ensureSprites();
    var ctx = canvas.getContext("2d");
    var stageEl = document.getElementById("te-stage");
    var finaleOverlay = document.getElementById("te-finale-overlay");
    var finaleNotesEl = document.getElementById("te-finale-notes");
    var stage = createStage(stageEl);

    var st = {
      running: false, raf: 0, L: null, eggs: [], open: [], pend: null, q: [],
      level: 0, pairs: 0, found: 0, misses: 0, missRun: 0, taps: 0, matches: 0,
      parts: [], arcs: [], fireflies: [], lastAct: 0, last: 0, fin: null,
      levelsDone: 0, degs: [], hint: null, lvT0: 0
    };
    var seedRnd = rng((Date.now() & 0xffff) + 17);

    function initFireflies() {
      st.fireflies = [];
      for (var k = 0; k < 22; k++) {
        st.fireflies.push({
          x: Math.random(),
          y: 0.1 + Math.random() * 0.85,
          r: 2 + Math.random() * 3.2,
          ph: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.015,
          vy: -(0.006 + Math.random() * 0.014)
        });
      }
    }
    initFireflies();

    function layout() {
      var w = canvas.clientWidth || window.innerWidth || 390;
      var h = canvas.clientHeight || window.innerHeight || 844;
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      var land = w > h * 1.1;
      var L = { w: w, h: h, dpr: dpr, land: land };
      L.top = land ? h * 0.15 : h * 0.135;
      L.bot = land ? h * 0.96 : h * 0.955;
      L.hudY = land ? h * 0.075 : h * 0.068;
      return L;
    }

    function place() {
      var L = st.L, n = st.eggs.length;
      if (!n) return;
      var cols = 2;
      var bestSize = -1;
      var padX = L.land ? 0.05 : 0.04;
      var availW = L.w * (1 - padX * 2);
      var availH = L.bot - L.top;
      var minCols = L.land ? 3 : 2;
      var maxCols = L.land ? Math.min(n, 6) : Math.min(n, 4);

      for (var cc = minCols; cc <= maxCols; cc++) {
        var rr = Math.ceil(n / cc);
        var cw0 = availW / cc;
        var ch0 = availH / rr;
        var sz = Math.min(cw0 * 0.94, ch0 * 0.92, L.land ? 228 : 196);
        if (sz > bestSize + 1) { bestSize = sz; cols = cc; }
      }
      var rows = Math.ceil(n / cols);
      var cw = availW / cols;
      var ch = availH / rows;
      var S = Math.min(cw * 0.94, ch * 0.92, L.land ? 228 : 196);
      cw = Math.min(cw, S * 1.18);
      ch = Math.min(ch, S * 1.12);

      L.cols = cols; L.rows = rows; L.cw = cw; L.ch = ch;
      L.S = S; L.W = S * 0.72; L.H = S * 0.9;
      var gh = ch * rows;
      var gy = L.top + (availH - gh) / 2;

      for (var i = 0; i < n; i++) {
        var r = Math.floor(i / cols);
        var inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
        var c0 = i - r * cols;
        var x0 = (L.w - cw * inRow) / 2;
        var e = st.eggs[i];
        e.x = x0 + cw * (c0 + 0.5);
        e.y = gy + ch * (r + 0.5);
      }
    }

    function hideFinaleOverlay() {
      if (finaleOverlay) finaleOverlay.classList.remove("show");
      if (finaleNotesEl) finaleNotesEl.innerHTML = "";
    }

    function showFinaleOverlay(degs) {
      if (!finaleOverlay || !finaleNotesEl) return;
      finaleNotesEl.innerHTML = "";
      degs.forEach(function (d, idx) {
        var pill = document.createElement("div");
        pill.className = "te-fin-pill";
        pill.dataset.idx = String(idx);
        pill.innerHTML = '<span class="te-fin-deg">' + (d + 1) + '</span><span>' + LETTERS[d] + '</span>';
        finaleNotesEl.appendChild(pill);
      });
      finaleOverlay.classList.add("show");
    }

    function newLevel() {
      var degs = pickDegrees(st.level, seedRnd), deck = [], i;
      st.degs = degs; st.pairs = degs.length; st.found = 0;
      st.open = []; st.pend = null; st.q = []; st.fin = null; st.hint = null; st.missRun = 0;
      st.arcs = [];
      hideFinaleOverlay();
      stage.show("meadow", st.taps === 0 && st.level === 0);
      stage.preload("victory");

      degs.forEach(function (d) { deck.push(d, d); });
      shuffle(deck, seedRnd);
      for (i = 1; i < deck.length; i++) {
        if (deck[i] === deck[i - 1] && deck.length > 4) {
          var j = (i + 3) % deck.length, tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
        }
      }
      var t0 = now();
      st.eggs = deck.map(function (d, k) {
        return {
          i: k, deg: d, state: "closed", rise: 0, x: 0, y: 0,
          sing: 0, hop: 0, ph: seedRnd() * Math.PI * 2,
          born: t0 + k * 0.065, mood: "", matchT: 0
        };
      });
      place();
      st.lvT0 = t0; st.lastAct = t0;
      if (hooks.onLevel) hooks.onLevel(st.level, st.pairs, degs.slice());
    }

    function burst(x, y, kind, col, n) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 80 + Math.random() * 210;
        st.parts.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 110,
          life: 0,
          max: 0.75 + Math.random() * 0.7,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 6,
          s: 6 + Math.random() * 7,
          col: col || "#fff2a8",
          kind: kind
        });
      }
    }

    function at(delay, fn) { st.q.push({ at: now() + delay, fn: fn }); }

    function hit(x, y) {
      var L = st.L, best = null, bd = 1e9;
      var rx = L.S * 0.52, ry = L.S * 0.52;
      st.eggs.forEach(function (e) {
        if (Math.abs(x - e.x) <= rx && Math.abs(y - e.y) <= ry) {
          var d = (x - e.x) * (x - e.x) + (y - e.y) * (y - e.y);
          if (d < bd) { bd = d; best = e; }
        }
      });
      return best;
    }

    function openEgg(e) {
      e.state = "open"; e.sing = 1; e.hop = 1; e.mood = "";
      st.open.push(e);
      burst(e.x, e.y - st.L.S * 0.12, "star", "#fff4b0", 8);
      burst(e.x, e.y - st.L.S * 0.12, "star", COL[e.deg], 6);
      if (hooks.onNote) hooks.onNote(NOTES[e.deg], e.deg, 1, "open");
    }

    function closeEgg(e) {
      e.state = "closed"; e.mood = "";
      st.open = st.open.filter(function (x) { return x !== e; });
    }

    function resolvePend() {
      if (!st.pend) return;
      st.pend.eggs.forEach(closeEgg);
      st.pend = null;
    }

    function skipFinale() {
      st.level += 1;
      st.levelsDone = Math.max(st.levelsDone, st.level);
      if (hooks.onSkip) hooks.onSkip();
      newLevel();
    }

    function down(x, y) {
      var t = now();
      st.lastAct = t; st.taps += 1; st.hint = null;
      if (st.fin) {
        if (t - st.fin.t0 > 0.9) skipFinale();
        return null;
      }
      var e = hit(x, y);
      if (!e) { burst(x, y, "star", "#fff4b0", 5); return null; }
      if (t < e.born + 0.25) return null;

      if (st.pend) {
        var wasPend = st.pend.eggs.indexOf(e) >= 0;
        resolvePend();
        if (wasPend) { openEgg(e); return { egg: e.i, action: "reopen" }; }
      }
      if (e.state === "matched" || e.state === "open") {
        e.sing = 1; e.hop = 1;
        burst(e.x, e.y - st.L.S * 0.18, "star", COL[e.deg], 6);
        if (hooks.onNote) hooks.onNote(NOTES[e.deg], e.deg, 0.95, "again");
        return { egg: e.i, action: "again" };
      }

      openEgg(e);
      if (st.open.length === 2) {
        var a = st.open[0], b = st.open[1];
        if (a.deg === b.deg) {
          a.state = b.state = "matched";
          a.matchT = b.matchT = t;
          st.open = []; st.found += 1; st.matches += 1; st.missRun = 0;
          var first = st.found === 1, last = st.found === st.pairs, deg = a.deg;
          st.arcs.push({ a: a, b: b, deg: deg, t0: t, dur: 1.9 });
          at(0.38, function () {
            [a, b].forEach(function (q) {
              q.hop = 1.35; q.sing = 1;
              burst(q.x, q.y - st.L.S * 0.18, "heart", "#ff68a8", 7);
              burst(q.x, q.y - st.L.S * 0.18, "star", COL[deg], 10);
              burst(q.x, q.y - st.L.S * 0.18, "star", "#fff6c2", 6);
            });
            if (hooks.onMatch) hooks.onMatch(deg, first, last);
            if (last) at(0.65, startFinale);
          });
          return { egg: e.i, action: "match" };
        }
        st.misses += 1; st.missRun += 1;
        a.mood = b.mood = "sad";
        st.pend = { at: t + 1.5, eggs: [a, b] };
        if (hooks.onMiss) hooks.onMiss(a.deg, b.deg);
        return { egg: e.i, action: "miss" };
      }
      return { egg: e.i, action: "open" };
    }

    function startFinale() {
      var degs = st.degs.slice().sort(function (a, b) { return a - b; });
      var t0 = now() + 0.55;
      st.fin = { t0: t0, degs: degs, end: t0 + degs.length * STEP + 4.4, startedAt: now() };
      stage.show("victory", false);
      showFinaleOverlay(degs);
      if (hooks.onWin) {
        hooks.onWin(degs, STEP, st.level, function onWinAudioDone() {
          if (!st.running || !st.fin) return;
          at(0.9, function () {
            if (st.running && st.fin) {
              st.level += 1;
              st.levelsDone = Math.max(st.levelsDone, st.level);
              newLevel();
            }
          });
        });
      } else {
        at(degs.length * STEP + 4.4, function () {
          if (st.fin) { st.level += 1; st.levelsDone = Math.max(st.levelsDone, st.level); newLevel(); }
        });
      }
      at(degs.length * STEP + 0.6, function () {
        for (var k = 0; k < 44; k++) {
          burst(Math.random() * st.L.w, -10, "conf", COL[k % COL.length], 1);
        }
      });
    }

    function pickHint() {
      var open = st.open[0];
      var cands = st.eggs.filter(function (e) { return e.state === "closed" && (!open || e.deg === open.deg); });
      if (!cands.length) return;
      var e = cands[Math.floor(Math.random() * cands.length)];
      var mate = open ? null : st.eggs.filter(function (m) { return m !== e && m.deg === e.deg && m.state === "closed"; })[0];
      st.hint = { eggs: mate ? [e, mate] : [e], until: now() + 2.8 };
      if (hooks.onHint) hooks.onHint(!!open);
    }

    function update(dt, t) {
      for (var i = st.q.length - 1; i >= 0; i--) {
        if (t >= st.q[i].at) {
          var fn = st.q[i].fn;
          st.q.splice(i, 1);
          fn();
        }
      }
      if (st.pend && t >= st.pend.at) resolvePend();

      st.eggs.forEach(function (e) {
        var target = e.state === "closed" ? 0 : 1;
        e.rise = clamp(e.rise + Math.sign(target - e.rise) * dt * 4.8, 0, 1);
        e.sing = Math.max(0, e.sing - dt * 0.85);
        e.hop = Math.max(0, e.hop - dt * 2.1);
      });

      st.arcs = st.arcs.filter(function (a) { return t - a.t0 < a.dur; });

      for (var p = st.parts.length - 1; p >= 0; p--) {
        var pt = st.parts[p];
        pt.life += dt;
        if (pt.life >= pt.max) { st.parts.splice(p, 1); continue; }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += (pt.kind === "conf" ? 180 : 280) * dt;
        pt.r += pt.vr * dt;
      }

      st.fireflies.forEach(function (f) {
        f.x += f.vx * dt + Math.sin(t * 0.7 + f.ph) * 0.004 * dt;
        f.y += f.vy * dt;
        if (f.y < -0.05) { f.y = 1.05; f.x = Math.random(); }
        if (f.x < -0.05) f.x = 1.05;
        if (f.x > 1.05) f.x = -0.05;
      });

      if (st.fin && finaleNotesEl) {
        var pills = finaleNotesEl.querySelectorAll(".te-fin-pill");
        for (var k = 0; k < pills.length; k++) {
          var active = t >= st.fin.t0 + k * STEP - 0.04;
          if (active) pills[k].classList.add("lit");
          else pills[k].classList.remove("lit");
        }
      }

      if (st.hint && t > st.hint.until) st.hint = null;
      if (!st.fin && !st.pend && !st.hint && t - st.lastAct > 11 && st.running) {
        pickHint();
        st.lastAct = t - 4;
      }
      if (!st.fin && !st.pend && !st.hint && st.missRun >= 3) {
        st.missRun = 0;
        pickHint();
      }
    }

    /* ------------------------------ Draw ------------------------------ */
    function drawBadge(c, deg, x, y, r, pulse) {
      c.save();
      c.translate(x, y);
      var sc = 1 + pulse * 0.14;
      c.scale(sc, sc);

      /* Pill showing scale-degree number + note letter (e.g. "1 · C"), never solfège */
      var pw = r * 3.15, ph = r * 1.48;
      c.shadowColor = "rgba(0, 0, 0, 0.35)";
      c.shadowBlur = 10;
      c.shadowOffsetY = 3;

      c.beginPath();
      if (c.roundRect) c.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
      else c.rect(-pw / 2, -ph / 2, pw, ph);
      var grad = c.createLinearGradient(0, -ph / 2, 0, ph / 2);
      grad.addColorStop(0, "#fffdf4");
      grad.addColorStop(1, "#ffe8a6");
      c.fillStyle = grad;
      c.fill();

      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
      c.lineWidth = Math.max(2, r * 0.16);
      c.strokeStyle = COL[deg];
      c.stroke();

      c.fillStyle = "#3a1c08";
      c.font = "900 " + Math.round(r * 0.94) + "px " + FONT;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText((deg + 1) + " · " + LETTERS[deg], 0, r * 0.04);
      c.restore();
    }

    function drawEggItem(c, e, t, gridAlpha) {
      var L = st.L, S = L.S;
      var drop = clamp((t - e.born) / 0.52, 0, 1);
      if (drop <= 0) return;
      var dy = -(1 - easeOutBack(drop)) * L.h * 0.45;
      var u = e.rise;
      var hint = st.hint && st.hint.eggs.indexOf(e) >= 0;

      c.save();
      c.globalAlpha = gridAlpha * clamp(drop * 2.2, 0, 1);
      c.translate(e.x, e.y + dy);

      /* Soft grounded shadow under the mossy nest */
      c.save();
      c.translate(0, S * 0.36);
      var shG = c.createRadialGradient(0, 0, S * 0.06, 0, 0, S * 0.42);
      shG.addColorStop(0, "rgba(18, 28, 10, 0.52)");
      shG.addColorStop(0.65, "rgba(18, 28, 10, 0.22)");
      shG.addColorStop(1, "rgba(18, 28, 10, 0)");
      c.fillStyle = shG;
      c.beginPath();
      c.ellipse(0, 0, S * 0.42, S * 0.14, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      /* Glowing musical aura behind open, matched, singing, or hinted eggs */
      var auraStr = 0;
      var auraCol = "rgba(255, 232, 132, 0.65)";
      if (hint) {
        auraStr = 0.55 + 0.45 * Math.sin(t * 7.5);
        auraCol = "rgba(255, 236, 136, 0.85)";
      } else if (e.state === "matched" || e.state === "open") {
        auraStr = 0.38 + e.sing * 0.52 + (e.state === "matched" ? 0.14 * Math.sin(t * 5 + e.ph) : 0);
        auraCol = GLOW[e.deg];
      } else {
        /* Subtle enchanting golden breath on closed pearl eggs */
        auraStr = 0.16 + 0.08 * Math.sin(t * 2.1 + e.ph);
      }

      if (auraStr > 0.02) {
        var rg = c.createRadialGradient(0, -S * 0.02, S * 0.08, 0, -S * 0.02, S * 0.56);
        rg.addColorStop(0, auraCol);
        rg.addColorStop(0.58, auraCol.replace(/[0-9.]+\)$/, "0.22)"));
        rg.addColorStop(1, "rgba(255, 240, 180, 0)");
        c.save();
        c.globalAlpha = gridAlpha * clamp(auraStr, 0, 1);
        c.fillStyle = rg;
        c.beginPath();
        c.arc(0, -S * 0.02, S * 0.56, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      /* Hint pulsing golden ring */
      if (hint) {
        var ringP = 0.5 + 0.5 * Math.sin(t * 7.5);
        c.save();
        c.strokeStyle = "rgba(255, 244, 178, " + (0.45 + ringP * 0.5) + ")";
        c.lineWidth = 3.5;
        c.beginPath();
        c.arc(0, 0, S * (0.44 + ringP * 0.06), 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }

      /* Living motion: gentle closed-egg wobble, joyous matched-twin dance, singing hop, cute mismatch wiggle */
      var rot = 0, sx = 1, sy = 1, offY = 0, offX = 0;
      if (u < 0.5) {
        var pulse = Math.sin(t * 2.0 + e.ph);
        sx = 1 + pulse * 0.018;
        sy = 1 - pulse * 0.015;
        var wobGate = Math.sin(t * 0.65 + e.ph * 1.9) > 0.72 ? 1 : 0.22;
        rot = Math.sin(t * 3.2 + e.ph) * 0.045 * wobGate;
        if (hint) {
          rot = Math.sin(t * 11) * 0.085;
          offY = -Math.abs(Math.sin(t * 5.5)) * S * 0.07;
        }
      } else {
        var sad = e.mood === "sad";
        var dance = e.state === "matched" ? Math.sin(t * 6.5 + e.ph) : 0;
        var hopAmt = Math.sin(clamp(e.hop, 0, 1) * Math.PI) * (e.hop > 0 ? 1 : 0);
        offY = -hopAmt * S * 0.14 - (dance > 0 ? dance * S * 0.045 : 0);
        rot = sad ? Math.sin(t * 24) * 0.09 : dance * 0.065;
        offX = sad ? Math.sin(t * 24) * S * 0.025 : 0;
        var sq = hopAmt * 0.09 + e.sing * 0.05;
        sx = 1 - sq * 0.45;
        sy = 1 + sq * 0.85;
      }

      /* Smooth pop crossfade between closed egg sprite and hatched Pixar 3D baby chick sprite */
      c.save();
      c.translate(offX, offY);
      c.rotate(rot);
      c.scale(sx, sy);

      var eggImg = spriteCache.egg;
      var chickImg = spriteCache.chicks[e.deg];

      if (u < 0.99 && eggImg && eggImg._ready) {
        c.save();
        var eggA = 1 - clamp((u - 0.18) / 0.42, 0, 1);
        var eggSc = 1 + u * 0.12;
        c.globalAlpha *= eggA;
        c.scale(eggSc, eggSc);
        c.drawImage(eggImg, -S * 0.5, -S * 0.5, S, S);
        c.restore();
      }

      if (u > 0.01 && chickImg && chickImg._ready) {
        c.save();
        var chickA = clamp(u / 0.45, 0, 1);
        var chickSc = lerp(0.55, 1.0, easeOutBack(clamp(u, 0, 1)));
        c.globalAlpha *= chickA;
        c.scale(chickSc, chickSc);
        c.drawImage(chickImg, -S * 0.5, -S * 0.5, S, S);
        c.restore();
      }
      c.restore();

      /* Glowing scale-degree + note badge for matched twins */
      if (e.state === "matched") {
        var bAlpha = clamp((t - e.matchT) * 3.5, 0, 1);
        c.save();
        c.globalAlpha = gridAlpha * bAlpha;
        drawBadge(c, e.deg, 0, S * 0.40, clamp(S * 0.115, 13, 21), e.sing);
        c.restore();
      }

      c.restore();
    }

    function drawTwinArcs(c, t, gridAlpha) {
      st.arcs.forEach(function (arc) {
        var p = clamp((t - arc.t0) / arc.dur, 0, 1);
        var alpha = gridAlpha * Math.sin(p * Math.PI);
        if (alpha <= 0.01) return;
        var ax = arc.a.x, ay = arc.a.y - st.L.S * 0.22;
        var bx = arc.b.x, by = arc.b.y - st.L.S * 0.22;
        var mx = (ax + bx) / 2;
        var my = Math.min(ay, by) - Math.min(120, Math.hypot(bx - ax, by - ay) * 0.35 + 34);

        c.save();
        c.globalAlpha = alpha;
        c.lineCap = "round";

        /* Outer golden glow */
        c.strokeStyle = GLOW[arc.deg];
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(ax, ay);
        c.quadraticCurveTo(mx, my, bx, by);
        c.stroke();

        /* Crisp sparkling inner arc */
        c.strokeStyle = "#fff8d6";
        c.lineWidth = 3.5;
        c.setLineDash([8, 10]);
        c.lineDashOffset = -t * 48;
        c.beginPath();
        c.moveTo(ax, ay);
        c.quadraticCurveTo(mx, my, bx, by);
        c.stroke();
        c.setLineDash([]);

        /* Floating glowing heart at peak of the twin arc */
        var hx = 0.25 * ax + 0.5 * mx + 0.25 * bx;
        var hy = 0.25 * ay + 0.5 * my + 0.25 * by;
        c.fillStyle = "#ff649c";
        c.shadowColor = "rgba(255, 224, 120, 0.9)";
        c.shadowBlur = 14;
        drawHeart(c, hx, hy, 13 + Math.sin(t * 10) * 2.5);
        c.restore();
      });
    }

    function drawHud(c, t) {
      if (st.fin) return;
      var L = st.L;
      var r = clamp(Math.min(L.w, L.h) * 0.022, 8, 13);
      var gap = r * 2.6;
      var totalW = (st.pairs - 1) * gap;
      var pillW = totalW + r * 4.4;
      var pillH = r * 3.1;
      var cx = L.w * 0.5;
      var cy = L.hudY;

      c.save();
      c.beginPath();
      if (c.roundRect) c.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, pillH / 2);
      else c.rect(cx - pillW / 2, cy - pillH / 2, pillW, pillH);
      c.fillStyle = "rgba(24, 18, 10, 0.44)";
      c.fill();
      c.lineWidth = 1.8;
      c.strokeStyle = "rgba(255, 232, 152, 0.65)";
      c.stroke();

      var x0 = cx - totalW / 2;
      for (var i = 0; i < st.pairs; i++) {
        var px = x0 + i * gap;
        var filled = i < st.found;
        if (filled) {
          c.save();
          c.shadowColor = "rgba(255, 214, 72, 0.9)";
          c.shadowBlur = 12;
          c.fillStyle = "#ffe066";
          drawStar4(c, px, cy, r * 1.15, Math.sin(t * 2 + i) * 0.12);
          c.restore();
        } else {
          c.beginPath();
          c.arc(px, cy, r * 0.56, 0, Math.PI * 2);
          c.fillStyle = "rgba(255, 248, 220, 0.25)";
          c.fill();
          c.lineWidth = 1.5;
          c.strokeStyle = "rgba(255, 236, 170, 0.6)";
          c.stroke();
        }
      }
      c.restore();
    }

    function drawAmbientFireflies(c, t) {
      var L = st.L;
      c.save();
      st.fireflies.forEach(function (f) {
        var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.6 + f.ph));
        var fx = f.x * L.w, fy = f.y * L.h;
        var g = c.createRadialGradient(fx, fy, 0, fx, fy, f.r * 3.2);
        g.addColorStop(0, "rgba(255, 248, 190, " + a + ")");
        g.addColorStop(0.45, "rgba(255, 216, 102, " + (a * 0.4) + ")");
        g.addColorStop(1, "rgba(255, 216, 102, 0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(fx, fy, f.r * 3.2, 0, Math.PI * 2);
        c.fill();
      });
      c.restore();
    }

    function drawParticles(c) {
      st.parts.forEach(function (pt) {
        var p = pt.life / pt.max;
        var a = clamp(1 - p * p, 0, 1);
        c.save();
        c.globalAlpha = a;
        c.fillStyle = pt.col;
        if (pt.kind === "heart") {
          drawHeart(c, pt.x, pt.y, pt.s * (1 - p * 0.3));
        } else if (pt.kind === "conf") {
          c.translate(pt.x, pt.y);
          c.rotate(pt.r);
          c.fillRect(-pt.s * 0.7, -pt.s * 0.38, pt.s * 1.4, pt.s * 0.76);
        } else {
          drawStar4(c, pt.x, pt.y, pt.s * (1 - p * 0.25), pt.r);
        }
        c.restore();
      });
    }

    function draw(t) {
      var L = st.L;
      ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      ctx.clearRect(0, 0, L.w, L.h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      drawAmbientFireflies(ctx, t);

      /* During the grand finale, smoothly fade the egg grid so the full-bleed animated Pixar victory video shines! */
      var gridAlpha = 1;
      if (st.fin) {
        gridAlpha = clamp(1 - (t - st.fin.startedAt) / 0.55, 0, 1);
      }

      if (gridAlpha > 0.01) {
        st.eggs.forEach(function (e) { drawEggItem(ctx, e, t, gridAlpha); });
        drawTwinArcs(ctx, t, gridAlpha);
      }

      drawHud(ctx, t);
      drawParticles(ctx);
    }

    function frame() {
      if (!st.running) return;
      var t = now();
      var dt = Math.min(0.05, Math.max(0.001, t - (st.last || t)));
      st.last = t;
      update(dt, t);
      draw(t);
      st.raf = requestAnimationFrame(frame);
    }

    function resize() {
      var L = layout();
      st.L = L;
      canvas.width = Math.round(L.w * L.dpr);
      canvas.height = Math.round(L.h * L.dpr);
      place();
      if (st.running) stage.show(st.fin ? "victory" : "meadow", true);
    }

    return {
      start: function () {
        if (st.running) return;
        st.running = true;
        st.last = now();
        resize();
        st.raf = requestAnimationFrame(frame);
      },
      stop: function () {
        st.running = false;
        if (st.raf) cancelAnimationFrame(st.raf);
        st.raf = 0;
        st.q = [];
        st.fin = null;
        hideFinaleOverlay();
        stage.clear();
      },
      reset: function () {
        st.level = 0; st.taps = 0; st.matches = 0; st.misses = 0; st.levelsDone = 0;
        st.parts = []; st.arcs = [];
        resize();
        newLevel();
      },
      resize: resize,
      down: down,
      state: function () {
        return {
          running: st.running,
          level: st.level,
          pairs: st.pairs,
          found: st.found,
          taps: st.taps,
          matches: st.matches,
          misses: st.misses,
          levelsDone: st.levelsDone,
          fin: !!st.fin,
          eggs: st.eggs.map(function (e) { return { i: e.i, deg: e.deg, state: e.state, x: Math.round(e.x), y: Math.round(e.y) }; }),
          w: st.L ? st.L.w : 0,
          h: st.L ? st.L.h : 0,
          cols: st.L ? st.L.cols : 0,
          W: st.L ? Math.round(st.L.S || st.L.W) : 0
        };
      }
    };
  }

  /* Menu card preview: renders the Pixar 3D card-preview.jpg cleanly with cover framing */
  function preview(canvas) {
    ensureSprites();
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 96;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d");

    function paint() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      var img = spriteCache.card;
      if (img && img._ready && img.naturalWidth) {
        var ir = img.naturalWidth / img.naturalHeight;
        var cr = w / h;
        var dw = w, dh = h, dx = 0, dy = 0;
        if (ir > cr) { dw = h * ir; dx = (w - dw) / 2; }
        else { dh = w / ir; dy = (h - dh) / 2; }
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = "high";
        c.drawImage(img, dx, dy, dw, dh);
      } else {
        var g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#3b6626");
        g.addColorStop(1, "#1f3814");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }
    }

    paint();
    if (spriteCache.card && !spriteCache.card._ready) {
      spriteCache.card.addEventListener("load", paint, { once: true });
    }
  }

  window.TwinEggs = { create: create, preview: preview, NOTES: NOTES, STEP: STEP };
})();
