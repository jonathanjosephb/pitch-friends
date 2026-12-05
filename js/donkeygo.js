/* Donkey-Go-Round (13th mode): a 3D carousel of seven original donkeys at a twilight fair. The kid spins it
   with a swipe (real momentum and friction) and every donkey that swings past the brass bell at the front plays
   its note, so a slow spin is a slow scale and a fling is a fast one; the swipe direction decides up or down.
   A tap on any donkey plays it at once and it bucks. Seven in a row from C up to B (or B down to C) sets off
   fireworks. Only geometry and physics live here; app.js plays jj's recordings and the kid voices. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var LET = ["C", "D", "E", "F", "G", "A", "B"];
  var COL = ["#E23B2F", "#F08A1F", "#E6C800", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var COLD = ["#8e1d14", "#9a4f08", "#8a7400", "#42691a", "#0b6460", "#222f95", "#8c2160"];
  /* seven coats so each donkey is its own friend */
  var COAT = [
    { c: "#9d9aa8", d: "#6f6c7c", m: "#efe7dc", h: "#3b3340" }, // C: classic grey
    { c: "#a8744c", d: "#7a4f30", m: "#f1e2cc", h: "#3e2a1e" }, // D: brown
    { c: "#e4d2a8", d: "#bfa678", m: "#fff7e8", h: "#6b5434" }, // E: cream
    { c: "#74503a", d: "#4f3424", m: "#e9d6c0", h: "#2a1a12" }, // F: chocolate
    { c: "#c6cad4", d: "#959aa8", m: "#ffffff", h: "#4a4e5c" }, // G: silver
    { c: "#cfa66f", d: "#a27c48", m: "#f8ead2", h: "#5a4126" }, // A: sandy
    { c: "#6e6c7c", d: "#4b4958", m: "#e6e1ea", h: "#22202c" }  // B: charcoal
  ];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var STEP = Math.PI * 2 / 7;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(a) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; }
  function mk(w, h, dpr) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
    var x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, x: x };
  }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }

  /* One donkey, facing right, hooves on y = 0, about 100 units long. pose 0 = stand, 1 = buck (hind kick, ears up). */
  function drawDonkey(c, i, pose, mirrorLetter) {
    var k = COAT[i], kick = pose === 1;
    c.save();
    c.lineJoin = "round"; c.lineCap = "round";
    if (kick) { c.translate(30, 0); c.rotate(0.2); c.translate(-30, 0); }
    /* tail */
    c.strokeStyle = k.d; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-50, -60); c.quadraticCurveTo(kick ? -74 : -64, kick ? -66 : -48, kick ? -80 : -62, kick ? -58 : -26); c.stroke();
    c.fillStyle = k.h; ell(c, kick ? -80 : -62, kick ? -56 : -24, 5, 9, kick ? 1.0 : 0.2); c.fill();
    /* far legs (darker) */
    function leg(x, y0, ang, col) {
      c.save(); c.translate(x, y0); c.rotate(ang);
      c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-5, 0, 10, 44, 4) : c.rect(-5, 0, 10, 44); c.fill();
      c.fillStyle = k.h; c.beginPath(); c.roundRect ? c.roundRect(-6, 38, 12, 8, 3) : c.rect(-6, 38, 12, 8); c.fill();
      c.restore();
    }
    leg(-30, -44, kick ? 1.15 : 0.05, k.d);
    leg(30, -44, 0, k.d);
    /* body */
    c.fillStyle = k.c; ell(c, -4, -60, 50, 25, 0); c.fill();
    c.fillStyle = k.m; ell(c, -2, -45, 36, 10, 0); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1;
    /* near legs */
    leg(-40, -48, kick ? 1.35 : -0.03, k.c);
    leg(22, -46, kick ? -0.1 : 0.02, k.c);
    /* neck */
    c.fillStyle = k.c;
    c.beginPath(); c.moveTo(22, -76); c.quadraticCurveTo(34, -100, 46, -112); c.lineTo(64, -100); c.quadraticCurveTo(50, -76, 42, -52); c.closePath(); c.fill();
    /* mane: little tufts */
    c.fillStyle = k.h;
    for (var m = 0; m < 6; m++) { var t = m / 5; ell(c, 24 + t * 22, -80 - t * 34, 5.5, 4, -0.9); c.fill(); }
    /* ears */
    var e1 = kick ? -0.15 : -0.45, e2 = kick ? 0.12 : 0.25;
    c.save(); c.translate(48, -116); c.rotate(e1);
    c.fillStyle = k.c; ell(c, 0, -20, 7, 22, 0); c.fill(); c.fillStyle = "#f2a9b8"; ell(c, 0, -18, 3.5, 15, 0); c.fill();
    c.fillStyle = k.h; ell(c, 0, -38, 4, 5, 0); c.fill(); c.restore();
    c.save(); c.translate(56, -114); c.rotate(e2);
    c.fillStyle = k.d; ell(c, 0, -20, 7, 22, 0); c.fill(); c.fillStyle = "#e8909f"; ell(c, 0, -18, 3.5, 15, 0); c.fill();
    c.fillStyle = k.h; ell(c, 0, -38, 4, 5, 0); c.fill(); c.restore();
    /* head and muzzle */
    c.fillStyle = k.c; ell(c, 62, -104, 21, 16, 0.55); c.fill();
    c.fillStyle = k.m; ell(c, 76, -91, 13, 11, 0.4); c.fill();
    c.fillStyle = k.h; ell(c, 82, -93, 2.2, 1.6, 0.4); c.fill();
    /* forelock */
    c.fillStyle = k.h; ell(c, 54, -118, 7, 5, -0.4); c.fill();
    /* eye with lashes */
    c.fillStyle = "#fff"; ell(c, 60, -108, 5.2, 6, 0); c.fill();
    c.fillStyle = "#221a20"; ell(c, 61.5, -107.5, 3.2, 4, 0); c.fill();
    c.fillStyle = "#fff"; ell(c, 62.5, -109.5, 1.2, 1.2, 0); c.fill();
    c.strokeStyle = "#221a20"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(56, -113); c.lineTo(54, -116); c.moveTo(59, -114.5); c.lineTo(58.5, -118); c.stroke();
    /* smile and blush */
    c.strokeStyle = k.h; c.lineWidth = 1.8;
    c.beginPath(); if (kick) { c.arc(76, -86, 5, 0.2, 2.8); } else { c.arc(75, -87, 4, 0.4, 2.4); } c.stroke();
    if (kick) { c.fillStyle = "#c2405a"; ell(c, 76, -84, 3, 2, 0); c.fill(); }
    c.fillStyle = "rgba(255,120,150,0.45)"; ell(c, 66, -96, 4, 2.6, 0.3); c.fill();
    /* saddle blanket with the letter */
    c.fillStyle = COLD[i]; c.beginPath(); c.roundRect ? c.roundRect(-26, -86, 46, 34, 9) : c.rect(-26, -86, 46, 34); c.fill();
    c.fillStyle = COL[i]; c.beginPath(); c.roundRect ? c.roundRect(-24, -86, 42, 30, 8) : c.rect(-24, -86, 42, 30); c.fill();
    c.fillStyle = "rgba(255,255,255,0.85)";
    for (var f = 0; f < 6; f++) { ell(c, -20 + f * 7, -54, 2, 3, 0); c.fill(); }
    c.fillStyle = i === 2 ? "#5a3f00" : "#fff";
    c.font = "900 24px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    if (mirrorLetter) { c.save(); c.translate(-3, -70); c.scale(-1, 1); c.fillText(LET[i], 0, 0); c.restore(); }
    else c.fillText(LET[i], -3, -70);
    c.restore();
  }
  var SPR_X0 = -92, SPR_Y0 = -164, SPR_W = 192, SPR_H = 172;
  function sprite(i, pose, scale, dpr, mirror) {
    var o = mk(SPR_W * scale, SPR_H * scale, dpr);
    o.x.scale(scale, scale); o.x.translate(-SPR_X0, -SPR_Y0);
    drawDonkey(o.x, i, pose, mirror);
    return o;
  }

  function create(canvas, cb) {
    cb = cb || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, last: 0, dpr: 1, L: null, bg: null, spr: [],
      rot: 0, om: 0, drag: null, prevA: [], lastFire: [0, 0, 0, 0, 0, 0, 0], buck: [0, 0, 0, 0, 0, 0, 0],
      flash: { i: -1, t: 0 }, parts: [], fireworks: [], seq: [], idle: 0, hint: 0, reduce: false,
      crossings: 0, taps: 0, scales: 0, lastNoteAt: 0, maxOm: 0
    };
    try { st.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { /* ignore */ }

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * st.dpr); canvas.height = Math.round(h * st.dpr);
      var land = w > h * 1.05;
      var topRes = land ? 14 : Math.min(150, h * 0.15), botRes = land ? 10 : Math.max(40, h * 0.06);
      var apexK = land ? 0.3 : 0.5;
      var R = Math.min(w * (land ? 0.3 : 0.41), (h - topRes - botRes) / (2.61 + apexK));
      var Ry = R * 0.3, D = R * 0.74, H = D * 2.3;
      var total = H + R * apexK + Ry * 1.25 + Ry * 1.25 + R * 0.16;
      var y0 = topRes + (h - topRes - botRes - total) / 2;
      var cTop = y0 + R * apexK + Ry * 1.25;
      var cy = cTop + H;
      st.L = { w: w, h: h, land: land, R: R, Ry: Ry, D: D, H: H, cx: w / 2, cy: cy, cTop: cTop, apex: cTop - R * apexK, topRes: topRes, u: clamp(Math.min(w, h) / 400, 0.85, 1.6) };
    }
    function buildSprites() {
      var L = st.L, sc = L.D / 100;
      st.spr = [];
      for (var i = 0; i < 7; i++) st.spr.push([[sprite(i, 0, sc, st.dpr, false), sprite(i, 0, sc, st.dpr, true)], [sprite(i, 1, sc, st.dpr, false), sprite(i, 1, sc, st.dpr, true)]]);
    }
    function buildBg() {
      var L = st.L, o = mk(L.w, L.h, st.dpr), c = o.x, i, r = 0.5;
      var g = c.createLinearGradient(0, 0, 0, L.h);
      g.addColorStop(0, "#1d1748"); g.addColorStop(0.42, "#5b2f78"); g.addColorStop(0.7, "#e0707e"); g.addColorStop(0.86, "#ffb877"); g.addColorStop(1, "#ffd59a");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.h);
      /* stars (seeded so they do not jump on resize) */
      var s = 9;
      function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      for (i = 0; i < Math.round(L.w * L.h / 2600); i++) {
        var sy = rnd() * L.h * 0.55, a = 0.3 + rnd() * 0.6 * (1 - sy / (L.h * 0.55));
        c.fillStyle = "rgba(255,255,240," + a + ")"; ell(c, rnd() * L.w, sy, 0.6 + rnd() * 1.2, 0.6 + rnd() * 1.2, 0); c.fill();
      }
      /* a crescent moon */
      var mx = L.w * 0.84, my = L.h * 0.09 + 20, mr = 16 * L.u;
      c.fillStyle = "rgba(255,246,210,0.95)"; ell(c, mx, my, mr, mr, 0); c.fill();
      c.fillStyle = "#211a4e"; ell(c, mx + mr * 0.45, my - mr * 0.2, mr * 0.9, mr * 0.9, 0); c.fill();
      /* far hills and little fair tents in silhouette */
      var hy = L.cy - L.Ry * 0.2;
      c.fillStyle = "#6d3d78";
      c.beginPath(); c.moveTo(0, hy);
      for (i = 0; i <= 12; i++) c.lineTo(L.w * i / 12, hy - 26 * L.u - Math.sin(i * 1.7) * 18 * L.u - Math.cos(i * 0.9) * 10);
      c.lineTo(L.w, L.h); c.lineTo(0, L.h); c.fill();
      c.fillStyle = "#4b2a5e";
      for (i = 0; i < 5; i++) {
        var tx = L.w * (0.08 + i * 0.22), tw = 34 * L.u, th = 30 * L.u;
        c.beginPath(); c.moveTo(tx - tw, hy); c.lineTo(tx, hy - th); c.lineTo(tx + tw, hy); c.fill();
        c.fillRect(tx - 1, hy - th - 8 * L.u, 2, 8 * L.u);
      }
      /* meadow */
      var gg = c.createLinearGradient(0, hy, 0, L.h);
      gg.addColorStop(0, "#3f6b3a"); gg.addColorStop(1, "#24452a");
      c.fillStyle = gg; c.beginPath(); c.moveTo(0, hy + 6); c.quadraticCurveTo(L.w / 2, hy - 10, L.w, hy + 6); c.lineTo(L.w, L.h); c.lineTo(0, L.h); c.fill();
      /* soft light pool under the carousel */
      var lp = c.createRadialGradient(L.cx, L.cy + L.Ry, 4, L.cx, L.cy + L.Ry, L.R * 1.8);
      lp.addColorStop(0, "rgba(255,214,140,0.45)"); lp.addColorStop(1, "rgba(255,214,140,0)");
      c.fillStyle = lp; c.fillRect(0, 0, L.w, L.h);
      /* swagged string lights across the sky */
      var sag = [[0, L.topRes * 0.35 + 14], [L.w, L.topRes * 0.35 + 14]];
      c.strokeStyle = "rgba(30,20,40,0.6)"; c.lineWidth = 1.2;
      for (var sw = 0; sw < 2; sw++) {
        var x0 = sw ? L.w / 2 : 0, x1 = sw ? L.w : L.w / 2, yy = sag[0][1];
        c.beginPath(); c.moveTo(x0, yy); c.quadraticCurveTo((x0 + x1) / 2, yy + 34 * L.u, x1, yy); c.stroke();
        for (i = 1; i < 9; i++) {
          var t = i / 9, bx = x0 + (x1 - x0) * t, by = yy + 2 * t * (1 - t) * 34 * L.u + 5;
          var bc = COL[(i + sw * 3) % 7];
          var bg2 = c.createRadialGradient(bx, by, 0.5, bx, by, 9); bg2.addColorStop(0, bc); bg2.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = bg2; ell(c, bx, by, 9, 9, 0); c.fill();
          c.fillStyle = "#fff8e0"; ell(c, bx, by, 2.4, 3, 0); c.fill();
        }
      }
      void r;
      /* title sign in portrait */
      if (!L.land) {
        var sy2 = L.topRes * 0.62 + 4, swd = Math.min(L.w - 120, 300 * L.u), sh2 = 46 * L.u;
        c.fillStyle = "#5a2c1a"; c.beginPath(); c.roundRect ? c.roundRect(L.cx - swd / 2, sy2 - sh2 / 2, swd, sh2, 14) : c.rect(L.cx - swd / 2, sy2 - sh2 / 2, swd, sh2); c.fill();
        c.fillStyle = "#c2412f"; c.beginPath(); c.roundRect ? c.roundRect(L.cx - swd / 2 + 4, sy2 - sh2 / 2 + 4, swd - 8, sh2 - 8, 11) : c.rect(L.cx - swd / 2 + 4, sy2 - sh2 / 2 + 4, swd - 8, sh2 - 8); c.fill();
        for (i = 0; i < 14; i++) {
          var px = L.cx - swd / 2 + 10 + (swd - 20) * i / 13;
          c.fillStyle = "#ffe9a0"; ell(c, px, sy2 - sh2 / 2 + 2, 2.4, 2.4, 0); c.fill(); ell(c, px, sy2 + sh2 / 2 - 2, 2.4, 2.4, 0); c.fill();
        }
        c.fillStyle = "#fff3cf"; c.font = "900 " + Math.round(24 * L.u) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.shadowColor = "rgba(80,10,0,0.6)"; c.shadowOffsetY = 2; c.fillText("Donkey-Go-Round", L.cx, sy2 + 1); c.shadowColor = "transparent";
      }
      st.bg = o;
    }
    function rebuild() { layout(); buildSprites(); buildBg(); st.prevA = []; for (var i = 0; i < 7; i++) st.prevA.push(wrap(st.rot + i * STEP)); }

    /* ---------- geometry per donkey ---------- */
    function pose(i) {
      var L = st.L, th = st.rot + i * STEP, z = Math.cos(th), sx = Math.sin(th);
      var s = 0.6 + 0.4 * (z + 1) / 2;
      var x = L.cx + L.R * sx, base = L.cy + L.Ry * z;
      var bob = (Math.sin(th * 2 + i) + 1) * 0.5 * L.D * 0.16;
      var y = base - L.D * 0.28 - bob;
      return { th: th, z: z, s: s, x: x, y: y, base: base, top: L.cTop + L.Ry * z };
    }
    function hit(x, y) {
      var best = -1, bestZ = -9, i;
      for (i = 0; i < 7; i++) {
        var p = pose(i), d = st.L.D * p.s;
        var bx = p.x, by = p.y - d * 0.75;
        if (Math.abs(x - bx) < d * 0.52 && Math.abs(y - by) < d * 0.72 && p.z > bestZ) { best = i; bestZ = p.z; }
      }
      return best;
    }
    function front() {
      var b = 0, bz = -9;
      for (var i = 0; i < 7; i++) { var z = Math.cos(st.rot + i * STEP); if (z > bz) { bz = z; b = i; } }
      return b;
    }
    function sing(i, kind, now) {
      st.lastFire[i] = now; st.lastNoteAt = now;
      st.buck[i] = now;
      st.flash = { i: i, t: now };
      var p = pose(i);
      burst(p.x, p.y - st.L.D * p.s * 0.9, i, kind === "tap" ? 12 : 7);
      if (cb.onNote) cb.onNote(i, kind);
    }
    function burst(x, y, i, n) {
      if (st.reduce) n = Math.min(n, 3);
      for (var k = 0; k < n; k++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, sp = 60 + Math.random() * 120;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 0.6 + Math.random() * 0.5, c: COL[i], sz: 2.5 + Math.random() * 3, note: k % 4 === 0 });
      }
      if (st.parts.length > 260) st.parts.splice(0, st.parts.length - 260);
    }
    function trackScale(i, now) {
      st.seq.push({ i: i, t: now });
      if (st.seq.length > 7) st.seq.shift();
      if (st.seq.length < 7) return;
      var up = true, down = true;
      for (var k = 0; k < 7; k++) { if (st.seq[k].i !== k) up = false; if (st.seq[k].i !== 6 - k) down = false; }
      if ((up || down) && now - st.seq[0].t < 9000) {
        st.seq = []; st.scales++;
        fireworks();
        for (var d = 0; d < 7; d++) st.buck[d] = now + d * 70;
        if (cb.onScale) cb.onScale(up ? "up" : "down");
      }
    }
    function fireworks() {
      var L = st.L;
      for (var f = 0; f < (st.reduce ? 2 : 6); f++) {
        st.fireworks.push({ x: L.w * (0.15 + Math.random() * 0.7), y: L.h * (0.12 + Math.random() * 0.22), c: COL[f % 7], at: f * 180, age: 0, done: false });
      }
    }

    /* ---------- input ---------- */
    function down(id, x, y, now) {
      now = now || performance.now();
      st.idle = 0; st.hint = 0;
      var i = hit(x, y); if (i < 0) i = front();
      st.taps++;
      sing(i, "tap", now);
      trackScale(i, now);
      st.drag = { id: id, x: x, y: y, x0: x, t: now, vel: 0, moved: 0 };
      st.om = 0;
      return i;
    }
    function move(id, x, y, now) {
      var d = st.drag; if (!d || d.id !== id) return;
      now = now || performance.now();
      var dx = x - d.x, dt = Math.max(1, now - d.t) / 1000;
      d.moved += Math.abs(dx);
      var dr = dx / st.L.R;
      var n = Math.max(1, Math.ceil(Math.abs(dr) / (STEP * 0.4)));
      for (var k = 0; k < n; k++) { st.rot += dr / n; checkCross(now + k); }
      d.vel = d.vel * 0.6 + (dr / dt) * 0.4;
      d.x = x; d.y = y; d.t = now;
      st.idle = 0;
    }
    function up(id, now) {
      var d = st.drag; if (!d || d.id !== id) return 0;
      now = now || performance.now();
      st.drag = null;
      var v = (now - d.t > 120) ? 0 : d.vel;
      st.om = clamp(v, -8, 8);
      st.maxOm = Math.max(st.maxOm, Math.abs(st.om));
      return st.om;
    }
    function fling(om) { st.om = clamp(om, -8, 8); st.idle = 0; }
    function checkCross(now) {
      for (var i = 0; i < 7; i++) {
        var a = wrap(st.rot + i * STEP), pa = st.prevA[i];
        if (Math.abs(a) < Math.PI / 2 && Math.abs(pa) < Math.PI / 2 && ((pa < 0 && a >= 0) || (pa > 0 && a <= 0))) {
          if (now - st.lastFire[i] > 380) {
            st.crossings++;
            if (now - st.lastNoteAt > 45) sing(i, "spin", now); else st.lastFire[i] = now;
            trackScale(i, now);
          }
        }
        st.prevA[i] = a;
      }
    }

    /* ---------- drawing ---------- */
    function drawPlatform(t) {
      var L = st.L, c = ctx, rx = L.R * 1.2, ry = L.Ry * 1.2, th = L.R * 0.14;
      c.fillStyle = "rgba(0,0,0,0.25)"; ell(c, L.cx, L.cy + th + 8, rx * 1.05, ry * 1.05, 0); c.fill();
      var sg = c.createLinearGradient(L.cx - rx, 0, L.cx + rx, 0);
      sg.addColorStop(0, "#7a2a3a"); sg.addColorStop(0.5, "#d4475a"); sg.addColorStop(1, "#7a2a3a");
      c.fillStyle = sg; c.beginPath(); c.ellipse(L.cx, L.cy, rx, ry, 0, 0, Math.PI); c.lineTo(L.cx - rx, L.cy + th); c.ellipse(L.cx, L.cy + th, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
      /* rim bulbs (flash in the color of the singing donkey) */
      var fl = st.flash.i >= 0 ? clamp(1 - (t - st.flash.t) / 450, 0, 1) : 0;
      for (var k = 0; k < 24; k++) {
        var a = (k / 24) * Math.PI * 2 + st.rot * 0.5, z = Math.cos(a);
        if (z < 0) continue;
        var bx = L.cx + Math.sin(a) * rx, by = L.cy + th * 0.5 + z * ry;
        var on = ((k + Math.floor(t / 300)) % 3) !== 0 || st.reduce;
        c.fillStyle = fl > 0 ? COL[st.flash.i] : on ? "#fff2b0" : "#a8744a";
        ell(c, bx, by, 2.6 * L.u, 2.6 * L.u, 0); c.fill();
      }
      var tg = c.createRadialGradient(L.cx, L.cy - ry * 0.3, 4, L.cx, L.cy, rx);
      tg.addColorStop(0, "#f7e2c4"); tg.addColorStop(1, "#d9b48a");
      c.fillStyle = tg; ell(c, L.cx, L.cy, rx, ry, 0); c.fill();
      c.strokeStyle = "rgba(120,70,40,0.35)"; c.lineWidth = 1;
      for (k = 0; k < 14; k++) {
        var aa = (k / 14) * Math.PI * 2 + st.rot;
        c.beginPath(); c.moveTo(L.cx, L.cy); c.lineTo(L.cx + Math.sin(aa) * rx, L.cy + Math.cos(aa) * ry); c.stroke();
      }
      c.strokeStyle = "#e9c46a"; c.lineWidth = 3; ell(c, L.cx, L.cy, rx, ry, 0); c.stroke();
      /* the brass bell at the front: the note sings when a donkey passes it */
      var bx2 = L.cx, by2 = L.cy + ry + th * 0.5, br = 9 * L.u, ring = fl;
      c.fillStyle = "#3b2416"; c.fillRect(bx2 - 2, by2 - 2, 4, 10 * L.u);
      var bgd = c.createRadialGradient(bx2 - br * 0.3, by2 + br * 0.6, 1, bx2, by2 + br, br * 1.4);
      bgd.addColorStop(0, "#fff6c8"); bgd.addColorStop(0.5, "#e7b93e"); bgd.addColorStop(1, "#8a5f14");
      c.save(); c.translate(bx2, by2 + 6 * L.u); c.rotate(Math.sin(t * 0.04) * 0.4 * ring);
      c.fillStyle = bgd; c.beginPath(); c.moveTo(-br * 0.55, 0); c.quadraticCurveTo(-br * 0.6, br * 1.1, -br, br * 1.3); c.lineTo(br, br * 1.3); c.quadraticCurveTo(br * 0.6, br * 1.1, br * 0.55, 0); c.closePath(); c.fill();
      c.restore();
      if (ring > 0) { c.strokeStyle = "rgba(255,240,180," + ring + ")"; c.lineWidth = 2; ell(c, bx2, by2 + 14 * L.u, 16 * L.u * (1.6 - ring), 8 * L.u * (1.6 - ring), 0); c.stroke(); }
    }
    function drawColumn() {
      var L = st.L, c = ctx, cw = L.R * 0.17;
      var g = c.createLinearGradient(L.cx - cw / 2, 0, L.cx + cw / 2, 0);
      g.addColorStop(0, "#7a4b1c"); g.addColorStop(0.45, "#f3d27a"); g.addColorStop(1, "#7a4b1c");
      c.fillStyle = g; c.fillRect(L.cx - cw / 2, L.cTop, cw, L.cy - L.cTop);
      /* mirror panels */
      for (var k = 0; k < 3; k++) {
        var my = L.cTop + (L.cy - L.cTop) * (0.18 + k * 0.27), mh = (L.cy - L.cTop) * 0.18;
        var mg = c.createLinearGradient(L.cx - cw * 0.3, my, L.cx + cw * 0.3, my + mh);
        mg.addColorStop(0, "#bfe6ff"); mg.addColorStop(0.5, "#5a7fb8"); mg.addColorStop(1, "#d9f0ff");
        c.fillStyle = mg; c.fillRect(L.cx - cw * 0.3, my, cw * 0.6, mh);
      }
    }
    function drawPole(p) {
      var L = st.L, c = ctx, wdt = Math.max(2.5, 5 * p.s * L.u);
      var g = c.createLinearGradient(p.x - wdt, 0, p.x + wdt, 0);
      g.addColorStop(0, "#8a5f14"); g.addColorStop(0.5, "#fff0b0"); g.addColorStop(1, "#8a5f14");
      c.fillStyle = g; c.fillRect(p.x - wdt / 2, p.top, wdt, p.base - p.top);
      c.strokeStyle = "rgba(120,70,10,0.5)"; c.lineWidth = 1;
      for (var y = p.top + 6; y < p.base; y += 9 * p.s) { c.beginPath(); c.moveTo(p.x - wdt / 2, y); c.lineTo(p.x + wdt / 2, y + 4 * p.s); c.stroke(); }
    }
    function drawDonkeyAt(i, p, t) {
      var L = st.L, c = ctx, b = st.buck[i], age = (t - b) / 1000, kick = b && age >= 0 && age < 0.42;
      var face = Math.cos(p.th) >= 0 ? (st.om + (st.drag ? st.drag.vel : 0) > 0.05 ? 1 : -1) : 1;
      /* donkeys face the way the carousel turns at the front, and travel the other way at the back */
      var dirFront = (st.drag ? st.drag.vel : st.om);
      face = (dirFront >= 0 ? 1 : -1) * (p.z >= 0 ? 1 : -1);
      if (Math.abs(dirFront) < 0.05) face = p.z >= 0 ? (i % 2 ? 1 : -1) : (i % 2 ? -1 : 1);
      var hop = kick && !st.reduce ? Math.sin(age / 0.42 * Math.PI) * L.D * 0.18 : 0;
      var sc = p.s, spr = st.spr[i][kick ? 1 : 0][face < 0 ? 1 : 0], sw = SPR_W * (L.D / 100), sh = SPR_H * (L.D / 100);
      c.save();
      c.translate(p.x, p.y - hop);
      c.scale(sc * face, sc);
      if (p.z < 0) c.globalAlpha = 0.86;
      c.drawImage(spr.c, SPR_X0 * L.D / 100 - (-4 * L.D / 100), SPR_Y0 * L.D / 100, sw, sh);
      c.restore();
      if (kick) {
        var q = age / 0.42;
        c.strokeStyle = COL[i]; c.globalAlpha = 1 - q; c.lineWidth = 3 * sc;
        ell(c, p.x, p.y - L.D * sc * 0.7, L.D * sc * (0.5 + q * 0.5), L.D * sc * (0.5 + q * 0.5), 0); c.stroke();
        c.globalAlpha = 1;
      }
    }
    function drawCanopy(t) {
      var L = st.L, c = ctx, rx = L.R * 1.26, ry = L.Ry * 1.26, N = 14, k;
      var segs = [];
      for (k = 0; k < N; k++) {
        var a0 = (k / N) * Math.PI * 2 + st.rot, a1 = ((k + 1) / N) * Math.PI * 2 + st.rot;
        segs.push({ a0: a0, a1: a1, z: Math.cos((a0 + a1) / 2), k: k });
      }
      segs.sort(function (p, q) { return p.z - q.z; });
      for (k = 0; k < segs.length; k++) {
        var s = segs[k], shade = 0.75 + 0.25 * (s.z + 1) / 2;
        c.fillStyle = s.k % 2 ? "rgb(" + Math.round(255 * shade) + "," + Math.round(244 * shade) + "," + Math.round(226 * shade) + ")" : "rgb(" + Math.round(214 * shade) + "," + Math.round(64 * shade) + "," + Math.round(84 * shade) + ")";
        c.beginPath(); c.moveTo(L.cx, L.apex);
        c.lineTo(L.cx + Math.sin(s.a0) * rx, L.cTop + Math.cos(s.a0) * ry);
        c.lineTo(L.cx + Math.sin(s.a1) * rx, L.cTop + Math.cos(s.a1) * ry);
        c.closePath(); c.fill();
      }
      /* scalloped valance, front half */
      var fl = st.flash.i >= 0 ? clamp(1 - (t - st.flash.t) / 450, 0, 1) : 0;
      for (k = 0; k < 28; k++) {
        var a = (k / 28) * Math.PI * 2 + st.rot, z = Math.cos(a);
        if (z < -0.15) continue;
        var x = L.cx + Math.sin(a) * rx, y = L.cTop + z * ry, sr = (8 + 4 * (z + 1)) * L.u * 0.9;
        c.fillStyle = k % 2 ? "#f2c14e" : "#2f8f9d";
        c.beginPath(); c.arc(x, y, sr, 0, Math.PI); c.fill();
        c.fillStyle = fl > 0 ? COL[st.flash.i] : (((k + Math.floor(t / 260)) % 4) && !st.reduce) || st.reduce ? "#fff6c4" : "#c7964a";
        ell(c, x, y + sr * 0.45, 2.4 * L.u, 2.4 * L.u, 0); c.fill();
      }
      /* finial flag */
      c.fillStyle = "#8a5f14"; c.fillRect(L.cx - 1.5, L.apex - 26 * L.u, 3, 26 * L.u);
      var wave = st.reduce ? 0 : Math.sin(t * 0.006) * 4;
      c.fillStyle = "#ffcf3f"; c.beginPath(); c.moveTo(L.cx + 1.5, L.apex - 26 * L.u); c.quadraticCurveTo(L.cx + 14 * L.u, L.apex - 24 * L.u + wave, L.cx + 26 * L.u, L.apex - 20 * L.u); c.lineTo(L.cx + 1.5, L.apex - 13 * L.u); c.fill();
      c.fillStyle = "#fff"; ell(c, L.cx, L.apex - 27 * L.u, 3.5 * L.u, 3.5 * L.u, 0); c.fill();
    }
    function drawHint(t) {
      if (st.hint <= 0) return;
      var L = st.L, c = ctx, ph = (t % 2200) / 2200, a = clamp(st.hint, 0, 1) * Math.sin(ph * Math.PI);
      var y = L.cy + L.Ry * 1.2 + L.R * 0.42, x = L.cx + (ph - 0.5) * L.R * 1.4;
      if (y > L.h - 30) y = L.cy - L.D * 0.4;
      c.globalAlpha = a * 0.9;
      c.fillStyle = "rgba(255,255,255,0.85)"; ell(c, x, y, 18 * L.u, 18 * L.u, 0); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 4; c.lineCap = "round";
      c.beginPath(); c.moveTo(x - 28 * L.u, y); c.lineTo(x - 60 * L.u, y); c.moveTo(x - 50 * L.u, y - 8); c.lineTo(x - 60 * L.u, y); c.lineTo(x - 50 * L.u, y + 8); c.stroke();
      c.globalAlpha = 1;
    }
    function frame(now) {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - (st.last || now)) / 1000); st.last = now;
      var L = st.L, c = ctx, i;
      /* physics: momentum, friction, then a soft detent so a donkey always comes to rest at the bell */
      if (!st.drag) {
        if (Math.abs(st.om) > 0.9) {
          var sub = Math.max(1, Math.ceil(Math.abs(st.om * dt) / (STEP * 0.4)));
          st.om *= Math.exp(-dt * 0.6);
          for (var q = 0; q < sub; q++) { st.rot += st.om * dt / sub; checkCross(now + q); }
        }
        else {
          var target = Math.round(st.rot / STEP) * STEP;
          var acc = (target - st.rot) * 26 - st.om * 11;
          st.om += acc * dt; st.rot += st.om * dt;
        }
        checkCross(now);
        st.idle += dt;
        if (st.idle > 6) st.hint = Math.min(1, st.hint + dt); else st.hint = Math.max(0, st.hint - dt * 3);
      }
      c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      c.drawImage(st.bg.c, 0, 0, L.w, L.h);
      drawPlatform(now);
      var ps = []; for (i = 0; i < 7; i++) { var p = pose(i); p.i = i; ps.push(p); }
      ps.sort(function (a, b) { return a.z - b.z; });
      var colDone = false;
      for (i = 0; i < 7; i++) {
        if (!colDone && ps[i].z >= 0) { drawColumn(); colDone = true; }
        drawPole(ps[i]); drawDonkeyAt(ps[i].i, ps[i], now);
      }
      if (!colDone) drawColumn();
      drawCanopy(now);
      /* fireworks */
      for (i = st.fireworks.length - 1; i >= 0; i--) {
        var f = st.fireworks[i]; f.age += dt * 1000;
        if (!f.done && f.age >= f.at) {
          f.done = true;
          for (var k = 0; k < 26; k++) { var a = (k / 26) * Math.PI * 2, sp = 90 + Math.random() * 60; st.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 1.1, c: f.c, sz: 2.6, note: false, fw: true }); }
        }
        if (f.age > f.at + 100) st.fireworks.splice(i, 1);
      }
      for (i = st.parts.length - 1; i >= 0; i--) {
        var s = st.parts[i]; s.age += dt;
        if (s.age >= s.life) { st.parts.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.fw ? 50 : 160) * dt; s.vx *= 0.985;
        var al = 1 - s.age / s.life;
        c.globalAlpha = al; c.fillStyle = s.c;
        if (s.note) {
          c.beginPath(); c.ellipse(s.x, s.y, 5, 3.8, -0.4, 0, Math.PI * 2); c.fill();
          c.fillRect(s.x + 3.4, s.y - 14, 1.8, 14);
        } else { ell(c, s.x, s.y, s.sz, s.sz, 0); c.fill(); }
      }
      c.globalAlpha = 1;
      drawHint(now);
    }

    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.drag = null; st.om = 0; },
      resize: function () { if (st.running) rebuild(); },
      down: down, move: move, up: up, fling: fling,
      pose: function (i) { var p = pose(i); return { x: Math.round(p.x), y: Math.round(p.y - st.L.D * p.s * 0.6), z: +p.z.toFixed(2), s: +p.s.toFixed(2) }; },
      state: function () { return { rot: +st.rot.toFixed(3), om: +st.om.toFixed(2), front: front(), crossings: st.crossings, taps: st.taps, scales: st.scales, R: Math.round(st.L ? st.L.R : 0), D: Math.round(st.L ? st.L.D : 0), w: st.L ? st.L.w : 0, h: st.L ? st.L.h : 0 }; }
    };
  }

  /* menu card preview: the seven donkeys in a row under fair lights */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var cell = w / 7, sc = Math.min(cell / 122, (h - 6) / 168);
    for (var i = 0; i < 7; i++) {
      c.save(); c.translate(cell * (i + 0.5) - 6 * sc, h - 4 - (i % 2 ? 4 : 0)); c.scale(sc * (i % 2 ? -1 : 1), sc);
      drawDonkey(c, i, i === 3 ? 1 : 0, i % 2 === 1); c.restore();
    }
  }

  window.DonkeyGo = { create: create, preview: preview, NOTES: NOTES };
})();
