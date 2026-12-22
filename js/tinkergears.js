/* Tinker Gears (39th mode, v8i): a sunlit, tactile Montessori wooden & brass clockwork gear-board.
   A warm honey-birch pegboard with brass corner rivets and radial brass slide-rails holds seven huge
   chunky painted beechwood gears (1..7 = C4..B4) around a central Master Brass Drive Gear with a red
   wooden crank handle. Barnaby the Wooden Badger sits on the drive gear, smiling, winking and wiggling
   his ears as the gears turn.
   Mesh   - free-build harmony sandbox: tap a gear and it springs inward along its rail, meshes with the
            drive gear and counter-rotates tooth-for-tooth; up to 4 gears meshed, golden resonance arcs
            join their hubs and a carved chord plaque names the harmony with scale-degree numbers.
   Chords - tap any gear to slide its whole diatonic Triad or Jazz 7th cluster inward.
   Songs  - Wind-Up Brass Music Roll: 4 brand-new public-domain songs (Morning Mood, Long, Long Ago,
            Shoo Fly, Don't Bother Me, The Farmer in the Dell), melody + diatonic chords, Play/Stop on a
            silent clock, or tap anywhere to step through by hand.
   Crank  - tap or spin the central drive gear to boost the spin and cascade jj's notes of the meshed gears.
   Only drawing and interaction live here; app.js plays jj's real C4..B4 recordings through a shared
   compressor. No synthesized pitches, no clicks. */
