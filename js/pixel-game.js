/* Pixel Quest: the 8-bit side-scroller renderer for the tenth mode.
   Sprites are pre-rendered sheets in pixel/ (made in code with Codixel core, MIT,
   github.com/mankidev/codixel: hue ramps, band dither, P.Rig bones, P.Flame, P.wave).
   One small canvas at low resolution, scaled up by CSS with image-rendering: pixelated.
   Everything is drawn on whole logical pixels. The renderer knows nothing about audio:
   app.js calls hero(), tap(), sing(), finale() and stop(). */
(function () {
  "use strict";
  var ORDER = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var NAMES = { C4: "Blaze", D4: "Shroom", E4: "Chirp", F4: "Hop", G4: "Jelly", A4: "Robo", B4: "Wisp" };
  var TINT = { C4: "#ff5a3c", D4: "#ff9a2e", E4: "#ffd83a", F4: "#5fd45a", G4: "#3cb8ff", A4: "#6b6bff", B4: "#c27bff" };
  var V = "6v";
  var FILES = ["chars", "minis", "coin", "sparkle", "torch", "ground", "block", "clouds", "far", "hills", "bush", "water", "title", "clear", "yay", "great", "letters"];
  var IMG = {};
  var loading = null;
  function load() {
    if (loading) return loading;
    loading = Promise.all(FILES.map(function (n) {
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () { res(); };
        im.onerror = function () { res(); };
        im.src = "pixel/" + n + ".png?v=" + V;
        IMG[n] = im;
      });
    }));
    return loading;
  }
  var FONT = {
    0: "111101101101111", 1: "010110010010111", 2: "110001010100111", 3: "110001010001110", 4: "101101111001001",
    5: "111100110001110", 6: "011100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001110",
    X: "101101010101101", C: "011100100100011", D: "110101101101110", E: "111100110100111", F: "111100100100100" ,
    G: "011100101101011", A: "010101111101101", B: "110101110101110"
  };
  FONT.F = "111100110100100";
  var SKY = ["#2b3fa8", "#3b63d0", "#4f8ae6", "#74b2f2", "#a6d8fa"];
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var PERIOD = 152, SEG = 112;      /* a ground segment and the water pit after it */
  var DASH_MS = 460, ENTER_MS = 440;

  function ease(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

  function create(canvas) {
    var ctx = canvas.getContext("2d");
    var st = {
      W: 0, H: 0, S: 3, gy: 0, by: 0, cam: 0, camFrom: 0, camTo: 0, camT0: 0, seg: 0,
      hero: null, ghosts: [], parts: [], pops: [], bump: [], got: {}, score: 0,
      finale: null, running: false, raf: 0, last: 0, t0: 0, reduce: false, sky: null, flash: 0
    };
    var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

    function resize() {
      var vw = canvas.parentNode.clientWidth || window.innerWidth, vh = canvas.parentNode.clientHeight || window.innerHeight;
      var S = Math.max(2, Math.round(Math.min(vw, vh) / 130));
      var W = Math.ceil(vw / S), H = Math.ceil(vh / S);
      st.S = S; st.W = W; st.H = H;
      canvas.width = W; canvas.height = H;
      canvas.style.width = W * S + "px"; canvas.style.height = H * S + "px";
      canvas.style.left = Math.floor((vw - W * S) / 2) + "px"; canvas.style.top = Math.floor((vh - H * S) / 2) + "px";
      ctx.imageSmoothingEnabled = false;
      st.gy = Math.round(H * (W > H ? 0.8 : 0.7));
      st.by = Math.max(38, st.gy - 50 - 34);
      st.sky = makeSky(W, st.gy + 4);
    }
    function makeSky(W, H) {
      var c = document.createElement("canvas");
      c.width = W; c.height = H;
      var g = c.getContext("2d"), img = g.createImageData(W, H), d = img.data;
      var rgb = SKY.map(function (h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; });
      var n = rgb.length;
      for (var y = 0; y < H; y++) {
        var f = (y / H) * (n - 1), k = Math.floor(f), fr = f - k;
        for (var x = 0; x < W; x++) {
          var t = (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
          var kk = Math.min(n - 1, k + (t < Math.max(0, Math.min(1, (fr - 0.5) / 0.3 + 0.5)) ? 1 : 0));
          var i = (y * W + x) * 4;
          d[i] = rgb[kk][0]; d[i + 1] = rgb[kk][1]; d[i + 2] = rgb[kk][2]; d[i + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    }

    function now() { return performance.now(); }
    function camX(t) {
      if (st.reduce || t >= st.camT0 + DASH_MS) return st.camTo;
      return st.camFrom + (st.camTo - st.camFrom) * ease((t - st.camT0) / DASH_MS);
    }
    function heroFrame(id, k) { return { sx: (k % 12) * 50, sy: ORDER.indexOf(id) * 50 }; }

    /* ----- public actions ----- */
    function hero(id, entering) {
      var t = now();
      st.hero = { id: id, t0: t, enter: !!entering && !st.reduce, state: "idle", tapT: 0, singT: -1e9, blinkAt: t + 1800 + Math.random() * 1600 };
      if (entering && !st.reduce) {
        for (var i = 0; i < 4; i++) st.parts.push(dust(st.W / 2 + (i - 1.5) * 8, st.gy - 1, t + ENTER_MS));
      }
    }
    function dust(x, y, at) { return { kind: "dust", x: x, y: y, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 10, t0: at, life: 380 }; }
    function sing() { if (st.hero) st.hero.singT = now(); }
    function tap(nextId) {
      var t = now(), h = st.hero;
      if (h) {
        st.got[h.id] = true;
        st.score += 1;
        /* the tapped hero becomes a ghost in world space: it jumps, bumps the note block and
           is carried away by the camera dash, while the next hero jumps in */
        st.ghosts.push({ id: h.id, wx: camX(t) + st.W / 2, t0: t });
        st.bump.push({ wx: camX(t) + st.W / 2, t0: t + 200 });
        burst(st.W / 2, st.by + 8, h.id, t + 200);
        st.pops.push({ kind: "letter", id: h.id, x: st.W / 2, y: st.by - 4, t0: t + 200, life: 900 });
        if (st.score % 7 === 3) st.pops.push({ kind: "word", img: Math.random() < 0.5 ? "yay" : "great", x: st.W / 2, y: Math.round(st.H * 0.3), t0: t, life: 900 });
      }
      st.flash = t;
      st.camFrom = camX(t); st.camTo = st.camFrom + PERIOD; st.camT0 = t;
      if (nextId) hero(nextId, true); else st.hero = null;
    }
    function burst(x, y, id, at) {
      var n = st.reduce ? 4 : 9;
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.2;
        var sp = 70 + Math.random() * 60;
        st.parts.push({ kind: "coin", x: x, y: y, vx: Math.cos(a) * sp * 0.6, vy: Math.sin(a) * sp, t0: at, life: 900 + Math.random() * 300, ph: Math.floor(Math.random() * 6) });
      }
      for (var j = 0; j < (st.reduce ? 2 : 6); j++) st.parts.push({ kind: "spark", x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 30, t0: at + j * 60, life: 360 });
      if (!st.reduce) for (var k = 0; k < 14; k++) {
        var b = (k / 14) * Math.PI * 2;
        st.parts.push({ kind: "pix", col: TINT[id], x: x, y: y, vx: Math.cos(b) * 55, vy: Math.sin(b) * 55 - 20, t0: at, life: 600 });
      }
    }
    function firework(x, y, col, at) {
      var n = st.reduce ? 8 : 22;
      for (var k = 0; k < n; k++) {
        var b = (k / n) * Math.PI * 2, sp = 40 + (k % 3) * 18;
        st.parts.push({ kind: "pix", col: col, x: x, y: y, vx: Math.cos(b) * sp, vy: Math.sin(b) * sp, t0: at, life: 900 });
      }
      st.parts.push({ kind: "spark", x: x, y: y, t0: at, life: 360 });
    }
    function finale() {
      var t = now();
      st.hero = null;
      st.camFrom = camX(t); st.camTo = st.camFrom + PERIOD; st.camT0 = t;
      st.finale = { t0: t, spot: null, spotT: 0, done: false };
    }
    function spot(id) {
      if (!st.finale) return;
      var t = now();
      st.finale.spot = id; st.finale.spotT = t;
      var p = finalePos(ORDER.indexOf(id));
      firework(p.x + 13, p.y - 10, TINT[id], t);
      st.pops.push({ kind: "letter", id: id, x: p.x + 13, y: p.y - 26, t0: t, life: 800 });
    }
    function finaleDone() {
      if (!st.finale) return;
      st.finale.done = true;
      var t = now();
      for (var i = 0; i < 5; i++) firework(st.W * (0.15 + 0.17 * i), st.H * (0.25 + (i % 2) * 0.12), TINT[ORDER[(i * 2) % 7]], t + i * 180);
    }
    function endFinale() { st.finale = null; st.got = {}; }
    function tapAt(px, py) {
      var t = now(), x = Math.round(px / st.S), y = Math.round(py / st.S);
      firework(x, y, TINT[ORDER[Math.floor(Math.random() * 7)]], t);
    }
    function finalePos(i) {
      var W = st.W, gy = st.gy;
      if (W >= 7 * 27 + 8) return { x: Math.round(W / 2 - (7 * 27) / 2 + i * 27), y: gy - 26 };
      var row = i < 4 ? 0 : 1, k = row ? i - 4 : i, n = row ? 3 : 4;
      return { x: Math.round(W / 2 - (n * 28) / 2 + k * 28), y: row ? gy - 26 - 40 : gy - 26 };
    }

    /* ----- drawing ----- */
    function img(n) { var im = IMG[n]; return im && im.complete && im.naturalWidth ? im : null; }
    function tiled(im, sx, sw, sh, off, y, W) {
      if (!im) return;
      var x0 = -((((Math.round(off) % sw) + sw) % sw));
      for (var x = x0; x < W; x += sw) ctx.drawImage(im, sx, 0, sw, sh, x, y, sw, sh);
    }
    function drawWorld(t, cam) {
      var W = st.W, H = st.H, gy = st.gy;
      ctx.drawImage(st.sky, 0, 0);
      ctx.fillStyle = SKY[SKY.length - 1];
      if (H > st.sky.height) ctx.fillRect(0, st.sky.height, W, H - st.sky.height);
      var cl = img("clouds");
      if (cl) {
        var drift = st.reduce ? 0 : t * 0.004;
        for (var i = 0; i < 4; i++) {
          var span = W + 60, x = Math.round(((i * 97 + 30 - cam * 0.12 - drift * (1 + i * 0.3)) % span + span) % span) - 50;
          var y = Math.round(36 + ((i * 37) % Math.max(10, gy - 130)));
          ctx.drawImage(cl, (i % 3) * 48, 0, 48, 22, x, y, 48, 22);
        }
      }
      tiled(img("far"), 0, 256, 76, cam * 0.18, gy - 70, W);
      tiled(img("hills"), 0, 192, 60, cam * 0.45, gy - 50, W);
      /* ground segments with water pits */
      var gr = img("ground"), wa = img("water"), to = img("torch"), bu = img("bush");
      var wf = st.reduce ? 0 : Math.floor(t / 160) % 8, tf = st.reduce ? 0 : Math.floor(t / 90) % 12;
      var first = Math.floor((cam - SEG) / PERIOD);
      for (var s = first; s * PERIOD - cam < W + PERIOD; s++) {
        var sx = Math.round(s * PERIOD - cam - SEG / 2 + W / 2);
        if (wa) for (var wx = sx + SEG; wx < sx + PERIOD; wx += 64) ctx.drawImage(wa, 0, wf * 22, Math.min(64, sx + PERIOD - wx), 22, wx, gy + 6, Math.min(64, sx + PERIOD - wx), 22);
        ctx.fillStyle = "#1d3f8a";
        ctx.fillRect(sx + SEG, gy + 28, PERIOD - SEG, H);
        if (bu) { ctx.drawImage(bu, 0, 0, 32, 14, sx + 4, gy - 13, 32, 14); ctx.drawImage(bu, 32, 0, 32, 14, sx + SEG - 36, gy - 13, 32, 14); }
        /* torches step aside for the finale line-up so no hero looks set on fire */
        if (to && !st.finale) { ctx.drawImage(to, tf * 16, 0, 16, 34, sx + 2, gy - 34, 16, 34); ctx.drawImage(to, ((tf + 5) % 12) * 16, 0, 16, 34, sx + SEG - 18, gy - 34, 16, 34); }
        if (gr) for (var gx = 0; gx < SEG; gx += 16) {
          ctx.drawImage(gr, 0, 0, 16, 16, sx + gx, gy, 16, 16);
          for (var gyy = gy + 16; gyy < H; gyy += 16) ctx.drawImage(gr, 16, 0, 16, 16, sx + gx, gyy, 16, 16);
        }
        /* the note block over the middle of each segment */
        var bl = img("block");
        /* wide screens line the finale up in one row: the banner takes the block's place */
        if (bl && !(st.finale && st.W >= 7 * 27 + 8)) {
          var wxc = s * PERIOD, by = st.by, lit = false;
          for (var b = 0; b < st.bump.length; b++) {
            var bp = st.bump[b];
            if (Math.abs(bp.wx - W / 2 - wxc) < 2 && t >= bp.t0 && t < bp.t0 + 220) { by -= Math.round(5 * Math.sin(((t - bp.t0) / 220) * Math.PI)); lit = true; }
          }
          ctx.drawImage(bl, lit ? 18 : 0, 0, 18, 18, Math.round(wxc - cam + W / 2 - 9), by, 18, 18);
        }
      }
    }
    function drawHero(t, cam) {
      var h = st.hero, im = img("chars");
      if (!h || !im) return;
      var x = Math.round(st.W / 2 - 25), y = st.gy - 48, k;
      var age = t - h.t0;
      if (h.enter && age < ENTER_MS) {
        var u = age / ENTER_MS;
        x = Math.round(st.W / 2 - 25 + (1 - u) * (st.W * 0.55 + 30));
        y = Math.round(st.gy - 48 - Math.sin(u * Math.PI) * 34);
        k = u < 0.5 ? 9 : 5;
      } else if (h.enter && age < ENTER_MS + 120) k = 4;
      else if (t - h.singT < 650) {
        var su = (t - h.singT) / 650;
        y -= Math.round(Math.sin(su * Math.PI) * 6);
        k = su < 0.5 ? 8 : 9;
        if (!st.reduce && Math.floor(su * 4) !== Math.floor(((t - 33) - h.singT) / 650 * 4)) st.parts.push({ kind: "note", x: x + 38, y: y + 14, vx: 18, vy: -26, t0: t, life: 700, col: TINT[h.id] });
      } else {
        if (t > h.blinkAt) { if (t > h.blinkAt + 130) h.blinkAt = t + 2200 + Math.random() * 2200; k = 3; }
        else k = st.reduce ? 0 : [0, 1, 2, 1][Math.floor(t / 200) % 4];
      }
      var f = heroFrame(h.id, k);
      ctx.drawImage(im, f.sx, f.sy, 50, 50, x, y, 50, 50);
    }
    function drawGhosts(t, cam) {
      var im = img("chars");
      st.ghosts = st.ghosts.filter(function (g) { return t - g.t0 < 900; });
      if (!im) return;
      st.ghosts.forEach(function (g) {
        var age = t - g.t0, sx = Math.round(g.wx - cam - 25);
        var jt = Math.min(1, age / 460), jump = (st.gy - 44) - (st.by + 18);
        var y = Math.round(st.gy - 48 - Math.sin(jt * Math.PI) * Math.max(10, jump));
        var k = age < 80 ? 4 : age < 300 ? 5 : age < 460 ? 6 : 11;
        var f = heroFrame(g.id, k);
        ctx.drawImage(im, f.sx, f.sy, 50, 50, sx, y, 50, 50);
      });
    }
    function drawFinale(t) {
      var fz = st.finale, mi = img("minis");
      if (!fz || !mi) return;
      var since = t - fz.t0;
      if (since < 300) return;
      ORDER.forEach(function (id, i) {
        var p = finalePos(i), k = 0, y = p.y;
        var appear = 300 + i * 70;
        if (since < appear) return;
        var a = Math.min(1, (since - appear) / 260);
        y -= Math.round((1 - a) * 30);
        if (fz.spot === id && t - fz.spotT < 700) { var u = (t - fz.spotT) / 700; y -= Math.round(Math.sin(u * Math.PI) * 14); k = u < 0.5 ? 1 : 2; }
        else if (fz.done) { k = 2 + (Math.floor(t / 220 + i) % 2); y -= (Math.floor(t / 220 + i) % 2) * 3; }
        else k = st.reduce ? 0 : (Math.floor(t / 400 + i) % 2) ? 0 : 3;
        ctx.drawImage(mi, k * 26, ORDER.indexOf(id) * 26, 26, 26, p.x, y, 26, 26);
        if (st.W < 7 * 27 + 8 && i >= 4) { var bl = img("block"); if (bl) ctx.drawImage(bl, 0, 0, 18, 18, p.x + 4, p.y + 24, 18, 18); }
      });
      var cl = img("clear");
      if (cl && since > 500) {
        var cy = Math.max(Math.round(st.H * 0.2), (st.hudB || 30) + 5) + Math.round(st.reduce ? 0 : Math.sin(t / 300) * 2);
        ctx.drawImage(cl, Math.round(st.W / 2 - cl.width / 2), cy);
      }
    }
    function drawParts(t, dt) {
      var co = img("coin"), sp = img("sparkle"), le = img("letters");
      var keep = [];
      for (var i = 0; i < st.parts.length; i++) {
        var p = st.parts[i], age = t - p.t0;
        if (age < 0) { keep.push(p); continue; }
        if (age > p.life) continue;
        keep.push(p);
        var s = age / 1000;
        if (p.kind === "coin") {
          var x = Math.round(p.x + p.vx * s), y = Math.round(p.y + p.vy * s + 160 * s * s);
          if (co) ctx.drawImage(co, ((p.ph + Math.floor(age / 70)) % 6) * 10, 0, 10, 10, x - 5, y - 5, 10, 10);
        } else if (p.kind === "spark") {
          if (sp) ctx.drawImage(sp, Math.min(3, Math.floor((age / p.life) * 4)) * 9, 0, 9, 9, Math.round(p.x) - 4, Math.round(p.y) - 4, 9, 9);
        } else if (p.kind === "pix") {
          var u = age / p.life;
          if (u > 0.7 && ((Math.floor(age / 60)) % 2)) continue;
          ctx.fillStyle = p.col;
          ctx.fillRect(Math.round(p.x + p.vx * s), Math.round(p.y + p.vy * s + 40 * s * s), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1);
        } else if (p.kind === "dust") {
          ctx.fillStyle = "#f4ead0";
          ctx.fillRect(Math.round(p.x + p.vx * s), Math.round(p.y + p.vy * s), age < p.life / 2 ? 2 : 1, age < p.life / 2 ? 2 : 1);
        } else if (p.kind === "note") {
          var nx = Math.round(p.x + p.vx * s), ny = Math.round(p.y + p.vy * s);
          ctx.fillStyle = "#1a1226"; ctx.fillRect(nx - 1, ny - 1, 5, 4); ctx.fillRect(nx + 2, ny - 7, 3, 8);
          ctx.fillStyle = p.col; ctx.fillRect(nx, ny, 3, 2); ctx.fillRect(nx + 3, ny - 6, 1, 7); ctx.fillRect(nx + 3, ny - 6, 2, 1);
        }
      }
      st.parts = keep;
      void dt; void le;
    }
    function drawPops(t) {
      var le = img("letters");
      st.pops = st.pops.filter(function (p) { return t - p.t0 < p.life; });
      st.pops.forEach(function (p) {
        var age = t - p.t0;
        if (age < 0) return;
        var u = age / p.life, y = Math.round(p.y - u * 16);
        if (u > 0.75 && Math.floor(age / 70) % 2) return;
        if (p.kind === "letter" && le) { var i = ORDER.indexOf(p.id); ctx.drawImage(le, i * 15, 0, 15, 21, Math.round(p.x - 7), y - 21, 15, 21); }
        else if (p.kind === "word") { var w = img(p.img); if (w) ctx.drawImage(w, Math.round(p.x - w.width / 2), y); }
      });
    }
    function text(str, x, y, col) {
      for (var i = 0; i < str.length; i++) {
        var g = FONT[str[i]];
        if (!g) continue;
        for (var k = 0; k < 15; k++) if (g[k] === "1") {
          var px = x + i * 4 + (k % 3), py = y + Math.floor(k / 3);
          ctx.fillStyle = "#1a1226"; ctx.fillRect(px + 1, py + 1, 1, 1);
          ctx.fillStyle = col; ctx.fillRect(px, py, 1, 1);
        }
      }
    }
    function drawHud(t) {
      var W = st.W, ti = img("title"), co = img("coin");
      var top = 3;
      /* keep clear of the hold-to-exit button (about 60 CSS px at the top left) */
      if (ti) ctx.drawImage(ti, Math.min(W - ti.width - 1, Math.max(Math.round(W / 2 - ti.width / 2), Math.ceil(62 / st.S))), top);
      var y2 = top + (ti ? ti.height + 2 : 14);
      /* the seven notes of the round, lit as each hero is found */
      var x0 = Math.round(W / 2 - (7 * 6) / 2);
      st.hudB = y2 + 6;
      ORDER.forEach(function (id, i) { text(id[0], x0 + i * 6, y2, st.got[id] ? TINT[id] : "#9aa4c8"); });
      if (co && W > 120) {
        var sc = String(st.score % 1000);
        var cx = W - 6 - (sc.length + 1) * 4 - 10;
        if (W < 170) cx = W - 6 - (sc.length + 1) * 4 - 10;
        ctx.drawImage(co, (Math.floor(t / 120) % 6) * 10, 0, 10, 10, cx, y2 + 7 > st.by - 4 ? top : y2 - 2, 10, 10);
        text("X" + sc, cx + 11, (y2 + 7 > st.by - 4 ? top : y2 - 2) + 3, "#ffffff");
      }
    }
    function frame() {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var t = now();
      if (t - st.last < 30) return;
      var dt = t - st.last;
      st.last = t;
      st.reduce = !!(mq && mq.matches);
      var cam = Math.round(camX(t));
      drawWorld(t, cam);
      drawGhosts(t, cam);
      drawHero(t, cam);
      drawFinale(t);
      drawParts(t, dt);
      drawPops(t);
      drawHud(t);
      st.bump = st.bump.filter(function (b) { return t - b.t0 < 400; });
    }
    function start() {
      resize();
      st.running = true;
      st.last = 0;
      cancelAnimationFrame(st.raf);
      st.raf = requestAnimationFrame(frame);
    }
    function stop() {
      st.running = false;
      cancelAnimationFrame(st.raf);
      st.hero = null; st.ghosts = []; st.parts = []; st.pops = []; st.finale = null; st.got = {}; st.score = 0; st.bump = [];
    }
    return {
      start: start, stop: stop, resize: resize, hero: hero, tap: tap, sing: sing, finale: finale, spot: spot,
      finaleDone: finaleDone, endFinale: endFinale, tapAt: tapAt,
      state: function () { return { W: st.W, H: st.H, S: st.S, hero: st.hero && st.hero.id, score: st.score, got: Object.keys(st.got), finale: !!st.finale, cam: st.camTo }; }
    };
  }
  window.PixelQuest = { ORDER: ORDER, NAMES: NAMES, TINT: TINT, load: load, create: create, IMG: IMG };
})();
