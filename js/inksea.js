/* Swirly Ink Sea (26th mode): PAPER MARBLING on a living fluid. A marbling tray of water sits under a clothesline; seven round
   ink pots (notes 1 to 7, jj's recordings C..B) wait on a shelf below. Tap a pot: it sings at once and a drop of its ink falls on
   the water and blooms into a ring that PUSHES the older inks outward (the real ebru / suminagashi drop math, area preserving).
   Tap the water: the next ink colour (1..7 in turn) drops there and sings. Drag a finger: you stir the water and the inks swirl,
   because the water is a real fluid simulation (stable fluids: advection + pressure projection on a grid), with a slow current
   that keeps everything turning. Ori, a little paper boat, floats on the current; on every beat of the shared 96 BPM groove Ori
   sings the colour of the ink right under the boat, so the swirling picture IS the score. Tap Ori to hear it now. Hear all seven
   colours within a little while and a sheet of paper lays down on the water, lifts the picture off as a PRINT and hangs it on the
   clothesline (a growing gallery), then the tray clears and starts fresh. Only drawing, fluid and timing live here; app.js plays
   jj's recordings. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  var PAPER = [250, 244, 228];
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  var RGB = COL.map(hexRgb);
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function jit(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function nowS() { return performance.now() / 1000; }

  /* ---------- shared drawing ---------- */
  function drawWall(c, W, H, tt) {
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2f6f73"); bg.addColorStop(0.55, "#23585e"); bg.addColorStop(1, "#1a4348");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // soft polka of paint flecks on the studio wall
    for (var s = 0; s < 40; s++) {
      c.fillStyle = rgba(BRIGHT[s % 7], 0.10 + 0.05 * Math.sin(tt * 0.7 + s));
      circ(c, Math.abs(jit(s, 1) * 2) * W, Math.abs(jit(s, 2) * 2) * H, 2 + Math.abs(jit(s, 3)) * 5); c.fill();
    }
  }
  function drawBoat(c, x, y, s, tt, glowCol, glow, hop, face) {
    // Ori: an original folded paper boat with a little face
    c.save(); c.translate(x, y - hop * 14 * s);
    var bob = Math.sin(tt * 2.6) * 0.06; c.rotate(bob);
    if (glow > 0 && glowCol) {
      var g = c.createRadialGradient(0, 0, 4 * s, 0, 0, 46 * s);
      g.addColorStop(0, rgba(glowCol, 0.55 * glow)); g.addColorStop(1, rgba(glowCol, 0));
      c.fillStyle = g; circ(c, 0, 0, 46 * s); c.fill();
    }
    c.fillStyle = "rgba(0,30,40,0.22)"; c.beginPath(); c.ellipse(2 * s, 13 * s + hop * 14 * s, 25 * s, 6 * s, 0, 0, TAU); c.fill();
    // sail (folded triangle)
    c.fillStyle = "#fffdf6"; c.strokeStyle = "#9a8f78"; c.lineWidth = 1.5 * s; c.lineJoin = "round";
    c.beginPath(); c.moveTo(-2 * s, -30 * s); c.lineTo(14 * s, -2 * s); c.lineTo(-2 * s, -2 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#ece4cf"; c.beginPath(); c.moveTo(-2 * s, -30 * s); c.lineTo(-15 * s, -2 * s); c.lineTo(-2 * s, -2 * s); c.closePath(); c.fill(); c.stroke();
    // hull
    c.fillStyle = "#fffdf6"; c.beginPath(); c.moveTo(-28 * s, -4 * s); c.lineTo(28 * s, -4 * s); c.lineTo(18 * s, 12 * s); c.lineTo(-18 * s, 12 * s); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(150,140,115,0.5)"; c.beginPath(); c.moveTo(-18 * s, -4 * s); c.lineTo(-10 * s, 12 * s); c.moveTo(18 * s, -4 * s); c.lineTo(10 * s, 12 * s); c.stroke();
    // face
    var blink = (Math.sin(tt * 1.3) > 0.985) ? 0.15 : 1;
    c.fillStyle = "#2b2b3a";
    c.beginPath(); c.ellipse(-6 * s, 2 * s, 2.2 * s, 2.6 * s * blink, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(6 * s, 2 * s, 2.2 * s, 2.6 * s * blink, 0, 0, TAU); c.fill();
    c.strokeStyle = "#2b2b3a"; c.lineWidth = 1.6 * s; c.lineCap = "round"; c.beginPath();
    if (face > 0.3) { c.ellipse(0, 7 * s, 3 * s, 2.6 * s * face, 0, 0, TAU); c.fillStyle = "#c2465a"; c.fill(); }
    else { c.arc(0, 5.5 * s, 3.4 * s, 0.2, Math.PI - 0.2); c.stroke(); }
    c.fillStyle = "rgba(255,120,140,0.45)"; circ(c, -11 * s, 6 * s, 2.4 * s); c.fill(); circ(c, 11 * s, 6 * s, 2.4 * s); c.fill();
    c.restore();
  }
  function drawPot(c, cx, cy, r, i, glow, squash, tt) {
    c.save(); c.translate(cx, cy); c.scale(1 + squash * 0.12, 1 - squash * 0.12);
    if (glow > 0) { var g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.8); g.addColorStop(0, rgba(BRIGHT[i], 0.6 * glow)); g.addColorStop(1, rgba(BRIGHT[i], 0)); c.fillStyle = g; circ(c, 0, 0, r * 1.8); c.fill(); }
    c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(0, r * 0.92, r * 0.95, r * 0.22, 0, 0, TAU); c.fill();
    // glass jar body
    var gb = c.createLinearGradient(-r, 0, r, 0); gb.addColorStop(0, "rgba(255,255,255,0.55)"); gb.addColorStop(0.5, "rgba(255,255,255,0.25)"); gb.addColorStop(1, "rgba(255,255,255,0.5)");
    c.fillStyle = gb; c.beginPath(); c.ellipse(0, 0, r, r * 0.95, 0, 0, TAU); c.fill();
    // ink inside
    var lvl = r * 0.05 + Math.sin(tt * 3 + i) * r * 0.03;
    c.save(); c.beginPath(); c.ellipse(0, 0, r * 0.9, r * 0.86, 0, 0, TAU); c.clip();
    c.fillStyle = COL[i]; c.fillRect(-r, lvl - r * 0.2, r * 2, r * 2);
    c.fillStyle = BRIGHT[i]; c.beginPath(); c.ellipse(0, lvl - r * 0.2, r * 0.9, r * 0.16, 0, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = Math.max(2, r * 0.07); c.beginPath(); c.ellipse(0, 0, r, r * 0.95, 0, 0, TAU); c.stroke();
    // neck + cork
    c.fillStyle = "rgba(255,255,255,0.6)"; rr(c, -r * 0.42, -r * 1.12, r * 0.84, r * 0.26, r * 0.08); c.fill();
    c.fillStyle = "#c79a5e"; rr(c, -r * 0.34, -r * 1.36, r * 0.68, r * 0.3, r * 0.1); c.fill();
    // shine
    c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(-r * 0.45, -r * 0.35, r * 0.13, r * 0.3, 0.4, 0, TAU); c.fill();
    // number
    c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = Math.max(2, r * 0.1);
    c.font = "bold " + Math.round(r * 0.95) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.strokeText(String(i + 1), 0, r * 0.18); c.fillText(String(i + 1), 0, r * 0.18);
    c.restore();
  }

  /* menu tile preview: a static marbled pattern (drop rings + combed waves) and Ori */
  function preview(cv) {
    var r = cv.getBoundingClientRect(), W = Math.max(40, Math.round(r.width || 200)), H = Math.max(30, Math.round(r.height || 84)), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d;
    var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    var lw = Math.ceil(W / 2), lh = Math.ceil(H / 2), off = document.createElement("canvas"); off.width = lw; off.height = lh;
    var oc = off.getContext("2d"), im = oc.createImageData(lw, lh), D = im.data;
    var cs = [[0.25, 0.5], [0.62, 0.42], [0.85, 0.65]];
    for (var y = 0; y < lh; y++) for (var x = 0; x < lw; x++) {
      var u = x / lw, v = y / lh; v += Math.sin(u * 9) * 0.06; u += Math.sin(v * 7) * 0.03;
      var best = 1e9, bi = 0;
      for (var k = 0; k < cs.length; k++) { var dx = (u - cs[k][0]) * W / H, dy = v - cs[k][1], dd = Math.sqrt(dx * dx + dy * dy); if (dd < best) { best = dd; bi = k; } }
      var ring = Math.floor(best * 9 + bi * 2) % 8, p = (y * lw + x) * 4, col = ring === 7 ? PAPER : RGB[ring];
      var edge = Math.abs((best * 9) % 1 - 0.5) > 0.44 ? 0.75 : 1;
      D[p] = col[0] * edge; D[p + 1] = col[1] * edge; D[p + 2] = col[2] * edge; D[p + 3] = 255;
    }
    oc.putImageData(im, 0, 0);
    c.imageSmoothingEnabled = true; c.drawImage(off, 0, 0, W, H);
    drawBoat(c, W * 0.5, H * 0.58, Math.min(1, H / 70), 0.5, null, 0, 0, 0);
  }

  function create(cv, opt) {
    var c = cv.getContext("2d");
    var W = 800, H = 600, L = null, running = false, raf = 0, lastT = 0, tt = 0;
    var NX = 0, NY = 0, N = 0, RF = 1, u, v, u0, v0, pr, dv, dye, dye0, ink, inkData, inkCv, inkCtx;
    var drops = [], flyers = [], parts = [], ripples = [], prints = [], pots = [];
    var boat = { ang: 0, x: 0, y: 0, glow: 0, col: null, hop: 0, face: 0, num: -1, numT: 0 };
    var lastBeat = -1, pending = [], heard = {}, cyc = 0, taps = 0, sung = 0, finales = 0, lastFinale = -99, poured = 0;
    var ptr = null, idle = 0, started = false, clearing = 0, fallback = 0, printing = null, lastDeg = -1;

    function layout() {
      var s = Math.min(W, H) / 400;
      var topH = Math.max(64, H * 0.12);
      var potH = Math.max(86 * s, Math.min(H * 0.17, 130));
      var potR = Math.min(W / 7 * 0.36, potH * 0.33);
      var pond = { x: 14 * s, y: topH + 4, w: W - 28 * s, h: H - topH - potH - 14 * s };
      L = { s: s, topH: topH, potH: potH, potY: H - potH * 0.5 - 4 * s, potR: potR, pond: pond, colW: W / 7 };
      pots = []; for (var i = 0; i < 7; i++) pots.push({ x: (i + 0.5) * L.colW, y: L.potY, glow: pots[i] ? pots[i].glow : 0, sq: 0 });
    }
    function initGrid() {
      var P = L.pond;
      var nx = clamp(Math.round(P.w / 5.5), 48, 84), cs = P.w / nx, ny = clamp(Math.round(P.h / cs), 30, 150);
      if (nx === NX && ny === NY && dye) { L.cs = P.w / NX; L.csy = P.h / NY; return false; }
      NX = nx; NY = ny; N = NX * NY; L.cs = P.w / NX; L.csy = P.h / NY;
      u = new Float32Array(N); v = new Float32Array(N); u0 = new Float32Array(N); v0 = new Float32Array(N);
      pr = new Float32Array(N); dv = new Float32Array(N); dye = new Float32Array(7 * N); dye0 = new Float32Array(7 * N);
      RF = Math.max(1, Math.min(3, Math.floor(Math.sqrt(70000 / N))));
      inkCv = document.createElement("canvas"); inkCv.width = NX * RF; inkCv.height = NY * RF; inkCtx = inkCv.getContext("2d");
      ink = inkCtx.createImageData(NX * RF, NY * RF); inkData = ink.data;
      return true;
    }
    function resize() {
      var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(200, r.width || 800); H = Math.max(200, r.height || 600);
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
      layout();
      if (initGrid()) { seed(); boat.ang = 0; boat.x = NX * 0.83; boat.y = NY * 0.5; }
    }
    function g2p(gx, gy) { return { x: L.pond.x + (gx + 0.5) * L.cs, y: L.pond.y + (gy + 0.5) * L.csy }; }
    function p2g(x, y) { return { x: (x - L.pond.x) / L.cs - 0.5, y: (y - L.pond.y) / L.csy - 0.5 }; }
    function inPond(x, y) { var P = L.pond; return x >= P.x && x <= P.x + P.w && y >= P.y && y <= P.y + P.h; }

    function sample(f, off, x, y) {
      x = clamp(x, 0, NX - 1.001); y = clamp(y, 0, NY - 1.001);
      var i = x | 0, j = y | 0, fx = x - i, fy = y - j, a = off + j * NX + i;
      return (f[a] * (1 - fx) + f[a + 1] * fx) * (1 - fy) + (f[a + NX] * (1 - fx) + f[a + NX + 1] * fx) * fy;
    }
    function advect(dst, src, off, dt, uu, vv) {
      for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
        var id = j * NX + i;
        dst[off + id] = sample(src, off, i - dt * uu[id], j - dt * vv[id]);
      }
    }
    function project() {
      var i, j, id;
      for (j = 1; j < NY - 1; j++) for (i = 1; i < NX - 1; i++) { id = j * NX + i; dv[id] = -0.5 * (u[id + 1] - u[id - 1] + v[id + NX] - v[id - NX]); pr[id] = 0; }
      for (var it = 0; it < 14; it++) {
        for (j = 1; j < NY - 1; j++) for (i = 1; i < NX - 1; i++) { id = j * NX + i; pr[id] = (dv[id] + pr[id - 1] + pr[id + 1] + pr[id - NX] + pr[id + NX]) * 0.25; }
        for (i = 0; i < NX; i++) { pr[i] = pr[i + NX]; pr[(NY - 1) * NX + i] = pr[(NY - 2) * NX + i]; }
        for (j = 0; j < NY; j++) { pr[j * NX] = pr[j * NX + 1]; pr[j * NX + NX - 1] = pr[j * NX + NX - 2]; }
      }
      for (j = 1; j < NY - 1; j++) for (i = 1; i < NX - 1; i++) { id = j * NX + i; u[id] -= 0.5 * (pr[id + 1] - pr[id - 1]); v[id] -= 0.5 * (pr[id + NX] - pr[id - NX]); }
      for (i = 0; i < NX; i++) { v[i] = 0; v[(NY - 1) * NX + i] = 0; u[i] = 0; u[(NY - 1) * NX + i] = 0; }
      for (j = 0; j < NY; j++) { u[j * NX] = 0; u[j * NX + NX - 1] = 0; v[j * NX] = 0; v[j * NX + NX - 1] = 0; }
    }
    function fluidStep(dt) {
      var cx = NX / 2, cy = NY / 2, R = Math.min(NX, NY) / 2, A = 12, damp = Math.exp(-dt * 0.9);
      for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
        var id = j * NX + i, dx = (i - cx) / R, dy = (j - cy) / R, rr2 = dx * dx + dy * dy, f = A * Math.exp(-rr2 * 0.9);
        u[id] = u[id] * damp + (-dy * f) * dt; v[id] = v[id] * damp + (dx * f) * dt;
      }
      u0.set(u); v0.set(v);
      advect(u, u0, 0, dt, u0, v0); advect(v, v0, 0, dt, u0, v0);
      project();
      dye0.set(dye);
      var fade = clearing > 0 ? Math.exp(-dt * 3.2) : Math.exp(-dt * 0.006);
      for (var k = 0; k < 7; k++) { advect(dye, dye0, k * N, dt, u, v); }
      if (fade < 1) for (var q = 0; q < 7 * N; q++) dye[q] *= fade;
    }
    /* marbling drop: a new ring of ink of radius r pushes everything outward so that area is kept
       (a point at distance s from the centre moves to sqrt(s^2 + r^2 - r0^2)). */
    function dropGrow(dr, r0, r1) {
      dye0.set(dye);
      var a2 = r1 * r1 - r0 * r0, cx = dr.x, cy = dr.y, k = dr.k;
      var x0 = 0, x1 = NX, y0 = 0, y1 = NY;
      for (var j = y0; j < y1; j++) for (var i = x0; i < x1; i++) {
        var dx = i - cx, dy = j - cy, d2 = dx * dx + dy * dy, id = j * NX + i, ch;
        if (d2 <= r1 * r1) {
          var e = clamp(r1 - Math.sqrt(d2), 0, 1);
          for (ch = 0; ch < 7; ch++) { var sv = dye0[ch * N + id] * (1 - e); dye[ch * N + id] = ch === k ? sv + e : sv; }
        } else {
          var d = Math.sqrt(d2), s = Math.sqrt(Math.max(0, d2 - a2)), sc = s / d, sx = cx + dx * sc, sy = cy + dy * sc;
          for (ch = 0; ch < 7; ch++) dye[ch * N + id] = sample(dye0, ch * N, sx, sy);
        }
      }
    }
    function addDrop(gx, gy, k, big) {
      var R0 = Math.min(NX, NY) * (big ? 0.13 : 0.1);
      drops.push({ x: gx, y: gy, k: k, r: 0.01, R: R0 });
      ripples.push({ x: gx, y: gy, k: k, t: 0 });
      poured++;
    }
    function seed() {
      dye && dye.fill(0); u && u.fill(0); v && v.fill(0); drops = [];
      // the first inks (1, 3, 5) sit on Ori's sailing lap so she sings straight away; 7 blooms in the middle
      var cx = NX / 2, cy = NY / 2;
      [0, 2, 4].forEach(function (k, n) { var a = -0.15 - n * 1.9; addDrop(cx + Math.cos(a) * NX * 0.33, cy + Math.sin(a) * NY * 0.3, k, true); });
      addDrop(cx, cy, 6, false);
    }
    function underBoat() {
      var best = -1, bv = 0.22;
      for (var k = 0; k < 7; k++) { var val = sample(dye, k * N, boat.x, boat.y); if (val > bv) { bv = val; best = k; } }
      return best;
    }
    function burst(x, y, k, n, sp) { for (var q = 0; q < n; q++) parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * sp * L.s, vy: (Math.random() - 0.7) * sp * L.s, life: 1, col: BRIGHT[k], r: (2 + Math.random() * 3) * L.s, g: 1 }); }
    function heardDeg(k) {
      var t = nowS(); heard[k] = t;
      var all = true; for (var j = 0; j < 7; j++) if (heard[j] == null || t - heard[j] > 25) all = false;
      if (all && !printing && t - lastFinale > 12) startPrint();
    }
    function sayTap(k) { taps++; idle = 0; started = true; lastDeg = k; if (opt.onSing) opt.onSing(k, null); heardDeg(k); }

    /* ---------- the print (finale) ---------- */
    function startPrint() {
      lastFinale = nowS(); finales++;
      var snap = document.createElement("canvas"); snap.width = inkCv.width; snap.height = inkCv.height; snap.getContext("2d").drawImage(inkCv, 0, 0);
      printing = { t: 0, snap: snap };
      for (var q = 0; q < 80; q++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 60, vy: 120 * L.s + Math.random() * 200 * L.s, life: 2.6, col: BRIGHT[q % 7], r: (3 + Math.random() * 4) * L.s, g: 0.3 });
      heard = {};
      if (opt.onFinale) opt.onFinale();
    }
    function slotRect(n) {
      var h = L.topH * 0.62, w = Math.max(h * 0.62, Math.min(h * 1.3, h * NX / NY));
      var x0 = 74 * L.s + 10, gap = 10 * L.s;
      return { x: x0 + n * (w + gap), y: L.topH * 0.3, w: w, h: h };
    }
    function maxSlots() { var r0 = slotRect(0); return Math.max(1, Math.floor((W - r0.x - 6) / (r0.w + 10 * L.s))); }

    function update(dt) {
      tt += dt; idle += dt;
      var cl = opt.clock && opt.clock(), tg = null, step = 60 / 96;
      if (cl && cl.t0 != null) { tg = cl.now - cl.t0; step = cl.step; fallback = 0; } else { fallback += dt; tg = fallback; }
      // drops grow (marbling)
      for (var q = drops.length - 1; q >= 0; q--) {
        var dr = drops[q], r1 = dr.r + (dr.R - dr.r) * Math.min(1, dt * 7);
        if (dr.R - r1 < 0.15) r1 = dr.R;
        dropGrow(dr, dr.r, r1); dr.r = r1;
        if (r1 >= dr.R) drops.splice(q, 1);
      }
      // stirring
      if (ptr && ptr.stir && ptr.dvx !== undefined) {
        var g = p2g(ptr.x, ptr.y), rad = 4.5, fx = ptr.dvx, fy = ptr.dvy;
        for (var j = Math.max(1, Math.floor(g.y - rad * 2)); j < Math.min(NY - 1, g.y + rad * 2); j++) for (var i = Math.max(1, Math.floor(g.x - rad * 2)); i < Math.min(NX - 1, g.x + rad * 2); i++) {
          var dx = i - g.x, dy = j - g.y, w = Math.exp(-(dx * dx + dy * dy) / (2 * rad * rad)), id = j * NX + i;
          u[id] += (fx - u[id]) * w * 0.6; v[id] += (fy - v[id]) * w * 0.6;
        }
        ptr.dvx *= 0.5; ptr.dvy *= 0.5;
      }
      fluidStep(dt);
      if (clearing > 0) { clearing -= dt; if (clearing <= 0) { clearing = 0; seed(); } }
      // Ori sails her own slow lap the other way round from the current, and the water (and stirring) pushes her about
      var bu = sample(u, 0, boat.x, boat.y), bv = sample(v, 0, boat.x, boat.y);
      boat.ang -= dt * TAU / 13;
      var wob = 1 + 0.25 * Math.sin(tt * 0.23), tx = NX / 2 + Math.cos(boat.ang) * NX * 0.33 * wob, ty = NY / 2 + Math.sin(boat.ang) * NY * 0.3 * wob;
      boat.x += (bu * 0.6 + (tx - boat.x) * 0.9) * dt; boat.y += (bv * 0.6 + (ty - boat.y) * 0.9) * dt;
      boat.x = clamp(boat.x, 3, NX - 4); boat.y = clamp(boat.y, 5, NY - 4);
      boat.glow = Math.max(0, boat.glow - dt * 1.8); boat.hop = Math.max(0, boat.hop - dt * 4); boat.face = Math.max(0, boat.face - dt * 3);
      // beat: look a little ahead, ask app.js to start the note exactly on the beat
      if (!printing) {
        var k = Math.floor((tg + 0.1) / step);
        if (k > lastBeat) {
          if (lastBeat < 0) lastBeat = k - 1;
          if (k === lastBeat + 1 && k >= 1) {
            var deg = underBoat();
            if (deg >= 0) { pending.push({ k: k, at: k * step, deg: deg }); if (opt.onSing) opt.onSing(deg, k); sung++; }
          }
          lastBeat = k;
        }
      } else lastBeat = Math.floor((tg + 0.1) / step);
      for (var pq = pending.length - 1; pq >= 0; pq--) {
        var pe = pending[pq];
        if (tg >= pe.at) { pending.splice(pq, 1); boatSings(pe.deg); }
      }
      // pots, flyers, ripples, particles
      pots.forEach(function (p) { p.glow = Math.max(0, p.glow - dt * 2); p.sq = Math.max(0, p.sq - dt * 5); });
      for (var f = flyers.length - 1; f >= 0; f--) {
        var fl = flyers[f]; fl.t += dt / 0.32;
        if (fl.t >= 1) { flyers.splice(f, 1); addDrop(fl.gx, fl.gy, fl.k, false); var pp = g2p(fl.gx, fl.gy); burst(pp.x, pp.y, fl.k, 10, 200); }
      }
      for (var rp = ripples.length - 1; rp >= 0; rp--) { ripples[rp].t += dt; if (ripples[rp].t > 1.2) ripples.splice(rp, 1); }
      for (var pa = parts.length - 1; pa >= 0; pa--) { var o = parts[pa]; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 500 * L.s * dt * o.g; o.life -= dt * 1.3; if (o.life <= 0) parts.splice(pa, 1); }
      if (boat.numT > 0) boat.numT -= dt;
      // print animation
      if (printing) {
        printing.t += dt;
        if (printing.t > 2.6) {
          prints.push({ snap: printing.snap, sway: Math.random() * 6, born: tt });
          while (prints.length > maxSlots()) prints.shift();
          printing = null; clearing = 0.9;
        }
      }
    }
    function boatSings(deg) {
      boat.glow = 1; boat.col = BRIGHT[deg]; boat.hop = 1; boat.face = 1; boat.num = deg; boat.numT = 0.55; lastDeg = deg;
      var p = g2p(boat.x, boat.y); burst(p.x, p.y, deg, 6, 140);
      ripples.push({ x: boat.x, y: boat.y, k: deg, t: 0.2 });
      heardDeg(deg);
    }

    function renderInk() {
      var F = RF, IW = NX * F, IH = NY * F, D = inkData, k;
      for (var py = 0; py < IH; py++) {
        var gy = (py + 0.5) / F - 0.5; if (gy < 0) gy = 0; if (gy > NY - 1.001) gy = NY - 1.001;
        var j = gy | 0, fy = gy - j;
        for (var px = 0; px < IW; px++) {
          var gx = (px + 0.5) / F - 0.5; if (gx < 0) gx = 0; if (gx > NX - 1.001) gx = NX - 1.001;
          var i = gx | 0, fx = gx - i, a0 = j * NX + i, w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
          var tot = 0, ws = 0, mx = 0, r = 0, gg = 0, b = 0;
          for (k = 0; k < 7; k++) {
            var o = k * N + a0, val = dye[o] * w00 + dye[o + 1] * w10 + dye[o + NX] * w01 + dye[o + NX + 1] * w11;
            if (val > 0.004) { var w3 = val * val * val; tot += val; ws += w3; r += RGB[k][0] * w3; gg += RGB[k][1] * w3; b += RGB[k][2] * w3; if (val > mx) mx = val; }
          }
          var p = (py * IW + px) * 4;
          if (tot < 0.2) { D[p] = PAPER[0]; D[p + 1] = PAPER[1]; D[p + 2] = PAPER[2]; D[p + 3] = 255; continue; }
          r /= ws; gg /= ws; b /= ws;
          var a = (tot - 0.26) / 0.14; a = a < 0 ? 0 : a > 1 ? 1 : a; a = a * a * (3 - 2 * a);
          var pur = mx / tot, vein = pur < 0.72 ? 0.62 + 0.38 * (pur / 0.72) : 1; // dark veins where two inks meet, like real marbling
          if (a < 1 && a > 0) vein *= 0.86 + 0.14 * Math.abs(a * 2 - 1); // a fine darker rim on every ink edge
          D[p] = PAPER[0] * (1 - a) + r * a * vein; D[p + 1] = PAPER[1] * (1 - a) + gg * a * vein; D[p + 2] = PAPER[2] * (1 - a) + b * a * vein; D[p + 3] = 255;
        }
      }
      inkCtx.putImageData(ink, 0, 0);
    }
    function drawPrintCard(snap, x, y, w, h, rot) {
      c.save(); c.translate(x + w / 2, y); c.rotate(rot);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-w / 2 + 3, 4, w, h);
      c.fillStyle = "#fffaf0"; c.fillRect(-w / 2 - 3, -1, w + 6, h + 6);
      c.imageSmoothingEnabled = true; c.drawImage(snap, -w / 2, 2, w, h);
      // pegs
      c.fillStyle = "#c79a5e"; rr(c, -w * 0.32 - 3, -7, 6, 14, 2); c.fill(); rr(c, w * 0.32 - 3, -7, 6, 14, 2); c.fill();
      c.restore();
    }
    function draw() {
      var s = L.s, P = L.pond, i;
      drawWall(c, W, H, tt);
      // clothesline
      c.fillStyle = "#8a5a2b"; c.fillRect(4, L.topH * 0.12, 8 * s, L.topH * 0.9); c.fillRect(W - 4 - 8 * s, L.topH * 0.12, 8 * s, L.topH * 0.9);
      var lineY = L.topH * 0.3;
      c.strokeStyle = "#f1e6cc"; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(8, lineY - 4); c.quadraticCurveTo(W / 2, lineY + 8 * s, W - 8, lineY - 4); c.stroke();
      if (!prints.length && !printing) {
        c.fillStyle = "rgba(255,255,255,0.35)"; c.font = "bold " + Math.round(13 * s) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        for (i = 0; i < 3; i++) { var sr = slotRect(i); if (sr.x + sr.w > W - 10) break; c.setLineDash([4, 4]); c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 1.5; c.strokeRect(sr.x, sr.y + 3, sr.w, sr.h); c.setLineDash([]); }
      }
      prints.forEach(function (pt, n) { var sr = slotRect(n), sy = lineY + 2 + Math.sin((sr.x / W) * Math.PI) * 6 * s; drawPrintCard(pt.snap, sr.x, sy, sr.w, sr.h, Math.sin(tt * 1.4 + pt.sway) * 0.05); });
      // tray (wooden frame) and water
      c.fillStyle = "#6b4423"; rr(c, P.x - 10 * s, P.y - 8 * s, P.w + 20 * s, P.h + 16 * s, 16 * s); c.fill();
      c.fillStyle = "#9c6a3a"; rr(c, P.x - 6 * s, P.y - 4 * s, P.w + 12 * s, P.h + 8 * s, 12 * s); c.fill();
      renderInk();
      c.save(); rr(c, P.x, P.y, P.w, P.h, 8 * s); c.clip();
      c.imageSmoothingEnabled = true; c.drawImage(inkCv, P.x, P.y, P.w, P.h);
      // water sheen
      var sh = c.createLinearGradient(P.x, P.y, P.x + P.w, P.y + P.h);
      sh.addColorStop(0, "rgba(255,255,255,0.18)"); sh.addColorStop(0.5, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(30,60,80,0.12)");
      c.fillStyle = sh; c.fillRect(P.x, P.y, P.w, P.h);
      for (i = 0; i < 3; i++) { var yy = P.y + ((tt * 18 * s + i * P.h / 3) % P.h); c.strokeStyle = "rgba(255,255,255,0.10)"; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(P.x, yy); c.bezierCurveTo(P.x + P.w * 0.3, yy - 10 * s, P.x + P.w * 0.6, yy + 10 * s, P.x + P.w, yy); c.stroke(); }
      ripples.forEach(function (r) { var pp = g2p(r.x, r.y), a = 1 - r.t / 1.2; c.strokeStyle = rgba(BRIGHT[r.k], 0.7 * a); c.lineWidth = 3 * s * a + 0.5; circ(c, pp.x, pp.y, (10 + r.t * 70) * s); c.stroke(); });
      // the print sheet laying down and lifting off
      if (printing) {
        var t = printing.t, cover = t < 0.6 ? t / 0.6 : 1, lift = t > 1.2 ? Math.min(1, (t - 1.2) / 1.2) : 0;
        if (lift === 0) { c.fillStyle = "rgba(255,250,240," + (0.85 * cover) + ")"; c.fillRect(P.x, P.y + P.h * (1 - cover), P.w, P.h * cover); }
      }
      c.restore();
      if (printing && printing.t > 1.2) {
        var lt = Math.min(1, (printing.t - 1.2) / 1.2), e2 = lt * lt * (3 - 2 * lt), dst = slotRect(Math.min(prints.length, maxSlots() - 1));
        var x = P.x + (dst.x - P.x) * e2, y = P.y + (dst.y - P.y) * e2, w = P.w + (dst.w - P.w) * e2, h = P.h + (dst.h - P.h) * e2;
        drawPrintCard(printing.snap, x, y, w, h, Math.sin(lt * Math.PI) * 0.25);
      }
      // Ori
      var bp = g2p(boat.x, boat.y);
      drawBoat(c, bp.x, bp.y, Math.max(0.85, s * 1.05), tt, boat.col, boat.glow, boat.hop, boat.face);
      if (boat.numT > 0 && boat.num >= 0) {
        var a2 = Math.min(1, boat.numT / 0.25), ny = bp.y - 58 * s - (0.55 - boat.numT) * 30 * s;
        c.fillStyle = rgba(COL[boat.num], 0.95 * a2); circ(c, bp.x, ny, 17 * s); c.fill();
        c.strokeStyle = "rgba(255,255,255," + a2 + ")"; c.lineWidth = 3 * s; circ(c, bp.x, ny, 17 * s); c.stroke();
        c.fillStyle = "rgba(255,255,255," + a2 + ")"; c.font = "bold " + Math.round(20 * s) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(boat.num + 1), bp.x, ny + 1);
      }
      // flying drops
      flyers.forEach(function (fl) { var pp = g2p(fl.gx, fl.gy), t = fl.t, x = fl.sx + (pp.x - fl.sx) * t, y = fl.sy + (pp.y - fl.sy) * t - Math.sin(t * Math.PI) * 60 * s; c.fillStyle = COL[fl.k]; circ(c, x, y, 9 * s); c.fill(); c.fillStyle = "rgba(255,255,255,0.6)"; circ(c, x - 3 * s, y - 3 * s, 3 * s); c.fill(); });
      // shelf + pots
      c.fillStyle = "#7a4e26"; c.fillRect(0, H - L.potH * 0.22, W, L.potH * 0.22); c.fillStyle = "#a8743f"; c.fillRect(0, H - L.potH * 0.22, W, 5 * s);
      for (i = 0; i < 7; i++) drawPot(c, pots[i].x, pots[i].y, L.potR, i, pots[i].glow, pots[i].sq, tt);
      parts.forEach(function (o) { c.fillStyle = rgba(o.col, clamp(o.life, 0, 1)); circ(c, o.x, o.y, o.r); c.fill(); });
      // hints
      if (!started || idle > 8) {
        var hi = Math.floor(tt / 1.6) % 7, hp = pots[hi], pulse = 0.5 + 0.5 * Math.sin(tt * 6);
        c.strokeStyle = "rgba(255,255,255," + (0.5 + 0.5 * pulse) + ")"; c.lineWidth = 4 * s; circ(c, hp.x, hp.y, L.potR * (1.2 + 0.15 * pulse)); c.stroke();
        if (!started) { c.fillStyle = "rgba(60,40,20,0.75)"; c.font = "bold " + Math.round(28 * s) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Tap an ink!", W / 2, P.y + P.h * 0.12); }
      }
    }
    function loop(ts) {
      if (!running) return;
      var t = ts / 1000, dt = Math.min(0.033, lastT ? t - lastT : 0.016); lastT = t;
      update(dt); draw(); raf = requestAnimationFrame(loop);
    }
    function potAt(x, y) {
      if (y < L.pond.y + L.pond.h + 4 * L.s) return -1;
      return clamp(Math.floor(x / L.colW), 0, 6);
    }
    function boatHit(x, y) { var bp = g2p(boat.x, boat.y); return Math.hypot(x - bp.x, y - (bp.y - 8 * L.s)) < 46 * L.s; }
    function pour(i) {
      pots[i].glow = 1; pots[i].sq = 1;
      var gx = clamp((pots[i].x - L.pond.x) / L.cs - 0.5 + (Math.random() - 0.5) * 6, 5, NX - 6);
      var gy = NY * (0.35 + Math.random() * 0.45);
      flyers.push({ sx: pots[i].x, sy: pots[i].y - L.potR, gx: gx, gy: gy, k: i, t: 0 });
      burst(pots[i].x, pots[i].y - L.potR, i, 8, 160);
      sayTap(i);
    }
    return {
      start: function () { resize(); running = true; lastT = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
      stop: function () { running = false; cancelAnimationFrame(raf); ptr = null; },
      reset: function () { resize(); seed(); boat.ang = 0; boat.x = NX * 0.83; boat.y = NY * 0.5; prints = []; printing = null; heard = {}; taps = 0; sung = 0; finales = 0; lastFinale = -99; cyc = 0; started = false; idle = 0; pending = []; lastBeat = -1; clearing = 0; fallback = 0; },
      resize: resize,
      down: function (x, y) {
        var pi = potAt(x, y);
        if (pi >= 0) { pour(pi); ptr = null; return { pot: pi }; }
        if (boatHit(x, y)) {
          var d = underBoat();
          if (d < 0) { d = cyc; cyc = (cyc + 1) % 7; addDrop(boat.x, boat.y + 1, d, false); }
          boatSings(d); sayTap(d); ptr = null; return { boat: d };
        }
        if (inPond(x, y)) {
          var g = p2g(x, y), k = cyc; cyc = (cyc + 1) % 7;
          addDrop(clamp(g.x, 2, NX - 3), clamp(g.y, 2, NY - 3), k, false);
          var pp = { x: x, y: y }; burst(pp.x, pp.y, k, 10, 200);
          sayTap(k);
          ptr = { x: x, y: y, sx: x, sy: y, t: nowS(), stir: false, dvx: 0, dvy: 0 };
          return { water: k };
        }
        return null;
      },
      move: function (x, y) {
        if (!ptr) return;
        var t = nowS(), dtm = Math.max(0.008, t - ptr.t);
        if (!ptr.stir && Math.hypot(x - ptr.sx, y - ptr.sy) > 10) ptr.stir = true;
        if (ptr.stir) { idle = 0; ptr.dvx = clamp((x - ptr.x) / L.cs / dtm, -60, 60); ptr.dvy = clamp((y - ptr.y) / L.csy / dtm, -60, 60); }
        ptr.x = clamp(x, L.pond.x, L.pond.x + L.pond.w); ptr.y = clamp(y, L.pond.y, L.pond.y + L.pond.h); ptr.t = t;
      },
      up: function () { ptr = null; },
      potPoint: function (i) { return { x: pots[i].x, y: pots[i].y }; },
      boatPoint: function () { var p = g2p(boat.x, boat.y); return { x: p.x, y: p.y - 6 * L.s }; },
      pondPoint: function (fx, fy) { return { x: L.pond.x + L.pond.w * fx, y: L.pond.y + L.pond.h * fy }; },
      state: function () { return { grid: [NX, NY], taps: taps, sung: sung, finales: finales, prints: prints.length, printing: !!printing, under: underBoat(), lastDeg: lastDeg, heard: Object.keys(heard).map(Number).sort(), poured: poured, boat: [+boat.x.toFixed(1), +boat.y.toFixed(1)], W: W, H: H }; }
    };
  }
  window.InkSea = { create: create, preview: preview };
})();