(function () {
  "use strict";

  var TAU = Math.PI * 2;
  var COL = ["#E2243C", "#F58A1A", "#F6CC24", "#1FA85A", "#1F62E0", "#4A35C8", "#9B3FCC"];
  var LIGHT = ["#FF7A86", "#FFC06A", "#FFF08A", "#7BE3A2", "#7FB0FF", "#9A86FF", "#D69BFF"];
  var DEEP = ["#7A0E1E", "#8A4506", "#8C6A05", "#0A5A2E", "#0C2F8A", "#241A78", "#521A78"];
  var NUMS = ["1", "2", "3", "4", "5", "6", "7"];
  var CHARMS = ["apple", "star", "heart", "flower", "moon", "bird", "bell"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var NT_C = 18, NT_S = 12;           /* teeth: central drive gear, satellite gears */
  var MAX_MESH = 4;

  var TRIADS = [[0, 2, 4], [1, 3, 5], [2, 4, 6], [3, 5, 0], [4, 6, 1], [5, 0, 2], [6, 1, 3]];
  var TRIAD_NAMES = ["C", "Dm", "Em", "F", "G", "Am", "Bdim"];
  var SEVENTHS = [[0, 2, 4, 6], [1, 3, 5, 0], [2, 4, 6, 1], [3, 5, 0, 2], [4, 6, 1, 3], [5, 0, 2, 4], [6, 1, 3, 5]];
  var SEVENTH_NAMES = ["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7b5"];
  var CHORD_DEGS = {
    "C": [0, 2, 4], "Dm": [1, 3, 5], "Em": [2, 4, 6], "F": [3, 5, 0], "G": [4, 6, 1], "Am": [5, 0, 2], "Bdim": [6, 1, 3],
    "Cmaj7": [0, 2, 4, 6], "Dm7": [1, 3, 5, 0], "Em7": [2, 4, 6, 1], "Fmaj7": [3, 5, 0, 2], "G7": [4, 6, 1, 3], "Am7": [5, 0, 2, 4], "Bm7b5": [6, 1, 3, 5],
    "G6": [4, 6, 1, 2]
  };

  /* ---- Songs: brand-new public-domain songs, real melodies inside C4..B4, natural notes only.
     notes: [degree 0..6 or -1 = rest, beats]; chords: [start beat, chord name]. Beats are quarter notes. ---- */
  function rep8(seq, n) { var out = []; for (var i = 0; i < n; i++) out.push([seq, 0.5]); return out; }
  var SONGS = [
    { id: "morning", title: "Morning Mood", by: "Edvard Grieg, 1875", bpm: 138,
      notes: (function () {
        var bar1 = [[4, 0.5], [2, 0.5], [1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]];
        /* bar 2: four eighths, then four sixteenths, then an eighth */
        var bar2 = [[4, 0.5], [2, 0.5], [1, 0.5], [0, 0.5], [1, 0.25], [2, 0.25], [1, 0.25], [2, 0.25]];
        var bar3 = [[4, 0.5], [2, 0.5], [4, 0.5], [5, 0.5], [2, 0.5], [5, 0.5]];
        var bar4 = [[4, 0.5], [2, 0.5], [1, 0.5], [0, 1.5]];
        var line2end = [[4, 0.5], [2, 0.5], [1, 0.5], [0, 1.5]];
        return [].concat(bar1, bar2, bar3, bar4, bar1, bar2, bar3, line2end);
      })(),
      chords: [[0, "C"], [3, "G"], [6, "Am"], [9, "C"], [12, "C"], [15, "G"], [18, "Am"], [21, "C"]] },
    { id: "longlongago", title: "Long, Long Ago", by: "Thomas Haynes Bayly, 1833", bpm: 84,
      notes: [[0, 1.5], [1, 0.5], [2, 1], [2, 0.5], [3, 0.5], [4, 1], [5, 0.5], [4, 0.5], [2, 2],
              [4, 1], [3, 0.5], [2, 0.5], [1, 2], [3, 1], [2, 0.5], [1, 0.5], [0, 2],
              [0, 1.5], [1, 0.5], [2, 1], [2, 0.5], [3, 0.5], [4, 1], [5, 0.5], [4, 0.5], [2, 2],
              [4, 1], [3, 0.5], [2, 0.5], [1, 1], [2, 0.5], [1, 0.5], [0, 2],
              [4, 0.5], [3, 0.5], [3, 0.5], [2, 0.5], [1, 2], [3, 0.5], [2, 0.5], [2, 0.5], [1, 0.5], [0, 2],
              [4, 0.5], [3, 0.5], [3, 0.5], [2, 0.5], [1, 2], [3, 0.5], [2, 0.5], [2, 0.5], [1, 0.5], [0, 2]],
      chords: [[0, "C"], [8, "G"], [12, "C"], [24, "G"], [28, "C"], [32, "G"], [36, "C"], [40, "G"], [44, "C"]] },
    { id: "shoofly", title: "Shoo Fly, Don't Bother Me", by: "Traditional American, 1869", bpm: 104,
      notes: [[2, 0.5], [0, 1], [2, 0.5], [2, 0.5], [4, 0.5], [2, 1],
              [1, 0.5], [2, 0.5], [2, 0.5], [3, 0.5], [0, 1], [4, 0.5], [2, 1], [2, 0.5],
              [2, 0.5], [4, 0.5], [2, 0.5], [2, 0.5], [4, 0.5], [4, 0.5], [4, 0.5], [3, 0.5], [2, 0.5], [0, 0.5], [0, 1],
              [-1, 0.5], [2, 1.5], [2, 1.5], [2, 0.25], [2, 0.25], [2, 0.5], [3, 0.5], [2, 0.5],
              [1, 1.5], [-1, 0.5], [1, 1.5], [1, 1.5],
              [0, 0.5], [0, 0.25], [0, 0.25], [1, 0.5], [0, 0.5], [0, 1], [1, 1]],
      chords: [[0, "C"], [2, "G7"], [4, "C"], [8, "G7"], [10, "C"],
               [15, "C"], [20.5, "G7"], [25.5, "C"], [28.5, "G7"]] },
    { id: "farmer", title: "The Farmer in the Dell", by: "Traditional singing game, 1820s", bpm: 126,
      notes: [[4, 0.5], [0, 1], [0, 0.5], [0, 1], [0, 0.5], [0, 1.5], [0, 1], [1, 0.5],
              [2, 1], [2, 0.5], [2, 1], [2, 0.5], [2, 3],
              [4, 1.5], [4, 1], [5, 0.5], [4, 1], [2, 0.5], [0, 1], [1, 0.5], [2, 1], [2, 0.5], [1, 1], [1, 0.5], [0, 3]],
      chords: [[0, "C"], [18.5, "G"], [21.5, "C"]] }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h1, h2, t) {
    var a = hexRgb(h1), b = hexRgb(h2);
    return "rgb(" + Math.round(lerp(a[0], b[0], t)) + "," + Math.round(lerp(a[1], b[1], t)) + "," + Math.round(lerp(a[2], b[2], t)) + ")";
  }
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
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
  function mod(a, n) { return ((a % n) + n) % n; }
  function norm(a) { return mod(a + Math.PI, TAU) - Math.PI; }
  function byPitch(ds) { return ds.slice().sort(function (a, b) { return a - b; }); }
  function degsLabel(ds) { return byPitch(ds).map(function (d) { return NUMS[d]; }).join("-"); }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var x = byPitch(a), y = byPitch(b);
    for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }
  /* Name any set of meshed gears; jj prefers scale-degree numbers (1-3-5), never solfège. */
  function harmonyName(ds) {
    var s = byPitch(ds), i;
    if (s.length < 2) return "";
    /* chord tones listed from the root upward, e.g. "Am  ·  6-1-3", "Fmaj7  ·  4-6-1-3" */
    for (i = 0; i < 7; i++) if (sameSet(s, SEVENTHS[i])) return SEVENTH_NAMES[i] + "  ·  " + SEVENTHS[i].map(function (d) { return NUMS[d]; }).join("-");
    for (i = 0; i < 7; i++) if (sameSet(s, TRIADS[i])) return TRIAD_NAMES[i] + "  ·  " + TRIADS[i].map(function (d) { return NUMS[d]; }).join("-");
    if (s.length === 2) {
      var d = s[1] - s[0];
      var nm = (d === 1 || d === 6) ? "2nd" : (d === 2 || d === 5) ? "3rd" : d === 3 ? "4th" : "5th";
      return nm + "  ·  " + degsLabel(s);
    }
    return "Chord  ·  " + degsLabel(s);
  }
  function chordDegs(name) { return (CHORD_DEGS[name] || [0, 2, 4]).slice(); }

  /* ---------------- gear geometry ---------------- */
  /* Rounded wooden teeth: root circle rr, tip circle rt, N teeth. Tooth centre sits at angle
     rot + k*pitch. Returns nothing; builds path on c. */
  function gearOutline(c, N, rr0, rt, rot) {
    var p = TAU / N, i, a;
    var rootHalf = p * 0.24, tipHalf = p * 0.13;
    c.beginPath();
    for (i = 0; i < N; i++) {
      a = rot + i * p;
      var a0 = a - p * 0.5;
      if (i === 0) c.moveTo(Math.cos(a0) * rr0, Math.sin(a0) * rr0);
      c.arc(0, 0, rr0, a0, a - rootHalf, false);
      /* rising flank with rounded corners */
      c.quadraticCurveTo(Math.cos(a - rootHalf) * (rr0 + (rt - rr0) * 0.25), Math.sin(a - rootHalf) * (rr0 + (rt - rr0) * 0.25),
        Math.cos(a - tipHalf - p * 0.03) * (rr0 + (rt - rr0) * 0.7), Math.sin(a - tipHalf - p * 0.03) * (rr0 + (rt - rr0) * 0.7));
      c.quadraticCurveTo(Math.cos(a - tipHalf) * rt, Math.sin(a - tipHalf) * rt, Math.cos(a - tipHalf * 0.5) * rt, Math.sin(a - tipHalf * 0.5) * rt);
      c.arc(0, 0, rt, a - tipHalf * 0.5, a + tipHalf * 0.5, false);
      c.quadraticCurveTo(Math.cos(a + tipHalf) * rt, Math.sin(a + tipHalf) * rt,
        Math.cos(a + tipHalf + p * 0.03) * (rr0 + (rt - rr0) * 0.7), Math.sin(a + tipHalf + p * 0.03) * (rr0 + (rt - rr0) * 0.7));
      c.quadraticCurveTo(Math.cos(a + rootHalf) * (rr0 + (rt - rr0) * 0.25), Math.sin(a + rootHalf) * (rr0 + (rt - rr0) * 0.25),
        Math.cos(a + rootHalf) * rr0, Math.sin(a + rootHalf) * rr0);
    }
    c.closePath();
  }

  /* ---------------- carved charms (original simple wooden icons) ---------------- */
  function drawCharm(c, kind, s, col) {
    c.save();
    c.fillStyle = col;
    c.strokeStyle = col;
    c.lineWidth = s * 0.14; c.lineCap = "round"; c.lineJoin = "round";
    if (kind === "apple") {
      c.beginPath(); c.arc(-s * 0.22, s * 0.1, s * 0.42, 0, TAU); c.arc(s * 0.22, s * 0.1, s * 0.42, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(0, -s * 0.25); c.quadraticCurveTo(s * 0.05, -s * 0.6, s * 0.2, -s * 0.7); c.stroke();
    } else if (kind === "star") {
      c.beginPath();
      for (var k = 0; k < 10; k++) {
        var r = k % 2 ? s * 0.3 : s * 0.66, a = -Math.PI / 2 + k * Math.PI / 5;
        if (k === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath(); c.fill();
    } else if (kind === "heart") {
      c.beginPath();
      c.moveTo(0, s * 0.55);
      c.bezierCurveTo(-s * 0.9, -s * 0.05, -s * 0.4, -s * 0.75, 0, -s * 0.25);
      c.bezierCurveTo(s * 0.4, -s * 0.75, s * 0.9, -s * 0.05, 0, s * 0.55);
      c.fill();
    } else if (kind === "flower") {
      for (var p = 0; p < 5; p++) {
        var pa = p * TAU / 5 - Math.PI / 2;
        c.beginPath(); c.arc(Math.cos(pa) * s * 0.36, Math.sin(pa) * s * 0.36, s * 0.27, 0, TAU); c.fill();
      }
      c.fillStyle = "#fff4cc"; c.beginPath(); c.arc(0, 0, s * 0.18, 0, TAU); c.fill();
    } else if (kind === "moon") {
      c.beginPath();
      c.arc(0, 0, s * 0.6, Math.PI * 0.42, Math.PI * 1.62, false);
      c.quadraticCurveTo(-s * 0.05, -s * 0.1, s * 0.6 * Math.cos(Math.PI * 0.42), s * 0.6 * Math.sin(Math.PI * 0.42));
      c.closePath(); c.fill();
    } else if (kind === "bird") {
      c.beginPath();
      c.ellipse(0, s * 0.08, s * 0.55, s * 0.38, -0.2, 0, TAU); c.fill();
      c.beginPath(); c.arc(s * 0.38, -s * 0.25, s * 0.26, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(s * 0.6, -s * 0.27); c.lineTo(s * 0.85, -s * 0.18); c.lineTo(s * 0.6, -s * 0.1); c.fill();
      c.beginPath(); c.moveTo(-s * 0.45, 0); c.lineTo(-s * 0.85, -s * 0.3); c.lineTo(-s * 0.7, s * 0.15); c.fill();
    } else if (kind === "bell") {
      c.beginPath();
      c.moveTo(-s * 0.55, s * 0.35);
      c.quadraticCurveTo(-s * 0.35, s * 0.1, -s * 0.35, -s * 0.15);
      c.arc(0, -s * 0.15, s * 0.35, Math.PI, 0, false);
      c.quadraticCurveTo(s * 0.35, s * 0.1, s * 0.55, s * 0.35);
      c.closePath(); c.fill();
      c.beginPath(); c.arc(0, s * 0.5, s * 0.12, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ---------------- Barnaby the Wooden Badger (original carved-wood mascot) ---------------- */
  function drawBarnaby(c, x, y, s, t, spin, wink, cheer) {
    c.save();
    c.translate(x, y);
    var wig = Math.sin(t * (5 + spin * 6)) * (0.06 + Math.min(0.22, spin * 0.08)) + cheer * 0.2;
    /* ears */
    for (var side = -1; side <= 1; side += 2) {
      c.save();
      c.translate(side * s * 0.62, -s * 0.62);
      c.rotate(side * (0.25 + wig * side * side) + (side < 0 ? -wig : wig) * 0.6);
      c.fillStyle = "#3b2718";
      c.beginPath(); c.ellipse(0, -s * 0.08, s * 0.26, s * 0.32, 0, 0, TAU); c.fill();
      c.fillStyle = "#f3e3c6";
      c.beginPath(); c.ellipse(0, -s * 0.06, s * 0.12, s * 0.17, 0, 0, TAU); c.fill();
      c.restore();
    }
    /* head */
    var hg = c.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.1, 0, 0, s * 1.05);
    hg.addColorStop(0, "#fffaf0"); hg.addColorStop(0.7, "#f1e2c8"); hg.addColorStop(1, "#d3b992");
    c.fillStyle = hg;
    c.beginPath(); c.ellipse(0, 0, s * 0.86, s * 0.8, 0, 0, TAU); c.fill();
    c.strokeStyle = "rgba(90, 58, 28, 0.55)"; c.lineWidth = Math.max(1.5, s * 0.05); c.stroke();
    /* badger stripes */
    c.fillStyle = "#3a281b";
    for (var k = -1; k <= 1; k += 2) {
      c.beginPath();
      c.moveTo(k * s * 0.2, -s * 0.78);
      c.quadraticCurveTo(k * s * 0.62, -s * 0.4, k * s * 0.5, s * 0.22);
      c.quadraticCurveTo(k * s * 0.36, s * 0.05, k * s * 0.3, -s * 0.2);
      c.quadraticCurveTo(k * s * 0.24, -s * 0.5, k * s * 0.08, -s * 0.76);
      c.closePath(); c.fill();
    }
    /* cheeks */
    c.fillStyle = "rgba(240, 130, 120, 0.35)";
    c.beginPath(); c.ellipse(-s * 0.5, s * 0.25, s * 0.16, s * 0.1, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.5, s * 0.25, s * 0.16, s * 0.1, 0, 0, TAU); c.fill();
    /* eyes */
    var blink = (Math.sin(t * 0.9) > 0.985);
    c.fillStyle = "#241a12";
    c.strokeStyle = "#241a12"; c.lineWidth = Math.max(2, s * 0.07);
    if (wink > 0.3 || blink) {
      c.beginPath(); c.arc(-s * 0.3, -s * 0.05, s * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    } else {
      c.beginPath(); c.arc(-s * 0.3, -s * 0.06, s * 0.1, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(-s * 0.27, -s * 0.1, s * 0.035, 0, TAU); c.fill();
    }
    c.fillStyle = "#241a12";
    if (blink) { c.beginPath(); c.arc(s * 0.3, -s * 0.05, s * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    else {
      c.beginPath(); c.arc(s * 0.3, -s * 0.06, s * 0.1, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 0.33, -s * 0.1, s * 0.035, 0, TAU); c.fill();
    }
    /* muzzle & nose */
    c.fillStyle = "#fffaf0";
    c.beginPath(); c.ellipse(0, s * 0.34, s * 0.34, s * 0.25, 0, 0, TAU); c.fill();
    c.fillStyle = "#2a1d14";
    c.beginPath(); c.ellipse(0, s * 0.22, s * 0.13, s * 0.09, 0, 0, TAU); c.fill();
    /* smile (opens when cheering) */
    c.strokeStyle = "#2a1d14"; c.lineWidth = Math.max(1.5, s * 0.05);
    c.beginPath();
    if (cheer > 0.3) { c.fillStyle = "#7a2a2a"; c.ellipse(0, s * 0.43, s * 0.14, s * 0.1 * cheer + s * 0.03, 0, 0, TAU); c.fill(); }
    else { c.arc(0, s * 0.3, s * 0.18, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
    c.restore();
  }

  /* ============================ Game ============================ */
  function create(canvas, opts) {
    opts = opts || {};
    var c = canvas.getContext("2d");
    var hooks = {
      onNote: opts.onNote || function () {},
      onChord: opts.onChord || function () {},
      onArp: opts.onArp || function () {},
      onStop: opts.onStop || function () {}
    };
    var W = 390, H = 844, dpr = 1;
    var L = {};
    var running = false, raf = 0, lastT = 0, time = 0;

    var mode = "mesh";            /* mesh | chords | songs */
    var chordKind = "triad";      /* triad | jazz */
    var gears = [];
    for (var i = 0; i < 7; i++) gears.push({ k: i, pos: 0, v: 0, target: 0, flash: 0, spark: 0, press: 0, glowNext: 0 });
    var meshed = [];              /* mesh order (oldest first) */
    var songMesh = [];            /* gears held in by the song (chord) */
    var drive = { angle: 0, speed: 0.35, boost: 0 };
    var plaque = { text: "", sub: "", pop: 0 };
    var sparks = [], parts = [];
    var pointers = {};
    var btnFlash = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    var crankDrag = null;
    var crankKick = 0;
    var wink = 0, cheer = 0, barnabyTap = 0;
    var clearShow = 0;
    var song = { idx: 0, playing: false, step: 0, startT: 0, nextT: 0, starts: [], total: 0, done: 0, lastMel: -1, chordNow: "", roll: 0 };
    var rnd = mulberry(39039);
    var grain = [];

    function initDecor() {
      grain = [];
      for (var k = 0; k < 90; k++) grain.push({ x: rnd(), y: rnd(), len: 0.04 + rnd() * 0.16, w: 0.6 + rnd() * 1.6, a: 0.04 + rnd() * 0.08, dark: rnd() < 0.6 });
    }

    /* ---------- layout ---------- */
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
      var btnH = clamp(m * 0.078, 54, 78);
      var btnBottom = H - Math.max(10, H * 0.016);
      var btnTop = btnBottom - btnH;
      var gap = clamp(W * 0.022, 8, 22);
      var btnW = Math.min((W - gap * 4) / 3, btnH * 3.1);
      var totalW = btnW * 3 + gap * 2;
      var buttons = [];
      for (var b = 0; b < 3; b++) buttons.push({ x: (W - totalW) / 2 + b * (btnW + gap), y: btnTop, w: btnW, h: btnH });
      /* secondary row: Clear (mesh), Triad/Jazz toggle (chords), song controls (songs) */
      var rowH = clamp(m * 0.064, 46, 64);
      var rowBottom = btnTop - Math.max(8, m * 0.014);
      var rowTop = rowBottom - rowH;
      var plaqueH = clamp(m * 0.085, 52, 84);
      var plaqueY = Math.max(12, H * 0.018) + (land ? 0 : 4);
      var top = plaqueY + plaqueH + Math.max(8, m * 0.012);
      var bottom = rowTop - Math.max(6, m * 0.01);
      /* gears sit on an arc from lower-left around the top to lower-right */
      var a0 = Math.PI * 0.80, a1 = Math.PI * 2.20;
      var cx = W / 2;
      var angs = [];
      for (var q = 0; q < 7; q++) angs.push(a0 + (a1 - a0) * (q / 6));
      /* fit: largest satellite size whose resting ring (and the centre) stays inside the board area */
      var rt = Math.min(W, H);
      var R = 0, cy = (top + bottom) / 2;
      for (var iter = 0; iter < 60; iter++) {
        var rsT = rt * 0.845, pad = rsT * 1.12 + 4;
        /* centre y: leave room above for the top gear and below for the lowest gears */
        var up = 0, dn = 0, side = 0;
        angs.forEach(function (a) { up = Math.max(up, -Math.sin(a)); dn = Math.max(dn, Math.sin(a)); side = Math.max(side, Math.abs(Math.cos(a))); });
        var restGuess = rsT * 3.35;
        var cTop = top + pad + up * restGuess, cBot = bottom - pad - dn * restGuess;
        cy = cTop <= cBot ? (cTop + cBot) / 2 : (top + bottom) / 2;
        var fitsW = side * restGuess + pad <= W / 2;
        var fitsH = cTop <= cBot + 0.5;
        if (fitsW && fitsH) { R = restGuess; break; }
        rt *= 0.96;
      }
      if (!R) R = rt * 3.0;
      var rs = rt * 0.845;                 /* satellite tip radius */
      var rc = rt * 0.845 * NT_C / NT_S;   /* same tooth module: pitch radius proportional to teeth */
      var rpC = rc - rc * 0.07, rpS = rs - rs * 0.07;
      var slots = [];
      for (var k = 0; k < 7; k++) {
        var a = a0 + (a1 - a0) * (k / 6);
        slots.push({ a: a, ux: Math.cos(a), uy: Math.sin(a) });
      }
      var meshD = rpC + rpS;
      var restD = R;
      if (restD < meshD + rs * 0.55) restD = meshD + rs * 0.55;
      L = {
        m: m, land: land, buttons: buttons, rowTop: rowTop, rowH: rowH, btnTop: btnTop,
        plaque: { x: W / 2, y: plaqueY + plaqueH / 2, h: plaqueH, w: Math.min(W * 0.62, plaqueH * 6.2) },
        cx: cx, cy: cy, rt: rt, rs: rs, rc: rc, rpC: rpC, rpS: rpS, slots: slots, meshD: meshD, restD: restD,
        board: { x: W * 0.015, y: Math.max(6, H * 0.008), w: W * 0.97, h: rowTop - Math.max(6, H * 0.008) - 4 }
      };
      /* secondary controls */
      var cw = clamp(m * 0.2, 92, 150);
      L.clear = { x: W / 2 - cw / 2, y: rowTop, w: cw, h: rowH };
      var tw = clamp(m * 0.42, 190, 320);
      L.toggle = { x: W / 2 - tw / 2, y: rowTop, w: tw, h: rowH };
      var pw = clamp(rowH * 1.35, 60, 96);
      var chipsW = Math.min(W - pw - gap * 4, rowH * 9.5);
      var sx = (W - (chipsW + gap + pw)) / 2;
      L.chips = [];
      var chipW = (chipsW - gap * 0.6 * 3) / 4;
      for (var s = 0; s < 4; s++) L.chips.push({ x: sx + s * (chipW + gap * 0.6), y: rowTop, w: chipW, h: rowH });
      L.play = { x: sx + chipsW + gap, y: rowTop - rowH * 0.08, w: pw, h: rowH * 1.16 };
    }
    function gearDist(k) { return lerp(L.restD, L.meshD, gears[k].pos); }
    function gearPos(k) { var d = gearDist(k), s = L.slots[k]; return { x: L.cx + s.ux * d, y: L.cy + s.uy * d }; }
    function satRot(k) {
      var a = L.slots[k].a;
      var pS = TAU / NT_S, pC = TAU / NT_C;
      /* satellite angle phi: a tooth of the satellite faces the centre (direction a+PI) when
         a centre gap faces the satellite (direction a). Centre gap direction: drive + (j+1/2) pC = a. */
      var centreGapAtMesh = norm(a - drive.angle - pC / 2);
      /* when centre gap is aligned (centreGapAtMesh == 0) satellite tooth centre must be at a+PI */
      var phi = a + Math.PI + centreGapAtMesh * (NT_C / NT_S);
      return phi;
    }

    /* ---------- drawing: board ---------- */
    function drawBoard() {
      var g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#f3d7a0"); g.addColorStop(0.5, "#e9c487"); g.addColorStop(1, "#d9ad6a");
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      /* planks */
      var plankH = Math.max(70, L.m * 0.16);
      c.save();
      for (var y = 0, i = 0; y < H; y += plankH, i++) {
        c.fillStyle = i % 2 ? "rgba(255, 236, 196, 0.10)" : "rgba(150, 96, 36, 0.06)";
        c.fillRect(0, y, W, plankH);
        c.fillStyle = "rgba(120, 74, 28, 0.22)";
        c.fillRect(0, y, W, 1.5);
      }
      for (var k = 0; k < grain.length; k++) {
        var gr = grain[k];
        c.strokeStyle = gr.dark ? "rgba(128, 80, 30," + gr.a + ")" : "rgba(255, 240, 205," + (gr.a + 0.05) + ")";
        c.lineWidth = gr.w;
        var gx = gr.x * W, gy = gr.y * H, gl = gr.len * W;
        c.beginPath(); c.moveTo(gx, gy);
        c.bezierCurveTo(gx + gl * 0.3, gy + 3, gx + gl * 0.6, gy - 3, gx + gl, gy + 1);
        c.stroke();
      }
      c.restore();
      /* sunlit glow from top-left window */
      var sg = c.createRadialGradient(W * 0.12, H * 0.02, 0, W * 0.12, H * 0.02, Math.max(W, H) * 0.8);
      sg.addColorStop(0, "rgba(255, 250, 220, 0.42)"); sg.addColorStop(1, "rgba(255, 250, 220, 0)");
      c.fillStyle = sg; c.fillRect(0, 0, W, H);
      /* pegboard holes */
      var step = Math.max(34, L.m * 0.075);
      c.save();
      for (var py = step * 0.5; py < H; py += step) {
        for (var px = step * 0.5; px < W; px += step) {
          c.fillStyle = "rgba(110, 66, 22, 0.20)";
          c.beginPath(); c.arc(px, py, step * 0.055, 0, TAU); c.fill();
          c.fillStyle = "rgba(255, 240, 205, 0.35)";
          c.beginPath(); c.arc(px + 1, py + 1.2, step * 0.04, 0, TAU); c.fill();
        }
      }
      c.restore();
      /* frame edge & brass corner rivets */
      c.save();
      c.strokeStyle = "rgba(120, 72, 26, 0.55)"; c.lineWidth = Math.max(6, L.m * 0.014);
      rr(c, L.board.x, L.board.y, L.board.w, L.board.h, L.m * 0.03); c.stroke();
      var rv = Math.max(7, L.m * 0.016);
      var corners = [[L.board.x + rv * 1.8, L.board.y + rv * 1.8], [L.board.x + L.board.w - rv * 1.8, L.board.y + rv * 1.8],
        [L.board.x + rv * 1.8, L.board.y + L.board.h - rv * 1.8], [L.board.x + L.board.w - rv * 1.8, L.board.y + L.board.h - rv * 1.8]];
      corners.forEach(function (p) { drawRivet(c, p[0], p[1], rv); });
      c.restore();
    }
    function drawRivet(c, x, y, r) {
      var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, "#fff3c4"); g.addColorStop(0.5, "#e0b04a"); g.addColorStop(1, "#8a5e14");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = "#6e4a10"; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = "rgba(90, 58, 10, 0.7)";
      c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x + r * 0.5, y); c.stroke();
    }
    function drawRails() {
      for (var k = 0; k < 7; k++) {
        var s = L.slots[k];
        var d0 = L.meshD - L.rs * 0.2, d1 = L.restD + L.rs * 0.95;
        var x0 = L.cx + s.ux * d0, y0 = L.cy + s.uy * d0, x1 = L.cx + s.ux * d1, y1 = L.cy + s.uy * d1;
        var wRail = L.rs * 0.26;
        c.save();
        c.lineCap = "round";
        c.strokeStyle = "rgba(80, 48, 14, 0.25)"; c.lineWidth = wRail + 6;
        c.beginPath(); c.moveTo(x0 + 2, y0 + 4); c.lineTo(x1 + 2, y1 + 4); c.stroke();
        var g = c.createLinearGradient(x0 - s.uy * wRail, y0 + s.ux * wRail, x0 + s.uy * wRail, y0 - s.ux * wRail);
        g.addColorStop(0, "#8a5e14"); g.addColorStop(0.35, "#f2cf72"); g.addColorStop(0.6, "#d9a83e"); g.addColorStop(1, "#7a5010");
        c.strokeStyle = g; c.lineWidth = wRail;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        /* slot groove */
        c.strokeStyle = "rgba(80, 50, 8, 0.55)"; c.lineWidth = wRail * 0.28;
        c.beginPath(); c.moveTo(L.cx + s.ux * (d0 + wRail), L.cy + s.uy * (d0 + wRail)); c.lineTo(L.cx + s.ux * (d1 - wRail), L.cy + s.uy * (d1 - wRail)); c.stroke();
        /* rest notch */
        var nx = L.cx + s.ux * L.restD, ny = L.cy + s.uy * L.restD;
        drawRivet(c, L.cx + s.ux * (d1 + wRail * 0.2), L.cy + s.uy * (d1 + wRail * 0.2), wRail * 0.42);
        c.restore();
      }
    }

    /* ---------- drawing: gears ---------- */
    function drawWoodGear(c, N, rTip, rot, base, light, deep, thick) {
      c.save();
      /* shadow / thickness */
      c.save(); c.translate(0, thick);
      gearOutline(c, N, rTip * 0.84, rTip, rot);
      c.fillStyle = deep; c.fill();
      c.restore();
      gearOutline(c, N, rTip * 0.84, rTip, rot);
      var g = c.createRadialGradient(-rTip * 0.3, -rTip * 0.35, rTip * 0.1, 0, 0, rTip);
      g.addColorStop(0, light); g.addColorStop(0.65, base); g.addColorStop(1, mix(base, deep, 0.45));
      c.fillStyle = g; c.fill();
      c.strokeStyle = rgba(deep, 0.85); c.lineWidth = Math.max(1.5, rTip * 0.035); c.lineJoin = "round"; c.stroke();
      /* wood grain rings */
      c.save();
      gearOutline(c, N, rTip * 0.84, rTip * 0.98, rot); c.clip();
      c.rotate(rot * 0.3);
      c.strokeStyle = rgba(deep, 0.13); c.lineWidth = Math.max(1, rTip * 0.025);
      for (var q = 1; q <= 4; q++) {
        c.beginPath(); c.ellipse(rTip * 0.1, 0, rTip * 0.22 * q, rTip * 0.17 * q, 0.4, 0, TAU); c.stroke();
      }
      c.restore();
      c.restore();
    }
    function drawSatellite(k) {
      var G = gears[k], p = gearPos(k), r = L.rs;
      var rot = satRot(k);
      var meshy = G.pos > 0.6;
      c.save();
      c.translate(p.x, p.y);
      var sc = 1 + G.press * 0.04 + G.flash * 0.05;
      c.scale(sc, sc);
      if (G.glowNext > 0.05) {
        c.save();
        c.shadowColor = "rgba(255, 214, 90, 0.95)"; c.shadowBlur = 18 + 14 * G.glowNext * (0.6 + 0.4 * Math.sin(time * 6));
        c.fillStyle = "rgba(255, 220, 110, 0.35)";
        c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.fill();
        c.restore();
      }
      c.save();
      c.shadowColor = "rgba(70, 40, 10, 0.35)"; c.shadowBlur = r * 0.18; c.shadowOffsetY = r * 0.08;
      drawWoodGear(c, NT_S, r, rot, COL[k], LIGHT[k], DEEP[k], r * 0.09);
      c.restore();
      /* hub: pale beech disc */
      var hub = r * 0.56;
      var hg = c.createRadialGradient(-hub * 0.3, -hub * 0.3, hub * 0.1, 0, 0, hub);
      hg.addColorStop(0, "#fff4dc"); hg.addColorStop(1, "#e8c690");
      c.fillStyle = hg; c.beginPath(); c.arc(0, 0, hub, 0, TAU); c.fill();
      c.strokeStyle = "#b98a48"; c.lineWidth = Math.max(1.5, r * 0.035); c.stroke();
      /* brass hub ring */
      c.strokeStyle = meshy ? "#f6d36a" : "#caa04a"; c.lineWidth = Math.max(2, r * 0.05);
      c.beginPath(); c.arc(0, 0, hub * 0.98, 0, TAU); c.stroke();
      /* carved number and charm */
      c.save();
      c.font = "900 " + Math.round(hub * 0.95) + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = "rgba(255, 255, 255, 0.55)";
      c.fillText(NUMS[k], 1.5, -hub * 0.2 + 2);
      c.fillStyle = DEEP[k];
      c.fillText(NUMS[k], 0, -hub * 0.2);
      c.restore();
      c.save(); c.translate(0, hub * 0.5); drawCharm(c, CHARMS[k], hub * 0.4, rgba(DEEP[k], 0.85)); c.restore();
      /* flash */
      if (G.flash > 0.02) {
        c.save();
        gearOutline(c, NT_S, r * 0.84, r, rot);
        c.fillStyle = "rgba(255, 240, 170," + (0.45 * G.flash) + ")"; c.fill();
        c.restore();
      }
      c.restore();
    }

    function drawDrive() {
      var r = L.rc;
      c.save();
      c.translate(L.cx, L.cy);
      /* brass gear */
      c.save();
      c.shadowColor = "rgba(70, 40, 10, 0.4)"; c.shadowBlur = r * 0.16; c.shadowOffsetY = r * 0.08;
      c.save(); c.translate(0, r * 0.08);
      gearOutline(c, NT_C, r * 0.86, r, drive.angle); c.fillStyle = "#7a5010"; c.fill();
      c.restore();
      gearOutline(c, NT_C, r * 0.86, r, drive.angle);
      var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r);
      g.addColorStop(0, "#fff1b8"); g.addColorStop(0.45, "#e9bd55"); g.addColorStop(0.8, "#c08c26"); g.addColorStop(1, "#8a5e14");
      c.fillStyle = g; c.fill();
      c.shadowBlur = 0; c.shadowOffsetY = 0;
      c.strokeStyle = "#6e4a10"; c.lineWidth = Math.max(1.5, r * 0.025); c.lineJoin = "round"; c.stroke();
      c.restore();
      /* spokes holes */
      c.save(); c.rotate(drive.angle);
      for (var s = 0; s < 6; s++) {
        c.rotate(TAU / 6);
        c.fillStyle = "rgba(90, 56, 12, 0.55)";
        c.beginPath(); c.arc(r * 0.66, 0, r * 0.075, 0, TAU); c.fill();
        c.fillStyle = "rgba(255, 240, 190, 0.35)";
        c.beginPath(); c.arc(r * 0.66 + 1, r * 0.012, r * 0.05, 0, TAU); c.fill();
      }
      c.restore();
      /* central plate */
      var pr = r * 0.56;
      var pg = c.createRadialGradient(-pr * 0.3, -pr * 0.3, pr * 0.1, 0, 0, pr);
      pg.addColorStop(0, "#fff3c4"); pg.addColorStop(1, "#c99836");
      c.fillStyle = pg; c.beginPath(); c.arc(0, 0, pr, 0, TAU); c.fill();
      c.strokeStyle = "#7a5010"; c.lineWidth = Math.max(1.5, r * 0.03); c.stroke();
      c.restore();

      /* crank arm & red wooden handle (rotates with the drive gear) */
      c.save();
      c.translate(L.cx, L.cy);
      c.rotate(drive.angle + Math.PI * 0.25);
      var armL = r * 0.95;
      c.strokeStyle = "#8a5e14"; c.lineWidth = r * 0.13; c.lineCap = "round";
      c.beginPath(); c.moveTo(r * 0.2, 0); c.lineTo(armL, 0); c.stroke();
      c.strokeStyle = "#f0c860"; c.lineWidth = r * 0.06;
      c.beginPath(); c.moveTo(r * 0.22, -r * 0.02); c.lineTo(armL, -r * 0.02); c.stroke();
      var hx = armL, hy = 0, hw = r * 0.2, hh = r * 0.46;
      c.save();
      c.translate(hx, hy);
      var ks = 1 + crankKick * 0.12;
      c.scale(ks, ks);
      c.shadowColor = "rgba(60, 10, 10, 0.35)"; c.shadowBlur = 6; c.shadowOffsetY = 3;
      var rg = c.createLinearGradient(-hw, 0, hw, 0);
      rg.addColorStop(0, "#8e1424"); rg.addColorStop(0.4, "#e8404f"); rg.addColorStop(0.7, "#c8202f"); rg.addColorStop(1, "#7a0e1e");
      rr(c, -hw, -hh / 2, hw * 2, hh, hw * 0.8); c.fillStyle = rg; c.fill();
      c.shadowBlur = 0; c.shadowOffsetY = 0;
      c.strokeStyle = "#5a0a14"; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#f2cf72"; c.beginPath(); c.arc(0, 0, hw * 0.32, 0, TAU); c.fill();
      c.restore();
      c.restore();

      /* Barnaby on top of the central plate */
      var bs = r * 0.5;
      drawBarnaby(c, L.cx, L.cy - r * 0.02, bs, time, drive.speed, wink, cheer);
    }

    function drawArcs() {
      var list = mode === "songs" ? songMesh.slice() : meshed.slice();
      if (mode === "songs" && song.lastMel >= 0 && list.indexOf(song.lastMel) < 0) list.push(song.lastMel);
      if (list.length < 2) return;
      c.save();
      c.lineCap = "round";
      for (var i = 0; i < list.length; i++) {
        for (var j = i + 1; j < list.length; j++) {
          var a = gearPos(list[i]), b = gearPos(list[j]);
          var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          var qx = mx + (L.cx - mx) * 0.55, qy = my + (L.cy - my) * 0.55;
          var pulse = 0.65 + 0.35 * Math.sin(time * 4 + i + j);
          c.shadowColor = "rgba(255, 210, 80, 0.9)"; c.shadowBlur = 14;
          c.strokeStyle = "rgba(255, 214, 96," + (0.85 * pulse) + ")"; c.lineWidth = Math.max(3, L.rs * 0.09);
          c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(qx, qy, b.x, b.y); c.stroke();
          c.shadowBlur = 0;
          c.strokeStyle = "rgba(255, 250, 220," + (0.8 * pulse) + ")"; c.lineWidth = Math.max(1.2, L.rs * 0.03);
          c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(qx, qy, b.x, b.y); c.stroke();
        }
      }
      c.restore();
    }

    function drawSparks() {
      sparks.forEach(function (s) {
        var a = clamp(s.life / s.max, 0, 1);
        c.save();
        c.translate(s.x, s.y); c.rotate(s.rot);
        c.globalAlpha = a;
        c.fillStyle = s.col;
        c.shadowColor = "rgba(255, 220, 100, 0.9)"; c.shadowBlur = 8;
        var r = s.s * (0.5 + 0.5 * a);
        c.beginPath();
        for (var k = 0; k < 8; k++) {
          var rr2 = k % 2 ? r * 0.38 : r, an = k * Math.PI / 4;
          if (k === 0) c.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); else c.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2);
        }
        c.closePath(); c.fill();
        c.restore();
      });
      parts.forEach(function (p) {
        c.save();
        c.globalAlpha = clamp(p.life / p.max, 0, 1);
        c.fillStyle = p.col;
        c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill();
        c.restore();
      });
    }

    function drawPlaque() {
      var P = L.plaque;
      var txt = plaque.text, sub = plaque.sub;
      c.save();
      var pop = 1 + plaque.pop * 0.06;
      c.translate(P.x, P.y); c.scale(pop, pop);
      var w = P.w, h = P.h;
      c.shadowColor = "rgba(70, 40, 10, 0.35)"; c.shadowBlur = 10; c.shadowOffsetY = 4;
      var g = c.createLinearGradient(0, -h / 2, 0, h / 2);
      g.addColorStop(0, "#fbe6ba"); g.addColorStop(1, "#e2b878");
      rr(c, -w / 2, -h / 2, w, h, h * 0.22); c.fillStyle = g; c.fill();
      c.shadowBlur = 0; c.shadowOffsetY = 0;
      c.strokeStyle = "#9a6730"; c.lineWidth = 3; c.stroke();
      c.strokeStyle = "rgba(120, 74, 28, 0.35)"; c.lineWidth = 1.5;
      rr(c, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h * 0.16); c.stroke();
      drawRivet(c, -w / 2 + h * 0.22, 0, h * 0.08);
      drawRivet(c, w / 2 - h * 0.22, 0, h * 0.08);
      c.textAlign = "center"; c.textBaseline = "middle";
      if (sub) {
        c.fillStyle = "#7a4a1c";
        c.font = "800 " + Math.round(h * 0.26) + "px " + FONT;
        c.fillText(sub, 0, -h * 0.22, w * 0.84);
        c.fillStyle = "#4a2a10";
        c.font = "900 " + Math.round(h * (txt.length > 16 ? 0.32 : 0.4)) + "px " + FONT;
        c.fillText(txt, 0, h * 0.2, w * 0.84);
      } else {
        c.fillStyle = "#4a2a10";
        c.font = "900 " + Math.round(h * (txt.length > 18 ? 0.34 : 0.44)) + "px " + FONT;
        c.fillText(txt, 0, 1, w * 0.84);
      }
      c.restore();
    }

    function woodButton(b, label, active, flash, icon) {
      c.save();
      var sc = 1 - flash * 0.06;
      c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(sc, sc); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
      c.shadowColor = active ? "rgba(255, 200, 80, 0.85)" : "rgba(70, 40, 10, 0.35)"; c.shadowBlur = active ? 16 : 8; c.shadowOffsetY = active ? 0 : 4;
      c.fillStyle = "#8a5a26";
      rr(c, b.x, b.y + b.h * 0.08, b.w, b.h, b.h * 0.3); c.fill();
      var g = c.createLinearGradient(0, b.y, 0, b.y + b.h);
      if (active) { g.addColorStop(0, "#fff0b8"); g.addColorStop(0.55, "#f3c75a"); g.addColorStop(1, "#d59a2c"); }
      else { g.addColorStop(0, "#f7ddb0"); g.addColorStop(1, "#dcae6c"); }
      rr(c, b.x, b.y, b.w, b.h * 0.94, b.h * 0.3); c.fillStyle = g; c.fill();
      c.shadowBlur = 0; c.shadowOffsetY = 0;
      c.strokeStyle = active ? "#8a5a10" : "#9a6730"; c.lineWidth = 3; c.stroke();
      c.fillStyle = active ? "#4a2a06" : "#5a3414";
      var fs = Math.round(b.h * (b.w > b.h * 2.2 ? 0.4 : 0.3));
      c.font = "900 " + fs + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle";
      var ix = icon ? b.h * 0.42 : 0;
      c.fillText(label, b.x + b.w / 2 + ix * 0.6, b.y + b.h * 0.47, b.w - ix * 1.6 - 8);
      if (icon) icon(b.x + b.h * 0.5, b.y + b.h * 0.47, b.h * 0.24, active ? "#4a2a06" : "#5a3414");
      c.restore();
    }

    function drawControls() {
      var labels = ["Mesh", "Chords", "Songs"];
      for (var b = 0; b < 3; b++) {
        var active = (b === 0 && mode === "mesh") || (b === 1 && mode === "chords") || (b === 2 && mode === "songs");
        woodButton(L.buttons[b], labels[b], active, btnFlash[b]);
      }
      if (mode === "mesh") {
        var any = meshed.length > 0;
        c.save(); c.globalAlpha = any ? 1 : 0.55;
        woodButton(L.clear, "Clear", false, btnFlash[3]);
        c.restore();
      } else if (mode === "chords") {
        var t = L.toggle;
        woodButton(t, "", false, btnFlash[4]);
        var half = t.w / 2;
        ["Triad", "Jazz 7th"].forEach(function (lab, i) {
          var on = (i === 0 && chordKind === "triad") || (i === 1 && chordKind === "jazz");
          var x = t.x + i * half;
          if (on) {
            c.save();
            var g = c.createLinearGradient(0, t.y, 0, t.y + t.h);
            g.addColorStop(0, "#fff0b8"); g.addColorStop(1, "#e0a832");
            rr(c, x + 4, t.y + 4, half - 8, t.h * 0.94 - 8, t.h * 0.26); c.fillStyle = g; c.fill();
            c.strokeStyle = "#8a5a10"; c.lineWidth = 2; c.stroke();
            c.restore();
          }
          c.fillStyle = on ? "#4a2a06" : "#6a4422";
          c.font = "900 " + Math.round(t.h * 0.38) + "px " + FONT;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(lab, x + half / 2, t.y + t.h * 0.47);
        });
      } else {
        for (var s = 0; s < 4; s++) {
          var ch = L.chips[s];
          var on = s === song.idx;
          c.save();
          var sc = 1 - btnFlash[5 + s] * 0.06;
          c.translate(ch.x + ch.w / 2, ch.y + ch.h / 2); c.scale(sc, sc); c.translate(-(ch.x + ch.w / 2), -(ch.y + ch.h / 2));
          c.fillStyle = "#8a5a26"; rr(c, ch.x, ch.y + ch.h * 0.08, ch.w, ch.h, ch.h * 0.25); c.fill();
          var g2 = c.createLinearGradient(0, ch.y, 0, ch.y + ch.h);
          if (on) { g2.addColorStop(0, "#fff0b8"); g2.addColorStop(1, "#e0a832"); }
          else { g2.addColorStop(0, "#f7ddb0"); g2.addColorStop(1, "#dcae6c"); }
          rr(c, ch.x, ch.y, ch.w, ch.h * 0.94, ch.h * 0.25); c.fillStyle = g2; c.fill();
          c.strokeStyle = on ? "#8a5a10" : "#9a6730"; c.lineWidth = 2.5; c.stroke();
          /* music-roll pin holes */
          c.fillStyle = on ? "rgba(90, 58, 10, 0.55)" : "rgba(120, 74, 28, 0.4)";
          for (var hh = 0; hh < 3; hh++) { c.beginPath(); c.arc(ch.x + ch.w * (0.3 + hh * 0.2), ch.y + ch.h * 0.2, ch.h * 0.045, 0, TAU); c.fill(); }
          c.fillStyle = on ? "#4a2a06" : "#5a3414";
          c.font = "900 " + Math.round(ch.h * 0.42) + "px " + FONT;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(String(s + 1), ch.x + ch.w / 2, ch.y + ch.h * 0.6);
          c.restore();
        }
        var pb = L.play;
        c.save();
        var ps = 1 - btnFlash[9 % btnFlash.length] * 0.0;
        c.shadowColor = song.playing ? "rgba(255, 120, 90, 0.7)" : "rgba(120, 220, 120, 0.75)"; c.shadowBlur = 14;
        var cxp = pb.x + pb.w / 2, cyp = pb.y + pb.h / 2, rad = Math.min(pb.w, pb.h) / 2;
        var pg = c.createRadialGradient(cxp - rad * 0.3, cyp - rad * 0.3, rad * 0.1, cxp, cyp, rad);
        if (song.playing) { pg.addColorStop(0, "#ff9a86"); pg.addColorStop(1, "#c8202f"); }
        else { pg.addColorStop(0, "#a8ec9a"); pg.addColorStop(1, "#2e9a48"); }
        c.fillStyle = pg; c.beginPath(); c.arc(cxp, cyp, rad, 0, TAU); c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = "#fff4d6"; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#fffaf0";
        if (song.playing) {
          var q = rad * 0.34;
          rr(c, cxp - q, cyp - q, q * 2, q * 2, q * 0.25); c.fill();
        } else {
          c.beginPath(); c.moveTo(cxp - rad * 0.28, cyp - rad * 0.42); c.lineTo(cxp + rad * 0.45, cyp); c.lineTo(cxp - rad * 0.28, cyp + rad * 0.42); c.closePath(); c.fill();
        }
        c.restore();
      }
    }

    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBoard();
      drawRails();
      drawArcs();
      /* satellites: resting first, meshed on top */
      var order = [0, 1, 2, 3, 4, 5, 6].sort(function (a, b) { return gears[a].pos - gears[b].pos; });
      order.forEach(function (k) { if (gears[k].pos < 0.5) drawSatellite(k); });
      drawDrive();
      order.forEach(function (k) { if (gears[k].pos >= 0.5) drawSatellite(k); });
      drawSparks();
      drawPlaque();
      drawControls();
    }

    /* ---------- effects ---------- */
    function goldSparks(x, y, n) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * TAU, sp = L.rs * (1.2 + Math.random() * 2.2);
        sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.7, max: 0.7, s: L.rs * (0.08 + Math.random() * 0.1), rot: Math.random() * TAU, col: Math.random() < 0.5 ? "#ffe27a" : "#fff6c8" });
      }
    }
    function puff(x, y, col) {
      for (var k = 0; k < 6; k++) {
        var a = Math.random() * TAU;
        parts.push({ x: x, y: y, vx: Math.cos(a) * L.rs, vy: Math.sin(a) * L.rs, life: 0.5, max: 0.5, s: L.rs * 0.06, col: col });
      }
    }
    function setPlaque(text, sub) { plaque.text = text || ""; plaque.sub = sub || ""; plaque.pop = 1; }
    function updateMeshPlaque() {
      if (mode !== "mesh") return;
      if (meshed.length >= 2) setPlaque(harmonyName(meshed), "Meshed gears");
      else if (meshed.length === 1) setPlaque(NUMS[meshed[0]] + "  ·  " + ["C", "D", "E", "F", "G", "A", "B"][meshed[0]], "Mesh more gears for chords");
      else setPlaque("Tinker Gears", "Tap a gear to mesh it");
    }

    /* ---------- mechanics ---------- */
    function slideIn(k) { gears[k].target = 1; }
    function slideOut(k) { gears[k].target = 0; }
    function syncTargets() {
      for (var k = 0; k < 7; k++) {
        var inMesh = mode === "songs" ? (songMesh.indexOf(k) >= 0 || false) : meshed.indexOf(k) >= 0;
        gears[k].target = inMesh ? 1 : 0;
      }
    }
    function soundHarmony(list, name, source) {
      if (list.length >= 2) hooks.onChord(byPitch(list), { name: name || harmonyName(list), kind: list.length === 4 ? "seventh" : list.length === 3 ? "triad" : "interval", source: source || mode });
      else if (list.length === 1) hooks.onNote(list[0], { source: source || mode });
    }

    function tapMesh(k) {
      var idx = meshed.indexOf(k);
      var p = gearPos(k);
      if (idx >= 0) {
        meshed.splice(idx, 1);
        slideOut(k);
        puff(p.x, p.y, "#f2cf72");
        if (meshed.length) soundHarmony(meshed, null, "mesh-pop");
      } else {
        if (meshed.length >= MAX_MESH) {
          var old = meshed.shift();
          slideOut(old);
        }
        meshed.push(k);
        slideIn(k);
        gears[k].flash = 1;
        drive.boost = Math.min(3, drive.boost + 0.6);
        if (meshed.length >= 2) soundHarmony(meshed, null, "mesh");
        else hooks.onNote(k, { source: "mesh" });
      }
      syncTargets();
      updateMeshPlaque();
    }

    function tapChords(k) {
      var degs = chordKind === "jazz" ? SEVENTHS[k].slice() : TRIADS[k].slice();
      var name = chordKind === "jazz" ? SEVENTH_NAMES[k] : TRIAD_NAMES[k];
      meshed = byPitch(degs);
      syncTargets();
      degs.forEach(function (d) { gears[d].flash = 1; });
      drive.boost = Math.min(3, drive.boost + 0.8);
      cheer = 1;
      hooks.onChord(byPitch(degs), { name: name, kind: chordKind === "jazz" ? "seventh" : "triad", source: "chords" });
      setPlaque(name + "  ·  " + degs.map(function (d) { return NUMS[d]; }).join("-"), chordKind === "jazz" ? "Jazz 7th cluster" : "Triad cluster");
    }

    function clearAll() {
      meshed = [];
      songMesh = [];
      syncTargets();
      btnFlash[3] = 1;
      if (mode === "mesh") updateMeshPlaque();
    }

    function crankBoost(amount, source) {
      drive.boost = Math.min(5, drive.boost + (amount || 2.2));
      crankKick = 1;
      wink = 1;
      var list = mode === "songs" ? songMesh.slice() : meshed.slice();
      if (mode === "songs" && song.lastMel >= 0 && list.indexOf(song.lastMel) < 0) list.push(song.lastMel);
      list = byPitch(list);
      if (list.length) {
        hooks.onArp(list, { source: source || "crank" });
        list.forEach(function (d) { gears[d].flash = Math.max(gears[d].flash, 0.8); });
        cheer = 1;
      } else {
        goldSparks(L.cx, L.cy, 8);
      }
    }

    /* ---------- songs ---------- */
    function buildSong() {
      var S = SONGS[song.idx];
      var t = 0;
      song.starts = S.notes.map(function (n) { var s = t; t += n[1]; return s; });
      song.total = t;
      song.step = 0; song.playing = false; song.lastMel = -1; song.chordNow = ""; song.done = 0;
    }
    function chordAt(beat) {
      var S = SONGS[song.idx], name = S.chords.length ? S.chords[0][1] : "C";
      for (var i = 0; i < S.chords.length; i++) if (S.chords[i][0] <= beat + 1e-6) name = S.chords[i][1];
      return name;
    }
    function playSongStep(i, auto) {
      var S = SONGS[song.idx];
      var n = S.notes[i];
      if (!n) return;
      var beat = song.starts[i];
      var cname = chordAt(beat);
      var cdegs = chordDegs(cname);
      songMesh = cdegs.slice();
      syncTargets();
      song.chordNow = cname;
      if (n[0] >= 0) {
        var k = n[0];
        song.lastMel = k;
        gears[k].flash = 1; gears[k].spark = 1;
        var p = gearPos(k);
        goldSparks(p.x, p.y, 10);
        var union = cdegs.slice();
        if (union.indexOf(k) < 0) union.push(k);
        hooks.onChord(byPitch(union), { name: cname, kind: "song", source: auto ? "song-play" : "song-step", melody: k });
        drive.boost = Math.min(3, drive.boost + 0.35);
      }
      setPlaque(S.title, cname + "  ·  " + cdegs.map(function (d) { return NUMS[d]; }).join("-") + (n[0] >= 0 ? "    ♪ " + NUMS[n[0]] : ""));
    }
    function songPlay() {
      if (mode !== "songs") return;
      if (song.playing) { songStop(); return; }
      if (song.step >= SONGS[song.idx].notes.length) song.step = 0;
      song.playing = true;
      var spb = 60 / SONGS[song.idx].bpm;
      song.nextT = time + 0.05;
      song.startT = song.nextT - song.starts[song.step] * spb;
      song.done = 0;
    }
    function songStop() {
      song.playing = false;
      hooks.onStop();
    }
    function songStepManual() {
      if (mode !== "songs" || song.playing) return;
      var S = SONGS[song.idx];
      if (song.step >= S.notes.length) { song.step = 0; }
      /* skip rests */
      while (song.step < S.notes.length && S.notes[song.step][0] < 0) song.step++;
      if (song.step >= S.notes.length) { song.step = 0; }
      playSongStep(song.step, false);
      song.step++;
      if (song.step >= S.notes.length) { song.done = 1; cheer = 1; }
    }
    function selectSong(i) {
      songStop();
      song.idx = mod(i, 4);
      buildSong();
      songMesh = [];
      syncTargets();
      setPlaque(SONGS[song.idx].title, "Press ▶ or tap to wind it up");
    }
    function nextManualGear() {
      var S = SONGS[song.idx];
      var i = song.step >= S.notes.length ? 0 : song.step;
      while (i < S.notes.length && S.notes[i][0] < 0) i++;
      return i < S.notes.length ? S.notes[i][0] : S.notes[0][0];
    }

    function setMode(m) {
      if (m !== "mesh" && m !== "chords" && m !== "songs") return;
      if (song.playing) songStop();
      mode = m;
      meshed = [];
      songMesh = [];
      song.lastMel = -1;
      syncTargets();
      if (mode === "mesh") updateMeshPlaque();
      else if (mode === "chords") setPlaque(chordKind === "jazz" ? "Jazz 7th Clusters" : "Triad Clusters", "Tap any gear for its chord");
      else { buildSong(); setPlaque(SONGS[song.idx].title, "Press ▶ or tap to wind it up"); }
    }
    function setChordKind(kd) {
      chordKind = kd === "jazz" ? "jazz" : "triad";
      if (mode === "chords") { meshed = []; syncTargets(); setPlaque(chordKind === "jazz" ? "Jazz 7th Clusters" : "Triad Clusters", "Tap any gear for its chord"); }
    }

    /* ---------- update ---------- */
    function step(dt) {
      time += dt;
      drive.boost = Math.max(0, drive.boost - dt * 1.1);
      var targetSpeed = 0.35 + drive.boost * 0.9 + (song.playing ? 0.5 : 0);
      drive.speed = lerp(drive.speed, targetSpeed, Math.min(1, dt * 3));
      if (!crankDrag || !crankDrag.moved) drive.angle += drive.speed * dt;
      crankKick = Math.max(0, crankKick - dt * 3);
      wink = Math.max(0, wink - dt * 1.2);
      cheer = Math.max(0, cheer - dt * 1.4);
      plaque.pop = Math.max(0, plaque.pop - dt * 3);
      for (var b = 0; b < btnFlash.length; b++) btnFlash[b] = Math.max(0, btnFlash[b] - dt * 4);
      var ng = mode === "songs" && !song.playing ? nextManualGear() : -1;
      for (var k = 0; k < 7; k++) {
        var G = gears[k];
        /* spring toward target along rail */
        var acc = (G.target - G.pos) * 90 - G.v * 13;
        G.v += acc * dt;
        G.pos += G.v * dt;
        if (G.pos < -0.05) { G.pos = -0.05; G.v = 0; }
        if (G.pos > 1.08) { G.pos = 1.08; G.v *= -0.2; }
        G.flash = Math.max(0, G.flash - dt * 2.2);
        G.spark = Math.max(0, G.spark - dt * 2);
        G.press = Math.max(0, G.press - dt * 5);
        G.glowNext = lerp(G.glowNext, k === ng ? 1 : 0, Math.min(1, dt * 6));
      }
      sparks.forEach(function (s) { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += L.rs * 2 * dt; s.rot += dt * 6; });
      sparks = sparks.filter(function (s) { return s.life > 0; });
      parts.forEach(function (p) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; });
      parts = parts.filter(function (p) { return p.life > 0; });

      if (mode === "songs" && song.playing) {
        var S = SONGS[song.idx], spb = 60 / S.bpm;
        var guard = 0;
        while (song.playing && song.step < S.notes.length && time >= song.nextT && guard++ < 8) {
          playSongStep(song.step, true);
          song.step++;
          if (song.step < S.notes.length) song.nextT = song.startT + song.starts[song.step] * spb;
        }
        if (song.playing && song.step >= S.notes.length) {
          var endT = song.startT + song.total * spb;
          if (time >= endT) {
            song.playing = false;
            song.done = 1;
            cheer = 1;
            drive.boost = 3;
            setPlaque(S.title, "The End  ·  Press ▶ to wind again");
          }
        }
      }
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
    function hitGear(p) {
      var best = -1, bestD = 1e9;
      for (var k = 0; k < 7; k++) {
        var g = gearPos(k);
        var d = Math.hypot(p.x - g.x, p.y - g.y);
        if (d < L.rs * 1.12 && d < bestD) { best = k; bestD = d; }
      }
      if (best >= 0) return best;
      /* rail slot: anywhere along the gear's brass rail */
      for (var j = 0; j < 7; j++) {
        var s = L.slots[j];
        var vx = p.x - L.cx, vy = p.y - L.cy;
        var along = vx * s.ux + vy * s.uy;
        var perp = Math.abs(vx * -s.uy + vy * s.ux);
        if (along > L.meshD - L.rs * 0.3 && along < L.restD + L.rs * 1.25 && perp < L.rs * 0.62) return j;
      }
      /* nearest gear by angle if inside board area (toddler-forgiving) */
      return -1;
    }
    function hitDrive(p) {
      var d = Math.hypot(p.x - L.cx, p.y - L.cy);
      var hx = L.cx + Math.cos(drive.angle + Math.PI * 0.25) * L.rc * 0.95, hy = L.cy + Math.sin(drive.angle + Math.PI * 0.25) * L.rc * 0.95;
      return d < L.rc * 1.02 || Math.hypot(p.x - hx, p.y - hy) < L.rc * 0.36;
    }
    function tapGear(k) {
      if (!(k >= 0 && k <= 6)) return;
      gears[k].press = 1;
      if (mode === "mesh") tapMesh(k);
      else if (mode === "chords") tapChords(k);
      else songStepManual();
    }
    function onDown(e) {
      if (!running) return;
      e.preventDefault();
      var p = pt(e);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      for (var b = 0; b < 3; b++) {
        if (inRect(p, L.buttons[b], 6)) {
          btnFlash[b] = 1;
          setMode(["mesh", "chords", "songs"][b]);
          return;
        }
      }
      if (mode === "mesh" && inRect(p, L.clear, 6)) { clearAll(); return; }
      if (mode === "chords" && inRect(p, L.toggle, 6)) {
        btnFlash[4] = 1;
        setChordKind(p.x < L.toggle.x + L.toggle.w / 2 ? "triad" : "jazz");
        return;
      }
      if (mode === "songs") {
        for (var s = 0; s < 4; s++) if (inRect(p, L.chips[s], 5)) { btnFlash[5 + s] = 1; selectSong(s); return; }
        var pb = L.play;
        if (Math.hypot(p.x - (pb.x + pb.w / 2), p.y - (pb.y + pb.h / 2)) < Math.min(pb.w, pb.h) * 0.62) { songPlay(); return; }
      }
      var k = hitGear(p);
      if (k >= 0) { pointers[e.pointerId] = { kind: "gear" }; tapGear(k); return; }
      if (hitDrive(p)) {
        pointers[e.pointerId] = { kind: "crank" };
        crankDrag = { id: e.pointerId, a: Math.atan2(p.y - L.cy, p.x - L.cx), moved: false, acc: 0, x: p.x, y: p.y };
        return;
      }
      if (mode === "songs") { songStepManual(); return; }
      goldSparks(p.x, p.y, 3);
    }
    function onMove(e) {
      if (!running || !crankDrag || crankDrag.id !== e.pointerId) return;
      var p = pt(e);
      var a = Math.atan2(p.y - L.cy, p.x - L.cx);
      var da = norm(a - crankDrag.a);
      crankDrag.a = a;
      if (Math.hypot(p.x - crankDrag.x, p.y - crankDrag.y) > Math.max(10, L.m * 0.02)) crankDrag.moved = true;
      if (crankDrag.moved) {
        drive.angle += da;
        crankDrag.acc += Math.abs(da);
        drive.boost = Math.min(5, drive.boost + Math.abs(da) * 0.8);
        if (crankDrag.acc > 1.6) { crankDrag.acc = 0; crankBoost(1.2, "crank-spin"); }
      }
    }
    function onUp(e) {
      if (!running) return;
      if (crankDrag && crankDrag.id === e.pointerId) {
        if (!crankDrag.moved) {
          if (mode === "songs" && !song.playing) songStepManual();
          else crankBoost(2.4, "crank-tap");
        }
        else drive.boost = Math.min(5, drive.boost + 1);
        crankDrag = null;
      }
      delete pointers[e.pointerId];
    }
    function onResize() { if (running) computeLayout(); }

    function loop(now) {
      if (!running) return;
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running) return;
      running = true;
      lastT = 0;
      computeLayout();
      if (!grain.length) initDecor();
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
      song.playing = false;
      pointers = {}; crankDrag = null;
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
    }
    function reset() {
      mode = "mesh"; chordKind = "triad";
      for (var k = 0; k < 7; k++) gears[k] = { k: k, pos: 0, v: 0, target: 0, flash: 0, spark: 0, press: 0, glowNext: 0 };
      meshed = []; songMesh = [];
      drive = { angle: 0, speed: 0.35, boost: 0 };
      sparks = []; parts = []; pointers = {}; crankDrag = null;
      song.idx = 0; buildSong();
      computeLayout();
      updateMeshPlaque();
    }
    function state() {
      return {
        mode: mode, chordKind: chordKind, meshed: meshed.slice(), songMesh: songMesh.slice(),
        plaque: plaque.text, plaqueSub: plaque.sub,
        gears: gears.map(function (g, k) { var p = gearPos(k); return { pos: +g.pos.toFixed(2), x: p.x, y: p.y, rot: +satRot(k).toFixed(3) }; }),
        drive: { angle: +drive.angle.toFixed(3), speed: +drive.speed.toFixed(2) },
        song: { idx: song.idx, title: SONGS[song.idx].title, playing: song.playing, step: song.step, done: song.done, chord: song.chordNow, lastMel: song.lastMel },
        layout: {
          W: W, H: H, cx: L.cx, cy: L.cy,
          gears: [0, 1, 2, 3, 4, 5, 6].map(function (k) { var s = L.slots[k]; return { x: L.cx + s.ux * L.restD, y: L.cy + s.uy * L.restD, mx: L.cx + s.ux * L.meshD, my: L.cy + s.uy * L.meshD }; }),
          drive: { x: L.cx, y: L.cy, r: L.rc },
          buttons: L.buttons.map(function (b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }),
          clear: { x: L.clear.x + L.clear.w / 2, y: L.clear.y + L.clear.h / 2 },
          toggle: { x: L.toggle.x + L.toggle.w / 2, y: L.toggle.y + L.toggle.h / 2, xTriad: L.toggle.x + L.toggle.w * 0.25, xJazz: L.toggle.x + L.toggle.w * 0.75 },
          chips: L.chips.map(function (b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; }),
          play: { x: L.play.x + L.play.w / 2, y: L.play.y + L.play.h / 2 }
        }
      };
    }
    return {
      start: start, stop: stop, reset: reset, resize: computeLayout,
      tapGear: tapGear, setMode: setMode, setChordKind: setChordKind, clear: clearAll,
      crank: function () { crankBoost(2.4, "crank-tap"); },
      play: songPlay, selectSong: selectSong, stepSong: songStepManual,
      state: state
    };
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
    var bg = c.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#f3d7a0"); bg.addColorStop(1, "#d9ad6a");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(120, 74, 28, 0.18)"; c.lineWidth = 1;
    for (var y = 8; y < H; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    var cx = W * 0.5, cy = H * 0.56, rc = H * 0.36, rs = H * 0.2;
    var slots = [-Math.PI * 0.95, -Math.PI * 0.62, -Math.PI * 0.3, -Math.PI * 0.05 + 0.0];
    var angs = [Math.PI * 0.95, Math.PI * 1.22, Math.PI * 1.5, Math.PI * 1.78, Math.PI * 2.05];
    var idx = [0, 2, 3, 4, 6];
    for (var k = 0; k < 5; k++) {
      var a = angs[k], meshed = (k === 1 || k === 3);
      var d = rc + rs * 0.78 + (meshed ? 0 : rs * 0.55);
      var x = cx + Math.cos(a) * d, yy = cy + Math.sin(a) * d;
      c.strokeStyle = "#c99836"; c.lineWidth = rs * 0.22; c.lineCap = "round";
      c.beginPath(); c.moveTo(cx + Math.cos(a) * rc, cy + Math.sin(a) * rc); c.lineTo(cx + Math.cos(a) * (rc + rs * 2.2), cy + Math.sin(a) * (rc + rs * 2.2)); c.stroke();
      c.save(); c.translate(x, yy);
      gearOutline(c, NT_S, rs * 0.84, rs, -a * 1.5 + k);
      c.fillStyle = COL[idx[k]]; c.fill();
      c.strokeStyle = DEEP[idx[k]]; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = "#fff4dc"; c.beginPath(); c.arc(0, 0, rs * 0.55, 0, TAU); c.fill();
      c.fillStyle = DEEP[idx[k]]; c.font = "900 " + Math.round(rs * 0.62) + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(NUMS[idx[k]], 0, 1);
      c.restore();
    }
    c.save(); c.translate(cx, cy);
    gearOutline(c, NT_C, rc * 0.86, rc, 0.2);
    var g = c.createRadialGradient(-rc * 0.3, -rc * 0.3, 2, 0, 0, rc);
    g.addColorStop(0, "#fff1b8"); g.addColorStop(1, "#b8841f");
    c.fillStyle = g; c.fill();
    c.strokeStyle = "#6e4a10"; c.lineWidth = 1.2; c.stroke();
    c.restore();
    drawBarnaby(c, cx, cy, rc * 0.5, 0.3, 0.4, 0, 0);
    /* crank handle */
    c.save(); c.translate(cx, cy); c.rotate(0.8);
    c.fillStyle = "#d42a3a"; rr(c, rc * 0.85, -rc * 0.12, rc * 0.22, rc * 0.5, rc * 0.1); c.fill();
    c.restore();
  }

  window.TinkerGears = {
    create: create, drawPreview: drawPreview, preview: drawPreview,
    SONGS: SONGS, TRIADS: TRIADS, SEVENTHS: SEVENTHS, TRIAD_NAMES: TRIAD_NAMES, SEVENTH_NAMES: SEVENTH_NAMES,
    harmonyName: harmonyName, chordDegs: chordDegs
  };
})();
