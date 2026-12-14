/* Swing Lights (25th mode): a PENDULUM WAVE. Seven glowing crystal pendulums hang from a brass beam in a moonlit clock tower, notes 1 to 7 (jj's
   recordings, the lowest note hangs on the longest string). Their swings are tuned like a real pendulum wave: in one 24-beat cycle
   (15 s of the shared 96 BPM groove) pendulum n swings 5+n times, so they drift apart into snakes, braids and waves and then snap back
   into a line. Every time a pendulum swings through the bottom it sings its note (snapped to the next eighth of the groove). Tap a
   crystal (or its brass pad) to sing it and set it swinging; tap the wall to start the whole wave. Motion is computed from the audio
   clock, so the picture and the music are the same thing. Only drawing and motion live here; app.js plays the recordings. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2, CYCLE = 15, SWINGS = [5, 6, 7, 8, 9, 10, 11];
  function now() { return performance.now() / 1000; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function jit(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; }
  function star(c, x, y, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }

  function drawRoom(c, W, H, tt) {
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1b1647"); bg.addColorStop(0.6, "#2c2466"); bg.addColorStop(1, "#3a2b5e");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H * 0.5, R = Math.min(W, H) * 0.42;
    c.strokeStyle = "rgba(255,230,160,0.10)"; c.lineWidth = Math.max(3, R * 0.04); circ(c, cx, cy, R); c.stroke();
    for (var h = 0; h < 12; h++) { var a = h / 12 * TAU; c.fillStyle = "rgba(255,230,160,0.12)"; circ(c, cx + Math.sin(a) * R * 0.86, cy - Math.cos(a) * R * 0.86, R * 0.035); c.fill(); }
    var am = (tt / 60) * TAU, ah = (tt / 720) * TAU;
    c.strokeStyle = "rgba(255,230,160,0.10)"; c.lineCap = "round"; c.lineWidth = R * 0.05;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(am) * R * 0.75, cy - Math.cos(am) * R * 0.75); c.stroke();
    c.lineWidth = R * 0.07; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ah) * R * 0.45, cy - Math.cos(ah) * R * 0.45); c.stroke();
    for (var s = 0; s < 26; s++) { var tw = 0.25 + 0.2 * Math.sin(tt * 2 + s * 2.1); c.fillStyle = "rgba(255,255,255," + tw + ")"; circ(c, Math.abs(jit(s, 1) * 2) * W, Math.abs(jit(s, 2) * 2) * H * 0.5, 1.2 + Math.abs(jit(s, 3)) * 2); c.fill(); }
  }
  function drawBob(c, x, y, r, i, glow, tt) {
    var col = COL[i], br = BRIGHT[i];
    var gl = c.createRadialGradient(x, y, r * 0.3, x, y, r * (2.2 + glow * 1.4));
    gl.addColorStop(0, rgba(br, 0.45 + 0.4 * glow)); gl.addColorStop(1, rgba(br, 0));
    c.fillStyle = gl; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    c.save(); c.translate(x, y);
    c.fillStyle = col; c.beginPath(); c.moveTo(0, -r * 1.05); c.lineTo(r * 0.92, -r * 0.1); c.lineTo(0, r * 1.15); c.lineTo(-r * 0.92, -r * 0.1); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255," + (0.25 + glow * 0.5) + ")"; c.beginPath(); c.moveTo(0, -r * 1.05); c.lineTo(r * 0.92, -r * 0.1); c.lineTo(0, -r * 0.1); c.closePath(); c.fill();
    c.fillStyle = rgba(br, 0.85); c.beginPath(); c.moveTo(-r * 0.92, -r * 0.1); c.lineTo(0, -r * 0.1); c.lineTo(0, r * 1.15); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -r * 1.05); c.lineTo(r * 0.92, -r * 0.1); c.lineTo(0, r * 1.15); c.lineTo(-r * 0.92, -r * 0.1); c.closePath(); c.stroke();
    c.fillStyle = "#fff"; c.font = "bold " + Math.round(r * 0.8) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), 0, r * 0.1);
    c.restore();
  }

  function preview(cv) {
    var r = cv.getBoundingClientRect(), W = Math.max(40, Math.round(r.width || 200)), H = Math.max(30, Math.round(r.height || 84)), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d;
    var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    drawRoom(c, W, H, 5);
    c.fillStyle = "#c58a4a"; c.fillRect(0, 2, W, 5);
    var pts = [];
    for (var i = 0; i < 7; i++) {
      var px = (i + 0.5) * W / 7, L = H * (0.8 - i * 0.07), a = Math.sin(i * 0.9 + 0.5) * 0.45, bx = px + Math.sin(a) * L, by = 7 + Math.cos(a) * L;
      c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(px, 7); c.lineTo(bx, by); c.stroke(); pts.push([bx, by]);
    }
    c.strokeStyle = "rgba(255,230,160,0.7)"; c.lineWidth = 2; c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
    pts.forEach(function (p, i) { drawBob(c, p[0], p[1], Math.min(9, W / 24), i, 0, 0); });
  }

  function create(cv, opt) {
    var c = cv.getContext("2d");
    var W = 800, H = 600, g = null, running = false, raf = 0, lastT = 0, tt = 0, parts = [], pens = [], hitAt = {}, rings = 0, finales = 0, taps = 0, lastTg = null, fallback = 0;
    function resize() {
      var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(200, r.width || 800); H = Math.max(200, r.height || 600);
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
      var s = Math.min(W, H) / 400, jw = W / 7;
      g = { s: s, jw: jw, py: H * 0.1, padY: H * 0.86, rb: Math.max(24 * s, Math.min(jw * 0.36, H * 0.07)) };
      var maxL = Math.min(H * 0.6, H * 0.86 - g.py - g.rb * 1.4 - 6);
      for (var i = 0; i < 7; i++) {
        var ratio = SWINGS[0] / SWINGS[i];
        var L = maxL * (0.25 + 0.75 * ratio * ratio);
        var amp = Math.min(0.42, Math.asin(Math.min(0.99, Math.max(jw * 0.18, jw * 0.5 - g.rb * 1.1) / L)));
        if (!pens[i]) pens[i] = { amp: 0, target: 0, tr: [], glow: 0, prev: 0, x: 0, y: 0, th: 0 };
        pens[i].L = L; pens[i].A = amp; pens[i].px = (i + 0.5) * jw;
      }
    }
    function reset() {
      parts = []; hitAt = {}; rings = 0; finales = 0; taps = 0; lastTg = null;
      pens.forEach(function (p, i) { p.amp = [0, 2, 4].indexOf(i) >= 0 ? 1 : 0; p.tr = []; p.glow = 0; p.prev = null; });
    }
    function tgNow() {
      var cl = opt.clock && opt.clock();
      if (cl && cl.t0 != null) { fallback = 0; return cl.now - cl.t0; }
      return null;
    }
    function ring(i, quant) {
      var p = pens[i]; p.glow = 1; rings++;
      for (var n = 0; n < 10; n++) parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 240 * g.s, vy: (Math.random() - 0.8) * 260 * g.s, life: 1, col: BRIGHT[i], r: (2 + Math.random() * 3) * g.s });
      if (opt.onSing) opt.onSing(i, quant);
      hitAt[i] = now();
      var all = true, t = now();
      for (var j = 0; j < 7; j++) if (hitAt[j] == null || t - hitAt[j] > 14) all = false;
      if (all) { hitAt = {}; finales++; for (var q = 0; q < 70; q++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 60, vy: 120 * g.s + Math.random() * 200 * g.s, life: 2.5, col: BRIGHT[q % 7], r: (3 + Math.random() * 4) * g.s }); if (opt.onFinale) opt.onFinale(); }
    }
    function theta(i, tg) { var p = pens[i]; return p.amp * p.A * Math.cos(TAU * SWINGS[i] / CYCLE * tg); }
    function update(dt) {
      tt += dt;
      var tg = tgNow();
      if (tg == null) { fallback += dt; tg = fallback; }
      for (var i = 0; i < 7; i++) {
        var p = pens[i];
        if (p.amp > 0) p.amp = Math.max(0, p.amp - dt / 60);
        if (p.amp < 0.12) p.amp = 0;
        var th = theta(i, tg);
        p.th = th; p.x = p.px + Math.sin(th) * p.L; p.y = g.py + Math.cos(th) * p.L;
        if (p.amp > 0) {
          var ph = Math.cos(TAU * SWINGS[i] / CYCLE * tg), sl = -Math.sin(TAU * SWINGS[i] / CYCLE * tg);
          var s2 = ph * (sl > 0 ? 1 : -1);
          if (p.prevPh != null && p.prevPh * ph <= 0 && p.prevPh !== ph && sl > 0) ring(i, true);
          p.prevPh = ph; p.prevSl = sl; p.prev = 1;
        } else { p.prev = null; p.prevPh = null; }
        p.glow = Math.max(0, p.glow - dt * 2.2);
        p.tr.push([p.x, p.y]); if (p.tr.length > 14) p.tr.shift();
      }
      for (var q = parts.length - 1; q >= 0; q--) { var o = parts[q]; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 500 * g.s * dt; o.life -= dt * 1.4; if (o.life <= 0) parts.splice(q, 1); }
    }
    function draw() {
      drawRoom(c, W, H, tt);
      c.fillStyle = "#6a4420"; c.fillRect(0, g.py - 22 * g.s, W, 22 * g.s);
      c.fillStyle = "#c58a4a"; c.fillRect(0, g.py - 22 * g.s, W, 7 * g.s);
      var i, p;
      var swinging = [];
      for (i = 0; i < 7; i++) {
        p = pens[i];
        c.fillStyle = "#e8c27a"; circ(c, p.px, g.py, 6 * g.s); c.fill();
        if (p.amp > 0) {
          for (var k = 0; k < p.tr.length; k++) { c.fillStyle = rgba(BRIGHT[i], 0.03 + k * 0.012); circ(c, p.tr[k][0], p.tr[k][1], g.rb * (0.35 + k * 0.04)); c.fill(); }
          swinging.push([p.x, p.y]);
        }
      }
      if (swinging.length > 1) {
        c.strokeStyle = "rgba(255,235,170,0.55)"; c.lineWidth = 3 * g.s; c.lineJoin = "round"; c.beginPath();
        swinging.forEach(function (q, n) { if (n) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke();
      }
      for (i = 0; i < 7; i++) {
        p = pens[i];
        c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 2 * g.s; c.beginPath(); c.moveTo(p.px, g.py); c.lineTo(p.x, p.y - g.rb * 0.9); c.stroke();
        drawBob(c, p.x, p.y, g.rb, i, p.glow, tt);
        var pw = g.jw - 10, ph2 = H - g.padY - 14, k2 = 1 + p.glow * 0.07;
        c.save(); c.translate(i * g.jw + 5 + pw / 2, g.padY + ph2 / 2); c.scale(k2, k2);
        c.fillStyle = rgba(COL[i], 0.55 + p.glow * 0.4); rr(c, -pw / 2, -ph2 / 2, pw, ph2, 14 * g.s); c.fill();
        c.strokeStyle = "#e8c27a"; c.lineWidth = 3; rr(c, -pw / 2, -ph2 / 2, pw, ph2, 14 * g.s); c.stroke();
        c.fillStyle = "#fff"; c.font = "bold " + Math.round(Math.min(pw * 0.4, ph2 * 0.55)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), 0, 2);
        c.restore();
      }
      parts.forEach(function (o) { c.fillStyle = rgba(o.col, Math.max(0, Math.min(1, o.life))); circ(c, o.x, o.y, o.r); c.fill(); });
      var anyOn = pens.some(function (q) { return q.amp > 0; });
      if (!anyOn) { c.fillStyle = "rgba(255,255,255," + (0.6 + 0.3 * Math.sin(tt * 4)) + ")"; c.font = "bold " + Math.round(34 * g.s) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Tap a light!", W / 2, H * 0.4); }
    }
    function loop(ts) {
      if (!running) return;
      var t = ts / 1000, dt = Math.min(0.033, lastT ? t - lastT : 0.016); lastT = t;
      update(dt); draw(); raf = requestAnimationFrame(loop);
    }
    function hit(x, y) {
      var best = -1, bd = 1e9;
      for (var i = 0; i < 7; i++) { var p = pens[i], d = Math.hypot(x - p.x, y - p.y); if (d < g.rb * 1.7 && d < bd) { bd = d; best = i; } }
      if (best < 0 && y > g.padY) best = Math.max(0, Math.min(6, Math.floor(x / g.jw)));
      return best;
    }
    return {
      start: function () { resize(); running = true; lastT = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
      stop: function () { running = false; cancelAnimationFrame(raf); },
      reset: function () { resize(); reset(); },
      resize: resize,
      down: function (x, y) {
        taps++;
        var b = hit(x, y);
        if (b >= 0) { pens[b].amp = 1; pens[b].prevPh = null; pens[b].glow = 1; rings++; hitAt[b] = now(); if (opt.onSing) opt.onSing(b, false); return; }
        for (var i = 0; i < 7; i++) { pens[i].amp = 1; pens[i].prevPh = null; }
        for (var q = 0; q < 24; q++) parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 300 * g.s, vy: (Math.random() - 0.5) * 300 * g.s, life: 1, col: BRIGHT[q % 7], r: (2 + Math.random() * 3) * g.s });
      },
      move: function () {}, up: function () {},
      bobPoint: function (i) { return { x: pens[i].x, y: pens[i].y }; },
      padPoint: function (i) { return { x: (i + 0.5) * g.jw, y: g.padY + (H - g.padY) / 2 }; },
      state: function () { return { swinging: pens.filter(function (p) { return p.amp > 0; }).length, rings: rings, finales: finales, taps: taps, hit: Object.keys(hitAt).length, W: W, H: H, th: pens.map(function (p) { return +(p.th || 0).toFixed(2); }) }; }
    };
  }
  window.SwingLights = { create: create, preview: preview };
})();
