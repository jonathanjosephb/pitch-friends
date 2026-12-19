/* Jazz Music Box (21st mode): a music box that plays real jazz standards with chords, and the child DRAWS on its paper roll.
   The song data is in js/jazzbox-data.js (eight standards). Pick a music-box disc on the shelf; the box then plays the chords
   (and, for the songs that have one, the tune) on the shared 96 BPM beat while its paper roll scrolls past a brass comb.
   Finger-paint on the roll: the glowing rows are the notes of the chord that is sounding, the height of your finger picks one
   (higher = higher, like Paint a Song), every touch or row crossing sings that note on the spot (jj's recording, a flower
   blooms in the note's colour) and the box remembers your notes and plays them back on the next lap. Only drawing and
   game logic live here; app.js plays jj's recordings (C4-B4) on the audio clock. */
(function () {
  "use strict";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  var BPM = 96, BEAT = 60 / BPM, SWING = 0.58;
  /* the colours of the cast: C D E F G A B; black keys are chocolate with gold (like Sundae Chords) */
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var PC_IDX = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  var NAMES = ["C", "D\u266d", "D", "E\u266d", "E", "F", "G\u266d", "G", "A\u266d", "A", "B\u266d", "B"];
  var DISC = [
    ["#ffb347", "#c2410c", "#fff1cf"], ["#ff9fb8", "#a62a63", "#fff0f5"], ["#7be0a5", "#14744f", "#eafff3"], ["#a58bff", "#3a1d8f", "#f1ecff"],
    ["#ffd36b", "#9a5b00", "#fff6d8"], ["#6ec6ff", "#14508f", "#e8f6ff"], ["#ff8f70", "#a1301d", "#fff0ea"], ["#c6e86b", "#4d7a12", "#f6ffd9"]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h, to, f) { var a = hexRgb(h), b = hexRgb(to); return "rgb(" + Math.round(lerp(a[0], b[0], f)) + "," + Math.round(lerp(a[1], b[1], f)) + "," + Math.round(lerp(a[2], b[2], f)) + ")"; }
  function now() { return performance.now() / 1000; }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function isBlack(m) { return PC_IDX[m % 12] === undefined; }
  function noteCol(m) { return isBlack(m) ? "#8a5a3c" : COL[PC_IDX[m % 12]]; }
  function noteGlow(m) { return isBlack(m) ? "#ffd36b" : BRIGHT[PC_IDX[m % 12]]; }
  function fitText(c, s, x, y, maxW, size, fill, minSize, weight) {
    var fs = size;
    c.font = (weight || "bold") + " " + fs + "px " + FONT;
    while (c.measureText(s).width > maxW && fs > (minSize || 8)) { fs -= 1; c.font = (weight || "bold") + " " + fs + "px " + FONT; }
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = fill; c.fillText(s, x, y);
    return fs;
  }

  /* ---- the songs as a list of timed sounds on the 96 BPM beat grid ----
     chords: every chord is struck low to high on its first beat and again every two beats (the repeat leaves out the lowest
     tone, quieter, like a music-box comp); tune: each note with the off-beat eighths pushed late (a light swing). */
  function sw(b) { var f = b - Math.floor(b); return Math.abs(f - 0.5) < 0.02 ? Math.floor(b) + SWING : b; }
  function buildEvents(song) {
    var ev = [];
    song.chords.forEach(function (c, ci) {
      var hits = [], k;
      for (k = 0; ; k++) { var off = 2 * k; if (off >= c.d - 0.01) break; if (k > 0 && c.d - off < 1) break; hits.push(off); }
      hits.forEach(function (off, h) {
        var b = c.b + off, next = hits[h + 1] != null ? c.b + hits[h + 1] : c.b + c.d + 0.4;
        var tones = h === 0 ? c.tones : (c.tones.length > 3 ? c.tones.slice(1) : c.tones);
        tones.forEach(function (m, i) { ev.push({ b: b + i * 0.03, m: m, v: h === 0 ? 0.38 : 0.26, end: next - 0.04, kind: "c", ci: ci }); });
      });
    });
    song.notes.forEach(function (n) {
      var b = sw(n[1]), d = Math.max(0.28, Math.min(n[2], 4));
      ev.push({ b: b, m: n[0], v: 0.95, end: b + d - 0.03, kind: "m", ci: -1 });
    });
    ev.sort(function (a, b) { return a.b - b.b; });
    return ev;
  }
  var EVCACHE = {};
  function events(i) { var S = window.JBOX_SONGS; if (!EVCACHE[i]) EVCACHE[i] = buildEvents(S[i]); return EVCACHE[i]; }
  function chordIndexAt(song, pos) {
    var ch = song.chords, k;
    for (k = ch.length - 1; k >= 0; k--) if (pos >= ch[k].b - 1e-6) return k;
    return 0;
  }

  /* ---- geometry ---- */
  function geom(W, H) {
    var land = W > H * 1.1;
    var g = { W: W, H: H, land: land };
    g.combX = clamp(W * 0.13, 52, 72);
    g.stripY = 8; g.stripH = clamp(H * 0.09, 46, 62);
    g.barH = clamp(H * 0.115, 62, 84);
    g.top = g.stripY + g.stripH + 14; g.bottom = H - g.barH - 6;
    g.rowH = (g.bottom - g.top) / 12;
    g.ppb = clamp((W - g.combX) / 8.5, 34, 84);
    g.rowY = function (i) { return g.bottom - (i + 0.5) * g.rowH; };
    var br = Math.min(27, g.barH * 0.4), cy = H - g.barH / 2 - 2;
    g.br = br;
    g.btn = {
      shelf: { x: 16 + br, y: cy }, play: { x: 16 + br * 3 + 12, y: cy }, clear: { x: W - 16 - br, y: cy }, tune: { x: W - 16 - br * 3 - 12, y: cy }
    };
    /* shelf grid */
    var cols = land ? 4 : 2, rows = Math.ceil(8 / cols), padX = 14, topY = 70, botY = 14;
    var cw = (W - padX * 2) / cols, ch = (H - topY - botY) / rows;
    var dd = Math.min(cw * 0.8, ch * 0.7);
    g.discs = [];
    for (var k = 0; k < 8; k++) {
      var cx = padX + (k % cols + 0.5) * cw, cyy = topY + (Math.floor(k / cols) + 0.5) * ch - ch * 0.07;
      g.discs.push({ x: cx, y: cyy, r: dd / 2, tx: cx, ty: cyy + dd / 2 + Math.min(18, ch * 0.12), tw: cw - 8 });
    }
    return g;
  }

  /* ---- drawing helpers ---- */
  function drawBg(c, g, t, stars) {
    var W = g.W, H = g.H;
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#180d33"); bg.addColorStop(0.55, "#2a1654"); bg.addColorStop(1, "#150a2c");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var gl = c.createRadialGradient(W * 0.75, H * 0.3, 10, W * 0.75, H * 0.3, Math.max(W, H) * 0.6);
    gl.addColorStop(0, "rgba(255,170,120,0.14)"); gl.addColorStop(1, "rgba(255,170,120,0)");
    c.fillStyle = gl; c.fillRect(0, 0, W, H);
    stars.forEach(function (s) { c.fillStyle = "rgba(255,240,210," + (0.22 + 0.22 * Math.sin(t * 1.4 + s[3])) + ")"; circ(c, s[0] * W, s[1] * H, s[2]); c.fill(); });
  }
  function drawFlower(c, x, y, r, col, petals, spin, a) {
    c.save(); c.translate(x, y); c.rotate(spin); c.globalAlpha = a;
    for (var k = 0; k < petals; k++) {
      c.save(); c.rotate(k * TAU / petals);
      c.fillStyle = rgba(col, 0.55); c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.34, r * 0.55, 0, 0, TAU); c.fill();
      c.fillStyle = rgba("#ffffff", 0.35); c.beginPath(); c.ellipse(0, -r * 0.6, r * 0.12, r * 0.3, 0, 0, TAU); c.fill();
      c.restore();
    }
    c.fillStyle = "#fff6c8"; circ(c, 0, 0, r * 0.22); c.fill();
    c.restore();
  }
  function drawDisc(c, x, y, r, pal, ang, label, press) {
    c.save(); c.translate(x, y); c.scale(1 + press * 0.06, 1 + press * 0.06);
    c.fillStyle = "rgba(0,0,0,0.35)"; circ(c, 3, 6, r); c.fill();
    var gr = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
    c.fillStyle = gr; circ(c, 0, 0, r); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 2; circ(c, 0, 0, r - 2); c.stroke();
    /* pin slots round the disc, like a real music-box disc */
    c.save(); c.rotate(ang);
    [0.9, 0.78, 0.66].forEach(function (f, ring) {
      var n = 22 - ring * 4;
      for (var k = 0; k < n; k++) {
        var a = k * TAU / n + ring * 0.3;
        if ((k * 7 + ring * 3) % 5 === 0) continue;
        c.save(); c.rotate(a); c.fillStyle = "rgba(20,8,40,0.55)"; rr(c, r * f - r * 0.035, -r * 0.022, r * 0.07, r * 0.044, r * 0.02); c.fill(); c.restore();
      }
    });
    c.restore();
    c.fillStyle = pal[2]; circ(c, 0, 0, r * 0.4); c.fill();
    c.strokeStyle = pal[1]; c.lineWidth = 3; circ(c, 0, 0, r * 0.4); c.stroke();
    c.fillStyle = "#3a1d12"; circ(c, 0, 0, r * 0.05); c.fill();
    fitText(c, label, 0, -r * 0.2, r * 0.62, r * 0.3, pal[1], 8);
    /* little gold note on the label */
    c.fillStyle = "#c98a1a"; circ(c, -r * 0.05, r * 0.2, r * 0.065); c.fill();
    c.strokeStyle = "#c98a1a"; c.lineWidth = Math.max(1.5, r * 0.03); c.beginPath(); c.moveTo(-r * 0.05 + r * 0.06, r * 0.2); c.lineTo(-r * 0.05 + r * 0.06, r * 0.04); c.stroke();
    c.restore();
  }
  function iconShelf(c, x, y, r, on) {
    c.save(); c.translate(x, y);
    c.strokeStyle = "#ffe9a8"; c.lineWidth = 2.4; circ(c, 0, 0, r * 0.52); c.stroke(); circ(c, 0, 0, r * 0.14); c.stroke();
    c.fillStyle = "#ffe9a8"; c.beginPath(); c.moveTo(r * 0.64, -r * 0.1); c.lineTo(r * 0.64, r * 0.5); c.lineTo(r * 0.3, r * 0.5); c.closePath(); c.fill();
    c.restore();
  }
  function iconTune(c, x, y, r, on) {
    c.save(); c.translate(x, y);
    c.fillStyle = on ? "#ffe9a8" : "rgba(255,233,168,0.4)"; c.strokeStyle = c.fillStyle; c.lineWidth = 2.6; c.lineCap = "round";
    c.beginPath(); c.ellipse(-r * 0.2, r * 0.3, r * 0.22, r * 0.16, -0.4, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(r * 0.0, r * 0.26); c.lineTo(r * 0.0, -r * 0.5); c.lineTo(r * 0.38, -r * 0.3); c.stroke();
    if (!on) { c.strokeStyle = "#ff9a9a"; c.beginPath(); c.moveTo(-r * 0.5, r * 0.55); c.lineTo(r * 0.55, -r * 0.55); c.stroke(); }
    c.restore();
  }
  function iconClear(c, x, y, r) {
    c.save(); c.translate(x, y); c.strokeStyle = "#ffe9a8"; c.fillStyle = "#ffe9a8"; c.lineWidth = 2.4; c.lineCap = "round";
    /* a fresh sheet with a sparkle */
    c.strokeRect(-r * 0.36, -r * 0.46, r * 0.72, r * 0.92);
    c.beginPath(); c.moveTo(-r * 0.2, -r * 0.1); c.lineTo(r * 0.2, -r * 0.1); c.moveTo(-r * 0.2, r * 0.14); c.lineTo(r * 0.1, r * 0.14); c.stroke();
    c.beginPath(); for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4, q = k % 2 ? r * 0.07 : r * 0.2; c.lineTo(r * 0.42 + Math.cos(a) * q, -r * 0.42 + Math.sin(a) * q); } c.closePath(); c.fill();
    c.restore();
  }
  function drawBtn(c, b, r, on, pulse) {
    var gr = c.createRadialGradient(b.x - r * 0.3, b.y - r * 0.3, r * 0.1, b.x, b.y, r);
    gr.addColorStop(0, on ? "#7a4a8f" : "#4b2c6b"); gr.addColorStop(1, "#24123f");
    if (pulse) { c.fillStyle = "rgba(255,226,122," + (0.2 + 0.2 * Math.sin(now() * 6)) + ")"; circ(c, b.x, b.y, r * 1.25); c.fill(); }
    c.fillStyle = gr; circ(c, b.x, b.y, r); c.fill();
    c.strokeStyle = "rgba(255,226,122,0.75)"; c.lineWidth = 2; circ(c, b.x, b.y, r - 1); c.stroke();
  }

  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var S = window.JBOX_SONGS || [];
    var st = {
      running: false, raf: 0, g: null, last: 0, mode: "shelf", song: 0, tune: true, stars: [], t0: 0,
      strokes: {}, ink: [], blooms: [], teeth: [], act: [], sparks: [], notes: 0, strokesN: 0, lastTouch: 0, spin: [], press: [], picks: 0,
      paused: false, frozenBeat: 0, autoPlays: 0,
      prevBeat: null, pluckN: 0, flash: 0, said: false, hintAt: 0, lastNoteAt: 0, lastCheerAt: 0, lastLane: null, tooth: []
    };
    var rand = rng(4242), i;
    for (i = 0; i < 70; i++) st.stars.push([rand(), rand(), 0.5 + rand() * 1.3, rand() * 6]);
    for (i = 0; i < 12; i++) { st.teeth.push({ v: 0, glow: 0 }); st.act.push(0); }
    for (i = 0; i < 8; i++) { st.spin.push(rand() * 6); st.press.push(0); }

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var W = canvas.clientWidth || 360, H = canvas.clientHeight || 640;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.g = geom(W, H);
    }
    function clock() { return hooks.clock ? hooks.clock() : null; }
    function songNow() { return S[st.song]; }
    function beatNow() {
      if (st.paused) return st.frozenBeat;
      var ck = clock();
      if (!ck || ck.t0 == null) return null;
      return (ck.now - ck.t0) / ck.beat;
    }
    /* Play / Stop button (jj: play each song through): Stop pauses the music box where it is,
       Play starts the chosen song again from its beginning on the shared beat. */
    function togglePlay() {
      if (st.mode !== "box") return null;
      if (!st.paused) {
        var nb = beatNow();
        st.frozenBeat = nb == null ? 0 : nb;
        st.paused = true;
        if (hooks.onPause) hooks.onPause();
        return "stop";
      }
      st.paused = false;
      st.autoPlays++;
      st.prevBeat = null;
      if (hooks.onReplay) hooks.onReplay(st.song);
      return "play";
    }
    function lanesAt(beatPos) {
      var s = songNow(), len = s.len, pos = beatPos == null ? 0 : ((beatPos % len) + len) % len;
      var ci = chordIndexAt(s, pos);
      return { ci: ci, chord: s.chords[ci], lanes: s.chords[ci].lanes };
    }
    /* finger height -> the nearest note of the chord that is sounding */
    function laneAtY(y) {
      var g = st.g, p = 60 + (g.bottom - y) / g.rowH - 0.5, nb = beatNow();
      var L = lanesAt(nb == null ? 0 : nb).lanes, best = L[0], bd = 1e9;
      for (var k = 0; k < L.length; k++) { var d = Math.abs(L[k] - p); if (d < bd) { bd = d; best = L[k]; } }
      return best;
    }
    function pluck(m, amt) {
      var tt = st.teeth[m - 60]; if (!tt) return;
      tt.v = Math.max(tt.v, amt); tt.glow = Math.max(tt.glow, amt);
    }
    function sing(x, y, id, m) {
      var nb = beatNow(); if (nb == null) nb = 0;
      pluck(m, 1); st.notes++; st.lastNoteAt = now();
      st.blooms.push({ x: x, y: y, tb: nb, m: m, born: now(), spin: Math.random() * 6 });
      if (st.blooms.length > 40) st.blooms.shift();
      if (hooks.onNote) hooks.onNote(m, { x: x, y: y, id: id });
    }
    function pick(k) {
      st.song = k; st.mode = "box"; st.paused = false; st.ink = []; st.blooms = []; st.strokes = {}; st.notes = 0; st.strokesN = 0; st.picks++;
      st.tune = true; /* v7y: every song always plays its melody with its chords */ st.lastTouch = now(); st.said = false; st.prevBeat = null;
      if (hooks.onPick) hooks.onPick(k, st.tune);
    }
    function hitBtn(x, y) {
      var g = st.g, names = ["shelf", "clear", "tune", "play"], k;
      if (!g.btn.play) return null;
      for (k = 0; k < names.length; k++) {
        var n = names[k], b = g.btn[n];
        if (n === "tune") continue; /* v7y: no melody on/off button; melody + chords always play together */
        if (Math.hypot(x - b.x, y - b.y) < g.br * 1.25) return n;
      }
      return null;
    }
    function down(id, x, y) {
      if (!st.g) return null;
      var g = st.g;
      st.lastTouch = now();
      if (st.mode === "shelf") {
        for (var k = 0; k < 8; k++) {
          var d = g.discs[k];
          if (Math.hypot(x - d.x, y - d.y) < d.r * 1.12 || (Math.abs(x - d.tx) < d.tw / 2 && Math.abs(y - d.ty) < 16)) { st.press[k] = 1; pick(k); return { disc: k }; }
        }
        return null;
      }
      var b = hitBtn(x, y);
      if (b) {
        if (b === "play") { return { button: "play", play: togglePlay() }; }
        if (b === "shelf") { st.mode = "shelf"; st.paused = false; st.strokes = {}; if (hooks.onShelf) hooks.onShelf(); }
        else if (b === "tune") { st.tune = true; /* v7y: melody can no longer be switched off */ if (hooks.onTune) hooks.onTune(true); }
        else if (b === "clear") { st.ink = []; st.blooms = []; st.flash = 1; if (hooks.onClear) hooks.onClear(); }
        return { button: b };
      }
      var m = laneAtY(y);
      st.strokes[id] = { pts: [], lastM: m, lastX: x, lastY: y, travel: 0 };
      st.ink.push(st.strokes[id]); st.strokesN++;
      addPt(id, x, y, m);
      sing(x, y, id, m);
      return { note: m };
    }
    function addPt(id, x, y, m) {
      var s = st.strokes[id]; if (!s) return;
      var nb = beatNow(); if (nb == null) nb = 0;
      s.pts.push({ x: x, y: y, tb: nb, m: m });
      if (s.pts.length > 400) s.pts.shift();
    }
    function move(id, x, y) {
      var s = st.strokes[id]; if (!s || st.mode !== "box") return;
      st.lastTouch = now();
      var g = st.g, m = laneAtY(y);
      s.travel += Math.hypot(x - s.lastX, y - s.lastY);
      s.lastX = x; s.lastY = y;
      addPt(id, x, y, m);
      if (m !== s.lastM || s.travel > 130) { s.lastM = m; s.travel = 0; sing(x, y, id, m); }
    }
    function up(id) {
      var s = st.strokes[id]; if (!s) return;
      delete st.strokes[id];
      if (hooks.onRelease) hooks.onRelease(id);
    }

    /* ---------- frame ---------- */
    function drawShelf(c, g, t) {
      fitText(c, "Jazz Music Box", g.W / 2 + 14, 34, g.W - 150, 26, "#ffe9a8", 14);
      fitText(c, "pick a disc", g.W / 2 + 14, 58, g.W - 150, 14, "rgba(255,233,168,0.7)", 9, "normal");
      for (var k = 0; k < 8; k++) {
        var d = g.discs[k], s = S[k];
        st.spin[k] += 0.004 + st.press[k] * 0.2; st.press[k] = Math.max(0, st.press[k] - 0.04);
        drawDisc(c, d.x, d.y, d.r, DISC[k], st.spin[k], s.chords[0].sym, st.press[k]);
        /* a little gold Play badge on every disc: tap the song and it plays through */
        (function () {
          var br2 = Math.max(13, d.r * 0.3), bx = d.x + d.r * 0.72, by = d.y + d.r * 0.72;
          var bg2 = c.createRadialGradient(bx - br2 * 0.3, by - br2 * 0.3, br2 * 0.1, bx, by, br2);
          bg2.addColorStop(0, "#fff0b0"); bg2.addColorStop(1, "#e0a832");
          c.fillStyle = bg2; circ(c, bx, by, br2); c.fill();
          c.strokeStyle = "#fff6dc"; c.lineWidth = 2; circ(c, bx, by, br2 - 1); c.stroke();
          c.beginPath(); c.moveTo(bx - br2 * 0.28, by - br2 * 0.44); c.lineTo(bx + br2 * 0.46, by); c.lineTo(bx - br2 * 0.28, by + br2 * 0.44); c.closePath();
          c.fillStyle = "#4a2200"; c.fill();
        })();
        /* a brass plaque with the title */
        var tw = Math.min(d.tw, 190), th = Math.min(30, d.r * 0.55);
        var pg = c.createLinearGradient(0, d.ty - th / 2, 0, d.ty + th / 2); pg.addColorStop(0, "#f7d98a"); pg.addColorStop(1, "#c9922e");
        c.fillStyle = pg; rr(c, d.tx - tw / 2, d.ty - th / 2, tw, th, th / 2); c.fill();
        c.strokeStyle = "rgba(90,50,0,0.6)"; c.lineWidth = 1.5; rr(c, d.tx - tw / 2, d.ty - th / 2, tw, th, th / 2); c.stroke();
        fitText(c, s.title, d.tx, d.ty + 1, tw - 14, Math.min(th * 0.56, 16), "#3b2108", 8);
      }
    }
    function drawBox(c, g, t, dt) {
      var s = songNow(), len = s.len, nb = beatNow(), W = g.W, H = g.H, ppb = g.ppb, cx = g.combX;
      var paused = nb == null; if (paused) nb = 0;
      var info = lanesAt(nb), cur = info.chord, lanes = info.lanes, pos = ((nb % len) + len) % len, lap0 = Math.floor(nb / len);
      /* the paper roll */
      var rg = c.createLinearGradient(0, g.top, 0, g.bottom);
      rg.addColorStop(0, "rgba(255,240,205,0.10)"); rg.addColorStop(1, "rgba(255,225,170,0.05)");
      c.fillStyle = rg; rr(c, cx, g.top - 4, W - cx - 4, g.bottom - g.top + 8, 10); c.fill();
      c.strokeStyle = "rgba(255,226,122,0.28)"; c.lineWidth = 1.5; rr(c, cx, g.top - 4, W - cx - 4, g.bottom - g.top + 8, 10); c.stroke();
      /* bar lines scrolling past (a beat grid on the paper) */
      c.save(); c.beginPath(); c.rect(cx, g.top - 4, W - cx - 4, g.bottom - g.top + 8); c.clip();
      var b0 = Math.floor(nb) - 1, b1 = Math.ceil(nb + (W - cx) / ppb) + 1;
      for (var b = b0; b <= b1; b++) {
        var bx = cx + (b - nb) * ppb;
        c.strokeStyle = b % 4 === 0 ? "rgba(255,240,205,0.16)" : "rgba(255,240,205,0.05)"; c.lineWidth = b % 4 === 0 ? 2 : 1;
        c.beginPath(); c.moveTo(bx, g.top - 4); c.lineTo(bx, g.bottom + 4); c.stroke();
      }
      /* rows: the notes of the sounding chord glow in their colours */
      var k, m;
      for (k = 0; k < 12; k++) {
        m = 60 + k;
        var target = lanes.indexOf(m) >= 0 ? 1 : 0;
        st.act[k] += (target - st.act[k]) * Math.min(1, dt * 9);
        var y = g.rowY(k), a = st.act[k];
        c.strokeStyle = "rgba(255,240,205,0.06)"; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, y); c.lineTo(W - 4, y); c.stroke();
        if (a > 0.02) {
          c.fillStyle = rgba(noteCol(m), 0.17 * a); rr(c, cx + 2, y - g.rowH * 0.46, W - cx - 8, g.rowH * 0.92, 6); c.fill();
          c.strokeStyle = rgba(noteGlow(m), (0.5 + 0.15 * Math.sin(t * 3 + k)) * a); c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 6, y); c.lineTo(W - 10, y); c.stroke();
        }
      }
      /* beads at the right edge of the glowing rows: where to put a finger */
      for (k = 0; k < 12; k++) {
        if (st.act[k] < 0.05) continue;
        m = 60 + k;
        var bx2 = W - 20, by2 = g.rowY(k), rad = Math.min(g.rowH * 0.3, 11) * (0.85 + 0.15 * Math.sin(t * 4 + k));
        c.fillStyle = rgba(noteGlow(m), 0.3 * st.act[k]); circ(c, bx2, by2, rad * 1.9); c.fill();
        c.fillStyle = noteCol(m); circ(c, bx2, by2, rad); c.fill();
        c.strokeStyle = isBlack(m) ? "#ffd36b" : "#fff"; c.lineWidth = 1.5; circ(c, bx2, by2, rad); c.stroke();
      }
      /* pins: chords (small), tune (long gold bars), and what the child drew last lap (rings) */
      var ev = events(st.song), echo = hooks.echo ? hooks.echo() : [], lap, j;
      var prev = st.prevBeat, crossed = prev != null && nb > prev && nb - prev < 1.5;
      for (lap = lap0; lap <= lap0 + 1; lap++) {
        for (j = 0; j < ev.length; j++) {
          var e = ev[j], tb = e.b + lap * len, x = cx + (tb - nb) * ppb;
          if (crossed && tb > prev && tb <= nb) { pluck(e.m, e.kind === "m" ? 1 : 0.55); st.pluckN++; }
          if (x < cx - 4 || x > W + 6) continue;
          var yy = g.rowY(e.m - 60);
          if (e.kind === "c") {
            c.fillStyle = "rgba(255,226,160,0.55)"; circ(c, x, yy, Math.max(2.5, g.rowH * 0.12)); c.fill();
          } else {
            var w = Math.max(10, (e.end - e.b) * ppb), h = Math.min(g.rowH * 0.6, 20);
            c.fillStyle = "rgba(255,210,90,0.28)"; rr(c, x - 3, yy - h * 0.75, w + 6, h * 1.5, h * 0.75); c.fill();
            c.fillStyle = "#ffd36b"; rr(c, x, yy - h / 2, w, h, h / 2); c.fill();
            c.fillStyle = "#fff6c8"; circ(c, x + h * 0.5, yy, h * 0.22); c.fill();
          }
        }
        for (j = 0; j < echo.length; j++) {
          var q = echo[j], tq = q.b + lap * len, xq = cx + (tq - nb) * ppb;
          if (crossed && tq > prev && tq <= nb) { pluck(q.m, 0.9); st.pluckN++; }
          if (xq < cx - 4 || xq > W + 6) continue;
          var yq = g.rowY(q.m - 60), rq = Math.min(g.rowH * 0.34, 12);
          c.fillStyle = rgba(noteGlow(q.m), 0.3); circ(c, xq, yq, rq * 1.7); c.fill();
          c.strokeStyle = noteGlow(q.m); c.lineWidth = 3; circ(c, xq, yq, rq); c.stroke();
          c.fillStyle = "#fff"; circ(c, xq, yq, rq * 0.35); c.fill();
        }
      }
      st.prevBeat = paused ? null : nb;
      /* the child's ink and flowers ride along on the paper */
      var si, p, pi;
      for (si = 0; si < st.ink.length; si++) {
        var sk = st.ink[si], pts = sk.pts, prevPt = null;
        for (pi = 0; pi < pts.length; pi++) {
          p = pts[pi];
          var px = p.x - (nb - p.tb) * ppb, al = clamp((px - cx) / 70, 0, 1);
          if (prevPt && al > 0.01 && prevPt.al > 0.01) {
            c.lineCap = "round"; c.lineJoin = "round";
            c.strokeStyle = rgba(noteGlow(p.m), 0.28 * Math.min(al, prevPt.al)); c.lineWidth = 22;
            c.beginPath(); c.moveTo(prevPt.x, prevPt.y); c.lineTo(px, p.y); c.stroke();
            c.strokeStyle = rgba(noteCol(p.m), 0.95 * Math.min(al, prevPt.al)); c.lineWidth = 11;
            c.beginPath(); c.moveTo(prevPt.x, prevPt.y); c.lineTo(px, p.y); c.stroke();
            c.strokeStyle = rgba("#ffffff", 0.4 * Math.min(al, prevPt.al)); c.lineWidth = 3;
            c.beginPath(); c.moveTo(prevPt.x, prevPt.y - 2); c.lineTo(px, p.y - 2); c.stroke();
          }
          prevPt = { x: px, y: p.y, al: al };
        }
      }
      st.ink = st.ink.filter(function (sk2) {
        if (st.strokes && Object.keys(st.strokes).some(function (kk) { return st.strokes[kk] === sk2; })) return true;
        var last = sk2.pts[sk2.pts.length - 1];
        return last && (last.x - (nb - last.tb) * ppb) > cx - 20;
      });
      st.blooms = st.blooms.filter(function (bl) { return bl.x - (nb - bl.tb) * ppb > cx - 30; });
      st.blooms.forEach(function (bl) {
        var u = clamp((now() - bl.born) / 0.45, 0, 1), s2 = 1 + 2.2 * Math.pow(u - 1, 3) + 1.9 * Math.pow(u - 1, 2);
        var bx3 = bl.x - (nb - bl.tb) * ppb, al = clamp((bx3 - cx) / 70, 0, 1);
        var pet = isBlack(bl.m) ? 6 : [5, 6, 7, 5, 8, 6, 7][PC_IDX[bl.m % 12]];
        drawFlower(c, bx3, bl.y, Math.min(g.rowH * 0.9, 24) * s2, noteGlow(bl.m), pet, bl.spin + (now() - bl.born) * 0.6, al * 0.95);
      });
      c.restore();
      /* a first-time hint: a glowing orb draws a wave over the rows */
      var idle = now() - st.lastTouch;
      if (st.notes === 0 && idle > 3.5 && !paused) {
        var u2 = (idle - 3.5) * 0.45 % 1, hx = lerp(W * 0.86, W * 0.42, u2), hy = lerp(g.rowY(3), g.rowY(8), 0.5 + 0.5 * Math.sin(u2 * TAU * 1.5));
        for (k = 0; k < 9; k++) { var uu = u2 - k * 0.012, hx2 = lerp(W * 0.86, W * 0.42, uu), hy2 = lerp(g.rowY(3), g.rowY(8), 0.5 + 0.5 * Math.sin(uu * TAU * 1.5)); c.fillStyle = "rgba(255,240,170," + (0.5 - k * 0.05) + ")"; circ(c, hx2, hy2, 12 - k); c.fill(); }
        c.fillStyle = "#fff"; circ(c, hx, hy, 8); c.fill();
      }
      /* the brass comb: twelve teeth, one per note, each shakes when its note sounds */
      var plate = c.createLinearGradient(0, 0, 18, 0); plate.addColorStop(0, "#8a5a14"); plate.addColorStop(1, "#e8c46a");
      c.fillStyle = plate; rr(c, 4, g.top - 6, 16, g.bottom - g.top + 12, 6); c.fill();
      for (k = 0; k < 12; k++) {
        m = 60 + k; var tt = st.teeth[k], ty = g.rowY(k) + Math.sin(t * 70 + k) * tt.v * 3;
        tt.v = Math.max(0, tt.v - dt * 2.6); tt.glow = Math.max(0, tt.glow - dt * 3.2);
        var th2 = Math.max(4, g.rowH * 0.44), x0 = 14, x1 = cx - 3;
        if (tt.glow > 0.02) { c.fillStyle = rgba(noteGlow(m), 0.5 * tt.glow); rr(c, x0 - 2, ty - th2 * 1.1, x1 - x0 + 14, th2 * 2.2, th2); c.fill(); }
        var tg = c.createLinearGradient(0, ty - th2 / 2, 0, ty + th2 / 2);
        tg.addColorStop(0, tt.glow > 0.2 ? mix("#e8c46a", noteGlow(m), Math.min(1, tt.glow)) : "#f1d27c"); tg.addColorStop(1, "#b07a1e");
        c.fillStyle = tg; rr(c, x0, ty - th2 / 2, x1 - x0, th2, th2 / 2); c.fill();
        c.fillStyle = noteCol(m); circ(c, x1 - th2 * 0.45, ty, Math.max(2, th2 * 0.28)); c.fill();
      }
      c.fillStyle = "rgba(255,226,122,0.5)"; c.fillRect(cx - 1, g.top - 4, 2, g.bottom - g.top + 8);
      /* the strip of chord cards across the top, riding the same paper */
      c.save(); c.beginPath(); c.rect(cx, 0, W - cx, g.stripY + g.stripH + 8); c.clip();
      for (lap = lap0; lap <= lap0 + 1; lap++) {
        s.chords.forEach(function (ch, ci) {
          var tb = ch.b + lap * len, x = cx + (tb - nb) * ppb, w = ch.d * ppb - 4;
          if (x + w < cx || x > W) return;
          var on = nb >= tb - 1e-6 && nb < tb + ch.d - 1e-6;
          var y0 = g.stripY + (on ? -2 : 3), h = g.stripH + (on ? 4 : -6);
          if (on) { c.fillStyle = "rgba(255,214,110,0.4)"; rr(c, x - 4, y0 - 4, w + 8, h + 8, 14); c.fill(); }
          var cg = c.createLinearGradient(0, y0, 0, y0 + h); cg.addColorStop(0, on ? "#fff4d0" : "#f3e6c6"); cg.addColorStop(1, on ? "#ffe39a" : "#d9c79b");
          c.fillStyle = cg; rr(c, x, y0, w, h, 10); c.fill();
          c.strokeStyle = on ? "#c98a1a" : "rgba(120,80,20,0.5)"; c.lineWidth = on ? 3 : 1.5; rr(c, x, y0, w, h, 10); c.stroke();
          var tx = Math.max(x, cx) , tw2 = Math.min(x + w, W) - tx;
          fitText(c, ch.sym, x + w / 2 < cx + 30 ? tx + tw2 / 2 : x + w / 2, y0 + h * 0.4, Math.max(20, Math.min(w - 8, tw2 - 6)), Math.min(h * 0.46, 24), "#3b1d52", 8);
          var nd = ch.lanes.length, dx = Math.min(12, (w - 10) / nd);
          for (var dn = 0; dn < nd; dn++) {
            var dxp = x + w / 2 + (dn - (nd - 1) / 2) * dx;
            c.fillStyle = noteCol(ch.lanes[dn]); circ(c, dxp, y0 + h * 0.82, Math.min(4.5, dx * 0.38)); c.fill();
            if (isBlack(ch.lanes[dn])) { c.strokeStyle = "#d9a02e"; c.lineWidth = 1; circ(c, dxp, y0 + h * 0.82, Math.min(4.5, dx * 0.38)); c.stroke(); }
          }
        });
      }
      c.restore();
      /* bottom bar: shelf, title, tune, new paper */
      var barg = c.createLinearGradient(0, H - g.barH, 0, H); barg.addColorStop(0, "#3a2214"); barg.addColorStop(1, "#22120a");
      c.fillStyle = barg; c.fillRect(0, H - g.barH, W, g.barH);
      c.fillStyle = "#e8c46a"; c.fillRect(0, H - g.barH, W, 3);
      c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, H - g.barH + 3, W, 2);
      drawBtn(c, g.btn.shelf, g.br, false, false); iconShelf(c, g.btn.shelf.x, g.btn.shelf.y, g.br);
      drawBtn(c, g.btn.clear, g.br, false, false); iconClear(c, g.btn.clear.x, g.btn.clear.y, g.br);
      /* Play / Stop button beside the shelf (song picker) button */
      var playingNow = !st.paused;
      drawBtn(c, g.btn.play, g.br * 1.12, false, playingNow && false);
      (function () {
        var b = g.btn.play, r = g.br * 1.12;
        var gg = c.createRadialGradient(b.x - r * 0.3, b.y - r * 0.3, r * 0.1, b.x, b.y, r);
        if (playingNow) { gg.addColorStop(0, "#ff8aa6"); gg.addColorStop(1, "#c8263a"); } else { gg.addColorStop(0, "#fff0b0"); gg.addColorStop(1, "#e0a832"); }
        c.fillStyle = gg; circ(c, b.x, b.y, r); c.fill();
        c.strokeStyle = "#fff6dc"; c.lineWidth = 2.4; circ(c, b.x, b.y, r - 1); c.stroke();
        if (playingNow) {
          var sq = r * 0.66; rr(c, b.x - sq / 2, b.y - sq / 2, sq, sq, 3); c.fillStyle = "#fff8ec"; c.fill();
        } else {
          c.beginPath(); c.moveTo(b.x - r * 0.28, b.y - r * 0.44); c.lineTo(b.x + r * 0.46, b.y); c.lineTo(b.x - r * 0.28, b.y + r * 0.44); c.closePath();
          c.fillStyle = "#4a2200"; c.fill();
        }
      })();
      var leftEdge = g.btn.play.x + g.br * 1.12 + 10, rightEdge = (g.btn.clear.x - g.br) - 10; /* v7y: tune toggle removed */
      if (false) { drawBtn(c, g.btn.tune, g.br, st.tune, false); iconTune(c, g.btn.tune.x, g.btn.tune.y, g.br, st.tune); }
      fitText(c, s.title, (leftEdge + rightEdge) / 2, H - g.barH / 2 - 8, rightEdge - leftEdge, 20, "#ffe9a8", 10);
      fitText(c, cur.sym, (leftEdge + rightEdge) / 2, H - g.barH / 2 + 15, rightEdge - leftEdge, 20, "#fff", 10);
      /* sweep flash when the paper is cleared */
      if (st.flash > 0.02) { c.fillStyle = "rgba(255,240,200," + st.flash * 0.35 + ")"; c.fillRect(0, 0, W, H); st.flash = Math.max(0, st.flash - dt * 2.5); }
    }
    function frame() {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var c = ctx, g = st.g, t = now(), dt = Math.min(0.05, t - (st.last || t)); st.last = t;
      if (!g) return;
      drawBg(c, g, t, st.stars);
      if (st.mode === "shelf") drawShelf(c, g, t); else drawBox(c, g, t, dt);
    }

    return {
      start: function () { if (st.running) return; st.running = true; resize(); st.last = 0; st.lastTouch = now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); },
      reset: function () { st.mode = "shelf"; st.ink = []; st.blooms = []; st.strokes = {}; st.notes = 0; st.strokesN = 0; st.picks = 0; st.song = 0; st.prevBeat = null; st.pluckN = 0; },
      resize: resize, down: down, move: move, up: up,
      setTune: function (on) { st.tune = !!on; },
      songIndex: function () { return st.song; },
      mode: function () { return st.mode; },
      discPoint: function (k) { return st.g ? { x: st.g.discs[k].x, y: st.g.discs[k].y } : null; },
      btnPoint: function (n) { return st.g ? { x: st.g.btn[n].x, y: st.g.btn[n].y } : null; },
      laneYs: function () {
        if (!st.g) return [];
        var nb = beatNow(), L = lanesAt(nb == null ? 0 : nb).lanes;
        return L.map(function (m) { return { m: m, y: st.g.rowY(m - 60) }; });
      },
      togglePlay: togglePlay,
      rollPoint: function () { return st.g ? { x: st.g.W * 0.72, y: (st.g.top + st.g.bottom) / 2 } : null; },
      state: function () {
        var nb = beatNow(), li = songNow() && st.mode === "box" ? lanesAt(nb == null ? 0 : nb) : null;
        return {
          mode: st.mode, song: st.song, title: songNow() ? songNow().title : null, tune: st.tune, notes: st.notes, strokes: st.strokesN, picks: st.picks,
          ink: st.ink.length, blooms: st.blooms.length, plucks: st.pluckN, beat: nb == null ? null : +nb.toFixed(2),
          chord: li ? li.chord.sym : null, lanes: li ? li.lanes.slice() : null, running: st.running, paused: st.paused, autoPlays: st.autoPlays,
          playButton: st.g ? { x: Math.round(st.g.btn.play.x - st.g.br * 1.12), y: Math.round(st.g.btn.play.y - st.g.br * 1.12), w: Math.round(st.g.br * 2.24), h: Math.round(st.g.br * 2.24) } : null,
          discs: st.g ? st.g.discs.map(function (d) { return { x: Math.round(d.x), y: Math.round(d.y) }; }) : [],
          shelfButton: st.g ? { x: Math.round(st.g.btn.shelf.x), y: Math.round(st.g.btn.shelf.y) } : null
        };
      }
    };
  }

  function preview(canvas) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 300, H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#2a1654"); bg.addColorStop(1, "#150a2c");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    var cx = Math.min(34, W * 0.13), top = 8, bot = H - 8, rh = (bot - top) / 12, k;
    var lanes = [1, 4, 7, 11, 2];
    for (k = 0; k < 12; k++) {
      var y = bot - (k + 0.5) * rh, on = lanes.indexOf(k) >= 0, m = 60 + k;
      if (on) { c.fillStyle = rgba(noteCol(m), 0.2); c.fillRect(cx, y - rh * 0.45, W - cx, rh * 0.9); c.strokeStyle = rgba(noteGlow(m), 0.55); c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, y); c.lineTo(W, y); c.stroke(); }
      var tg = c.createLinearGradient(0, y - rh * 0.25, 0, y + rh * 0.25); tg.addColorStop(0, "#f1d27c"); tg.addColorStop(1, "#b07a1e");
      c.fillStyle = tg; rr(c, 6, y - rh * 0.22, cx - 8, rh * 0.44, rh * 0.22); c.fill();
    }
    [[0.28, 7, 0.9], [0.4, 11, 0.9], [0.52, 4, 0.9], [0.66, 1, 0.9]].forEach(function (p) {
      var x = cx + (W - cx) * p[0], y2 = bot - (p[1] + 0.5) * rh; c.fillStyle = "#ffd36b"; rr(c, x, y2 - rh * 0.32, (W - cx) * 0.1, rh * 0.64, rh * 0.32); c.fill();
    });
    var wv = [[0.62, 4], [0.7, 7], [0.78, 11], [0.86, 7], [0.93, 2]];
    wv.forEach(function (p) { var x = cx + (W - cx) * p[0], y3 = bot - (p[1] + 0.5) * rh; drawFlower(c, x, y3, rh * 1.2, noteGlow(60 + p[1]), 6, 0.3, 0.95); });
    c.strokeStyle = "rgba(255,226,122,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, 4); c.lineTo(cx, H - 4); c.stroke();
  }

  window.JazzBox = { create: create, preview: preview, events: events, buildEvents: buildEvents, BEAT: BEAT, SWING: SWING };
})();
