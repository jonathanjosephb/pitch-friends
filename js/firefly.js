/* Firefly Lantern (23rd mode): a SWARM you steer with light. Seven glass jars along the bottom each hold a little flock of fireflies
   in one of jj's seven note colours. Tap a jar: the flock pours out, sings its note at once and starts to follow Lumi, the
   paper lantern. Drag anywhere to move Lumi; her circle of light is the stage. Every beat (shared 96 BPM beat) the flocks
   inside the light take turns, clockwise round Lumi, and the flock whose turn it is flares and sings. Each flock swirls on its own
   orbit, so the order drifts and the tune keeps changing as the child moves the light. Tap a flock to hear it, tap its jar to
   send it home. All seven in the light for a while: a rainbow finale sings 1 to 7. Only drawing and swarm physics live here;
   app.js plays jj's recordings on the audio clock. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  var NB = 12;
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function now() { return performance.now() / 1000; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var sprites = null;
  function getSprites() {
    if (sprites) return sprites;
    sprites = BRIGHT.map(function (col) {
      var cv = document.createElement("canvas"); cv.width = cv.height = 64;
      var c = cv.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, rgba(col, 0.95)); g.addColorStop(0.5, rgba(col, 0.3)); g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
      return cv;
    });
    return sprites;
  }

  function geom(W, H) {
    var jw = W / 7, top = H * 0.8;
    var g = { W: W, H: H, jw: jw, jt: top, jh: H * 0.19, R: Math.min(W, H) * 0.3, s: Math.min(W, H) / 400, jars: [] };
    for (var i = 0; i < 7; i++) g.jars.push({ x: (i + 0.5) * jw, y: top + H * 0.105, w: jw * 0.86, h: H * 0.17 });
    return g;
  }

  function drawBg(c, g, t, stars) {
    var W = g.W, H = g.H;
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#050b26"); bg.addColorStop(0.55, "#10304a"); bg.addColorStop(0.75, "#16442f"); bg.addColorStop(1, "#0a2418");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    stars.forEach(function (s) { c.fillStyle = "rgba(255,255,255," + (0.3 + 0.35 * Math.sin(t * 1.4 + s[3])) + ")"; circ(c, s[0] * W, s[1] * H * 0.5, s[2]); c.fill(); });
    var mx = W * 0.16, my = H * 0.11, mr = Math.min(W, H) * 0.06;
    var gl = c.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
    gl.addColorStop(0, "rgba(255,244,190,0.3)"); gl.addColorStop(1, "rgba(255,244,190,0)");
    c.fillStyle = gl; c.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    c.fillStyle = "#fff4c2"; circ(c, mx, my, mr); c.fill();
    c.fillStyle = "#0b1b3c"; circ(c, mx + mr * 0.45, my - mr * 0.12, mr * 0.88); c.fill();
    c.fillStyle = "#0c2a2c";
    c.beginPath(); c.moveTo(0, H * 0.74);
    for (var x = 0; x <= W; x += 12) c.lineTo(x, H * 0.66 + Math.sin(x * 0.012 + 1) * H * 0.04 + Math.sin(x * 0.03) * H * 0.012);
    c.lineTo(W, H * 0.8); c.lineTo(0, H * 0.8); c.closePath(); c.fill();
    c.fillStyle = "#0f3a26";
    c.beginPath(); c.moveTo(0, H * 0.8);
    for (var x2 = 0; x2 <= W; x2 += 12) c.lineTo(x2, H * 0.73 + Math.sin(x2 * 0.02 + 3) * H * 0.025);
    c.lineTo(W, H * 0.82); c.lineTo(0, H * 0.82); c.closePath(); c.fill();
  }
  function grass(c, g, t) {
    c.strokeStyle = "#1c6a3b"; c.lineWidth = 3; c.lineCap = "round";
    for (var i = 0; i < 26; i++) {
      var x = (i + 0.3) * g.W / 26, base = g.H * 0.8 + 2, h = g.H * (0.04 + 0.03 * ((i * 7) % 5) / 4), sw = Math.sin(t * 1.2 + i) * 6;
      c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + sw * 0.4, base - h * 0.5, x + sw, base - h); c.stroke();
    }
  }
  function drawJar(c, g, i, f, t, hint) {
    var j = g.jars[i], x = j.x - j.w / 2, y = j.y - j.h / 2, col = COL[i], br = BRIGHT[i];
    if (!f.out) { var gl = c.createRadialGradient(j.x, j.y, 2, j.x, j.y, j.w * 0.8); gl.addColorStop(0, rgba(br, 0.32)); gl.addColorStop(1, rgba(br, 0)); c.fillStyle = gl; c.fillRect(j.x - j.w, j.y - j.w, j.w * 2, j.w * 2); }
    c.fillStyle = "rgba(210,240,255," + (f.out ? 0.05 : 0.12) + ")"; rr(c, x, y, j.w, j.h, j.w * 0.2); c.fill();
    c.strokeStyle = hint ? "rgba(255,240,150," + (0.6 + 0.4 * Math.sin(t * 7)) + ")" : "rgba(220,245,255," + (f.out ? 0.3 : 0.6) + ")";
    c.lineWidth = hint ? 5 : 3; rr(c, x, y, j.w, j.h, j.w * 0.2); c.stroke();
    c.fillStyle = col; rr(c, x + j.w * 0.12, y - j.h * 0.09, j.w * 0.76, j.h * 0.13, 6); c.fill();
    c.fillStyle = "rgba(255,255,255,0.35)"; rr(c, x + j.w * 0.16, y - j.h * 0.075, j.w * 0.68, j.h * 0.04, 3); c.fill();
    var by = y + j.h + 2 - j.w * 0.2;
    c.fillStyle = f.out ? "rgba(255,255,255,0.35)" : "#fff"; circ(c, j.x, by, j.w * 0.24); c.fill();
    c.fillStyle = col; c.font = "bold " + Math.round(j.w * 0.34) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(i + 1), j.x, by + 1);
  }
  function drawLumi(c, x, y, r, t, glow, drag) {
    c.save(); c.translate(x, y + Math.sin(t * 2.2) * 3);
    c.strokeStyle = "#7a4a22"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -r * 1.05); c.lineTo(0, -r * 1.5); c.stroke();
    var gl = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.2);
    gl.addColorStop(0, "rgba(255,210,120," + (0.55 + glow * 0.3) + ")"); gl.addColorStop(1, "rgba(255,210,120,0)");
    c.fillStyle = gl; circ(c, 0, 0, r * 2.2); c.fill();
    c.save(); c.scale(1 + (drag ? 0.06 : 0), 1);
    var bd = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
    bd.addColorStop(0, "#fff0b0"); bd.addColorStop(0.6, "#ffc04a"); bd.addColorStop(1, "#e87a2a");
    c.fillStyle = bd; ell(c, 0, 0, r * 0.95, r * 1.05, 0); c.fill();
    c.strokeStyle = "rgba(170,70,20,0.5)"; c.lineWidth = 2;
    for (var k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(0, 0, r * 0.95 * Math.abs(k) / 2.2 + 0.1, r * 1.05, 0, 0, TAU); c.stroke(); }
    c.fillStyle = "#b8431c"; rr(c, -r * 0.45, -r * 1.14, r * 0.9, r * 0.2, 5); c.fill(); rr(c, -r * 0.45, r * 0.94, r * 0.9, r * 0.2, 5); c.fill();
    c.restore();
    c.fillStyle = "#3a1a0a"; circ(c, -r * 0.32, -r * 0.1, r * 0.11); c.fill(); circ(c, r * 0.32, -r * 0.1, r * 0.11); c.fill();
    c.fillStyle = "#fff"; circ(c, -r * 0.29, -r * 0.14, r * 0.04); c.fill(); circ(c, r * 0.35, -r * 0.14, r * 0.04); c.fill();
    c.strokeStyle = "#3a1a0a"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.arc(0, r * 0.12, r * 0.3, 0.25, Math.PI - 0.25); c.stroke();
    c.fillStyle = "rgba(255,110,90,0.5)"; circ(c, -r * 0.56, r * 0.14, r * 0.12); c.fill(); circ(c, r * 0.56, r * 0.14, r * 0.12); c.fill();
    c.restore();
  }

  function makeFlock(i, g) {
    var f = { i: i, out: false, ax: 0, ay: 0, ang: i * TAU / 7, w: 0.55 + 0.17 * ((i * 3) % 7) * 0.5 + (i % 2 ? 0.1 : -0.05), follow: 1.5 + 0.35 * ((i * 5) % 4), orb: 0.2 + 0.1 * (i % 3), flare: 0, b: [] };
    var j = g.jars[i]; f.ax = j.x; f.ay = j.y;
    for (var k = 0; k < NB; k++) f.b.push({ x: j.x + (Math.random() - 0.5) * j.w * 0.5, y: j.y + (Math.random() - 0.5) * j.h * 0.5, vx: 0, vy: 0, a: Math.random() * TAU, ph: Math.random() * 6, tr: [], tt: 0 });
    return f;
  }

  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = { running: false, raf: 0, g: null, flocks: [], L: { x: 0, y: 0, tx: 0, ty: 0 }, drag: false, ripples: [], parts: [], nums: [], lastSlot: -99, sched: {}, prevAng: -Math.PI / 2, prevI: -1,
      fullSince: 0, fin: null, finCool: 0, rainbow: 0, taps: 0, sings: 0, finales: 0, last: 0, stars: [], lastAct: 0, spins: 0 };
    var rand = rng(91);
    for (var i = 0; i < 60; i++) st.stars.push([rand(), rand(), 0.6 + rand() * 1.4, rand() * 6]);

    function build() {
      var g = st.g;
      st.flocks = [];
      for (var i = 0; i < 7; i++) st.flocks.push(makeFlock(i, g));
      st.L.x = st.L.tx = g.W / 2; st.L.y = st.L.ty = g.H * 0.42;
      [0, 2, 4].forEach(function (i) { release(st.flocks[i], false); });
    }
    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var W = canvas.clientWidth || 360, H = canvas.clientHeight || 640;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var old = st.g; st.g = geom(W, H);
      if (!st.flocks.length) build();
      else if (old) {
        var sx = W / old.W, sy = H / old.H;
        st.flocks.forEach(function (f) { f.ax *= sx; f.ay *= sy; f.b.forEach(function (b) { b.x *= sx; b.y *= sy; b.tr = []; }); });
        st.L.x *= sx; st.L.tx *= sx; st.L.y *= sy; st.L.ty *= sy; st.ripples = []; st.parts = [];
      }
    }
    function inside(f) { return f.out && Math.hypot(f.ax - st.L.x, f.ay - st.L.y) < st.g.R * 1.02; }
    function ripple(x, y, i) { st.ripples.push({ x: x, y: y, t: now(), col: BRIGHT[i] }); if (st.ripples.length > 20) st.ripples.shift(); }
    function burst(x, y, i, n, sp) {
      for (var k = 0; k < n; k++) { var a = Math.random() * TAU, v = (30 + Math.random() * 90) * (sp || 1); st.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 1, col: BRIGHT[i], r: 2 + Math.random() * 3 }); }
      if (st.parts.length > 260) st.parts.splice(0, st.parts.length - 260);
    }
    function release(f, loud) {
      var j = st.g.jars[f.i];
      f.out = true; f.ax = j.x; f.ay = j.y - j.h * 0.2;
      f.b.forEach(function (b) { var a = Math.random() * TAU; b.vx = Math.cos(a) * 160 * st.g.s; b.vy = -140 * st.g.s + Math.sin(a) * 120 * st.g.s; });
      if (loud) burst(j.x, j.y - j.h * 0.4, f.i, 14, 1.3);
    }
    function flare(f) {
      f.flare = 1; st.sings++;
      ripple(f.ax, f.ay, f.i); st.nums.push({ x: f.ax, y: f.ay - st.g.R * 0.22, n: f.i + 1, t: now(), col: BRIGHT[f.i] }); if (st.nums.length > 10) st.nums.shift();
      burst(f.ax, f.ay, f.i, 5, 0.7);
    }
    function nearest(x, y) {
      var best = null, bd = st.g.R * 0.55;
      st.flocks.forEach(function (f) { if (!f.out) return; var d = Math.hypot(f.ax - x, f.ay - y); if (d < bd) { bd = d; best = f; } });
      return best;
    }
    function down(x, y) {
      var g = st.g; if (!g) return null;
      st.lastAct = now(); st.taps++;
      if (y >= g.jt - g.H * 0.01) {
        var i = Math.max(0, Math.min(6, Math.floor(x / g.jw))), f = st.flocks[i];
        if (!f.out) release(f, true); else { f.out = false; burst(f.ax, f.ay, i, 10, 1); }
        f.flare = 1; ripple(g.jars[i].x, g.jars[i].y, i);
        if (hooks.onSing) hooks.onSing(i);
        return { jar: i, out: f.out };
      }
      st.drag = true; st.L.tx = x; st.L.ty = Math.min(y, g.jt - g.R * 0.35);
      var hit = nearest(x, y);
      if (hit) { flare(hit); if (hooks.onSing) hooks.onSing(hit.i); return { flock: hit.i }; }
      return { lantern: true };
    }
    function move(x, y) { if (st.drag && st.g) { st.L.tx = x; st.L.ty = Math.min(y, st.g.jt - st.g.R * 0.35); st.lastAct = now(); } }
    function up() { st.drag = false; }

    /* the app asks, a little ahead of each beat k, who sings: the flock inside the light that comes next clockwise round Lumi */
    function nextSinger(k) {
      if (st.sched[k] !== undefined) return st.sched[k];
      var t = now(), deg = -1, ins = st.flocks.filter(inside);
      if (st.fin && k >= st.fin.k0 && k < st.fin.k0 + 7) { deg = k - st.fin.k0; st.sched[k] = deg; return deg; }
      if (st.fin && k >= st.fin.k0 + 7) st.fin = null;
      if (ins.length === 7) { if (!st.fullSince) st.fullSince = t; } else st.fullSince = 0;
      if (!st.fin && st.fullSince && t - st.fullSince > 2.2 && t > st.finCool) {
        st.fin = { k0: k }; st.finCool = t + 14; st.fullSince = 0; st.finales++; st.rainbow = 1;
        if (hooks.onFinale) hooks.onFinale(k);
        deg = 0; st.sched[k] = 0; return 0;
      }
      if (ins.length) {
        var best = null, bd = 99;
        ins.forEach(function (f) {
          if (ins.length > 1 && f.i === st.prevI) return;
          var a = Math.atan2(f.ay - st.L.y, f.ax - st.L.x), d = ((a - st.prevAng) % TAU + TAU) % TAU;
          if (d < 0.001) d += TAU;
          if (d < bd) { bd = d; best = f; f._a = a; }
        });
        deg = best.i; st.prevAng = best._a; st.prevI = best.i;
      }
      st.sched[k] = deg;
      var ks = Object.keys(st.sched); if (ks.length > 60) ks.slice(0, 30).forEach(function (q) { delete st.sched[q]; });
      return deg;
    }

    function stepFlock(f, dt, t) {
      var g = st.g, L = st.L, s = g.s, finMode = st.fin && st.rainbow > 0.2;
      var tx, ty;
      if (f.out) {
        f.ang += f.w * dt * (finMode ? 1.8 : 1);
        var orb = g.R * (finMode ? 0.7 : f.orb + 0.22);
        tx = L.x + Math.cos(f.ang) * orb; ty = L.y + Math.sin(f.ang) * orb * 0.8;
        var k = Math.min(1, dt * (f.follow + (finMode ? 3 : 0)));
        f.ax += (tx - f.ax) * k; f.ay += (ty - f.ay) * k;
        f.ay = Math.min(f.ay, g.jt - 10);
      } else {
        var j = g.jars[f.i], k2 = Math.min(1, dt * 3.5);
        f.ax += (j.x - f.ax) * k2; f.ay += (j.y - j.h * 0.05 - f.ay) * k2;
      }
      var spread = f.out ? g.R * 0.24 : g.jars[f.i].w * 0.2, n = f.b.length, cx = 0, cy = 0, i, b, o;
      for (i = 0; i < n; i++) { cx += f.b[i].x; cy += f.b[i].y; }
      cx /= n; cy /= n;
      for (i = 0; i < n; i++) {
        b = f.b[i];
        var ox = f.ax + Math.cos(b.a + t * (0.8 + (i % 3) * 0.3)) * spread * (0.5 + 0.5 * Math.sin(b.ph + t * 0.7));
        var oy = f.ay + Math.sin(b.a * 1.3 + t * (0.9 + (i % 4) * 0.2)) * spread * 0.8;
        var ax = (ox - b.x) * 26 + (cx - b.x) * 1.5 - b.vx * 5, ay = (oy - b.y) * 26 + (cy - b.y) * 1.5 - b.vy * 5;
        for (var q = i + 1; q < n; q++) {
          o = f.b[q]; var dx = b.x - o.x, dy = b.y - o.y, d2 = dx * dx + dy * dy, m = 12 * s;
          if (d2 < m * m && d2 > 0.01) { var d = Math.sqrt(d2), p = (m - d) * 14 / d; ax += dx * p; ay += dy * p; o.vx -= dx * p * dt; o.vy -= dy * p * dt; }
        }
        b.vx += ax * dt; b.vy += ay * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (!f.out) { var jj = g.jars[f.i]; b.x = Math.max(jj.x - jj.w * 0.42, Math.min(jj.x + jj.w * 0.42, b.x)); b.y = Math.max(jj.y - jj.h * 0.42, Math.min(jj.y + jj.h * 0.4, b.y)); }
        b.tt += dt; if (b.tt > 0.045) { b.tt = 0; b.tr.push(b.x, b.y); if (b.tr.length > 10) b.tr.splice(0, 2); }
      }
    }
    function drawFlock(c, f, t) {
      var sp = getSprites()[f.i], s = st.g.s, base = (f.out ? 12 : 9) * s * (1 + f.flare * 1.1);
      c.globalCompositeOperation = "lighter";
      f.b.forEach(function (b) {
        var fl = 0.55 + 0.45 * Math.sin(t * (3 + f.flare * 12) + b.ph);
        if (f.out && b.tr.length > 3) {
          c.strokeStyle = rgba(BRIGHT[f.i], 0.22 * fl); c.lineWidth = 2 * s; c.beginPath(); c.moveTo(b.tr[0], b.tr[1]);
          for (var q = 2; q < b.tr.length; q += 2) c.lineTo(b.tr[q], b.tr[q + 1]);
          c.lineTo(b.x, b.y); c.stroke();
        }
        c.globalAlpha = Math.min(1, 0.45 + 0.5 * fl + f.flare * 0.4);
        c.drawImage(sp, b.x - base, b.y - base, base * 2, base * 2);
        c.globalAlpha = 1; c.fillStyle = "rgba(255,255,220," + (0.5 + 0.5 * fl) + ")"; circ(c, b.x, b.y, 2 * s); c.fill();
      });
      c.globalCompositeOperation = "source-over";
    }

    function frame() {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var c = ctx, g = st.g, t = now(), dt = Math.min(0.05, t - (st.last || t)); st.last = t;
      if (!g) return;
      var L = st.L, kk = Math.min(1, dt * 12);
      L.x += (L.tx - L.x) * kk; L.y += (L.ty - L.y) * kk;
      var ck = hooks.clock ? hooks.clock() : null, phase = -1;
      if (ck && ck.t0 != null) phase = (ck.now - ck.t0) / ck.step;
      var slot = phase < 0 ? -1 : Math.floor(phase);
      if (slot !== st.lastSlot) {
        if (slot >= 0) { var dg = st.sched[slot]; if (dg !== undefined && dg >= 0) flare(st.flocks[dg]); }
        st.lastSlot = slot;
      }
      st.rainbow = Math.max(0, st.rainbow - dt * 0.12);
      drawBg(c, g, t, st.stars); grass(c, g, t);
      /* rainbow of the finale */
      if (st.rainbow > 0) {
        for (var q = 0; q < 7; q++) {
          c.strokeStyle = rgba(BRIGHT[q], Math.min(0.75, st.rainbow)); c.lineWidth = g.s * 12;
          c.beginPath(); c.arc(g.W / 2, g.H * 0.78, g.W * 0.46 - q * g.s * 11, Math.PI, TAU); c.stroke();
        }
      }
      /* Lumi's circle of light */
      var lg = c.createRadialGradient(L.x, L.y, g.R * 0.1, L.x, L.y, g.R * 1.05);
      lg.addColorStop(0, "rgba(255,225,150,0.34)"); lg.addColorStop(0.8, "rgba(255,225,150,0.14)"); lg.addColorStop(1, "rgba(255,225,150,0)");
      c.globalCompositeOperation = "lighter"; c.fillStyle = lg; circ(c, L.x, L.y, g.R * 1.05); c.fill(); c.globalCompositeOperation = "source-over";
      c.strokeStyle = "rgba(255,235,170,0.35)"; c.lineWidth = 3; c.setLineDash([8, 10]); circ(c, L.x, L.y, g.R); c.stroke(); c.setLineDash([]);
      st.ripples = st.ripples.filter(function (r) { return t - r.t < 1.2; });
      st.ripples.forEach(function (r) { var u = (t - r.t) / 1.2; c.strokeStyle = rgba(r.col, (1 - u) * 0.8); c.lineWidth = 5 * (1 - u) + 1; circ(c, r.x, r.y, g.R * (0.15 + u * 0.55)); c.stroke(); });
      var hintJar = -1;
      if (t - st.lastAct > 12) { for (var h = 0; h < 7; h++) if (!st.flocks[h].out) { hintJar = h; break; } }
      st.flocks.forEach(function (f) { f.flare = Math.max(0, f.flare - dt * 2.4); stepFlock(f, dt, t); });
      for (var i = 0; i < 7; i++) drawJar(c, g, i, st.flocks[i], t, i === hintJar);
      st.flocks.forEach(function (f) { drawFlock(c, f, t); });
      drawLumi(c, L.x, L.y, g.R * 0.2, t, st.flocks.filter(inside).length / 7, st.drag);
      st.nums = st.nums.filter(function (n) { return t - n.t < 0.9; });
      st.nums.forEach(function (n) {
        var u = (t - n.t) / 0.9; c.globalAlpha = 1 - u; c.fillStyle = "#fff"; c.strokeStyle = n.col; c.lineWidth = 6;
        c.font = "bold " + Math.round(g.R * 0.36) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.strokeText(String(n.n), n.x, n.y - u * g.R * 0.25); c.fillText(String(n.n), n.x, n.y - u * g.R * 0.25); c.globalAlpha = 1;
      });
      st.parts = st.parts.filter(function (p) { return p.life > 0; });
      c.globalCompositeOperation = "lighter";
      st.parts.forEach(function (p) { p.life -= dt * 1.1; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 25 * dt; c.fillStyle = rgba(p.col, Math.max(0, p.life) * 0.9); circ(c, p.x, p.y, p.r * (0.5 + p.life)); c.fill(); });
      c.globalCompositeOperation = "source-over";
    }
    return {
      start: function () { if (st.running) return; st.running = true; resize(); st.last = 0; st.lastAct = now(); st.lastSlot = -99; st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); },
      reset: function () { st.flocks = []; st.sched = {}; st.fin = null; st.fullSince = 0; st.finCool = 0; st.rainbow = 0; st.taps = 0; st.sings = 0; st.finales = 0; st.lastSlot = -99; st.prevAng = -Math.PI / 2; if (st.g) build(); },
      resize: resize, down: down, move: move, up: up, nextSinger: nextSinger,
      jarPoint: function (i) { return st.g ? { x: st.g.jars[i].x, y: st.g.jars[i].y } : null; },
      flockPoint: function (i) { var f = st.flocks[i]; return f ? { x: f.ax, y: f.ay } : null; },
      lanternPoint: function () { return { x: st.L.x, y: st.L.y }; },
      state: function () { return { out: st.flocks.map(function (f) { return f.out; }), inside: st.flocks.map(inside), taps: st.taps, sings: st.sings, finales: st.finales, fin: st.fin, running: st.running }; }
    };
  }

  function preview(canvas) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 140, H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = geom(W, H), r = rng(8), stars = [], sp = getSprites();
    for (var i = 0; i < 20; i++) stars.push([r(), r(), 0.5 + r(), r() * 6]);
    drawBg(c, g, 1, stars);
    var lx = W * 0.5, ly = H * 0.4;
    var lg = c.createRadialGradient(lx, ly, 2, lx, ly, H * 0.42); lg.addColorStop(0, "rgba(255,225,150,0.4)"); lg.addColorStop(1, "rgba(255,225,150,0)");
    c.fillStyle = lg; circ(c, lx, ly, H * 0.42); c.fill();
    c.globalCompositeOperation = "lighter";
    for (var k = 0; k < 7; k++) for (var q = 0; q < 5; q++) {
      var a = k * 0.9 + q * 1.3, d = H * (0.16 + 0.1 * ((k + q) % 3)), x = lx + Math.cos(a) * d * 1.6, y = ly + Math.sin(a) * d * 0.9, sz = 7;
      c.drawImage(sp[k], x - sz, y - sz, sz * 2, sz * 2);
    }
    c.globalCompositeOperation = "source-over";
    drawLumi(c, lx, ly, H * 0.11, 1, 0.5, false);
    for (var j = 0; j < 7; j++) { var jr = g.jars[j]; c.fillStyle = rgba(BRIGHT[j], 0.5); rr(c, jr.x - jr.w * 0.4, H * 0.84, jr.w * 0.8, H * 0.16, 3); c.fill(); }
  }
  window.FireflyLantern = { create: create, preview: preview };
})();
