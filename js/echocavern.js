/* Echo Cavern (36th mode): a subterranean bioluminescent crystal grotto and spatial acoustic echo
   explorer. Seven huge glowing faceted crystal spires (1..7 = C4..B4) stand across a shimmering
   mirror pool. Tapping a spire rings its note at once; a glowing sound-wave orb rises, bounces off
   the curved cavern ceiling and splits into echo beams that dive onto the harmonizing partner
   crystals, which flare together ~260 ms later as a chord. Triad / Jazz 7th modes, an Echo Choir
   call-and-response with Pip the Lantern-Bat, a C-G waterfall drone, Pip's Cave Song cascade and
   stalactite droplets. Only drawing and interaction live here; app.js plays jj's real C4..B4
   recordings through a shared compressor. No synthesized pitches. */
(function () {
  "use strict";

  var TAU = Math.PI * 2;
  var COL = ["#E2243C", "#F58A1A", "#F6CC24", "#1FA85A", "#1F62E0", "#4A35C8", "#9B3FCC"];
  var LIGHT = ["#FF7A86", "#FFC06A", "#FFF08A", "#7BE3A2", "#7FB0FF", "#9A86FF", "#D69BFF"];
  var DEEP = ["#7A0E1E", "#8A4506", "#8C6A05", "#0A5A2E", "#0C2F8A", "#241A78", "#521A78"];
  var NUMS = ["1", "2", "3", "4", "5", "6", "7"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var ECHO_MS = 260;

  var TRIADS = [[0, 2, 4], [1, 3, 5], [2, 4, 6], [3, 5, 0], [4, 6, 1], [5, 0, 2], [6, 1, 3]];
  var TRIAD_NAMES = ["C", "Dm", "Em", "F", "G", "Am", "Bdim"];
  var SEVENTHS = [[0, 2, 4, 6], [1, 3, 5, 0], [2, 4, 6, 1], [3, 5, 0, 2], [4, 6, 1, 3], [5, 0, 2, 4], [6, 1, 3, 5]];
  var SEVENTH_NAMES = ["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7b5"];
  var CALLS = [
    { degs: [0, 2, 4], name: "C" }, { degs: [3, 5, 0], name: "F" }, { degs: [4, 6, 1], name: "G" },
    { degs: [5, 0, 2], name: "Am" }, { degs: [1, 3, 5], name: "Dm" }, { degs: [0, 4], name: "5th" },
    { degs: [0, 2], name: "3rd" }
  ];
  var CASCADE = [
    { degs: [0, 2, 4], name: "C" }, { degs: [5, 0, 2], name: "Am" }, { degs: [3, 5, 0], name: "F" },
    { degs: [4, 6, 1, 3], name: "G7" }, { degs: [0, 2, 4], name: "C" }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h1, h2, t) {
    var a = hexRgb(h1), b = hexRgb(h2);
    return "rgb(" + Math.round(lerp(a[0], b[0], t)) + "," + Math.round(lerp(a[1], b[1], t)) + "," + Math.round(lerp(a[2], b[2], t)) + ")";
  }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function degsLabel(ds) { return ds.map(function (d) { return NUMS[d]; }).join("-"); }
  function chordInfo(mode, deg) {
    if (mode === "jazz") return { degs: SEVENTHS[deg].slice(), name: SEVENTH_NAMES[deg], kind: "seventh" };
    return { degs: TRIADS[deg].slice(), name: TRIAD_NAMES[deg], kind: "triad" };
  }
  /* chord name for an arbitrary call set */
  function callName(call) { return call.name + "  ·  " + degsLabel(call.degs); }

  /* ---------------- creatures (original procedural art) ---------------- */
  /* Glow-Sprite: a bioluminescent puff creature */
  function drawSprite(c, x, y, s, deg, wake, t, ph) {
    var bob = Math.sin(t * 2.2 + ph) * s * 0.05;
    var hop = wake > 0 ? -Math.abs(Math.sin(wake * Math.PI * 3)) * s * 0.9 * wake : 0;
    var sq = wake > 0 ? 1 + 0.12 * Math.sin(wake * Math.PI * 6) : 1;
    c.save();
    c.translate(x, y + bob + hop);
    c.scale(1 / Math.sqrt(sq), sq);
    c.save();
    c.globalCompositeOperation = "lighter";
    var halo = c.createRadialGradient(0, 0, s * 0.3, 0, 0, s * 2.1);
    halo.addColorStop(0, rgba(LIGHT[deg], 0.45 + wake * 0.4));
    halo.addColorStop(1, rgba(COL[deg], 0));
    c.fillStyle = halo; c.beginPath(); c.arc(0, 0, s * 2.1, 0, TAU); c.fill();
    c.restore();
    /* little feet */
    c.fillStyle = mix(COL[deg], "#0b1230", 0.25);
    c.beginPath(); c.ellipse(-s * 0.35, s * 0.72, s * 0.24, s * 0.12, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.35, s * 0.72, s * 0.24, s * 0.12, 0, 0, TAU); c.fill();
    /* fluffy puff outline */
    var g = c.createRadialGradient(-s * 0.3, -s * 0.4, s * 0.1, 0, 0, s * 1.05);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.45, mix(LIGHT[deg], "#ffffff", 0.25));
    g.addColorStop(1, mix(COL[deg], "#ffffff", 0.05));
    c.fillStyle = g;
    c.beginPath();
    var n = 14;
    for (var i = 0; i <= n * 2; i++) {
      var a = (i / (n * 2)) * TAU;
      var r = s * (i % 2 ? 0.86 : 1.0) * (1 + 0.03 * Math.sin(t * 3 + i + ph));
      var px = Math.cos(a) * r, py = Math.sin(a) * r * 0.92;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
    c.strokeStyle = rgba(DEEP[deg], 0.55); c.lineWidth = Math.max(1, s * 0.06); c.stroke();
    /* cheeks */
    c.fillStyle = "rgba(255, 120, 150, 0.45)";
    c.beginPath(); c.ellipse(-s * 0.5, s * 0.18, s * 0.16, s * 0.1, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.5, s * 0.18, s * 0.16, s * 0.1, 0, 0, TAU); c.fill();
    /* eyes */
    var blink = (Math.sin(t * 0.9 + ph) > 0.985);
    var sleepy = wake < 0.05;
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * s * 0.28, ey = -s * 0.08;
      if (blink || sleepy) {
        c.strokeStyle = "#1a1430"; c.lineWidth = Math.max(1.2, s * 0.08); c.lineCap = "round";
        c.beginPath(); c.arc(ex, ey - s * 0.02, s * 0.14, 0.2, Math.PI - 0.2); c.stroke();
      } else {
        c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(ex, ey, s * 0.19, s * 0.23, 0, 0, TAU); c.fill();
        c.fillStyle = "#1a1430"; c.beginPath(); c.ellipse(ex + e * s * 0.02, ey + s * 0.02, s * 0.12, s * 0.16, 0, 0, TAU); c.fill();
        c.fillStyle = "#ffffff"; c.beginPath(); c.arc(ex + s * 0.04, ey - s * 0.05, s * 0.05, 0, TAU); c.fill();
      }
    }
    /* mouth: singing "o" when awake */
    c.fillStyle = "#3a1030";
    if (wake > 0.1) {
      c.beginPath(); c.ellipse(0, s * 0.3, s * 0.12, s * (0.1 + 0.08 * Math.abs(Math.sin(t * 12))), 0, 0, TAU); c.fill();
    } else {
      c.strokeStyle = "#3a1030"; c.lineWidth = Math.max(1, s * 0.06); c.lineCap = "round";
      c.beginPath(); c.arc(0, s * 0.22, s * 0.12, 0.3, Math.PI - 0.3); c.stroke();
    }
    c.restore();
  }

  /* Pip the Lantern-Bat: round friendly fruit-bat holding a glowing golden lantern */
  function drawPip(c, x, y, s, t, singing, facing) {
    var flap = Math.sin(t * 9);
    c.save();
    c.translate(x, y);
    c.scale(facing < 0 ? -1 : 1, 1);
    c.save();
    c.globalCompositeOperation = "lighter";
    var halo = c.createRadialGradient(s * 0.1, s * 1.1, s * 0.1, s * 0.1, s * 1.1, s * 2.6);
    halo.addColorStop(0, "rgba(255, 214, 110, 0.5)"); halo.addColorStop(1, "rgba(255, 190, 60, 0)");
    c.fillStyle = halo; c.beginPath(); c.arc(s * 0.1, s * 1.1, s * 2.6, 0, TAU); c.fill();
    c.restore();
    /* wings */
    for (var w = -1; w <= 1; w += 2) {
      c.save();
      c.scale(w, 1);
      c.rotate(-flap * 0.35);
      var wg = c.createLinearGradient(0, 0, s * 2.2, 0);
      wg.addColorStop(0, "#6b4aa8"); wg.addColorStop(1, "#3a2566");
      c.fillStyle = wg;
      c.beginPath();
      c.moveTo(s * 0.4, -s * 0.1);
      c.quadraticCurveTo(s * 1.4, -s * 0.9, s * 2.3, -s * 0.35);
      c.quadraticCurveTo(s * 1.95, -s * 0.05, s * 1.85, s * 0.35);
      c.quadraticCurveTo(s * 1.5, s * 0.1, s * 1.25, s * 0.5);
      c.quadraticCurveTo(s * 0.95, s * 0.2, s * 0.55, s * 0.45);
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(200, 170, 255, 0.55)"; c.lineWidth = Math.max(1, s * 0.05); c.stroke();
      c.beginPath(); c.moveTo(s * 0.5, 0); c.lineTo(s * 2.2, -s * 0.35);
      c.moveTo(s * 0.5, s * 0.05); c.lineTo(s * 1.25, s * 0.45); c.stroke();
      c.restore();
    }
    /* body */
    var bg = c.createRadialGradient(-s * 0.25, -s * 0.35, s * 0.1, 0, 0, s * 1.05);
    bg.addColorStop(0, "#b08be0"); bg.addColorStop(0.6, "#7a55b8"); bg.addColorStop(1, "#4a2f7c");
    c.fillStyle = bg;
    c.beginPath(); c.ellipse(0, 0, s * 0.95, s * 0.9, 0, 0, TAU); c.fill();
    c.strokeStyle = "#2c1a4a"; c.lineWidth = Math.max(1.2, s * 0.06); c.stroke();
    /* belly */
    c.fillStyle = "rgba(255, 214, 170, 0.75)";
    c.beginPath(); c.ellipse(0, s * 0.3, s * 0.5, s * 0.42, 0, 0, TAU); c.fill();
    /* ears */
    for (var e = -1; e <= 1; e += 2) {
      c.fillStyle = "#6d4aa6";
      c.beginPath();
      c.moveTo(e * s * 0.35, -s * 0.7);
      c.quadraticCurveTo(e * s * 0.75, -s * 1.5, e * s * 0.95, -s * 1.25);
      c.quadraticCurveTo(e * s * 0.95, -s * 0.8, e * s * 0.72, -s * 0.55);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#f2a8c8";
      c.beginPath();
      c.moveTo(e * s * 0.5, -s * 0.78);
      c.lineTo(e * s * 0.78, -s * 1.25);
      c.lineTo(e * s * 0.82, -s * 0.82);
      c.closePath(); c.fill();
    }
    /* eyes */
    for (var q = -1; q <= 1; q += 2) {
      var ex = q * s * 0.32, ey = -s * 0.12;
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(ex, ey, s * 0.22, s * 0.26, 0, 0, TAU); c.fill();
      c.fillStyle = "#1c1230"; c.beginPath(); c.ellipse(ex + s * 0.03, ey + s * 0.02, s * 0.13, s * 0.17, 0, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + s * 0.07, ey - s * 0.06, s * 0.055, 0, TAU); c.fill();
    }
    c.fillStyle = "rgba(255, 120, 150, 0.5)";
    c.beginPath(); c.ellipse(-s * 0.55, s * 0.15, s * 0.14, s * 0.09, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.55, s * 0.15, s * 0.14, s * 0.09, 0, 0, TAU); c.fill();
    /* nose + mouth */
    c.fillStyle = "#3a1d3a";
    c.beginPath(); c.ellipse(0, s * 0.12, s * 0.07, s * 0.05, 0, 0, TAU); c.fill();
    if (singing) {
      c.beginPath(); c.ellipse(0, s * 0.3, s * 0.13, s * (0.1 + 0.07 * Math.abs(Math.sin(t * 14))), 0, 0, TAU); c.fill();
    } else {
      c.strokeStyle = "#3a1d3a"; c.lineWidth = Math.max(1, s * 0.05); c.lineCap = "round";
      c.beginPath(); c.arc(-s * 0.07, s * 0.2, s * 0.08, 0.2, Math.PI - 0.2); c.stroke();
      c.beginPath(); c.arc(s * 0.07, s * 0.2, s * 0.08, 0.2, Math.PI - 0.2); c.stroke();
    }
    /* tiny fangs when singing */
    if (singing) {
      c.fillStyle = "#fff";
      c.beginPath(); c.moveTo(-s * 0.08, s * 0.22); c.lineTo(-s * 0.04, s * 0.3); c.lineTo(0, s * 0.22); c.fill();
      c.beginPath(); c.moveTo(s * 0.08, s * 0.22); c.lineTo(s * 0.04, s * 0.3); c.lineTo(0, s * 0.22); c.fill();
    }
    /* feet holding lantern string */
    c.strokeStyle = "#d8b25a"; c.lineWidth = Math.max(1, s * 0.05);
    c.beginPath(); c.moveTo(0, s * 0.85); c.lineTo(s * 0.1, s * 1.25); c.stroke();
    c.fillStyle = "#5a3a8a";
    c.beginPath(); c.ellipse(-s * 0.2, s * 0.86, s * 0.14, s * 0.09, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.22, s * 0.86, s * 0.14, s * 0.09, 0, 0, TAU); c.fill();
    /* lantern */
    var lx = s * 0.1, ly = s * 1.55, ls = s * 0.34;
    c.fillStyle = "#c8922e";
    rr(c, lx - ls * 0.8, ly - ls * 1.15, ls * 1.6, ls * 0.3, ls * 0.1); c.fill();
    rr(c, lx - ls * 0.8, ly + ls * 0.85, ls * 1.6, ls * 0.3, ls * 0.1); c.fill();
    var lg = c.createRadialGradient(lx, ly, ls * 0.1, lx, ly, ls);
    lg.addColorStop(0, "#fffbe0"); lg.addColorStop(0.5, "#ffd35a"); lg.addColorStop(1, "#f29a1a");
    c.fillStyle = lg;
    rr(c, lx - ls * 0.65, ly - ls * 0.9, ls * 1.3, ls * 1.8, ls * 0.3); c.fill();
    c.strokeStyle = "#8a5a12"; c.lineWidth = Math.max(1, s * 0.04); c.stroke();
    c.restore();
  }

  /* ---------------- crystal spire ---------------- */
  function drawSpire(c, k, x, baseY, w, h, flash, flare, beacon, t, mini) {
    var top = baseY - h;
    var hw = w * 0.5;
    var sh = h * 0.2; /* shoulder where the point begins */
    c.save();
    /* glow */
    c.save();
    c.globalCompositeOperation = "lighter";
    var glowAmt = 0.35 + flash * 0.6 + flare * 0.6 + beacon * 0.3;
    var gl = c.createRadialGradient(x, baseY - h * 0.5, w * 0.2, x, baseY - h * 0.5, w * 1.9);
    gl.addColorStop(0, rgba(LIGHT[k], 0.55 * glowAmt));
    gl.addColorStop(1, rgba(COL[k], 0));
    c.fillStyle = gl; c.beginPath(); c.arc(x, baseY - h * 0.5, w * 1.9, 0, TAU); c.fill();
    c.restore();
    if (beacon > 0.01) {
      c.save();
      c.globalCompositeOperation = "lighter";
      var pulse = 0.6 + 0.4 * Math.sin(t * 6 + k);
      c.strokeStyle = "rgba(255, 214, 100," + (0.85 * beacon * pulse) + ")";
      c.lineWidth = Math.max(3, w * 0.08);
      c.shadowColor = "#ffd24a"; c.shadowBlur = 18;
      c.beginPath(); c.ellipse(x, baseY - h * 0.08, w * 0.95, w * 0.34, 0, 0, TAU); c.stroke();
      c.beginPath(); c.ellipse(x, baseY - h * 0.5, w * 0.8, h * 0.62, 0, 0, TAU); c.stroke();
      c.restore();
    }
    /* body outline: hexagonal prism with a pointed tip */
    function body() {
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x + hw, top + sh);
      c.lineTo(x + hw * 0.92, baseY);
      c.lineTo(x - hw * 0.92, baseY);
      c.lineTo(x - hw, top + sh);
      c.closePath();
    }
    var g = c.createLinearGradient(x - hw, 0, x + hw, 0);
    var lift = clamp(flash * 0.5 + flare * 0.5, 0, 0.7);
    g.addColorStop(0, mix(DEEP[k], COL[k], 0.55 + lift * 0.3));
    g.addColorStop(0.38, mix(COL[k], "#ffffff", 0.04 + lift));
    g.addColorStop(0.62, mix(COL[k], "#ffffff", 0.2 + lift));
    g.addColorStop(1, mix(COL[k], DEEP[k], 0.45));
    body(); c.fillStyle = g; c.fill();
    c.save();
    body(); c.clip();
    /* inner phosphorescent facets */
    var fg = c.createLinearGradient(0, top, 0, baseY);
    fg.addColorStop(0, rgba("#ffffff", 0.38 + lift * 0.4));
    fg.addColorStop(0.5, rgba(LIGHT[k], 0.35 + lift * 0.5));
    fg.addColorStop(1, rgba(LIGHT[k], 0.08));
    c.fillStyle = fg;
    c.beginPath();
    c.moveTo(x, top); c.lineTo(x + hw * 0.3, top + sh * 0.9); c.lineTo(x + hw * 0.22, baseY);
    c.lineTo(x - hw * 0.18, baseY); c.lineTo(x - hw * 0.28, top + sh * 0.9); c.closePath(); c.fill();
    c.strokeStyle = rgba("#ffffff", 0.35 + lift * 0.4);
    c.lineWidth = Math.max(1, w * 0.025);
    c.beginPath();
    c.moveTo(x, top); c.lineTo(x - hw * 0.28, top + sh * 0.9); c.lineTo(x - hw * 0.18, baseY);
    c.moveTo(x, top); c.lineTo(x + hw * 0.3, top + sh * 0.9); c.lineTo(x + hw * 0.22, baseY);
    c.moveTo(x - hw, top + sh); c.lineTo(x - hw * 0.28, top + sh * 0.9); c.lineTo(x + hw * 0.3, top + sh * 0.9); c.lineTo(x + hw, top + sh);
    c.stroke();
    /* moving shimmer band */
    var sy = top + ((t * 0.25 + k * 0.17) % 1) * h;
    var sg = c.createLinearGradient(0, sy - h * 0.12, 0, sy + h * 0.12);
    sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.28)"); sg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sg; c.fillRect(x - hw, sy - h * 0.12, w, h * 0.24);
    if (flash > 0.01 || flare > 0.01) {
      c.fillStyle = "rgba(255,255,255," + (0.45 * Math.max(flash, flare)) + ")";
      c.fillRect(x - hw, top, w, h);
    }
    c.restore();
    body();
    c.strokeStyle = mix(LIGHT[k], "#ffffff", 0.35); c.lineWidth = Math.max(1.5, w * 0.045); c.lineJoin = "round"; c.stroke();
    /* tip sparkle */
    c.save();
    c.globalCompositeOperation = "lighter";
    var tw = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.3);
    c.fillStyle = "rgba(255,255,255," + (0.5 + 0.4 * tw + flash * 0.3) + ")";
    c.beginPath(); c.arc(x, top + h * 0.03, w * (0.06 + 0.04 * tw + flash * 0.08), 0, TAU); c.fill();
    c.restore();
    c.restore();
  }

  function drawPedestal(c, k, x, baseY, w, ph, glow) {
    var pw = w * 1.25, pwid = pw;
    c.save();
    var g = c.createLinearGradient(0, baseY, 0, baseY + ph);
    g.addColorStop(0, "#4a4f78"); g.addColorStop(1, "#23284a");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - pwid * 0.42, baseY); c.lineTo(x + pwid * 0.42, baseY);
    c.lineTo(x + pwid * 0.5, baseY + ph); c.lineTo(x - pwid * 0.5, baseY + ph);
    c.closePath(); c.fill();
    c.strokeStyle = rgba(LIGHT[k], 0.5 + glow * 0.5); c.lineWidth = Math.max(1.5, w * 0.04); c.stroke();
    c.fillStyle = "#5a6090";
    rr(c, x - pwid * 0.5, baseY - ph * 0.12, pwid, ph * 0.22, ph * 0.1); c.fill();
    var fs = Math.round(Math.min(ph * 0.86, w * 0.62));
    c.font = "900 " + fs + "px " + FONT;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.shadowColor = LIGHT[k]; c.shadowBlur = 10 + glow * 14;
    c.fillStyle = mix(LIGHT[k], "#ffffff", 0.45 + glow * 0.4);
    c.fillText(NUMS[k], x, baseY + ph * 0.52);
    c.restore();
  }

  /* ---------------- preview ---------------- */
  function drawPreview(canvas) {
    if (!canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 220;
    var H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#070a24"); bg.addColorStop(0.6, "#12204a"); bg.addColorStop(1, "#0b4a55");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    /* rock arch */
    c.fillStyle = "#0a0f2c";
    c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * 0.22);
    c.quadraticCurveTo(W * 0.5, H * 0.02, 0, H * 0.22); c.closePath(); c.fill();
    for (var s = 0; s < 7; s++) {
      var sx = W * (0.08 + s * 0.14), sl = H * (0.12 + 0.1 * ((s * 3) % 4) / 3);
      c.fillStyle = s % 2 ? "#3fd8e8" : "#9a7cff";
      c.globalAlpha = 0.8;
      c.beginPath(); c.moveTo(sx - 3, H * 0.1); c.lineTo(sx + 3, H * 0.1); c.lineTo(sx, H * 0.1 + sl); c.closePath(); c.fill();
      c.globalAlpha = 1;
    }
    /* waterfall */
    var wf = c.createLinearGradient(0, 0, 0, H * 0.7);
    wf.addColorStop(0, "rgba(120, 240, 255, 0.55)"); wf.addColorStop(1, "rgba(80, 200, 255, 0.05)");
    c.fillStyle = wf; c.fillRect(W * 0.47, H * 0.12, W * 0.06, H * 0.58);
    var poolY = H * 0.72;
    var hs = [0.5, 0.66, 0.56, 0.78, 0.6, 0.7, 0.52];
    var cw = Math.min(W / 8.2, H * 0.2);
    for (var k = 0; k < 7; k++) {
      var x = W * (0.5 + (k - 3) * 0.135);
      var h = H * 0.62 * hs[k] + H * 0.12;
      var lit = (k === 0 || k === 2 || k === 4) ? 1 : 0.1;
      drawSpire(c, k, x, poolY, cw, h, lit * 0.6, lit * 0.5, 0, 0.3, true);
    }
    /* echo arc */
    c.save(); c.globalCompositeOperation = "lighter";
    c.strokeStyle = "rgba(255, 230, 140, 0.9)"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(W * 0.095, poolY - H * 0.42); c.quadraticCurveTo(W * 0.095, H * 0.08, W * 0.3, H * 0.07);
    c.quadraticCurveTo(W * 0.5, H * 0.02, W * 0.77, H * 0.2); c.stroke();
    c.fillStyle = "#fff6c8"; c.beginPath(); c.arc(W * 0.3, H * 0.07, 2.5, 0, TAU); c.fill();
    c.restore();
    /* pool */
    var pg = c.createLinearGradient(0, poolY, 0, H);
    pg.addColorStop(0, "rgba(40, 150, 170, 0.55)"); pg.addColorStop(1, "rgba(6, 30, 50, 0.9)");
    c.fillStyle = pg; c.fillRect(0, poolY, W, H - poolY);
    c.strokeStyle = "rgba(160, 240, 255, 0.6)"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, poolY); c.lineTo(W, poolY); c.stroke();
    for (var j = 0; j < 7; j++) {
      var px = W * (0.5 + (j - 3) * 0.135);
      c.fillStyle = rgba(COL[j], 0.28);
      c.fillRect(px - cw * 0.4, poolY + 1, cw * 0.8, (H - poolY) * 0.8);
    }
    drawPip(c, W * 0.84, H * 0.36, H * 0.1, 0.2, false, -1);
  }

  /* ============================ Game ============================ */
  function create(canvas, opts) {
    opts = opts || {};
    var c = canvas.getContext("2d");
    var hooks = {
      onSolo: opts.onSolo || function () {},
      onChord: opts.onChord || function () {},
      onDrone: opts.onDrone || function () {},
      onDroneStop: opts.onDroneStop || function () {},
      onCheer: opts.onCheer || function () {}
    };
    var W = 390, H = 844, dpr = 1;
    var L = {};
    var running = false, raf = 0, lastT = 0, time = 0;

    var mode = "triad"; /* triad | jazz | choir */
    var drone = false, droneNext = 0, dronePulse = 0, fallLevel = 0;
    var spires = [];
    for (var i = 0; i < 7; i++) spires.push({ flash: 0, flare: 0, wake: 0, beacon: 0, spritePh: i * 1.7 });
    var echoes = [], waves = [], beams = [], ripples = [], parts = [], drops = [], badges = [], events = [];
    var ribbon = null;
    var spores = [];
    var stal = [];
    var pointers = {};
    var btnFlash = [0, 0, 0, 0, 0];
    var pip = { x: 0, y: 0, tx: 0, ty: 0, facing: -1, singing: 0, mode: "idle", t: 0, from: null, to: null, dur: 1, seq: [], callIdx: 0 };
    var choir = { on: false, state: "off", call: null, done: [], round: 0, nextAt: 0 };
    var cascade = { on: false, t: 0, step: -1 };
    var aurora = 0;
    var lastCheer = -99;
    var rnd = mulberry(4242);

    function computeLayout() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(240, canvas.clientWidth || window.innerWidth || 390);
      H = Math.max(240, canvas.clientHeight || window.innerHeight || 844);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      var m = Math.min(W, H);
      var land = W > H * 1.15;
      var btnH = clamp(m * 0.072, 52, 74);
      var btnBottom = H - Math.max(10, H * 0.016);
      var btnTop = btnBottom - btnH;
      var gap = clamp(W * 0.025, 8, 24);
      var btnW = Math.min((W - gap * 4) / 3, btnH * 3.3);
      var totalW = btnW * 3 + gap * 2;
      var buttons = [];
      for (var b = 0; b < 3; b++) buttons.push({ x: (W - totalW) / 2 + b * (btnW + gap), y: btnTop, w: btnW, h: btnH });
      var pillH = clamp(m * 0.056, 42, 56);
      var pillW = clamp(m * 0.25, 104, 170);
      var pillY = btnTop - pillH - Math.max(8, m * 0.014);
      var pills = [
        { x: gap * 1.2, y: pillY, w: pillW, h: pillH, id: "drone" },
        { x: W - gap * 1.2 - pillW, y: pillY, w: pillW, h: pillH, id: "song" }
      ];
      var poolY = pillY - Math.max(10, m * 0.02);
      var pedH = clamp(m * 0.06, 26, 46);
      var ceilBase = Math.max(70, H * (land ? 0.16 : 0.12));
      var ceilDip = H * (land ? 0.1 : 0.07);
      var margin = W * 0.015;
      var colW = (W - margin * 2) / 7;
      var cols = [];
      var hs = [0.78, 0.92, 0.84, 1.0, 0.86, 0.95, 0.8];
      var avail = poolY - pedH - (ceilBase + ceilDip) - H * 0.12;
      var maxH = Math.max(80, Math.min(avail, colW * (land ? 3.2 : 4.6)));
      for (var k = 0; k < 7; k++) {
        cols.push({ x0: margin + k * colW, x1: margin + (k + 1) * colW, cx: margin + (k + 0.5) * colW,
          w: colW * 0.62, h: maxH * hs[k] });
      }
      L = {
        m: m, land: land, buttons: buttons, pills: pills, poolY: poolY, pedH: pedH,
        baseY: poolY - pedH, ceilBase: ceilBase, ceilDip: ceilDip, cols: cols, colW: colW,
        badgeY: Math.max(30, ceilBase * 0.45)
      };
      if (!pip.x) { pip.x = W * 0.78; pip.y = ceilBase + ceilDip + m * 0.06; }
      pip.tx = pip.x; pip.ty = pip.y;
    }
    function ceilY(x) {
      var u = clamp(x / W, 0, 1);
      return L.ceilBase + Math.sin(u * Math.PI) * L.ceilDip + Math.sin(u * Math.PI * 6) * L.m * 0.006;
    }
    function pipHome() { return { x: W * 0.78, y: L.ceilBase + L.ceilDip + L.m * 0.07 + Math.sin(time * 1.6) * L.m * 0.012 }; }

    function initDecor() {
      spores = [];
      for (var k = 0; k < 60; k++) spores.push({ x: rnd(), y: rnd(), s: 0.8 + rnd() * 2.4, ph: rnd() * TAU, sp: 0.008 + rnd() * 0.02, col: rnd() < 0.5 ? "#7ff0e0" : rnd() < 0.5 ? "#b69bff" : "#ffe28a" });
      stal = [];
      var r2 = mulberry(99);
      for (var s = 0; s < 16; s++) {
        var x = (s + 0.5) / 16 * W + (r2() - 0.5) * W * 0.03;
        stal.push({ x: x, len: 0.35 + r2() * 0.65, w: 0.35 + r2() * 0.5, col: r2() < 0.5 ? "#4fe0f0" : "#a98cff", drip: r2() * 5 });
      }
    }

    /* ---------- particles ---------- */
    function burst(x, y, col, n, speed) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * TAU, sp = speed * (0.35 + Math.random() * 0.8);
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.2,
          life: 0.6 + Math.random() * 0.6, max: 1.2, col: Math.random() < 0.35 ? "#fff6c8" : col,
          s: 2 + Math.random() * 3.5 });
      }
    }
    function ripple(x, col, strength) {
      ripples.push({ x: x, r: 2, life: 1.4, max: 1.4, col: col, st: strength || 1 });
    }
    function cheerMaybe() {
      if (time - lastCheer > 2.6) { lastCheer = time; hooks.onCheer(); return true; }
      return false;
    }

    /* ---------- game logic ---------- */
    function ringSpire(deg, source) {
      if (!(deg >= 0 && deg <= 6)) return;
      var sp = spires[deg];
      var col = L.cols[deg];
      hooks.onSolo(deg);
      sp.flash = 1;
      sp.wake = 1;
      ripple(col.cx, LIGHT[deg], 1);
      burst(col.cx, L.baseY - col.h, LIGHT[deg], 12, L.m * 0.35);
      if (mode === "choir" && choir.on) {
        if (source !== "drop") choirAnswer(deg);
        return;
      }
      var info = chordInfo(mode, deg);
      launchEcho(deg, info, source || "tap");
    }
    function launchEcho(deg, info, source) {
      echoes.push({ deg: deg, info: info, t: 0, source: source, bounced: false });
    }
    function echoArrive(e) {
      var info = e.info;
      info.degs.forEach(function (d) {
        if (d !== e.deg) {
          spires[d].flare = 1; spires[d].wake = 1;
          ripple(L.cols[d].cx, LIGHT[d], 0.8);
          burst(L.cols[d].cx, L.baseY - L.cols[d].h * 0.8, LIGHT[d], 8, L.m * 0.3);
        } else {
          spires[d].flare = Math.max(spires[d].flare, 0.8);
        }
      });
      hooks.onChord(info.degs.slice(), { name: info.name, kind: info.kind, source: e.source });
      ribbon = { degs: info.degs.slice(), life: 1.8, max: 1.8 };
      badges.push({ text: info.name + "  ·  " + degsLabel(info.degs), x: L.cols[e.deg].cx, y: L.baseY - L.cols[e.deg].h - L.m * 0.05, life: 2.2, max: 2.2 });
      if (badges.length > 4) badges.shift();
    }

    /* Echo Choir */
    function choirStartRound() {
      var call = CALLS[choir.round % CALLS.length];
      choir.round++;
      choir.call = call;
      choir.done = [];
      choir.state = "fly";
      pip.mode = "choirfly"; pip.t = 0;
      pip.from = { x: pip.x, y: pip.y };
      for (var k = 0; k < 7; k++) spires[k].beacon = 0;
    }
    function toggleChoir() {
      if (mode === "choir") { setMode("triad"); return; }
      setMode("choir");
    }
    function setMode(m) {
      var was = mode;
      mode = m;
      choir.on = m === "choir";
      if (choir.on) choirStartRound();
      else if (was === "choir") {
        choir.state = "off"; choir.call = null;
        for (var k = 0; k < 7; k++) spires[k].beacon = 0;
        if (pip.mode !== "cascade") pip.mode = "idle";
      }
    }
    function choirAnswer(deg) {
      if ((choir.state !== "listen" && choir.state !== "sing") || !choir.call) return;
      if (choir.call.degs.indexOf(deg) < 0 || choir.done.indexOf(deg) >= 0) return;
      choir.done.push(deg);
      burst(L.cols[deg].cx, L.baseY - L.cols[deg].h * 0.5, "#ffe08a", 14, L.m * 0.35);
      if (choir.done.length >= choir.call.degs.length) {
        choir.state = "celebrate";
        choir.nextAt = time + 2.0;
        aurora = 1;
        hooks.onChord(choir.call.degs.slice(), { name: choir.call.name, kind: "choir", source: "choir" });
        ribbon = { degs: choir.call.degs.slice(), life: 2, max: 2 };
        badges.push({ text: callName(choir.call), x: W / 2, y: L.baseY - L.cols[3].h - L.m * 0.05, life: 2.2, max: 2.2 });
        for (var k = 0; k < 40; k++) {
          parts.push({ x: Math.random() * W, y: L.poolY * (0.3 + Math.random() * 0.6), vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40,
            life: 1.6 + Math.random(), max: 2.6, col: ["#7ff0e0", "#ffe28a", "#b69bff", "#ff9bd2"][k % 4], s: 2 + Math.random() * 3, firefly: true });
        }
        cheerMaybe();
      }
    }

    function toggleDrone() {
      drone = !drone;
      if (drone) droneNext = time;
      else hooks.onDroneStop();
    }
    function startCascade() {
      if (cascade.on) return;
      cascade.on = true; cascade.t = 0; cascade.step = -1;
      pip.mode = "cascade"; pip.t = 0;
      pip.from = { x: pip.x, y: pip.y };
    }

    function dropFromStalactite(x) {
      var best = 0, bd = Infinity;
      for (var k = 0; k < 7; k++) { var d = Math.abs(L.cols[k].cx - x); if (d < bd) { bd = d; best = k; } }
      /* start from the nearest stalactite tip */
      var st = null, sd = Infinity;
      stal.forEach(function (s) { var dd = Math.abs(s.x - L.cols[best].cx); if (dd < sd) { sd = dd; st = s; } });
      var sx = st ? st.x : L.cols[best].cx;
      var sy = st ? ceilY(st.x) + L.m * 0.11 * st.len : ceilY(sx);
      drops.push({ x: sx, y: sy, vy: 0, deg: best, tx: L.cols[best].cx });
      burst(sx, sy, "#9ff4ff", 4, L.m * 0.15);
    }

    /* ---------- input ---------- */
    function pt(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / (r.width || W)), y: (e.clientY - r.top) * (H / (r.height || H)) };
    }
    function inRect(p, r, pad) {
      pad = pad || 0;
      return p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
    }
    function hitSpire(p) {
      if (p.y < ceilY(p.x) + L.m * 0.02 || p.y > L.poolY + (L.pills[0].y - L.poolY) * 0.6) return -1;
      for (var k = 0; k < 7; k++) if (p.x >= L.cols[k].x0 && p.x < L.cols[k].x1) return k;
      return p.x < L.cols[0].x0 ? 0 : 6;
    }
    function pipPos() { return { x: pip.x, y: pip.y }; }
    function onDown(e) {
      if (!running) return;
      e.preventDefault();
      var p = pt(e);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      for (var b = 0; b < 3; b++) {
        if (inRect(p, L.buttons[b], 6)) {
          btnFlash[b] = 1;
          if (b === 0) setMode("triad");
          else if (b === 1) setMode("jazz");
          else toggleChoir();
          return;
        }
      }
      for (var q = 0; q < 2; q++) {
        if (inRect(p, L.pills[q], 6)) {
          btnFlash[3 + q] = 1;
          if (q === 0) toggleDrone(); else startCascade();
          return;
        }
      }
      var pp = pipPos();
      var dx = p.x - pp.x, dy = p.y - pp.y;
      if (dx * dx + dy * dy < Math.pow(L.m * 0.11, 2)) { startCascade(); burst(pp.x, pp.y, "#ffe08a", 10, L.m * 0.3); return; }
      if (p.y < ceilY(p.x) + L.m * 0.13 && p.y > 0) { dropFromStalactite(p.x); return; }
      var k = hitSpire(p);
      if (k >= 0) {
        pointers[e.pointerId] = k;
        ringSpire(k, "tap");
      } else {
        ripple(p.x, "#9ff4ff", 0.6);
      }
    }
    function onMove(e) {
      if (!running || !(e.pointerId in pointers)) return;
      var p = pt(e);
      var k = hitSpire(p);
      if (k >= 0 && k !== pointers[e.pointerId]) {
        pointers[e.pointerId] = k;
        ringSpire(k, "glide");
      }
    }
    function onUp(e) {
      if (e.pointerId in pointers) delete pointers[e.pointerId];
    }

    /* ---------- simulation ---------- */
    function stepPip(dt) {
      pip.t += dt;
      if (pip.singing > 0) pip.singing = Math.max(0, pip.singing - dt * 2);
      if (pip.mode === "cascade") {
        /* swoop across the cavern left -> right while chords cascade */
        var k = clamp(pip.t / 3.4, 0, 1);
        var x = lerp(-L.m * 0.2, W + L.m * 0.2, k);
        if (pip.t < 0.35) {
          var kk = pip.t / 0.35;
          x = lerp(pip.from.x, -L.m * 0.2, kk);
          pip.y = lerp(pip.from.y, L.ceilBase + L.ceilDip + L.m * 0.08, kk);
        } else {
          pip.y = L.ceilBase + L.ceilDip + L.m * 0.06 + Math.sin(k * Math.PI * 4) * L.m * 0.05;
        }
        pip.facing = 1;
        pip.x = x;
        if (pip.t > 3.6) { pip.mode = choir.on ? "choirhome" : "idle"; pip.t = 0; pip.from = { x: pip.x, y: pip.y }; }
        return;
      }
      var target;
      if (choir.on && choir.call && (choir.state === "sing" || choir.state === "listen" || choir.state === "celebrate")) {
        var mid = 0;
        choir.call.degs.forEach(function (d) { mid += L.cols[d].cx; });
        mid /= choir.call.degs.length;
        target = { x: mid, y: Math.min.apply(null, choir.call.degs.map(function (d) { return L.baseY - L.cols[d].h; })) - L.m * 0.13 + Math.sin(time * 2) * L.m * 0.01 };
      } else target = pipHome();
      if (pip.mode === "choirfly") {
        var f = clamp(pip.t / 0.7, 0, 1);
        pip.x = lerp(pip.from.x, target.x, easeOut(f));
        pip.y = lerp(pip.from.y, target.y, easeOut(f)) - Math.sin(f * Math.PI) * L.m * 0.06;
        if (f >= 1) { pip.mode = "choirsing"; pip.t = 0; pip.seq = []; choir.state = "sing"; }
      } else if (pip.mode === "choirhome") {
        var h = pipHome();
        pip.x = lerp(pip.x, h.x, Math.min(1, dt * 3)); pip.y = lerp(pip.y, h.y, Math.min(1, dt * 3));
        if (Math.abs(pip.x - h.x) < 4) pip.mode = "idle";
      } else {
        var px0 = pip.x;
        pip.x = lerp(pip.x, target.x, Math.min(1, dt * 2.5));
        pip.y = lerp(pip.y, target.y, Math.min(1, dt * 2.5));
        if (Math.abs(pip.x - px0) > 0.3) pip.facing = pip.x > px0 ? 1 : -1;
      }
      if (pip.mode === "choirsing" && choir.call) {
        var n = choir.call.degs.length;
        for (var s = 0; s < n; s++) {
          if (pip.t >= 0.15 + s * 0.5 && pip.seq.indexOf(s) < 0) {
            pip.seq.push(s);
            var d = choir.call.degs[s];
            hooks.onSolo(d);
            pip.singing = 1;
            spires[d].flash = 1; spires[d].wake = 1;
            waves.push({ x: pip.x, y: pip.y + L.m * 0.04, tx: L.cols[d].cx, ty: L.baseY - L.cols[d].h, t: 0, dur: 0.3, col: "#ffd86a" });
          }
        }
        var chordAt = 0.15 + n * 0.5 + 0.15;
        if (pip.t >= chordAt && pip.seq.indexOf(99) < 0) {
          pip.seq.push(99);
          hooks.onChord(choir.call.degs.slice(), { name: choir.call.name, kind: "choir", source: "call" });
          pip.singing = 1;
        }
        if (pip.t >= chordAt + 0.5) { choir.state = "listen"; pip.mode = "choirlisten"; }
      }
    }

    function step(dt) {
      time += dt;
      var k;
      for (k = 0; k < 7; k++) {
        var sp = spires[k];
        sp.flash = Math.max(0, sp.flash - dt * 2.2);
        sp.flare = Math.max(0, sp.flare - dt * 1.1);
        sp.wake = Math.max(0, sp.wake - dt * 0.8);
        var want = (choir.on && choir.call && (choir.state === "listen" || choir.state === "sing") && choir.call.degs.indexOf(k) >= 0 && choir.done.indexOf(k) < 0) ? 1 : 0;
        sp.beacon += (want - sp.beacon) * Math.min(1, dt * 6);
      }
      for (k = 0; k < 5; k++) btnFlash[k] = Math.max(0, btnFlash[k] - dt * 4);
      /* echoes */
      for (k = echoes.length - 1; k >= 0; k--) {
        var e = echoes[k];
        e.t += dt * 1000;
        if (!e.bounced && e.t >= ECHO_MS * 0.45) {
          e.bounced = true;
          var rx = L.cols[e.deg].cx, ry = ceilY(rx) + 4;
          burst(rx, ry, "#fff6c8", 14, L.m * 0.3);
          e.info.degs.forEach(function (d) {
            if (d === e.deg) return;
            beams.push({ x0: rx, y0: ry, x1: L.cols[d].cx, y1: L.baseY - L.cols[d].h, t: 0, dur: ECHO_MS * 0.55 / 1000, col: LIGHT[d] });
          });
        }
        if (e.t >= ECHO_MS) { echoArrive(e); echoes.splice(k, 1); }
      }
      for (k = beams.length - 1; k >= 0; k--) { beams[k].t += dt; if (beams[k].t > beams[k].dur + 0.25) beams.splice(k, 1); }
      for (k = waves.length - 1; k >= 0; k--) { waves[k].t += dt; if (waves[k].t > waves[k].dur + 0.1) waves.splice(k, 1); }
      for (k = ripples.length - 1; k >= 0; k--) { var rp = ripples[k]; rp.life -= dt; rp.r += dt * L.m * 0.35 * rp.st; if (rp.life <= 0) ripples.splice(k, 1); }
      for (k = parts.length - 1; k >= 0; k--) {
        var q = parts[k];
        q.life -= dt;
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.firefly) { q.vx += Math.sin(time * 5 + k) * 30 * dt; q.vy += Math.cos(time * 4 + k) * 20 * dt; }
        else q.vy += L.m * 0.6 * dt;
        if (q.life <= 0) parts.splice(k, 1);
      }
      for (k = drops.length - 1; k >= 0; k--) {
        var dr = drops[k];
        dr.vy += L.m * 2.2 * dt;
        dr.y += dr.vy * dt;
        dr.x = lerp(dr.x, dr.tx, Math.min(1, dt * 3));
        var tip = L.baseY - L.cols[dr.deg].h;
        if (dr.y >= tip) {
          burst(dr.x, tip, "#bff8ff", 12, L.m * 0.3);
          drops.splice(k, 1);
          ringSpire(dr.deg, "drop");
        }
      }
      for (k = badges.length - 1; k >= 0; k--) { badges[k].life -= dt; if (badges[k].life <= 0) badges.splice(k, 1); }
      if (ribbon) { ribbon.life -= dt; if (ribbon.life <= 0) ribbon = null; }
      if (aurora > 0) aurora = Math.max(0, aurora - dt * 0.4);
      /* drone */
      if (drone && time >= droneNext) {
        hooks.onDrone([0, 4]);
        droneNext = time + 2.4;
        dronePulse = 1;
        ripple(L.cols[0].cx, LIGHT[0], 0.5);
        ripple(L.cols[4].cx, LIGHT[4], 0.5);
      }
      dronePulse = Math.max(0, dronePulse - dt * 0.8);
      fallLevel += ((drone ? 1 : 0) - fallLevel) * Math.min(1, dt * 2);
      /* cascade */
      if (cascade.on) {
        cascade.t += dt;
        var stepIdx = Math.floor((cascade.t - 0.4) / 0.62);
        if (cascade.t >= 0.4 && stepIdx > cascade.step && stepIdx < CASCADE.length) {
          cascade.step = stepIdx;
          var ch = CASCADE[stepIdx];
          hooks.onChord(ch.degs.slice(), { name: ch.name, kind: ch.degs.length === 4 ? "seventh" : "triad", source: "cascade" });
          pip.singing = 1;
          ch.degs.forEach(function (d) {
            spires[d].flare = 1; spires[d].wake = 1;
            ripple(L.cols[d].cx, LIGHT[d], 0.8);
            burst(L.cols[d].cx, L.baseY - L.cols[d].h, LIGHT[d], 8, L.m * 0.3);
          });
          ribbon = { degs: ch.degs.slice(), life: 0.7, max: 0.7 };
          badges.push({ text: ch.name + "  ·  " + degsLabel(ch.degs), x: W / 2, y: L.baseY - L.cols[3].h - L.m * 0.05, life: 0.9, max: 0.9 });
          if (badges.length > 4) badges.shift();
        }
        if (cascade.t > 0.4 + CASCADE.length * 0.62 + 0.3) {
          cascade.on = false;
          aurora = Math.max(aurora, 0.7);
        }
      }
      /* choir celebrate -> next call */
      if (choir.on && choir.state === "celebrate" && time >= choir.nextAt) choirStartRound();
      stepPip(dt);
    }

    /* ---------- drawing ---------- */
    function drawBackground() {
      var bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#05071c"); bg.addColorStop(0.45, "#0e1740"); bg.addColorStop(0.8, "#0d3448"); bg.addColorStop(1, "#07202e");
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      /* back wall glow */
      var bw = c.createRadialGradient(W * 0.5, L.poolY * 0.55, L.m * 0.05, W * 0.5, L.poolY * 0.55, L.m * 0.9);
      bw.addColorStop(0, "rgba(40, 120, 150, " + (0.25 + fallLevel * 0.2) + ")"); bw.addColorStop(1, "rgba(10, 20, 50, 0)");
      c.fillStyle = bw; c.fillRect(0, 0, W, L.poolY);
      /* layered rock arches */
      var layers = [
        { col: "#141c44", off: 0.0, amp: 1.0 },
        { col: "#0e1436", off: 0.05, amp: 1.25 },
        { col: "#080b26", off: 0.1, amp: 1.5 }
      ];
      layers.forEach(function (ly, li) {
        c.fillStyle = ly.col;
        c.beginPath();
        c.moveTo(0, 0); c.lineTo(W, 0);
        c.lineTo(W, L.ceilBase + L.m * ly.off + L.m * 0.02);
        for (var x = W; x >= 0; x -= W / 40) {
          var u = x / W;
          var y = L.ceilBase + L.m * ly.off + Math.sin(u * Math.PI) * L.ceilDip * ly.amp + Math.sin(u * Math.PI * (5 + li * 2) + li) * L.m * 0.018;
          c.lineTo(x, y);
        }
        c.closePath(); c.fill();
      });
      /* side rock walls */
      c.fillStyle = "#090d28";
      c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.07, 0);
      c.quadraticCurveTo(W * 0.02, L.poolY * 0.5, W * 0.06, L.poolY); c.lineTo(0, L.poolY); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(W, 0); c.lineTo(W * 0.93, 0);
      c.quadraticCurveTo(W * 0.98, L.poolY * 0.5, W * 0.94, L.poolY); c.lineTo(W, L.poolY); c.closePath(); c.fill();
    }
    function drawWaterfall() {
      var fx = W * 0.5, fw = W * (L.land ? 0.07 : 0.11);
      var top = ceilY(fx) + L.m * 0.02;
      var bot = L.poolY;
      c.save();
      var glow = 0.35 + fallLevel * 0.65 + dronePulse * 0.25;
      c.globalCompositeOperation = "lighter";
      var halo = c.createRadialGradient(fx, (top + bot) / 2, fw * 0.2, fx, (top + bot) / 2, fw * 3.2);
      halo.addColorStop(0, "rgba(110, 235, 255, " + 0.28 * glow + ")"); halo.addColorStop(1, "rgba(60, 180, 255, 0)");
      c.fillStyle = halo; c.fillRect(fx - fw * 3.2, top, fw * 6.4, bot - top);
      var g = c.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, "rgba(190, 250, 255, " + 0.75 * glow + ")");
      g.addColorStop(1, "rgba(80, 210, 255, " + 0.25 * glow + ")");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(fx - fw * 0.35, top); c.lineTo(fx + fw * 0.35, top);
      c.lineTo(fx + fw * 0.6, bot); c.lineTo(fx - fw * 0.6, bot);
      c.closePath(); c.fill();
      /* flowing streaks */
      c.strokeStyle = "rgba(235, 255, 255, " + 0.55 * glow + ")";
      c.lineWidth = Math.max(1, fw * 0.05);
      for (var s = 0; s < 6; s++) {
        var sx = fx - fw * 0.45 + (s + 0.5) * fw * 0.9 / 6 * 1.1;
        c.beginPath();
        for (var y = top; y <= bot; y += 8) {
          var yy = y;
          var ph = ((y - top) / (bot - top) * 3 - time * (1.2 + fallLevel)) * TAU + s;
          var xx = sx + Math.sin(ph) * fw * 0.04 + (sx - fx) * ((y - top) / (bot - top)) * 0.5;
          if (y === top) c.moveTo(xx, yy); else c.lineTo(xx, yy);
        }
        c.stroke();
      }
      c.restore();
      /* mist at the base */
      c.save(); c.globalCompositeOperation = "lighter";
      var mist = c.createRadialGradient(fx, bot, 2, fx, bot, fw * 1.6);
      mist.addColorStop(0, "rgba(200, 250, 255, " + 0.35 * glow + ")"); mist.addColorStop(1, "rgba(120, 220, 255, 0)");
      c.fillStyle = mist; c.beginPath(); c.ellipse(fx, bot, fw * 1.6, fw * 0.5, 0, 0, TAU); c.fill();
      c.restore();
    }
    function drawStalactites() {
      stal.forEach(function (s, i) {
        var y0 = ceilY(s.x) - 2;
        var len = L.m * 0.12 * s.len;
        var w = L.m * 0.035 * s.w;
        var g = c.createLinearGradient(0, y0, 0, y0 + len);
        g.addColorStop(0, "#1a2250"); g.addColorStop(0.7, "#24306a"); g.addColorStop(1, rgba(s.col, 0.9));
        c.fillStyle = g;
        c.beginPath(); c.moveTo(s.x - w, y0); c.lineTo(s.x + w, y0);
        c.quadraticCurveTo(s.x + w * 0.3, y0 + len * 0.7, s.x, y0 + len);
        c.quadraticCurveTo(s.x - w * 0.3, y0 + len * 0.7, s.x - w, y0);
        c.closePath(); c.fill();
        c.save(); c.globalCompositeOperation = "lighter";
        var tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
        var gl = c.createRadialGradient(s.x, y0 + len, 0, s.x, y0 + len, w * 2.2);
        gl.addColorStop(0, rgba(s.col, 0.55 + 0.3 * tw)); gl.addColorStop(1, rgba(s.col, 0));
        c.fillStyle = gl; c.beginPath(); c.arc(s.x, y0 + len, w * 2.2, 0, TAU); c.fill();
        c.restore();
        /* occasional hanging droplet */
        var dp = (time * 0.4 + s.drip) % 3;
        if (dp < 1) {
          c.fillStyle = "rgba(180, 245, 255, " + (0.8 - dp * 0.3) + ")";
          c.beginPath(); c.arc(s.x, y0 + len + w * 0.4 + dp * w * 0.8, Math.max(1.5, w * 0.22), 0, TAU); c.fill();
        }
      });
    }
    function drawSpores(front) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (var k = front ? 0 : 1; k < spores.length; k += 2) {
        var m = spores[k];
        var x = ((m.x + Math.sin(time * 0.4 + m.ph) * 0.04) % 1) * W;
        var y = (((m.y - time * m.sp) % 1) + 1) % 1 * L.poolY;
        var tw = 0.3 + 0.35 * Math.sin(time * 2.3 + m.ph);
        c.fillStyle = rgba(m.col, tw);
        c.beginPath(); c.arc(x, y, m.s * (L.m / 420) * 1.3, 0, TAU); c.fill();
      }
      c.restore();
    }
    function drawPool() {
      var pg = c.createLinearGradient(0, L.poolY, 0, H);
      pg.addColorStop(0, "#0f4a5c"); pg.addColorStop(0.5, "#0a3046"); pg.addColorStop(1, "#051826");
      c.fillStyle = pg; c.fillRect(0, L.poolY, W, H - L.poolY);
      /* reflections: flip the spires, sprites and waterfall below the water line */
      c.save();
      c.beginPath(); c.rect(0, L.poolY, W, H - L.poolY); c.clip();
      c.globalAlpha = 0.32;
      c.translate(0, L.poolY * 2);
      c.scale(1, -1);
      drawWaterfall();
      for (var k = 0; k < 7; k++) {
        var col = L.cols[k];
        var wob = Math.sin(time * 1.7 + k) * 2;
        drawSpire(c, k, col.cx + wob, L.baseY, col.w, col.h, spires[k].flash, spires[k].flare, 0, time, false);
      }
      c.restore();
      /* shimmering surface lines */
      c.save();
      c.strokeStyle = "rgba(150, 235, 255, 0.16)";
      c.lineWidth = 1.2;
      for (var s = 0; s < 7; s++) {
        var y = L.poolY + (s + 1) * (H - L.poolY) / 9;
        c.beginPath();
        for (var x = 0; x <= W; x += 10) {
          var yy = y + Math.sin(x * 0.03 + time * 1.5 + s) * 1.8;
          if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
        }
        c.stroke();
      }
      c.restore();
      /* ripples */
      ripples.forEach(function (r) {
        var a = clamp(r.life / r.max, 0, 1);
        c.strokeStyle = rgba(r.col, 0.7 * a);
        c.lineWidth = 2;
        for (var j = 0; j < 3; j++) {
          var rr2 = r.r - j * L.m * 0.03;
          if (rr2 <= 0) continue;
          c.beginPath(); c.ellipse(r.x, L.poolY + 4 + j * 2, rr2, rr2 * 0.22, 0, 0, TAU); c.stroke();
        }
      });
      /* drone glow on 1 and 5 reflections */
      if (fallLevel > 0.02) {
        c.save(); c.globalCompositeOperation = "lighter";
        [0, 4].forEach(function (d) {
          var g = c.createRadialGradient(L.cols[d].cx, L.poolY, 2, L.cols[d].cx, L.poolY, L.colW * 0.9);
          g.addColorStop(0, rgba(LIGHT[d], 0.35 * fallLevel * (0.6 + 0.4 * dronePulse))); g.addColorStop(1, rgba(LIGHT[d], 0));
          c.fillStyle = g; c.beginPath(); c.ellipse(L.cols[d].cx, L.poolY + 6, L.colW * 0.9, L.colW * 0.3, 0, 0, TAU); c.fill();
        });
        c.restore();
      }
      c.strokeStyle = "rgba(170, 245, 255, 0.55)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, L.poolY); c.lineTo(W, L.poolY); c.stroke();
    }
    function drawRibbon() {
      if (!ribbon) return;
      var a = clamp(ribbon.life / ribbon.max, 0, 1);
      var ds = ribbon.degs.slice().sort(function (p, q) { return p - q; });
      c.save();
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      for (var pass = 0; pass < 2; pass++) {
        c.strokeStyle = pass ? "rgba(255, 248, 214, " + 0.9 * a + ")" : "rgba(255, 206, 90, " + 0.45 * a + ")";
        c.lineWidth = pass ? Math.max(2, L.m * 0.006) : Math.max(6, L.m * 0.02);
        c.shadowColor = "#ffd24a"; c.shadowBlur = pass ? 6 : 18;
        c.beginPath();
        for (var i = 0; i < ds.length - 1; i++) {
          var A = L.cols[ds[i]], B = L.cols[ds[i + 1]];
          var y0 = L.baseY - A.h * 0.55, y1 = L.baseY - B.h * 0.55;
          var segs = 14;
          for (var s = 0; s <= segs; s++) {
            var u = s / segs;
            var x = lerp(A.cx, B.cx, u);
            var y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * L.m * 0.05 + Math.sin(u * Math.PI * 3 + time * 5) * L.m * 0.008;
            if (i === 0 && s === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
        }
        c.stroke();
      }
      c.restore();
    }
    function drawEchoes() {
      c.save();
      c.globalCompositeOperation = "lighter";
      echoes.forEach(function (e) {
        var col = L.cols[e.deg];
        var tipY = L.baseY - col.h;
        var cy = ceilY(col.cx) + 4;
        var k = clamp(e.t / (ECHO_MS * 0.45), 0, 1);
        if (e.t <= ECHO_MS * 0.45) {
          var y = lerp(tipY, cy, k);
          /* expanding ring */
          c.strokeStyle = rgba(LIGHT[e.deg], 0.8 * (1 - k * 0.4));
          c.lineWidth = Math.max(2, L.m * 0.006);
          var r = L.m * (0.02 + 0.06 * k);
          c.beginPath(); c.ellipse(col.cx, y, r, r * 0.55, 0, Math.PI, TAU); c.stroke();
          c.beginPath(); c.ellipse(col.cx, y + r * 0.5, r * 1.4, r * 0.7, 0, Math.PI, TAU); c.stroke();
          /* orb */
          var og = c.createRadialGradient(col.cx, y, 1, col.cx, y, L.m * 0.035);
          og.addColorStop(0, "#ffffff"); og.addColorStop(0.4, rgba(LIGHT[e.deg], 0.95)); og.addColorStop(1, rgba(COL[e.deg], 0));
          c.fillStyle = og; c.beginPath(); c.arc(col.cx, y, L.m * 0.035, 0, TAU); c.fill();
          /* trail */
          c.strokeStyle = rgba(LIGHT[e.deg], 0.35);
          c.lineWidth = Math.max(2, L.m * 0.008);
          c.beginPath(); c.moveTo(col.cx, tipY); c.lineTo(col.cx, y); c.stroke();
        }
      });
      beams.forEach(function (b) {
        var k = clamp(b.t / b.dur, 0, 1);
        var fade = b.t > b.dur ? clamp(1 - (b.t - b.dur) / 0.25, 0, 1) : 1;
        var mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2 - L.m * 0.04;
        function bez(u) {
          var v = 1 - u;
          return { x: v * v * b.x0 + 2 * v * u * mx + u * u * b.x1, y: v * v * b.y0 + 2 * v * u * my + u * u * b.y1 };
        }
        c.strokeStyle = rgba(b.col, 0.75 * fade);
        c.lineWidth = Math.max(2.5, L.m * 0.008);
        c.shadowColor = b.col; c.shadowBlur = 10;
        c.beginPath();
        var tail = Math.max(0, k - 0.45);
        for (var s = 0; s <= 16; s++) {
          var p = bez(lerp(tail, k, s / 16));
          if (s === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y);
        }
        c.stroke();
        c.shadowBlur = 0;
        var hd = bez(k);
        c.fillStyle = "rgba(255,255,255," + 0.9 * fade + ")";
        c.beginPath(); c.arc(hd.x, hd.y, L.m * 0.012, 0, TAU); c.fill();
      });
      waves.forEach(function (w) {
        var k = clamp(w.t / w.dur, 0, 1);
        var x = lerp(w.x, w.tx, k), y = lerp(w.y, w.ty, k);
        c.strokeStyle = rgba(w.col, 0.8 * (1 - k * 0.5)); c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, L.m * (0.015 + 0.03 * k), 0, TAU); c.stroke();
        c.fillStyle = "#fff6c8"; c.beginPath(); c.arc(x, y, L.m * 0.008, 0, TAU); c.fill();
      });
      c.restore();
    }
    function drawAurora() {
      if (aurora <= 0.01) return;
      c.save();
      c.globalCompositeOperation = "lighter";
      for (var b = 0; b < 4; b++) {
        var baseY = L.ceilBase + L.ceilDip + L.m * (0.04 + b * 0.06);
        var cols = ["#5dffd0", "#7fa8ff", "#d68cff", "#ffe28a"];
        c.beginPath();
        for (var x = 0; x <= W; x += 8) {
          var y = baseY + Math.sin(x * 0.012 + time * 1.3 + b) * L.m * 0.04 + Math.sin(x * 0.03 - time * 0.8) * L.m * 0.015;
          if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        for (var x2 = W; x2 >= 0; x2 -= 8) {
          var y2 = baseY + L.m * 0.12 + Math.sin(x2 * 0.012 + time * 1.3 + b + 0.6) * L.m * 0.04;
          c.lineTo(x2, y2);
        }
        c.closePath();
        var g = c.createLinearGradient(0, baseY - L.m * 0.04, 0, baseY + L.m * 0.14);
        g.addColorStop(0, rgba(cols[b], 0.0));
        g.addColorStop(0.4, rgba(cols[b], 0.38 * aurora));
        g.addColorStop(1, rgba(cols[b], 0));
        c.fillStyle = g; c.fill();
      }
      c.restore();
    }
    function drawDrops() {
      drops.forEach(function (d) {
        c.save();
        c.globalCompositeOperation = "lighter";
        var g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, L.m * 0.03);
        g.addColorStop(0, "rgba(230, 255, 255, 0.95)"); g.addColorStop(1, "rgba(120, 230, 255, 0)");
        c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, L.m * 0.03, 0, TAU); c.fill();
        c.restore();
        c.fillStyle = "#c8f8ff";
        c.beginPath();
        c.moveTo(d.x, d.y - L.m * 0.018);
        c.quadraticCurveTo(d.x + L.m * 0.011, d.y + L.m * 0.004, d.x, d.y + L.m * 0.01);
        c.quadraticCurveTo(d.x - L.m * 0.011, d.y + L.m * 0.004, d.x, d.y - L.m * 0.018);
        c.fill();
      });
    }
    function drawBadges() {
      badges.forEach(function (b) {
        var a = clamp(b.life / 0.5, 0, 1);
        var pop = b.life > b.max - 0.25 ? 0.7 + 0.3 * easeOut((b.max - b.life) / 0.25) : 1;
        var fs = Math.round(clamp(L.m * 0.05, 18, 34));
        c.save();
        c.font = "900 " + fs + "px " + FONT;
        var tw = c.measureText(b.text).width;
        var bw = tw + fs * 1.2, bh = fs * 1.6;
        var x = clamp(b.x, bw / 2 + 8, W - bw / 2 - 8);
        var y = b.y - (1 - a) * 10 - (b.max - b.life) * L.m * 0.02;
        c.globalAlpha = a;
        c.translate(x, y); c.scale(pop, pop);
        c.shadowColor = "rgba(255, 200, 80, 0.8)"; c.shadowBlur = 16;
        var g = c.createLinearGradient(0, -bh / 2, 0, bh / 2);
        g.addColorStop(0, "#fff1b8"); g.addColorStop(0.5, "#f2c14e"); g.addColorStop(1, "#c8891e");
        rr(c, -bw / 2, -bh / 2, bw, bh, bh / 2); c.fillStyle = g; c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = "#7a4a08"; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = "#3e2408"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(b.text, 0, 1);
        c.restore();
      });
    }
    function drawControls() {
      var labels = ["Triad", "Jazz 7th", "Echo Choir"];
      for (var b = 0; b < 3; b++) {
        var bt = L.buttons[b];
        var active = (b === 0 && mode === "triad") || (b === 1 && mode === "jazz") || (b === 2 && mode === "choir");
        c.save();
        var sc = 1 - btnFlash[b] * 0.06;
        c.translate(bt.x + bt.w / 2, bt.y + bt.h / 2); c.scale(sc, sc); c.translate(-(bt.x + bt.w / 2), -(bt.y + bt.h / 2));
        c.shadowColor = active ? "rgba(120, 240, 255, 0.8)" : "rgba(0,0,0,0.5)"; c.shadowBlur = active ? 18 : 10; c.shadowOffsetY = active ? 0 : 4;
        var g = c.createLinearGradient(0, bt.y, 0, bt.y + bt.h);
        if (active) { g.addColorStop(0, "#b8fbff"); g.addColorStop(0.5, "#4fd6e8"); g.addColorStop(1, "#1f8fb0"); }
        else { g.addColorStop(0, "#4a5488"); g.addColorStop(1, "#262c52"); }
        rr(c, bt.x, bt.y, bt.w, bt.h, bt.h * 0.32); c.fillStyle = g; c.fill();
        c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.strokeStyle = active ? "#e8ffff" : "#6f7ab8"; c.lineWidth = 3; c.stroke();
        /* rune marks */
        c.save();
        c.strokeStyle = active ? "rgba(10, 60, 80, 0.55)" : "rgba(150, 230, 255, 0.45)";
        c.lineWidth = 2;
        var rx = bt.x + bt.w - bt.h * 0.3, ry = bt.y + bt.h / 2, rs = bt.h * 0.2;
        c.beginPath();
        if (b === 0) { c.moveTo(rx, ry - rs); c.lineTo(rx + rs, ry + rs); c.lineTo(rx - rs, ry + rs); c.closePath(); }
        else if (b === 1) { c.moveTo(rx, ry - rs); c.lineTo(rx + rs, ry); c.lineTo(rx, ry + rs); c.lineTo(rx - rs, ry); c.closePath(); }
        else { c.arc(rx, ry, rs, 0, TAU); }
        c.stroke();
        c.restore();
        c.fillStyle = active ? "#06283a" : "#d8f6ff";
        var fs = Math.round(bt.h * (bt.w > bt.h * 2.4 ? 0.36 : 0.28));
        c.font = "900 " + fs + "px " + FONT;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(labels[b], bt.x + bt.w / 2 - bt.h * 0.08, bt.y + bt.h / 2 + 1);
        c.restore();
      }
      var pl = ["Drone", "Cave Song"];
      for (var q = 0; q < 2; q++) {
        var p = L.pills[q];
        var on = q === 0 ? drone : cascade.on;
        c.save();
        var sc2 = 1 - btnFlash[3 + q] * 0.06;
        c.translate(p.x + p.w / 2, p.y + p.h / 2); c.scale(sc2, sc2); c.translate(-(p.x + p.w / 2), -(p.y + p.h / 2));
        c.shadowColor = on ? "rgba(255, 210, 90, 0.9)" : "rgba(0,0,0,0.45)"; c.shadowBlur = on ? 16 : 8;
        var g2 = c.createLinearGradient(0, p.y, 0, p.y + p.h);
        if (on) { g2.addColorStop(0, "#fff0b0"); g2.addColorStop(1, "#e8a92e"); }
        else { g2.addColorStop(0, "rgba(40, 50, 96, 0.95)"); g2.addColorStop(1, "rgba(20, 26, 56, 0.95)"); }
        rr(c, p.x, p.y, p.w, p.h, p.h / 2); c.fillStyle = g2; c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = on ? "#fff4cc" : "rgba(255, 214, 110, 0.75)"; c.lineWidth = 2.5; c.stroke();
        var is = p.h * 0.3, ix = p.x + p.h * 0.5, iy = p.y + p.h / 2;
        if (q === 0) {
          /* waterfall icon */
          c.strokeStyle = on ? "#5a3a08" : "#9fefff"; c.lineWidth = Math.max(2, is * 0.22); c.lineCap = "round";
          for (var s = -1; s <= 1; s++) {
            c.beginPath(); c.moveTo(ix + s * is * 0.45, iy - is * 0.8);
            c.quadraticCurveTo(ix + s * is * 0.45 + Math.sin(time * 4 + s) * is * 0.15, iy, ix + s * is * 0.45, iy + is * 0.8);
            c.stroke();
          }
        } else {
          /* lantern icon */
          c.fillStyle = on ? "#7a4a08" : "#ffd86a";
          rr(c, ix - is * 0.5, iy - is * 0.7, is, is * 1.4, is * 0.3); c.fill();
          c.fillStyle = on ? "#fff4cc" : "#fff6d0";
          c.beginPath(); c.arc(ix, iy, is * 0.25, 0, TAU); c.fill();
        }
        c.fillStyle = on ? "#3e2408" : "#ffe9b0";
        c.font = "800 " + Math.round(p.h * 0.36) + "px " + FONT;
        c.textAlign = "left"; c.textBaseline = "middle";
        c.fillText(pl[q], p.x + p.h * 0.95, iy + 1);
        c.restore();
      }
    }
    function drawHint() {
      if (mode !== "choir" || !choir.call) return;
      var txt = choir.state === "celebrate" ? "Aurora!  " + callName(choir.call)
        : choir.state === "listen" ? "Echo:  " + callName(choir.call) + "   " + choir.done.length + "/" + choir.call.degs.length
        : "Pip sings:  " + callName(choir.call);
      var fs = Math.round(clamp(L.m * 0.036, 14, 24));
      c.save();
      c.font = "800 " + fs + "px " + FONT;
      var tw = c.measureText(txt).width;
      var bw = tw + fs * 1.4, bh = fs * 1.8;
      var x = W / 2, y = L.badgeY + bh * 0.2;
      rr(c, x - bw / 2, y - bh / 2, bw, bh, bh / 2);
      c.fillStyle = "rgba(12, 16, 44, 0.72)"; c.fill();
      c.strokeStyle = "rgba(255, 214, 110, 0.8)"; c.lineWidth = 2; c.stroke();
      c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(txt, x, y + 1);
      c.restore();
    }

    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground();
      drawWaterfall();
      drawStalactites();
      drawSpores(false);
      drawAurora();
      var k;
      /* pedestals, spires, sprites */
      for (k = 0; k < 7; k++) {
        var col = L.cols[k];
        drawPedestal(c, k, col.cx, L.baseY, col.w, L.pedH, Math.max(spires[k].flash, spires[k].flare, drone && (k === 0 || k === 4) ? 0.5 + 0.5 * dronePulse : 0));
      }
      for (k = 0; k < 7; k++) {
        var cl = L.cols[k];
        var droneLit = drone && (k === 0 || k === 4) ? 0.25 + 0.25 * dronePulse : 0;
        drawSpire(c, k, cl.cx, L.baseY, cl.w, cl.h, Math.max(spires[k].flash, droneLit), spires[k].flare, spires[k].beacon, time, false);
      }
      drawRibbon();
      for (k = 0; k < 7; k++) {
        var cs = L.cols[k];
        var ss = clamp(cs.w * 0.3, 11, 30);
        var side = k % 2 ? 1 : -1;
        drawSprite(c, cs.cx + side * cs.w * 0.62, L.baseY - ss * 0.75, ss, k, spires[k].wake, time, spires[k].spritePh);
      }
      drawEchoes();
      drawDrops();
      drawPip(c, pip.x, pip.y, clamp(L.m * 0.05, 20, 40), time, pip.singing > 0.05, pip.facing);
      drawSpores(true);
      drawPool();
      drawBadges();
      drawHint();
      drawControls();
      /* vignette */
      var vg = c.createRadialGradient(W / 2, H * 0.45, L.m * 0.5, W / 2, H * 0.45, Math.max(W, H) * 0.8);
      vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0, 2, 12, 0.45)");
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
    }

    function loop(now) {
      if (!running) return;
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }
    function onResize() { if (running) computeLayout(); }

    function start() {
      if (running) return;
      running = true;
      lastT = 0;
      computeLayout();
      if (!spores.length) initDecor();
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      window.addEventListener("resize", onResize);
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      if (!running) return;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      pointers = {};
      if (drone) { drone = false; hooks.onDroneStop(); }
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
    }
    function reset() {
      mode = "triad"; drone = false; droneNext = 0; dronePulse = 0; fallLevel = 0;
      for (var k = 0; k < 7; k++) spires[k] = { flash: 0, flare: 0, wake: 0, beacon: 0, spritePh: k * 1.7 };
      echoes = []; waves = []; beams = []; ripples = []; parts = []; drops = []; badges = []; events = [];
      ribbon = null; pointers = {}; btnFlash = [0, 0, 0, 0, 0];
      pip = { x: 0, y: 0, tx: 0, ty: 0, facing: -1, singing: 0, mode: "idle", t: 0, from: null, to: null, dur: 1, seq: [], callIdx: 0 };
      choir = { on: false, state: "off", call: null, done: [], round: 0, nextAt: 0 };
      cascade = { on: false, t: 0, step: -1 };
      aurora = 0;
      computeLayout();
    }
    function state() {
      return {
        mode: mode, drone: drone, aurora: +aurora.toFixed(2),
        choir: { on: choir.on, state: choir.state, call: choir.call ? choir.call.degs.slice() : null, name: choir.call ? choir.call.name : null, done: choir.done.slice() },
        cascade: cascade.on,
        echoes: echoes.length, drops: drops.length,
        spires: spires.map(function (s) { return { flash: +s.flash.toFixed(2), flare: +s.flare.toFixed(2), beacon: +s.beacon.toFixed(2) }; }),
        badges: badges.map(function (b) { return b.text; }),
        pip: { x: pip.x, y: pip.y, mode: pip.mode },
        layout: {
          W: W, H: H, poolY: L.poolY, baseY: L.baseY,
          spires: L.cols.map(function (col) { return { x: col.cx, y: L.baseY - col.h * 0.5, top: L.baseY - col.h }; }),
          stalactite: { x: L.cols[2].cx, y: Math.max(4, ceilY(L.cols[2].cx) * 0.5) },
          buttons: L.buttons.map(function (b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }),
          pills: L.pills.map(function (b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; })
        }
      };
    }
    return {
      start: start, stop: stop, reset: reset, resize: computeLayout,
      tapSpire: function (k) { ringSpire(k, "key"); },
      setMode: setMode, toggleChoir: toggleChoir, toggleDrone: toggleDrone, cascade: startCascade,
      drop: function (k) { dropFromStalactite(L.cols[k].cx); },
      state: state
    };
  }

  window.EchoCavern = { create: create, drawPreview: drawPreview, preview: drawPreview, TRIADS: TRIADS, SEVENTHS: SEVENTHS };
})();
