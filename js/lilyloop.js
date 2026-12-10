/* Lily Pad Loop (20th mode): a LOOPING SEQUENCER disguised as a night pond. Eight big lily pads sit in a ring; a dragonfly
   flies round the ring on the shared 96 BPM beat, one pad per beat, and every frog it passes sings its note. Tap a pad and
   its frog switches at once to the next of jj's notes (C D E F G A B, then asleep) and sings it; the loop the child builds keeps
   playing round and round. Tap the big lotus in the middle for a surprise tune. Only drawing and game logic live here; app.js
   plays jj's recordings on the audio clock. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  var N = 8;
  var TUNES = [
    [0, 0, 4, 4, 5, 5, 4, -1], [2, 1, 0, 1, 2, 2, 2, -1], [2, 2, 3, 4, 4, 3, 2, 1], [0, 1, 2, 3, 4, 5, 6, -1],
    [6, 5, 4, 3, 2, 1, 0, -1], [0, 0, 0, 1, 2, 2, 1, 2], [0, 2, 4, 6, 4, 2, 0, -1], [4, 2, 4, 2, 5, 4, 2, -1]
  ];
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function now() { return performance.now() / 1000; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function geom(W, H) {
    var R = Math.min(W, H) * 0.35;
    var g = { W: W, H: H, cx: W / 2, cy: H / 2, R: R, pr: R * 0.37, lr: R * 0.36, pads: [] };
    for (var i = 0; i < N; i++) { var a = -Math.PI / 2 + i * TAU / N; g.pads.push({ x: g.cx + Math.cos(a) * R, y: g.cy + Math.sin(a) * R, a: a }); }
    return g;
  }

  function drawBg(c, g, t, stars) {
    var W = g.W, H = g.H;
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#071a2b"); bg.addColorStop(0.5, "#0b3040"); bg.addColorStop(1, "#06222a");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    stars.forEach(function (s) { c.fillStyle = "rgba(255,255,255," + (0.35 + 0.35 * Math.sin(t * 1.6 + s[3])) + ")"; circ(c, s[0] * W, s[1] * H * 0.5, s[2]); c.fill(); });
    /* moon reflected in the water as wobbling stripes */
    var mx = W * 0.82, my = H * 0.17, mr = Math.min(W, H) * 0.07;
    var gl = c.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
    gl.addColorStop(0, "rgba(255,244,190,0.35)"); gl.addColorStop(1, "rgba(255,244,190,0)");
    c.fillStyle = gl; c.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    c.fillStyle = "#fff4c2"; circ(c, mx, my, mr); c.fill();
    c.fillStyle = "rgba(240,215,150,0.5)"; circ(c, mx - mr * 0.3, my - mr * 0.2, mr * 0.22); c.fill(); circ(c, mx + mr * 0.35, my + mr * 0.3, mr * 0.15); c.fill();
    for (var k = 0; k < 9; k++) {
      var yy = H * 0.72 + k * H * 0.028;
      var w = mr * (1.7 - k * 0.12) + Math.sin(t * 2 + k) * 4;
      c.fillStyle = "rgba(255,244,190," + (0.28 - k * 0.025) + ")";
      c.fillRect(mx - w + Math.sin(t * 1.5 + k * 0.9) * 6, yy, w * 2, 3);
    }
  }
  function reeds(c, g, t) {
    function reed(x, base, h, ph) {
      c.strokeStyle = "#0f3d2a"; c.lineWidth = 5; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + Math.sin(t * 0.9 + ph) * 9, base - h * 0.5, x + Math.sin(t * 0.9 + ph) * 16, base - h); c.stroke();
      c.fillStyle = "#5a3a22"; var tx = x + Math.sin(t * 0.9 + ph) * 16;
      ell(c, tx, base - h - 14, 6, 17, Math.sin(t * 0.9 + ph) * 0.1); c.fill();
    }
    var H = g.H, W = g.W;
    for (var i = 0; i < 4; i++) { reed(W * 0.03 + i * 14, H, H * (0.28 + i * 0.05), i); reed(W * 0.97 - i * 14, H, H * (0.26 + i * 0.04), i + 2); }
  }
  function drawPad(c, x, y, r, tilt, glow) {
    c.save(); c.translate(x, y); c.scale(1, 0.82);
    if (glow > 0) { c.fillStyle = "rgba(255,255,200," + glow * 0.3 + ")"; circ(c, 0, 0, r * 1.25); c.fill(); }
    c.fillStyle = "rgba(0,20,15,0.45)"; circ(c, 2, 8, r); c.fill();
    var gr = c.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r);
    gr.addColorStop(0, "#7fd66a"); gr.addColorStop(1, "#2f8a3e");
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, 0.3 + tilt, TAU - 0.3 + tilt); c.closePath(); c.fill();
    c.strokeStyle = "rgba(20,80,40,0.55)"; c.lineWidth = 2;
    for (var k = 0; k < 5; k++) { var a = 0.9 + k * 1.1 + tilt; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); c.stroke(); }
    c.restore();
  }
  function drawFrog(c, x, y, s, note, sing, t) {
    var col = COL[note], br = BRIGHT[note];
    var sq = 1 + sing * 0.18 * Math.sin(sing * 9), bob = Math.sin(t * 2 + x) * 1.5 - sing * s * 0.25;
    c.save(); c.translate(x, y + bob); c.scale(1 / sq, sq);
    if (sing > 0.02) { c.fillStyle = rgba(br, 0.35 * sing); circ(c, 0, -s * 0.1, s * (1.1 + sing * 0.5)); c.fill(); }
    c.fillStyle = col; ell(c, 0, 0, s * 0.82, s * 0.66, 0); c.fill();
    c.fillStyle = "rgba(255,255,255,0.28)"; ell(c, -s * 0.2, -s * 0.25, s * 0.4, s * 0.16, -0.3); c.fill();
    c.fillStyle = "rgba(255,255,255,0.55)"; ell(c, 0, s * 0.2, s * 0.5, s * 0.3, 0); c.fill();
    [-1, 1].forEach(function (d) {
      c.fillStyle = col; circ(c, d * s * 0.42, -s * 0.62, s * 0.3); c.fill();
      c.fillStyle = "#fff"; circ(c, d * s * 0.42, -s * 0.64, s * 0.21); c.fill();
      c.fillStyle = "#1a1a2e"; circ(c, d * s * 0.42 + d * 1, -s * 0.62 + sing * 1.5, s * 0.1); c.fill();
    });
    c.fillStyle = "#5b1220";
    if (sing > 0.05) { ell(c, 0, s * 0.08, s * 0.3, s * (0.08 + 0.2 * Math.min(1, sing * 1.3)), 0); c.fill(); }
    else { c.strokeStyle = "#5b1220"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.arc(0, -s * 0.04, s * 0.3, 0.25, Math.PI - 0.25); c.stroke(); }
    c.restore();
    /* number badge */
    var by = y + s * 0.78;
    c.fillStyle = "#fff"; circ(c, x, by, s * 0.27); c.fill();
    c.fillStyle = col; c.font = "bold " + Math.round(s * 0.36) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(note + 1), x, by + 1);
  }
  function drawBud(c, x, y, s, t) {
    c.fillStyle = "#ffd1e6"; ell(c, x, y - s * 0.1 + Math.sin(t * 1.5 + x) * 1.5, s * 0.3, s * 0.42, 0); c.fill();
    c.fillStyle = "#ff9ec8"; ell(c, x, y - s * 0.05, s * 0.18, s * 0.34, 0); c.fill();
    c.fillStyle = "#fff"; c.font = "bold " + Math.round(s * 0.3) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "rgba(255,255,255,0.8)"; c.fillText("z", x + s * 0.45, y - s * 0.4); c.fillText("z", x + s * 0.62, y - s * 0.62);
  }
  function drawLotus(c, x, y, r, t, spin) {
    c.save(); c.translate(x, y);
    var gl = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.5);
    gl.addColorStop(0, "rgba(255,170,220,0.5)"); gl.addColorStop(1, "rgba(255,170,220,0)");
    c.fillStyle = gl; circ(c, 0, 0, r * 1.5); c.fill();
    var pulse = 1 + 0.04 * Math.sin(t * 3);
    c.rotate(spin);
    for (var layer = 0; layer < 2; layer++) {
      var n = 10, rr = r * (layer ? 0.75 : 1) * pulse;
      for (var k = 0; k < n; k++) {
        var a = k * TAU / n + layer * Math.PI / n;
        c.save(); c.rotate(a); c.fillStyle = layer ? "#ff8fc4" : "#ffc2dd"; ell(c, 0, -rr * 0.62, rr * 0.2, rr * 0.5, 0); c.fill(); c.restore();
      }
    }
    c.fillStyle = "#ffe45c"; circ(c, 0, 0, r * 0.4); c.fill();
    c.fillStyle = "#fff6c8";
    c.beginPath();
    for (var q = 0; q < 10; q++) { var aa = -Math.PI / 2 + q * Math.PI / 5 - spin, rd = q % 2 ? r * 0.12 : r * 0.28; c.lineTo(Math.cos(aa) * rd, Math.sin(aa) * rd); }
    c.closePath(); c.fill();
    c.restore();
  }
  function drawFly(c, x, y, ang, t, col) {
    c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2);
    var gl = c.createRadialGradient(0, 0, 2, 0, 0, 40);
    gl.addColorStop(0, rgba(col, 0.55)); gl.addColorStop(1, rgba(col, 0));
    c.fillStyle = gl; circ(c, 0, 0, 40); c.fill();
    var fl = Math.sin(t * 55);
    c.fillStyle = "rgba(200,240,255,0.55)";
    [-1, 1].forEach(function (d) {
      ell(c, d * 20, -8, 22, 7 + fl * 3, d * (0.35 + fl * 0.15)); c.fill();
      ell(c, d * 18, 6, 18, 6 - fl * 3, d * (-0.3 - fl * 0.15)); c.fill();
    });
    c.strokeStyle = "#2c8fb8"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 24); c.stroke();
    c.strokeStyle = "#7fe0ff"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, 22); c.stroke();
    c.fillStyle = "#2c8fb8"; circ(c, 0, -15, 7); c.fill();
    c.fillStyle = "#fff"; circ(c, -3, -17, 2.5); c.fill(); circ(c, 3, -17, 2.5); c.fill();
    c.restore();
  }

  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, g: null, slots: [0, 0, 4, 4, 5, 5, 4, -1], sing: [0, 0, 0, 0, 0, 0, 0, 0], squash: [0, 0, 0, 0, 0, 0, 0, 0],
      ripples: [], parts: [], lastSlot: -99, spin: 0, spinV: 0, taps: 0, surprises: 0, laps: 0, hits: 0, last: 0, stars: [], tuneIdx: 0, lastAct: 0, hintT: 0
    };
    var rand = rng(77);
    for (var i = 0; i < 60; i++) st.stars.push([rand(), rand(), 0.6 + rand() * 1.4, rand() * 6]);

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var W = canvas.clientWidth || 360, H = canvas.clientHeight || 640;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.g = geom(W, H);
    }
    function clock() { return hooks.clock ? hooks.clock() : null; }
    function ripple(x, y, note) { st.ripples.push({ x: x, y: y, t: now(), col: BRIGHT[note] }); if (st.ripples.length > 24) st.ripples.shift(); }
    function burst(x, y, note, n) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * TAU, sp = 30 + Math.random() * 70;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 1, col: BRIGHT[note], r: 2 + Math.random() * 3 });
      }
    }
    function hit(i) {
      var n = st.slots[i];
      if (n < 0) return;
      var p = st.g.pads[i];
      st.sing[i] = 1; st.hits++;
      ripple(p.x, p.y, n); burst(p.x, p.y - st.g.pr * 0.4, n, 6);
    }
    function pick(x, y) {
      var g = st.g, best = -1, bd = 1e9, i;
      if (Math.hypot(x - g.cx, y - g.cy) < g.lr * 1.1) return { lotus: true };
      for (i = 0; i < N; i++) { var d = Math.hypot(x - g.pads[i].x, y - g.pads[i].y); if (d < bd) { bd = d; best = i; } }
      return bd < g.pr * 1.35 ? { pad: best } : null;
    }
    function down(x, y) {
      if (!st.g) return null;
      var h = pick(x, y);
      st.lastAct = now(); st.taps++;
      if (!h) return null;
      if (h.lotus) {
        var tune;
        do { tune = Math.floor(Math.random() * TUNES.length); } while (tune === st.tuneIdx);
        st.tuneIdx = tune; st.slots = TUNES[tune].slice(); st.surprises++; st.spinV = 9;
        for (var i = 0; i < N; i++) { st.squash[i] = 1; if (st.slots[i] >= 0) { ripple(st.g.pads[i].x, st.g.pads[i].y, st.slots[i]); } }
        burst(st.g.cx, st.g.cy, 6, 24);
        if (hooks.onSurprise) hooks.onSurprise(st.slots.slice(), tune);
        return { lotus: true };
      }
      var v = st.slots[h.pad];
      var nv = v >= 6 ? -1 : v + 1;
      st.slots[h.pad] = nv; st.squash[h.pad] = 1;
      var p = st.g.pads[h.pad];
      if (nv >= 0) { st.sing[h.pad] = 1; ripple(p.x, p.y, nv); burst(p.x, p.y - st.g.pr * 0.4, nv, 8); }
      if (hooks.onPad) hooks.onPad(h.pad, nv);
      return { pad: h.pad, note: nv };
    }

    function frame() {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var c = ctx, g = st.g, t = now(), dt = Math.min(0.05, t - (st.last || t)); st.last = t;
      if (!g) return;
      var ck = clock(), phase = -1;
      if (ck && ck.t0 != null) phase = (ck.now - ck.t0) / ck.step;
      var slot = phase < 0 ? -1 : Math.floor(phase);
      if (slot !== st.lastSlot) {
        if (slot >= 0) { hit(slot % N); if (slot % N === N - 1) st.laps++; }
        st.lastSlot = slot;
      }
      var ph = phase < 0 ? 0 : phase;
      drawBg(c, g, t, st.stars); reeds(c, g, t);
      /* ripples */
      st.ripples = st.ripples.filter(function (r) { return t - r.t < 1.6; });
      st.ripples.forEach(function (r) {
        var u = (t - r.t) / 1.6;
        for (var k = 0; k < 2; k++) {
          var uu = Math.max(0, u - k * 0.15);
          c.strokeStyle = rgba(r.col, (1 - uu) * 0.7); c.lineWidth = 4 * (1 - uu) + 1;
          ell(c, r.x, r.y + g.pr * 0.2, g.pr * (0.7 + uu * 2.6), g.pr * (0.7 + uu * 2.6) * 0.5, 0); c.stroke();
        }
      });
      /* the ring path */
      c.strokeStyle = "rgba(180,240,255,0.12)"; c.lineWidth = 3; c.setLineDash([6, 10]); circ(c, g.cx, g.cy, g.R); c.stroke(); c.setLineDash([]);
      /* pads and frogs */
      for (var i = 0; i < N; i++) {
        var p = g.pads[i], n = st.slots[i];
        st.sing[i] = Math.max(0, st.sing[i] - dt * 2.2); st.squash[i] = Math.max(0, st.squash[i] - dt * 3);
        var wob = Math.sin(t * 1.3 + i) * 0.05, yy = p.y + Math.sin(t * 1.7 + i * 1.3) * 3 + st.squash[i] * 5;
        drawPad(c, p.x, yy, g.pr, wob, st.sing[i]);
        if (n >= 0) drawFrog(c, p.x, yy - g.pr * 0.15, g.pr * 0.6, n, st.sing[i], t); else drawBud(c, p.x, yy, g.pr * 0.6, t);
      }
      /* lotus */
      st.spin += st.spinV * dt; st.spinV *= 0.96;
      drawLotus(c, g.cx, g.cy, g.lr, t, st.spin);
      /* dragonfly */
      var ang = -Math.PI / 2 + ph * TAU / N, fr = g.R * 1.02 + Math.sin(t * 6) * 3;
      var fx = g.cx + Math.cos(ang) * fr, fy = g.cy + Math.sin(ang) * fr - 10 - Math.abs(Math.sin(ph * Math.PI)) * 8;
      drawFly(c, fx, fy, ang + Math.PI / 2, t, "#7fe0ff");
      /* particles */
      st.parts = st.parts.filter(function (q) { return q.life > 0; });
      st.parts.forEach(function (q) {
        q.life -= dt * 1.1; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 20 * dt;
        c.fillStyle = rgba(q.col, Math.max(0, q.life)); circ(c, q.x, q.y, q.r * (0.5 + q.life)); c.fill();
      });
      /* a hint: if nothing touched for a while, the lotus winks */
      if (t - st.lastAct > 14 && Math.floor(t * 2) % 2 === 0) { c.strokeStyle = "rgba(255,230,120,0.7)"; c.lineWidth = 5; circ(c, g.cx, g.cy, g.lr * 1.15); c.stroke(); }
    }
    return {
      start: function () { if (st.running) return; st.running = true; resize(); st.last = 0; st.lastAct = now(); st.lastSlot = -99; st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); },
      reset: function () { st.slots = TUNES[0].slice(); st.taps = 0; st.surprises = 0; st.laps = 0; st.hits = 0; st.lastSlot = -99; },
      resize: resize, down: down, move: function () {},
      slots: function () { return st.slots; },
      padPoint: function (i) { return st.g ? { x: st.g.pads[i].x, y: st.g.pads[i].y } : null; },
      lotusPoint: function () { return st.g ? { x: st.g.cx, y: st.g.cy } : null; },
      setSlots: function (a) { st.slots = a.slice(0, N); },
      state: function () { return { slots: st.slots.slice(), taps: st.taps, surprises: st.surprises, laps: st.laps, hits: st.hits, running: st.running }; }
    };
  }

  function preview(canvas) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 140, H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = geom(W, H), r = rng(5), stars = [];
    for (var i = 0; i < 20; i++) stars.push([r(), r(), 0.5 + r(), r() * 6]);
    drawBg(c, g, 1, stars);
    var s = [0, 2, 4, 2, 5, 4, -1, 1];
    g.pads.forEach(function (p, k) { drawPad(c, p.x, p.y, g.pr, 0, 0); if (s[k] >= 0) drawFrog(c, p.x, p.y - g.pr * 0.15, g.pr * 0.6, s[k], 0, 1); });
    drawLotus(c, g.cx, g.cy, g.lr, 1, 0);
  }
  window.LilyLoop = { create: create, preview: preview, TUNES: TUNES };
})();
