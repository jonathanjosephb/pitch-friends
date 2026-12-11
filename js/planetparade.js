/* Little Planet Parade (22nd mode): a tiny rollable 3D planet. Roly the explorer always stands at the front of the world;
   the child touches anywhere and the whole planet ROLLS under Roly's feet, so he walks round the globe (touch left of him and
   the planet rolls left, touch high and it rolls away, and so on). Seven sleepy Moonlings (C D E F G A B) are scattered over
   the planet, each marked by a tall glowing beam. Walk up to one (or tap it and Roly walks there himself): it wakes, sings its
   note (jj's recording) and joins a conga line that follows Roly's footsteps round the globe. The order the child finds them
   in is the tune: tap Roly and the line parades its song, one friend per beat. Find all seven and every Moonling sings in
   scale order, fireworks go off, and the child rolls on to a brand-new colourful planet. Only drawing and game logic live
   here; app.js plays jj's recordings (C4-B4) on the audio clock. */
(function () {
  "use strict";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  var COL = ["#E8493E", "#F59A2B", "#F4D21F", "#79C24A", "#23B3C4", "#5B6CF0", "#E25BAA"];
  var BRIGHT = ["#ff7a6e", "#ffb860", "#fff06a", "#a8ec7a", "#6ae8f2", "#98a4ff", "#ff9bd2"];
  var LETTER = ["C", "D", "E", "F", "G", "A", "B"];
  var BEAT = 60 / 96;
  /* sky, planet light, planet dark, atmosphere, decoration palette */
  var THEMES = [
    { name: "Meadow", sky: ["#0b1240", "#2a1f6b"], a: "#8fe36b", b: "#3f9f4e", atm: "#aef5c0", pond: "#5fd0ff", flo: ["#ff6fa5", "#fff06a", "#ffffff", "#ffa14a"], tree: "#2f8a4a" },
    { name: "Candy", sky: ["#2a0d4a", "#6a2a8f"], a: "#ffb3d9", b: "#d96aa8", atm: "#ffd9ee", pond: "#a8f0ff", flo: ["#ffffff", "#ffe27a", "#9be0ff", "#c9a3ff"], tree: "#ff7fb5" },
    { name: "Sunny sand", sky: ["#0d2b5c", "#2f6fb0"], a: "#ffe08a", b: "#e2a94a", atm: "#fff0b8", pond: "#4fd6c8", flo: ["#ff7a6e", "#ffffff", "#9be86a", "#ff9bd2"], tree: "#4caf50" },
    { name: "Berry", sky: ["#101a3a", "#3a2a7a"], a: "#b9a6ff", b: "#6f5ad6", atm: "#d9ceff", pond: "#7fe3ff", flo: ["#ffd36b", "#ff8fb8", "#ffffff", "#8fffd0"], tree: "#8f6bff" }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h, to, f) { var a = hexRgb(h), b = hexRgb(to); return "rgb(" + Math.round(lerp(a[0], b[0], f)) + "," + Math.round(lerp(a[1], b[1], f)) + "," + Math.round(lerp(a[2], b[2], f)) + ")"; }
  function now() { return performance.now() / 1000; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function norm(p) { var l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mmul(A, B) {
    var R = [], i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    return R;
  }
  function ortho(M) {
    var a = norm([M[0], M[1], M[2]]);
    var d = dot(a, [M[3], M[4], M[5]]);
    var b = norm([M[3] - a[0] * d, M[4] - a[1] * d, M[5] - a[2] * d]);
    var cc = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    return [a[0], a[1], a[2], b[0], b[1], b[2], cc[0], cc[1], cc[2]];
  }
  function rotAxis(ax, ay, th) {
    var c = Math.cos(th), s = Math.sin(th), k = 1 - c;
    return [c + ax * ax * k, ax * ay * k, ay * s, ax * ay * k, c + ay * ay * k, -ax * s, -ay * s, ax * s, c];
  }
  function slerpN(a, b, t) { return norm([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); }

  /* ---------- drawing the little characters ---------- */
  function drawMoonling(c, x, y, s, deg, sing, t, asleep, jump) {
    var col = COL[deg], hi = mix(col, "#ffffff", 0.45), dk = mix(col, "#000000", 0.28);
    var bob = asleep ? Math.sin(t * 1.6 + deg) * 0.02 : Math.sin(t * 5 + deg) * 0.03;
    var sq = 1 + sing * 0.12 + bob, up = -(jump || 0) * s * 0.45;
    c.save(); c.translate(x, y + up); c.scale(1 / sq, sq);
    var rx = s * 0.5, ry = s * 0.46, by = -ry - s * 0.05;
    c.fillStyle = "rgba(0,0,0,0.22)"; ell(c, 0, -(up) * 0.0 + 2, rx * 0.95, s * 0.09, 0); c.fill();
    /* features behind the body */
    c.fillStyle = col; c.strokeStyle = dk; c.lineWidth = Math.max(1.5, s * 0.035);
    if (deg === 0) { [-1, 1].forEach(function (k) { circ(c, k * rx * 0.62, by - ry * 0.85, s * 0.17); c.fill(); c.stroke(); c.fillStyle = "#ffc2c2"; circ(c, k * rx * 0.62, by - ry * 0.85, s * 0.09); c.fill(); c.fillStyle = col; }); }
    if (deg === 4) { [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(k * rx * 0.85, by - ry * 0.1); c.quadraticCurveTo(k * rx * 1.55, by - ry * 0.7, k * rx * 1.35, by + ry * 0.3); c.quadraticCurveTo(k * rx * 1.1, by + ry * 0.2, k * rx * 0.85, by + ry * 0.35); c.fill(); c.stroke(); }); }
    if (deg === 1) { c.beginPath(); c.moveTo(0, by - ry * 0.8); c.quadraticCurveTo(s * 0.12, by - ry * 1.4, s * 0.06, by - ry * 1.75); c.stroke(); c.fillStyle = BRIGHT[1]; circ(c, s * 0.06, by - ry * 1.8, s * 0.1 + sing * s * 0.05); c.fill(); c.stroke(); c.fillStyle = col; }
    if (deg === 5) { for (var k5 = -2; k5 <= 2; k5++) { c.beginPath(); c.moveTo(k5 * rx * 0.3 - s * 0.09, by - ry * (0.88 - Math.abs(k5) * 0.12)); c.lineTo(k5 * rx * 0.3, by - ry * (1.5 - Math.abs(k5) * 0.2)); c.lineTo(k5 * rx * 0.3 + s * 0.09, by - ry * (0.88 - Math.abs(k5) * 0.12)); c.closePath(); c.fill(); c.stroke(); } }
    if (deg === 2) { c.strokeStyle = dk; c.lineWidth = s * 0.05; c.lineCap = "round"; for (var k2 = -1; k2 <= 1; k2++) { c.beginPath(); c.moveTo(k2 * s * 0.1, by - ry * 0.9); c.quadraticCurveTo(k2 * s * 0.22, by - ry * 1.35, k2 * s * 0.3 + s * 0.04, by - ry * 1.5); c.stroke(); } c.lineWidth = Math.max(1.5, s * 0.035); }
    /* feet */
    c.fillStyle = dk; ell(c, -rx * 0.42, -s * 0.05, s * 0.15, s * 0.09, 0); c.fill(); ell(c, rx * 0.42, -s * 0.05, s * 0.15, s * 0.09, 0); c.fill();
    /* body */
    var g = c.createRadialGradient(-rx * 0.3, by - ry * 0.4, s * 0.05, 0, by, rx * 1.2);
    g.addColorStop(0, hi); g.addColorStop(0.55, col); g.addColorStop(1, dk);
    c.fillStyle = g; ell(c, 0, by, rx, ry, 0); c.fill(); c.strokeStyle = dk; c.lineWidth = Math.max(1.5, s * 0.035); c.stroke();
    if (deg === 3) { c.fillStyle = "#4fb04a"; [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(0, by - ry * 0.95); c.quadraticCurveTo(k * s * 0.38, by - ry * 1.5, k * s * 0.42, by - ry * 0.95); c.quadraticCurveTo(k * s * 0.2, by - ry * 0.85, 0, by - ry * 0.95); c.fill(); c.strokeStyle = "#2f7a2c"; c.stroke(); }); }
    if (deg === 6) { c.fillStyle = "#ffffff"; c.strokeStyle = dk; [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(0, by - ry * 0.98); c.lineTo(k * s * 0.3, by - ry * 1.35); c.lineTo(k * s * 0.32, by - ry * 0.7); c.closePath(); c.fill(); c.stroke(); }); circ(c, 0, by - ry * 0.98, s * 0.07); c.fill(); c.stroke(); }
    if (deg === 4) { c.fillStyle = "#fff3b0"; c.strokeStyle = dk; c.beginPath(); c.moveTo(-s * 0.07, by - ry * 0.92); c.lineTo(0, by - ry * 1.5); c.lineTo(s * 0.07, by - ry * 0.92); c.closePath(); c.fill(); c.stroke(); }
    /* tummy letter */
    c.fillStyle = "rgba(255,255,255,0.85)"; ell(c, 0, by + ry * 0.42, rx * 0.5, ry * 0.36, 0); c.fill();
    c.fillStyle = dk; c.font = "900 " + Math.round(s * 0.3) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(LETTER[deg], 0, by + ry * 0.44);
    /* face */
    var ey = by - ry * 0.18, ex = rx * 0.38;
    if (asleep) {
      c.strokeStyle = "#2b1a3a"; c.lineWidth = Math.max(2, s * 0.045); c.lineCap = "round";
      [-1, 1].forEach(function (k) { c.beginPath(); c.arc(k * ex, ey, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); });
      c.beginPath(); c.arc(0, ey + ry * 0.3, s * 0.05, 0, Math.PI); c.stroke();
    } else {
      [-1, 1].forEach(function (k) { c.fillStyle = "#fff"; circ(c, k * ex, ey, s * 0.115); c.fill(); c.fillStyle = "#2b1a3a"; circ(c, k * ex + s * 0.015, ey + s * 0.01, s * 0.06); c.fill(); c.fillStyle = "#fff"; circ(c, k * ex + s * 0.03, ey - s * 0.02, s * 0.022); c.fill(); });
      c.fillStyle = "#7a1d2e";
      if (sing > 0.05) { ell(c, 0, ey + ry * 0.34, s * 0.1, s * (0.05 + 0.09 * sing), 0); c.fill(); c.fillStyle = "#ff8a9a"; ell(c, 0, ey + ry * 0.4, s * 0.06, s * 0.03 * sing, 0); c.fill(); }
      else { c.strokeStyle = "#2b1a3a"; c.lineWidth = Math.max(2, s * 0.04); c.lineCap = "round"; c.beginPath(); c.arc(0, ey + ry * 0.22, s * 0.09, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
      c.fillStyle = "rgba(255,120,150,0.45)"; circ(c, -ex * 1.5, ey + ry * 0.28, s * 0.07); c.fill(); circ(c, ex * 1.5, ey + ry * 0.28, s * 0.07); c.fill();
    }
    c.restore();
  }

  /* Roly: a round little explorer in a glass helmet with a star antenna, facing dir (+1 right / -1 left) */
  function drawRoly(c, x, y, s, dir, walk, t, cheer) {
    var step = Math.sin(walk * 9), hop = Math.abs(Math.sin(walk * 9)) * s * 0.06 + (cheer || 0) * s * 0.3;
    c.save(); c.translate(x, y - hop); c.scale(dir, 1);
    c.fillStyle = "rgba(0,0,0,0.25)"; ell(c, 0, hop + 2, s * 0.36, s * 0.07, 0); c.fill();
    c.lineJoin = "round";
    /* boots */
    c.fillStyle = "#ff7a3d"; c.strokeStyle = "#8f2f10"; c.lineWidth = Math.max(2, s * 0.04);
    ell(c, -s * 0.15 + step * s * 0.07, -s * 0.05 - Math.max(0, step) * s * 0.06, s * 0.14, s * 0.09, 0); c.fill(); c.stroke();
    ell(c, s * 0.15 - step * s * 0.07, -s * 0.05 - Math.max(0, -step) * s * 0.06, s * 0.14, s * 0.09, 0); c.fill(); c.stroke();
    /* back arm */
    c.strokeStyle = "#e9e3ff"; c.lineWidth = s * 0.09; c.lineCap = "round";
    c.beginPath(); c.moveTo(-s * 0.27, -s * 0.4); c.lineTo(-s * 0.36 - step * s * 0.05, -s * 0.28 + step * s * 0.04 - (cheer || 0) * s * 0.3); c.stroke();
    /* body */
    var g = c.createRadialGradient(-s * 0.1, -s * 0.5, s * 0.05, 0, -s * 0.38, s * 0.45);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#c9c1f2");
    c.fillStyle = g; c.strokeStyle = "#6b5fb3"; c.lineWidth = Math.max(2, s * 0.04);
    ell(c, 0, -s * 0.33, s * 0.3, s * 0.27, 0); c.fill(); c.stroke();
    c.fillStyle = "#ff7a3d"; ell(c, 0, -s * 0.3, s * 0.12, s * 0.1, 0); c.fill();
    c.fillStyle = "#fff3b0"; circ(c, 0, -s * 0.3, s * 0.04); c.fill();
    /* front arm */
    c.strokeStyle = "#e9e3ff"; c.lineWidth = s * 0.09;
    c.beginPath(); c.moveTo(s * 0.27, -s * 0.4); c.lineTo(s * 0.37 + step * s * 0.05, -s * 0.28 - step * s * 0.04 - (cheer || 0) * s * 0.3); c.stroke();
    /* helmet */
    c.fillStyle = "#e9e3ff"; c.strokeStyle = "#6b5fb3"; c.lineWidth = Math.max(2, s * 0.04);
    circ(c, 0, -s * 0.66, s * 0.3); c.fill(); c.stroke();
    var hg = c.createRadialGradient(-s * 0.08, -s * 0.74, s * 0.02, 0, -s * 0.66, s * 0.26);
    hg.addColorStop(0, "#d9f6ff"); hg.addColorStop(1, "#55b8e8");
    c.fillStyle = hg; circ(c, s * 0.02, -s * 0.66, s * 0.23); c.fill();
    /* face */
    c.fillStyle = "#2b1a3a"; circ(c, s * 0.08, -s * 0.69, s * 0.04); c.fill(); circ(c, s * 0.2, -s * 0.69, s * 0.04); c.fill();
    c.strokeStyle = "#2b1a3a"; c.lineWidth = Math.max(1.5, s * 0.03); c.beginPath(); c.arc(s * 0.14, -s * 0.62, s * 0.05, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.7)"; ell(c, -s * 0.08, -s * 0.78, s * 0.07, s * 0.035, -0.5); c.fill();
    /* antenna */
    c.strokeStyle = "#6b5fb3"; c.lineWidth = Math.max(2, s * 0.035);
    c.beginPath(); c.moveTo(-s * 0.05, -s * 0.94); c.quadraticCurveTo(-s * 0.1, -s * 1.05, -s * 0.02 + Math.sin(t * 4) * s * 0.03, -s * 1.12); c.stroke();
    c.fillStyle = "#ffe45c"; c.strokeStyle = "#b8860b";
    var sx = -s * 0.02 + Math.sin(t * 4) * s * 0.03, sy = -s * 1.14;
    c.beginPath();
    for (var i = 0; i < 10; i++) { var r = i % 2 ? s * 0.05 : s * 0.11, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  /* ---------- the planet and its decorations ---------- */
  function makeDecor(seed) {
    var r = rng(seed), list = [], i, n = 150;
    for (i = 0; i < n; i++) {
      var y = 1 - 2 * (i + 0.5) / n, rad = Math.sqrt(1 - y * y), ph = i * 2.399963 + r() * 0.9;
      var p = norm([Math.cos(ph) * rad + (r() - 0.5) * 0.06, y + (r() - 0.5) * 0.06, Math.sin(ph) * rad + (r() - 0.5) * 0.06]);
      var k = r(), type = k < 0.28 ? "tuft" : k < 0.52 ? "flower" : k < 0.64 ? "tree" : k < 0.76 ? "rock" : k < 0.88 ? "pond" : "shroom";
      list.push({ p: p, type: type, s: 0.7 + r() * 0.6, c: Math.floor(r() * 4), rot: r() * TAU, ph: r() * 6 });
    }
    return list;
  }
  function drawDecor(c, d, x, y, u, th, t) {
    var fl = th.flo[d.c % th.flo.length];
    if (d.type === "tuft") {
      c.strokeStyle = mix(th.b, "#000000", 0.2); c.lineWidth = Math.max(1.5, u * 0.08); c.lineCap = "round";
      for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * u * 0.12, y); c.quadraticCurveTo(x + k * u * 0.2, y - u * 0.3, x + k * u * 0.3 + Math.sin(t * 2 + d.ph) * u * 0.04, y - u * 0.45); c.stroke(); }
    } else if (d.type === "flower") {
      c.strokeStyle = "#2f8a4a"; c.lineWidth = Math.max(1.5, u * 0.07); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - u * 0.5); c.stroke();
      c.fillStyle = fl; for (var q = 0; q < 5; q++) { var a = q * TAU / 5 + d.ph; circ(c, x + Math.cos(a) * u * 0.14, y - u * 0.55 + Math.sin(a) * u * 0.14, u * 0.11); c.fill(); }
      c.fillStyle = "#ffe45c"; circ(c, x, y - u * 0.55, u * 0.09); c.fill();
    } else if (d.type === "tree") {
      c.fillStyle = "#8a5a34"; c.fillRect(x - u * 0.07, y - u * 0.55, u * 0.14, u * 0.55);
      c.fillStyle = th.tree; circ(c, x, y - u * 0.8, u * 0.4); c.fill();
      c.fillStyle = mix(th.tree, "#ffffff", 0.3); circ(c, x - u * 0.12, y - u * 0.92, u * 0.17); c.fill();
    } else if (d.type === "rock") {
      c.fillStyle = "#b9b4c9"; ell(c, x, y - u * 0.15, u * 0.34, u * 0.22, 0); c.fill(); c.fillStyle = "#d9d5e6"; ell(c, x - u * 0.08, y - u * 0.2, u * 0.16, u * 0.09, 0); c.fill();
    } else if (d.type === "shroom") {
      c.fillStyle = "#fff3dd"; c.fillRect(x - u * 0.06, y - u * 0.3, u * 0.12, u * 0.3);
      c.fillStyle = fl === "#ffffff" ? "#ff7a8a" : fl; c.beginPath(); c.arc(x, y - u * 0.3, u * 0.3, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = "#ffffff"; circ(c, x - u * 0.1, y - u * 0.42, u * 0.05); c.fill(); circ(c, x + u * 0.1, y - u * 0.38, u * 0.04); c.fill();
    }
  }

  function makeSky(seed) {
    var r = rng(seed), a = [], i;
    for (i = 0; i < 70; i++) a.push([r(), r(), 0.6 + r() * 1.6, r() * 6]);
    return a;
  }
  function drawSky(c, W, H, th, stars, off, t) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var i, s;
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      var x = (((s[0] * W + off[0] * s[2] * 0.4) % W) + W) % W, y = (((s[1] * H + off[1] * s[2] * 0.4) % H) + H) % H;
      c.fillStyle = "rgba(255,255,255," + (0.5 + 0.5 * Math.sin(t * 2 + s[3])) * 0.85 + ")"; circ(c, x, y, s[2]); c.fill();
    }
    /* a faraway ringed moon */
    var mx = (((W * 0.82 + off[0] * 0.15) % W) + W) % W, my = H * 0.13;
    c.fillStyle = "rgba(255,244,200,0.9)"; circ(c, mx, my, Math.min(W, H) * 0.045); c.fill();
    c.strokeStyle = "rgba(255,244,200,0.6)"; c.lineWidth = 3; ell(c, mx, my, Math.min(W, H) * 0.09, Math.min(W, H) * 0.02, -0.4); c.stroke();
  }

  function geom(W, H) {
    var Rp = Math.min(W * 0.5, H * 0.4);
    return { W: W, H: H, cx: W / 2, cy: H * 0.58, R: Rp, u: Rp * 0.36 };
  }
  function proj(g, M, p) { var v = mv(M, p); return { x: g.cx + v[0] * g.R, y: g.cy - v[1] * g.R, z: v[2], vx: v[0], vy: v[1] }; }
  function visible(v) { return v.z > 0 || (v.vx * v.vx + v.vy * v.vy) > 1.0; }

  function drawPlanet(c, g, th) {
    var R = g.R;
    var atm = c.createRadialGradient(g.cx, g.cy, R * 0.95, g.cx, g.cy, R * 1.22);
    atm.addColorStop(0, rgba(th.atm, 0.55)); atm.addColorStop(1, rgba(th.atm, 0));
    c.fillStyle = atm; circ(c, g.cx, g.cy, R * 1.22); c.fill();
    var gr = c.createRadialGradient(g.cx - R * 0.35, g.cy - R * 0.4, R * 0.1, g.cx, g.cy, R);
    gr.addColorStop(0, th.a); gr.addColorStop(0.7, th.b); gr.addColorStop(1, mix(th.b, "#10062a", 0.65));
    c.fillStyle = gr; circ(c, g.cx, g.cy, R); c.fill();
  }

  /* render one frame of the world; S: {M, th, decor, moon:[{p,deg,found,sing}], line:[{p,deg,sing,jump}], walker...} */
  function render(c, g, S, t, hits) {
    var items = [], i, v, u = g.u;
    drawSky(c, g.W, g.H, S.th, S.stars, S.off, t);
    drawPlanet(c, g, S.th);
    c.save(); circ(c, g.cx, g.cy, g.R); c.clip();
    for (i = 0; i < S.decor.length; i++) {
      var d = S.decor[i]; v = proj(g, S.M, d.p);
      if (v.z > 0.02) items.push({ z: v.z, v: v, d: d, k: "d" });
    }
    c.restore();
    var m;
    for (i = 0; i < S.moon.length; i++) {
      m = S.moon[i]; if (m.found) continue;
      v = proj(g, S.M, m.p);
      items.push({ z: v.z + 0.001, v: v, m: m, k: "m", show: visible(v) });
    }
    for (i = 0; i < S.line.length; i++) {
      m = S.line[i]; v = proj(g, S.M, m.p);
      items.push({ z: v.z + 0.002, v: v, m: m, k: "f", show: visible(v) });
    }
    items.sort(function (a, b) { return a.z - b.z; });
    var rolyDone = false;
    function drawRolyNow() {
      rolyDone = true;
      var hx = g.cx, hy = g.cy + u * 0.35;
      drawRoly(c, hx, hy, u * 1.05, S.dir, S.walk, t, S.cheer);
      if (hits) hits.push({ k: "roly", x: hx, y: hy - u * 0.5, r: u * 0.75 });
    }
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (!rolyDone && it.z > 0.999 + 0.002 * 0) drawRolyNow();
      v = it.v;
      if (it.k === "d") {
        var f = 0.35 + 0.65 * v.z, r = Math.hypot(v.vx, v.vy), th = Math.atan2(v.vx, v.vy) * clamp(r / 0.5, 0, 1);
        c.save(); c.translate(v.x, v.y); c.rotate(th);
        if (it.d.type === "pond") { c.fillStyle = S.th.pond; ell(c, 0, 0, u * 0.5 * it.d.s, u * 0.28 * it.d.s * (0.4 + 0.6 * v.z), 0); c.fill(); c.fillStyle = "rgba(255,255,255,0.5)"; ell(c, -u * 0.1, -u * 0.03, u * 0.18, u * 0.05, 0); c.fill(); }
        else { c.scale(f * it.d.s, f * it.d.s * (0.6 + 0.4 * v.z)); drawDecor(c, it.d, 0, 0, u * 0.9, S.th, t); }
        c.restore();
      } else if (it.show) {
        var fz = 0.4 + 0.6 * clamp(v.z, 0, 1) + (v.z < 0 ? 0.2 : 0), rr = Math.hypot(v.vx, v.vy);
        var thh = Math.atan2(v.vx, v.vy) * clamp(rr / 0.5, 0, 1);
        m = it.m;
        if (it.k === "m") {
          /* beam of light shining up out of the sleeping friend */
          var bx = v.vx * 1.0, by2 = v.vy * 1.0, p2 = mv(S.M, [m.p[0] * 1.9, m.p[1] * 1.9, m.p[2] * 1.9]);
          var ex = g.cx + p2[0] * g.R, ey = g.cy - p2[1] * g.R;
          var bg = c.createLinearGradient(v.x, v.y, ex, ey);
          bg.addColorStop(0, rgba(BRIGHT[m.deg], 0.55)); bg.addColorStop(1, rgba(BRIGHT[m.deg], 0));
          c.strokeStyle = bg; c.lineWidth = u * (0.5 + 0.1 * Math.sin(t * 3 + m.deg)); c.lineCap = "round";
          c.beginPath(); c.moveTo(v.x, v.y); c.lineTo(ex, ey); c.stroke(); void bx; void by2;
        }
        c.save(); c.translate(v.x, v.y); c.rotate(thh); c.scale(fz, fz * (0.75 + 0.25 * clamp(v.z, 0, 1)));
        var sz = u * (it.k === "m" ? 1.0 : 0.82);
        if (it.k === "m") { drawMoonling(c, 0, 0, sz, m.deg, m.sing || 0, t, true, 0); }
        else { drawMoonling(c, 0, 0, sz, m.deg, m.sing || 0, t, false, m.jump || 0); }
        c.restore();
        if (hits && v.z > -0.1) hits.push({ k: it.k, m: m, x: v.x, y: v.y - u * 0.4 * fz, r: u * 0.85 * Math.max(0.6, fz) });
      }
    }
    if (!rolyDone) drawRolyNow();
  }

  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, g: null, last: 0, M: [1, 0, 0, 0, 1, 0, 0, 0, 1], planet: 0, th: THEMES[0], decor: makeDecor(11), stars: makeSky(5), off: [0, 0],
      moon: [], line: [], hist: [], dir: 1, walk: 0, moving: 0, press: null, target: null, pressT: 0, tapMin: 0, steer: [0, 0],
      parts: [], found: 0, taps: 0, steps: 0, parades: 0, planets: 0, finale: 0, paradeEv: [], hits: [], cheer: 0, lastAct: 0, travel: 0, wpos: [0, 0, 1], flash: 0
    };
    function wp() { return [st.M[6], st.M[7], st.M[8]]; }

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var W = canvas.clientWidth || 360, H = canvas.clientHeight || 640;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.g = geom(W, H);
    }
    function newPlanet(first) {
      var r = rng((Date.now() & 0xffff) + st.planets * 977);
      st.th = THEMES[st.planets % THEMES.length];
      st.decor = makeDecor(11 + st.planets * 31);
      st.stars = makeSky(5 + st.planets);
      st.line = []; st.moon = []; st.found = 0; st.target = null; st.finale = 0;
      var here = wp(), tries = 0, pts = [];
      while (pts.length < 7 && tries < 4000) {
        tries++;
        var p = norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]);
        if (dot(p, here) > Math.cos(0.8)) continue;
        var ok = true;
        for (var i = 0; i < pts.length; i++) if (dot(p, pts[i]) > Math.cos(0.75)) { ok = false; break; }
        if (ok) pts.push(p);
      }
      while (pts.length < 7) pts.push(norm([r() - 0.5, r() - 0.5, -1 - r()]));
      /* shuffle which note sleeps where */
      var degs = [0, 1, 2, 3, 4, 5, 6];
      for (var k = degs.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = degs[k]; degs[k] = degs[j]; degs[j] = tmp; }
      for (var q = 0; q < 7; q++) st.moon.push({ p: pts[q], deg: degs[q], found: false, sing: 0, jump: 0 });
      st.hist = [here.slice()];
      void first;
    }
    function burst(x, y, col, n, sp) {
      for (var k = 0; k < n; k++) { var a = Math.random() * TAU, s = (sp || 90) * (0.4 + Math.random()); st.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 1, col: col, r: 2.5 + Math.random() * 4 }); }
    }
    function screenOf(m) { var v = proj(st.g, st.M, m.p); return v; }
    function foundOne(m) {
      m.found = true; st.found++; m.sing = 1; m.jump = 1;
      var v = screenOf(m);
      burst(v.x, v.y - st.g.u * 0.4, BRIGHT[m.deg], 18, 120);
      st.flash = 1; st.cheer = 1;
      var f = { p: m.p.slice(), deg: m.deg, sing: 1, jump: 1 };
      st.line.push(f);
      if (hooks.onFound) hooks.onFound(m.deg, st.found);
      if (st.found >= 7) startFinale();
    }
    function startFinale() {
      st.finale = 1; st.parades++;
      var order = st.line.map(function (f) { return f.deg; }).sort(function (a, b) { return a - b; });
      var delay = hooks.onFinale ? hooks.onFinale(order) : 0.6;
      st.paradeEv = order.map(function (d, i) { return { at: now() + (delay || 0.6) + i * BEAT, deg: d, fin: true }; });
      st.paradeEv.push({ at: now() + (delay || 0.6) + 7 * BEAT + 1.2, next: true });
    }
    function paradeLine() {
      if (st.finale) return;
      var degs = st.line.map(function (f) { return f.deg; });
      st.cheer = 1;
      if (!degs.length) return;
      st.parades++;
      var delay = hooks.onParade ? hooks.onParade(degs) : 0.1;
      st.paradeEv = degs.map(function (d, i) { return { at: now() + (delay || 0.1) + i * BEAT, deg: d }; });
    }
    function hitTest(x, y) {
      var best = null, bd = 1e9, i;
      for (i = st.hits.length - 1; i >= 0; i--) {
        var h = st.hits[i], d = Math.hypot(x - h.x, y - h.y);
        if (d < h.r * 1.15 && d - h.r * (h.k === "roly" ? 0.5 : 0) < bd) { bd = d; best = h; }
      }
      return best;
    }
    function nearestUnfound() {
      var best = null, bz = -2, i;
      for (i = 0; i < st.moon.length; i++) { var m = st.moon[i]; if (m.found) continue; var d = dot(wp(), m.p); if (d > bz) { bz = d; best = m; } }
      return best;
    }
    function down(x, y) {
      if (!st.g) return null;
      st.lastAct = now(); st.taps++;
      var g = st.g, h = hitTest(x, y);
      st.press = { x: x, y: y }; st.pressT = now(); st.target = null;
      if (st.finale) return { finale: true };
      /* the arrow hint on the rim */
      var nm = nearestUnfound();
      if (nm) {
        var av = proj(g, st.M, nm.p);
        if (av.z < 0.45) {
          var ang = Math.atan2(-av.vy, av.vx), ax = g.cx + Math.cos(ang) * g.R * 1.1, ay = g.cy + Math.sin(ang) * g.R * 1.1;
          if (Math.hypot(x - ax, y - ay) < g.u * 0.9) { st.target = nm; st.press = null; return { arrow: true }; }
        }
      }
      if (h && h.k === "roly") { st.press = null; paradeLine(); return { roly: true }; }
      if (h && h.k === "f") {
        st.press = null; h.m.sing = 1; h.m.jump = 1;
        if (hooks.onSing) hooks.onSing(h.m.deg);
        var vv = proj(g, st.M, h.m.p); burst(vv.x, vv.y - g.u * 0.4, BRIGHT[h.m.deg], 8, 80);
        return { sing: h.m.deg };
      }
      if (h && h.k === "m") { st.target = h.m; st.press = null; return { target: h.m.deg }; }
      st.tapMin = 0.55;
      return { walk: true };
    }
    function move(x, y) { if (st.press) { st.press.x = x; st.press.y = y; } }
    function up() { st.press = null; }

    function frame() {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var c = ctx, g = st.g, t = now(), dt = Math.min(0.05, t - (st.last || t)); st.last = t;
      if (!g) return;
      /* steering */
      var dx = 0, dy = 0, want = false;
      if (!st.finale) {
        if (st.target) {
          var tv = proj(g, st.M, st.target.p);
          dx = tv.vx; dy = tv.vy; var n0 = Math.hypot(dx, dy);
          if (n0 < 0.02) { dx = 1; dy = 0; n0 = 1; }
          dx /= n0; dy /= n0; want = true;
        } else if (st.press || st.tapMin > 0) {
          var px = st.press ? st.press.x : (st.lastPress || { x: g.cx + 1, y: g.cy }).x, py = st.press ? st.press.y : (st.lastPress || { y: g.cy }).y;
          if (st.press) st.lastPress = { x: px, y: py };
          dx = px - g.cx; dy = -(py - (g.cy)); var n1 = Math.hypot(dx, dy);
          if (n1 < 6) { dx = st.dir; dy = 0; n1 = 1; }
          dx /= n1; dy /= n1; want = true;
        }
      }
      st.tapMin = Math.max(0, st.tapMin - dt);
      var sp = want ? 1.15 : 0;
      st.steer[0] = lerp(st.steer[0], dx, Math.min(1, dt * 10)); st.steer[1] = lerp(st.steer[1], dy, Math.min(1, dt * 10));
      st.moving = lerp(st.moving, sp, Math.min(1, dt * 8));
      var sl = Math.hypot(st.steer[0], st.steer[1]);
      if (st.moving > 0.02 && sl > 0.01) {
        var ux = st.steer[0] / sl, uy = st.steer[1] / sl, th = st.moving * dt;
        st.M = ortho(mmul(rotAxis(uy, -ux, th), st.M));
        st.travel += th; st.walk += dt * st.moving * 0.9;
        st.off[0] -= ux * th * 90; st.off[1] += uy * th * 90;
        if (Math.abs(ux) > 0.25) st.dir = ux > 0 ? 1 : -1;
        var here = wp(), last = st.hist[st.hist.length - 1];
        if (dot(here, last) < Math.cos(0.075)) { st.hist.push(here); if (st.hist.length > 600) st.hist.splice(0, 100); st.steps++; }
      } else { st.walk += dt * 0.0; }
      /* arrive at a sleeping friend */
      if (!st.finale) {
        for (var i = 0; i < st.moon.length; i++) {
          var m = st.moon[i];
          if (!m.found && dot(wp(), m.p) > Math.cos(0.2)) { if (st.target === m) st.target = null; foundOne(m); }
        }
      }
      /* followers walk in Roly's footsteps */
      var H = st.hist;
      for (var k = 0; k < st.line.length; k++) {
        var f = st.line[k], idx = Math.max(0, H.length - 1 - (k + 1) * 4), tp = H[idx];
        f.p = slerpN(f.p, tp, Math.min(1, dt * 7));
        f.sing = Math.max(0, f.sing - dt * 2); f.jump = Math.max(0, f.jump - dt * 2.4);
      }
      st.moon.forEach(function (m) { m.sing = Math.max(0, m.sing - dt * 2); m.jump = Math.max(0, m.jump - dt * 2); });
      st.cheer = Math.max(0, st.cheer - dt * 2.2); st.flash = Math.max(0, st.flash - dt * 2);
      /* scheduled parade jumps */
      var ev = st.paradeEv, j;
      for (j = ev.length - 1; j >= 0; j--) {
        var e = ev[j];
        if (t >= e.at) {
          ev.splice(j, 1);
          if (e.next) { st.planets++; newPlanet(false); st.flash = 1; if (hooks.onNewPlanet) hooks.onNewPlanet(st.planets); continue; }
          var fo = st.line.filter(function (q) { return q.deg === e.deg; })[0];
          if (fo) { fo.sing = 1; fo.jump = 1; var fv = proj(g, st.M, fo.p); burst(fv.x, fv.y - g.u * 0.4, BRIGHT[e.deg], e.fin ? 14 : 6, 110); }
          if (e.fin) { st.cheer = 1; for (var b = 0; b < 2; b++) burst(g.cx + (Math.random() - 0.5) * g.W * 0.8, g.H * (0.12 + Math.random() * 0.25), BRIGHT[e.deg], 22, 160); }
        }
      }
      /* draw */
      st.hits = [];
      render(c, g, { M: st.M, th: st.th, decor: st.decor, stars: st.stars, off: st.off, moon: st.moon, line: st.line, dir: st.dir, walk: st.walk, cheer: st.cheer }, t, st.hits);
      /* hint arrow on the rim for the nearest sleeping friend */
      var nm = st.finale ? null : nearestUnfound();
      if (nm) {
        var av = proj(g, st.M, nm.p);
        if (av.z < 0.45) {
          var ang = Math.atan2(-av.vy, av.vx), pul = 1 + Math.sin(t * 6) * 0.1;
          var ax = g.cx + Math.cos(ang) * g.R * 1.1, ay = g.cy + Math.sin(ang) * g.R * 1.1;
          c.save(); c.translate(ax, ay); c.scale(pul, pul);
          c.fillStyle = rgba(BRIGHT[nm.deg], 0.35); circ(c, 0, 0, g.u * 0.75); c.fill();
          c.rotate(ang); c.fillStyle = BRIGHT[nm.deg]; c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.lineJoin = "round";
          c.beginPath(); c.moveTo(g.u * 0.5, 0); c.lineTo(-g.u * 0.25, -g.u * 0.4); c.lineTo(-g.u * 0.1, 0); c.lineTo(-g.u * 0.25, g.u * 0.4); c.closePath(); c.fill(); c.stroke();
          c.restore();
        }
      }
      /* the parade bar: seven friends, lit when found */
      var bw = Math.min(g.W * 0.9, 7 * g.u * 0.78), bs = bw / 7, bx0 = g.cx - bw / 2, byy = Math.max(52, g.H * 0.07);
      c.fillStyle = "rgba(10,6,40,0.35)"; c.beginPath(); c.roundRect ? c.roundRect(bx0 - 6, byy - bs * 0.55, bw + 12, bs * 1.1, bs * 0.5) : c.rect(bx0 - 6, byy - bs * 0.55, bw + 12, bs * 1.1); c.fill();
      for (var q = 0; q < 7; q++) {
        var isF = false; for (var w = 0; w < st.line.length; w++) if (st.line[w].deg === q) isF = true;
        var cxq = bx0 + bs * (q + 0.5);
        c.fillStyle = isF ? COL[q] : "rgba(255,255,255,0.18)"; circ(c, cxq, byy, bs * 0.38); c.fill();
        if (isF) { c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.stroke(); }
        c.fillStyle = isF ? "#fff" : "rgba(255,255,255,0.55)"; c.font = "900 " + Math.round(bs * 0.4) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(LETTER[q], cxq, byy + 1);
      }
      /* particles */
      st.parts = st.parts.filter(function (p) { return p.life > 0; });
      st.parts.forEach(function (p) { p.life -= dt * 1.1; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; c.fillStyle = rgba(p.col, Math.max(0, p.life)); circ(c, p.x, p.y, p.r * (0.5 + p.life)); c.fill(); });
      if (st.flash > 0) { c.fillStyle = "rgba(255,255,255," + st.flash * 0.18 + ")"; c.fillRect(0, 0, g.W, g.H); }
    }
    resize.__noop = 0;
    return {
      start: function () { if (st.running) return; st.running = true; resize(); st.last = 0; st.lastAct = now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); },
      reset: function () { st.M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; st.planets = 0; st.taps = 0; st.steps = 0; st.parades = 0; st.parts = []; st.paradeEv = []; st.travel = 0; st.press = null; newPlanet(true); },
      resize: resize, down: down, move: move, up: up,
      /* test helpers */
      moonPoint: function (deg) { var m = st.moon.filter(function (q) { return q.deg === deg; })[0]; if (!m || !st.g) return null; var v = proj(st.g, st.M, m.p); return { x: v.x, y: v.y - st.g.u * 0.4, z: v.z, found: m.found }; },
      teleport: function (deg) { var m = st.moon.filter(function (q) { return q.deg === deg; })[0]; if (!m) return; var a = norm(m.p), b = [0, 0, 1], v = [a[1] * 0 + 0, 0, 0]; void v;
        var ax = a[1] * b[2] - a[2] * b[1], ay = a[2] * b[0] - a[0] * b[2], az = a[0] * b[1] - a[1] * b[0], s = Math.hypot(ax, ay, az), cs = dot(a, b);
        if (s < 1e-6) return; ax /= s; ay /= s; az /= s; var th = Math.atan2(s, cs) - 0.5; var c0 = Math.cos(th), s0 = Math.sin(th), k = 1 - c0;
        var R = [c0 + ax * ax * k, ax * ay * k - az * s0, ax * az * k + ay * s0, ay * ax * k + az * s0, c0 + ay * ay * k, ay * az * k - ax * s0, az * ax * k - ay * s0, az * ay * k + ax * s0, c0 + az * az * k];
        st.M = ortho(R); st.hist.push(wp()); },
      state: function () { return { found: st.found, line: st.line.map(function (f) { return f.deg; }), taps: st.taps, steps: st.steps, parades: st.parades, planets: st.planets, finale: st.finale, travel: +st.travel.toFixed(2), running: st.running, theme: st.th.name, pending: st.paradeEv.length }; }
    };
  }

  function preview(canvas) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 140, H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = { W: W, H: H, cx: W / 2, cy: H * 0.8, R: Math.min(W * 0.62, H * 0.95), u: H * 0.34 };
    var th = THEMES[0];
    var M = ortho(mmul(rotAxis(1, 0, 0.12), [1, 0, 0, 0, 1, 0, 0, 0, 1]));
    var inv = [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];
    function at(a, b) { return mv(inv, norm([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)])); }
    var S = { M: M, th: th, decor: makeDecor(11), stars: makeSky(5), off: [0, 0],
      moon: [{ p: at(-0.75, 0.1), deg: 4, found: false }, { p: at(0.85, 0.05), deg: 2, found: false }],
      line: [{ p: at(-0.38, 0.0), deg: 0, sing: 0.7, jump: 0 }, { p: at(-0.2, 0.0), deg: 3, sing: 0, jump: 0 }],
      dir: 1, walk: 0.3, cheer: 0 };
    g.u = Math.min(W * 0.17, H * 0.42);
    render(c, g, S, 1, null);
  }
  window.PlanetParade = { create: create, preview: preview };
})();
