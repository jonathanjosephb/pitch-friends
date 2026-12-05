/* Paint a Song (12th mode): a generative watercolor canvas. The paper is split into seven pitch bands
   (B at the top, C at the bottom). The kid paints with a finger: every touch blooms a procedural watercolor
   flower whose shape belongs to its note, and dragging leaves a wet brush trail that sings each time it
   crosses into a new band. Lumi, an original firefly, then flies the painting back and sings the kid's own
   melody. Pigment is layered with many translucent deformed polygons (multiply blend), so no two paintings
   match. Only geometry lives here; app.js plays jj's recordings and the kid voices. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var LET = { C4: "C", D4: "D", E4: "E", F4: "F", G4: "G", A4: "A", B4: "B" };
  /* pigment tones: a little deeper than the friend colors so multiply layering reads like real paint */
  var PIG = { C4: [214, 52, 44], D4: [236, 128, 30], E4: [232, 190, 10], F4: [104, 170, 58], G4: [22, 160, 152], A4: [66, 88, 214], B4: [210, 70, 150] };
  var CORE = { C4: [120, 20, 40], D4: [170, 60, 20], E4: [214, 110, 10], F4: [40, 100, 40], G4: [10, 80, 100], A4: [30, 30, 120], B4: [130, 20, 90] };
  /* flower grammar per note: petals, petal length, petal width, spin */
  var SHAPE = {
    C4: { n: 5, len: 1.0, wid: 0.95, kind: "poppy" },
    D4: { n: 3, len: 1.15, wid: 0.62, kind: "tulip" },
    E4: { n: 9, len: 1.05, wid: 0.34, kind: "daisy" },
    F4: { n: 2, len: 1.25, wid: 0.46, kind: "sprig" },
    G4: { n: 6, len: 0.92, wid: 0.62, kind: "swirl" },
    A4: { n: 4, len: 0.9, wid: 0.86, kind: "clover" },
    B4: { n: 7, len: 1.3, wid: 0.28, kind: "star" }
  };
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function gauss(r) { return (r() + r() + r() - 1.5) / 1.5; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mk(w, h, dpr) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
    var x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, x: x };
  }
  /* midpoint displacement: the classic watercolor-polygon trick */
  function deform(pts, depth, vari, r) {
    for (var d = 0; d < depth; d++) {
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        var off = gauss(r) * vari * len * (a[2] + b[2]) * 0.5;
        out.push(a, [(a[0] + b[0]) / 2 - dy / len * off, (a[1] + b[1]) / 2 + dx / len * off, clamp(((a[2] + b[2]) / 2) * (0.8 + r() * 0.5), 0.2, 2)]);
      }
      pts = out; vari *= 0.62;
    }
    return pts;
  }
  function ellipsePts(cx, cy, rx, ry, rot, n, r) {
    var p = [], c = Math.cos(rot), s = Math.sin(rot);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      p.push([cx + x * c - y * s, cy + x * s + y * c, 0.6 + r() * 0.9]);
    }
    return p;
  }
  function fillPoly(c, pts, sc, cx, cy) {
    c.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var x = cx + (pts[i][0] - cx) * sc, y = cy + (pts[i][1] - cy) * sc;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath(); c.fill();
  }

  /* Build a flower as a list of watercolor "blobs": each blob is a base polygon plus layers to stack. */
  function planBloom(n, x, y, R, seed, layers) {
    var r = rng(seed), sh = SHAPE[n], blobs = [], rot = r() * Math.PI * 2, i;
    var L = layers || 12;
    if (sh.kind === "sprig") {
      /* two leaves on a tiny stem, leaning a little */
      var lean = -Math.PI / 2 + gauss(r) * 0.35;
      for (i = 0; i < 2; i++) {
        var a = lean + (i ? 0.75 : -0.75);
        blobs.push({ base: deform(ellipsePts(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5, R * 0.62, R * 0.27, a, 8, r), 2, 0.5, r), col: PIG[n], a: 0.06 });
      }
      blobs.push({ base: deform(ellipsePts(x + Math.cos(lean) * R * 0.55, y + Math.sin(lean) * R * 0.55, R * 0.5, R * 0.2, lean, 8, r), 2, 0.5, r), col: PIG[n], a: 0.06 });
      blobs.push({ base: deform(ellipsePts(x, y, R * 0.13, R * 0.13, 0, 7, r), 1, 0.4, r), col: CORE[n], a: 0.1 });
    } else {
      for (i = 0; i < sh.n; i++) {
        var ang = rot + (i / sh.n) * Math.PI * 2 + gauss(r) * 0.12;
        var pl = R * 0.5 * sh.len * (0.85 + r() * 0.3), pw = R * 0.5 * sh.wid * (0.85 + r() * 0.3);
        var d = pl * (sh.kind === "swirl" ? 0.8 : 0.95);
        var tilt = sh.kind === "swirl" ? 0.7 : 0;
        blobs.push({ base: deform(ellipsePts(x + Math.cos(ang) * d, y + Math.sin(ang) * d, pl, pw, ang + tilt, 9, r), 2, 0.45, r), col: PIG[n], a: sh.kind === "star" || sh.kind === "daisy" ? 0.07 : 0.055 });
      }
      blobs.push({ base: deform(ellipsePts(x, y, R * 0.2, R * 0.2, 0, 8, r), 2, 0.4, r), col: CORE[n], a: 0.085 });
    }
    return { x: x, y: y, R: R, blobs: blobs, L: L, done: 0, seed: seed };
  }
  /* paint layer k of a planned bloom (layers grow outward a little, which reads as wet pigment spreading) */
  function paintLayer(c, b, k) {
    var r = rng(b.seed * 31 + k * 7919), sc = 0.62 + 0.42 * (k / Math.max(1, b.L - 1));
    for (var i = 0; i < b.blobs.length; i++) {
      var bl = b.blobs[i], core = i === b.blobs.length - 1;
      var pts = deform(bl.base, 3, core ? 0.35 : 0.55, r);
      c.fillStyle = rgba(bl.col, (k % 4 === 3 ? bl.a * 1.5 : bl.a));
      fillPoly(c, pts, core ? 0.8 + 0.25 * (k / b.L) : sc, b.x, b.y);
    }
  }
  function paintSeg(c, s, W, H) {
    var r = rng(s.seed), x1 = s.x1 * W, y1 = s.y1 * H, x2 = s.x2 * W, y2 = s.y2 * H;
    c.lineCap = "round"; c.lineJoin = "round";
    for (var p = 0; p < 3; p++) {
      var j = s.w * 0.14;
      c.strokeStyle = rgba(PIG[s.n], p === 2 ? 0.05 : 0.11);
      c.lineWidth = s.w * (p === 2 ? 1.25 : 0.7 + r() * 0.35);
      c.beginPath();
      c.moveTo(x1 + gauss(r) * j, y1 + gauss(r) * j);
      c.quadraticCurveTo((x1 + x2) / 2 + gauss(r) * j, (y1 + y2) / 2 + gauss(r) * j, x2 + gauss(r) * j, y2 + gauss(r) * j);
      c.stroke();
    }
  }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, last: 0, t: 0, dpr: 1, w: 0, h: 0, L: null,
      bg: null, paint: null, prims: [], active: [], pulses: [], parts: [], strokes: {},
      lumi: { x: 0, y: 0, tx: 0, ty: 0, vis: 0, face: 1 }, replay: null, fade: null,
      reduce: false, seed: 1, notes: 0, blooms: 0, segs: 0
    };
    try { st.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { /* ignore */ }

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      st.w = w; st.h = h; st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * st.dpr); canvas.height = Math.round(h * st.dpr);
      var top = 64, right = w;
      try {
        if (opts.topEl) {
          var br = opts.topEl.getBoundingClientRect();
          if (br.height > br.width) { top = 4; right = br.left; } else top = Math.max(48, br.bottom);
        }
      } catch (e) { /* ignore */ }
      var land = w > h * 1.1, padL = land ? 34 : 6;
      var P = { x: 0, y: top, w: right, h: h - top - 4 };
      var bandH = P.h / 7;
      st.L = { w: w, h: h, P: P, bandH: bandH, bu: Math.max(bandH, 66), land: land, seal: clamp(bandH * 0.34, 13, 30), sealX: padL + clamp(bandH * 0.34, 13, 30) + 6, u: clamp(Math.min(w, h) / 400, 0.9, 1.6) };
    }
    function bandOf(y) { var L = st.L; return clamp(Math.floor((y - L.P.y) / L.bandH), 0, 6); }
    function noteAt(y) { return NOTES[6 - bandOf(y)]; }
    function bandY(n) { var L = st.L; return L.P.y + (6 - NOTES.indexOf(n) + 0.5) * L.bandH; }

    function buildBg() {
      var L = st.L, o = mk(L.w, L.h, st.dpr), c = o.x, r = rng(7), i;
      c.fillStyle = "#f6efdf"; c.fillRect(0, 0, L.w, L.h);
      /* cold-press grain and paper fibers */
      for (i = 0; i < Math.round(L.w * L.h / 60); i++) {
        c.fillStyle = r() < 0.5 ? "rgba(120,96,60,0.05)" : "rgba(255,255,255,0.35)";
        c.fillRect(r() * L.w, r() * L.h, 1 + r() * 1.6, 1 + r() * 1.6);
      }
      c.lineWidth = 0.6;
      for (i = 0; i < Math.round(L.w * L.h / 2500); i++) {
        var x = r() * L.w, y = r() * L.h, a = r() * 6.28, l = 6 + r() * 16;
        c.strokeStyle = "rgba(130,104,70," + (0.04 + r() * 0.05) + ")";
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      }
      /* seven soft washes, one per pitch band, with wobbly wet edges */
      c.globalCompositeOperation = "multiply";
      for (var b = 0; b < 7; b++) {
        var n = NOTES[6 - b], y0 = L.P.y + b * L.bandH, base = [];
        var steps = Math.max(8, Math.round(L.w / 40));
        for (i = 0; i <= steps; i++) base.push([-10 + (L.w + 20) * i / steps, y0 + 3, 1]);
        for (i = steps; i >= 0; i--) base.push([-10 + (L.w + 20) * i / steps, y0 + L.bandH - 3, 1]);
        for (var k = 0; k < 6; k++) {
          var pts = deform(base, 2, 0.08, r);
          c.fillStyle = rgba(PIG[n], 0.035);
          fillPoly(c, pts, 1, 0, 0);
        }
      }
      c.globalCompositeOperation = "source-over";
      /* faint pencil guide lines between bands */
      c.strokeStyle = "rgba(90,70,50,0.13)"; c.lineWidth = 1; c.setLineDash([2, 7]);
      for (b = 1; b < 7; b++) { var yy = L.P.y + b * L.bandH; c.beginPath(); c.moveTo(L.sealX + L.seal + 8, yy); c.lineTo(L.P.x + L.P.w - 8, yy); c.stroke(); }
      c.setLineDash([]);
      /* ink seals with the letter, like a painter's chop */
      for (b = 0; b < 7; b++) {
        n = NOTES[6 - b];
        var cy = L.P.y + (b + 0.5) * L.bandH, cx = L.sealX, rs = L.seal;
        var sp = deform(ellipsePts(cx, cy, rs, rs, 0, 10, r), 3, 0.18, r);
        c.fillStyle = rgba(PIG[n], 0.9); fillPoly(c, sp, 1, cx, cy);
        c.fillStyle = "rgba(255,255,255,0.18)"; fillPoly(c, deform(ellipsePts(cx - rs * 0.25, cy - rs * 0.3, rs * 0.5, rs * 0.3, -0.4, 8, r), 2, 0.2, r), 1, cx, cy);
        c.fillStyle = n === "E4" ? "#5a3f00" : "#fffaf0";
        c.font = "900 " + Math.round(rs * 1.15) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(LET[n], cx, cy + rs * 0.06);
      }
      /* deckled edge shadow at the top of the sheet */
      var g = c.createLinearGradient(0, L.P.y - 2, 0, L.P.y + 10); g.addColorStop(0, "rgba(80,60,40,0.22)"); g.addColorStop(1, "rgba(80,60,40,0)");
      c.fillStyle = g; c.fillRect(0, L.P.y - 2, L.w, 12);
      st.bg = o;
    }
    function repaintAll() {
      var L = st.L;
      st.paint = mk(L.w, L.h, st.dpr);
      var c = st.paint.x;
      c.globalCompositeOperation = "multiply";
      for (var i = 0; i < st.prims.length; i++) {
        var p = st.prims[i];
        if (p.k === "seg") paintSeg(c, p, L.w, L.h);
        else {
          var b = planBloom(p.n, p.x * L.w, p.y * L.h, p.r * L.bu, p.seed, p.L);
          for (var k = 0; k < b.L; k++) paintLayer(c, b, k);
        }
      }
      st.active = [];
    }
    function rebuild() { layout(); buildBg(); repaintAll(); if (!st.lumi.x) restLumi(true); }
    function restPos() { var L = st.L; return { x: L.P.x + L.P.w - 46 * L.u, y: L.P.y + L.bandH * 0.55 }; }
    function restLumi(snap) { var p = restPos(); st.lumi.tx = p.x; st.lumi.ty = p.y; if (snap) { st.lumi.x = p.x; st.lumi.y = p.y; } }

    function bloom(n, x, y, size, live) {
      var L = st.L, seed = (st.seed++ * 2654435761) >>> 0;
      var p = { k: "bloom", n: n, x: x / L.w, y: y / L.h, r: size, seed: seed, L: size > 0.45 ? 13 : 9 };
      st.prims.push(p); st.blooms++;
      var b = planBloom(n, x, y, size * L.bu, seed, p.L);
      if (st.reduce || !live) { for (var k = 0; k < b.L; k++) paintLayer(st.paint.x, b, k); }
      else st.active.push(b);
      st.pulses.push({ x: x, y: y, n: n, age: 0, life: 0.7, r: size * L.bu, kind: "wet" });
      sparkle(x, y, n, live ? 7 : 3);
    }
    function sparkle(x, y, n, count) {
      if (st.reduce) return;
      for (var i = 0; i < count; i++) {
        var a = Math.random() * 6.283, sp = 40 + Math.random() * 90;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, age: 0, life: 0.5 + Math.random() * 0.5, n: n, sz: 2 + Math.random() * 3 });
      }
      if (st.parts.length > 220) st.parts.splice(0, st.parts.length - 220);
    }

    /* ---------- input ---------- */
    function down(id, x, y) {
      var L = st.L; if (y < L.P.y) y = L.P.y + 1; if (x > L.P.x + L.P.w - 4) x = L.P.x + L.P.w - 4;
      var n = noteAt(y);
      st.strokes[id] = { x: x, y: y, n: n };
      bloom(n, x, y, 0.62, true);
      st.notes++;
      st.lumi.tx = x + 30 * L.u; st.lumi.ty = y - 34 * L.u;
      return { n: n, nx: x / L.w, ny: y / L.h };
    }
    function move(id, x, y) {
      var s = st.strokes[id], L = st.L; if (!s) return null;
      if (y < L.P.y) y = L.P.y + 1; if (x > L.P.x + L.P.w - 4) x = L.P.x + L.P.w - 4;
      var dx = x - s.x, dy = y - s.y;
      if (dx * dx + dy * dy < 9) return null;
      var n = noteAt(y), w = clamp(L.bu * 0.2, 11, 30);
      var seg = { k: "seg", n: s.n, x1: s.x / L.w, y1: s.y / L.h, x2: x / L.w, y2: y / L.h, w: w, seed: st.seed++ };
      st.prims.push(seg); st.segs++;
      st.paint.x.globalCompositeOperation = "multiply";
      paintSeg(st.paint.x, seg, L.w, L.h);
      s.x = x; s.y = y;
      st.lumi.tx = x + 30 * L.u; st.lumi.ty = y - 34 * L.u;
      if (Math.random() < 0.25) sparkle(x, y, s.n, 1);
      if (n !== s.n) {
        s.n = n; st.notes++;
        bloom(n, x, y, 0.36, true);
        return { n: n, nx: x / L.w, ny: y / L.h };
      }
      return null;
    }
    function up(id) { delete st.strokes[id]; }

    /* ---------- Lumi sings it back ---------- */
    function replay(events, onNote, onDone, leadMs) {
      stopReplay();
      if (!events.length) { if (onDone) onDone(); return; }
      var t = Math.max(450, leadMs || 0), plan = [];
      for (var i = 0; i < events.length; i++) {
        if (i) t += clamp(events[i].t - events[i - 1].t, 240, 820);
        plan.push({ at: t, n: events[i].n, nx: events[i].nx, ny: events[i].ny });
      }
      st.replay = { plan: plan, i: 0, t0: performance.now(), onNote: onNote, onDone: onDone, fromX: st.lumi.x, fromY: st.lumi.y, prevAt: 0, end: t + 650 };
    }
    function stopReplay() { st.replay = null; restLumi(false); }
    function stepReplay(now) {
      var R = st.replay, L = st.L; if (!R) return;
      var el = now - R.t0;
      while (R.i < R.plan.length && el >= R.plan[R.i].at) {
        var e = R.plan[R.i], x = e.nx * L.w, y = e.ny * L.h;
        R.fromX = x; R.fromY = y; R.prevAt = e.at; R.i++;
        st.lumi.x = x; st.lumi.y = y;
        st.pulses.push({ x: x, y: y, n: e.n, age: 0, life: 0.9, r: L.bu * 0.7, kind: "ring" });
        sparkle(x, y, e.n, 10);
        if (R.onNote) R.onNote(e.n, R.i - 1);
      }
      if (R.i < R.plan.length) {
        var nx = R.plan[R.i], tx = nx.nx * L.w, ty = nx.ny * L.h;
        var k = clamp((el - R.prevAt) / Math.max(1, nx.at - R.prevAt), 0, 1), ek = k * k * (3 - 2 * k);
        var lift = Math.sin(k * Math.PI) * Math.min(60, 18 + Math.abs(tx - R.fromX) * 0.18);
        st.lumi.x = R.fromX + (tx - R.fromX) * ek; st.lumi.y = R.fromY + (ty - R.fromY) * ek - lift;
        st.lumi.tx = st.lumi.x; st.lumi.ty = st.lumi.y;
        if (!st.reduce && Math.random() < 0.5) st.parts.push({ x: st.lumi.x, y: st.lumi.y + 6, vx: (Math.random() - 0.5) * 20, vy: 20, age: 0, life: 0.6, n: "glow", sz: 2 + Math.random() * 2 });
      } else if (el >= R.end) {
        var done = R.onDone; st.replay = null; restLumi(false); if (done) done();
      }
    }

    function clearPaper() {
      stopReplay();
      st.fade = { old: st.paint, age: 0 };
      st.prims = []; st.active = []; st.blooms = 0; st.segs = 0; st.notes = 0;
      st.paint = mk(st.L.w, st.L.h, st.dpr);
    }

    /* ---------- drawing ---------- */
    function drawLumi(t) {
      var lm = st.lumi, L = st.L, s = 20 * L.u, flap = st.reduce ? 0.8 : 0.55 + 0.45 * Math.abs(Math.sin(t * 0.022));
      var bob = st.replay || st.reduce ? 0 : Math.sin(t * 0.004) * 4;
      var x = lm.x, y = lm.y + bob;
      var g = ctx.createRadialGradient(x, y + s * 0.3, 1, x, y + s * 0.3, s * 3.2);
      g.addColorStop(0, "rgba(255,246,150,0.75)"); g.addColorStop(0.4, "rgba(255,226,90,0.25)"); g.addColorStop(1, "rgba(255,226,90,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + s * 0.3, s * 3.2, 0, 6.283); ctx.fill();
      ctx.save(); ctx.translate(x, y); ctx.scale(lm.face, 1);
      /* wings */
      ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.strokeStyle = "rgba(120,140,200,0.55)"; ctx.lineWidth = 1;
      ctx.save(); ctx.translate(-s * 0.15, -s * 0.55); ctx.rotate(-0.5); ctx.scale(1, flap); ctx.beginPath(); ctx.ellipse(-s * 0.35, -s * 0.35, s * 0.55, s * 0.32, -0.6, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(s * 0.2, -s * 0.55); ctx.rotate(0.4); ctx.scale(1, flap); ctx.beginPath(); ctx.ellipse(s * 0.3, -s * 0.35, s * 0.5, s * 0.3, 0.6, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.restore();
      /* glowing tail */
      var tg = ctx.createRadialGradient(-s * 0.55, s * 0.35, 1, -s * 0.55, s * 0.35, s * 0.6);
      tg.addColorStop(0, "#fffbd0"); tg.addColorStop(1, "#ffd84a");
      ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(-s * 0.5, s * 0.3, s * 0.55, s * 0.46, 0.5, 0, 6.283); ctx.fill();
      /* body + head */
      ctx.fillStyle = "#4a3a7a"; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s * 0.5, 0.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#6a5aa8"; ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.2, s * 0.48, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "#4a3a7a"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.62); ctx.quadraticCurveTo(s * 0.55, -s * 1.05, s * 0.85, -s * 1.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.7, -s * 0.55); ctx.quadraticCurveTo(s * 0.95, -s * 0.9, s * 1.2, -s * 0.85); ctx.stroke();
      ctx.fillStyle = "#ffe36a"; ctx.beginPath(); ctx.arc(s * 0.86, -s * 1.1, s * 0.11, 0, 6.283); ctx.arc(s * 1.21, -s * 0.85, s * 0.11, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.28, s * 0.15, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#1b1030"; ctx.beginPath(); ctx.arc(s * 0.66, -s * 0.27, s * 0.08, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "#ffd6ea"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(s * 0.6, -s * 0.06, s * 0.14, 0.3, 2.4); ctx.stroke();
      ctx.fillStyle = "rgba(255,140,170,0.6)"; ctx.beginPath(); ctx.arc(s * 0.38, -s * 0.06, s * 0.08, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    function frame(now) {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - (st.last || now)) / 1000); st.last = now; st.t = now;
      var L = st.L, i;
      /* grow wet blooms one pigment layer per frame */
      if (st.active.length) {
        var pc = st.paint.x; pc.globalCompositeOperation = "multiply";
        for (i = st.active.length - 1; i >= 0; i--) {
          var b = st.active[i];
          paintLayer(pc, b, b.done++);
          if (b.done < b.L && st.active.length > 6) paintLayer(pc, b, b.done++);
          if (b.done >= b.L) st.active.splice(i, 1);
        }
      }
      stepReplay(now);
      if (!st.replay) {
        var lm = st.lumi, k = 1 - Math.exp(-dt * 3.2), ox = lm.x;
        lm.x += (lm.tx - lm.x) * k; lm.y += (lm.ty - lm.y) * k;
        if (Math.abs(lm.x - ox) > 0.4) lm.face = lm.x > ox ? 1 : -1;
      } else {
        var R = st.replay; if (R.i < R.plan.length) { var tx = R.plan[R.i].nx * L.w; st.lumi.face = tx >= R.fromX ? 1 : -1; }
      }
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(st.bg.c, 0, 0, L.w, L.h);
      ctx.globalCompositeOperation = "multiply";
      if (st.fade) {
        st.fade.age += dt;
        var fa = clamp(1 - st.fade.age / 0.7, 0, 1);
        ctx.globalAlpha = fa; ctx.drawImage(st.fade.old.c, 0, (1 - fa) * 30, L.w, L.h); ctx.globalAlpha = 1;
        if (fa <= 0) st.fade = null;
      }
      ctx.drawImage(st.paint.c, 0, 0, L.w, L.h);
      ctx.globalCompositeOperation = "source-over";
      /* wet sheen and replay rings */
      for (i = st.pulses.length - 1; i >= 0; i--) {
        var p = st.pulses[i]; p.age += dt;
        var q = p.age / p.life; if (q >= 1) { st.pulses.splice(i, 1); continue; }
        if (p.kind === "wet") {
          ctx.fillStyle = "rgba(255,255,255," + (0.28 * (1 - q)) + ")";
          ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.15, p.y - p.r * 0.2, p.r * 0.45, p.r * 0.25, -0.5, 0, 6.283); ctx.fill();
        } else {
          ctx.strokeStyle = rgba(PIG[p.n], 0.7 * (1 - q)); ctx.lineWidth = 4 * (1 - q) + 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + q * 0.9), 0, 6.283); ctx.stroke();
          var gg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
          gg.addColorStop(0, "rgba(255,250,200," + 0.5 * (1 - q) + ")"); gg.addColorStop(1, "rgba(255,250,200,0)");
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
      }
      for (i = st.parts.length - 1; i >= 0; i--) {
        var s = st.parts[i]; s.age += dt;
        if (s.age >= s.life) { st.parts.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; s.vx *= 0.97;
        var a = 1 - s.age / s.life;
        ctx.fillStyle = s.n === "glow" ? "rgba(255,236,120," + a + ")" : rgba(PIG[s.n], 0.8 * a);
        ctx.beginPath(); ctx.arc(s.x, s.y, s.sz * (0.6 + a * 0.4), 0, 6.283); ctx.fill();
      }
      drawLumi(now);
    }

    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.replay = null; st.strokes = {}; },
      resize: function () { if (st.running) rebuild(); },
      down: down, move: move, up: up, noteAt: function (y) { return noteAt(y); }, bandY: bandY,
      replay: replay, stopReplay: stopReplay, clearPaper: clearPaper,
      replaying: function () { return !!st.replay; },
      state: function () { return { w: st.w, h: st.h, bandH: Math.round(st.L ? st.L.bandH : 0), top: st.L ? Math.round(st.L.P.y) : 0, prims: st.prims.length, blooms: st.blooms, segs: st.segs, notes: st.notes, replay: !!st.replay, replayAt: st.replay ? st.replay.i : -1, lumi: [Math.round(st.lumi.x), Math.round(st.lumi.y)] }; }
    };
  }

  /* menu card preview: a little painting made with the same pigment engine */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 80, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = "multiply";
    var picks = ["C4", "E4", "G4", "B4", "A4", "F4", "D4"], r = rng(11);
    c.lineCap = "round";
    for (var i = 0; i < picks.length - 1; i++) {
      var x1 = w * (0.08 + i * 0.14), x2 = w * (0.08 + (i + 1) * 0.14);
      var y1 = h * (0.74 - NOTES.indexOf(picks[i]) * 0.085), y2 = h * (0.74 - NOTES.indexOf(picks[i + 1]) * 0.085);
      paintSeg(c, { n: picks[i], x1: x1 / w, y1: y1 / h, x2: x2 / w, y2: y2 / h, w: 7, seed: i + 3 }, w, h);
    }
    for (i = 0; i < picks.length; i++) {
      var b = planBloom(picks[i], w * (0.08 + i * 0.14), h * (0.74 - NOTES.indexOf(picks[i]) * 0.085), h * 0.27, 100 + i * 17, 11);
      for (var k = 0; k < b.L; k++) paintLayer(c, b, k);
    }
    void r;
  }

  window.PaintSong = { create: create, preview: preview, NOTES: NOTES };
})();
