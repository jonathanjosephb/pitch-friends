/* Little Jazz Club (17th mode): real jazz standards played by two friends who take turns, so nothing gets muddy.
   TOOT the trumpet bird plays the TUNE (every tap is the next melody note, in the child's own rhythm), then PLINK
   the piano bear plays the CHORDS (every tap is the next chord of the changes), then BOTH play together one tap at
   a time, then the whole band plays the eight bars by itself, swung, on the shared beat. Twelve public-domain
   standards, one poster each along the top (four at a time, with an arrow tab for the next four); four big buttons along the bottom jump to any act. Only drawing and
   game logic live here; app.js plays jj's recordings (C4-B4), the cheers and the kid voices. Every melody note is
   labelled with its scale-degree number (1-7, with a flat or sharp where the tune has one), never a solfege name. */
(function () {
  "use strict";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var INK = "rgba(24,12,40,0.78)";
  /* note colours of the Pitch Friends cast: C D E F G A B; black keys are chocolate with gold */
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var PC_IDX = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  var BEAT = 60 / 96;       /* seconds per beat: the same 96 BPM as js/beat.js */
  var SWING = 0.62;         /* where the off-beat eighth lands inside a beat (0.5 straight, 0.667 triplet swing) */
  var BAR_BEATS = 32;
  var PAGE = 4;             /* posters per page; an arrow tab flips to the next page when there are more songs */
  var ACTS = ["tune", "chords", "both", "band"];
  var ACT_VOICE = { tune: "tap-the-tune", chords: "now-chords", both: "together", band: "band-time" };
  var POSTER = [
    ["#ffb347", "#c2410c"],   /* Saints: New Orleans brass */
    ["#6b5bd6", "#1d1450"],   /* Blackbird: midnight */
    ["#55c1ff", "#1565c0"],   /* Blue Skies */
    ["#ff9fb8", "#b83a6b"],   /* Tea for Two */
    ["#7be0a5", "#1b8a5a"],   /* Just You, Just Me */
    ["#ffe066", "#d98e00"],   /* When You're Smiling */
    ["#ff8fa3", "#c9184a"],   /* Three Little Words */
    ["#8ecae6", "#1d4e89"],   /* What'll I Do? */
    ["#a58bff", "#3a1d8f"],   /* The Man I Love */
    ["#ff6f91", "#7a1f5c"],   /* What Is This Thing Called Love? */
    ["#9be15d", "#2e7d32"],   /* I Got Rhythm */
    ["#ffb38a", "#d1495b"]    /* Georgia on My Mind */
  ];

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
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function star4(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 8; k++) { var a = rot + k * Math.PI / 4, q = k % 2 ? r * 0.26 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  }
  function heart(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); c.closePath();
  }
  function star5(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 10; k++) { var a = rot - Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  }
  function mk(w, h, dpr) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
    var x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, x: x };
  }
  function noteColor(p) { var i = PC_IDX[p % 12]; return i === undefined ? null : COL[i]; }
  function text(c, s, x, y, size, fill, stroke, weight) {
    c.font = (weight || 900) + " " + Math.round(size) + "px " + FONT;
    c.textAlign = "center"; c.textBaseline = "middle";
    if (stroke) { c.lineJoin = "round"; c.lineWidth = Math.max(2, size * 0.2); c.strokeStyle = stroke; c.strokeText(s, x, y); }
    c.fillStyle = fill; c.fillText(s, x, y);
  }
  function fitText(c, s, x, y, maxW, size, fill, stroke, minSize) {
    var sz = size;
    c.font = "900 " + sz + "px " + FONT;
    var w = c.measureText(s).width;
    if (w > maxW) sz = Math.max(minSize || 8, size * maxW / w);
    text(c, s, x, y, sz, fill, stroke);
  }

  /* ------------------------------ the timeline of a song (shared with app.js) ------------------------------ */
  /* beat position -> seconds, with the off-beat eighth swung */
  function swingT(b) {
    var f = Math.floor(b + 1e-6), r = b - f;
    if (r < 0) r = 0;
    return (f + (r < 0.5 ? r * (SWING / 0.5) : SWING + (r - 0.5) * ((1 - SWING) / 0.5))) * BEAT;
  }
  /* the band's plan for one song: melody notes with start and end times, chord hits (the changes are re-struck every
     two beats, softer, like a comping pianist) with the time each one is cut */
  function plan(song) {
    var notes = song.notes.map(function (n, i) {
      var t = swingT(n[1]), end = swingT(n[1] + n[2]);
      return { i: i, p: n[0], t: t, end: Math.max(t + 0.12, end - 0.03) };
    });
    var chords = song.chords.map(function (c, i) {
      var hits = [], b = c[0];
      for (var h = 0; h < 8; h++) {
        if (h > 0 && b > c[0] + c[1] - 1.2) break;
        hits.push({ t: swingT(b), strong: h === 0 });
        b += 2;
      }
      return { i: i, tones: c[3], name: c[2], t: swingT(c[0]), end: swingT(c[0] + c[1]), hits: hits };
    });
    return { notes: notes, chords: chords, length: swingT(song.len || BAR_BEATS), beat: BEAT };
  }
  /* the columns of the lanes: one per distinct start time of a note or a chord */
  function columns(song) {
    var m = {}, i;
    for (i = 0; i < song.notes.length; i++) { var k = song.notes[i][1]; (m[k] = m[k] || { b: k, mel: -1, ch: -1 }).mel = i; }
    for (i = 0; i < song.chords.length; i++) { var k2 = song.chords[i][0]; (m[k2] = m[k2] || { b: k2, mel: -1, ch: -1 }).ch = i; }
    return Object.keys(m).map(function (q) { return m[q]; }).sort(function (a, b) { return a.b - b.b; });
  }

  /* ------------------------------ layout ------------------------------ */
  function layout(w, h) {
    var portrait = h > w * 1.05, m = 8, left = 62, L = { w: w, h: h, portrait: portrait };
    var ph = portrait ? clamp(h * 0.085, 56, 78) : clamp(h * 0.15, 46, 72);
    L.post = { x: left, y: m, w: w - left - m, h: ph, gap: portrait ? 6 : 10 };
    var bh = portrait ? clamp(h * 0.1, 70, 96) : clamp(h * 0.155, 50, 66);
    L.btn = { x: m, y: h - bh - m, w: w - 2 * m, h: bh, gap: portrait ? 8 : 12 };
    var lh = portrait ? clamp(h * 0.34, 190, 330) : clamp(h * 0.3, 100, 150);
    L.lanes = { x: m + 2, y: L.btn.y - lh - 8, w: w - 2 * m - 4, h: lh, rows: portrait ? 4 : 2 };
    var sy = L.post.y + ph + 6;
    L.stage = { x: 0, y: sy, w: w, h: Math.max(60, L.lanes.y - sy - 6) };
    L.R = Math.min(L.stage.h * 0.28, w * (portrait ? 0.112 : 0.1));
    L.base = L.stage.y + L.stage.h * 0.9;
    L.tootX = w * (portrait ? 0.2 : 0.3); L.plinkX = w * (portrait ? 0.76 : 0.7);
    return L;
  }

  /* ------------------------------ art: Toot the trumpet bird ------------------------------ */
  function brass(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#fff0a0"); g.addColorStop(0.35, "#f5b82e"); g.addColorStop(1, "#b9791a");
    return g;
  }
  function drawToot(c, x, y, R, a) {
    var play = a.play || 0, t = a.t || 0, bob = Math.sin(t * 3.2) * R * 0.02 - play * R * 0.07;
    c.save(); c.translate(x, y + bob);
    var sq = 1 - 0.07 * play;
    /* feet */
    c.fillStyle = "#f08a1f"; c.strokeStyle = INK; c.lineWidth = Math.max(2, R * 0.05);
    ell(c, -R * 0.42, R * 0.98, R * 0.3, R * 0.12); c.fill(); c.stroke();
    ell(c, R * 0.42, R * 0.98, R * 0.3, R * 0.12); c.fill(); c.stroke();
    c.save(); c.scale(1 + 0.04 * play, sq);
    /* body */
    var g = c.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.1);
    g.addColorStop(0, "#fff0a0"); g.addColorStop(0.55, "#ffcf3d"); g.addColorStop(1, "#f0a21a");
    ell(c, 0, 0, R * 1.0, R * 0.96); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2.5, R * 0.06); c.strokeStyle = INK; c.stroke();
    ell(c, 0, R * 0.38, R * 0.62, R * 0.46); c.fillStyle = "rgba(255,255,255,0.45)"; c.fill();
    /* head tuft */
    c.lineCap = "round"; c.strokeStyle = "#f0a21a"; c.lineWidth = Math.max(3, R * 0.1);
    for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * R * 0.1, -R * 0.9); c.quadraticCurveTo(k * R * 0.22, -R * 1.12, k * R * 0.3 + R * 0.04, -R * 1.2); c.stroke(); }
    c.restore();
    /* beret */
    c.save(); c.translate(-R * 0.18, -R * 0.86); c.rotate(-0.22);
    ell(c, 0, 0, R * 0.62, R * 0.26); c.fillStyle = "#d63a3a"; c.fill(); c.lineWidth = Math.max(2, R * 0.05); c.strokeStyle = INK; c.stroke();
    circ(c, R * 0.05, -R * 0.27, R * 0.07); c.fillStyle = "#d63a3a"; c.fill(); c.stroke();
    ell(c, -R * 0.18, -R * 0.06, R * 0.2, R * 0.07, -0.3); c.fillStyle = "rgba(255,255,255,0.35)"; c.fill();
    c.restore();
    /* eyes */
    var blink = (t % 3.6) > 3.48 ? 0.12 : 1;
    [-1, 1].forEach(function (s) {
      var ex = s * R * 0.34, ey = -R * 0.2;
      ell(c, ex, ey, R * 0.2, R * 0.23 * blink); c.fillStyle = "#fff"; c.fill(); c.lineWidth = Math.max(2, R * 0.045); c.strokeStyle = INK; c.stroke();
      if (blink > 0.5) {
        circ(c, ex + R * 0.05, ey + R * 0.02, R * 0.1); c.fillStyle = "#2c1a3a"; c.fill();
        circ(c, ex + R * 0.09, ey - R * 0.03, R * 0.035); c.fillStyle = "#fff"; c.fill();
      }
    });
    /* puffed cheeks */
    var pf = 1 + 0.35 * play;
    [-1, 1].forEach(function (s) { circ(c, s * R * 0.56, R * 0.16, R * 0.16 * pf); c.fillStyle = "rgba(255,120,150,0.65)"; c.fill(); });
    /* trumpet: mouthpiece at the beak, bell up and out; the bell lifts when it plays */
    c.save(); c.translate(R * 0.04, R * 0.2); c.rotate(-0.1 - 0.2 * play);
    var th = Math.max(3, R * 0.13);
    c.lineCap = "round"; c.lineJoin = "round";
    function pipe(draw, w) {
      c.beginPath(); draw(); c.lineWidth = w + Math.max(3, R * 0.06); c.strokeStyle = INK; c.stroke();
      c.beginPath(); draw(); c.lineWidth = w; c.strokeStyle = brass(c, 0, -R * 0.1, 0, R * 0.2); c.stroke();
    }
    pipe(function () { c.moveTo(0, 0); c.lineTo(R * 1.75, 0); }, th);
    pipe(function () { c.moveTo(R * 0.55, 0); c.lineTo(R * 0.55, R * 0.36); c.lineTo(R * 1.5, R * 0.36); c.lineTo(R * 1.5, 0); }, th * 0.8);
    /* valves: they press down in turn */
    var vv = a.valve || 0;
    for (var v = 0; v < 3; v++) {
      var vx = R * (0.82 + v * 0.22), dn = play > 0.3 && ((vv >> v) & 1) ? R * 0.07 : 0;
      rr(c, vx - R * 0.045, -R * 0.26 + dn, R * 0.09, R * 0.2, R * 0.03); c.fillStyle = "#e9ecf2"; c.fill(); c.lineWidth = Math.max(1.5, R * 0.035); c.strokeStyle = INK; c.stroke();
      circ(c, vx, -R * 0.28 + dn, R * 0.07); c.fillStyle = "#4b5fe0"; c.fill(); c.stroke();
    }
    /* bell */
    c.beginPath(); c.moveTo(R * 1.7, -R * 0.08); c.quadraticCurveTo(R * 2.15, -R * 0.12, R * 2.42, -R * 0.62);
    c.lineTo(R * 2.42, R * 0.62); c.quadraticCurveTo(R * 2.15, R * 0.12, R * 1.7, R * 0.08); c.closePath();
    c.fillStyle = brass(c, R * 1.7, -R * 0.6, R * 2.4, R * 0.6); c.fill(); c.lineWidth = Math.max(2.5, R * 0.06); c.strokeStyle = INK; c.stroke();
    ell(c, R * 2.42, 0, R * 0.12, R * 0.62); c.fillStyle = "#6b3a12"; c.fill(); c.stroke();
    if (play > 0.05) { ell(c, R * 2.42, 0, R * 0.12, R * 0.62); c.fillStyle = "rgba(255,240,160," + (0.7 * play) + ")"; c.fill(); }
    c.restore();
    /* wings (arms) holding it */
    c.fillStyle = "#f5b82e"; c.strokeStyle = INK; c.lineWidth = Math.max(2, R * 0.05);
    ell(c, R * 0.72, R * 0.42, R * 0.2, R * 0.3, -0.5); c.fill(); c.stroke();
    ell(c, -R * 0.82, R * 0.3, R * 0.18, R * 0.3, 0.4); c.fill(); c.stroke();
    c.restore();
  }

  /* ------------------------------ art: Plink the piano bear ------------------------------ */
  var WHITE_PC = [0, 2, 4, 5, 7, 9, 11];
  function keyGeom(kx, ky, kw, kh) {
    var wk = kw / 7, keys = {};
    WHITE_PC.forEach(function (pc, i) { keys[60 + pc] = { x: kx + i * wk, y: ky, w: wk, h: kh, black: false, cx: kx + (i + 0.5) * wk }; });
    [[1, 0.5], [3, 1.5], [6, 3.5], [8, 4.5], [10, 5.5]].forEach(function (q) {
      var cx = kx + (q[1] + 0.5) * wk;
      keys[60 + q[0]] = { x: cx - wk * 0.3, y: ky, w: wk * 0.6, h: kh * 0.6, black: true, cx: cx };
    });
    return keys;
  }
  function drawPlink(c, x, y, R, a) {
    var play = a.play || 0, t = a.t || 0, now = a.now || 0, bob = Math.sin(t * 2.6 + 1) * R * 0.02;
    c.save(); c.translate(x, y + bob);
    /* ears */
    c.lineWidth = Math.max(2.5, R * 0.06); c.strokeStyle = INK;
    [-1, 1].forEach(function (s) {
      circ(c, s * R * 0.7, -R * 0.78, R * 0.3); c.fillStyle = "#8e6bd9"; c.fill(); c.stroke();
      circ(c, s * R * 0.7, -R * 0.78, R * 0.17); c.fillStyle = "#ffb3d6"; c.fill();
    });
    /* body + head */
    var g = c.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.1);
    g.addColorStop(0, "#c9aaff"); g.addColorStop(0.6, "#8e6bd9"); g.addColorStop(1, "#6a47b8");
    ell(c, 0, 0, R * 1.0, R * 0.98); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2.5, R * 0.06); c.strokeStyle = INK; c.stroke();
    /* snout */
    ell(c, 0, R * 0.2, R * 0.44, R * 0.32); c.fillStyle = "#eadcff"; c.fill(); c.lineWidth = Math.max(2, R * 0.04); c.stroke();
    ell(c, 0, R * 0.06, R * 0.12, R * 0.08); c.fillStyle = "#2c1a3a"; c.fill();
    /* mouth: a smile that opens when a chord rings */
    c.beginPath(); c.arc(0, R * 0.2, R * 0.2, 0.2, Math.PI - 0.2); c.strokeStyle = "#2c1a3a"; c.lineWidth = Math.max(2, R * 0.05); c.lineCap = "round"; c.stroke();
    if (play > 0.15) { c.beginPath(); c.arc(0, R * 0.22, R * 0.17, 0.2, Math.PI - 0.2); c.closePath(); c.fillStyle = "#c2335d"; c.fill(); }
    /* eyes */
    var blink = ((t + 1.3) % 4.1) > 3.98 ? 0.12 : 1;
    [-1, 1].forEach(function (s) {
      var ex = s * R * 0.36, ey = -R * 0.28;
      ell(c, ex, ey, R * 0.17, R * 0.2 * blink); c.fillStyle = "#fff"; c.fill(); c.lineWidth = Math.max(2, R * 0.04); c.strokeStyle = INK; c.stroke();
      if (blink > 0.5) { circ(c, ex - R * 0.03, ey + R * 0.03, R * 0.09); c.fillStyle = "#2c1a3a"; c.fill(); circ(c, ex, ey - R * 0.02, R * 0.03); c.fillStyle = "#fff"; c.fill(); }
    });
    /* bow tie */
    c.save(); c.translate(0, R * 0.66);
    [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(0, 0); c.lineTo(s * R * 0.3, -R * 0.14); c.lineTo(s * R * 0.3, R * 0.14); c.closePath(); c.fillStyle = "#e23b2f"; c.fill(); c.lineWidth = Math.max(2, R * 0.04); c.stroke(); });
    circ(c, 0, 0, R * 0.07); c.fillStyle = "#ffd24d"; c.fill(); c.stroke();
    c.restore();
    /* the piano in front: walnut box, white and black keys; the chord's keys glow and the paws press them */
    var kw = R * 2.7, kx = -kw / 2, ky = R * 0.98, kh = R * 0.62;
    rr(c, kx - R * 0.2, ky - R * 0.2, kw + R * 0.4, kh + R * 0.42, R * 0.1); c.fillStyle = "#6b3a1e"; c.fill(); c.lineWidth = Math.max(2.5, R * 0.05); c.strokeStyle = INK; c.stroke();
    rr(c, kx - R * 0.12, ky - R * 0.14, kw + R * 0.24, R * 0.1, R * 0.04); c.fillStyle = "#c98a45"; c.fill();
    var keys = keyGeom(kx, ky, kw, kh), lit = a.lit || [];
    function glow(p) { if (!a.litAt) return 0; return clamp(1 - (now - a.litAt) / 1700, 0, 1) * (lit.indexOf(p) >= 0 ? 1 : 0); }
    Object.keys(keys).map(Number).sort(function (p, q) { return keys[p].black - keys[q].black; }).forEach(function (p) {
      var k = keys[p], gl = glow(p);
      rr(c, k.x, k.y, k.w, k.h, k.w * 0.14);
      if (k.black) c.fillStyle = gl > 0 ? mix("#2b2036", "#ffd24d", gl) : "#2b2036";
      else c.fillStyle = gl > 0 ? mix("#fffaf0", "#ffd24d", gl) : "#fffaf0";
      c.fill(); c.lineWidth = Math.max(1.4, R * 0.03); c.strokeStyle = INK; c.stroke();
      if (gl > 0.2) { c.save(); c.shadowColor = "#ffd24d"; c.shadowBlur = R * 0.3 * gl; rr(c, k.x, k.y, k.w, k.h, k.w * 0.14); c.strokeStyle = "rgba(255,210,77," + gl + ")"; c.lineWidth = 2.5; c.stroke(); c.restore(); }
    });
    /* paws over the lowest and highest glowing keys */
    var lo = 60, hi = 71, any = false;
    if (lit.length) { lo = Math.min.apply(null, lit); hi = Math.max.apply(null, lit); any = true; }
    var press = play * R * 0.1;
    [[any ? keys[lo].cx : kx + kw * 0.3, -1], [any ? keys[hi].cx : kx + kw * 0.7, 1]].forEach(function (q) {
      circ(c, q[0], ky - R * 0.1 + press, R * 0.2); c.fillStyle = "#8e6bd9"; c.fill(); c.lineWidth = Math.max(2, R * 0.045); c.strokeStyle = INK; c.stroke();
      circ(c, q[0] + q[1] * R * 0.04, ky - R * 0.14 + press, R * 0.08); c.fillStyle = "#c9aaff"; c.fill();
    });
    c.restore();
  }

  /* ------------------------------ art: posters and button icons ------------------------------ */
  function iconSaints(c, x, y, s) { /* a marching umbrella over a tiny trumpet bell */
    c.beginPath(); c.arc(x, y - s * 0.1, s * 0.55, Math.PI, 0); c.closePath(); c.fillStyle = "#e23b2f"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(x, y - s * 0.1); c.lineTo(x, y + s * 0.5); c.quadraticCurveTo(x, y + s * 0.62, x - s * 0.15, y + s * 0.55); c.lineWidth = 2.4; c.stroke();
    star5(c, x, y - s * 0.36, s * 0.14, 0); c.fillStyle = "#ffd24d"; c.fill();
  }
  function iconBird(c, x, y, s) {
    ell(c, x, y, s * 0.5, s * 0.4); c.fillStyle = "#1c1a26"; c.fill(); c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,0.55)"; c.stroke();
    c.beginPath(); c.moveTo(x + s * 0.4, y - s * 0.05); c.lineTo(x + s * 0.68, y + s * 0.04); c.lineTo(x + s * 0.4, y + s * 0.12); c.closePath(); c.fillStyle = "#ffb000"; c.fill();
    circ(c, x + s * 0.2, y - s * 0.1, s * 0.07); c.fillStyle = "#fff"; c.fill();
    c.beginPath(); c.moveTo(x - s * 0.45, y); c.lineTo(x - s * 0.75, y - s * 0.2); c.lineTo(x - s * 0.7, y + s * 0.15); c.closePath(); c.fillStyle = "#1c1a26"; c.fill();
  }
  function iconSky(c, x, y, s) {
    circ(c, x + s * 0.2, y - s * 0.2, s * 0.28); c.fillStyle = "#ffd24d"; c.fill();
    c.fillStyle = "#fff";
    circ(c, x - s * 0.2, y + s * 0.12, s * 0.26); c.fill(); circ(c, x + s * 0.12, y + s * 0.05, s * 0.32); c.fill(); circ(c, x + s * 0.4, y + s * 0.18, s * 0.2); c.fill();
    rr(c, x - s * 0.45, y + s * 0.12, s * 0.9, s * 0.26, s * 0.12); c.fill();
  }
  function iconTea(c, x, y, s) {
    c.beginPath(); c.moveTo(x - s * 0.42, y - s * 0.12); c.lineTo(x + s * 0.34, y - s * 0.12); c.quadraticCurveTo(x + s * 0.3, y + s * 0.42, x - s * 0.04, y + s * 0.42); c.quadraticCurveTo(x - s * 0.38, y + s * 0.42, x - s * 0.42, y - s * 0.12);
    c.fillStyle = "#fff8f0"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(x + s * 0.38, y + s * 0.08, s * 0.16, -1.2, 1.4); c.lineWidth = 3; c.stroke();
    c.fillStyle = "#c2335d"; circ(c, x - s * 0.04, y + s * 0.1, s * 0.09); c.fill();
    c.beginPath(); c.moveTo(x - s * 0.1, y - s * 0.22); c.quadraticCurveTo(x - s * 0.2, y - s * 0.38, x - s * 0.08, y - s * 0.5); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2.4; c.stroke();
  }
  function iconCouple(c, x, y, s) { /* two friendly faces and a heart */
    [-1, 1].forEach(function (d) {
      circ(c, x + d * s * 0.3, y + s * 0.1, s * 0.27); c.fillStyle = d < 0 ? "#ffd9a8" : "#f7c58b"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
      circ(c, x + d * s * 0.3 - s * 0.08, y + s * 0.06, s * 0.035); circ(c, x + d * s * 0.3 + s * 0.08, y + s * 0.06, s * 0.035); c.fillStyle = INK; c.fill();
    });
    heart(c, x, y - s * 0.34, s * 0.2); c.fillStyle = "#ff3d6e"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
  }
  function iconSmile(c, x, y, s) { /* a smiling sun */
    c.strokeStyle = "#fff3b0"; c.lineWidth = 2.6; c.lineCap = "round";
    for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42); c.lineTo(x + Math.cos(a) * s * 0.58, y + Math.sin(a) * s * 0.58); c.stroke(); }
    circ(c, x, y, s * 0.36); c.fillStyle = "#ffd23f"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    circ(c, x - s * 0.12, y - s * 0.08, s * 0.045); circ(c, x + s * 0.12, y - s * 0.08, s * 0.045); c.fillStyle = INK; c.fill();
    c.beginPath(); c.arc(x, y + s * 0.02, s * 0.2, 0.25, Math.PI - 0.25); c.lineWidth = 2.4; c.stroke();
  }
  function iconWords(c, x, y, s) { /* three little word bubbles */
    [["#fff", -0.3, 0.2], ["#ffe27a", 0.02, -0.12], ["#bfe3ff", 0.34, 0.2]].forEach(function (b) {
      var bx = x + b[1] * s, by = y + b[2] * s;
      rr(c, bx - s * 0.2, by - s * 0.14, s * 0.4, s * 0.28, s * 0.12); c.fillStyle = b[0]; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(bx - s * 0.08, by + s * 0.14); c.lineTo(bx - s * 0.14, by + s * 0.26); c.lineTo(bx + s * 0.04, by + s * 0.14); c.closePath(); c.fillStyle = b[0]; c.fill(); c.stroke();
      c.fillStyle = INK; for (var k = -1; k <= 1; k++) { circ(c, bx + k * s * 0.09, by, s * 0.028); c.fill(); }
    });
  }
  function iconThought(c, x, y, s) { /* a thought cloud with a question mark */
    c.fillStyle = "#fff";
    circ(c, x - s * 0.22, y - s * 0.05, s * 0.2); c.fill(); circ(c, x + s * 0.02, y - s * 0.18, s * 0.26); c.fill(); circ(c, x + s * 0.26, y - s * 0.02, s * 0.2); c.fill();
    rr(c, x - s * 0.4, y - s * 0.08, s * 0.8, s * 0.26, s * 0.12); c.fill();
    circ(c, x - s * 0.26, y + s * 0.34, s * 0.07); c.fill(); circ(c, x - s * 0.38, y + s * 0.5, s * 0.04); c.fill();
    text(c, "?", x, y - s * 0.02, s * 0.5, "#1d4e89", null);
  }
  function iconHat(c, x, y, s) { /* a top hat with a ribbon */
    ell(c, x, y + s * 0.3, s * 0.52, s * 0.14); c.fillStyle = "#241a3a"; c.fill(); c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,0.6)"; c.stroke();
    rr(c, x - s * 0.3, y - s * 0.34, s * 0.6, s * 0.66, s * 0.06); c.fillStyle = "#241a3a"; c.fill(); c.stroke();
    c.fillStyle = "#ff4d6a"; c.fillRect(x - s * 0.3, y + s * 0.1, s * 0.6, s * 0.14);
  }
  function iconLove(c, x, y, s) { /* a heart with a question mark */
    heart(c, x, y - s * 0.08, s * 0.42); c.fillStyle = "#ff3d6e"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    text(c, "?", x, y - s * 0.06, s * 0.46, "#fff", INK);
  }
  function iconDrum(c, x, y, s) { /* a snare drum and two sticks */
    c.strokeStyle = "#f3d9a4"; c.lineWidth = 3; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - s * 0.1, y - s * 0.1); c.lineTo(x - s * 0.5, y - s * 0.5); c.moveTo(x + s * 0.1, y - s * 0.1); c.lineTo(x + s * 0.5, y - s * 0.5); c.stroke();
    rr(c, x - s * 0.42, y - s * 0.06, s * 0.84, s * 0.46, s * 0.05); c.fillStyle = "#ffe9a8"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    ell(c, x, y - s * 0.06, s * 0.42, s * 0.12); c.fillStyle = "#fffdf4"; c.fill(); c.stroke();
    c.fillStyle = "#e23b2f"; for (var k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x - s * 0.42 + s * 0.21 * k, y + s * 0.4); c.lineTo(x - s * 0.315 + s * 0.21 * k, y + s * 0.02); c.lineTo(x - s * 0.21 + s * 0.21 * k, y + s * 0.4); c.closePath(); c.fill(); }
  }
  function iconPeach(c, x, y, s) { /* a Georgia peach */
    circ(c, x - s * 0.1, y + s * 0.08, s * 0.34); c.fillStyle = "#ffb07a"; c.fill();
    circ(c, x + s * 0.12, y + s * 0.08, s * 0.34); c.fillStyle = "#ff9a6a"; c.fill();
    c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.arc(x - s * 0.1, y + s * 0.08, s * 0.34, 0.9, 5.4); c.stroke(); c.beginPath(); c.arc(x + s * 0.12, y + s * 0.08, s * 0.34, -2.2, 2.2); c.stroke();
    ell(c, x + s * 0.18, y - s * 0.32, s * 0.2, s * 0.09, -0.5); c.fillStyle = "#4caf50"; c.fill(); c.lineWidth = 1.8; c.stroke();
  }
  var ICON = [iconSaints, iconBird, iconSky, iconTea, iconCouple, iconSmile, iconWords, iconThought, iconHat, iconLove, iconDrum, iconPeach];

  function iconAct(c, act, x, y, s, col) {
    c.save(); c.lineJoin = "round"; c.lineCap = "round";
    if (act === "tune" || act === "both") { /* a tiny trumpet */
      var ox = act === "both" ? -s * 0.34 : 0;
      c.strokeStyle = col; c.lineWidth = Math.max(2.5, s * 0.1);
      c.beginPath(); c.moveTo(x + ox - s * 0.36, y + s * 0.02); c.lineTo(x + ox + s * 0.18, y + s * 0.02); c.stroke();
      c.beginPath(); c.moveTo(x + ox + s * 0.1, y + s * 0.02); c.lineTo(x + ox + s * 0.34, y - s * 0.22); c.lineTo(x + ox + s * 0.34, y + s * 0.26); c.closePath(); c.fillStyle = col; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x + ox - s * 0.12, y + s * 0.02); c.lineTo(x + ox - s * 0.12, y + s * 0.22); c.lineTo(x + ox + s * 0.1, y + s * 0.22); c.stroke();
    }
    if (act === "chords" || act === "both") { /* a tiny keyboard */
      var kx = act === "both" ? x + s * 0.06 : x - s * 0.4, kw = act === "both" ? s * 0.68 : s * 0.8, kh = s * 0.5;
      rr(c, kx, y - kh / 2, kw, kh, s * 0.06); c.fillStyle = col; c.fill();
      c.fillStyle = "rgba(24,12,40,0.9)";
      for (var k = 1; k < 4; k++) { rr(c, kx + kw * k / 4 - kw * 0.05, y - kh / 2, kw * 0.1, kh * 0.6, 1.5); c.fill(); }
    }
    if (act === "band") { c.beginPath(); c.moveTo(x - s * 0.22, y - s * 0.34); c.lineTo(x + s * 0.4, y); c.lineTo(x - s * 0.22, y + s * 0.34); c.closePath(); c.fillStyle = col; c.fill(); }
    c.restore();
  }

  /* ------------------------------ the game ------------------------------ */
  function create(canvas, cb) {
    var data = window.JAZZ_DATA || [], songs = data.map(function (s) { s.cols = columns(s); s.plan = plan(s); return s; });
    var ctx = canvas.getContext("2d"), dpr = 1;
    var st = {
      running: false, raf: 0, last: 0, w: 0, h: 0, L: null, bg: null,
      song: 0, page: 0, act: "tune", pos: 0, melOn: [], chOn: [], done: songs.map(function () { return {}; }),
      trans: null, sched: [], hints: { tune: 0, chords: 0, both: 0, band: 0 }, lastAct: 0, begun: 0,
      toot: { play: 0, valve: 0, note: 0 }, plink: { play: 0, lit: [], litAt: 0, name: "" },
      bubbles: [], parts: [], conf: [], band: null, steps: 0, bandsPlayed: 0, rects: {},
      auto: false, autoPlays: 0
    };
    function song() { return songs[st.song]; }

    function rebuild() {
      var w = canvas.clientWidth || 360, h = canvas.clientHeight || 640;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.w = w; st.h = h; st.L = layout(w, h);
      st.bg = buildBg(st.L, dpr);
    }

    /* the club: art-deco wall, velvet curtains, marquee bulbs and a wooden stage, drawn once per size */
    function buildBg(L, d) {
      var o = mk(L.w, L.h, d), c = o.x, i, r = rng(77);
      var g = c.createLinearGradient(0, 0, 0, L.h);
      g.addColorStop(0, "#1c1245"); g.addColorStop(0.55, "#2b1859"); g.addColorStop(1, "#150c33");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.h);
      /* deco wallpaper: little gold diamonds and fan arcs */
      c.strokeStyle = "rgba(255,210,120,0.09)"; c.lineWidth = 1.5;
      var s = clamp(L.w / 14, 26, 56);
      for (var yy = L.stage.y - s; yy < L.base; yy += s) for (var xx = -s * 0.5; xx < L.w + s; xx += s) {
        c.beginPath(); c.moveTo(xx, yy - s * 0.32); c.lineTo(xx + s * 0.32, yy); c.lineTo(xx, yy + s * 0.32); c.lineTo(xx - s * 0.32, yy); c.closePath(); c.stroke();
        c.beginPath(); c.arc(xx + s * 0.5, yy + s * 0.5, s * 0.22, Math.PI, 0); c.stroke();
      }
      /* stage floor */
      var fy = L.base - L.R * 0.12, fg = c.createLinearGradient(0, fy, 0, L.lanes.y);
      fg.addColorStop(0, "#8a5230"); fg.addColorStop(1, "#4a2a18");
      c.fillStyle = fg; c.fillRect(0, fy, L.w, L.lanes.y - fy);
      c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 1.5;
      for (i = 0; i < 12; i++) { var px = (i / 12) * L.w; c.beginPath(); c.moveTo(L.w / 2 + (px - L.w / 2) * 0.4, fy); c.lineTo(px * 1.0 + (px - L.w / 2) * 0.2, L.lanes.y); c.stroke(); }
      c.fillStyle = "#ffcf5a"; c.fillRect(0, fy - 3, L.w, 4);
      /* velvet curtains at both sides with folds */
      var cw = clamp(L.w * 0.07, 18, 60);
      [0, 1].forEach(function (side) {
        var x0 = side ? L.w - cw : 0, cg = c.createLinearGradient(x0, 0, x0 + cw, 0);
        cg.addColorStop(0, side ? "#a3262f" : "#7d1a24"); cg.addColorStop(0.5, "#d4414d"); cg.addColorStop(1, side ? "#7d1a24" : "#a3262f");
        c.fillStyle = cg; c.beginPath(); c.moveTo(x0, L.stage.y - 4);
        c.lineTo(x0 + cw, L.stage.y - 4); c.quadraticCurveTo(x0 + (side ? cw * 0.2 : cw * 0.8), (L.stage.y + fy) / 2, x0 + (side ? cw * 0.4 : cw * 0.6), fy); c.lineTo(x0 + (side ? 0 : 0), fy); c.closePath(); c.fill();
        c.strokeStyle = "rgba(60,0,10,0.35)"; c.lineWidth = 2;
        for (var f = 1; f < 4; f++) { c.beginPath(); c.moveTo(x0 + cw * f / 4, L.stage.y); c.lineTo(x0 + cw * f / 4 + (side ? -cw * 0.1 : cw * 0.1), fy); c.stroke(); }
      });
      /* lane panels */
      var P = L.lanes;
      rr(c, P.x, P.y, P.w, P.h, 16); c.fillStyle = "rgba(10,5,30,0.62)"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "rgba(255,210,120,0.4)"; c.stroke();
      return o.c;
    }

    /* positions of the columns inside the lane panel */
    function lanePos() {
      var L = st.L, P = L.lanes, s = song(), rows = P.rows, rowBeats = BAR_BEATS / rows, lead = (s.len || BAR_BEATS) - BAR_BEATS, i;
      var perRow = [], maxc = 1;
      for (i = 0; i < rows; i++) perRow.push(0);
      s.cols.forEach(function (col) { var r = col.b < lead + rowBeats ? 0 : Math.min(rows - 1, 1 + Math.floor((col.b - lead - rowBeats) / rowBeats)); col.row = r; col.idx = perRow[r]++; });
      perRow.forEach(function (n) { if (n > maxc) maxc = n; });
      var padX = 12, cw = (P.w - 2 * padX) / maxc, rh = (P.h - 8) / rows;
      var melH = rh * 0.6, chH = rh * 0.34;
      var rb = Math.min(cw * 0.44, melH * 0.46, 24);
      s.cols.forEach(function (col) {
        col.x = P.x + padX + (col.idx + 0.5) * cw;
        col.rowTop = P.y + 4 + col.row * rh;
      });
      return { cw: cw, rh: rh, melH: melH, chH: chH, rb: rb, padX: padX, rowBeats: rowBeats };
    }

    /* ---------- actions ---------- */
    function later(ms, fn) { st.sched.push({ at: performance.now() + ms, fn: fn }); }
    function clearSched() { st.sched = []; st.trans = null; }
    function resetPass() { st.melOn = song().notes.map(function () { return 0; }); st.chOn = song().chords.map(function () { return 0; }); }
    function say(key) { if (cb.say) cb.say(key); }
    function goAct(act, voice) {
      st.auto = false;
      clearSched();
      if (cb.stop) cb.stop();
      st.band = null; st.bubbles = [];
      st.act = act; st.pos = 0; st.lastAct = performance.now();
      resetPass();
      if (voice) say(ACT_VOICE[act]);
    }
    function selectSong(i, voice) {
      st.auto = false;
      st.song = (i + songs.length) % songs.length;
      st.page = Math.floor(st.song / PAGE);
      goAct("tune", voice);
      if (cb.song) cb.song(st.song);
    }
    function nextAct(a) { return ACTS[ACTS.indexOf(a) + 1]; }
    function complete(a) {
      st.done[st.song][a] = true;
      var nx = nextAct(a);
      st.trans = { next: nx };
      later(700, function () { if (st.trans && cb.cheer) cb.cheer(); confetti(0.5); });
      later(2000, function () {
        if (!st.trans) return;
        if (nx === "band") { st.trans = { next: "band", said: true }; say("band-time"); later(1700, function () { if (st.trans) bandStart(); }); }
        else goAct(nx, true);
      });
    }
    /* Play / Stop button (jj: play each song through): the band plays the current song from its start,
       and Stop halts it, keeping the same song ready to tap. */
    function stopAuto() {
      clearSched();
      if (cb.stop) cb.stop();
      st.auto = false;
      st.band = null; st.bubbles = [];
      st.act = "tune"; st.pos = 0; st.lastAct = performance.now();
      resetPass();
    }
    function toggleAuto() {
      if (st.auto && st.act === "band" && st.band && !st.band.done) { stopAuto(); return "stop"; }
      st.auto = true; st.autoPlays += 1;
      bandStart();
      return "play";
    }
    function autoPlaying() { return !!(st.auto && st.act === "band" && st.band && !st.band.done); }

    function bandStart() {
      clearSched();
      if (cb.stop) cb.stop();
      st.act = "band"; st.pos = 0; st.lastAct = performance.now(); resetPass();
      var p = song().plan, delay = 100;
      st.band = { t0: performance.now() + delay, plan: p, n: 0, c: 0, done: false };
      if (cb.band) cb.band(p, delay, st.song);
    }
    function bandDone() {
      st.band.done = true; st.done[st.song].band = true; st.bandsPlayed += 1;
      if (st.auto) {   // Play-through finished: cheer, then stay on this song ready to tap or play again
        st.auto = false;
        confetti(1);
        if (cb.cheer) cb.cheer(null);
        st.trans = { next: "stay" };
        later(2200, function () { if (st.trans) goAct("tune", false); });
        return;
      }
      var last = st.song === songs.length - 1;
      confetti(1);
      if (cb.cheer) cb.cheer(last ? "The End!" : null);
      st.trans = { next: "song" };
      later(last ? 3200 : 2600, function () { if (st.trans) selectSong(st.song + 1, true); });
    }
    function melHit(i, vis) {
      var n = song().notes[i], now = performance.now(), L = st.L;
      st.melOn[i] = now; st.toot.play = 1; st.toot.valve = (n[0] * 5) % 8; st.toot.note = n[0]; st.toot.at = now;
      var col = noteColor(n[0]) || "#6b3a1e";
      var bx = L.tootX + L.R * 2.3, by = L.base - L.R * 1.05 + L.R * 0.05;
      st.bubbles.push({ x: bx, y: by, label: n[3], col: col, t0: now, vx: (Math.random() - 0.5) * 24, black: !noteColor(n[0]) });
      for (var k = 0; k < 4; k++) st.parts.push({ x: bx, y: by, vx: 60 + Math.random() * 120, vy: -90 - Math.random() * 120, life: 0, max: 0.8 + Math.random() * 0.4, col: col, s: 4 + Math.random() * 4, star: k % 2 === 0, r: Math.random() * 3 });
    }
    function chHit(i) {
      var c = song().chords[i], now = performance.now();
      st.chOn[i] = now; st.plink.play = 1; st.plink.lit = c[3].slice(); st.plink.litAt = now; st.plink.name = c[2]; st.plink.at = now;
      var L = st.L;
      for (var k = 0; k < 5; k++) st.parts.push({ x: L.plinkX + (Math.random() - 0.5) * L.R * 2, y: L.base - L.R * 1.4, vx: (Math.random() - 0.5) * 160, vy: -80 - Math.random() * 120, life: 0, max: 0.8 + Math.random() * 0.4, col: "#ffd24d", s: 4 + Math.random() * 4, star: k % 2 === 0, r: Math.random() * 3 });
    }
    function confetti(f) {
      var L = st.L, cols = COL.concat(["#ffd24d", "#ffffff"]);
      for (var k = 0; k < 46 * f; k++) st.conf.push({ x: Math.random() * L.w, y: -10 - Math.random() * L.h * 0.3, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 140, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, col: cols[k % cols.length], s: 5 + Math.random() * 5, life: 0 });
    }
    function doStep() {
      var s = song(), a = st.act;
      st.steps += 1;
      if (a === "tune") {
        var i = st.pos, n = s.notes[i]; melHit(i);
        /* v7y (jj: every song has both melody and chords): the chord sounding at this melody note plays under it */
        var ct = -1, kt;
        for (kt = 0; kt < s.chords.length; kt++) { if (s.chords[kt][0] <= n[1] + 1e-6) ct = kt; else break; }
        if (ct < 0 && s.chords.length) ct = 0;
        var tch = null;
        if (ct >= 0) { chHit(ct); tch = { i: ct, name: s.chords[ct][2], tones: s.chords[ct][3] }; }
        if (cb.play) cb.play({ kind: "tune", mel: { i: i, p: n[0] }, chord: tch });
        st.pos += 1; if (st.pos >= s.notes.length) complete("tune");
      } else if (a === "chords") {
        var j = st.pos, c = s.chords[j]; chHit(j);
        /* v7y: the melody note at (or just before) this chord plays with it */
        var mi = -1, km;
        for (km = 0; km < s.notes.length; km++) { if (s.notes[km][1] <= c[0] + 1e-6) mi = km; else break; }
        if (mi < 0 && s.notes.length) mi = 0;
        var cm = null;
        if (mi >= 0) { melHit(mi); cm = { i: mi, p: s.notes[mi][0] }; }
        if (cb.play) cb.play({ kind: "chords", mel: cm, chord: { i: j, name: c[2], tones: c[3] } });
        st.pos += 1; if (st.pos >= s.chords.length) complete("chords");
      } else if (a === "both") {
        var col = s.cols[st.pos], m = null, ch = null;
        if (col.mel >= 0) { melHit(col.mel); m = { i: col.mel, p: s.notes[col.mel][0] }; }
        if (col.ch >= 0) { var cc = s.chords[col.ch]; chHit(col.ch); ch = { i: col.ch, name: cc[2], tones: cc[3] }; }
        if (cb.play) cb.play({ kind: "both", mel: m, chord: ch });
        st.pos += 1; if (st.pos >= s.cols.length) complete("both");
      }
    }
    /* a tap anywhere that is not a button: the next thing happens at once */
    function step() {
      var now = performance.now();
      st.lastAct = now;
      if (st.act === "band" && st.band) {
        if (now < st.band.t0 + 450) return;
        if (cb.stop) cb.stop();
        clearSched(); selectSong(st.song + 1, false);
        return;
      }
      if (st.trans) {
        var nx = st.trans.next; clearSched();
        if (nx === "song") { selectSong(st.song + 1, false); doStep(); return; }
        if (nx === "band") { bandStart(); return; }
        if (nx === "stay") { goAct("tune", false); return; }
        goAct(nx, false); doStep(); return;
      }
      doStep();
    }
    function down(x, y) {
      var r = st.rects, k;
      st.lastAct = performance.now();
      var pm = r.postmore;
      if (pm && songs.length > PAGE && x >= pm.x && x <= pm.x + pm.w && y >= pm.y && y <= pm.y + pm.h) {
        selectSong(((st.page + 1) % Math.ceil(songs.length / PAGE)) * PAGE, true); st.lastAct = performance.now(); return "postmore";
      }
      for (k = 0; k < songs.length; k++) { var p = r["post" + k]; if (p && x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) { selectSong(k, k !== st.song); st.lastAct = performance.now(); return "post" + k; } }
      var pb = r.play;
      if (pb && Math.hypot(x - pb.x, y - pb.y) <= pb.r + 6) { st.lastAct = performance.now(); return "play:" + toggleAuto(); }
      for (k = 0; k < ACTS.length; k++) {
        var b = r["btn" + ACTS[k]];
        if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          if (ACTS[k] === "band") bandStart(); else goAct(ACTS[k], false);
          return "btn" + ACTS[k];
        }
      }
      step();
      return "stage";
    }

    /* ---------- drawing ---------- */
    function drawLanes(c, now) {
      var L = st.L, P = L.lanes, s = song(), lp = lanePos(), i;
      var melAct = st.act === "tune" || st.act === "both" || st.act === "band";
      var chAct = st.act === "chords" || st.act === "both" || st.act === "band";
      var nextMel = -1, nextCh = -1;
      if (st.act === "tune" && st.pos < s.notes.length) nextMel = st.pos;
      if (st.act === "chords" && st.pos < s.chords.length) nextCh = st.pos;
      if (st.act === "both" && st.pos < s.cols.length) { nextMel = s.cols[st.pos].mel; nextCh = s.cols[st.pos].ch; }
      var pulse = 0.5 + 0.5 * Math.sin(now / 1000 * 6);
      for (var r = 0; r < P.rows; r++) {
        var rowTop = P.y + 4 + r * lp.rh;
        rr(c, P.x + 6, rowTop + 1, P.w - 12, lp.melH - 1, 10); c.fillStyle = melAct ? "rgba(120,190,255,0.16)" : "rgba(120,190,255,0.06)"; c.fill();
        rr(c, P.x + 6, rowTop + lp.melH + 3, P.w - 12, lp.chH, 8); c.fillStyle = chAct ? "rgba(255,210,110,0.18)" : "rgba(255,210,110,0.06)"; c.fill();
      }
      /* chord cards */
      for (i = 0; i < s.chords.length; i++) {
        var ch = s.chords[i], col = null, j;
        for (j = 0; j < s.cols.length; j++) if (s.cols[j].ch === i) { col = s.cols[j]; break; }
        if (!col) continue;
        var x0 = col.x - lp.cw / 2 + 2, x1 = P.x + P.w - 10;
        for (j = 0; j < s.cols.length; j++) if (s.cols[j].ch > i && s.cols[j].row === col.row) { x1 = s.cols[j].x - lp.cw / 2 - 2; break; }
        var y0 = col.rowTop + lp.melH + 3, kind = chordKind(ch[2]), on = st.chOn[i], age = on ? (now - on) / 1000 : 9;
        var alpha = chAct ? (on ? 1 : (nextCh === i ? 1 : 0.62)) : 0.28;
        var sc = nextCh === i ? 1 + 0.05 * pulse : 1;
        c.save(); c.globalAlpha = alpha; c.translate((x0 + x1) / 2, y0 + lp.chH / 2); c.scale(sc, sc);
        var cwid = Math.max(14, x1 - x0), chh = lp.chH;
        if (on && age < 1.6) { c.shadowColor = kind.fill; c.shadowBlur = 16 * (1 - age / 1.6); }
        rr(c, -cwid / 2, -chh / 2, cwid, chh, Math.min(10, chh * 0.4)); c.fillStyle = on ? kind.fill : mix(kind.fill, "#1a1030", 0.38); c.fill();
        c.shadowBlur = 0; c.lineWidth = nextCh === i ? 3 : 2; c.strokeStyle = nextCh === i ? "#fff" : INK; c.stroke();
        fitText(c, ch[2], 0, 1, cwid - 8, Math.min(chh * 0.62, 20), on ? kind.ink : "#fff", on ? null : INK, 8);
        c.restore();
      }
      /* melody balls */
      for (i = 0; i < s.notes.length; i++) {
        var n = s.notes[i], cl = null;
        for (var q = 0; q < s.cols.length; q++) if (s.cols[q].mel === i) { cl = s.cols[q]; break; }
        if (!cl) continue;
        var by = cl.rowTop + 2 + lp.rb + (71 - n[0]) / 11 * (lp.melH - 4 - 2 * lp.rb), onT = st.melOn[i], ag = onT ? (now - onT) / 1000 : 9;
        var al = melAct ? (onT ? 1 : (nextMel === i ? 1 : 0.62)) : 0.26;
        var bs = nextMel === i ? 1 + 0.12 * pulse : (onT && ag < 0.35 ? 1 + 0.3 * Math.sin(ag / 0.35 * Math.PI) : 1);
        drawBall(c, cl.x, by, lp.rb * bs, n[0], n[3], n[4], al, onT ? 1 : 0, nextMel === i);
      }
    }
    function chordKind(name) {
      if (/m7♭5|dim/.test(name)) return { fill: "#d9a5ff", ink: "#2c1050" };
      if (/^[A-G][♯♭]?m/.test(name)) return { fill: "#8fc2ff", ink: "#10264a" };
      if (/maj7|6$/.test(name)) return { fill: "#ffd966", ink: "#4a3000" };
      return { fill: "#ffa763", ink: "#4a1f00" };
    }
    function drawBall(c, x, y, r, p, label, low, alpha, lit, next) {
      var col = noteColor(p), black = !col; col = col || "#5a3326";
      c.save(); c.globalAlpha = alpha;
      if (lit) { c.shadowColor = black ? "#ffd24d" : col; c.shadowBlur = r * 0.9; }
      circ(c, x, y, r);
      var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
      g.addColorStop(0, mix(col, "#ffffff", 0.45)); g.addColorStop(0.6, col); g.addColorStop(1, mix(col, "#000000", 0.28));
      c.fillStyle = lit || next || alpha > 0.5 ? g : mix(col, "#1a1030", 0.35); c.fill(); c.shadowBlur = 0;
      c.lineWidth = Math.max(2, r * 0.14); c.strokeStyle = next ? "#fff" : INK; c.stroke();
      if (black) { circ(c, x, y, r * 0.86); c.lineWidth = Math.max(1.2, r * 0.07); c.strokeStyle = "#ffd24d"; c.stroke(); }
      var fs = label.length > 1 ? r * 0.92 : r * 1.12;
      text(c, label, x, y + r * 0.04, fs, "#fff", INK);
      if (low) { circ(c, x, y + r * 0.74, Math.max(1.6, r * 0.1)); c.fillStyle = "#fff"; c.fill(); }
      c.restore();
    }
    function drawPosters(c, now) {
      var L = st.L, P = L.post, n = songs.length, paged = n > PAGE, slots = Math.min(n, PAGE), aw = paged ? (L.portrait ? 38 : 54) : 0;
      var pw = (P.w - aw - (paged ? P.gap : 0) - P.gap * (slots - 1)) / slots, k, first = st.page * PAGE, last = Math.min(n, first + PAGE);
      for (k = 0; k < n; k++) delete st.rects["post" + k];
      for (k = first; k < last; k++) {
        var x = P.x + (k - first) * (pw + P.gap), sel = k === st.song, y = P.y - (sel ? 0 : -3), h = P.h - (sel ? 0 : 3);
        st.rects["post" + k] = { x: x, y: P.y, w: pw, h: P.h };
        c.save();
        if (sel) { c.shadowColor = "#ffd24d"; c.shadowBlur = 14; }
        rr(c, x, y, pw, h, 14);
        var g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, POSTER[k][0]); g.addColorStop(1, POSTER[k][1]);
        c.fillStyle = g; c.globalAlpha = sel ? 1 : 0.8; c.fill(); c.shadowBlur = 0;
        c.lineWidth = sel ? 4 : 2.5; c.strokeStyle = sel ? "#ffe27a" : "rgba(24,12,40,0.7)"; c.stroke();
        c.restore();
        var done = st.done[k], cnt = (done.tune ? 1 : 0) + (done.chords ? 1 : 0) + (done.both ? 1 : 0) + (done.band ? 1 : 0);
        if (L.portrait) {
          var isz2 = h * 0.4;
          c.save(); c.globalAlpha = sel ? 1 : 0.85; ICON[k](c, x + pw * 0.5, y + h * 0.3, isz2); c.restore();
          fitText(c, songs[k].short, x + pw * 0.5, y + h * 0.64, pw - 6, 13, "#fff", INK, 8);
          fitText(c, songs[k].year, x + pw * 0.5, y + h * 0.88, pw - 10, 10, "rgba(255,255,255,0.88)", INK, 8);
        } else {
          var isz = Math.min(h * 0.46, pw * 0.3);
          c.save(); c.globalAlpha = sel ? 1 : 0.85; ICON[k](c, x + pw * 0.2, y + h * 0.42, isz); c.restore();
          fitText(c, songs[k].short, x + pw * 0.6, y + h * 0.36, pw * 0.5, Math.min(h * 0.3, 17), "#fff", INK, 8);
          fitText(c, songs[k].year, x + pw * 0.6, y + h * 0.7, pw * 0.5, Math.min(h * 0.24, 13), "rgba(255,255,255,0.88)", INK, 8);
        }
        if (cnt === 4) { star5(c, x + pw - 12, y + 12, 9, 0); c.fillStyle = "#ffd24d"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
      }
      if (paged) { /* the arrow tab: the next four songs, with a dot for each page */
        var ax = P.x + P.w - aw, pages = Math.ceil(n / PAGE), pu = 0.5 + 0.5 * Math.sin(now / 1000 * 4);
        st.rects.postmore = { x: ax, y: P.y, w: aw, h: P.h };
        c.save();
        rr(c, ax, P.y, aw, P.h, 14);
        var ag = c.createLinearGradient(ax, P.y, ax, P.y + P.h); ag.addColorStop(0, "#5a46b8"); ag.addColorStop(1, "#2a1d68");
        c.fillStyle = ag; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "rgba(255,226,122,0.75)"; c.stroke();
        var cx = ax + aw / 2, cy = P.y + P.h * 0.4, sz = Math.min(aw * 0.26, 13) * (1 + pu * 0.12);
        c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = Math.max(4, sz * 0.5); c.strokeStyle = "#ffe27a";
        c.beginPath(); c.moveTo(cx - sz * 0.45, cy - sz); c.lineTo(cx + sz * 0.55, cy); c.lineTo(cx - sz * 0.45, cy + sz); c.stroke();
        for (var d = 0; d < pages; d++) { circ(c, cx + (d - (pages - 1) / 2) * 11, P.y + P.h * 0.82, d === st.page ? 4 : 3); c.fillStyle = d === st.page ? "#ffe27a" : "rgba(255,255,255,0.45)"; c.fill(); }
        c.restore();
      }
    }
    function drawButtons(c, now) {
      var L = st.L, B = L.btn, n = ACTS.length, bw = (B.w - B.gap * (n - 1)) / n, k, labels = { tune: "TUNE", chords: "CHORDS", both: "BOTH", band: "BAND" };
      for (k = 0; k < n; k++) {
        var a = ACTS[k], x = B.x + k * (bw + B.gap), on = st.act === a, done = st.done[st.song][a];
        st.rects["btn" + a] = { x: x, y: B.y, w: bw, h: B.h };
        c.save();
        if (on) { c.shadowColor = "#ffd24d"; c.shadowBlur = 14; }
        rr(c, x, B.y, bw, B.h, 18);
        var g = c.createLinearGradient(x, B.y, x, B.y + B.h);
        if (on) { g.addColorStop(0, "#ffe27a"); g.addColorStop(1, "#e8a21a"); } else { g.addColorStop(0, "#4a3585"); g.addColorStop(1, "#2a1b55"); }
        c.fillStyle = g; c.fill(); c.shadowBlur = 0; c.lineWidth = on ? 4 : 2.5; c.strokeStyle = on ? "#fff3b0" : "rgba(255,210,120,0.55)"; c.stroke();
        c.restore();
        var ic = on ? "#3a1c00" : "#ffe27a", portrait = L.portrait, isz = Math.min(B.h * 0.5, bw * 0.34);
        iconAct(c, a, x + bw / 2, B.y + B.h * (portrait ? 0.38 : 0.4), isz, ic);
        fitText(c, labels[a], x + bw / 2, B.y + B.h * 0.8, bw - 10, Math.min(B.h * 0.2, 15), on ? "#3a1c00" : "#fff3d0", null, 8);
        if (done) { star5(c, x + bw - 13, B.y + 13, 9, 0); c.fillStyle = "#ffd24d"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
      }
    }
    function drawStage(c, now, t, dt) {
      var L = st.L, R = L.R, s = song(), tp = st.toot, pl = st.plink;
      tp.play = Math.max(0, tp.play - dt * 3.2); pl.play = Math.max(0, pl.play - dt * 2.4);
      /* spotlights: the friend whose turn it is shines brighter */
      var tuneOn = st.act === "tune" || st.act === "both" || st.act === "band", chOn = st.act === "chords" || st.act === "both" || st.act === "band";
      c.save(); c.globalCompositeOperation = "lighter";
      [[L.tootX, tuneOn], [L.plinkX, chOn]].forEach(function (q) {
        var a = q[1] ? 0.34 : 0.1, topW = R * 0.5, botW = R * 2.3, y0 = L.stage.y, y1 = L.base + R * 0.1;
        var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba(255,244,200," + a + ")"); g.addColorStop(1, "rgba(255,230,160," + a * 0.35 + ")");
        c.fillStyle = g; c.beginPath(); c.moveTo(q[0] - topW, y0); c.lineTo(q[0] + topW, y0); c.lineTo(q[0] + botW, y1); c.lineTo(q[0] - botW, y1); c.closePath(); c.fill();
      });
      c.restore();
      /* title sign: neon */
      var pr = L.portrait ? 27 : 24, pcx = L.w - 8 - pr;
      var sw = Math.min(L.w * 0.78, 520, (pcx - pr - 8 - L.w / 2) * 2), sh = Math.min(L.stage.h * 0.2, 34), sx = L.w / 2, sy = L.stage.y + sh / 2 + 2;
      rr(c, sx - sw / 2, sy - sh / 2, sw, sh, sh / 2); c.fillStyle = "rgba(10,4,30,0.72)"; c.fill(); c.lineWidth = 2; c.strokeStyle = "rgba(255,120,190,0.6)"; c.stroke();
      c.save(); c.shadowColor = "#ff5fb0"; c.shadowBlur = 12;
      fitText(c, s.title, sx, sy + 1, sw - 28, sh * 0.62, "#ffd3ec", null, 9);
      c.restore();
      /* big round Play / Stop button at the right end of the title sign (jj: play each song through) */
      var pcy = sy;
      st.rects.play = { x: pcx, y: pcy, r: pr };
      var playing = autoPlaying();
      c.save();
      var pgl = c.createRadialGradient(pcx, pcy, pr * 0.6, pcx, pcy, pr * 1.6);
      pgl.addColorStop(0, playing ? "rgba(255,120,150,0.5)" : "rgba(255,226,122,0.5)"); pgl.addColorStop(1, "rgba(255,226,122,0)");
      c.fillStyle = pgl; circ(c, pcx, pcy, pr * 1.6); c.fill();
      var pg = c.createRadialGradient(pcx - pr * 0.3, pcy - pr * 0.4, pr * 0.1, pcx, pcy, pr);
      if (playing) { pg.addColorStop(0, "#ff8aa6"); pg.addColorStop(1, "#c8263a"); } else { pg.addColorStop(0, "#fff0b0"); pg.addColorStop(1, "#e8a21a"); }
      c.fillStyle = pg; circ(c, pcx, pcy, pr); c.fill();
      c.lineWidth = 3; c.strokeStyle = "#fff6dc"; c.stroke();
      if (playing) {
        var sq = pr * 0.62; rr(c, pcx - sq / 2, pcy - sq / 2, sq, sq, 4); c.fillStyle = "#fff8ec"; c.fill();
      } else {
        c.beginPath(); c.moveTo(pcx - pr * 0.28, pcy - pr * 0.44); c.lineTo(pcx + pr * 0.46, pcy); c.lineTo(pcx - pr * 0.28, pcy + pr * 0.44); c.closePath();
        c.fillStyle = "#3a1c00"; c.fill();
      }
      c.restore();
      /* friends */
      drawToot(c, L.tootX, L.base - R * 1.02, R, { play: tp.play, t: t, valve: tp.valve });
      drawPlink(c, L.plinkX, L.base - R * 1.62, R, { play: pl.play, t: t, now: now, lit: pl.lit, litAt: pl.litAt });
      /* names under the friends */
      var nameY = L.base + R * 0.1;
      if (L.base + R * 0.28 < L.lanes.y - 2) {
        fitText(c, "TOOT", L.tootX, nameY + R * 0.12, R * 1.6, Math.min(R * 0.32, 15), tuneOn ? "#ffe27a" : "rgba(255,255,255,0.55)", INK, 8);
        fitText(c, "PLINK", L.plinkX, nameY + R * 0.12, R * 1.6, Math.min(R * 0.32, 15), chOn ? "#ffe27a" : "rgba(255,255,255,0.55)", INK, 8);
      }
      /* the chord name floats over Plink */
      if (pl.name && pl.at) {
        var ag = (now - pl.at) / 1000;
        if (ag < 1.9) {
          var u = clamp(ag / 0.25, 0, 1), fa = ag > 1.4 ? 1 - (ag - 1.4) / 0.5 : 1;
          var kd = chordKind(pl.name), bw = Math.min(R * 2.4, Math.max(R * 1.3, pl.name.length * R * 0.3));
          var above = L.base - 3.0 * R - R * 0.4 > L.stage.y + Math.min(L.stage.h * 0.2, 34) + 6;
          var bx0 = above ? L.plinkX : Math.min(L.w - bw / 2 - 6, L.plinkX + R * 1.2 + bw / 2), by0 = above ? L.base - R * 3.0 - ag * R * 0.2 : L.base - R * 2.0 - ag * R * 0.2;
          c.save(); c.globalAlpha = fa; c.translate(bx0, by0); c.scale(0.6 + 0.4 * easeOutBack(u), 0.6 + 0.4 * easeOutBack(u));
          rr(c, -bw / 2, -R * 0.34, bw, R * 0.68, R * 0.3); c.fillStyle = kd.fill; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
          fitText(c, pl.name, 0, 1, bw - 10, R * 0.46, kd.ink, null, 9);
          c.restore();
        }
      }
      /* numbered note bubbles float out of the trumpet bell */
      for (var k = st.bubbles.length - 1; k >= 0; k--) {
        var b = st.bubbles[k], a2 = (now - b.t0) / 1000;
        if (a2 > 1.5) { st.bubbles.splice(k, 1); continue; }
        var uu = clamp(a2 / 0.2, 0, 1), fo = a2 > 1.1 ? 1 - (a2 - 1.1) / 0.4 : 1, rbub = R * 0.4 * easeOutBack(uu);
        var bx = b.x + a2 * (14 + b.vx) , by2 = b.y - a2 * R * 1.0;
        c.save(); c.globalAlpha = fo;
        circ(c, bx, by2, rbub); c.fillStyle = b.col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
        if (b.black) { circ(c, bx, by2, rbub * 0.84); c.lineWidth = 1.5; c.strokeStyle = "#ffd24d"; c.stroke(); }
        text(c, b.label, bx, by2 + 1, b.label.length > 1 ? rbub * 0.95 : rbub * 1.15, "#fff", INK);
        c.restore();
      }
      /* idle hint */
      var idle = st.act !== "band" && !st.trans && (st.steps === 0 || now - st.lastAct > 5000);
      if (idle) {
        var pu = 0.5 + 0.5 * Math.sin(t * 5), hx = st.act === "chords" ? L.plinkX : L.tootX, hy = L.base - R * 2.55;
        c.save(); c.translate(hx, hy); c.scale(1 + 0.08 * pu, 1 + 0.08 * pu);
        var tw = Math.min(R * 1.9, 130), th = Math.min(R * 0.62, 42);
        rr(c, -tw / 2, -th / 2, tw, th, th / 2); c.fillStyle = "#fffdf4"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        text(c, "TAP!", 0, 2, th * 0.56, "#6a2a8a", null);
        c.restore();
      }
    }
    function drawBandHead(c, now) {
      /* during the band: a playhead shows where we are, and every note and chord lights up as it sounds */
      var b = st.band; if (!b) return;
      var el = (now - b.t0) / 1000, s = song(), p = b.plan;
      while (b.n < p.notes.length && p.notes[b.n].t <= el) { melHit(b.n); b.n += 1; }
      while (b.c < p.chords.length && p.chords[b.c].t <= el) { chHit(b.c); b.c += 1; }
      if (!b.done && el > p.length + 1.9) bandDone();
    }
    function drawParts(c, dt) {
      var k;
      for (k = st.parts.length - 1; k >= 0; k--) {
        var q = st.parts[k]; q.life += dt; if (q.life > q.max) { st.parts.splice(k, 1); continue; }
        q.vy += 380 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += 3 * dt;
        c.save(); c.globalAlpha = clamp(1.6 * (1 - q.life / q.max), 0, 1); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.col;
        if (q.star) { star4(c, 0, 0, q.s * 1.5, 0); c.fill(); } else { circ(c, 0, 0, q.s * 0.7); c.fill(); }
        c.restore();
      }
      for (k = st.conf.length - 1; k >= 0; k--) {
        var f = st.conf[k]; f.life += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
        if (f.y > st.h + 20) { st.conf.splice(k, 1); continue; }
        c.save(); c.translate(f.x, f.y); c.rotate(f.r); c.fillStyle = f.col; c.fillRect(-f.s / 2, -f.s * 0.3, f.s, f.s * 0.6); c.restore();
      }
    }
    function draw(now, dt) {
      var c = ctx, t = now / 1000;
      if (!st.L) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, st.w, st.h);
      c.drawImage(st.bg, 0, 0, st.w, st.h);
      /* scheduled transitions (cheer, next act, next song) */
      for (var i = st.sched.length - 1; i >= 0; i--) if (st.sched[i] && now >= st.sched[i].at) { var f = st.sched.splice(i, 1)[0]; f.fn(); }
      if (st.band) drawBandHead(c, now);
      drawStage(c, now, t, dt);
      drawLanes(c, now);
      drawPosters(c, now);
      drawButtons(c, now);
      drawParts(c, dt);
      /* idle voice hint */
      if (st.running && !st.trans && st.act !== "band" && now - st.lastAct > 12000 && st.hints[st.act] < 2) {
        st.hints[st.act] += 1; st.lastAct = now; say(ACT_VOICE[st.act]);
      }
    }
    function frame(ts) {
      if (!st.running) return;
      var now = performance.now(), dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0.016;
      st.last = now;
      draw(now, dt);
      st.raf = requestAnimationFrame(frame);
    }
    function reset() {
      clearSched(); st.song = 0; st.page = 0; st.act = "tune"; st.pos = 0; st.band = null; st.bubbles = []; st.parts = []; st.conf = [];
      st.done = songs.map(function () { return {}; }); st.hints = { tune: 0, chords: 0, both: 0, band: 0 }; st.steps = 0; st.bandsPlayed = 0;
      st.toot = { play: 0, valve: 0, note: 0 }; st.plink = { play: 0, lit: [], litAt: 0, name: "" }; st.lastAct = performance.now();
      resetPass();
    }
    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.lastAct = performance.now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.parts = []; st.conf = []; st.band = null; st.sched = []; },
      reset: reset, resize: function () { if (st.running) rebuild(); },
      down: down, step: step, selectSong: function (i) { selectSong(i, false); }, goAct: function (a) { if (a === "band") bandStart(); else goAct(a, false); },
      draw: function (dt) { draw(performance.now(), dt || 0.016); },
      songs: function () { return songs; },
      center: function (name) { var r = st.rects[name]; return r ? { x: Math.round(r.x + r.w / 2), y: Math.round(r.y + r.h / 2) } : null; },
      stagePoint: function () { var L = st.L; return { x: Math.round(L.w / 2), y: Math.round(L.stage.y + L.stage.h * 0.55) }; },
      state: function () {
        var s = song(), L = st.L;
        return { song: st.song, id: s.id, act: st.act, pos: st.pos, steps: st.steps, trans: st.trans ? st.trans.next : null, bands: st.bandsPlayed,
          done: st.done.map(function (d) { return Object.keys(d).filter(function (k) { return d[k]; }); }),
          total: { tune: s.notes.length, chords: s.chords.length, both: s.cols.length },
          autoPlaying: autoPlaying(), autoPlays: st.autoPlays,
          band: st.band ? { done: st.band.done, n: st.band.n, c: st.band.c, el: +((performance.now() - st.band.t0) / 1000).toFixed(2) } : null,
          w: L ? L.w : 0, h: L ? L.h : 0, portrait: L ? L.portrait : false, rects: st.rects };
      }
    };
  }

  /* menu card preview: the two friends under a spotlight with a row of numbered notes */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    var c = canvas.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#251559"); g.addColorStop(1, "#150c33"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "#8a5230"; c.fillRect(0, h * 0.84, w, h * 0.16); c.fillStyle = "#ffcf5a"; c.fillRect(0, h * 0.84 - 2, w, 2.5);
    var R = Math.min(h * 0.27, w * 0.1);
    c.save(); c.globalCompositeOperation = "lighter";
    [w * 0.3, w * 0.7].forEach(function (x) { var cg = c.createLinearGradient(0, 0, 0, h); cg.addColorStop(0, "rgba(255,244,200,0.3)"); cg.addColorStop(1, "rgba(255,230,160,0.06)"); c.fillStyle = cg; c.beginPath(); c.moveTo(x - R * 0.4, 0); c.lineTo(x + R * 0.4, 0); c.lineTo(x + R * 2, h * 0.86); c.lineTo(x - R * 2, h * 0.86); c.closePath(); c.fill(); });
    c.restore();
    drawToot(c, w * 0.3, h * 0.84 - R * 1.0, R, { play: 0.5, t: 0.4, valve: 5 });
    drawPlink(c, w * 0.7, h * 0.84 - R * 1.55, R, { play: 0.5, t: 0.4, now: 1, lit: [60, 64, 67, 71], litAt: 1 });
    var ds = [["1", 60], ["3", 64], ["5", 67], ["7", 71]];
    ds.forEach(function (q, i) {
      var x = w * 0.5 + (i - 1.5) * R * 0.62, y = h * 0.2 + (i % 2) * R * 0.22, col = noteColor(q[1]);
      circ(c, x, y, R * 0.28); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); text(c, q[0], x, y + 1, R * 0.34, "#fff", INK);
    });
  }

  window.JazzClub = { create: create, preview: preview, plan: plan, columns: columns, swingT: swingT, BEAT: BEAT };
})();
