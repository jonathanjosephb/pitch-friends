/* Star Weavers (19th mode): CONNECT THE STARS. A night sky of big numbered glowing dots; every dot is one of jj's notes
   (its colour is the note's friend colour) and it sings the moment it is tapped. Tap the pulsing next dot (or drag a
   finger through it) and a ribbon of light weaves across to it. Connect the last dot and the shape closes, flashes, and
   the line-drawing comes ALIVE as a little star creature that sings the tune it was drawn with, note by note, on the
   96 BPM beat, while it dances. Five pictures, five different tunes (Mary Had a Little Lamb, Twinkle Twinkle, Ode to Joy,
   Row Row Row Your Boat, Frere Jacques; all public domain). No wrong answers: any dot can be tapped to hear it, only the
   glowing next dot moves the picture on. Only drawing and game logic live here; app.js plays jj's recordings and voices. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var STEP = 60 / 96;       /* one note per beat of the shared 96 BPM beat */
  var TAU = Math.PI * 2;

  /* the pictures: dots in drawing order (x, y in a loose 0..1 box, deg = scale degree 1..7 of the tune) */
  var PICS = [
    { name: "cat", col: "#ffb347", tune: "Mary Had a Little Lamb",
      pts: [[0.22, 0.15, 3], [0.10, 0.55, 2], [0.30, 0.88, 1], [0.70, 0.88, 2], [0.90, 0.55, 3], [0.78, 0.15, 3], [0.50, 0.33, 3]] },
    { name: "fish", col: "#4fd0ff", tune: "Twinkle Twinkle Little Star",
      pts: [[0.06, 0.50, 1], [0.35, 0.20, 1], [0.62, 0.30, 5], [0.94, 0.12, 5], [0.80, 0.50, 6], [0.94, 0.88, 6], [0.42, 0.80, 5]] },
    { name: "bird", col: "#ff7aa8", tune: "Ode to Joy",
      pts: [[0.05, 0.50, 3], [0.22, 0.20, 3], [0.55, 0.30, 4], [0.95, 0.18, 5], [0.88, 0.55, 5], [0.62, 0.75, 4], [0.35, 0.85, 3], [0.20, 0.62, 2]] },
    { name: "rocket", col: "#b58cff", tune: "Row, Row, Row Your Boat",
      pts: [[0.50, 0.03, 1], [0.68, 0.38, 1], [0.93, 0.85, 1], [0.64, 0.78, 2], [0.50, 0.97, 3], [0.36, 0.78, 3], [0.07, 0.85, 2], [0.32, 0.38, 3]] },
    { name: "bunny", col: "#7dffb0", tune: "Frere Jacques",
      pts: [[0.32, 0.03, 1], [0.14, 0.45, 2], [0.20, 0.95, 3], [0.80, 0.95, 1], [0.86, 0.45, 1], [0.68, 0.03, 2], [0.58, 0.33, 3], [0.42, 0.33, 1]] }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { var c1 = 1.8, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h, to, f) {
    var a = hexRgb(h), b = hexRgb(to);
    return "rgb(" + Math.round(lerp(a[0], b[0], f)) + "," + Math.round(lerp(a[1], b[1], f)) + "," + Math.round(lerp(a[2], b[2], f)) + ")";
  }
  function now() { return performance.now() / 1000; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
  function star4(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 8; k++) { var a = rot + k * Math.PI / 4, rr = k % 2 ? r * 0.26 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function star5(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 10; k++) { var a = rot - Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }

  /* a closed polygon with softly rounded corners, sampled into many points (the creature's body outline) */
  function roundedPoly(P, rad, per) {
    var n = P.length, out = [], i, k;
    for (i = 0; i < n; i++) {
      var a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n];
      var p1 = [lerp(b[0], a[0], rad), lerp(b[1], a[1], rad)], p2 = [lerp(b[0], d[0], rad), lerp(b[1], d[1], rad)];
      for (k = 0; k <= per; k++) {
        var u = k / per, v = 1 - u;
        out.push([v * v * p1[0] + 2 * u * v * b[0] + u * u * p2[0], v * v * p1[1] + 2 * u * v * b[1] + u * u * p2[1]]);
      }
    }
    return out;
  }

  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, last: 0, L: null, bg: null, idx: 0, next: 1, dots: [], segs: [], parts: [], trail: [], taps: 0, lastAct: 0,
      playBtn: null, auto: false, autoPlays: 0,
      phase: "draw", closeT: 0, alive: null, sing: null, done: 0, hintT: 0, pulses: [], dust: [], bgStars: [], shoot: null, nextBtn: null,
      body: null, ptaps: 0, tunes: 0, pictures: 0, flash: 0
    };
    var rnd = rng((Date.now() & 0xffff) + 19);
    var i0;
    for (i0 = 0; i0 < 90; i0++) st.bgStars.push({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 1.6, p: rnd() * TAU, s: 0.6 + rnd() * 2.2 });
    for (i0 = 0; i0 < 70; i0++) st.dust.push({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 2.2, p: rnd() * TAU, s: 1 + rnd() * 3 });

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var L = { w: w, h: h, dpr: dpr, land: w > h * 1.15 };
      L.topPad = L.land ? h * 0.13 : h * 0.12;
      L.botPad = L.land ? h * 0.2 : h * 0.17;
      L.box = Math.max(120, Math.min(w * (L.land ? 0.6 : 0.88), h - L.topPad - L.botPad));
      L.cx = w / 2; L.cy = L.topPad + (h - L.topPad - L.botPad) / 2;
      L.R = clamp(L.box * 0.062, 20, 34);
      return L;
    }
    function buildBg() {
      var L = st.L, b = document.createElement("canvas");
      b.width = Math.round(L.w * L.dpr); b.height = Math.round(L.h * L.dpr);
      var c = b.getContext("2d"); c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      var g = c.createLinearGradient(0, 0, 0, L.h); g.addColorStop(0, "#060a2a"); g.addColorStop(0.6, "#161650"); g.addColorStop(1, "#2a1a5e");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.h);
      var neb = [[0.2, 0.25, "#5b3fd0", 0.34], [0.85, 0.6, "#1fa0c0", 0.24], [0.5, 0.95, "#c04fa0", 0.26], [0.9, 0.1, "#3f60e0", 0.2]];
      neb.forEach(function (n) {
        var rg = c.createRadialGradient(L.w * n[0], L.h * n[1], 0, L.w * n[0], L.h * n[1], Math.max(L.w, L.h) * 0.5);
        rg.addColorStop(0, rgba(n[2], n[3])); rg.addColorStop(1, rgba(n[2], 0));
        c.fillStyle = rg; c.fillRect(0, 0, L.w, L.h);
      });
      /* a soft crescent moon */
      var mx = L.w * 0.86, my = L.h * 0.09, mr = Math.min(L.w, L.h) * 0.035;
      c.fillStyle = "rgba(255,244,200,0.85)"; circ(c, mx, my, mr); c.fill();
      c.globalCompositeOperation = "destination-out"; circ(c, mx + mr * 0.5, my - mr * 0.2, mr * 0.9); c.fill();
      st.bg = b;
    }

    /* map the picture to the screen: fit its bounding box into the square, keep its shape */
    function place() {
      var L = st.L, pic = PICS[st.idx], P = pic.pts, i;
      var x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (i = 0; i < P.length; i++) { x0 = Math.min(x0, P[i][0]); x1 = Math.max(x1, P[i][0]); y0 = Math.min(y0, P[i][1]); y1 = Math.max(y1, P[i][1]); }
      var bw = x1 - x0, bh = y1 - y0, sc = Math.min(L.box * 0.84 / bw, L.box * 0.84 / bh);
      var ox = L.cx - (x0 + bw / 2) * sc, oy = L.cy - (y0 + bh / 2) * sc;
      st.map = { sc: sc, ox: ox, oy: oy, cx: L.cx, cy: L.cy };
      var keep = st.dots.map(function (d) { return d.lit; });
      st.dots = P.map(function (p, k) { return { x: p[0] * sc + ox, y: p[1] * sc + oy, deg: p[2] - 1, k: k, lit: keep[k] || 0, wob: 0, born: now() + k * 0.05 }; });
      st.nextBtn = { x: L.w / 2, y: L.h - L.botPad * 0.5, r: Math.min(46, L.botPad * 0.42) };
      /* creature outline */
      var rp = roundedPoly(P.map(function (p) { return [p[0] * sc + ox, p[1] * sc + oy]; }), 0.26, 7);
      var mx = 0, my = 0; rp.forEach(function (q) { mx += q[0]; my += q[1]; });
      st.body = { poly: rp, cx: mx / rp.length, cy: my / rp.length, size: Math.max(bw, bh) * sc };
    }
    function U(ux, uy) { var m = st.map; return [ux * m.sc + m.ox, uy * m.sc + m.oy]; }

    function newPicture(idx) {
      st.idx = idx % PICS.length; st.next = 1; st.phase = "draw"; st.segs = []; st.alive = null; st.sing = null; st.parts = []; st.trail = [];
      st.dots = []; st.lastAct = now(); st.hintT = 0; st.pulses = []; st.ptaps = 0;
      place();
      st.dots.forEach(function (d) { d.lit = 0; });
      st.dots[0].lit = 1; st.dots[0].wob = 1; /* dot 1 is already lit: it starts the line */
      if (hooks.onPicture) hooks.onPicture(st.idx, st.pictures === 0);
    }

    function burst(x, y, col, n, kind) {
      for (var k = 0; k < n; k++) {
        var a = rnd() * TAU, sp = 40 + rnd() * 150;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0, max: 0.6 + rnd() * 0.7, s: 3 + rnd() * 6, col: col, kind: kind || "star", r: rnd() * TAU, vr: (rnd() - 0.5) * 5 });
      }
    }
    function addSeg(a, b, col1, col2) { st.segs.push({ a: a, b: b, t0: now(), dur: 0.3, c1: col1, c2: col2, ph: rnd() * TAU }); }

    function hitDot(x, y) {
      var best = null, bd = 1e9, rr = st.L.R * 1.75 + 8;
      st.dots.forEach(function (d) { var dd = Math.hypot(d.x - x, d.y - y); if (dd < rr && dd < bd) { bd = dd; best = d; } });
      return best;
    }

    /* a dot is connected: its note rings, the ribbon weaves over from the last dot */
    function connect(d, kind) {
      var prev = st.dots[st.next - 1];
      d.lit = 1; d.wob = 1;
      addSeg(prev, d, BRIGHT[prev.deg], BRIGHT[d.deg]);
      st.next += 1;
      burst(d.x, d.y, BRIGHT[d.deg], 12);
      if (hooks.onNote) hooks.onNote(NOTES[d.deg], d.deg, 1, kind || "next");
      if (st.next >= st.dots.length) { /* that was the last dot: close the shape, then the picture wakes up */
        st.phase = "close"; st.closeT = now() + 0.42;
        addSeg(d, st.dots[0], BRIGHT[d.deg], BRIGHT[st.dots[0].deg]);
      }
    }

    function startSing(first) {
      var pic = PICS[st.idx], degs = pic.pts.map(function (p) { return p[2] - 1; });
      var delay = 0.12, t0 = now() + delay;
      st.sing = { t0: t0, n: degs.length, end: t0 + degs.length * STEP + 0.7 };
      st.pulses = degs.map(function (d, k) { return { t: t0 + k * STEP, deg: d, k: k }; });
      if (hooks.onSing) hooks.onSing(degs, STEP, delay, first);
    }
    function finishTransform() {
      st.phase = "alive"; st.alive = { t0: now() }; st.flash = 1;
      st.done = Math.max(st.done, st.idx + 1); st.pictures += 1; st.tunes += 1;
      burst(st.body.cx, st.body.cy, "#fff6b0", 36, "star");
      startSing(true);
    }

    function nextPicture() {
      st.auto = false;
      if (hooks.onSkip) hooks.onSkip();
      newPicture(st.idx + 1);
    }

    /* Play / Stop button (jj: play each song through): the stars light up one by one while the current
       picture's tune plays all the way through on the 96 BPM beat. Stop silences it and keeps the picture. */
    function autoPlaying() { return !!(st.auto && st.sing && now() < st.sing.end); }
    function playBtnHit(x, y) { var b = st.playBtn; return b && Math.hypot(x - b.x, y - b.y) <= b.r + 6; }
    function stopAuto() {
      if (!st.auto) return;
      st.auto = false;
      if (hooks.onStopPlay) hooks.onStopPlay();
      st.sing = null; st.pulses = [];
    }
    function toggleAuto() {
      if (autoPlaying()) { stopAuto(); return "stop"; }
      if (st.auto) st.auto = false;
      if (hooks.onStopPlay) hooks.onStopPlay();
      st.auto = true; st.autoPlays += 1;
      startSing(false);
      return "play";
    }

    /* pointer: tap */
    function down(x, y) {
      var t = now();
      if (playBtnHit(x, y)) { st.lastAct = t; return { action: "play:" + toggleAuto() }; }
      st.lastAct = t; st.taps += 1; st.ptaps += 1; st.hintT = 0;
      st.trail.push({ x: x, y: y, t: t });
      if (st.auto) { stopAuto(); }   // touching the sky stops a play-through
      if (st.phase === "alive") {
        var nb = st.nextBtn;
        if (st.sing && t > st.sing.end - 0.3 && Math.hypot(x - nb.x, y - nb.y) < nb.r * 1.5) { nextPicture(); return { action: "next" }; }
        var B = st.body;
        if (Math.hypot(x - B.cx, y - B.cy) < B.size * 0.55) { /* tap the creature: it sings its tune again, at once */
          st.pulses = []; startSing(false); burst(x, y, "#fff6b0", 10);
          return { action: "again" };
        }
        burst(x, y, "#ffffff", 5);
        return null;
      }
      if (st.phase === "close") return null;
      var d = hitDot(x, y);
      if (!d) { burst(x, y, "#cfe0ff", 4); return null; }
      if (d.k === st.next) { connect(d, "next"); return { dot: d.k, action: "connect" }; }
      /* any other dot just sings (lit ones and the ones still waiting) */
      d.wob = 1; burst(d.x, d.y, BRIGHT[d.deg], 6);
      if (hooks.onNote) hooks.onNote(NOTES[d.deg], d.deg, 0.9, "other");
      return { dot: d.k, action: "play" };
    }
    /* dragging a finger: weaves a trail, and passing through the glowing next dot connects it */
    function move(x, y) {
      var t = now();
      st.lastAct = t;
      st.trail.push({ x: x, y: y, t: t });
      if (st.trail.length > 60) st.trail.shift();
      if (st.phase !== "draw") return;
      var nd = st.dots[st.next];
      if (nd && Math.hypot(nd.x - x, nd.y - y) < st.L.R * 1.5) connect(nd, "drag");
    }

    function update(dt, t) {
      if (st.phase === "close" && t >= st.closeT) { st.phase = "wake"; st.wakeT = t; st.flash = 0; }
      if (st.phase === "wake" && t - st.wakeT >= 0.9) finishTransform();
      /* idle hint: after a pause, a spark runs from the last dot to the next dot and the voice may repeat */
      if (st.phase === "draw" && t - st.lastAct > 5) {
        if (!st.hintT || t - st.hintT > 7) { st.hintT = t; if (hooks.onHint) hooks.onHint(st.idx); }
      }
      /* a finished tune waits for a touch for a while, then the sky moves on by itself */
      if (st.phase === "alive" && st.sing && t > st.sing.end + 11 && t - st.lastAct > 11) nextPicture();
      if (!st.shoot && rnd() < dt * 0.12) st.shoot = { x: rnd() * st.L.w * 0.7 + st.L.w * 0.3, y: rnd() * st.L.h * 0.3, t: t };
      if (st.shoot && t - st.shoot.t > 1.1) st.shoot = null;
    }

    /* ---------------- drawing ---------------- */
    function glowLine(c, pts, w, col, alpha) {
      c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
      c.lineCap = "round"; c.lineJoin = "round";
      c.lineWidth = w * 3.2; c.strokeStyle = rgba(col, 0.13 * alpha); c.stroke();
      c.lineWidth = w * 1.8; c.strokeStyle = rgba(col, 0.3 * alpha); c.stroke();
      c.lineWidth = w; c.strokeStyle = rgba(col, 0.85 * alpha); c.stroke();
      c.lineWidth = Math.max(1.2, w * 0.38); c.strokeStyle = "rgba(255,255,255," + 0.95 * alpha + ")"; c.stroke();
    }
    function segPoints(s, p, t, amp) {
      var a = s.a, b = s.b, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, out = [], n = 16;
      for (var k = 0; k <= n; k++) {
        var u = k / n * p, off = Math.sin(u * Math.PI * 3 + t * 5 + s.ph) * amp * Math.sin(Math.min(1, u * 1.0) * Math.PI);
        out.push([a.x + dx * u + nx * off, a.y + dy * u + ny * off]);
      }
      return out;
    }
    function drawDot(c, d, t, isNext) {
      var L = st.L, R = L.R, age = clamp((t - d.born) / 0.4, 0, 1), s = easeOutBack(age);
      d.wob = Math.max(0, d.wob - 0.04);
      var pulse = isNext ? 0.5 + 0.5 * Math.sin(t * 6) : 0, r = R * (isNext ? 1.12 + 0.12 * pulse : d.lit ? 1.0 : 0.82) * (1 + d.wob * 0.3 * Math.sin(d.wob * 12)) * s;
      var col = BRIGHT[d.deg];
      c.save();
      c.globalCompositeOperation = "lighter";
      var hr = r * (isNext ? 2.7 + pulse * 0.6 : d.lit ? 2.2 : 1.5);
      var g = c.createRadialGradient(d.x, d.y, r * 0.3, d.x, d.y, hr);
      g.addColorStop(0, rgba(col, isNext ? 0.75 : d.lit ? 0.6 : 0.28)); g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g; circ(c, d.x, d.y, hr); c.fill();
      c.restore();
      if (isNext) { /* ring that breathes outward: "tap me" */
        var rp = (t * 1.3) % 1;
        c.save(); c.strokeStyle = "rgba(255,255,255," + (0.8 * (1 - rp)) + ")"; c.lineWidth = 3; circ(c, d.x, d.y, r * (1.1 + rp * 1.2)); c.stroke(); c.restore();
      }
      circ(c, d.x, d.y, r);
      var cg = c.createRadialGradient(d.x - r * 0.3, d.y - r * 0.35, r * 0.1, d.x, d.y, r);
      cg.addColorStop(0, "#ffffff"); cg.addColorStop(0.5, d.lit || isNext ? col : mix(COL[d.deg], "#ffffff", 0.2)); cg.addColorStop(1, COL[d.deg]);
      c.fillStyle = cg; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = isNext ? "#ffffff" : "rgba(255,255,255,0.75)"; c.stroke();
      c.fillStyle = "#2b1a4a"; c.font = "900 " + Math.round(r * 1.08) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(d.k + 1), d.x, d.y + r * 0.06);
    }

    function drawRibbons(c, t) {
      var i, k;
      c.save(); c.globalCompositeOperation = "lighter";
      for (i = 0; i < st.segs.length; i++) {
        var s = st.segs[i], p = clamp((t - s.t0) / s.dur, 0, 1), pe = easeOut(p);
        var pts = segPoints(s, pe, t, st.L.R * 0.12 * (p < 1 ? 1.6 : 1));
        var col = st.phase === "alive" || st.phase === "wake" ? s.c2 : s.c1;
        var fade = st.phase === "wake" ? clamp(1 - (t - st.wakeT) / 0.6, 0, 1) : st.phase === "alive" ? 0 : 1;
        if (fade <= 0) continue;
        var g = c.createLinearGradient(s.a.x, s.a.y, s.b.x, s.b.y); g.addColorStop(0, s.c1); g.addColorStop(1, s.c2);
        c.beginPath(); pts.forEach(function (q, j) { if (j) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
        c.lineCap = "round"; c.lineJoin = "round";
        c.globalAlpha = fade;
        c.lineWidth = st.L.R * 0.95; c.strokeStyle = rgba(col, 0.12); c.stroke();
        c.lineWidth = st.L.R * 0.55; c.strokeStyle = rgba(col, 0.3); c.stroke();
        c.lineWidth = Math.max(3, st.L.R * 0.24); c.strokeStyle = g; c.stroke();
        c.lineWidth = Math.max(1.3, st.L.R * 0.08); c.strokeStyle = "rgba(255,255,255,0.95)"; c.stroke();
        /* sparkles riding the ribbon */
        for (k = 0; k < 3; k++) {
          var u = ((t * 0.35 + k / 3 + i * 0.17) % 1) * pe, sx = lerp(s.a.x, s.b.x, u), sy = lerp(s.a.y, s.b.y, u) + Math.sin(u * 9 + t * 4 + k) * 4;
          c.fillStyle = "rgba(255,255,255," + (0.5 + 0.4 * Math.sin(t * 7 + k * 2 + i)) * fade + ")"; star4(c, sx, sy, st.L.R * 0.26, t + k); c.fill();
        }
        if (p < 1) { /* bright comet head with a tail */
          var hx = pts[pts.length - 1][0], hy = pts[pts.length - 1][1];
          var hg = c.createRadialGradient(hx, hy, 0, hx, hy, st.L.R * 1.1); hg.addColorStop(0, "rgba(255,255,255,0.95)"); hg.addColorStop(1, rgba(s.c2, 0));
          c.fillStyle = hg; circ(c, hx, hy, st.L.R * 1.1); c.fill();
        }
        c.globalAlpha = 1;
      }
      c.restore();
    }

    function drawGuide(c, t) {
      /* a faint dotted line from the last dot to the next one, and an idle spark that runs along it */
      var a = st.dots[st.next - 1], b = st.dots[st.next];
      if (!a || !b) return;
      c.save();
      c.setLineDash([2, 10]); c.lineCap = "round"; c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,0.35)";
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
      if (st.hintT) { /* hint: a glowing fingertip slides over */
        var u = ((t - st.hintT) * 0.7) % 1.4; u = clamp(u, 0, 1);
        var hx = lerp(a.x, b.x, easeOut(u)), hy = lerp(a.y, b.y, easeOut(u)), al = u < 1 ? 1 : 0;
        c.globalCompositeOperation = "lighter";
        var g = c.createRadialGradient(hx, hy, 0, hx, hy, 40); g.addColorStop(0, "rgba(255,255,255," + 0.9 * al + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g; circ(c, hx, hy, 40); c.fill();
      }
      c.restore();
    }

    /* ---------- the creature ---------- */
    function pulseNow(t) {
      var best = 0, open = 0, k, last = -1;
      if (!st.sing) return { pulse: 0, open: 0, last: -1 };
      for (k = 0; k < st.pulses.length; k++) {
        var p = st.pulses[k], dt = t - p.t;
        if (dt >= 0) {
          last = k;
          var env = Math.exp(-dt * 4.5); if (env > best) best = env;
        }
      }
      if (last >= 0) { var pl = st.pulses[last], dl = t - pl.t; if (dl < (last === st.pulses.length - 1 ? 0.7 : STEP * 0.8)) open = 0.55 + 0.45 * Math.exp(-dl * 3); }
      return { pulse: best, open: open, last: last };
    }
    function drawCreature(c, t, dt) {
      var B = st.body, pic = PICS[st.idx], col = pic.col, pn = pulseNow(t), tf = 1;
      if (st.phase === "wake") tf = clamp((t - st.wakeT) / 0.9, 0, 1);
      if (st.phase === "close" || tf <= 0) return;
      var beatPh = (t / STEP) % 1, bob = Math.sin(beatPh * TAU) * B.size * 0.012;
      var hop = pn.pulse * B.size * 0.05, sq = 1 + pn.pulse * 0.07, sway = Math.sin(t * TAU / (STEP * 2)) * 0.07 * (st.phase === "alive" ? 1 : 0);
      var sc = easeOutBack(tf) * (tf < 1 ? 1 : 1);
      c.save();
      c.translate(B.cx, B.cy - hop + bob); c.rotate(sway); c.scale(sc / sq * 1.0, sc * sq);
      /* body path */
      var wob = B.size * 0.007 * (1 + pn.pulse * 2.5);
      function bodyPath() {
        c.beginPath();
        B.poly.forEach(function (q, i) {
          var x = q[0] - B.cx, y = q[1] - B.cy, an = Math.atan2(y, x), w = Math.sin(t * 3.2 + an * 3) * wob;
          var px = x + Math.cos(an) * w, py = y + Math.sin(an) * w;
          if (i) c.lineTo(px, py); else c.moveTo(px, py);
        });
        c.closePath();
      }
      /* glow underlay */
      c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = "round";
      bodyPath(); c.lineWidth = B.size * 0.09; c.strokeStyle = rgba(col, 0.1 + 0.12 * pn.pulse); c.stroke();
      bodyPath(); c.lineWidth = B.size * 0.045; c.strokeStyle = rgba(col, 0.22 + 0.2 * pn.pulse); c.stroke();
      c.restore();
      bodyPath();
      var g = c.createRadialGradient(-B.size * 0.12, -B.size * 0.2, B.size * 0.05, 0, 0, B.size * 0.7);
      g.addColorStop(0, mix(col, "#ffffff", 0.55)); g.addColorStop(0.55, col); g.addColorStop(1, mix(col, "#2a1060", 0.55));
      c.globalAlpha = clamp(tf * 1.4, 0, 1) * 0.97; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
      c.save(); bodyPath(); c.clip();
      /* star dust skin */
      var m = st.map, k;
      st.dust.forEach(function (q, i) {
        var x = (q.x - 0.5) * B.size * 1.1, y = (q.y - 0.5) * B.size * 1.1, tw = 0.5 + 0.5 * Math.sin(t * q.s + q.p);
        c.fillStyle = "rgba(255,255,255," + (0.25 + 0.6 * tw) + ")"; star4(c, x, y, q.r * 2.2 * (0.6 + tw), t * 0.3 + i); c.fill();
      });
      deco(c, pic, t, pn, "in");
      c.restore();
      /* ribbon outline in light */
      bodyPath(); c.lineJoin = "round";
      c.save(); c.globalCompositeOperation = "lighter"; c.lineWidth = Math.max(3, B.size * 0.03); c.strokeStyle = "rgba(255,255,255,0.85)"; c.stroke(); c.restore();
      deco(c, pic, t, pn, "out");
      face(c, pic, t, pn);
      /* every note lights its own corner of the body */
      if (st.sing) st.pulses.forEach(function (p) {
        var dtp = t - p.t; if (dtp < 0 || dtp > 0.9) return;
        var d = st.dots[p.k], x = d.x - B.cx, y = d.y - B.cy, e = dtp / 0.9;
        c.save(); c.globalCompositeOperation = "lighter";
        var rg = c.createRadialGradient(x, y, 0, x, y, st.L.R * (1.2 + 2.2 * e)); rg.addColorStop(0, rgba(BRIGHT[p.deg], 0.8 * (1 - e))); rg.addColorStop(1, rgba(BRIGHT[p.deg], 0));
        c.fillStyle = rg; circ(c, x, y, st.L.R * (1.2 + 2.2 * e)); c.fill();
        c.strokeStyle = "rgba(255,255,255," + 0.9 * (1 - e) + ")"; c.lineWidth = 3; circ(c, x, y, st.L.R * (0.5 + 1.6 * e)); c.stroke();
        c.restore();
      });
      c.restore();
    }
    /* unit point -> creature-local */
    function lp(ux, uy) { var q = U(ux, uy); return [q[0] - st.body.cx, q[1] - st.body.cy]; }
    function deco(c, pic, t, pn, layer) {
      var B = st.body, S = B.size, p, q, k;
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      var dark = "rgba(40,20,80,0.55)", light = "rgba(255,255,255,0.55)";
      if (pic.name === "cat") {
        if (layer === "in") {
          [[0.245, 0.29], [0.755, 0.29]].forEach(function (e) { p = lp(e[0], e[1]); ell(c, p[0], p[1], S * 0.05, S * 0.085, e[0] < 0.5 ? 0.25 : -0.25); c.fillStyle = "rgba(255,150,190,0.8)"; c.fill(); });
          c.strokeStyle = dark; c.lineWidth = S * 0.02;
          [0.42, 0.5, 0.58].forEach(function (x) { p = lp(x, 0.37); q = lp(x, x === 0.5 ? 0.47 : 0.45); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); });
        } else {
          c.strokeStyle = light; c.lineWidth = S * 0.012;
          [[0.32, 0.67, 0.0, 0.58], [0.32, 0.70, -0.01, 0.70], [0.32, 0.73, 0.0, 0.82], [0.68, 0.67, 1.0, 0.58], [0.68, 0.70, 1.01, 0.70], [0.68, 0.73, 1.0, 0.82]].forEach(function (w) {
            p = lp(w[0], w[1]); q = lp(w[2], w[3] + Math.sin(t * 3 + w[0]) * 0.01); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
          });
        }
      } else if (pic.name === "fish") {
        if (layer === "in") {
          c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = S * 0.012;
          for (k = 0; k < 10; k++) { var cx = 0.46 + (k % 5) * 0.07 + (k > 4 ? 0.035 : 0), cy = 0.36 + Math.floor(k / 5) * 0.16; p = lp(cx, cy); c.beginPath(); c.arc(p[0], p[1], S * 0.04, 0.2, Math.PI - 0.2); c.stroke(); }
          c.strokeStyle = dark; c.lineWidth = S * 0.02; p = lp(0.36, 0.5); c.beginPath(); c.arc(p[0], p[1], S * 0.14, -0.9, 0.9); c.stroke();
        } else { /* bubbles rise from the mouth */
          for (k = 0; k < 3; k++) { var u = ((t * 0.5 + k / 3) % 1); p = lp(0.03, 0.46); c.strokeStyle = "rgba(255,255,255," + 0.8 * (1 - u) + ")"; c.lineWidth = 2; circ(c, p[0] - u * S * 0.08 + Math.sin(u * 9 + k) * 5, p[1] - u * S * 0.35, S * (0.015 + 0.02 * k * 0.5)); c.stroke(); }
        }
      } else if (pic.name === "bird") {
        if (layer === "in") {
          p = lp(0.52, 0.56); c.save(); c.translate(p[0], p[1]); c.rotate(-0.35 + Math.sin(t * 4) * 0.12 * (0.4 + pn.pulse * 2));
          ell(c, 0, 0, S * 0.19, S * 0.085, 0); c.fillStyle = "rgba(90,30,120,0.35)"; c.fill(); c.strokeStyle = light; c.lineWidth = S * 0.012; c.stroke();
          for (k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(-S * 0.04 + k * S * 0.05, -S * 0.04); c.lineTo(S * 0.1 + k * S * 0.04, S * 0.0); c.stroke(); }
          c.restore();
          c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = S * 0.012;
          [0.2, 0.32, 0.44].forEach(function (y) { p = lp(0.84, 0.2 + (y - 0.2) * 0.9); q = lp(0.66, y + 0.18); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); });
        } else { /* beak */
          p = lp(0.05, 0.5); q = lp(0.2, 0.43); var r2 = lp(0.2, 0.58);
          c.beginPath(); c.moveTo(p[0] - S * 0.01, p[1]); c.lineTo(q[0], q[1]); c.lineTo(r2[0], r2[1]); c.closePath(); c.fillStyle = "#ffb12e"; c.fill(); c.strokeStyle = "#fff3c0"; c.lineWidth = S * 0.012; c.stroke();
        }
      } else if (pic.name === "rocket") {
        if (layer === "in") {
          c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = S * 0.035; p = lp(0.36, 0.7); q = lp(0.64, 0.7); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
          p = lp(0.5, 0.25); circ(c, p[0], p[1], S * 0.065); c.fillStyle = "rgba(140,230,255,0.9)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = S * 0.012; c.stroke();
        } else { /* flame */
          p = lp(0.5, 0.97); var fl = 1 + Math.sin(t * 22) * 0.14 + pn.pulse * 0.4;
          c.save(); c.globalCompositeOperation = "lighter";
          c.beginPath(); c.moveTo(p[0] - S * 0.07, p[1] - S * 0.02); c.quadraticCurveTo(p[0] - S * 0.09, p[1] + S * 0.1 * fl, p[0], p[1] + S * 0.22 * fl); c.quadraticCurveTo(p[0] + S * 0.09, p[1] + S * 0.1 * fl, p[0] + S * 0.07, p[1] - S * 0.02); c.closePath();
          c.fillStyle = "rgba(255,170,60,0.85)"; c.fill();
          c.beginPath(); c.moveTo(p[0] - S * 0.035, p[1]); c.quadraticCurveTo(p[0], p[1] + S * 0.16 * fl, p[0] + S * 0.035, p[1]); c.fillStyle = "rgba(255,255,200,0.9)"; c.fill();
          c.restore();
        }
      } else if (pic.name === "bunny") {
        if (layer === "in") {
          [[0.35, 0.2, 0.15], [0.65, 0.2, -0.15]].forEach(function (e) { p = lp(e[0], e[1]); ell(c, p[0], p[1], S * 0.04, S * 0.12, e[2]); c.fillStyle = "rgba(255,150,190,0.75)"; c.fill(); });
          p = lp(0.5, 0.78); ell(c, p[0], p[1], S * 0.2, S * 0.14, 0); c.fillStyle = "rgba(255,255,255,0.28)"; c.fill();
        } else { /* tail pom */
          p = lp(0.9, 0.9); circ(c, p[0], p[1], S * 0.06 * (1 + pn.pulse * 0.3)); c.fillStyle = "#fffdf0"; c.fill(); c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2; c.stroke();
        }
      }
      c.restore();
    }
    var EYES = { cat: [[0.36, 0.55], [0.64, 0.55]], fish: [[0.22, 0.42]], bird: [[0.24, 0.40]], rocket: [[0.43, 0.5], [0.57, 0.5]], bunny: [[0.38, 0.6], [0.62, 0.6]] };
    var MOUTH = { cat: [0.5, 0.69], fish: [0.1, 0.55], bird: [0.26, 0.66], rocket: [0.5, 0.6], bunny: [0.5, 0.7] };
    function face(c, pic, t, pn) {
      var S = st.body.size, er = S * (pic.name === "fish" ? 0.055 : 0.052), blink = (t % 3.7) > 3.58 ? 0.12 : 1, k, p;
      EYES[pic.name].forEach(function (e) {
        p = lp(e[0], e[1]);
        c.save(); c.translate(p[0], p[1]); c.scale(1, blink);
        circ(c, 0, 0, er); c.fillStyle = "#fff"; c.fill();
        circ(c, er * 0.12 + Math.sin(t * 1.3) * er * 0.1, er * 0.1, er * 0.62); c.fillStyle = "#24104a"; c.fill();
        circ(c, er * 0.28, -er * 0.25, er * 0.22); c.fillStyle = "#fff"; c.fill();
        c.restore();
        if (pic.name !== "fish" && pic.name !== "bird") { circ(c, p[0] + (e[0] < 0.5 ? -er * 1.5 : er * 1.5), p[1] + er * 1.6, er * 0.7); c.fillStyle = "rgba(255,120,160,0.5)"; c.fill(); }
      });
      var m = lp(MOUTH[pic.name][0], MOUTH[pic.name][1]), w = S * 0.07;
      c.save(); c.translate(m[0], m[1]); c.lineCap = "round";
      if (pn.open > 0.05) { ell(c, 0, w * 0.2, w * 0.7, w * (0.25 + 0.8 * pn.open), 0); c.fillStyle = "#3a0f35"; c.fill(); ell(c, 0, w * (0.5 + 0.2 * pn.open), w * 0.42, w * 0.2 * pn.open + 0.5, 0); c.fillStyle = "#ff7c9c"; c.fill(); }
      else { c.beginPath(); c.arc(0, 0, w * 0.7, 0.25, Math.PI - 0.25); c.lineWidth = Math.max(2, S * 0.014); c.strokeStyle = "#3a0f35"; c.stroke(); }
      c.restore();
      if (pic.name === "bunny") { p = lp(0.5, 0.735); c.fillStyle = "#fff"; c.fillRect(p[0] - S * 0.028, p[1], S * 0.026, S * 0.04); c.fillRect(p[0] + S * 0.002, p[1], S * 0.026, S * 0.04); }
      if (pic.name === "cat") { p = lp(0.5, 0.61); c.beginPath(); c.moveTo(p[0] - S * 0.028, p[1]); c.lineTo(p[0] + S * 0.028, p[1]); c.lineTo(p[0], p[1] + S * 0.03); c.closePath(); c.fillStyle = "#ff7ca8"; c.fill(); }
    }

    function drawNextBtn(c, t) {
      if (st.phase !== "alive" || !st.sing || t < st.sing.end - 0.4) return;
      var b = st.nextBtn, k = clamp((t - (st.sing.end - 0.4)) / 0.4, 0, 1), s = easeOutBack(k) * (1 + 0.06 * Math.sin(t * 5)), r = b.r;
      c.save(); c.translate(b.x, b.y); c.scale(s, s);
      c.save(); c.globalCompositeOperation = "lighter";
      var g = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.2); g.addColorStop(0, "rgba(255,230,120,0.7)"); g.addColorStop(1, "rgba(255,230,120,0)"); c.fillStyle = g; circ(c, 0, 0, r * 2.2); c.fill(); c.restore();
      star5(c, 0, 0, r * 1.15, Math.sin(t * 2) * 0.1); c.fillStyle = "#ffd23f"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#fff6c0"; c.lineJoin = "round"; c.stroke();
      c.beginPath(); c.moveTo(-r * 0.28, -r * 0.4); c.lineTo(r * 0.46, 0); c.lineTo(-r * 0.28, r * 0.4); c.closePath(); c.fillStyle = "#5a2d9c"; c.fill();
      c.restore();
    }
    function drawHud(c, t) {
      var L = st.L, n = PICS.length, r = Math.min(13, L.w * 0.03), gap = r * 2.9, x0 = L.w / 2 - (n - 1) * gap / 2, y = L.topPad * 0.5, k;
      for (k = 0; k < n; k++) {
        var cur = k === st.idx, done = k < st.done;
        c.save(); c.translate(x0 + k * gap, y);
        if (cur) { var s = 1 + 0.12 * Math.sin(t * 4); c.scale(s, s); }
        star5(c, 0, 0, cur ? r * 1.25 : r, 0);
        c.fillStyle = done ? PICS[k].col : cur ? "#fff6b0" : "rgba(255,255,255,0.18)"; c.fill();
        c.lineWidth = 2; c.strokeStyle = done || cur ? "#fff" : "rgba(255,255,255,0.4)"; c.stroke();
        c.restore();
      }
    }
    function drawPlayBtn(c, t) {
      var L = st.L, r = L.w > L.h ? 24 : 27;
      var b = { x: L.w - 10 - r, y: Math.max(L.topPad * 0.5, 12 + r), r: r };
      st.playBtn = b;
      var on = autoPlaying(), cx = b.x, cy = b.y;
      c.save();
      var gl = c.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.7);
      gl.addColorStop(0, on ? "rgba(255,120,150,0.5)" : "rgba(255,226,122,0.5)"); gl.addColorStop(1, "rgba(255,226,122,0)");
      c.fillStyle = gl; circ(c, cx, cy, r * 1.7); c.fill();
      var g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
      if (on) { g.addColorStop(0, "#ff8aa6"); g.addColorStop(1, "#c8263a"); } else { g.addColorStop(0, "#fff0b0"); g.addColorStop(1, "#e8a21a"); }
      c.fillStyle = g; circ(c, cx, cy, r); c.fill();
      c.lineWidth = 3; c.strokeStyle = "#fff6dc"; c.stroke();
      if (on) {
        var sq = r * 0.62; c.beginPath();
        if (c.roundRect) c.roundRect(cx - sq / 2, cy - sq / 2, sq, sq, 4); else c.rect(cx - sq / 2, cy - sq / 2, sq, sq);
        c.fillStyle = "#fff8ec"; c.fill();
      } else {
        c.beginPath(); c.moveTo(cx - r * 0.28, cy - r * 0.44); c.lineTo(cx + r * 0.46, cy); c.lineTo(cx - r * 0.28, cy + r * 0.44); c.closePath();
        c.fillStyle = "#3a1c6e"; c.fill();
      }
      c.restore();
    }
    function drawTrail(c, t) {
      var tr = st.trail; while (tr.length && t - tr[0].t > 0.55) tr.shift();
      if (tr.length < 2) return;
      c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
      for (var i = 1; i < tr.length; i++) {
        var a = tr[i - 1], b = tr[i], age = 1 - (t - b.t) / 0.55; if (age <= 0 || b.t - a.t > 0.25) continue;
        c.strokeStyle = "rgba(190,225,255," + 0.7 * age + ")"; c.lineWidth = 3 + age * 12; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        c.strokeStyle = "rgba(255,255,255," + age + ")"; c.lineWidth = 1.5 + age * 3; c.stroke();
      }
      c.restore();
    }

    function draw(t, dt) {
      var c = ctx, L = st.L, k;
      c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      c.drawImage(st.bg, 0, 0, L.w, L.h);
      c.save(); c.globalCompositeOperation = "lighter";
      st.bgStars.forEach(function (s) {
        var tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        c.fillStyle = "rgba(255,255,255," + 0.75 * tw + ")"; star4(c, s.x * L.w, s.y * L.h, s.r * 2.2 * (0.6 + tw * 0.6), 0); c.fill();
      });
      if (st.shoot) { var u = (t - st.shoot.t) / 1.1; c.strokeStyle = "rgba(255,255,255," + (1 - u) + ")"; c.lineWidth = 2.5; c.lineCap = "round"; c.beginPath(); c.moveTo(st.shoot.x - u * 220, st.shoot.y + u * 110); c.lineTo(st.shoot.x - u * 220 - 50, st.shoot.y + u * 110 + 25); c.stroke(); }
      c.restore();
      drawHud(c, t);
      drawPlayBtn(c, t);
      if (st.phase === "draw") drawGuide(c, t);
      drawRibbons(c, t);
      if (st.phase === "wake") { var q = clamp((t - st.wakeT) / 0.9, 0, 1); c.save(); c.globalCompositeOperation = "lighter"; var fg = c.createRadialGradient(st.body.cx, st.body.cy, 0, st.body.cx, st.body.cy, st.body.size * (0.2 + q)); fg.addColorStop(0, "rgba(255,250,200," + 0.9 * (1 - q) + ")"); fg.addColorStop(1, "rgba(255,250,200,0)"); c.fillStyle = fg; c.fillRect(0, 0, L.w, L.h); c.restore(); }
      if (st.phase === "wake" || st.phase === "alive") drawCreature(c, t, dt);
      if (st.phase !== "alive") for (k = 0; k < st.dots.length; k++) {
        if (st.phase === "wake") break;
        drawDot(c, st.dots[k], t, st.phase === "draw" && k === st.next);
      }
      drawTrail(c, t);
      drawNextBtn(c, t);
      for (k = st.parts.length - 1; k >= 0; k--) {
        var p = st.parts[k]; p.life += dt; if (p.life > p.max) { st.parts.splice(k, 1); continue; }
        p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = clamp(1.5 * (1 - p.life / p.max), 0, 1); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; star4(c, 0, 0, p.s * 1.5, 0); c.fill(); c.restore();
      }
      /* first-picture prompt */
      if (st.phase === "draw" && st.taps === 0 && st.pictures === 0) {
        var pu = 0.5 + 0.5 * Math.sin(t * 5), tw = Math.min(L.w * 0.7, 300), th = 46, hx = L.w / 2, hy = L.h - L.botPad * 0.5;
        c.save(); c.translate(hx, hy); c.scale(1 + 0.05 * pu, 1 + 0.05 * pu);
        c.beginPath(); if (c.roundRect) c.roundRect(-tw / 2, -th / 2, tw, th, 23); else c.rect(-tw / 2, -th / 2, tw, th);
        c.fillStyle = "rgba(255,246,190,0.95)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#4a2a8c"; c.font = "900 " + Math.round(th * 0.44) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAP THE STARS IN ORDER!", 0, 2); c.restore();
      }
    }

    function frame() {
      if (!st.running) return;
      var t = now(), dt = st.last ? Math.min(0.05, t - st.last) : 0.016;
      st.last = t;
      update(dt, t); draw(t, dt);
      st.raf = requestAnimationFrame(frame);
    }
    function rebuild() {
      st.L = layout();
      canvas.width = Math.round(st.L.w * st.L.dpr); canvas.height = Math.round(st.L.h * st.L.dpr);
      buildBg(); place();
    }

    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.lastAct = now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.parts = []; st.trail = []; },
      reset: function (idx) { st.done = 0; st.taps = 0; st.pictures = 0; st.tunes = 0; if (!st.L) st.L = layout(); st.dots = []; newPicture(idx || 0); },
      resize: function () { if (st.running) { var lit = st.dots.map(function (d) { return d.lit; }); rebuild(); st.dots.forEach(function (d, i) { d.lit = lit[i]; d.born = 0; }); } },
      down: down, move: move,
      goto: function (i) { st.auto = false; if (hooks.onSkip) hooks.onSkip(); newPicture(i); },
      togglePlay: toggleAuto,
      next: nextPicture,
      dotPoint: function (k) { var d = st.dots[k]; return d ? { x: Math.round(d.x), y: Math.round(d.y) } : null; },
      bodyPoint: function () { return { x: Math.round(st.body.cx), y: Math.round(st.body.cy) }; },
      nextPoint: function () { return { x: Math.round(st.nextBtn.x), y: Math.round(st.nextBtn.y) }; },
      draw: function (dt) { update(dt || 0.016, now()); draw(now(), dt || 0.016); },
      state: function () {
        return { idx: st.idx, name: PICS[st.idx].name, next: st.next, dots: st.dots.length, phase: st.phase, taps: st.taps, ptaps: st.ptaps, done: st.done, pictures: st.pictures,
          autoPlaying: autoPlaying(), autoPlays: st.autoPlays, tune: PICS[st.idx].tune,
          playButton: st.playBtn ? { x: Math.round(st.playBtn.x - st.playBtn.r), y: Math.round(st.playBtn.y - st.playBtn.r), w: Math.round(st.playBtn.r * 2), h: Math.round(st.playBtn.r * 2) } : null,
          sing: st.sing ? { n: st.sing.n, end: +(st.sing.end - now()).toFixed(2) } : null, w: st.L ? st.L.w : 0, h: st.L ? st.L.h : 0, R: st.L ? st.L.R : 0 };
      }
    };
  }

  /* menu card preview: a night sky, a half-woven fish constellation and its glowing line */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#080c34"); g.addColorStop(1, "#2a1a5e"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    var r = rng(5), k;
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (k = 0; k < 26; k++) { star4(c, r() * w, r() * h, 1 + r() * 2, 0); c.fill(); }
    var pts = PICS[1].pts, sc = Math.min(w * 0.4, h * 1.05), ox = w * 0.28, oy = h * 0.06;
    var P = pts.map(function (p) { return [p[0] * sc + ox, p[1] * sc * 0.9 + oy, p[2] - 1]; });
    c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
    for (k = 0; k < 5; k++) { c.beginPath(); c.moveTo(P[k][0], P[k][1]); c.lineTo(P[k + 1][0], P[k + 1][1]); c.lineWidth = 7; c.strokeStyle = rgba(BRIGHT[P[k][2]], 0.25); c.stroke(); c.lineWidth = 3; c.strokeStyle = rgba(BRIGHT[P[k + 1][2]], 0.9); c.stroke(); c.lineWidth = 1; c.strokeStyle = "#fff"; c.stroke(); }
    c.restore();
    var dr = Math.min(10, h * 0.11);
    P.forEach(function (p, i) {
      c.save(); c.globalCompositeOperation = "lighter"; var rg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], dr * 2.2); rg.addColorStop(0, rgba(BRIGHT[p[2]], 0.7)); rg.addColorStop(1, rgba(BRIGHT[p[2]], 0)); c.fillStyle = rg; circ(c, p[0], p[1], dr * 2.2); c.fill(); c.restore();
      circ(c, p[0], p[1], dr); c.fillStyle = i < 6 ? BRIGHT[p[2]] : "#cfd6ff"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#2b1a4a"; c.font = "900 " + Math.round(dr * 1.2) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), p[0], p[1] + 0.5);
    });
    /* a tiny alive creature on the right */
    var cx = w * 0.84, cy = h * 0.52, s = h * 0.24;
    c.save(); c.translate(cx, cy);
    c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(-s * 0.2, -s * 1.2, s * 0.6, -s * 0.2); c.lineTo(s * 1.2, -s * 0.7); c.lineTo(s * 1.1, s * 0.7); c.lineTo(s * 0.6, s * 0.2); c.quadraticCurveTo(-s * 0.2, s * 1.1, -s, 0); c.closePath();
    var cg = c.createLinearGradient(-s, -s, s, s); cg.addColorStop(0, "#c4f0ff"); cg.addColorStop(1, "#4fd0ff"); c.fillStyle = cg; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
    circ(c, -s * 0.45, -s * 0.2, s * 0.16); c.fillStyle = "#fff"; c.fill(); circ(c, -s * 0.42, -s * 0.18, s * 0.08); c.fillStyle = "#24104a"; c.fill();
    c.restore();
    c.fillStyle = "#ffe45c"; star4(c, w * 0.7, h * 0.2, 6, 0.3); c.fill(); star4(c, w * 0.95, h * 0.28, 4, 0); c.fill();
  }

  window.StarWeavers = { create: create, preview: preview, NOTES: NOTES, STEP: STEP, PICS: PICS };
})();
