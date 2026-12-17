/* Quilt Coaster (28th mode): a FIRST-PERSON ROLLER-COASTER RIDE through a patchwork-quilt countryside where the track's
   height IS the pitch. The child sits in the front car (two mittens on the safety bar) and rides forward in real 3D
   perspective (every point of the world is projected through a moving, tilting camera; the ground is a quilt of stitched
   fabric patches, the track is a felt ribbon on yarn posts, felt lollipop trees and cotton clouds go by).
   Every bar of the shared 96 BPM groove (clock from js/beat.js) the track SPLITS in two: the left branch rolls DOWN to a
   tunnel gate with the friend one note lower, the right branch climbs UP a hill to the friend one note higher (at 1 the
   left branch stays flat). Tap the left half of the screen = go down, the right half = go up: the chosen friend sings jj's
   recording at once and the points switch; no tap = the coaster picks by itself. Riding through the tunnel gate sings that
   friend exactly on the downbeat, so the route the child steers IS the tune (the melody contour is the hill profile).
   A felt ladder on the side shows how high (which number) the coaster is. Reach 7 at the top of Rainbow Hill: confetti,
   cheer (audio/cheers/), "Wheee!" (kid voice already in audio/donkey/), mittens go up and the coaster drops down the big
   hill through seven hoops that sing 7 6 5 4 3 2 1 on the beat, back to the valley for a new climb.
   Only drawing, animation and timing live here; app.js plays the audio. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h1, h2, t) { var a = hexRgb(h1), b = hexRgb(h2); return "#" + [0, 1, 2].map(function (i) { var v = Math.round(a[i] + (b[i] - a[i]) * t); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function jit(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - (1 - t) * (1 - t) * (1 - t); }
  function easeBack(t) { var s = 1.7; t -= 1; return 1 + (s + 1) * t * t * t + s * t * t; }

  /* ---------- the seven letter friends (original animals) ---------- */
  function eyes(c, s, open, look, y, dx) {
    y = y || 0; dx = dx || 7;
    if (open < 0.2) {
      c.strokeStyle = "#2b2230"; c.lineWidth = 2.2 * s; c.lineCap = "round";
      c.beginPath(); c.arc(-dx * s, y * s - 1 * s, 4 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.beginPath(); c.arc(dx * s, y * s - 1 * s, 4 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      return;
    }
    [-1, 1].forEach(function (k) {
      c.fillStyle = "#fff"; circ(c, k * dx * s, y * s, 4.6 * s); c.fill();
      c.fillStyle = "#2b2230"; circ(c, k * dx * s + (look || 0) * 1.5 * s, y * s + 0.5 * s, 2.8 * s); c.fill();
      c.fillStyle = "#fff"; circ(c, k * dx * s + (look || 0) * 1.5 * s - 1 * s, y * s - 1 * s, 1.1 * s); c.fill();
    });
  }
  function mouth(c, s, happy, y) {
    y = y == null ? 8 : y;
    c.strokeStyle = "#2b2230"; c.lineWidth = 2 * s; c.lineCap = "round";
    if (happy > 0.3) { c.fillStyle = "#b8324a"; c.beginPath(); c.ellipse(0, y * s, 4.2 * s, (1.5 + 2.5 * happy) * s, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.arc(0, (y - 2) * s, 3.5 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  }
  function blush(c, s, dx, y) { c.fillStyle = "rgba(255,110,130,0.45)"; circ(c, -dx * s, y * s, 3 * s); c.fill(); circ(c, dx * s, y * s, 3 * s); c.fill(); }
  /* kind per degree: 0 cat, 1 dog, 2 elephant, 3 frog, 4 owl, 5 bunny, 6 bear */
  function drawFriend(c, kind, x, y, s, o) {
    o = o || {};
    var open = o.awake == null ? 1 : o.awake, happy = o.happy || 0, col = COL[kind], dk = mix(COL[kind], "#000000", 0.28);
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    c.lineJoin = "round"; c.lineWidth = 2 * s; c.strokeStyle = dk;
    if (kind === 0) { // cat
      c.fillStyle = col; c.beginPath(); c.moveTo(-16 * s, -12 * s); c.lineTo(-19 * s, -30 * s); c.lineTo(-5 * s, -20 * s); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(16 * s, -12 * s); c.lineTo(19 * s, -30 * s); c.lineTo(5 * s, -20 * s); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#ffd1dc"; c.beginPath(); c.moveTo(-15 * s, -15 * s); c.lineTo(-16.5 * s, -25 * s); c.lineTo(-9 * s, -19 * s); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(15 * s, -15 * s); c.lineTo(16.5 * s, -25 * s); c.lineTo(9 * s, -19 * s); c.closePath(); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 21 * s, 18 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = dk; c.lineWidth = 1.6 * s; [-1, 1].forEach(function (k) { for (var w = -1; w <= 1; w++) { c.beginPath(); c.moveTo(k * 10 * s, (6 + w * 2.5) * s); c.lineTo(k * 24 * s, (4 + w * 5) * s); c.stroke(); } });
      eyes(c, s, open, 0, -2); c.fillStyle = "#ff8fa8"; c.beginPath(); c.moveTo(-2.5 * s, 5 * s); c.lineTo(2.5 * s, 5 * s); c.lineTo(0, 8 * s); c.closePath(); c.fill();
      mouth(c, s, happy, 11); blush(c, s, 14, 6);
    } else if (kind === 1) { // dog
      c.fillStyle = dk; c.beginPath(); c.ellipse(-19 * s, -2 * s, 6 * s, 13 * s, 0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(19 * s, -2 * s, 6 * s, 13 * s, -0.3, 0, TAU); c.fill();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 20 * s, 18 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = mix(COL[kind], "#ffffff", 0.55); c.beginPath(); c.ellipse(0, 8 * s, 10 * s, 7 * s, 0, 0, TAU); c.fill();
      eyes(c, s, open, 0, -4); c.fillStyle = "#2b2230"; c.beginPath(); c.ellipse(0, 5 * s, 3.4 * s, 2.5 * s, 0, 0, TAU); c.fill();
      mouth(c, s, happy, 11); blush(c, s, 14, 3);
    } else if (kind === 2) { // elephant
      c.fillStyle = mix(COL[kind], "#ffffff", 0.25); c.beginPath(); c.ellipse(-20 * s, -2 * s, 10 * s, 13 * s, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(20 * s, -2 * s, 10 * s, 13 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 18 * s, 18 * s, 0, 0, TAU); c.fill(); c.stroke();
      eyes(c, s, open, 0, -4);
      c.fillStyle = col; c.strokeStyle = dk; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(-4 * s, 3 * s); c.quadraticCurveTo(-5 * s, 16 * s, 2 * s, 20 * s + happy * 4 * s); c.quadraticCurveTo(7 * s, 21 * s, 6 * s, 15 * s);
      c.quadraticCurveTo(3 * s, 14 * s, 3 * s, 3 * s); c.closePath(); c.fill(); c.stroke();
      blush(c, s, 12, 3);
    } else if (kind === 3) { // frog
      c.fillStyle = col; [-1, 1].forEach(function (k) { circ(c, k * 11 * s, -14 * s, 8 * s); c.fill(); c.stroke(); });
      c.beginPath(); c.ellipse(0, 1 * s, 22 * s, 16 * s, 0, 0, TAU); c.fill(); c.stroke();
      [-1, 1].forEach(function (k) { if (open < 0.2) { c.strokeStyle = "#2b2230"; c.lineWidth = 2.2 * s; c.beginPath(); c.arc(k * 11 * s, -15 * s, 4 * s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); } else { c.fillStyle = "#fff"; circ(c, k * 11 * s, -15 * s, 5 * s); c.fill(); c.fillStyle = "#2b2230"; circ(c, k * 11 * s, -14 * s, 3 * s); c.fill(); } });
      mouth(c, s, Math.max(happy, 0.35), 6); blush(c, s, 16, 4);
    } else if (kind === 4) { // owl
      c.fillStyle = col; c.beginPath(); c.moveTo(-17 * s, -12 * s); c.lineTo(-20 * s, -26 * s); c.lineTo(-8 * s, -18 * s); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(17 * s, -12 * s); c.lineTo(20 * s, -26 * s); c.lineTo(8 * s, -18 * s); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(0, 0, 20 * s, 20 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = mix(COL[kind], "#ffffff", 0.6); [-1, 1].forEach(function (k) { circ(c, k * 8 * s, -3 * s, 8.5 * s); c.fill(); });
      eyes(c, s, open, 0, -3, 8);
      c.fillStyle = "#f5a623"; c.beginPath(); c.moveTo(-3 * s, 3 * s); c.lineTo(3 * s, 3 * s); c.lineTo(0, 8 * s + happy * 2 * s); c.closePath(); c.fill();
    } else if (kind === 5) { // bunny
      c.fillStyle = col; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * 8 * s, -26 * s, 5 * s, 15 * s, k * 0.15, 0, TAU); c.fill(); c.stroke(); });
      c.fillStyle = "#ffd1dc"; [-1, 1].forEach(function (k) { c.beginPath(); c.ellipse(k * 8 * s, -26 * s, 2.4 * s, 10 * s, k * 0.15, 0, TAU); c.fill(); });
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 19 * s, 17 * s, 0, 0, TAU); c.fill(); c.stroke();
      eyes(c, s, open, 0, -2); c.fillStyle = "#ff8fa8"; c.beginPath(); c.ellipse(0, 5 * s, 2.6 * s, 2 * s, 0, 0, TAU); c.fill();
      mouth(c, s, happy, 10); blush(c, s, 13, 5);
    } else { // bear
      c.fillStyle = col; [-1, 1].forEach(function (k) { circ(c, k * 15 * s, -15 * s, 7 * s); c.fill(); c.stroke(); });
      c.fillStyle = mix(COL[kind], "#ffffff", 0.4); [-1, 1].forEach(function (k) { circ(c, k * 15 * s, -15 * s, 3.6 * s); c.fill(); });
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 20 * s, 18 * s, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = mix(COL[kind], "#ffffff", 0.55); c.beginPath(); c.ellipse(0, 7 * s, 9 * s, 6.5 * s, 0, 0, TAU); c.fill();
      eyes(c, s, open, 0, -3); c.fillStyle = "#2b2230"; c.beginPath(); c.ellipse(0, 4.5 * s, 3.2 * s, 2.3 * s, 0, 0, TAU); c.fill();
      mouth(c, s, happy, 10); blush(c, s, 14, 3);
    }
    c.restore();
  }

  /* ---------- world constants (world units; z forward, y up) ---------- */
  var ZB = 9;          // world units travelled per beat
  var FORK_BEATS = 4;  // one fork per bar
  var SPLIT = 0.42;    // where in a fork segment the track splits
  var BX = 7;          // sideways spread of the two branches
  var LEVEL = 3.1;     // height per scale step
  var BASE = 2.2;      // height of note 1 above the quilt
  var EYE = 2.5;
  var FOG = 150;
  function LV(d) { return BASE + d * LEVEL; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var QUILT = ["#9fd38a", "#c3e59a", "#f6d97a", "#f7b5c8", "#a9d8f0", "#cbb7f0", "#ffd0a0", "#b9e3c6", "#f3e3b5"];
  var HAZE = "#dfeef7";
  function fogMix(hex, dz) { return mix(hex, HAZE, clamp((dz - 25) / (FOG - 25), 0, 0.92)); }
  function hash(a, b) { var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }

  function create(cv, opt) {
    opt = opt || {};
    var c = cv.getContext("2d");
    var W = 400, H = 800, F = 360, HZ = 300, running = false, raf = 0, lastT = 0, tt = 0;
    var segs = [], events = [], parts = [], flash = { a: 0, col: "#fff" }, fallback = 0;
    var cam = { x: 0, y: 0, z: 0, a: 0, p: 0 }, bt = 0, curDeg = 0, alt = 0;
    var taps = 0, sung = 0, summits = 0, rides = 0, idle = 0, hands = 0, beatPulse = 0, lastWholeBeat = -1, celeb = 0, banner = 0;
    var heard = {}, pressed = [0, 0], lastPick = -1, frozen = null, route = [];

    /* ---------- segments ---------- */
    function newFork(b0, d0, P) {
      var lo = Math.max(0, d0 - 1), hi = Math.min(6, d0 + 1);
      var s = { type: "fork", b0: b0, nb: FORK_BEATS, d0: d0, P: P, opts: [lo, hi], ch: -1, tapped: false, locked: false };
      segs.push(s); return s;
    }
    function segPos(s, bi, u) {
      // centre of the track at fraction u of segment s along branch bi (0 = left/down, 1 = right/up)
      var z = (s.b0 + u * s.nb) * ZB;
      if (s.type === "fork") {
        var pre = smooth(u / SPLIT), xs = s.P.x * (1 - 0.6 * pre);
        var v = smooth((u - SPLIT) / (1 - SPLIT)), vy = smooth((u - SPLIT * 0.8) / (1 - SPLIT * 0.8));
        var side = bi === 0 ? -1 : 1;
        return { x: xs + side * BX * v, y: s.P.y + (LV(s.opts[bi]) - s.P.y) * vy, z: z };
      }
      if (s.type === "summit") return { x: s.P.x * (1 - smooth(u)), y: s.P.y + Math.sin(u * Math.PI) * 0.6, z: z };
      // drop: crest for one beat, then a straight swoop down one level per beat to the valley
      var lvl = clamp(7 - 8 * u, 0, 6);
      var yy = LV(lvl);
      if (u < 1 / 8) yy = LV(6) + Math.sin(u * 8 * Math.PI) * 0.7;
      return { x: s.P.x + Math.sin(u * Math.PI * 2) * 5, y: yy, z: z };
    }
    function segEnd(s, bi) { return segPos(s, bi, 1); }
    function curSeg() {
      for (var i = 0; i < segs.length; i++) { var s = segs[i]; if (bt >= s.b0 && bt < s.b0 + s.nb) return s; }
      return segs[segs.length - 1];
    }
    function choosable() {
      for (var i = 0; i < segs.length; i++) { var s = segs[i]; if (s.type === "fork" && !s.locked) return s; }
      return null;
    }
    function nearChoosable() {
      // the fork the child is steering right now (not one far behind the summit and the big drop)
      var s = choosable();
      return s && s.b0 <= bt + FORK_BEATS + 0.01 ? s : null;
    }
    function lock(s) {
      if (s.locked) return;
      if (s.ch < 0) {
        // autopilot: mostly climb, sometimes roll down, so the ride sings scales and little turns by itself
        var up = Math.random() < (s.d0 === 0 ? 0.9 : 0.7);
        s.ch = up ? 1 : 0;
      }
      s.locked = true;
      var dn = s.opts[s.ch], endB = s.b0 + s.nb, P = segEnd(s, s.ch);
      route.push(dn); if (route.length > 24) route.shift();
      events.push({ beat: endB, deg: dn, kind: "gate", top: dn === 6 });
      if (dn === 6) {
        var sm = { type: "summit", b0: endB, nb: 4, P: { x: P.x, y: P.y }, locked: true };
        segs.push(sm);
        var dp = { type: "drop", b0: endB + 4, nb: 8, P: { x: 0, y: LV(6) }, locked: true };
        segs.push(dp);
        events.push({ beat: endB + 3, kind: "say", key: "wheee" });
        for (var j = 1; j <= 7; j++) events.push({ beat: dp.b0 + j, deg: 7 - j, kind: "hoop" });
        newFork(dp.b0 + dp.nb, 0, { x: segEnd(dp, 0).x, y: LV(0) });
      } else {
        newFork(endB, dn, { x: P.x, y: P.y });
      }
    }
    function advance() {
      // lock forks the coaster has reached the split of; drop segments far behind
      var guard = 0;
      while (guard++ < 50) {
        var s = choosable();
        if (!s) break;
        if (bt >= s.b0 + s.nb * SPLIT) lock(s); else break;
      }
      while (segs.length > 2 && segs[0].b0 + segs[0].nb < bt - 2) segs.shift();
    }
    function trainPos(b) {
      for (var i = 0; i < segs.length; i++) {
        var s = segs[i];
        if (b >= s.b0 && b <= s.b0 + s.nb) {
          var u = (b - s.b0) / s.nb, bi = s.type === "fork" ? (s.locked ? s.ch : (s.ch < 0 ? 1 : s.ch)) : 0;
          if (s.type === "fork" && !s.locked && u > SPLIT) bi = 1;
          return segPos(s, bi, u);
        }
      }
      var l = segs[segs.length - 1];
      return segPos(l, l.type === "fork" ? Math.max(0, l.ch) : 0, 0);
    }

    /* ---------- layout / projection ---------- */
    function resize() {
      var r = cv.getBoundingClientRect();
      W = Math.max(40, Math.round(r.width || window.innerWidth)); H = Math.max(30, Math.round(r.height || window.innerHeight));
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      F = Math.min(W * 0.95, H * 0.78);
    }
    function proj(x, y, z) {
      var dz = z - cam.z;
      if (dz < 0.6) return null;
      var k = F / dz;
      return { x: W / 2 + ((x - cam.x) / dz - cam.a) * F, y: HZ - ((y - cam.y) / dz - cam.p) * F, k: k, dz: dz };
    }
    function btnGeo(side) {
      var R = Math.max(34, Math.min(W * 0.16, H * 0.14, 92));
      return { x: side ? W - R * 1.2 : R * 1.2, y: H - R * 1.3, r: R };
    }

    /* ---------- effects ---------- */
    function burst(x, y, col, n, sp) {
      for (var k = 0; k < n; k++) { var a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, life: 0.9 + Math.random() * 0.5, t: 0, col: col, r: 4 + Math.random() * 5, rot: Math.random() * TAU, heart: Math.random() < 0.5 }); }
    }
    function confetti(n) {
      for (var k = 0; k < n; k++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 70, vy: 90 + Math.random() * 120, life: 3.4, t: 0, col: BRIGHT[k % 7], r: 4 + Math.random() * 5, rot: Math.random() * TAU, conf: true });
    }
    function sing(deg, beatIdx) { sung++; heard[deg] = 1; if (opt.onSing) opt.onSing(deg, beatIdx); }

    /* ---------- update ---------- */
    function update(dt) {
      tt += dt; idle += dt;
      var cl = opt.clock && opt.clock(), step = 60 / 96, tg;
      if (cl && cl.t0 != null) { tg = cl.now - cl.t0; step = cl.step; fallback = 0; } else { fallback += dt; tg = fallback; }
      if (frozen != null) tg = frozen * step;
      bt = Math.max(0, tg / step);
      advance();
      // events: notes are handed to app.js a moment ahead so they start exactly on the beat on the audio clock
      for (var i = 0; i < events.length; i++) {
        var e = events[i], dtb = (e.beat - bt) * step;
        if (!e.sent && dtb < 0.12) {
          e.sent = true;
          if (dtb > -0.25) {
            if (e.kind === "say") { if (opt.onSay) opt.onSay(e.key); }
            else sing(e.deg, e.beat);
          }
        }
        if (!e.shown && bt >= e.beat) {
          e.shown = true;
          if (e.kind !== "say") {
            curDeg = e.deg; flash.a = e.kind === "hoop" ? 0.28 : 0.4; flash.col = BRIGHT[e.deg];
            burst(W / 2, HZ + H * 0.05, BRIGHT[e.deg], e.kind === "hoop" ? 10 : 18, 260);
            if (e.top) {
              summits++; celeb = 1; banner = 1; confetti(110);
              if (opt.onFinale) opt.onFinale();
            }
            if (e.kind === "hoop" && e.deg === 0) rides++;
          }
        }
      }
      events = events.filter(function (e) { return !(e.sent && e.shown && e.beat < bt - 2); });
      // camera rides on the track, looking a little along the slope and the bend
      var p = trainPos(bt), q = trainPos(bt + 0.9);
      cam.x = p.x; cam.y = p.y + EYE; cam.z = p.z - 1.2;
      var dzq = Math.max(1, q.z - p.z);
      var ta = clamp((q.x - p.x) / dzq * 0.8, -0.35, 0.35), tp = clamp((q.y - p.y) / dzq * 0.9, -0.45, 0.4);
      cam.a += (ta - cam.a) * Math.min(1, dt * 5); cam.p += (tp - cam.p) * Math.min(1, dt * 5);
      HZ = H * 0.4;
      alt = clamp((p.y - BASE) / LEVEL, 0, 6);
      var wb = Math.floor(bt);
      if (wb !== lastWholeBeat) { lastWholeBeat = wb; beatPulse = 1; }
      beatPulse = Math.max(0, beatPulse - dt * 3);
      var s = curSeg();
      var handsUp = s && (s.type === "drop" || s.type === "summit") ? 1 : 0;
      hands += (handsUp - hands) * Math.min(1, dt * 6);
      flash.a = Math.max(0, flash.a - dt * 1.4);
      celeb = Math.max(0, celeb - dt * 0.22);
      banner = Math.max(0, banner - dt * 0.3);
      pressed[0] = Math.max(0, pressed[0] - dt * 2.5); pressed[1] = Math.max(0, pressed[1] - dt * 2.5);
      for (i = parts.length - 1; i >= 0; i--) {
        var pt = parts[i]; pt.t += dt;
        if (pt.t > pt.life) { parts.splice(i, 1); continue; }
        pt.vy += (pt.conf ? 30 : 420) * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += dt * 3;
        if (pt.conf) pt.x += Math.sin(tt * 3 + i) * 0.6;
      }
    }

    /* ---------- drawing ---------- */
    function felt(fill, dash, lw) {
      c.fillStyle = fill; c.fill();
      if (dash) { c.save(); c.setLineDash([dash, dash * 0.8]); c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = lw || 1.5; c.stroke(); c.restore(); }
    }
    function drawSky() {
      var top = Math.min(HZ, H);
      var g = c.createLinearGradient(0, 0, 0, Math.max(10, top));
      g.addColorStop(0, "#7cc7f2"); g.addColorStop(1, HAZE);
      c.fillStyle = g; c.fillRect(0, 0, W, Math.max(0, top) + 2);
      var sh = -cam.a * F * 0.4;
      // felt sun with a face
      var sx = W * 0.8 + sh * 0.2, sy = Math.min(HZ - 30, H * 0.12 + 20);
      c.fillStyle = "rgba(255,230,120,0.35)"; circ(c, sx, sy, 42 + beatPulse * 6); c.fill();
      c.beginPath(); c.arc(sx, sy, 30, 0, TAU); felt("#ffd84a", 4, 2);
      c.fillStyle = "#6b4a1a"; circ(c, sx - 9, sy - 3, 3); c.fill(); circ(c, sx + 9, sy - 3, 3); c.fill();
      c.strokeStyle = "#6b4a1a"; c.lineWidth = 2.5; c.beginPath(); c.arc(sx, sy + 3, 8, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      // cotton clouds
      for (var k = 0; k < 4; k++) {
        var cx = ((k * 0.31 + tt * 0.008 + 0.1) % 1.2 - 0.1) * W + sh * 0.3, cy = HZ - H * (0.12 + 0.07 * (k % 2)) - 20;
        if (cy < -40) continue;
        c.fillStyle = "rgba(255,255,255,0.95)";
        [[-22, 4, 16], [0, -6, 22], [24, 3, 16], [8, 8, 15], [-10, 9, 13]].forEach(function (b) { circ(c, cx + b[0], cy + b[1], b[2]); c.fill(); });
      }
      // Rainbow Hill far away, with a flag at the top
      var mx = W * 0.5 + sh, my = HZ + 2, mw = Math.min(W, H) * 0.55, mh = mw * 0.42;
      for (var b = 0; b < 7; b++) {
        var f = 1 - b * 0.12;
        c.beginPath(); c.moveTo(mx - mw * f, my); c.quadraticCurveTo(mx, my - mh * f * 2, mx + mw * f, my); c.closePath();
        c.fillStyle = mix(COL[b], HAZE, 0.45); c.fill();
      }
      c.strokeStyle = "#8a6a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(mx, my - mh * 1.18); c.lineTo(mx, my - mh * 1.18 - 22); c.stroke();
      c.fillStyle = "#ff5d95"; c.beginPath(); c.moveTo(mx, my - mh * 1.18 - 22); c.lineTo(mx + 16, my - mh * 1.18 - 17 + Math.sin(tt * 6) * 2); c.lineTo(mx, my - mh * 1.18 - 12); c.fill();
      // soft felt hills on the horizon
      for (var h2 = 0; h2 < 2; h2++) {
        c.beginPath(); c.moveTo(0, HZ + 2);
        for (var x = 0; x <= W + 20; x += 20) c.lineTo(x, HZ + 2 - (14 + h2 * 10) * (1 + Math.sin((x - sh * (0.5 + h2 * 0.3)) * 0.012 + h2 * 2)) * 0.8);
        c.lineTo(W, HZ + 2); c.closePath(); c.fillStyle = mix(h2 ? "#9fd38a" : "#b9e3c6", HAZE, 0.45 - h2 * 0.15); c.fill();
      }
    }
    function drawGround() {
      c.fillStyle = mix("#b9e3c6", HAZE, 0.6); c.fillRect(0, Math.max(0, HZ), W, H);
      var P = 10, iz0 = Math.floor((cam.z + 1.5) / P), iz1 = Math.floor((cam.z + FOG) / P);
      for (var iz = iz1; iz >= iz0; iz--) {
        var z0 = Math.max(iz * P, cam.z + 1.5), z1 = (iz + 1) * P, dzm = (z0 + z1) / 2 - cam.z;
        var half = dzm * W / F * 0.75 + 20, ix0 = Math.floor((cam.x - half) / P), ix1 = Math.floor((cam.x + half) / P);
        for (var ix = ix0; ix <= ix1; ix++) {
          var a = proj(ix * P, 0, z0), b = proj(ix * P + P, 0, z0), d = proj(ix * P + P, 0, z1), e = proj(ix * P, 0, z1);
          if (!a || !b || !d || !e) continue;
          var hcol = QUILT[Math.floor(hash(ix, iz) * QUILT.length)];
          c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(d.x, d.y); c.lineTo(e.x, e.y); c.closePath();
          c.fillStyle = fogMix(hcol, dzm); c.fill();
          if (dzm < 70) {
            c.save(); c.setLineDash([Math.max(1.5, 3 * a.k * 0.25), Math.max(1.5, 3 * a.k * 0.2)]);
            c.strokeStyle = "rgba(255,255,255," + (0.7 * (1 - dzm / 70)).toFixed(3) + ")"; c.lineWidth = Math.max(0.6, a.k * 0.12); c.stroke(); c.restore();
            var pat = hash(iz, ix);
            if (pat < 0.35) { // felt polka dots
              c.fillStyle = "rgba(255,255,255," + (0.55 * (1 - dzm / 70)).toFixed(3) + ")";
              for (var q = 0; q < 4; q++) { var pp = proj(ix * P + 2.5 + (q % 2) * 5, 0, (z0 + z1) / 2 + (q < 2 ? -2 : 2)); if (pp) { c.beginPath(); c.ellipse(pp.x, pp.y, pp.k * 0.8, pp.k * 0.35, 0, 0, TAU); c.fill(); } }
            }
          }
        }
      }
    }
    function sprites() {
      var L = [];
      // track pieces for every visible segment and branch
      segs.forEach(function (s) {
        var branches = s.type === "fork" ? [0, 1] : [0];
        branches.forEach(function (bi) {
          var n = s.type === "fork" ? 16 : (s.type === "drop" ? 32 : 12), prev = null;
          for (var j = 0; j <= n; j++) {
            var u = j / n;
            if (s.type === "fork" && bi === 0 && u < SPLIT - 0.02) { prev = null; continue; } // shared part drawn once
            var p = segPos(s, bi, u);
            if (prev && p.z > cam.z + 0.8 && p.z - cam.z < FOG) {
              var col = s.type === "fork" ? (u > SPLIT ? COL[s.opts[bi]] : "#d9b48a") : (s.type === "drop" ? COL[clamp(Math.round(7 - 8 * u), 0, 6)] : "#ff5d95");
              var dim = s.type === "fork" && s.locked && s.ch !== bi && u > SPLIT;
              L.push({ z: (p.z + prev.z) / 2, k: "rail", a: prev, b: p, col: col, dim: dim, tie: j % 2 === 0 });
              if (j % 3 === 0) L.push({ z: p.z + 0.01, k: "post", p: p, dim: dim });
            }
            prev = p;
          }
          if (s.type === "fork") { var g = segEnd(s, bi); L.push({ z: g.z, k: "gate", p: g, deg: s.opts[bi], s: s, bi: bi }); }
        });
        if (s.type === "summit") { var m = segPos(s, 0, 0.55); L.push({ z: m.z, k: "rainbow", p: m }); }
        if (s.type === "drop") for (var j2 = 1; j2 <= 7; j2++) { var h = segPos(s, 0, j2 / 8); L.push({ z: h.z, k: "hoop", p: h, deg: 7 - j2, beat: s.b0 + j2 }); }
      });
      // felt lollipop trees and flowers on the quilt, away from the track
      var P = 12, iz0 = Math.floor((cam.z + 2) / P), iz1 = Math.floor((cam.z + FOG * 0.85) / P);
      for (var iz = iz0; iz <= iz1; iz++) {
        for (var ix = -6; ix <= 6; ix++) {
          var r = hash(ix * 3.1, iz * 1.7); if (r > 0.42) continue;
          var x = ix * P + (hash(iz, ix) - 0.5) * 6, z = iz * P + hash(ix, iz * 2) * P;
          if (Math.abs(x) < 20) continue;
          L.push({ z: z, k: r < 0.26 ? "tree" : "flower", x: x, kind: Math.floor(hash(ix, iz + 9) * 7) });
        }
      }
      L.sort(function (A, B) { return B.z - A.z; });
      return L;
    }
    function drawRail(o) {
      var hw = 1.0, a = o.a, b = o.b;
      var A1 = proj(a.x - hw, a.y, a.z), A2 = proj(a.x + hw, a.y, a.z), B1 = proj(b.x - hw, b.y, b.z), B2 = proj(b.x + hw, b.y, b.z);
      if (!A1 || !A2 || !B1 || !B2) return;
      var A3 = proj(a.x - hw, a.y - 0.7, a.z), A4 = proj(a.x + hw, a.y - 0.7, a.z), B3 = proj(b.x - hw, b.y - 0.7, b.z), B4 = proj(b.x + hw, b.y - 0.7, b.z);
      var dz = (A1.dz + B1.dz) / 2;
      c.globalAlpha = o.dim ? 0.55 : 1;
      // felt side skirt (gives the ribbon thickness)
      c.beginPath(); c.moveTo(A1.x, A1.y); c.lineTo(B1.x, B1.y); c.lineTo(B3.x, B3.y); c.lineTo(A3.x, A3.y); c.closePath(); c.fillStyle = fogMix(mix(o.col, "#000000", 0.3), dz); c.fill();
      c.beginPath(); c.moveTo(A2.x, A2.y); c.lineTo(B2.x, B2.y); c.lineTo(B4.x, B4.y); c.lineTo(A4.x, A4.y); c.closePath(); c.fill();
      // top of the ribbon
      c.beginPath(); c.moveTo(A1.x, A1.y); c.lineTo(B1.x, B1.y); c.lineTo(B2.x, B2.y); c.lineTo(A2.x, A2.y); c.closePath();
      c.fillStyle = fogMix(mix(o.col, "#ffffff", 0.25), dz); c.fill();
      if (o.tie) { c.strokeStyle = fogMix("#7a4a2a", dz); c.lineWidth = Math.max(0.8, A1.k * 0.22); c.beginPath(); c.moveTo(A1.x, A1.y); c.lineTo(A2.x, A2.y); c.stroke(); }
      // two rails with stitching
      c.strokeStyle = fogMix("#fff7e6", dz); c.lineWidth = Math.max(0.8, A1.k * 0.16);
      c.beginPath(); c.moveTo(A1.x + (A2.x - A1.x) * 0.15, A1.y + (A2.y - A1.y) * 0.15); c.lineTo(B1.x + (B2.x - B1.x) * 0.15, B1.y + (B2.y - B1.y) * 0.15); c.stroke();
      c.beginPath(); c.moveTo(A1.x + (A2.x - A1.x) * 0.85, A1.y + (A2.y - A1.y) * 0.85); c.lineTo(B1.x + (B2.x - B1.x) * 0.85, B1.y + (B2.y - B1.y) * 0.85); c.stroke();
      c.globalAlpha = 1;
    }
    function drawPost(o) {
      var p = o.p, t = proj(p.x, p.y - 0.7, p.z), g = proj(p.x, 0, p.z);
      if (!t || !g) return;
      c.globalAlpha = o.dim ? 0.5 : 1;
      c.strokeStyle = fogMix("#b07a4a", t.dz); c.lineWidth = Math.max(1, t.k * 0.4); c.lineCap = "round";
      c.beginPath(); c.moveTo(t.x, t.y); c.lineTo(g.x, g.y); c.stroke();
      if (t.dz < 50) { // yarn wraps
        c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = Math.max(0.6, t.k * 0.08);
        for (var k = 1; k < 5; k++) { var yy = t.y + (g.y - t.y) * k / 5; c.beginPath(); c.moveTo(t.x - t.k * 0.2, yy); c.lineTo(t.x + t.k * 0.2, yy + t.k * 0.12); c.stroke(); }
      }
      c.globalAlpha = 1;
    }
    function drawGate(o) {
      // a felt tunnel gate on a hilltop; its friend sits on top; the track goes into the tunnel
      var p = o.p, b = proj(p.x, p.y - 0.7, p.z);
      if (!b) return;
      var k = b.k, dz = b.dz, fade = clamp((dz - 7) / 7, 0, 1);
      if (fade <= 0) return;
      var s = o.s, chosen = s.ch === o.bi, dim = s.locked && !chosen;
      c.save(); c.globalAlpha = fade * (dim ? 0.6 : 1);
      var col = COL[o.deg], w = 3.4 * k, h = 4.6 * k, x = b.x, y = b.y;
      // hill under the gate
      c.beginPath(); c.ellipse(x, y + 0.2 * k, 5.2 * k, 1.4 * k, 0, Math.PI, TAU); c.fillStyle = fogMix(mix(col, "#9fd38a", 0.6), dz); c.fill();
      // portal
      c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h + w); c.arc(x, y - h + w, w, Math.PI, TAU); c.lineTo(x + w, y); c.closePath();
      c.fillStyle = fogMix(col, dz); c.fill();
      c.save(); c.setLineDash([Math.max(2, k * 0.5), Math.max(2, k * 0.4)]); c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = Math.max(1, k * 0.15);
      c.beginPath(); c.moveTo(x - w * 0.86, y); c.lineTo(x - w * 0.86, y - h + w); c.arc(x, y - h + w, w * 0.86, Math.PI, TAU); c.lineTo(x + w * 0.86, y); c.stroke(); c.restore();
      // tunnel mouth
      var mw = w * 0.55, mh = h * 0.58;
      c.beginPath(); c.moveTo(x - mw, y); c.lineTo(x - mw, y - mh + mw); c.arc(x, y - mh + mw, mw, Math.PI, TAU); c.lineTo(x + mw, y); c.closePath();
      c.fillStyle = "#2b2230"; c.fill();
      // number patch on the keystone
      var ny = y - h + w * 0.45;
      c.fillStyle = "#fffaf0"; circ(c, x, ny, w * 0.32); c.fill();
      c.fillStyle = mix(col, "#000000", 0.25); c.font = "900 " + Math.max(8, Math.round(w * 0.42)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(o.deg + 1), x, ny + w * 0.03);
      // the friend sits on top of the gate and bounces on the beat; it sings with its mouth open when chosen
      var fs = k * 0.085 * (chosen && !s.locked ? 1 + pressed[o.bi] * 0.25 : 1), hop = (chosen ? beatPulse * 0.5 * k : 0);
      drawFriend(c, o.deg, x, y - h - 1.3 * k - hop, fs, { awake: 1, happy: chosen ? 0.6 + pressed[o.bi] * 0.4 : 0.15 });
      if (chosen && !s.locked && dz > 8) { // glowing ring around the picked gate
        c.strokeStyle = "rgba(255,255,255," + (0.5 + 0.4 * Math.sin(tt * 8)).toFixed(3) + ")"; c.lineWidth = Math.max(2, k * 0.3);
        c.beginPath(); c.ellipse(x, y - h * 0.6, w * 1.6, h * 1.0, 0, 0, TAU); c.stroke();
      }
      c.restore();
    }
    function drawHoop(o) {
      var p = o.p, cpt = proj(p.x, p.y + 1.6, p.z);
      if (!cpt || cpt.dz < 1.6) return;
      var k = cpt.k, r = 2.9 * k, lit = bt >= o.beat && bt < o.beat + 1;
      c.save(); c.globalAlpha = clamp((cpt.dz - 1.6) / 3, 0, 1);
      c.strokeStyle = fogMix(COL[o.deg], cpt.dz); c.lineWidth = Math.max(2, k * 0.55);
      c.beginPath(); c.arc(cpt.x, cpt.y, r, 0, TAU); c.stroke();
      c.save(); c.setLineDash([Math.max(2, k * 0.3), Math.max(2, k * 0.25)]); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = Math.max(0.8, k * 0.1); c.beginPath(); c.arc(cpt.x, cpt.y, r, 0, TAU); c.stroke(); c.restore();
      drawFriend(c, o.deg, cpt.x, cpt.y - r - 1.0 * k, k * 0.05, { awake: 1, happy: lit ? 1 : 0.3 });
      c.fillStyle = "#fffaf0"; circ(c, cpt.x + r * 0.75, cpt.y - r * 0.75, Math.max(6, k * 0.55)); c.fill();
      c.fillStyle = mix(COL[o.deg], "#000000", 0.25); c.font = "900 " + Math.max(8, Math.round(k * 0.75)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(o.deg + 1), cpt.x + r * 0.75, cpt.y - r * 0.75);
      c.restore();
    }
    function drawRainbow(o) {
      var p = o.p, b = proj(p.x, p.y - 0.7, p.z);
      if (!b || b.dz < 2.5) return;
      var k = b.k;
      c.save(); c.globalAlpha = clamp((b.dz - 2.5) / 4, 0, 1);
      for (var i = 0; i < 7; i++) { c.strokeStyle = BRIGHT[i]; c.lineWidth = Math.max(1.5, k * 0.5); c.beginPath(); c.arc(b.x, b.y, (6.5 - i * 0.48) * k, Math.PI, TAU); c.stroke(); }
      c.restore();
    }
    function drawTree(o) {
      var g = proj(o.x, 0, o.z);
      if (!g || g.dz < 1.5) return;
      var k = g.k, col = fogMix(["#5da83a", "#3faa6a", "#e57fa8", "#f0a040", "#6cc0e0", "#9a7fe0", "#7cc050"][o.kind], g.dz);
      c.strokeStyle = fogMix("#8a5a3a", g.dz); c.lineWidth = Math.max(1, k * 0.5); c.lineCap = "round";
      c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x, g.y - 4 * k); c.stroke();
      c.beginPath(); c.arc(g.x, g.y - 5.6 * k, 2.4 * k, 0, TAU); c.fillStyle = col; c.fill();
      if (g.dz < 60) { c.save(); c.setLineDash([Math.max(1.5, k * 0.4), Math.max(1.5, k * 0.3)]); c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = Math.max(0.6, k * 0.12); c.beginPath(); c.arc(g.x, g.y - 5.6 * k, 1.9 * k, 0, TAU); c.stroke(); c.restore();
        c.fillStyle = "rgba(255,255,255,0.8)"; circ(c, g.x - 0.4 * k, g.y - 5.9 * k, 0.32 * k); c.fill(); circ(c, g.x + 0.4 * k, g.y - 5.9 * k, 0.32 * k); c.fill(); }
    }
    function drawFlower(o) {
      var g = proj(o.x, 0, o.z);
      if (!g || g.dz < 1.5 || g.dz > 70) return;
      var k = g.k, col = fogMix(BRIGHT[o.kind], g.dz);
      c.strokeStyle = fogMix("#4c9a3a", g.dz); c.lineWidth = Math.max(0.8, k * 0.15); c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x, g.y - 1.4 * k); c.stroke();
      c.fillStyle = col; for (var i = 0; i < 5; i++) { var a = i / 5 * TAU + tt * 0.5; circ(c, g.x + Math.cos(a) * 0.45 * k, g.y - 1.6 * k + Math.sin(a) * 0.45 * k, 0.35 * k); c.fill(); }
      c.fillStyle = "#fff3a0"; circ(c, g.x, g.y - 1.6 * k, 0.28 * k); c.fill();
    }
    function drawCar() {
      // front of the coaster car: a ladybug-spotted felt nose, the safety bar and the child's two mittens
      var cx = W / 2, by = H, nw = Math.min(W * 0.26, H * 0.24), nh = Math.min(H * 0.12, nw * 0.55);
      var bob = beatPulse * 3;
      c.beginPath(); c.ellipse(cx, by + nh * 0.25, nw, nh * 1.2, 0, Math.PI, TAU); felt("#e23b2f", 6, 2.5);
      c.fillStyle = "#2b2230"; [[-0.5, -0.35, 0.12], [0.45, -0.45, 0.1], [0, -0.75, 0.09], [-0.15, -0.2, 0.08], [0.25, -0.15, 0.09]].forEach(function (d) { circ(c, cx + d[0] * nw, by + d[1] * nh, d[2] * nw); c.fill(); });
      // antennae with pom-poms
      [-1, 1].forEach(function (s2) {
        c.strokeStyle = "#2b2230"; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + s2 * nw * 0.2, by - nh * 0.85); c.quadraticCurveTo(cx + s2 * nw * 0.32, by - nh * 1.5, cx + s2 * nw * 0.42, by - nh * 1.6 - bob); c.stroke();
        c.fillStyle = BRIGHT[s2 < 0 ? 0 : 6]; circ(c, cx + s2 * nw * 0.42, by - nh * 1.6 - bob, nw * 0.07); c.fill();
      });
      // safety bar
      var barY = by - nh * 0.55 + bob * 0.5;
      c.strokeStyle = "#ffd84a"; c.lineWidth = Math.max(6, nh * 0.18); c.lineCap = "round"; c.beginPath(); c.moveTo(cx - nw * 0.75, barY); c.lineTo(cx + nw * 0.75, barY); c.stroke();
      // mittens: on the bar while climbing, up in the air on the big drop
      [-1, 1].forEach(function (s2) {
        var mx = cx + s2 * nw * (0.42 + hands * 0.25), my = barY - hands * nh * 2.2 - (hands > 0.5 ? Math.sin(tt * 10 + s2) * 6 : 0), r = nw * 0.17;
        c.save(); c.translate(mx, my); c.rotate(s2 * (0.15 + hands * 0.35));
        c.fillStyle = "#3f55d8"; c.beginPath(); c.ellipse(0, -r * 0.2, r, r * 1.15, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(-s2 * r * 0.95, r * 0.05, r * 0.36, r * 0.55, s2 * 0.5, 0, TAU); c.fill();
        c.fillStyle = "#fffaf0"; rr(c, -r * 0.95, r * 0.75, r * 1.9, r * 0.55, r * 0.25); c.fill();
        c.save(); c.setLineDash([3, 3]); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -r * 0.2, r * 0.78, r * 0.92, 0, 0, TAU); c.stroke(); c.restore();
        c.fillStyle = "#ffffff"; circ(c, 0, -r * 0.35, r * 0.18); c.fill();
        c.restore();
      });
    }
    function drawButtons() {
      var s = nearChoosable();
      var onRide = !s;
      for (var side = 0; side < 2; side++) {
        var g = btnGeo(side), deg = s ? s.opts[side] : (side ? 6 : 0), picked = s && s.ch === side;
        c.save();
        c.globalAlpha = onRide ? 0.35 : 1;
        var pul = picked ? 1 + 0.06 * Math.sin(tt * 9) + pressed[side] * 0.12 : 1 + pressed[side] * 0.12;
        c.translate(g.x, g.y); c.scale(pul, pul);
        c.fillStyle = "rgba(60,40,30,0.25)"; circ(c, 3, 5, g.r); c.fill();
        c.beginPath(); c.arc(0, 0, g.r, 0, TAU); felt(picked ? "#fffaf0" : "rgba(255,250,240,0.9)", 5, 2);
        c.lineWidth = picked ? 7 : 4; c.strokeStyle = COL[deg]; c.beginPath(); c.arc(0, 0, g.r - 2, 0, TAU); c.stroke();
        drawFriend(c, deg, 0, g.r * 0.12, g.r / 34, { awake: 1, happy: picked ? 0.8 : 0.2 });
        // number badge
        c.fillStyle = COL[deg]; circ(c, side ? -g.r * 0.72 : g.r * 0.72, -g.r * 0.72, g.r * 0.3); c.fill();
        c.fillStyle = "#fff"; c.font = "900 " + Math.round(g.r * 0.38) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(deg + 1), side ? -g.r * 0.72 : g.r * 0.72, -g.r * 0.7);
        // up / down arrow
        var ax = side ? -g.r * 0.05 : g.r * 0.05, ay = -g.r * 1.38;
        c.strokeStyle = picked ? COL[deg] : "rgba(255,255,255,0.95)"; c.lineWidth = Math.max(5, g.r * 0.14); c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath();
        if (side) { c.moveTo(ax - g.r * 0.3, ay + g.r * 0.22); c.lineTo(ax + g.r * 0.2, ay - g.r * 0.28); c.moveTo(ax - g.r * 0.08, ay - g.r * 0.3); c.lineTo(ax + g.r * 0.22, ay - g.r * 0.3); c.lineTo(ax + g.r * 0.22, ay); }
        else { c.moveTo(ax + g.r * 0.3, ay - g.r * 0.22); c.lineTo(ax - g.r * 0.2, ay + g.r * 0.28); c.moveTo(ax + g.r * 0.08, ay + g.r * 0.3); c.lineTo(ax - g.r * 0.22, ay + g.r * 0.3); c.lineTo(ax - g.r * 0.22, ay); }
        c.stroke();
        c.restore();
      }
      // idle hint: a felt hand pointing at the UP button
      if (idle > 7 && !onRide) {
        var gr = btnGeo(1), hp = Math.abs(Math.sin(tt * 3));
        c.save(); c.globalAlpha = 0.9; c.translate(gr.x - gr.r * 0.2, gr.y - gr.r * 0.2 - hp * 14);
        c.fillStyle = "#fff"; c.strokeStyle = "#7a4a2a"; c.lineWidth = 2;
        circ(c, 0, 0, 14); c.fill(); c.stroke(); rr(c, -5, -28, 10, 24, 5); c.fill(); c.stroke();
        c.restore();
      }
    }
    function drawLadder() {
      // a felt ladder of seven patches on the side: how high is the coaster = which number is singing
      var lh = Math.min(H * 0.42, 300), cw = Math.max(18, Math.min(26, W * 0.06)), x = W - cw - 8, y0 = Math.max(64, H * 0.1), ph = lh / 7;
      for (var i = 0; i < 7; i++) {
        var y = y0 + (6 - i) * ph, on = curDeg === i;
        c.globalAlpha = on ? 1 : 0.72;
        rr(c, x, y + 1, cw, ph - 2, 5); c.fillStyle = COL[i]; c.fill();
        if (on) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); }
        c.globalAlpha = 1;
        c.fillStyle = "#fff"; c.font = "900 " + Math.round(Math.min(ph * 0.55, cw * 0.7)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(i + 1), x + cw / 2, y + ph / 2 + 1);
      }
      // little car marker riding the ladder
      var my = y0 + (6 - alt) * ph + ph / 2;
      c.fillStyle = "#e23b2f"; c.strokeStyle = "#fff"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 4, my); c.lineTo(x - 16, my - 8); c.lineTo(x - 16, my + 8); c.closePath(); c.fill(); c.stroke();
    }
    function drawParts() {
      parts.forEach(function (p) {
        var a = clamp(1 - p.t / p.life, 0, 1);
        c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
        if (p.conf) c.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
        else if (p.heart) { var r = p.r; c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.6, -r * 1.4, 0, -r * 0.4); c.bezierCurveTo(r * 0.6, -r * 1.4, r * 1.6, -r * 0.2, 0, r * 0.9); c.fill(); }
        else { circ(c, 0, 0, p.r); c.fill(); }
        c.restore();
      });
    }
    function drawBanner() {
      if (banner <= 0) return;
      var a = clamp(banner * 3, 0, 1), y = H * 0.16, sc = 0.8 + 0.2 * easeBack(clamp((1 - banner) * 4, 0, 1));
      c.save(); c.globalAlpha = a; c.translate(W / 2, y); c.scale(sc, sc);
      var bw = Math.min(W * 0.8, 340), bh = 62;
      rr(c, -bw / 2, -bh / 2, bw, bh, 22); felt("#ff5d95", 6, 2.5);
      c.fillStyle = "#fff"; c.font = "900 30px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("Top of the hill! 7", 0, 2);
      c.restore();
    }
    function draw() {
      drawSky();
      drawGround();
      var L = sprites();
      for (var i = 0; i < L.length; i++) {
        var o = L[i];
        if (o.k === "rail") drawRail(o); else if (o.k === "post") drawPost(o); else if (o.k === "gate") drawGate(o);
        else if (o.k === "hoop") drawHoop(o); else if (o.k === "rainbow") drawRainbow(o); else if (o.k === "tree") drawTree(o); else drawFlower(o);
      }
      var s = curSeg();
      if (s && s.type === "drop" && bt - s.b0 > 1) { // speed lines on the big drop
        c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 3;
        for (var k = 0; k < 14; k++) { var a = k / 14 * TAU + tt, r0 = Math.min(W, H) * (0.3 + ((tt * 1.7 + k * 0.37) % 1) * 0.5); c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r0, HZ + Math.sin(a) * r0); c.lineTo(W / 2 + Math.cos(a) * (r0 + 40), HZ + Math.sin(a) * (r0 + 40)); c.stroke(); }
      }
      if (flash.a > 0) { c.fillStyle = rgba(flash.col, flash.a * 0.55); c.fillRect(0, 0, W, H); }
      drawLadder();
      drawCar();
      drawButtons();
      drawParts();
      drawBanner();
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
      update(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function resetAll() {
      segs = []; events = []; parts = []; heard = {}; route = [];
      newFork(0, 0, { x: 0, y: LV(0) });
      curDeg = 0; alt = 0; celeb = 0; banner = 0; idle = 0; taps = 0; summits = 0; rides = 0; sung = 0; fallback = 0; lastWholeBeat = -1; frozen = null;
      cam.a = 0; cam.p = 0;
    }
    function pick(side) {
      idle = 0; taps++;
      side = side ? 1 : 0;
      pressed[side] = 1;
      var cs = curSeg(), s = nearChoosable();
      if (!s) {
        // heading for the top, on the summit or on the big drop: a tap sings the friend we are riding to / riding past
        var d = cs && cs.type === "fork" && cs.locked ? cs.opts[cs.ch] : clamp(Math.round(alt), 0, 6);
        sing(d, null); burst(side ? W * 0.75 : W * 0.25, H * 0.6, BRIGHT[d], 10, 220);
        return { ride: d };
      }
      s.ch = side; s.tapped = true; lastPick = side;
      var dg = s.opts[side];
      sing(dg, null);
      var g = btnGeo(side); burst(g.x, g.y - g.r, BRIGHT[dg], 12, 240);
      return { pick: side, deg: dg };
    }
    resetAll();

    return {
      start: function () { if (running) return; running = true; resize(); lastT = performance.now(); raf = requestAnimationFrame(frame); },
      stop: function () { running = false; cancelAnimationFrame(raf); },
      resize: resize,
      reset: resetAll,
      down: function (x, y) { return pick(x >= W / 2 ? 1 : 0); },
      move: function () {},
      up: function () {},
      pick: pick,
      btnPoint: function (side) { var g = btnGeo(side ? 1 : 0); return { x: g.x, y: g.y }; },
      drawStill: function (b) { frozen = b; update(0.016); draw(); },
      state: function () {
        var s = nearChoosable();
        return { bt: +bt.toFixed(2), seg: curSeg() ? curSeg().type : null, alt: +alt.toFixed(2), deg: curDeg, next: s ? { opts: s.opts, ch: s.ch, tapped: s.tapped } : null,
          taps: taps, sung: sung, summits: summits, rides: rides, route: route.slice(), heard: Object.keys(heard).length, W: W, H: H };
      }
    };
  }

  /* menu tile preview: a still frame of the ride just before a fork */
  function preview(cv) {
    try {
      var g = create(cv, {});
      g.resize();
      g.drawStill(1.2);
    } catch (e) { /* preview only */ }
  }
  window.QuiltCoaster = { create: create, preview: preview };
})();
