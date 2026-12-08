/* Twin Eggs (18th mode): an EAR MEMORY game. A meadow of identical eggs, and every egg hides a chick that sings one
   of jj's notes. Tap an egg and it cracks open and its chick sings; tap a second egg and if it sings the SAME note
   the two are twins: they dance, sing together and stay out. If the notes are different the chicks say "uh-oh" and
   both tuck back in, so the child has to REMEMBER which egg sang what, by ear (the eggs all look the same, so the
   sound is the only clue). Tap an open chick to hear its note again. Every level has more twin pairs (3, 4, 5, 6, 7)
   and the notes get closer together; when all the twins are out they sing their notes up the meadow, lowest to
   highest, with the scale-degree numbers lighting up. No wrong answers, no timer, nothing is ever lost.
   Only drawing and game logic live here; app.js plays jj's recordings, the cheers and the kid voices. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var PAIRS = [3, 4, 5, 6, 7];
  var INK = "rgba(60,36,30,0.78)";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var STEP = 0.3;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(h, to, f) {
    var a = hexRgb(h), b = hexRgb(to);
    return "rgb(" + Math.round(lerp(a[0], b[0], f)) + "," + Math.round(lerp(a[1], b[1], f)) + "," + Math.round(lerp(a[2], b[2], f)) + ")";
  }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }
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
  function heart(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); c.closePath();
  }
  function now() { return performance.now() / 1000; }
  function shuffle(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* which notes hide in the eggs on a level: first wide apart (1 3 5), then more and closer together */
  function pickDegrees(level, r) {
    var n = PAIRS[Math.min(level, PAIRS.length - 1)];
    var spaced = [[0, 2, 4], [1, 3, 5], [2, 4, 6], [0, 3, 5], [1, 4, 6], [0, 2, 5], [1, 3, 6]];
    if (level === 0) return spaced[Math.floor(r() * spaced.length)].slice();
    var all = shuffle([0, 1, 2, 3, 4, 5, 6], r);
    return all.slice(0, n).sort(function (a, b) { return a - b; });
  }

  /* ------------------------------ art: a chick in an egg, a nest, accessories ------------------------------ */
  function eggPath(c, rx, ry, cy) {
    c.beginPath();
    for (var k = 0; k <= 48; k++) {
      var a = k / 48 * Math.PI * 2, s = Math.sin(a), x = Math.cos(a) * rx * (1 + 0.15 * s), y = cy + s * ry;
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }
  /* the shell edge is a zig-zag line at height cutY */
  function zigzag(c, rx, cutY, teeth) {
    var x0 = -rx * 1.2, x1 = rx * 1.2, w = (x1 - x0) / teeth;
    c.moveTo(x0, cutY);
    for (var k = 1; k <= teeth; k++) c.lineTo(x0 + w * k, cutY + (k % 2 ? -rx * 0.12 : rx * 0.12));
  }
  function drawShell(c, W, H, seed, part, glow) {
    var rx = W / 2, ry = H / 2, cy = -ry, cutY = -H * 0.5;
    c.save();
    c.beginPath();
    if (part === "bottom") { zigzag(c, rx, cutY, 7); c.lineTo(rx * 1.3, 4); c.lineTo(-rx * 1.3, 4); c.closePath(); }
    else if (part === "top") { zigzag(c, rx, cutY, 7); c.lineTo(rx * 1.3, -H * 1.3); c.lineTo(-rx * 1.3, -H * 1.3); c.closePath(); }
    else { c.rect(-rx * 2, -H * 2, rx * 4, H * 3); }
    c.clip();
    eggPath(c, rx, ry, cy);
    var g = c.createRadialGradient(-rx * 0.35, cy - ry * 0.4, rx * 0.1, 0, cy, ry * 1.15);
    g.addColorStop(0, "#fffdf2"); g.addColorStop(0.55, "#fbe9bf"); g.addColorStop(1, "#e6bf80");
    c.fillStyle = g; c.fill();
    var r = rng(seed * 31 + 7), k;
    c.save(); eggPath(c, rx, ry, cy); c.clip();
    for (k = 0; k < 9; k++) { ell(c, (r() - 0.5) * W * 0.8, cy + (r() - 0.5) * H * 0.8, W * (0.02 + r() * 0.03), W * (0.015 + r() * 0.02), r() * 3); c.fillStyle = "rgba(150,100,50,0.28)"; c.fill(); }
    c.restore();
    c.lineWidth = Math.max(2, W * 0.035); c.strokeStyle = INK; c.lineJoin = "round"; eggPath(c, rx, ry, cy); c.stroke();
    if (part === "bottom" || part === "top") {
      c.beginPath(); zigzag(c, rx, cutY, 7); c.stroke();
    }
    c.restore();
    if (part !== "bottom") { /* gloss */
      c.save(); c.globalAlpha = 0.55; ell(c, -rx * 0.42, cy - ry * 0.45, rx * 0.16, ry * 0.12, -0.6); c.fillStyle = "#fff"; c.fill(); c.restore();
    }
    if (glow > 0) {
      c.save(); c.globalCompositeOperation = "lighter"; eggPath(c, rx * 1.06, ry * 1.04, cy); c.lineWidth = W * 0.09; c.strokeStyle = "rgba(255,230,120," + (0.75 * glow) + ")"; c.stroke(); c.restore();
    }
  }
  function drawNestBack(c, W) {
    var rx = W * 0.66, ry = W * 0.24;
    ell(c, 0, -ry * 0.1, rx, ry, 0); c.fillStyle = "#6b4423"; c.fill();
    ell(c, 0, -ry * 0.25, rx * 0.86, ry * 0.7, 0); c.fillStyle = "#4a2d15"; c.fill();
  }
  function drawNestFront(c, W, seed) {
    var rx = W * 0.66, ry = W * 0.24, r = rng(seed * 7 + 1), k;
    c.save(); c.lineCap = "round";
    c.beginPath(); c.ellipse(0, -ry * 0.1, rx, ry, 0, 0.02, Math.PI - 0.02);
    c.lineWidth = W * 0.13; c.strokeStyle = "#a9733a"; c.stroke();
    c.lineWidth = W * 0.045; c.strokeStyle = "#d9a15c";
    for (k = 0; k < 9; k++) {
      var a = 0.2 + k * (Math.PI - 0.4) / 8 + (r() - 0.5) * 0.2, x = Math.cos(a) * rx, y = -ry * 0.1 + Math.sin(a) * ry;
      c.beginPath(); c.moveTo(x - W * 0.09, y + W * 0.01 - r() * W * 0.03); c.lineTo(x + W * 0.1, y - W * 0.01 + r() * W * 0.03); c.stroke();
    }
    c.beginPath(); c.ellipse(0, -ry * 0.1, rx, ry, 0, 0.02, Math.PI - 0.02); c.lineWidth = Math.max(1.5, W * 0.03); c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  /* a hat or trinket for each scale degree so twins are easy to spot once they are out */
  function drawAccessory(c, deg, R) {
    var k;
    c.lineJoin = "round"; c.lineCap = "round"; c.lineWidth = Math.max(1.5, R * 0.06); c.strokeStyle = INK;
    if (deg === 0) { /* 1: red bow */
      c.translate(R * 0.5, -R * 0.82);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-R * 0.42, -R * 0.25); c.lineTo(-R * 0.42, R * 0.25); c.closePath(); c.fillStyle = "#ff4d6a"; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(R * 0.42, -R * 0.25); c.lineTo(R * 0.42, R * 0.25); c.closePath(); c.fill(); c.stroke();
      circ(c, 0, 0, R * 0.12); c.fillStyle = "#ffd0d8"; c.fill(); c.stroke();
    } else if (deg === 1) { /* 2: flower */
      c.translate(R * 0.42, -R * 0.86);
      for (k = 0; k < 5; k++) { var a = k * Math.PI * 2 / 5; circ(c, Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2, R * 0.16); c.fillStyle = "#fff"; c.fill(); c.stroke(); }
      circ(c, 0, 0, R * 0.13); c.fillStyle = "#ffcf2e"; c.fill(); c.stroke();
    } else if (deg === 2) { /* 3: golden crown */
      c.translate(0, -R * 0.92);
      c.beginPath(); c.moveTo(-R * 0.4, R * 0.12); c.lineTo(-R * 0.44, -R * 0.3); c.lineTo(-R * 0.2, -R * 0.1); c.lineTo(0, -R * 0.38); c.lineTo(R * 0.2, -R * 0.1); c.lineTo(R * 0.44, -R * 0.3); c.lineTo(R * 0.4, R * 0.12); c.closePath();
      c.fillStyle = "#ffb81f"; c.fill(); c.stroke();
      circ(c, 0, -R * 0.02, R * 0.07, 0); c.fillStyle = "#e23b2f"; c.fill();
    } else if (deg === 3) { /* 4: leaf sprig */
      c.translate(0, -R * 0.96);
      ell(c, -R * 0.2, -R * 0.12, R * 0.26, R * 0.12, -0.6); c.fillStyle = "#3f9d3a"; c.fill(); c.stroke();
      ell(c, R * 0.2, -R * 0.12, R * 0.26, R * 0.12, 0.6); c.fill(); c.stroke();
      ell(c, 0, -R * 0.3, R * 0.12, R * 0.22, 0); c.fillStyle = "#5fbe4f"; c.fill(); c.stroke();
    } else if (deg === 4) { /* 5: headphones */
      c.beginPath(); c.arc(0, -R * 0.12, R * 0.98, Math.PI * 1.12, Math.PI * 1.88); c.lineWidth = R * 0.14; c.strokeStyle = INK; c.stroke();
      c.lineWidth = R * 0.07; c.strokeStyle = "#ffffff"; c.stroke();
      c.lineWidth = Math.max(1.5, R * 0.06); c.strokeStyle = INK;
      for (k = -1; k <= 1; k += 2) { c.beginPath(); c.roundRect ? c.roundRect(k * R * 0.97 - R * 0.14, -R * 0.4, R * 0.28, R * 0.52, R * 0.1) : c.rect(k * R * 0.97 - R * 0.14, -R * 0.4, R * 0.28, R * 0.52); c.fillStyle = "#2f86e8"; c.fill(); c.stroke(); }
    } else if (deg === 5) { /* 6: knit beanie with pompom */
      c.beginPath(); c.arc(0, -R * 0.62, R * 0.62, Math.PI, 0); c.lineTo(R * 0.64, -R * 0.62); c.lineTo(-R * 0.64, -R * 0.62); c.closePath(); c.fillStyle = "#6a7df0"; c.fill(); c.stroke();
      c.beginPath(); c.rect(-R * 0.68, -R * 0.7, R * 1.36, R * 0.2); c.fillStyle = "#ffffff"; c.fill(); c.stroke();
      circ(c, 0, -R * 1.28, R * 0.17); c.fillStyle = "#ffffff"; c.fill(); c.stroke();
    } else { /* 7: pink heart */
      c.translate(R * 0.04, -R * 0.98); heart(c, 0, 0, R * 0.28); c.fillStyle = "#ff6fb1"; c.fill(); c.stroke();
    }
  }
  /* the chick: body, wings, beak, face. sing 0..1 opens the beak; mood "sad" for uh-oh; badge is the degree number */
  function drawChick(c, deg, R, sing, mood, blink, flap) {
    var base = COL[deg], k;
    /* feet-less fluffball with tail tuft */
    c.save();
    circ(c, 0, 0, R);
    var g = c.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.1, 0, 0, R * 1.05);
    g.addColorStop(0, mix(base, "#ffffff", 0.45)); g.addColorStop(0.6, base); g.addColorStop(1, mix(base, "#3a1a2a", 0.4));
    c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.8, R * 0.07); c.strokeStyle = INK; c.stroke();
    /* fluffy head tufts */
    c.fillStyle = base; c.lineWidth = Math.max(1.5, R * 0.06);
    for (k = -1; k <= 1; k++) { c.beginPath(); c.ellipse(k * R * 0.14, -R * 1.0, R * 0.07, R * 0.17, k * 0.35, 0, Math.PI * 2); c.fillStyle = mix(base, "#ffffff", 0.2); c.fill(); c.stroke(); }
    /* wings */
    for (k = -1; k <= 1; k += 2) {
      c.save(); c.translate(k * R * 0.93, R * 0.18); c.rotate(k * (0.35 + flap * 0.7));
      ell(c, 0, 0, R * 0.2, R * 0.38, 0); c.fillStyle = mix(base, "#3a1a2a", 0.15); c.fill(); c.stroke();
      c.restore();
    }
    c.restore();
    /* face */
    var ey = -R * 0.12, ex = R * 0.36, eh = R * 0.15 * (blink ? 0.12 : 1);
    ell(c, -ex, ey, R * 0.11, eh); c.fillStyle = "#2c1a2a"; c.fill();
    ell(c, ex, ey, R * 0.11, eh); c.fill();
    if (!blink) { circ(c, -ex - R * 0.04, ey - R * 0.06, R * 0.04); c.fillStyle = "#fff"; c.fill(); circ(c, ex - R * 0.04, ey - R * 0.06, R * 0.04); c.fill(); }
    if (mood === "sad") { /* worried brows and a sweat drop */
      c.strokeStyle = "#2c1a2a"; c.lineWidth = Math.max(1.5, R * 0.07); c.lineCap = "round";
      c.beginPath(); c.moveTo(-ex - R * 0.14, ey - R * 0.26); c.lineTo(-ex + R * 0.12, ey - R * 0.36); c.stroke();
      c.beginPath(); c.moveTo(ex + R * 0.14, ey - R * 0.26); c.lineTo(ex - R * 0.12, ey - R * 0.36); c.stroke();
      c.beginPath(); c.moveTo(R * 0.86, -R * 0.42); c.quadraticCurveTo(R * 1.0, -R * 0.2, R * 0.86, -R * 0.12); c.quadraticCurveTo(R * 0.72, -R * 0.2, R * 0.86, -R * 0.42);
      c.fillStyle = "#9fdcff"; c.fill(); c.lineWidth = Math.max(1, R * 0.04); c.strokeStyle = INK; c.stroke();
    }
    ell(c, -R * 0.62, R * 0.14, R * 0.14, R * 0.09); c.fillStyle = "rgba(255,90,130,0.5)"; c.fill();
    ell(c, R * 0.62, R * 0.14, R * 0.14, R * 0.09); c.fill();
    /* beak */
    var open = mood === "sad" ? 0.35 : sing;
    c.lineWidth = Math.max(1.5, R * 0.06); c.strokeStyle = INK; c.lineJoin = "round";
    var by = R * 0.14, bo = R * (0.05 + 0.26 * open);
    c.beginPath(); c.moveTo(-R * 0.2, by); c.quadraticCurveTo(0, by - R * 0.18, R * 0.2, by); c.lineTo(0, by + R * 0.08); c.closePath();
    c.fillStyle = deg === 1 ? "#d4701a" : "#ff9a1f"; c.fill(); c.stroke();
    if (open > 0.08) {
      c.beginPath(); c.moveTo(-R * 0.17, by + R * 0.04); c.quadraticCurveTo(0, by + bo * 1.7 + R * 0.1, R * 0.17, by + R * 0.04); c.lineTo(0, by + R * 0.08); c.closePath();
      c.fillStyle = "#5b1633"; c.fill(); c.stroke();
      ell(c, 0, by + bo * 0.95 + R * 0.06, R * 0.09, bo * 0.3); c.fillStyle = "#ff7d9c"; c.fill();
    }
    c.save(); drawAccessory(c, deg, R); c.restore();
  }
  function drawBadge(c, deg, r, alpha) {
    c.save(); c.globalAlpha = alpha;
    circ(c, 0, 0, r); c.fillStyle = "#ffffff"; c.fill(); c.lineWidth = Math.max(1.5, r * 0.16); c.strokeStyle = INK; c.stroke();
    circ(c, 0, 0, r * 0.78); c.lineWidth = Math.max(1, r * 0.1); c.strokeStyle = COL[deg]; c.stroke();
    c.fillStyle = mix(COL[deg], "#2a0f1a", 0.35); c.font = "900 " + Math.round(r * 1.25) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(deg + 1), 0, r * 0.06);
    c.restore();
  }

  /* ------------------------------ the game ------------------------------ */
  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, L: null, bg: null, eggs: [], open: [], pend: null, q: [], level: 0, pairs: 0, found: 0, misses: 0, missRun: 0, taps: 0, matches: 0,
      parts: [], lastAct: 0, last: 0, fin: null, levelsDone: 0, degs: [], hint: null, lvT0: 0, flies: [], sun: 0, history: 0
    };
    var seedRnd = rng((Date.now() & 0xffff) + 11);

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var L = { w: w, h: h, dpr: dpr, land: w > h * 1.15 };
      L.top = L.land ? h * 0.2 : h * 0.17;
      L.bot = L.land ? h * 0.97 : h * 0.97;
      L.hudY = L.land ? h * 0.085 : h * 0.075;
      return L;
    }
    function place() {
      var L = st.L, n = st.eggs.length, cols, bestW = -1;
      var padX = L.land ? 0.04 : 0.03;
      for (var cc = 2; cc <= Math.min(n, 8); cc++) {
        var rr = Math.ceil(n / cc), cw0 = Math.min(L.w * (1 - padX * 2) / cc, (L.bot - L.top) / rr * 0.95 * (L.land ? 1.2 : 1.1));
        var w0 = Math.min(cw0 * 0.8, (L.bot - L.top) / rr * 0.62, 150);
        if (w0 > bestW + 1) { bestW = w0; cols = cc; }
      }
      var rows = Math.ceil(n / cols);
      var cw = L.w * (1 - padX * 2) / cols, ch = (L.bot - L.top) / rows;
      cw = Math.min(cw, ch * 0.95 * (L.land ? 1.2 : 1.1));
      var W = Math.min(cw * 0.8, ch * 0.62, 150);
      L.cols = cols; L.rows = rows; L.cw = cw; L.ch = ch; L.W = W; L.H = W * 1.26;
      var gh = ch * rows, gy = L.top + ((L.bot - L.top) - gh) / 2;
      for (var i = 0; i < n; i++) {
        var r = Math.floor(i / cols), inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
        var c0 = i - r * cols, x0 = (L.w - cw * inRow) / 2;
        var e = st.eggs[i];
        e.x = x0 + cw * (c0 + 0.5);
        e.y = gy + ch * (r + 0.5) + L.H * 0.36;
      }
    }
    function buildBg() {
      var L = st.L, o = document.createElement("canvas");
      o.width = Math.round(L.w * L.dpr); o.height = Math.round(L.h * L.dpr);
      var c = o.getContext("2d"); c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      var R = rng(918), k;
      var g = c.createLinearGradient(0, 0, 0, L.h * 0.32); g.addColorStop(0, "#7fd0ff"); g.addColorStop(1, "#dff6ff");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.h);
      /* sun glow */
      var sx = L.w * 0.86, sy = L.h * 0.095;
      var sg = c.createRadialGradient(sx, sy, 0, sx, sy, L.h * 0.16); sg.addColorStop(0, "rgba(255,244,170,0.95)"); sg.addColorStop(1, "rgba(255,244,170,0)");
      c.fillStyle = sg; c.fillRect(0, 0, L.w, L.h * 0.4);
      /* far hills */
      var hz = L.h * 0.2;
      c.fillStyle = "#b9e48f"; c.beginPath(); c.moveTo(0, hz + 10);
      for (k = 0; k <= 12; k++) c.lineTo(L.w * k / 12, hz - Math.sin(k * 0.9 + 1) * L.h * 0.025 - 6);
      c.lineTo(L.w, L.h); c.lineTo(0, L.h); c.closePath(); c.fill();
      /* meadow */
      var mg = c.createLinearGradient(0, hz, 0, L.h); mg.addColorStop(0, "#9bd96a"); mg.addColorStop(0.5, "#7cc653"); mg.addColorStop(1, "#5fb347");
      c.fillStyle = mg; c.beginPath(); c.moveTo(0, hz + L.h * 0.03);
      for (k = 0; k <= 10; k++) c.lineTo(L.w * k / 10, hz + L.h * 0.03 + Math.sin(k * 1.3) * L.h * 0.012);
      c.lineTo(L.w, L.h); c.lineTo(0, L.h); c.closePath(); c.fill();
      /* mowed stripes */
      c.fillStyle = "rgba(255,255,255,0.06)";
      for (k = 0; k < 8; k++) { if (k % 2) continue; c.fillRect(0, hz + L.h * 0.05 + k * (L.h - hz) / 8, L.w, (L.h - hz) / 8); }
      /* clouds */
      for (k = 0; k < 3; k++) {
        var cx = L.w * (0.12 + k * 0.33 + R() * 0.08), cy = L.h * (0.05 + R() * 0.07), cr = L.h * 0.025;
        c.fillStyle = "rgba(255,255,255,0.9)";
        circ(c, cx, cy, cr); c.fill(); circ(c, cx + cr * 1.2, cy - cr * 0.3, cr * 1.2); c.fill(); circ(c, cx + cr * 2.5, cy, cr); c.fill(); c.fillRect(cx, cy, cr * 2.5, cr);
      }
      /* grass tufts and flowers around the edges */
      var fl = ["#ff6fb1", "#ffd23f", "#ffffff", "#b58cff", "#ff8a3d"];
      for (k = 0; k < 46; k++) {
        var gx = R() * L.w, gy = hz + L.h * 0.08 + R() * (L.h - hz - L.h * 0.08);
        c.strokeStyle = "rgba(40,120,40,0.45)"; c.lineWidth = 2; c.lineCap = "round";
        c.beginPath(); c.moveTo(gx - 4, gy); c.lineTo(gx - 6, gy - 9); c.moveTo(gx, gy); c.lineTo(gx, gy - 12); c.moveTo(gx + 4, gy); c.lineTo(gx + 6, gy - 9); c.stroke();
        if (k % 3 === 0) { var fc = fl[k % fl.length]; circ(c, gx + 9, gy - 8, 3.4); c.fillStyle = fc; c.fill(); circ(c, gx + 9, gy - 8, 1.4); c.fillStyle = "#ffcf2e"; c.fill(); }
      }
      st.bg = o;
    }

    function newLevel(keepStars) {
      var L = st.L, degs = pickDegrees(st.level, seedRnd), deck = [], i;
      st.degs = degs; st.pairs = degs.length; st.found = 0; st.open = []; st.pend = null; st.q = []; st.fin = null; st.hint = null; st.missRun = 0;
      degs.forEach(function (d) { deck.push(d, d); });
      shuffle(deck, seedRnd);
      /* never start with two twins side by side: it is too easy */
      for (i = 1; i < deck.length; i++) if (deck[i] === deck[i - 1] && deck.length > 4) { var j = (i + 3) % deck.length, t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
      st.eggs = deck.map(function (d, k) {
        return { i: k, deg: d, state: "closed", rise: 0, x: 0, y: 0, sing: 0, hop: 0, wob: 0, ph: seedRnd() * 6, born: now() + k * 0.07, mood: "", moodUntil: 0, flap: 0, glow: 0, seed: k + 1 + st.level * 13, blinkAt: now() + 1 + seedRnd() * 3 };
      });
      place();
      st.lvT0 = now(); st.lastAct = now();
      if (hooks.onLevel) hooks.onLevel(st.level, st.pairs, degs.slice());
    }

    function burst(x, y, kind, col, n) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 220;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: 0, max: 0.8 + Math.random() * 0.7, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, s: 5 + Math.random() * 6, col: col || "#fff3b0", kind: kind });
      }
    }
    function at(delay, fn) { st.q.push({ at: now() + delay, fn: fn }); }

    function hit(x, y) {
      var L = st.L, best = null, bd = 1e9;
      st.eggs.forEach(function (e) {
        var cx = e.x, cy = e.y - L.H * 0.5;
        if (Math.abs(x - cx) <= L.cw / 2 && Math.abs(y - cy) <= L.ch / 2 + L.H * 0.1) {
          var d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d < bd) { bd = d; best = e; }
        }
      });
      return best;
    }
    function openEgg(e) {
      e.state = "open"; e.sing = 1; e.hop = 1; e.flap = 1; e.mood = ""; e.glow = 0;
      st.open.push(e);
      burst(e.x, e.y - st.L.H * 0.9, "star", COL[e.deg], 7);
      if (hooks.onNote) hooks.onNote(NOTES[e.deg], e.deg, 1, "open");
    }
    function closeEgg(e) { e.state = "closed"; e.mood = ""; st.open = st.open.filter(function (x) { return x !== e; }); }
    function resolvePend() {
      if (!st.pend) return;
      st.pend.eggs.forEach(closeEgg);
      st.pend = null;
    }
    function skipFinale() {
      st.level += 1; st.levelsDone = Math.max(st.levelsDone, st.level);
      if (hooks.onSkip) hooks.onSkip();
      newLevel();
    }

    function down(x, y) {
      var t = now();
      st.lastAct = t; st.taps += 1; st.hint = null;
      if (st.fin) { if (t - st.fin.t0 > 0.7) skipFinale(); return null; }
      var e = hit(x, y);
      if (!e) { burst(x, y, "star", "#fff3b0", 4); return null; }
      if (t < e.born + 0.3) return null;
      if (st.pend) {
        var wasPend = st.pend.eggs.indexOf(e) >= 0;
        resolvePend();
        if (wasPend) { openEgg(e); return { egg: e.i, action: "reopen" }; }
      }
      if (e.state === "matched" || e.state === "open") {
        e.sing = 1; e.hop = 1; e.flap = 1;
        if (hooks.onNote) hooks.onNote(NOTES[e.deg], e.deg, 0.95, "again");
        return { egg: e.i, action: "again" };
      }
      openEgg(e);
      if (st.open.length === 2) {
        var a = st.open[0], b = st.open[1];
        if (a.deg === b.deg) {
          a.state = b.state = "matched"; st.open = []; st.found += 1; st.matches += 1; st.missRun = 0;
          var first = st.found === 1, last = st.found === st.pairs, deg = a.deg;
          at(0.42, function () {
            [a, b].forEach(function (q) { q.hop = 1.4; q.sing = 1; q.flap = 1; burst(q.x, q.y - st.L.H * 0.8, "heart", "#ff5c8a", 6); burst(q.x, q.y - st.L.H * 0.8, "star", COL[deg], 8); });
            if (hooks.onMatch) hooks.onMatch(deg, first, last);
            if (last) at(0.5, startFinale);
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
      st.fin = { t0: t0, degs: degs, end: t0 + degs.length * STEP + 1.6 };
      if (hooks.onWin) hooks.onWin(degs, STEP, st.level);
      at(degs.length * STEP + 0.7, function () { for (var k = 0; k < 40; k++) burst(Math.random() * st.L.w, -10, "conf", ["#ff5c8a", "#ffd23f", "#4fc3ff", "#7cc653", "#b58cff"][k % 5], 1); });
      at(degs.length * STEP + 3.6, function () { if (st.fin) { st.level += 1; st.levelsDone = Math.max(st.levelsDone, st.level); newLevel(); } });
    }

    function pickHint() {
      var open = st.open[0], cands = st.eggs.filter(function (e) { return e.state === "closed" && (!open || e.deg === open.deg); });
      if (!cands.length) return;
      var e = cands[Math.floor(Math.random() * cands.length)];
      var mate = open ? null : st.eggs.filter(function (m) { return m !== e && m.deg === e.deg && m.state === "closed"; })[0];
      st.hint = { eggs: mate ? [e, mate] : [e], until: now() + 2.6 };
      if (hooks.onHint) hooks.onHint(!!open);
    }

    function update(dt, t) {
      var i, k;
      for (i = st.q.length - 1; i >= 0; i--) if (t >= st.q[i].at) { var f = st.q[i].fn; st.q.splice(i, 1); f(); }
      if (st.pend && t >= st.pend.at) resolvePend();
      st.eggs.forEach(function (e) {
        var target = e.state === "closed" ? 0 : 1;
        e.rise = clamp(e.rise + Math.sign(target - e.rise) * dt * 4.2, 0, 1);
        e.sing = Math.max(0, e.sing - dt * 0.9); e.hop = Math.max(0, e.hop - dt * 2.2); e.flap = Math.max(0, e.flap - dt * 1.6);
      });
      if (st.hint && t > st.hint.until) st.hint = null;
      /* gentle idle help: after 11 s of quiet, two twins glow (or the matching egg for the one that is open) */
      if (!st.fin && !st.pend && !st.hint && t - st.lastAct > 11 && st.running) { pickHint(); st.lastAct = t - 4; }
      if (!st.fin && !st.pend && !st.hint && st.missRun >= 3) { st.missRun = 0; pickHint(); }
    }

    /* ------------------------------ draw ------------------------------ */
    function drawEgg(c, e, t) {
      var L = st.L, W = L.W, H = L.H;
      var u = e.rise > 0 ? easeOutBack(e.rise) : 0;
      var drop = clamp((t - e.born) / 0.55, 0, 1);
      if (drop <= 0) return;
      var dy = -(1 - easeOutBack(drop)) * L.h * 0.9;
      c.save(); c.translate(e.x, e.y + dy);
      var wob = 0;
      if (e.state === "closed" && e.rise <= 0.01) wob = Math.sin(t * 1.7 + e.ph) * 0.03 * (Math.sin(t * 0.5 + e.ph * 2) > 0.7 ? 3 : 0.3);
      var hint = st.hint && st.hint.eggs.indexOf(e) >= 0;
      var glow = hint ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
      if (hint) { wob = Math.sin(t * 14) * 0.07; c.translate(0, -Math.abs(Math.sin(t * 6)) * H * 0.07); }
      drawNestBack(c, W);
      c.save(); c.rotate(wob);
      if (u > 0.01) {
        /* the chick rises out of the lower shell */
        var cr = W * 0.44, sad = e.mood === "sad";
        var dance = e.state === "matched" ? Math.sin(t * 7 + e.ph) : 0;
        var hopY = Math.sin(clamp(e.hop, 0, 1.4) * Math.PI) * H * 0.12 * (e.hop > 0 ? 1 : 0);
        var cyIn = -H * 0.34, cyOut = -H * 0.72;
        var cy = lerp(cyIn, cyOut, clamp(u, 0, 1.15)) - hopY - (dance > 0 ? dance * H * 0.03 : 0);
        var shake = sad ? Math.sin(t * 30) * W * 0.03 : 0;
        c.save(); c.translate(shake, cy);
        c.rotate((e.state === "matched" ? dance * 0.1 : 0) + (sad ? Math.sin(t * 22) * 0.04 : 0));
        var blink = t > e.blinkAt && t < e.blinkAt + 0.14; if (t > e.blinkAt + 0.14) e.blinkAt = t + 1.5 + Math.random() * 3;
        var s = 1 + e.sing * 0.06; c.scale(s, s * (1 - e.sing * 0.03));
        drawChick(c, e.deg, cr, clamp(e.sing * 1.6, 0, 1), sad ? "sad" : "", blink, e.state === "matched" ? 0.4 + 0.4 * dance : e.flap);
        c.restore();
        /* the front of the shell hides the chick's lower half */
        drawShell(c, W, H, e.seed, "bottom", glow);
        c.save(); c.translate(0, -H * 0.2); drawBadge(c, e.deg, W * 0.2, clamp(u, 0, 1)); c.restore();
        /* the cap of the shell, tipped off to the side */
        var cp = clamp(e.rise * 1.25, 0, 1);
        if (cp < 0.98) {
          c.save(); c.globalAlpha = 1 - cp * cp;
          c.translate(lerp(0, W * 0.5, cp), lerp(0, -H * 0.95, cp) - H * 0.3);
          c.translate(0, -H * 0.75 + H * 0.3); c.rotate(lerp(0, 1.3, cp)); c.translate(0, H * 0.75 - H * 0.3);
          drawShell(c, W, H, e.seed, "top", 0);
          c.restore();
        }
      } else {
        drawShell(c, W, H, e.seed, "whole", glow);
      }
      c.restore();
      drawNestFront(c, W, e.seed);
      c.restore();
    }

    function drawHud(c, t) {
      var L = st.L, n = st.pairs, found = {}, k;
      st.eggs.forEach(function (e) { if (e.state === "matched") found[e.deg] = true; });
      var avail = L.w - (L.land ? 220 : 130), r = Math.min(L.land ? 19 : 17, avail / (n * 2.6));
      var x0 = L.w / 2 - ((n - 1) * r * 2.5) / 2 + (L.land ? 0 : 20), y = L.hudY;
      /* a soft pill behind the badges */
      var pw = (n - 1) * r * 2.5 + r * 3.6, ph = r * 2.9;
      c.save(); c.fillStyle = "rgba(255,255,255,0.62)"; c.beginPath();
      if (c.roundRect) c.roundRect(x0 - pw / 2 + (n - 1) * r * 1.25, y - ph / 2, pw, ph, ph / 2); else c.rect(x0 - r * 1.8, y - ph / 2, pw, ph);
      c.fill(); c.lineWidth = 2.5; c.strokeStyle = "rgba(60,36,30,0.55)"; c.stroke(); c.restore();
      var sorted = st.degs.slice().sort(function (a, b) { return a - b; });
      for (k = 0; k < n; k++) {
        var d = sorted[k], bx = x0 + k * r * 2.5, lit = found[d];
        var fin = st.fin && t >= st.fin.t0 ? clamp(1 - Math.abs((t - st.fin.t0) / STEP - k) * 1.1, 0, 1) : 0;
        c.save(); c.translate(bx, y - fin * 5); c.scale(1 + fin * 0.3, 1 + fin * 0.3);
        if (lit) drawBadge(c, d, r, 1);
        else { circ(c, 0, 0, r); c.fillStyle = "rgba(255,255,255,0.4)"; c.fill(); c.setLineDash([3, 4]); c.lineWidth = 2; c.strokeStyle = "rgba(60,36,30,0.45)"; c.stroke(); c.setLineDash([]); c.fillStyle = "rgba(60,36,30,0.4)"; c.font = "900 " + Math.round(r * 1.1) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 0, 1); }
        c.restore();
      }
      /* stars for finished levels */
      var ls = Math.min(st.levelsDone, 10);
      for (k = 0; k < ls; k++) { star5(c, L.w / 2 + (L.land ? 0 : 20) - (ls - 1) * 9 + k * 18, y + r * 2.1, 7, 0); c.fillStyle = "#ffd23f"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    }

    function draw(t, dt) {
      var c = ctx, L = st.L, i, k;
      c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      c.drawImage(st.bg, 0, 0, L.w, L.h);
      /* butterflies */
      for (k = 0; k < 3; k++) {
        var bx = (Math.sin(t * 0.3 + k * 2.1) * 0.5 + 0.5) * L.w, by = L.h * (0.26 + k * 0.05) + Math.sin(t * 1.3 + k) * 14, fl = Math.sin(t * 14 + k) * 0.6 + 0.7;
        c.save(); c.translate(bx, by); c.fillStyle = ["#ff8ad0", "#ffd23f", "#8fd0ff"][k];
        ell(c, -5, 0, 6 * fl, 4, -0.5); c.fill(); ell(c, 5, 0, 6 * fl, 4, 0.5); c.fill(); c.fillStyle = INK; ell(c, 0, 0, 1.4, 4, 0); c.fill(); c.restore();
      }
      /* finale rainbow */
      if (st.fin && t >= st.fin.t0 - 0.2) {
        var rp = clamp((t - st.fin.t0 + 0.2) / 0.8, 0, 1), cols = ["#ff5c5c", "#ff9f43", "#ffd93d", "#6bcB77", "#4d96ff", "#9b6bff"];
        c.save(); c.globalAlpha = 0.85 * (1 - clamp((t - st.fin.end + 0.8) / 0.8, 0, 1));
        c.lineWidth = L.w * 0.028;
        for (k = 0; k < cols.length; k++) { c.strokeStyle = cols[k]; c.beginPath(); c.arc(L.w / 2, L.h * 0.5, L.w * (0.46 - k * 0.026) * rp + 1, Math.PI, Math.PI * 2); c.stroke(); }
        c.restore();
      }
      /* eggs, drawn back to front so the lower rows overlap the upper nests */
      var order = st.eggs.slice().sort(function (a, b) { return a.y - b.y; });
      for (i = 0; i < order.length; i++) drawEgg(c, order[i], t);
      drawHud(c, t);
      /* first-tap hint */
      if (st.taps === 0 && st.eggs.length) {
        var pu = 0.5 + 0.5 * Math.sin(t * 5), tw = Math.min(L.w * 0.56, 220), th = 44, hx = L.w / 2, hy = L.h * 0.945;
        c.save(); c.translate(hx, hy); c.scale(1 + 0.06 * pu, 1 + 0.06 * pu);
        c.beginPath(); if (c.roundRect) c.roundRect(-tw / 2, -th / 2, tw, th, 22); else c.rect(-tw / 2, -th / 2, tw, th);
        c.fillStyle = "#fffdf4"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#c2542a"; c.font = "900 " + Math.round(th * 0.46) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAP AN EGG!", 0, 2);
        c.restore();
      }
      /* particles */
      for (k = st.parts.length - 1; k >= 0; k--) {
        var q = st.parts[k];
        q.life += dt; if (q.life > q.max) { st.parts.splice(k, 1); continue; }
        q.vy += (q.kind === "conf" ? 260 : 520) * dt; q.x += q.vx * dt * (q.kind === "conf" ? 0.3 : 1); q.y += q.vy * dt; q.r += q.vr * dt;
        c.save(); c.globalAlpha = clamp(1.6 * (1 - q.life / q.max), 0, 1); c.translate(q.x, q.y); c.rotate(q.r);
        c.fillStyle = q.col;
        if (q.kind === "heart") { heart(c, 0, 0, q.s * 0.7); c.fill(); }
        else if (q.kind === "conf") { c.fillRect(-q.s * 0.5, -q.s * 0.25, q.s, q.s * 0.5); }
        else { star4(c, 0, 0, q.s * 1.5, 0); c.fill(); }
        c.restore();
      }
    }

    function frame(ms) {
      if (!st.running) return;
      var t = now(), dt = st.last ? Math.min(0.05, t - st.last) : 0.016;
      st.last = t;
      update(dt, t);
      draw(t, dt);
      st.raf = requestAnimationFrame(frame);
    }
    function rebuild() {
      var L = layout(); st.L = L;
      canvas.width = Math.round(L.w * L.dpr); canvas.height = Math.round(L.h * L.dpr);
      buildBg(); place();
    }

    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.lastAct = now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.parts = []; st.q = []; },
      reset: function () { st.level = 0; st.levelsDone = 0; st.taps = 0; st.misses = 0; st.matches = 0; st.parts = []; if (st.L || true) { if (!st.L) st.L = layout(); newLevel(); } },
      resize: function () { if (st.running) rebuild(); },
      down: down,
      eggCenter: function (i) { var e = st.eggs[i], L = st.L; return e ? { x: Math.round(e.x), y: Math.round(e.y - L.H * 0.5) } : null; },
      emptyPoint: function () { return { x: 6, y: st.L.h * 0.5 }; },
      skip: function () { if (st.fin) skipFinale(); },
      draw: function (dt) { update(dt || 0.016, now()); draw(now(), dt || 0.016); },
      state: function () {
        return { level: st.level, pairs: st.pairs, found: st.found, misses: st.misses, matches: st.matches, taps: st.taps, open: st.open.map(function (e) { return e.i; }),
          pend: !!st.pend, finale: !!st.fin, degs: st.degs.slice(), levelsDone: st.levelsDone, hint: st.hint ? st.hint.eggs.map(function (e) { return e.i; }) : null,
          eggs: st.eggs.map(function (e) { return { i: e.i, deg: e.deg, state: e.state }; }), w: st.L ? st.L.w : 0, h: st.L ? st.L.h : 0, cols: st.L ? st.L.cols : 0, W: st.L ? Math.round(st.L.W) : 0 };
      }
    };
  }

  /* menu card preview: two twin chicks out of their eggs, and eggs waiting between them */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#bfe8ff"); g.addColorStop(0.55, "#e4f8ff"); g.addColorStop(0.56, "#8fd45f"); g.addColorStop(1, "#6bbf4a");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    var W = Math.min(h * 0.46, w / 9), H = W * 1.26, base = h * 0.9;
    var xs = [0.12, 0.3, 0.5, 0.7, 0.88], kinds = ["chick", "egg", "egg", "egg", "chick"], degs = [2, 0, 0, 0, 2];
    xs.forEach(function (fx, i) {
      c.save(); c.translate(w * fx, base - (i % 2 ? 4 : 0));
      drawNestBack(c, W);
      if (kinds[i] === "chick") {
        c.save(); c.translate(0, -H * 0.72); drawChick(c, degs[i], W * 0.44, 0.7, "", false, 0.3); c.restore();
        drawShell(c, W, H, i + 3, "bottom", 0);
        c.save(); c.translate(0, -H * 0.2); drawBadge(c, degs[i], W * 0.2, 1); c.restore();
      } else drawShell(c, W, H, i + 3, "whole", 0);
      drawNestFront(c, W, i + 3);
      c.restore();
    });
    c.fillStyle = "#ff5c8a"; heart(c, w * 0.5 - 0, h * 0.2, 6); c.fill();
    c.strokeStyle = "rgba(60,36,30,0.55)"; c.setLineDash([2, 5]); c.lineWidth = 2; c.beginPath(); c.moveTo(w * 0.12 + W, h * 0.2); c.lineTo(w * 0.5 - 12, h * 0.2); c.moveTo(w * 0.5 + 12, h * 0.2); c.lineTo(w * 0.88 - W, h * 0.2); c.stroke(); c.setLineDash([]);
  }

  window.TwinEggs = { create: create, preview: preview, NOTES: NOTES, STEP: STEP };
})();
