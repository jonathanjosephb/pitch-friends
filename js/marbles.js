/* Chalkboard Marbles (24th mode): a MARBLE RUN the child draws. A dark green school chalkboard, seven big bells along the bottom (notes 1 to 7,
   jj's recordings). On the shared 96 BPM beat (clock from app.js) a marble drops from a chalk funnel every second beat. Drag a finger to
   draw a chalk ramp anywhere: marbles roll along it (real gravity, bounce and friction) and the bell they land in rings, snapped to the
   next eighth of the groove. Tap the sky to drop a marble right there, tap a bell to ring it now. All seven bells ringing within a
   little while = finale. Only drawing and physics live here; app.js plays the recordings on the audio clock. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  function now() { return performance.now() / 1000; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function jit(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; }
  var PRESETS = [[[0.06, 0.26], [0.44, 0.38]], [[0.94, 0.4], [0.52, 0.52]], [[0.06, 0.56], [0.38, 0.68]], [[0.94, 0.62], [0.66, 0.72]]];

  function chalk(c, pts, color, w, seed, alpha) {
    if (pts.length < 2) return;
    for (var p = 0; p < 3; p++) {
      c.strokeStyle = p === 0 ? rgba(color, alpha) : "rgba(255,255,255," + (alpha * 0.35) + ")";
      c.lineWidth = p === 0 ? w : w * 0.35; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var x = pts[i][0] + (p ? jit(i + p * 7, seed) * w * 0.5 : 0), y = pts[i][1] + (p ? jit(i + p * 3, seed + 1) * w * 0.5 : 0);
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke();
    }
  }
  function drawBoard(c, W, H, smudges) {
    var bg = c.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1f4a40"); bg.addColorStop(1, "#143229");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    smudges.forEach(function (s) { c.fillStyle = "rgba(230,245,235," + s[3] + ")"; c.beginPath(); c.ellipse(s[0] * W, s[1] * H, s[2] * W, s[2] * W * 0.4, s[4], 0, TAU); c.fill(); });
    c.strokeStyle = "#8a5a2b"; c.lineWidth = 12; c.strokeRect(6, 6, W - 12, H - 12);
    c.strokeStyle = "#c58a4a"; c.lineWidth = 3; c.strokeRect(12, 12, W - 24, H - 24);
  }
  function drawBell(c, x, y, w, h, i, glow, tt) {
    var col = COL[i], br = BRIGHT[i], k = 1 + glow * 0.08;
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2);
    if (glow > 0.02) { var gl = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w * 0.9); gl.addColorStop(0, rgba(br, 0.7 * glow)); gl.addColorStop(1, rgba(br, 0)); c.fillStyle = gl; c.fillRect(-w, -h, w * 3, h * 3); }
    c.fillStyle = rgba(col, 0.9); rr(c, 0, 0, w, h, w * 0.18); c.fill();
    c.fillStyle = "rgba(255,255,255," + (0.12 + glow * 0.5) + ")"; rr(c, 0, 0, w, h, w * 0.18); c.fill();
    var sw = Math.sin(tt * 30) * glow * 0.2;
    c.save(); c.translate(w / 2, h * 0.42); c.rotate(sw);
    c.fillStyle = "rgba(255,250,235,0.92)"; c.beginPath(); c.moveTo(-w * 0.3, h * 0.2); c.quadraticCurveTo(-w * 0.3, -h * 0.28, 0, -h * 0.28); c.quadraticCurveTo(w * 0.3, -h * 0.28, w * 0.3, h * 0.2); c.closePath(); c.fill();
    c.fillRect(-w * 0.36, h * 0.17, w * 0.72, h * 0.07);
    c.fillStyle = col; circ(c, 0, h * 0.3, w * 0.07); c.fill();
    c.restore();
    c.fillStyle = "#fff"; c.font = "bold " + Math.round(Math.min(w * 0.3, h * 0.3)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(i + 1), w / 2, h * 0.84);
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 3; rr(c, 1, 1, w - 2, h - 2, w * 0.18); c.stroke();
    c.restore();
  }
  function marbleDraw(c, x, y, r, hue) {
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, BRIGHT[hue]); g.addColorStop(1, COL[hue]);
    c.fillStyle = g; circ(c, x, y, r); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2; circ(c, x, y, r); c.stroke();
  }
  function smudgeSet() { var a = []; for (var i = 0; i < 14; i++) a.push([Math.abs(jit(i, 3) * 2), Math.abs(jit(i, 5) * 2), 0.05 + Math.abs(jit(i, 9)) * 0.2, 0.025 + Math.abs(jit(i, 11)) * 0.04, jit(i, 13) * 3]); return a; }

  function preview(cv) {
    var r = cv.getBoundingClientRect(), W = Math.max(40, Math.round(r.width || 200)), H = Math.max(30, Math.round(r.height || 84)), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d;
    var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    drawBoard(c, W, H, smudgeSet());
    chalk(c, [[W * 0.08, H * 0.2], [W * 0.5, H * 0.45]], "#ffffff", 4, 1, 0.9);
    chalk(c, [[W * 0.92, H * 0.35], [W * 0.55, H * 0.55]], "#ffe45c", 4, 2, 0.9);
    marbleDraw(c, W * 0.34, H * 0.22, 6, 0); marbleDraw(c, W * 0.7, H * 0.38, 6, 4);
    var bw = W / 7; for (var i = 0; i < 7; i++) { c.fillStyle = rgba(COL[i], 0.9); rr(c, i * bw + 2, H * 0.72, bw - 4, H * 0.24, 4); c.fill(); }
  }

  function create(cv, opt) {
    var c = cv.getContext("2d");
    var W = 800, H = 600, g = null, running = false, raf = 0, lastT = 0, lastK = -1, smudges = smudgeSet();
    var lines = [], marbles = [], parts = [], glow = [0, 0, 0, 0, 0, 0, 0], hitAt = {}, dn = null, rings = 0, drops = 0, finales = 0, tt = 0;

    function resize() {
      var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(200, r.width || 800); H = Math.max(200, r.height || 600);
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
      var s = Math.min(W, H) / 400;
      g = { s: s, r: 13 * s, lw: 7 * s, bt: H * 0.8, jw: W / 7, grav: 1000 * s };
    }
    function reset() {
      lines = PRESETS.map(function (p, i) { return { pts: p, perm: true, born: 0, seed: i + 1, col: i % 2 ? "#ffe45c" : "#ffffff" }; });
      marbles = []; parts = []; glow = [0, 0, 0, 0, 0, 0, 0]; hitAt = {}; dn = null; lastK = -1; rings = 0; drops = 0;
    }
    function px(l) { return l.pts.map(function (p) { return [p[0] * W, p[1] * H]; }); }
    function spoutX(k) { var u = ((k / 2) * 0.37 + 0.13) % 2; return W * (0.1 + 0.8 * Math.abs(u - 1)); }
    function drop(x, y) {
      if (marbles.length >= 22) marbles.shift();
      marbles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 30 * g.s, vy: 0, hue: Math.floor(Math.random() * 7), tr: [], age: 0 });
      drops++;
    }
    function ring(i, quant) {
      glow[i] = 1; rings++;
      for (var n = 0; n < 8; n++) parts.push({ x: (i + 0.5) * g.jw, y: g.bt, vx: (Math.random() - 0.5) * 240 * g.s, vy: -Math.random() * 300 * g.s, life: 1, col: BRIGHT[i], r: (2 + Math.random() * 3) * g.s });
      if (opt.onSing) opt.onSing(i, quant);
      hitAt[i] = now();
      var all = true, t = now();
      for (var j = 0; j < 7; j++) if (hitAt[j] == null || t - hitAt[j] > 14) all = false;
      if (all) { hitAt = {}; finales++; for (var q = 0; q < 70; q++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 60, vy: 120 * g.s + Math.random() * 200 * g.s, life: 2.5, col: BRIGHT[q % 7], r: (3 + Math.random() * 4) * g.s }); if (opt.onFinale) opt.onFinale(); }
    }
    function physics(dt) {
      var segs = [];
      lines.forEach(function (l) { var a = l.perm ? 1 : Math.max(0, 1 - Math.max(0, (now() - l.born - 22)) / 4); if (a <= 0) return; var p = px(l); for (var i = 0; i + 1 < p.length; i++) segs.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]); });
      var n = 3, h = dt / n, R = g.r + g.lw / 2;
      for (var m = marbles.length - 1; m >= 0; m--) {
        var b = marbles[m], dead = false;
        b.age += dt;
        for (var st = 0; st < n && !dead; st++) {
          b.vy += g.grav * h; b.x += b.vx * h; b.y += b.vy * h;
          if (b.x < g.r + 14) { b.x = g.r + 14; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > W - g.r - 14) { b.x = W - g.r - 14; b.vx = -Math.abs(b.vx) * 0.6; }
          for (var k = 0; k < segs.length; k++) {
            var s = segs[k], dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy || 1;
            var u = Math.max(0, Math.min(1, ((b.x - s[0]) * dx + (b.y - s[1]) * dy) / L2)), qx = s[0] + dx * u, qy = s[1] + dy * u;
            var ex = b.x - qx, ey = b.y - qy, d = Math.sqrt(ex * ex + ey * ey);
            if (d < R) {
              if (d < 0.001) { ex = 0; ey = -1; d = 1; }
              var nx = ex / d, ny = ey / d; b.x = qx + nx * R; b.y = qy + ny * R;
              var vn = b.vx * nx + b.vy * ny;
              if (vn < 0) { b.vx -= (1 + 0.5) * vn * nx; b.vy -= (1 + 0.5) * vn * ny; b.vx *= 0.995; b.vy *= 0.995; }
            }
          }
          if (b.y + g.r > g.bt) { ring(Math.max(0, Math.min(6, Math.floor(b.x / g.jw))), true); dead = true; }
        }
        if (b.age > 16) dead = true;
        if (dead) marbles.splice(m, 1); else { b.tr.push([b.x, b.y]); if (b.tr.length > 7) b.tr.shift(); }
      }
    }
    function update(dt) {
      tt += dt;
      var cl = opt.clock && opt.clock();
      if (cl && cl.t0 != null) {
        var k = Math.floor((cl.now - cl.t0) / cl.step);
        if (lastK < 0) lastK = k - 1;
        if (k > lastK) { if (k % 2 === 0) drop(spoutX(k), g.r * 2); lastK = k; }
      }
      physics(dt);
      for (var i = 0; i < 7; i++) glow[i] = Math.max(0, glow[i] - dt * 2.2);
      for (var p = parts.length - 1; p >= 0; p--) { var q = parts[p]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * g.s * dt; q.life -= dt * 1.4; if (q.life <= 0) parts.splice(p, 1); }
      lines = lines.filter(function (l) { return l.perm || now() - l.born < 26; });
    }
    function draw() {
      drawBoard(c, W, H, smudges);
      var t = now();
      lines.forEach(function (l) { var a = l.perm ? 0.95 : Math.max(0, Math.min(0.95, 0.95 - Math.max(0, t - l.born - 22) / 4 * 0.95)); chalk(c, px(l), l.col, g.lw, l.seed, a); });
      if (dn && dn.drawing) chalk(c, dn.pts, "#ffffff", g.lw, 99, 0.95);
      var sx = lastK >= 0 ? spoutX(lastK % 2 === 0 ? lastK + 2 : lastK + 1) : W / 2;
      c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.moveTo(sx - 26 * g.s, 16); c.lineTo(sx + 26 * g.s, 16); c.lineTo(sx + 9 * g.s, 16 + 30 * g.s); c.lineTo(sx - 9 * g.s, 16 + 30 * g.s); c.closePath(); c.fill();
      marbles.forEach(function (b) {
        b.tr.forEach(function (p, i) { c.fillStyle = rgba(BRIGHT[b.hue], 0.05 + i * 0.03); circ(c, p[0], p[1], g.r * (0.4 + i * 0.07)); c.fill(); });
        marbleDraw(c, b.x, b.y, g.r, b.hue);
      });
      var bh = H - g.bt - 18;
      for (var i = 0; i < 7; i++) drawBell(c, i * g.jw + 5, g.bt, g.jw - 10, bh, i, glow[i], t);
      parts.forEach(function (q) { c.fillStyle = rgba(q.col, Math.max(0, Math.min(1, q.life))); circ(c, q.x, q.y, q.r); c.fill(); });
    }
    function loop(ts) {
      if (!running) return;
      var t = ts / 1000, dt = Math.min(0.033, lastT ? t - lastT : 0.016); lastT = t;
      update(dt); draw(); raf = requestAnimationFrame(loop);
    }
    function bellAt(x, y) { return y > g.bt ? Math.max(0, Math.min(6, Math.floor(x / g.jw))) : -1; }
    return {
      start: function () { resize(); running = true; lastT = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
      stop: function () { running = false; cancelAnimationFrame(raf); },
      reset: function () { resize(); reset(); },
      resize: resize,
      down: function (x, y) {
        var b = bellAt(x, y);
        if (b >= 0) { glow[b] = 1; rings++; if (opt.onSing) opt.onSing(b, false); dn = null; return; }
        dn = { pts: [[x, y]], len: 0, drawing: false };
      },
      move: function (x, y) {
        if (!dn) return;
        var l = dn.pts[dn.pts.length - 1], d = Math.hypot(x - l[0], y - l[1]);
        if (d >= 10 * g.s) { dn.len += d; dn.pts.push([x, Math.min(y, g.bt - 6)]); if (dn.len > 18 * g.s) dn.drawing = true; }
      },
      up: function () {
        if (!dn) return;
        if (dn.drawing && dn.pts.length > 1) {
          var norm = dn.pts.map(function (p) { return [p[0] / W, p[1] / H]; });
          var tmp = lines.filter(function (l) { return !l.perm; });
          if (tmp.length >= 8) lines.splice(lines.indexOf(tmp[0]), 1);
          lines.push({ pts: norm, perm: false, born: now(), seed: Math.floor(Math.random() * 90) + 5, col: ["#ffffff", "#ffe45c", "#8fe3ff", "#ffb3d9"][lines.length % 4] });
        } else drop(dn.pts[0][0], Math.max(g.r * 2, dn.pts[0][1]));
        dn = null;
      },
      bellPoint: function (i) { return { x: (i + 0.5) * g.jw, y: g.bt + (H - g.bt) * 0.5 }; },
      state: function () { return { marbles: marbles.length, lines: lines.length, rings: rings, drops: drops, finales: finales, hit: Object.keys(hitAt).length, W: W, H: H }; }
    };
  }
  window.ChalkMarbles = { create: create, preview: preview };
})();
