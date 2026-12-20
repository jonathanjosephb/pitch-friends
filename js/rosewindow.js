/* Rose Window (35th mode): a sunlit cathedral stained-glass rose window and rotating harmonic
   kaleidoscope. Seven huge curved stained-glass petals (1..7 = C4..B4) latch lit when tapped; lit
   petals throw coloured sunbeams, and recognized chords (triads, 7ths, intervals) draw glowing golden
   lead-light triangles, diamonds and arcs. Dragging spins the whole mandala; a lit petal sweeping
   under the top Sun Crown prism chimes. Only drawing and interaction live here; app.js plays jj's
   real C4..B4 recordings through a shared compressor. No synthesized pitches. */
(function () {
  "use strict";

  var TAU = Math.PI * 2;
  var STEP = TAU / 7;
  var TOP = -Math.PI / 2;
  var COL = ["#E2243C", "#F58A1A", "#F6CC24", "#1FA85A", "#1F62E0", "#4A35C8", "#9B3FCC"];
  var LIGHT = ["#FF7A86", "#FFC06A", "#FFF08A", "#7BE3A2", "#7FB0FF", "#9A86FF", "#D69BFF"];
  var DEEP = ["#7A0E1E", "#8A4506", "#8C6A05", "#0A5A2E", "#0C2F8A", "#241A78", "#521A78"];
  var NUMS = ["1", "2", "3", "4", "5", "6", "7"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var LEAD = "#1b1410";

  /* Triads and 7th chords by sorted degree set (0 = C .. 6 = B). order = the chord's degree order */
  var CHORDS = {
    "0,2,4":   { name: "C",     kind: "triad",   order: [0, 2, 4] },
    "1,3,5":   { name: "Dm",    kind: "triad",   order: [1, 3, 5] },
    "2,4,6":   { name: "Em",    kind: "triad",   order: [2, 4, 6] },
    "0,3,5":   { name: "F",     kind: "triad",   order: [3, 5, 0] },
    "1,4,6":   { name: "G",     kind: "triad",   order: [4, 6, 1] },
    "0,2,5":   { name: "Am",    kind: "triad",   order: [5, 0, 2] },
    "1,3,6":   { name: "Bdim",  kind: "triad",   order: [6, 1, 3] },
    "0,2,4,6": { name: "Cmaj7", kind: "seventh", order: [0, 2, 4, 6] },
    "0,1,3,5": { name: "Dm7",   kind: "seventh", order: [1, 3, 5, 0] },
    "1,2,4,6": { name: "Em7",   kind: "seventh", order: [2, 4, 6, 1] },
    "0,2,3,5": { name: "Fmaj7", kind: "seventh", order: [3, 5, 0, 2] },
    "1,3,4,6": { name: "G7",    kind: "seventh", order: [4, 6, 1, 3] },
    "0,2,4,5": { name: "Am7",   kind: "seventh", order: [5, 0, 2, 4] }
  };
  var MAGIC = [[0, 2, 4], [3, 5, 0], [4, 6, 1], [5, 0, 2], [1, 3, 5], [0, 2, 4, 6], [4, 6, 1, 3]];
  var INTERVAL_NAMES = { 1: "2nd", 2: "3rd", 3: "4th", 4: "5th", 5: "6th", 6: "7th" };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h1, h2, t) {
    var a = hexRgb(h1), b = hexRgb(h2);
    return "rgb(" + Math.round(lerp(a[0], b[0], t)) + "," + Math.round(lerp(a[1], b[1], t)) + "," + Math.round(lerp(a[2], b[2], t)) + ")";
  }
  function angDiff(a, b) { var d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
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
  /* seeded random so glass facets stay stable frame to frame */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function litList(lit) {
    return lit.filter(function (p) { return p.on; }).map(function (p) { return p.idx; });
  }
  function analyze(idxs) {
    var uniq = [];
    idxs.forEach(function (d) { if (uniq.indexOf(d) < 0) uniq.push(d); });
    if (uniq.length < 2) return null;
    var sorted = uniq.slice().sort(function (a, b) { return a - b; });
    var key = sorted.join(",");
    if (CHORDS[key]) {
      var ch = CHORDS[key];
      return { name: ch.name, kind: ch.kind, key: key, order: ch.order.slice(),
        label: ch.order.map(function (d) { return NUMS[d]; }).join("-") };
    }
    if (uniq.length === 2) {
      var d = Math.min(sorted[1] - sorted[0], 7 - (sorted[1] - sorted[0]));
      return { name: INTERVAL_NAMES[d], kind: "interval", key: key, order: uniq.slice(),
        label: uniq.map(function (x) { return NUMS[x]; }).join("-") };
    }
    return { name: "", kind: "cluster", key: key, order: uniq.slice(),
      label: uniq.map(function (x) { return NUMS[x]; }).join("-") };
  }

  /* ---------------- Petal shape (local frame: petal points up, -y) ---------------- */
  function petalPath(c, ri, ro) {
    var a0 = -Math.PI / 2 - STEP / 2, a1 = -Math.PI / 2 + STEP / 2;
    c.beginPath();
    c.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
    c.lineTo(Math.cos(a0) * ro * 0.9, Math.sin(a0) * ro * 0.9);
    c.quadraticCurveTo(Math.cos(a0) * ro * 1.0, Math.sin(a0) * ro * 1.0, Math.cos(a0 + 0.12) * ro, Math.sin(a0 + 0.12) * ro);
    c.arc(0, 0, ro, a0 + 0.12, a1 - 0.12);
    c.quadraticCurveTo(Math.cos(a1) * ro * 1.0, Math.sin(a1) * ro * 1.0, Math.cos(a1) * ro * 0.9, Math.sin(a1) * ro * 0.9);
    c.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
    c.arc(0, 0, ri, a1, a0, true);
    c.closePath();
  }

  /* ---------------- Unique stained-glass motifs, drawn centred at 0,0 ---------------- */
  function drawMotif(c, deg, s, lit) {
    c.save();
    var base = lit ? mix(COL[deg], "#ffffff", 0.55) : mix(COL[deg], "#fff3cf", 0.25);
    var dark = lit ? "#fff8dc" : LEAD;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.lineWidth = Math.max(1.6, s * 0.075);
    c.strokeStyle = dark;
    if (deg === 0) {
      /* Sunburst */
      c.fillStyle = lit ? "#fff2a8" : "#ffd85a";
      for (var i = 0; i < 12; i++) {
        var a = i * TAU / 12;
        c.beginPath();
        c.moveTo(Math.cos(a - 0.12) * s * 0.42, Math.sin(a - 0.12) * s * 0.42);
        c.lineTo(Math.cos(a) * s * (i % 2 ? 0.78 : 1.0), Math.sin(a) * s * (i % 2 ? 0.78 : 1.0));
        c.lineTo(Math.cos(a + 0.12) * s * 0.42, Math.sin(a + 0.12) * s * 0.42);
        c.closePath(); c.fill(); c.stroke();
      }
      c.beginPath(); c.arc(0, 0, s * 0.4, 0, TAU); c.fillStyle = "#fff6c8"; c.fill(); c.stroke();
    } else if (deg === 1) {
      /* Tulip */
      c.strokeStyle = dark;
      c.beginPath(); c.moveTo(0, s * 0.25); c.quadraticCurveTo(-s * 0.05, s * 0.6, 0, s * 1.0); c.stroke();
      c.fillStyle = lit ? "#b8f5a0" : "#5fc46a";
      c.beginPath(); c.moveTo(0, s * 0.75); c.quadraticCurveTo(-s * 0.7, s * 0.65, -s * 0.55, s * 0.25); c.quadraticCurveTo(-s * 0.25, s * 0.45, 0, s * 0.75); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, s * 0.85); c.quadraticCurveTo(s * 0.7, s * 0.75, s * 0.55, s * 0.35); c.quadraticCurveTo(s * 0.25, s * 0.55, 0, s * 0.85); c.closePath(); c.fill(); c.stroke();
      var cup = lit ? "#ffd27a" : mix(COL[1], "#ffffff", 0.12);
      c.fillStyle = cup;
      c.beginPath();
      c.moveTo(-s * 0.55, -s * 0.55);
      c.quadraticCurveTo(-s * 0.62, s * 0.3, 0, s * 0.36);
      c.quadraticCurveTo(s * 0.62, s * 0.3, s * 0.55, -s * 0.55);
      c.lineTo(s * 0.28, -s * 0.2);
      c.lineTo(0, -s * 0.62);
      c.lineTo(-s * 0.28, -s * 0.2);
      c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-s * 0.2, -s * 0.25); c.quadraticCurveTo(-s * 0.22, s * 0.15, -s * 0.1, s * 0.3); c.stroke();
      c.beginPath(); c.moveTo(s * 0.2, -s * 0.25); c.quadraticCurveTo(s * 0.22, s * 0.15, s * 0.1, s * 0.3); c.stroke();
    } else if (deg === 2) {
      /* Crown */
      c.fillStyle = lit ? "#fff0a0" : "#f2b632";
      c.beginPath();
      c.moveTo(-s * 0.8, s * 0.5);
      c.lineTo(-s * 0.9, -s * 0.45);
      c.lineTo(-s * 0.42, -s * 0.05);
      c.lineTo(0, -s * 0.75);
      c.lineTo(s * 0.42, -s * 0.05);
      c.lineTo(s * 0.9, -s * 0.45);
      c.lineTo(s * 0.8, s * 0.5);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = lit ? "#ff9aa6" : "#d7263c";
      rr(c, -s * 0.82, s * 0.5, s * 1.64, s * 0.26, s * 0.08); c.fill(); c.stroke();
      [[-0.9, -0.45], [0, -0.75], [0.9, -0.45]].forEach(function (p) {
        c.beginPath(); c.arc(p[0] * s, p[1] * s, s * 0.11, 0, TAU); c.fillStyle = "#fffbe0"; c.fill(); c.stroke();
      });
      [[-0.4, 0.63, "#3a7bff"], [0, 0.63, "#e23b5a"], [0.4, 0.63, "#3fbf6a"]].forEach(function (p) {
        c.beginPath(); c.arc(p[0] * s, p[1] * s, s * 0.08, 0, TAU); c.fillStyle = p[2]; c.fill();
      });
    } else if (deg === 3) {
      /* Clover leaf */
      c.strokeStyle = dark;
      c.beginPath(); c.moveTo(0, s * 0.2); c.quadraticCurveTo(s * 0.15, s * 0.7, -s * 0.05, s * 1.0); c.stroke();
      var lf = lit ? "#a6f0b8" : "#3fc46e";
      for (var k = 0; k < 3; k++) {
        var la = -Math.PI / 2 + k * TAU / 3;
        c.save(); c.rotate(la + Math.PI / 2);
        c.fillStyle = lf;
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-s * 0.75, -s * 0.35, -s * 0.45, -s * 0.95, 0, -s * 0.62);
        c.bezierCurveTo(s * 0.45, -s * 0.95, s * 0.75, -s * 0.35, 0, 0);
        c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(0, -s * 0.05); c.lineTo(0, -s * 0.58); c.stroke();
        c.restore();
      }
    } else if (deg === 4) {
      /* Star */
      c.fillStyle = lit ? "#fff4b0" : "#ffd84a";
      c.beginPath();
      for (var p = 0; p < 10; p++) {
        var sa = -Math.PI / 2 + p * Math.PI / 5;
        var rad = p % 2 ? s * 0.42 : s * 0.98;
        if (p === 0) c.moveTo(Math.cos(sa) * rad, Math.sin(sa) * rad); else c.lineTo(Math.cos(sa) * rad, Math.sin(sa) * rad);
      }
      c.closePath(); c.fill(); c.stroke();
      c.beginPath();
      for (var q = 0; q < 5; q++) {
        var qa = -Math.PI / 2 + q * TAU / 5;
        c.moveTo(0, 0); c.lineTo(Math.cos(qa) * s * 0.98, Math.sin(qa) * s * 0.98);
      }
      c.stroke();
    } else if (deg === 5) {
      /* Crescent moon */
      c.fillStyle = lit ? "#fff3b8" : "#f4dc7a";
      c.beginPath();
      c.arc(0, 0, s * 0.85, Math.PI * 0.42, Math.PI * 1.58);
      c.arc(s * 0.34, -s * 0.05, s * 0.7, Math.PI * 1.42, Math.PI * 0.58, true);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#fffbe0";
      [[0.55, -0.55], [0.72, 0.35], [0.35, 0.72]].forEach(function (st) {
        c.beginPath();
        for (var z = 0; z < 8; z++) {
          var za = z * Math.PI / 4, zr = z % 2 ? s * 0.05 : s * 0.13;
          if (z === 0) c.moveTo(st[0] * s + Math.cos(za) * zr, st[1] * s + Math.sin(za) * zr);
          else c.lineTo(st[0] * s + Math.cos(za) * zr, st[1] * s + Math.sin(za) * zr);
        }
        c.closePath(); c.fill();
      });
    } else {
      /* Butterfly */
      c.fillStyle = lit ? "#f3c8ff" : "#c77be8";
      [[-1, 1], [1, 1]].forEach(function (sd) {
        var m = sd[0];
        c.beginPath();
        c.moveTo(0, -s * 0.1);
        c.bezierCurveTo(m * s * 0.6, -s * 1.0, m * s * 1.15, -s * 0.55, m * s * 0.55, -s * 0.02);
        c.bezierCurveTo(m * s * 1.0, s * 0.25, m * s * 0.6, s * 0.9, 0, s * 0.35);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = lit ? "#ffe89a" : "#f4b83a";
        c.beginPath(); c.ellipse(m * s * 0.5, -s * 0.38, s * 0.17, s * 0.12, m * 0.5, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = lit ? "#f3c8ff" : "#c77be8";
      });
      c.fillStyle = "#2a1a10";
      c.beginPath(); c.ellipse(0, 0, s * 0.08, s * 0.48, 0, 0, TAU); c.fill();
      c.strokeStyle = "#2a1a10";
      c.beginPath(); c.moveTo(0, -s * 0.42); c.quadraticCurveTo(-s * 0.2, -s * 0.75, -s * 0.35, -s * 0.8); c.stroke();
      c.beginPath(); c.moveTo(0, -s * 0.42); c.quadraticCurveTo(s * 0.2, -s * 0.75, s * 0.35, -s * 0.8); c.stroke();
    }
    c.restore();
  }

  /* ---------------- One petal ---------------- */
  function drawPetal(c, deg, ri, ro, litAmt, pulse, time, mini, target) {
    var a0 = -Math.PI / 2 - STEP / 2 + 0.035, a1 = -Math.PI / 2 + STEP / 2 - 0.035;
    var L = clamp(litAmt, 0, 1);
    c.save();
    petalPath(c, ri, ro);
    c.save();
    c.clip();
    /* base glass gradient: twilight glass -> glowing jewel */
    var g = c.createRadialGradient(0, 0, ri, 0, 0, ro);
    var dim = mix(COL[deg], "#3a2a44", 0.08);
    g.addColorStop(0, mix(dim, mix(COL[deg], "#ffffff", 0.25), L));
    g.addColorStop(0.55, mix(mix(COL[deg], "#3a2a44", 0.12), COL[deg], L));
    g.addColorStop(1, mix(DEEP[deg], mix(COL[deg], LIGHT[deg], 0.35), L));
    c.fillStyle = g;
    c.fillRect(-ro, -ro, ro * 2, ro * 2);

    /* translucent multi-pane facets */
    var rnd = mulberry(1000 + deg * 77);
    var rings = mini ? 3 : 4;
    var cols = mini ? 4 : 6;
    var lw = Math.max(1.5, (ro - ri) * 0.03);
    for (var r = 0; r < rings; r++) {
      var r0 = lerp(ri, ro, r / rings), r1 = lerp(ri, ro, (r + 1) / rings);
      for (var k = 0; k < cols; k++) {
        var b0 = lerp(a0, a1, k / cols), b1 = lerp(a0, a1, (k + 1) / cols);
        var tint = rnd();
        c.beginPath();
        c.moveTo(Math.cos(b0) * r0, Math.sin(b0) * r0);
        c.lineTo(Math.cos(b0) * r1, Math.sin(b0) * r1);
        c.arc(0, 0, r1, b0, b1);
        c.lineTo(Math.cos(b1) * r0, Math.sin(b1) * r0);
        c.arc(0, 0, r0, b1, b0, true);
        c.closePath();
        if (tint < 0.33) c.fillStyle = rgba("#ffffff", 0.05 + L * 0.12);
        else if (tint < 0.66) c.fillStyle = rgba(DEEP[deg], 0.22 - L * 0.1);
        else c.fillStyle = rgba(LIGHT[deg], 0.08 + L * 0.18);
        c.fill();
      }
    }
    /* lead cames: concentric arcs + radial spokes + a couple of diagonals */
    c.strokeStyle = rgba(LEAD, 0.92);
    c.lineWidth = lw;
    for (var q = 1; q < rings; q++) {
      var rq = lerp(ri, ro, q / rings);
      c.beginPath(); c.arc(0, 0, rq, a0 - 0.05, a1 + 0.05); c.stroke();
    }
    for (var s = 1; s < cols; s++) {
      var bs = lerp(a0, a1, s / cols);
      var rs0 = lerp(ri, ro, (s % 2) / rings);
      c.beginPath(); c.moveTo(Math.cos(bs) * rs0, Math.sin(bs) * rs0); c.lineTo(Math.cos(bs) * ro, Math.sin(bs) * ro); c.stroke();
    }
    c.lineWidth = lw * 0.8;
    for (var d = 0; d < cols; d += 2) {
      var d0 = lerp(a0, a1, d / cols), d1 = lerp(a0, a1, (d + 1) / cols);
      var ra = lerp(ri, ro, 2 / rings), rb = lerp(ri, ro, 3 / rings);
      c.beginPath(); c.moveTo(Math.cos(d0) * ra, Math.sin(d0) * ra); c.lineTo(Math.cos(d1) * rb, Math.sin(d1) * rb); c.stroke();
    }
    /* light coming through: warm glow from the centre when lit */
    if (L > 0.01) {
      var gl = c.createRadialGradient(0, -ri * 0.6, 0, 0, -ri * 0.6, ro * 1.1);
      gl.addColorStop(0, rgba("#fff6d0", 0.55 * L + 0.25 * pulse));
      gl.addColorStop(0.5, rgba(LIGHT[deg], 0.28 * L));
      gl.addColorStop(1, rgba(LIGHT[deg], 0));
      c.fillStyle = gl;
      c.fillRect(-ro, -ro, ro * 2, ro * 2);
    }
    /* specular highlight streak */
    c.save();
    c.rotate(-0.25);
    var sp = c.createLinearGradient(-ro * 0.3, 0, ro * 0.05, 0);
    sp.addColorStop(0, "rgba(255,255,255,0)");
    sp.addColorStop(0.5, "rgba(255,255,255," + (0.16 + 0.22 * L) + ")");
    sp.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sp;
    c.fillRect(-ro * 0.32, -ro, ro * 0.4, ro * 2);
    c.restore();
    c.restore();

    /* dark hand-leaded outline */
    petalPath(c, ri, ro);
    c.lineJoin = "round";
    c.strokeStyle = LEAD;
    c.lineWidth = Math.max(2.5, (ro - ri) * 0.075);
    c.stroke();
    if (L > 0.05) {
      c.strokeStyle = rgba("#ffe08a", 0.75 * L);
      c.lineWidth = Math.max(1.5, (ro - ri) * 0.028);
      c.stroke();
    }
    if (target > 0.01) {
      c.save();
      c.shadowColor = "#ffd24a";
      c.shadowBlur = (ro - ri) * 0.25;
      c.strokeStyle = "rgba(255, 222, 110," + (0.55 + 0.45 * Math.sin(time * 7)) * target + ")";
      c.lineWidth = Math.max(3, (ro - ri) * 0.07);
      petalPath(c, ri * 1.02, ro * 0.985);
      c.stroke();
      c.restore();
    }
    c.restore();
  }

  /* ---------------- Sun-heart medallion ---------------- */
  function drawSunHeart(c, x, y, r, glow, time) {
    c.save();
    c.translate(x, y);
    var halo = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.2);
    halo.addColorStop(0, "rgba(255, 214, 110," + (0.35 + 0.4 * glow) + ")");
    halo.addColorStop(1, "rgba(255, 190, 80, 0)");
    c.fillStyle = halo;
    c.beginPath(); c.arc(0, 0, r * 2.2, 0, TAU); c.fill();
    c.rotate(time * 0.08);
    c.fillStyle = "#f2b632";
    c.strokeStyle = LEAD;
    c.lineWidth = Math.max(1.5, r * 0.06);
    var rays = 16;
    for (var i = 0; i < rays; i++) {
      var a = i * TAU / rays;
      var len = i % 2 ? r * 1.28 : r * 1.55;
      c.beginPath();
      c.moveTo(Math.cos(a - 0.11) * r * 0.9, Math.sin(a - 0.11) * r * 0.9);
      c.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      c.lineTo(Math.cos(a + 0.11) * r * 0.9, Math.sin(a + 0.11) * r * 0.9);
      c.closePath();
      c.fillStyle = i % 2 ? "#e9a524" : "#ffd257";
      c.fill(); c.stroke();
    }
    c.rotate(-time * 0.08);
    var sg = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    sg.addColorStop(0, "#fffbe6");
    sg.addColorStop(0.45, "#ffe07a");
    sg.addColorStop(1, "#e89a1c");
    c.fillStyle = sg;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = LEAD; c.lineWidth = Math.max(2, r * 0.09); c.stroke();
    c.strokeStyle = "rgba(160, 96, 12, 0.55)"; c.lineWidth = Math.max(1, r * 0.035);
    c.beginPath(); c.arc(0, 0, r * 0.7, 0, TAU); c.stroke();
    /* little heart in the sun */
    c.save();
    c.scale(r / 40, r / 40);
    c.beginPath();
    c.moveTo(0, 14);
    c.bezierCurveTo(-26, -4, -14, -22, 0, -8);
    c.bezierCurveTo(14, -22, 26, -4, 0, 14);
    c.closePath();
    c.fillStyle = "rgba(226, 70, 60, " + (0.7 + 0.3 * glow) + ")";
    c.fill();
    c.strokeStyle = "rgba(120, 30, 20, 0.7)"; c.lineWidth = 2.2; c.stroke();
    c.restore();
    c.restore();
  }

  function drawDiamondPrism(c, x, y, s, glow) {
    c.save();
    c.translate(x, y);
    var halo = c.createRadialGradient(0, 0, s * 0.3, 0, 0, s * 2.4);
    halo.addColorStop(0, "rgba(255, 236, 170," + (0.45 + 0.45 * glow) + ")");
    halo.addColorStop(1, "rgba(255, 220, 120, 0)");
    c.fillStyle = halo;
    c.beginPath(); c.arc(0, 0, s * 2.4, 0, TAU); c.fill();
    c.beginPath();
    c.moveTo(0, -s); c.lineTo(s * 0.78, 0); c.lineTo(0, s); c.lineTo(-s * 0.78, 0); c.closePath();
    var g = c.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, "#fffbe0"); g.addColorStop(0.5, "#ffd257"); g.addColorStop(1, "#c9861a");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#6a4410"; c.lineWidth = Math.max(2, s * 0.12); c.stroke();
    c.beginPath(); c.moveTo(-s * 0.78, 0); c.lineTo(s * 0.78, 0); c.moveTo(0, -s); c.lineTo(0, s); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.beginPath(); c.moveTo(0, -s * 0.8); c.lineTo(-s * 0.2, -s * 0.2); c.lineTo(-s * 0.5, -s * 0.1); c.closePath(); c.fill();
    c.restore();
  }

  function drawButterfly(c, b) {
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.rot);
    c.globalAlpha = clamp(b.life / 0.6, 0, 1);
    var flap = 0.35 + 0.65 * Math.abs(Math.sin(b.t * 16 + b.ph));
    var s = b.s;
    c.scale(flap, 1);
    c.fillStyle = b.col;
    c.strokeStyle = LEAD;
    c.lineWidth = Math.max(1, s * 0.1);
    [[-1], [1]].forEach(function (sd) {
      var m = sd[0];
      c.beginPath();
      c.moveTo(0, -s * 0.1);
      c.bezierCurveTo(m * s * 0.6, -s * 1.0, m * s * 1.15, -s * 0.55, m * s * 0.55, -s * 0.02);
      c.bezierCurveTo(m * s * 1.0, s * 0.25, m * s * 0.6, s * 0.9, 0, s * 0.35);
      c.closePath(); c.fill(); c.stroke();
    });
    c.scale(1 / flap, 1);
    c.fillStyle = "#2a1a10";
    c.beginPath(); c.ellipse(0, 0, s * 0.09, s * 0.45, 0, 0, TAU); c.fill();
    c.restore();
  }

  function drawSunbird(c, x, y, s, t, singing) {
    c.save();
    c.translate(x, y + Math.sin(t * 3) * s * 0.08);
    var flap = Math.sin(t * 14);
    c.strokeStyle = LEAD;
    c.lineWidth = Math.max(1.5, s * 0.06);
    /* tail */
    c.fillStyle = "#1f9d8a";
    c.beginPath(); c.moveTo(-s * 0.5, 0); c.lineTo(-s * 1.25, -s * 0.35); c.lineTo(-s * 1.05, s * 0.05); c.lineTo(-s * 1.3, s * 0.35); c.closePath(); c.fill(); c.stroke();
    /* wing */
    c.save(); c.rotate(-0.3 + flap * 0.5);
    c.fillStyle = "#3f7fe0";
    c.beginPath(); c.moveTo(-s * 0.1, -s * 0.1); c.quadraticCurveTo(-s * 0.3, -s * 1.1, s * 0.55, -s * 0.75); c.quadraticCurveTo(s * 0.3, -s * 0.2, -s * 0.1, -s * 0.1); c.closePath(); c.fill(); c.stroke();
    c.restore();
    /* body */
    var bg = c.createRadialGradient(-s * 0.1, -s * 0.2, s * 0.1, 0, 0, s * 0.75);
    bg.addColorStop(0, "#ffe07a"); bg.addColorStop(0.6, "#f5a623"); bg.addColorStop(1, "#d7263c");
    c.fillStyle = bg;
    c.beginPath(); c.ellipse(0, 0, s * 0.7, s * 0.5, -0.15, 0, TAU); c.fill(); c.stroke();
    /* head */
    c.fillStyle = "#f6cc24";
    c.beginPath(); c.arc(s * 0.55, -s * 0.38, s * 0.32, 0, TAU); c.fill(); c.stroke();
    /* beak */
    c.fillStyle = "#3a2410";
    var open = singing ? 0.12 + 0.1 * Math.abs(Math.sin(t * 18)) : 0.02;
    c.beginPath(); c.moveTo(s * 0.82, -s * 0.45); c.lineTo(s * 1.2, -s * 0.38 - open * s); c.lineTo(s * 0.84, -s * 0.36); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(s * 0.84, -s * 0.34); c.lineTo(s * 1.15, -s * 0.3 + open * s); c.lineTo(s * 0.82, -s * 0.28); c.closePath(); c.fill();
    c.fillStyle = "#1b1410";
    c.beginPath(); c.arc(s * 0.62, -s * 0.45, s * 0.06, 0, TAU); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(s * 0.64, -s * 0.47, s * 0.022, 0, TAU); c.fill();
    c.restore();
  }

  /* ============================ Preview ============================ */
  function preview(canvas) {
    if (!canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 220;
    var H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2a1d45"); bg.addColorStop(0.55, "#6b4a5a"); bg.addColorStop(1, "#c9955a");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2 + 2;
    var R = H * 0.47;
    var halo = c.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 2.2);
    halo.addColorStop(0, "rgba(255, 220, 140, 0.55)"); halo.addColorStop(1, "rgba(255, 200, 100, 0)");
    c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, R * 2.2, 0, TAU); c.fill();
    var ri = R * 0.36, ro = R * 0.9;
    var pts = [];
    for (var i = 0; i < 7; i++) {
      var a = TOP + i * STEP;
      c.save();
      c.translate(cx, cy);
      c.rotate(a + Math.PI / 2);
      var lit = (i === 0 || i === 2 || i === 4) ? 1 : 0.35;
      drawPetal(c, i, ri, ro, lit, 0, 0, true, 0);
      c.restore();
      var rm = (ri + ro) * 0.5;
      pts.push([cx + Math.cos(a) * rm, cy + Math.sin(a) * rm]);
    }
    c.strokeStyle = "#ffe08a"; c.lineWidth = 2.2;
    c.shadowColor = "#ffd24a"; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[2][0], pts[2][1]); c.lineTo(pts[4][0], pts[4][1]); c.closePath(); c.stroke();
    c.shadowBlur = 0;
    c.strokeStyle = "#8a7a6a"; c.lineWidth = R * 0.09;
    c.beginPath(); c.arc(cx, cy, R * 0.955, 0, TAU); c.stroke();
    drawSunHeart(c, cx, cy, ri * 0.62, 0.6, 0);
    drawDiamondPrism(c, cx, cy - R * 1.0, R * 0.09, 0.5);
  }

  /* ============================ Game ============================ */
  function create(canvas, opts) {
    opts = opts || {};
    var c = canvas.getContext("2d");
    var hooks = {
      onSolo: opts.onSolo || function () {},
      onChord: opts.onChord || function () {},
      onCheer: opts.onCheer || function () {}
    };
    var W = 390, H = 844, dpr = 1;
    var L = {};
    var running = false, raf = 0, lastT = 0, time = 0;

    var rot = 0, vel = 0, autoSpin = false;
    var petals = [];
    for (var i = 0; i < 7; i++) petals.push({ lit: 0, on: false, order: 0, pulse: 0, fade: 0, target: 0 });
    var litOrder = 0;
    var harmony = null, harmonyPop = 0, kaleido = 0, sunPulse = 0;
    var parts = [], butterflies = [], ringsFx = [];
    var badge = null;
    var discoveries = [];
    var lastCheer = -99;
    var magicIdx = 0;
    var prismGlow = 0;
    var motes = [];
    var drag = null;
    var bird = { on: false, state: "off", t: 0, x: 0, y: 0, targets: [], done: [], seq: [], kind: "", name: "", nextAt: 0, round: 0 };
    var stars = 0;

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
      var btnH = clamp(m * 0.075, 56, 76);
      var btnBottom = H - Math.max(12, H * 0.018);
      var btnTop = btnBottom - btnH;
      var gap = clamp(W * 0.03, 10, 26);
      var btnW = Math.min((W - gap * 4) / 3, btnH * 3.1);
      var totalW = btnW * 3 + gap * 2;
      var buttons = [];
      for (var b = 0; b < 3; b++) buttons.push({ x: (W - totalW) / 2 + b * (btnW + gap), y: btnTop, w: btnW, h: btnH });
      var topPad = Math.max(64, H * 0.075);
      var availH = btnTop - topPad - m * 0.02;
      var D = Math.min(m * 0.76, availH / 1.12, W * 0.9);
      var R = D / 2;
      var cx = W / 2;
      var cy = topPad + availH / 2 + R * 0.04;
      if (!land && availH > D * 1.3) cy = topPad + availH * 0.5;
      L = {
        m: m, land: land, cx: cx, cy: cy, R: R,
        ri: R * 0.37, ro: R * 0.885, sunR: R * 0.2,
        frameIn: R * 0.905, frameOut: R * 1.0,
        prismY: cy - R * 1.07, prismS: R * 0.085,
        buttons: buttons, btnH: btnH,
        badgeY: Math.max(40, topPad * 0.55)
      };
    }

    function petalAngle(i) { return TOP + i * STEP + rot; }
    function petalMid(i, r) {
      var a = petalAngle(i);
      return { x: L.cx + Math.cos(a) * r, y: L.cy + Math.sin(a) * r, a: a };
    }

    /* ---------- particles ---------- */
    function burst(x, y, col, n, speed, kind) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * TAU, sp = speed * (0.35 + Math.random() * 0.8);
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.2,
          life: 0.7 + Math.random() * 0.6, max: 1.3, col: Math.random() < 0.35 ? "#fff6c8" : col,
          s: 2 + Math.random() * 4, rot: Math.random() * TAU, kind: kind || "spark" });
      }
    }
    function launchButterflies(n) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * TAU;
        butterflies.push({ x: L.cx + Math.cos(a) * L.ri, y: L.cy + Math.sin(a) * L.ri,
          a: a, sp: L.R * (0.35 + Math.random() * 0.35), t: 0, life: 3.2, ph: Math.random() * TAU,
          rot: a + Math.PI / 2, s: L.R * (0.045 + Math.random() * 0.03), col: COL[Math.floor(Math.random() * 7)],
          wob: Math.random() * TAU });
      }
    }
    function initMotes() {
      motes = [];
      for (var k = 0; k < 46; k++) motes.push({ x: Math.random(), y: Math.random(), s: 0.8 + Math.random() * 2.2, ph: Math.random() * TAU, sp: 0.01 + Math.random() * 0.02 });
    }

    /* ---------- game logic ---------- */
    function currentLit() {
      var out = [];
      for (var k = 0; k < 7; k++) if (petals[k].on) out.push(k);
      return out;
    }
    function cheerMaybe() {
      if (time - lastCheer > 2.6) { lastCheer = time; hooks.onCheer(); return true; }
      return false;
    }
    function celebrateChord(h) {
      kaleido = 1;
      sunPulse = 1;
      launchButterflies(h.kind === "seventh" ? 9 : 6);
      ringsFx.push({ r: L.ri, life: 1.2, max: 1.2 });
      if (discoveries.indexOf(h.key) < 0) {
        discoveries.push(h.key);
        stars = discoveries.length;
        cheerMaybe();
      }
    }
    function refreshHarmony(playChord, source) {
      var lit = currentLit();
      var h = analyze(lit);
      var prevKey = harmony && (harmony.kind === "triad" || harmony.kind === "seventh") ? harmony.key : null;
      harmony = h;
      harmonyPop = 1;
      if (h && (h.kind === "triad" || h.kind === "seventh")) {
        badge = { text: h.name + "  •  " + h.label, life: 4.5, col: h.kind };
        if (h.key !== prevKey) {
          hooks.onChord(h.order.slice(), { name: h.name, kind: h.kind, source: source || "tap" });
          celebrateChord(h);
        }
      } else if (h && h.kind === "interval") {
        badge = { text: h.name + "  •  " + h.label, life: 3, col: "interval" };
        if (playChord && source === "center") hooks.onChord(lit.slice(), { name: h.name, kind: "interval" });
      } else {
        if (!h) badge = null;
      }
      birdCheck();
    }
    function lightPetal(idx, playNote) {
      var p = petals[idx];
      if (playNote) hooks.onSolo(idx);
      p.pulse = 1;
      var mp = petalMid(idx, (L.ri + L.ro) / 2);
      burst(mp.x, mp.y, LIGHT[idx], 16, L.R * 0.55);
      if (p.on) return false;
      var lit = currentLit();
      if (lit.length >= 4) {
        /* sliding polyphony cap: fade out the oldest lit petal */
        var oldest = -1, best = Infinity;
        lit.forEach(function (k) { if (petals[k].order < best) { best = petals[k].order; oldest = k; } });
        if (oldest >= 0) { petals[oldest].on = false; petals[oldest].fade = 1; }
      }
      p.on = true;
      p.order = ++litOrder;
      return true;
    }
    function tapPetal(idx) {
      if (idx < 0 || idx > 6) return;
      var changed = lightPetal(idx, true);
      if (bird.on && bird.state === "listen" && bird.targets.indexOf(idx) >= 0 && bird.done.indexOf(idx) < 0) {
        bird.done.push(idx);
      }
      if (changed) refreshHarmony(false, "tap");
      else { petals[idx].pulse = 1; birdCheck(); }
    }
    function setLitSet(degs) {
      for (var k = 0; k < 7; k++) { if (petals[k].on && degs.indexOf(k) < 0) petals[k].fade = 1; petals[k].on = false; }
      degs.forEach(function (d) { petals[d].on = true; petals[d].order = ++litOrder; petals[d].pulse = 1; });
    }
    function tapCenter() {
      var lit = currentLit();
      sunPulse = 1;
      burst(L.cx, L.cy, "#ffe08a", 26, L.R * 0.7);
      ringsFx.push({ r: L.sunR, life: 1.1, max: 1.1 });
      if (lit.length >= 2) {
        var h = analyze(lit);
        hooks.onChord(lit.slice(), { name: h ? h.name : "", kind: h ? h.kind : "", source: "center" });
        kaleido = Math.max(kaleido, 0.7);
      } else {
        var degs = MAGIC[magicIdx % MAGIC.length];
        magicIdx++;
        setLitSet(degs);
        var hh = analyze(degs);
        harmony = hh;
        harmonyPop = 1;
        hooks.onChord(degs.slice(), { name: hh ? hh.name : "", kind: hh ? hh.kind : "", source: "magic" });
        badge = { text: hh.name + "  •  " + hh.label, life: 4.5, col: hh.kind };
        celebrateChord(hh);
        birdCheck();
      }
    }
    function clearAll() {
      for (var k = 0; k < 7; k++) { if (petals[k].on) petals[k].fade = 1; petals[k].on = false; }
      harmony = null;
      badge = null;
      burst(L.cx, L.cy, "#fff4cc", 18, L.R * 0.5);
    }

    /* ---------- Echo Sunbird ---------- */
    var BIRD_CALLS = [[0, 4], [0, 2, 4], [3, 5], [3, 5, 0], [4, 6, 1], [5, 0], [5, 0, 2], [1, 3, 5], [2, 4], [2, 6]];
    function birdStartRound() {
      var call = BIRD_CALLS[bird.round % BIRD_CALLS.length];
      bird.round++;
      bird.targets = call.slice();
      bird.done = [];
      bird.seq = [];
      bird.state = "flyin";
      bird.t = 0;
      clearAll();
      var h = analyze(call);
      bird.name = h ? h.name : "";
      bird.kind = h ? h.kind : "";
    }
    function toggleBird() {
      bird.on = !bird.on;
      if (bird.on) birdStartRound();
      else { bird.state = "off"; for (var k = 0; k < 7; k++) petals[k].target = 0; }
    }
    function birdCheck() {
      if (!bird.on || bird.state !== "listen") return;
      var all = bird.targets.every(function (d) { return bird.done.indexOf(d) >= 0; });
      if (!all) return;
      bird.state = "celebrate";
      bird.t = 0;
      hooks.onChord(bird.targets.slice(), { name: bird.name, kind: bird.kind, source: "bird" });
      kaleido = 1; sunPulse = 1;
      launchButterflies(8);
      ringsFx.push({ r: L.ri, life: 1.2, max: 1.2 });
      cheerMaybe();
      badge = { text: (bird.name || "Harmony") + "  •  " + bird.targets.map(function (d) { return NUMS[d]; }).join("-"), life: 3, col: "triad" };
    }
    function stepBird(dt) {
      if (!bird.on) return;
      bird.t += dt;
      var home = { x: L.cx, y: L.cy + L.ri * 0.98 };
      if (bird.state === "flyin") {
        var k = clamp(bird.t / 0.9, 0, 1);
        bird.x = lerp(-L.R * 0.6, home.x, 1 - Math.pow(1 - k, 3));
        bird.y = lerp(L.cy - L.R * 0.2, home.y, k) - Math.sin(k * Math.PI) * L.R * 0.25;
        if (k >= 1) { bird.state = "sing"; bird.t = 0; bird.seq = []; }
      } else if (bird.state === "sing") {
        bird.x = home.x; bird.y = home.y;
        var n = bird.targets.length;
        for (var s = 0; s < n; s++) {
          if (bird.t >= 0.3 + s * 0.65 && bird.seq.indexOf(s) < 0) {
            bird.seq.push(s);
            var d = bird.targets[s];
            hooks.onSolo(d);
            petals[d].target = 1;
            petals[d].pulse = 1;
            var mp = petalMid(d, (L.ri + L.ro) / 2);
            burst(mp.x, mp.y, "#ffe08a", 10, L.R * 0.4);
          }
        }
        var chordAt = 0.3 + n * 0.65 + 0.25;
        if (bird.t >= chordAt && bird.seq.indexOf(99) < 0) {
          bird.seq.push(99);
          hooks.onChord(bird.targets.slice(), { name: bird.name, kind: bird.kind, source: "birdcall" });
        }
        if (bird.t >= chordAt + 0.6) { bird.state = "listen"; bird.t = 0; }
      } else if (bird.state === "listen" || bird.state === "celebrate") {
        bird.x = home.x; bird.y = home.y;
        if (bird.state === "celebrate" && bird.t > 1.8) birdStartRound();
      }
    }

    /* ---------- spin & prism ---------- */
    function checkPrism(prevRot, newRot) {
      var d = newRot - prevRot;
      if (Math.abs(d) < 1e-6) return;
      for (var k = 0; k < 7; k++) {
        if (!petals[k].on) continue;
        var base = k * STEP;
        /* petal centre is at top when rot ≡ -k*STEP (mod TAU) */
        var a0 = prevRot + base, a1 = newRot + base;
        var lo = Math.min(a0, a1), hi = Math.max(a0, a1);
        var n0 = Math.ceil(lo / TAU - 1e-9), n1 = Math.floor(hi / TAU + 1e-9);
        if (n1 >= n0 && !(Math.abs(angDiff(prevRot, -base)) < 1e-9)) {
          hooks.onSolo(k);
          petals[k].pulse = 1;
          prismGlow = 1;
          burst(L.cx, L.prismY, LIGHT[k], 18, L.R * 0.6, "prism");
        }
      }
    }

    /* ---------- pointer ---------- */
    function pt(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / (r.width || W)), y: (e.clientY - r.top) * (H / (r.height || H)) };
    }
    function hitButton(p) {
      for (var b = 0; b < 3; b++) {
        var bt = L.buttons[b];
        if (p.x >= bt.x - 4 && p.x <= bt.x + bt.w + 4 && p.y >= bt.y - 8 && p.y <= bt.y + bt.h + 10) return b;
      }
      return -1;
    }
    function hitPetal(p) {
      var dx = p.x - L.cx, dy = p.y - L.cy;
      var r = Math.sqrt(dx * dx + dy * dy);
      if (r < L.ri * 0.92 || r > L.frameOut * 1.02) return -1;
      var a = Math.atan2(dy, dx) - rot - TOP;
      var idx = Math.round(a / STEP);
      idx = ((idx % 7) + 7) % 7;
      return idx;
    }
    function pressButton(b) {
      if (b === 0) toggleBird();
      else if (b === 1) { autoSpin = !autoSpin; if (!autoSpin) vel = 0; }
      else clearAll();
    }
    function onDown(e) {
      if (!running) return;
      if (drag) return;
      e.preventDefault();
      var p = pt(e);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      var b = hitButton(p);
      if (b >= 0) { pressButton(b); btnFlash[b] = 1; return; }
      var dx = p.x - L.cx, dy = p.y - L.cy;
      var r = Math.sqrt(dx * dx + dy * dy);
      var kind = "none";
      var idx = -1;
      if (r <= L.ri * 0.92) kind = "center";
      else if (r <= L.frameOut * 1.02) { kind = "petal"; idx = hitPetal(p); }
      drag = { id: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y, kind: kind, idx: idx, moved: false,
        lastA: Math.atan2(dy, dx), lastT: performance.now(), vel: 0, outside: r > L.frameOut * 1.02 };
      if (!drag.outside) vel = 0;
    }
    function onMove(e) {
      if (!running || !drag || e.pointerId !== drag.id) return;
      var p = pt(e);
      var mx = p.x - drag.sx, my = p.y - drag.sy;
      if (!drag.moved && mx * mx + my * my >= 144) drag.moved = true;
      if (drag.moved && !drag.outside) {
        var a = Math.atan2(p.y - L.cy, p.x - L.cx);
        var da = angDiff(a, drag.lastA);
        var now = performance.now();
        var dtm = Math.max(0.008, (now - drag.lastT) / 1000);
        var prev = rot;
        rot += da;
        checkPrism(prev, rot);
        drag.vel = lerp(drag.vel, da / dtm, 0.5);
        drag.lastA = a;
        drag.lastT = now;
      }
      drag.x = p.x; drag.y = p.y;
    }
    function onUp(e) {
      if (!running || !drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      if (d.moved) {
        if (!d.outside) {
          var stale = (performance.now() - d.lastT) / 1000;
          vel = stale > 0.08 ? 0 : clamp(d.vel, -9, 9);
        }
        return;
      }
      if (d.kind === "petal" && d.idx >= 0) tapPetal(d.idx);
      else if (d.kind === "center") tapCenter();
      else if (d.outside) { burst(d.x, d.y, "#ffe6a8", 6, L.R * 0.25); }
    }
    var btnFlash = [0, 0, 0];

    /* ---------- simulation ---------- */
    function step(dt) {
      time += dt;
      if (!drag || !drag.moved) {
        if (autoSpin) {
          var target = 0.42;
          vel = lerp(vel, target, Math.min(1, dt * 2));
        } else if (Math.abs(vel) > 0.0005) {
          vel *= Math.exp(-dt * 0.9);
          if (Math.abs(vel) < 0.01) vel = 0;
        }
        if (vel) {
          var prev = rot;
          rot += vel * dt;
          checkPrism(prev, rot);
        }
      }
      if (rot > TAU * 100 || rot < -TAU * 100) rot = rot % TAU;
      for (var k = 0; k < 7; k++) {
        var p = petals[k];
        var goal = p.on ? 1 : 0;
        p.lit += (goal - p.lit) * Math.min(1, dt * (p.on ? 9 : 2.2));
        p.pulse = Math.max(0, p.pulse - dt * 2.2);
        p.fade = Math.max(0, p.fade - dt);
        var wantTarget = bird.on && (bird.state === "listen" || bird.state === "sing") && bird.targets.indexOf(k) >= 0 && bird.done.indexOf(k) < 0 ? 1 : 0;
        p.target += (wantTarget - p.target) * Math.min(1, dt * 6);
      }
      harmonyPop = Math.max(0, harmonyPop - dt * 1.5);
      kaleido = Math.max(0, kaleido - dt * 0.55);
      sunPulse = Math.max(0, sunPulse - dt * 1.2);
      prismGlow = Math.max(0, prismGlow - dt * 1.6);
      for (var b = 0; b < 3; b++) btnFlash[b] = Math.max(0, btnFlash[b] - dt * 3);
      if (badge) { badge.life -= dt; if (badge.life <= 0) badge = null; }
      for (var i = parts.length - 1; i >= 0; i--) {
        var q = parts[i];
        q.life -= dt;
        q.x += q.vx * dt; q.y += q.vy * dt;
        q.vy += L.R * 0.25 * dt;
        q.vx *= 0.985;
        q.rot += dt * 4;
        if (q.life <= 0) parts.splice(i, 1);
      }
      for (var j = butterflies.length - 1; j >= 0; j--) {
        var f = butterflies[j];
        f.t += dt; f.life -= dt;
        f.a += Math.sin(f.t * 2 + f.wob) * dt * 0.6;
        f.x += Math.cos(f.a) * f.sp * dt + Math.sin(f.t * 5 + f.wob) * L.R * 0.08 * dt;
        f.y += Math.sin(f.a) * f.sp * dt - L.R * 0.05 * dt;
        f.rot = f.a + Math.PI / 2;
        if (f.life <= 0) butterflies.splice(j, 1);
      }
      for (var rr2 = ringsFx.length - 1; rr2 >= 0; rr2--) {
        ringsFx[rr2].life -= dt;
        ringsFx[rr2].r += L.R * 0.9 * dt;
        if (ringsFx[rr2].life <= 0) ringsFx.splice(rr2, 1);
      }
      stepBird(dt);
    }

    /* ---------- drawing ---------- */
    function drawBackground() {
      var g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#241a3e");
      g.addColorStop(0.35, "#4a3352");
      g.addColorStop(0.7, "#8a5e52");
      g.addColorStop(1, "#c9925a");
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      /* carved stonework: ashlar blocks */
      var bw = Math.max(56, L.m * 0.16), bh = bw * 0.48;
      c.lineWidth = 1.5;
      for (var y = 0, row = 0; y < H; y += bh, row++) {
        var off = row % 2 ? bw / 2 : 0;
        for (var x = -bw; x < W + bw; x += bw) {
          var xx = x + off;
          var shade = ((row * 7 + Math.round(x / bw) * 3) % 5) / 5;
          c.fillStyle = "rgba(255, 226, 180," + (0.025 + shade * 0.03) + ")";
          c.fillRect(xx + 2, y + 2, bw - 4, bh - 4);
          c.strokeStyle = "rgba(20, 12, 24, 0.22)";
          c.strokeRect(xx, y, bw, bh);
          c.strokeStyle = "rgba(255, 230, 190, 0.06)";
          c.beginPath(); c.moveTo(xx + 2, y + bh - 2); c.lineTo(xx + 2, y + 2); c.lineTo(xx + bw - 2, y + 2); c.stroke();
        }
      }
      /* cathedral arch behind the window */
      c.save();
      c.strokeStyle = "rgba(255, 222, 170, 0.16)";
      c.lineWidth = L.R * 0.09;
      c.beginPath();
      c.arc(L.cx, L.cy, L.R * 1.2, Math.PI, TAU);
      c.lineTo(L.cx + L.R * 1.2, H);
      c.moveTo(L.cx - L.R * 1.2, L.cy);
      c.lineTo(L.cx - L.R * 1.2, H);
      c.stroke();
      c.strokeStyle = "rgba(20, 10, 20, 0.25)";
      c.lineWidth = 2;
      c.beginPath(); c.arc(L.cx, L.cy, L.R * 1.25, Math.PI, TAU); c.stroke();
      c.beginPath(); c.arc(L.cx, L.cy, L.R * 1.15, Math.PI, TAU); c.stroke();
      c.restore();
    }
    function drawSunbeams() {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (var k = 0; k < 7; k++) {
        var p = petals[k];
        var amt = p.lit;
        if (amt < 0.02) continue;
        var a = petalAngle(k);
        var spread = STEP * 0.42;
        var len = Math.max(W, H) * 1.1;
        var x0 = L.cx + Math.cos(a) * L.ri, y0 = L.cy + Math.sin(a) * L.ri;
        var sway = Math.sin(time * 0.6 + k) * 0.015;
        var g = c.createLinearGradient(x0, y0, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len);
        g.addColorStop(0, rgba(LIGHT[k], 0.42 * amt + 0.15 * p.pulse));
        g.addColorStop(0.45, rgba(COL[k], 0.2 * amt));
        g.addColorStop(1, rgba(COL[k], 0));
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(L.cx + Math.cos(a - spread * 0.5) * L.ri, L.cy + Math.sin(a - spread * 0.5) * L.ri);
        c.lineTo(L.cx + Math.cos(a - spread + sway) * len, L.cy + Math.sin(a - spread + sway) * len);
        c.lineTo(L.cx + Math.cos(a + spread + sway) * len, L.cy + Math.sin(a + spread + sway) * len);
        c.lineTo(L.cx + Math.cos(a + spread * 0.5) * L.ri, L.cy + Math.sin(a + spread * 0.5) * L.ri);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    function drawMotes(front) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (var k = front ? 0 : 1; k < motes.length; k += 2) {
        var m = motes[k];
        var x = ((m.x + Math.sin(time * 0.3 + m.ph) * 0.03) % 1) * W;
        var y = ((m.y - time * m.sp) % 1 + 1) % 1 * H;
        var tw = 0.35 + 0.35 * Math.sin(time * 2 + m.ph);
        c.fillStyle = "rgba(255, 226, 150," + tw + ")";
        c.beginPath(); c.arc(x, y, m.s * (L.m / 420), 0, TAU); c.fill();
      }
      c.restore();
    }
    function drawFrame() {
      var cx = L.cx, cy = L.cy;
      /* outer stone ring */
      var g = c.createRadialGradient(cx - L.R * 0.3, cy - L.R * 0.3, L.R * 0.8, cx, cy, L.R * 1.02);
      g.addColorStop(0, "#d8c3a0"); g.addColorStop(0.7, "#b39a78"); g.addColorStop(1, "#7d684f");
      c.fillStyle = g;
      c.beginPath(); c.arc(cx, cy, L.frameOut, 0, TAU); c.arc(cx, cy, L.frameIn, 0, TAU, true); c.fill();
      /* carved voussoirs */
      c.strokeStyle = "rgba(60, 40, 26, 0.45)";
      c.lineWidth = 1.5;
      for (var k = 0; k < 28; k++) {
        var a = k * TAU / 28 + 0.05;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * L.frameIn, cy + Math.sin(a) * L.frameIn);
        c.lineTo(cx + Math.cos(a) * L.frameOut, cy + Math.sin(a) * L.frameOut);
        c.stroke();
      }
      c.strokeStyle = "#3a2a1e"; c.lineWidth = Math.max(2, L.R * 0.012);
      c.beginPath(); c.arc(cx, cy, L.frameOut, 0, TAU); c.stroke();
      c.beginPath(); c.arc(cx, cy, L.frameIn, 0, TAU); c.stroke();
      /* gilded inner trim */
      c.strokeStyle = "#e0b04a"; c.lineWidth = Math.max(2, L.R * 0.012);
      c.beginPath(); c.arc(cx, cy, L.frameIn + L.R * 0.012, 0, TAU); c.stroke();
      /* discovery star gems around the stone ring */
      for (var s = 0; s < stars && s < 13; s++) {
        var sa = TOP + (s - 6) * (TAU / 16) + Math.PI;
        var sr = (L.frameIn + L.frameOut) / 2;
        var sx = cx + Math.cos(sa) * sr, sy = cy + Math.sin(sa) * sr;
        var gs = L.R * 0.034;
        c.save();
        c.shadowColor = "#ffe08a"; c.shadowBlur = gs * 2.5;
        c.translate(sx, sy); c.rotate(time * 0.5);
        c.beginPath();
        for (var z = 0; z < 10; z++) {
          var za = z * Math.PI / 5 - Math.PI / 2, zr = z % 2 ? gs * 0.45 : gs;
          if (z === 0) c.moveTo(Math.cos(za) * zr, Math.sin(za) * zr); else c.lineTo(Math.cos(za) * zr, Math.sin(za) * zr);
        }
        c.closePath();
        c.fillStyle = "#ffe27a"; c.fill();
        c.strokeStyle = "#7a4e0a"; c.lineWidth = 1.2; c.stroke();
        c.restore();
      }
    }
    function drawInnerGlass() {
      /* ring of small glass between the sun and petals */
      var cx = L.cx, cy = L.cy;
      c.save();
      c.beginPath(); c.arc(cx, cy, L.ri, 0, TAU); c.clip();
      c.fillStyle = "#2a2036"; c.fillRect(cx - L.ri, cy - L.ri, L.ri * 2, L.ri * 2);
      for (var k = 0; k < 14; k++) {
        var a0 = rot + k * TAU / 14, a1 = a0 + TAU / 14;
        c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, L.ri, a0, a1); c.closePath();
        var col = COL[k % 7];
        c.fillStyle = mix(col, "#3a2a40", 0.35);
        c.fill();
        c.strokeStyle = LEAD; c.lineWidth = Math.max(1.5, L.R * 0.008); c.stroke();
      }
      c.restore();
    }
    function drawHarmonyShape() {
      if (!harmony || harmony.kind === "cluster") return;
      var order = harmony.order;
      var rm = (L.ri + L.ro) / 2;
      var pts = order.map(function (d) { return petalMid(d, rm); });
      c.save();
      c.lineJoin = "round"; c.lineCap = "round";
      c.shadowColor = "#ffd24a";
      c.shadowBlur = L.R * (0.05 + 0.05 * harmonyPop);
      var alpha = 0.75 + 0.25 * Math.sin(time * 3);
      if (harmony.kind === "interval") {
        var A = pts[0], B = pts[1];
        c.strokeStyle = "rgba(255, 214, 100," + alpha + ")";
        c.lineWidth = Math.max(3, L.R * 0.022);
        c.beginPath();
        c.moveTo(A.x, A.y);
        c.quadraticCurveTo(L.cx + (L.cx - (A.x + B.x) / 2) * 0.0 + ((A.x + B.x) / 2 - L.cx) * 0.35,
          L.cy + ((A.y + B.y) / 2 - L.cy) * 0.35, B.x, B.y);
        c.stroke();
      } else {
        c.beginPath();
        pts.forEach(function (p, i) { if (i === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y); });
        c.closePath();
        if (harmony.kind === "seventh") {
          c.fillStyle = "rgba(255, 214, 110, 0.16)";
          c.strokeStyle = "rgba(255, 226, 130," + alpha + ")";
        } else {
          c.fillStyle = "rgba(255, 224, 140, 0.14)";
          c.strokeStyle = "rgba(255, 226, 130," + alpha + ")";
        }
        c.fill();
        c.lineWidth = Math.max(4, L.R * (0.026 + 0.012 * harmonyPop));
        c.stroke();
        c.shadowBlur = 0;
        c.strokeStyle = "rgba(255, 250, 220, 0.9)";
        c.lineWidth = Math.max(1.5, L.R * 0.008);
        c.stroke();
      }
      c.shadowBlur = L.R * 0.04;
      pts.forEach(function (p) {
        c.fillStyle = "#fff4c0";
        c.beginPath(); c.arc(p.x, p.y, Math.max(4, L.R * 0.022), 0, TAU); c.fill();
        c.strokeStyle = "#7a4e0a"; c.lineWidth = 1.5; c.stroke();
      });
      c.restore();
    }
    function drawKaleido() {
      if (kaleido <= 0.01) return;
      c.save();
      c.translate(L.cx, L.cy);
      c.rotate(-rot * 0.5 + time * 0.4);
      c.globalCompositeOperation = "lighter";
      var r0 = L.frameOut * (1.0 + (1 - kaleido) * 0.12);
      for (var k = 0; k < 28; k++) {
        var a = k * TAU / 28;
        c.fillStyle = rgba(LIGHT[k % 7], 0.35 * kaleido);
        c.beginPath();
        c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        c.lineTo(Math.cos(a + 0.06) * (r0 + L.R * 0.12 * kaleido), Math.sin(a + 0.06) * (r0 + L.R * 0.12 * kaleido));
        c.lineTo(Math.cos(a + 0.12) * r0, Math.sin(a + 0.12) * r0);
        c.closePath(); c.fill();
      }
      c.restore();
    }
    function drawBadge() {
      if (!badge) return;
      var a = clamp(badge.life / 0.6, 0, 1);
      c.save();
      c.globalAlpha = a;
      c.font = "800 " + Math.round(clamp(L.m * 0.052, 20, 38)) + "px " + FONT;
      var tw = c.measureText(badge.text).width;
      var h = clamp(L.m * 0.085, 38, 62);
      var w = tw + h * 1.1;
      var bx = L.cx, by = L.badgeY;
      if (by + h / 2 > L.prismY - L.prismS * 2.2) {
        bx = W - w / 2 - 12;
        by = Math.max(12 + h / 2, Math.min(by, 34 + 0));
        if (bx - w / 2 < 70) { bx = L.cx; }
      }
      var x = bx - w / 2, y = by - h / 2;
      c.shadowColor = "rgba(255, 210, 110, 0.8)"; c.shadowBlur = 18;
      var g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, "#fff3c4"); g.addColorStop(0.5, "#f3c75a"); g.addColorStop(1, "#c8902a");
      rr(c, x, y, w, h, h / 2); c.fillStyle = g; c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = "#6e4610"; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = "#4a2a08";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(badge.text, bx, by + 1);
      c.restore();
    }
    function drawButtons() {
      var labels = ["Sunbird", "Spin", "Clear"];
      for (var b = 0; b < 3; b++) {
        var bt = L.buttons[b];
        var active = (b === 0 && bird.on) || (b === 1 && autoSpin);
        c.save();
        var sc = 1 - btnFlash[b] * 0.05;
        c.translate(bt.x + bt.w / 2, bt.y + bt.h / 2); c.scale(sc, sc); c.translate(-(bt.x + bt.w / 2), -(bt.y + bt.h / 2));
        c.shadowColor = "rgba(0,0,0,0.35)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
        var g = c.createLinearGradient(0, bt.y, 0, bt.y + bt.h);
        if (active) { g.addColorStop(0, "#fff0b0"); g.addColorStop(1, "#e8a92e"); }
        else { g.addColorStop(0, "#f6e6c8"); g.addColorStop(1, "#cfa877"); }
        rr(c, bt.x, bt.y, bt.w, bt.h, bt.h / 2); c.fillStyle = g; c.fill();
        c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.strokeStyle = active ? "#7a4a08" : "#5a3a22"; c.lineWidth = 3; c.stroke();
        var is = bt.h * 0.3;
        var ix = bt.x + bt.h * 0.52, iy = bt.y + bt.h / 2;
        if (bt.w > bt.h * 2.2) {
          if (b === 0) drawSunbird(c, ix, iy, is * 0.95, time, bird.on && bird.state === "sing");
          else if (b === 1) {
            c.save(); c.translate(ix, iy); c.rotate(autoSpin ? time * 2 : 0);
            c.strokeStyle = "#6a3f10"; c.lineWidth = Math.max(2.5, is * 0.2); c.lineCap = "round";
            for (var s = 0; s < 3; s++) { c.beginPath(); c.arc(0, 0, is * (0.35 + s * 0.3), s * 2 + 0.3, s * 2 + 1.9); c.stroke(); }
            c.restore();
          } else {
            c.save(); c.translate(ix, iy);
            c.strokeStyle = "#6a3f10"; c.lineWidth = Math.max(2.5, is * 0.2); c.lineCap = "round";
            c.beginPath(); c.arc(0, 0, is * 0.8, -0.6, Math.PI * 1.5); c.stroke();
            c.fillStyle = "#6a3f10";
            c.beginPath(); c.moveTo(is * 0.95, -is * 0.75); c.lineTo(is * 0.3, -is * 0.55); c.lineTo(is * 0.85, -is * 0.05); c.closePath(); c.fill();
            c.fillStyle = "#ffe27a";
            c.beginPath(); c.moveTo(0, -is * 0.45); c.lineTo(is * 0.14, -is * 0.14); c.lineTo(is * 0.45, 0); c.lineTo(is * 0.14, is * 0.14); c.lineTo(0, is * 0.45); c.lineTo(-is * 0.14, is * 0.14); c.lineTo(-is * 0.45, 0); c.lineTo(-is * 0.14, -is * 0.14); c.closePath(); c.fill();
            c.restore();
          }
          c.fillStyle = "#3e2410";
          c.font = "800 " + Math.round(bt.h * 0.34) + "px " + FONT;
          c.textAlign = "left"; c.textBaseline = "middle";
          c.fillText(labels[b], bt.x + bt.h * 0.95, iy + 1);
        } else {
          c.fillStyle = "#3e2410";
          c.font = "800 " + Math.round(bt.h * 0.3) + "px " + FONT;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(labels[b], bt.x + bt.w / 2, iy + 1);
        }
        c.restore();
      }
    }

    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground();
      drawSunbeams();
      drawMotes(false);

      var cx = L.cx, cy = L.cy;
      /* halo behind the window */
      var halo = c.createRadialGradient(cx, cy, L.R * 0.5, cx, cy, L.R * 1.35);
      halo.addColorStop(0, "rgba(255, 214, 130, 0.28)");
      halo.addColorStop(1, "rgba(255, 200, 100, 0)");
      c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, L.R * 1.35, 0, TAU); c.fill();

      drawInnerGlass();
      for (var k = 0; k < 7; k++) {
        var a = petalAngle(k);
        c.save();
        c.translate(cx, cy);
        c.rotate(a + Math.PI / 2);
        var p = petals[k];
        drawPetal(c, k, L.ri, L.ro, p.lit, p.pulse, time, false, p.target);
        /* motif in the upper-middle band */
        c.save();
        c.translate(0, -(L.ri + (L.ro - L.ri) * 0.68));
        c.rotate(-(a + Math.PI / 2));
        drawMotif(c, k, (L.ro - L.ri) * 0.27, p.lit > 0.5);
        c.restore();
        /* big clear scale-degree number, kept upright */
        var nr = L.ri + (L.ro - L.ri) * 0.3;
        c.save();
        c.translate(0, -nr);
        c.rotate(-(a + Math.PI / 2));
        var fs = Math.round((L.ro - L.ri) * 0.34);
        c.font = "900 " + fs + "px " + FONT;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.lineJoin = "round";
        c.lineWidth = fs * 0.2;
        c.strokeStyle = "rgba(20, 12, 10, 0.85)";
        c.strokeText(NUMS[k], 0, 0);
        c.fillStyle = p.lit > 0.5 ? "#fffbe8" : "#f6e6c4";
        c.fillText(NUMS[k], 0, 0);
        c.restore();
        c.restore();
      }
      drawHarmonyShape();
      drawFrame();
      var glow = clamp(currentLit().length / 4, 0, 1) * 0.6 + sunPulse * 0.6 + 0.15 * (0.5 + 0.5 * Math.sin(time * 1.7));
      drawSunHeart(c, cx, cy, L.sunR, clamp(glow, 0, 1), time);
      drawKaleido();
      ringsFx.forEach(function (r) {
        c.save();
        c.strokeStyle = "rgba(255, 226, 140," + (r.life / r.max) * 0.8 + ")";
        c.lineWidth = Math.max(2, L.R * 0.02 * (r.life / r.max));
        c.beginPath(); c.arc(cx, cy, r.r, 0, TAU); c.stroke();
        c.restore();
      });
      drawDiamondPrism(c, cx, L.prismY, L.prismS * (1 + prismGlow * 0.25), prismGlow);

      butterflies.forEach(function (b) { drawButterfly(c, b); });
      if (bird.on && bird.state !== "off") {
        var bs = L.R * 0.2;
        c.save();
        var hg = c.createRadialGradient(bird.x, bird.y, bs * 0.3, bird.x, bird.y, bs * 2.2);
        hg.addColorStop(0, "rgba(255, 230, 150, 0.45)"); hg.addColorStop(1, "rgba(255, 220, 120, 0)");
        c.fillStyle = hg; c.beginPath(); c.arc(bird.x, bird.y, bs * 2.2, 0, TAU); c.fill();
        c.restore();
        drawSunbird(c, bird.x, bird.y, bs, time, bird.state === "sing");
      }
      parts.forEach(function (q) {
        c.save();
        c.globalAlpha = clamp(q.life / 0.5, 0, 1);
        c.translate(q.x, q.y); c.rotate(q.rot);
        c.fillStyle = q.col;
        if (q.kind === "prism") {
          c.beginPath(); c.moveTo(0, -q.s * 1.6); c.lineTo(q.s, 0); c.lineTo(0, q.s * 1.6); c.lineTo(-q.s, 0); c.closePath(); c.fill();
        } else {
          c.beginPath();
          c.moveTo(0, -q.s * 1.8); c.lineTo(q.s * 0.5, 0); c.lineTo(0, q.s * 1.8); c.lineTo(-q.s * 0.5, 0);
          c.closePath(); c.fill();
        }
        c.restore();
      });
      drawMotes(true);

      /* radial vignette */
      var vg = c.createRadialGradient(cx, cy, L.m * 0.45, cx, cy, Math.max(W, H) * 0.78);
      vg.addColorStop(0, "rgba(10, 4, 16, 0)");
      vg.addColorStop(1, "rgba(10, 4, 16, 0.55)");
      c.fillStyle = vg; c.fillRect(0, 0, W, H);

      drawBadge();
      drawButtons();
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
      if (!motes.length) initMotes();
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      window.addEventListener("resize", onResize);
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      drag = null;
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
    }
    function reset() {
      rot = 0; vel = 0; autoSpin = false;
      for (var k = 0; k < 7; k++) petals[k] = { lit: 0, on: false, order: 0, pulse: 0, fade: 0, target: 0 };
      harmony = null; badge = null; discoveries = []; stars = 0; magicIdx = 0;
      parts = []; butterflies = []; ringsFx = [];
      bird = { on: false, state: "off", t: 0, x: 0, y: 0, targets: [], done: [], seq: [], kind: "", name: "", nextAt: 0, round: 0 };
      computeLayout();
    }
    function state() {
      return {
        lit: currentLit(),
        litOrder: currentLit().slice().sort(function (a, b) { return petals[a].order - petals[b].order; }),
        harmony: harmony ? { name: harmony.name, kind: harmony.kind, label: harmony.label } : null,
        badge: badge ? badge.text : null,
        discoveries: discoveries.slice(),
        rot: rot, vel: vel, autoSpin: autoSpin,
        bird: { on: bird.on, state: bird.state, targets: bird.targets.slice(), done: bird.done.slice() },
        butterflies: butterflies.length,
        layout: {
          cx: L.cx, cy: L.cy, R: L.R, ri: L.ri, ro: L.ro,
          petals: [0, 1, 2, 3, 4, 5, 6].map(function (k) { var p = petalMid(k, (L.ri + L.ro) / 2); return { x: p.x, y: p.y }; }),
          buttons: L.buttons.map(function (b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; })
        }
      };
    }
    return {
      start: start, stop: stop, reset: reset, resize: computeLayout,
      tapPetal: tapPetal, tapCenter: tapCenter, clear: clearAll,
      toggleBird: toggleBird, toggleSpin: function () { autoSpin = !autoSpin; },
      state: state
    };
  }

  window.RoseWindow = { create: create, preview: preview };
})();
