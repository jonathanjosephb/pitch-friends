/* Music Box Songs renderer (11th mode). One canvas draws a brass-and-velvet paper-strip music box:
   a cream paper strip with coloured enamel pins scrolls into a brass comb. Each tap plucks the next
   note of the song (the app plays jj's recording; this file only draws). Portrait: the strip falls
   toward a comb at the bottom. Landscape: it slides toward a comb on the left (the same drawing,
   rotated). Pre-rendered layers + sprites keep every frame cheap on iPhone Safari. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var COL = { C4: "#E23B2F", D4: "#F08A1F", E4: "#E6C800", F4: "#7CB342", G4: "#1AA8A1", A4: "#4B5FE0", B4: "#D94A9A" };
  var LIT = { C4: "#ff9a8c", D4: "#ffc57a", E4: "#fff47f", F4: "#c9f08f", G4: "#86f2ea", A4: "#aab6ff", B4: "#ffa6d6" };
  var DARK = { C4: "#8e1d14", D4: "#9a4f08", E4: "#8a7400", F4: "#42691a", G4: "#0b6460", A4: "#222f95", B4: "#8c2160" };
  var TXT = { C4: "#fff", D4: "#fff", E4: "#5b4a00", F4: "#fff", G4: "#fff", A4: "#fff", B4: "#fff" };
  var LANE = {};
  NOTES.forEach(function (n, i) { LANE[n] = i; });
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var SERIF = 'Georgia,"Times New Roman",serif';
  var VEL_HI = "#16707c", VEL_LO = "#052a31", PAPER = "#fbf1d6";

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
  }
  function mk(w, h, dpr) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
    var x = c.getContext("2d"); x.scale(dpr, dpr);
    return { c: c, x: x };
  }
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function brass(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#8c6420"); g.addColorStop(0.22, "#e9c566"); g.addColorStop(0.45, "#fff1b8");
    g.addColorStop(0.62, "#d9a93f"); g.addColorStop(1, "#7a5518");
    return g;
  }
  function safe(name) {
    try { var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)); return isFinite(v) ? v : 0; } catch (e) { return 0; }
  }
  /* an eighth note glyph, drawn as paths so no font is needed */
  function noteGlyph(c, s, two) {
    c.beginPath(); c.ellipse(0, 0, s * 0.34, s * 0.25, -0.45, 0, 6.283); c.fill();
    c.fillRect(s * 0.24, -s * 0.95, s * 0.1, s * 0.95);
    c.beginPath(); c.moveTo(s * 0.34, -s * 0.95); c.quadraticCurveTo(s * 0.85, -s * 0.7, s * 0.62, -s * 0.28); c.quadraticCurveTo(s * 0.7, -s * 0.62, s * 0.34, -s * 0.66); c.closePath(); c.fill();
    if (two) {
      c.beginPath(); c.ellipse(-s * 0.72, s * 0.2, s * 0.34, s * 0.25, -0.45, 0, 6.283); c.fill();
      c.fillRect(-s * 0.48, -s * 0.78, s * 0.1, s * 0.98);
      c.fillRect(-s * 0.48, -s * 0.95, s * 0.82, s * 0.16);
    }
  }
  function star4(c, r) {
    c.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, rad = i % 2 ? r * 0.28 : r; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    c.closePath(); c.fill();
  }

  function create(canvas) {
    var ctx = canvas.getContext("2d");
    var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var st = {
      running: false, raf: 0, last: 0, now: 0, w: 0, h: 0, dpr: 1, vert: true, L: null, spr: null, bg: null, comb: null,
      song: null, offs: [], S: 0, Sto: 0, k: 6, idx: 0, hit: [-9, -9, -9, -9, -9, -9, -9], hitI: [], blooms: [], rings: [],
      parts: [], dust: [], done: false, doneT: -9, title: "", prevTitle: "", titleT: -9, taps: 0, reduce: false, enterT: 0, glowT: -9
    };

    /* ---------- layout ---------- */
    function layout() {
      var w = st.w, h = st.h, vert = h >= w * 0.92;
      var F = Math.round(clamp(Math.min(w, h) * 0.034, 9, 17));
      var sb = safe("--safe-b"), sr = safe("--safe-r"), sl = safe("--safe-l"), stt = safe("--safe-t");
      var u = clamp(Math.min(w, h) / 400, 1, 1.55);
      var L = { w: w, h: h, vert: vert, F: F, u: u };
      var plateH = Math.round((vert ? 54 : 44) * u);
      L.plate = { x: 0, y: Math.max(F + 7, stt + 6), w: vert ? Math.min(w - 124, Math.round(340 * u)) : Math.min(w * 0.46, Math.round(380 * u)), h: plateH };
      L.plate.x = Math.round(w / 2 - L.plate.w / 2);
      var progH = 12;
      L.prog = { y: L.plate.y + plateH + 7, h: progH, w: Math.min(L.plate.w, Math.round((vert ? 220 : 260) * u)) };
      var top = L.prog.y + progH + 7;
      if (vert) {
        L.ctrl = { x: F, y: h - 100 - sb, w: w - 2 * F, h: 100 + sb - F };
        L.velv = { x: F, y: F, w: w - 2 * F, h: L.ctrl.y - F + 4 };
        L.R = { x: F + 9, y: top, w: w - 2 * F - 18, h: L.ctrl.y - top - 2 };
        L.VW = L.R.w; L.VH = L.R.h;
      } else {
        var cw = 96 + Math.max(sr, 0);
        L.ctrl = { x: w - cw - F + 4, y: F, w: cw, h: h - 2 * F };
        L.velv = { x: F, y: F, w: L.ctrl.x - F + 4, h: h - 2 * F };
        L.R = { x: F + Math.max(sl, 0) + 14, y: top, w: L.ctrl.x - (F + Math.max(sl, 0) + 14) - 8, h: h - F - 8 - top };
        L.VW = L.R.h; L.VH = L.R.w;
      }
      L.laneW = L.VW / 7;
      L.pinD = Math.min(L.laneW * 0.76, 72);
      L.combH = clamp(L.VH * 0.17, 64, 92);
      L.baseH = Math.round(L.combH * 0.4);
      L.yTip = L.VH - L.combH;
      L.ready = L.pinD * 0.62;
      L.minGap = L.pinD * 1.1;
      st.L = L;
    }
    function toScreen(X, Y) {
      var L = st.L;
      return L.vert ? [L.R.x + X, L.R.y + Y] : [L.R.x + L.R.w - Y, L.R.y + X];
    }
    function setVirt(c, dpr) {
      var L = st.L;
      if (L.vert) c.setTransform(dpr, 0, 0, dpr, L.R.x * dpr, L.R.y * dpr);
      else c.setTransform(0, dpr, -dpr, 0, (L.R.x + L.R.w) * dpr, L.R.y * dpr);
    }
    function upright(c, X, Y, fn) {
      c.save(); c.translate(X, Y); if (!st.L.vert) c.rotate(-Math.PI / 2); fn(); c.restore();
    }
    function laneX(note) { var l = LANE[note]; return (((st.L.vert ? l : 6 - l)) + 0.5) * st.L.laneW; }

    /* ---------- pre-rendered art ---------- */
    function buildSprites() {
      var L = st.L, D = L.pinD, dpr = st.dpr, spr = { pin: {}, glow: {}, D: D };
      NOTES.forEach(function (n) {
        var pad = Math.ceil(D * 0.2), S = D + pad * 2, o = mk(S, S, dpr), c = o.x, r = D / 2, cx = S / 2, cy = S / 2;
        c.fillStyle = "rgba(60,30,10,0.28)"; c.beginPath(); c.ellipse(cx, cy + r * 0.16, r * 1.08, r * 1.0, 0, 0, 6.283); c.fill();
        c.fillStyle = "rgba(255,248,225,0.9)"; c.beginPath(); c.arc(cx, cy, r * 1.04, 0, 6.283); c.fill();
        c.fillStyle = DARK[n]; c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.fill();
        var g = c.createRadialGradient(cx - r * 0.32, cy - r * 0.4, r * 0.1, cx, cy, r * 0.92);
        g.addColorStop(0, LIT[n]); g.addColorStop(0.45, COL[n]); g.addColorStop(1, DARK[n]);
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 0.88, 0, 6.283); c.fill();
        c.fillStyle = "rgba(255,255,255,0.55)"; c.beginPath(); c.ellipse(cx - r * 0.3, cy - r * 0.46, r * 0.34, r * 0.16, -0.5, 0, 6.283); c.fill();
        c.font = "800 " + Math.round(D * 0.46) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.lineJoin = "round"; c.lineWidth = Math.max(2, D * 0.1); c.strokeStyle = DARK[n]; c.strokeText(n[0], cx, cy + D * 0.03);
        c.fillStyle = TXT[n]; c.fillText(n[0], cx, cy + D * 0.03);
        spr.pin[n] = { o: o, pad: pad, S: S };
        var gs = Math.round(D * 3.2), go = mk(gs, gs, dpr), gc = go.x;
        var gg = gc.createRadialGradient(gs / 2, gs / 2, 0, gs / 2, gs / 2, gs / 2);
        gg.addColorStop(0, LIT[n]); gg.addColorStop(0.3, COL[n] + "aa"); gg.addColorStop(1, COL[n] + "00");
        gc.fillStyle = gg; gc.fillRect(0, 0, gs, gs);
        spr.glow[n] = { o: go, S: gs };
      });
      st.spr = spr;
    }
    function buildBg() {
      var L = st.L, dpr = st.dpr, w = st.w, h = st.h, o = mk(w, h, dpr), c = o.x, rand = rnd(7);
      /* walnut */
      var g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#8a5430"); g.addColorStop(0.5, "#6b3e20"); g.addColorStop(1, "#4d2a14");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 90; i++) {
        var y0 = rand() * h, amp = 2 + rand() * 6, ph = rand() * 6, fr = 0.004 + rand() * 0.012;
        c.strokeStyle = rand() < 0.62 ? "rgba(36,16,6," + (0.1 + rand() * 0.18).toFixed(3) + ")" : "rgba(255,196,130," + (0.05 + rand() * 0.07).toFixed(3) + ")";
        c.lineWidth = 0.5 + rand() * 1.6; c.beginPath();
        for (var x = 0; x <= w; x += 14) { var yy = y0 + Math.sin(x * fr + ph) * amp + Math.sin(x * fr * 2.3 + ph) * amp * 0.4; if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
        c.stroke();
      }
      /* velvet interior */
      var V = L.velv, rad = 11;
      c.save(); rr(c, V.x, V.y, V.w, V.h, rad); c.clip();
      var vg = c.createRadialGradient(V.x + V.w / 2, V.y + V.h * 0.42, Math.min(V.w, V.h) * 0.1, V.x + V.w / 2, V.y + V.h * 0.5, Math.max(V.w, V.h) * 0.75);
      vg.addColorStop(0, VEL_HI); vg.addColorStop(1, VEL_LO);
      c.fillStyle = vg; c.fillRect(V.x, V.y, V.w, V.h);
      /* tufting: soft diamond folds with little brass buttons */
      var step = Math.max(46, Math.min(V.w, V.h) * 0.13);
      c.lineWidth = 1.2;
      for (var d = -V.h; d < V.w + V.h; d += step) {
        c.strokeStyle = "rgba(0,18,22,0.34)"; c.beginPath(); c.moveTo(V.x + d, V.y); c.lineTo(V.x + d + V.h, V.y + V.h); c.stroke();
        c.beginPath(); c.moveTo(V.x + d + V.h, V.y); c.lineTo(V.x + d, V.y + V.h); c.stroke();
        c.strokeStyle = "rgba(120,230,225,0.07)"; c.beginPath(); c.moveTo(V.x + d + 2, V.y); c.lineTo(V.x + d + V.h + 2, V.y + V.h); c.stroke();
        c.beginPath(); c.moveTo(V.x + d + V.h + 2, V.y); c.lineTo(V.x + d + 2, V.y + V.h); c.stroke();
      }
      for (var by = V.y; by < V.y + V.h + step; by += step) for (var bx = V.x - step; bx < V.x + V.w + step; bx += step) {
        var ox = ((Math.round((by - V.y) / step)) % 2) ? step / 2 : 0, px = bx + ox + (V.w % step) * 0, py = by;
        var bg2 = c.createRadialGradient(px - 1.2, py - 1.4, 0.4, px, py, 4.4);
        bg2.addColorStop(0, "#fff1b8"); bg2.addColorStop(0.5, "#d4a23a"); bg2.addColorStop(1, "#6e4c12");
        c.fillStyle = "rgba(0,12,16,0.35)"; c.beginPath(); c.arc(px + 0.6, py + 1.2, 4.6, 0, 6.283); c.fill();
        c.fillStyle = bg2; c.beginPath(); c.arc(px, py, 3.7, 0, 6.283); c.fill();
      }
      for (var n = 0; n < 1400; n++) { c.fillStyle = rand() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.07)"; c.fillRect(V.x + rand() * V.w, V.y + rand() * V.h, 1.4, 1.4); }
      var inner = c.createLinearGradient(0, V.y, 0, V.y + 40); inner.addColorStop(0, "rgba(0,0,0,0.5)"); inner.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = inner; c.fillRect(V.x, V.y, V.w, 40);
      c.restore();
      /* brass binding around the velvet */
      c.lineWidth = 3.4; c.strokeStyle = brass(c, V.x, V.y, V.x + V.w, V.y + V.h); rr(c, V.x - 0.5, V.y - 0.5, V.w + 1, V.h + 1, rad + 1); c.stroke();
      c.lineWidth = 1; c.strokeStyle = "rgba(60,30,6,0.55)"; rr(c, V.x - 3, V.y - 3, V.w + 6, V.h + 6, rad + 3); c.stroke();
      /* control lip */
      var P = L.ctrl;
      c.save(); c.fillStyle = "rgba(20,8,2,0.18)";
      if (L.vert) c.fillRect(P.x - L.F, P.y + 5, P.w + 2 * L.F, P.h + L.F); else c.fillRect(P.x + 5, P.y - L.F, P.w + L.F, P.h + 2 * L.F);
      c.restore();
      var lg = L.vert ? c.createLinearGradient(0, P.y, 0, P.y + P.h) : c.createLinearGradient(P.x, 0, P.x + P.w, 0);
      lg.addColorStop(0, "rgba(255,210,150,0.2)"); lg.addColorStop(0.08, "rgba(255,210,150,0)"); lg.addColorStop(1, "rgba(0,0,0,0.22)");
      c.fillStyle = lg; if (L.vert) c.fillRect(P.x - L.F, P.y + 6, P.w + 2 * L.F, P.h + L.F); else c.fillRect(P.x + 6, P.y - L.F, P.w + L.F, P.h + 2 * L.F);
      /* corner brass + rivets */
      [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].forEach(function (q) {
        var s = L.F * 2.3;
        c.save(); c.translate(q[0], q[1]); c.scale(q[2], q[3]);
        c.fillStyle = brass(c, 0, 0, s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.quadraticCurveTo(s * 0.35, s * 0.35, 0, s); c.closePath(); c.fill();
        c.strokeStyle = "rgba(70,40,5,0.6)"; c.lineWidth = 1; c.stroke();
        c.fillStyle = "#6e4c12"; c.beginPath(); c.arc(L.F * 0.55, L.F * 0.55, 1.9, 0, 6.283); c.fill();
        c.restore();
      });
      /* title plate */
      var p = L.plate;
      c.fillStyle = "rgba(0,0,0,0.35)"; rr(c, p.x + 1, p.y + 4, p.w, p.h, 10); c.fill();
      c.fillStyle = brass(c, p.x, p.y, p.x + p.w * 0.35, p.y + p.h); rr(c, p.x, p.y, p.w, p.h, 10); c.fill();
      c.lineWidth = 1.5; c.strokeStyle = "rgba(90,55,8,0.7)"; c.stroke();
      c.lineWidth = 1; c.strokeStyle = "rgba(255,247,200,0.75)"; rr(c, p.x + 3, p.y + 3, p.w - 6, p.h - 6, 8); c.stroke();
      [[7, 7], [p.w - 7, 7], [7, p.h - 7], [p.w - 7, p.h - 7]].forEach(function (q) {
        var gx = p.x + q[0], gy = p.y + q[1], rg = c.createRadialGradient(gx - 0.8, gy - 0.8, 0.2, gx, gy, 3);
        rg.addColorStop(0, "#fff7d0"); rg.addColorStop(1, "#7d5718"); c.fillStyle = rg; c.beginPath(); c.arc(gx, gy, 2.6, 0, 6.283); c.fill();
      });
      /* progress track */
      var pr = L.prog, px0 = Math.round(w / 2 - pr.w / 2);
      c.fillStyle = "rgba(0,0,0,0.45)"; rr(c, px0, pr.y + 3, pr.w, 6, 3); c.fill();
      c.strokeStyle = "rgba(233,197,102,0.7)"; c.lineWidth = 1; rr(c, px0 - 0.5, pr.y + 2.5, pr.w + 1, 7, 3.5); c.stroke();
      st.bg = o.c;
    }
    function buildComb() {
      var L = st.L, dpr = st.dpr, o = mk(st.w, st.h, dpr), c = o.x;
      setVirt(c, dpr);
      var VW = L.VW, VH = L.VH, bh = L.baseH, y0 = VH - bh;
      /* brass base bar */
      c.fillStyle = "rgba(0,0,0,0.4)"; rr(c, -5, y0 - 1, VW + 10, bh + 8, 8); c.fill();
      var g = c.createLinearGradient(0, y0, 0, VH); g.addColorStop(0, "#ffefb0"); g.addColorStop(0.18, "#e7c05c"); g.addColorStop(0.6, "#b88626"); g.addColorStop(1, "#6f4c12");
      c.fillStyle = g; rr(c, -5, y0 - 2, VW + 10, bh + 6, 8); c.fill();
      c.lineWidth = 1; c.strokeStyle = "rgba(70,40,5,0.7)"; c.stroke();
      c.strokeStyle = "rgba(255,248,210,0.7)"; c.beginPath(); c.moveTo(4, y0 + 1.5); c.lineTo(VW - 4, y0 + 1.5); c.stroke();
      /* note discs */
      NOTES.forEach(function (n) {
        var X = laneX(n), Y = y0 + bh * 0.52, r = Math.min(L.laneW * 0.33, bh * 0.36);
        upright(c, X, Y, function () {
          c.fillStyle = "rgba(40,20,0,0.5)"; c.beginPath(); c.arc(0.5, 1.5, r + 1.4, 0, 6.283); c.fill();
          var rg = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); rg.addColorStop(0, LIT[n]); rg.addColorStop(0.5, COL[n]); rg.addColorStop(1, DARK[n]);
          c.fillStyle = rg; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill();
          c.strokeStyle = "rgba(255,248,210,0.9)"; c.lineWidth = 1.4; c.stroke();
          c.font = "800 " + Math.round(r * 1.15) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
          c.lineJoin = "round"; c.lineWidth = Math.max(2, r * 0.25); c.strokeStyle = DARK[n]; c.strokeText(n[0], 0, r * 0.06);
          c.fillStyle = TXT[n]; c.fillText(n[0], 0, r * 0.06);
        });
      });
      [8, VW - 8].forEach(function (X) {
        var Y = y0 + bh * 0.5, rg = c.createRadialGradient(X - 1, Y - 1, 0.3, X, Y, 4); rg.addColorStop(0, "#fff7d0"); rg.addColorStop(1, "#6e4c12");
        c.fillStyle = rg; c.beginPath(); c.arc(X, Y, 3.2, 0, 6.283); c.fill();
      });
      /* feed roller at the far end of the strip */
      var rh = 14, rg2 = c.createLinearGradient(0, -2, 0, rh);
      rg2.addColorStop(0, "#6b4a12"); rg2.addColorStop(0.3, "#fff0b0"); rg2.addColorStop(0.55, "#d9a93f"); rg2.addColorStop(1, "#5e3f0e");
      c.fillStyle = "rgba(0,0,0,0.4)"; c.fillRect(-4, rh - 2, VW + 8, 7);
      c.fillStyle = rg2; rr(c, -7, -4, VW + 14, rh, 6); c.fill();
      c.strokeStyle = "rgba(70,40,5,0.6)"; c.lineWidth = 1; c.stroke();
      for (var k = 0; k < VW; k += 9) { c.fillStyle = "rgba(90,55,8,0.22)"; c.fillRect(k, -3, 1.4, rh - 2); }
      st.comb = o.c;
    }
    function gearSprite(r, teeth) {
      var S = Math.ceil(r * 2 + 6), o = mk(S, S, st.dpr), c = o.x, cx = S / 2, i, a, rad;
      c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.arc(cx + 1, cx + 2, r * 0.92, 0, 6.283); c.fill();
      c.beginPath();
      for (i = 0; i < teeth * 4; i++) { a = (i / (teeth * 4)) * 6.283; rad = (i % 4 < 2) ? r : r * 0.8; c.lineTo(cx + Math.cos(a) * rad, cx + Math.sin(a) * rad); }
      c.closePath(); c.fillStyle = brass(c, 0, 0, S, S); c.fill(); c.lineWidth = 1; c.strokeStyle = "rgba(70,40,5,0.7)"; c.stroke();
      c.fillStyle = "rgba(60,36,6,0.55)";
      for (i = 0; i < 3; i++) { a = i * 2.094 + 0.5; c.beginPath(); c.arc(cx + Math.cos(a) * r * 0.46, cx + Math.sin(a) * r * 0.46, r * 0.2, 0, 6.283); c.fill(); }
      var hg = c.createRadialGradient(cx - r * 0.1, cx - r * 0.1, 0.5, cx, cx, r * 0.24); hg.addColorStop(0, "#fff7d0"); hg.addColorStop(1, "#8a6420");
      c.fillStyle = hg; c.beginPath(); c.arc(cx, cx, r * 0.2, 0, 6.283); c.fill();
      return { o: o, S: S };
    }
    function buildGears() {
      var L = st.L, p = L.plate, gears = [], rBig = Math.round(15 * L.u), rSm = Math.round(9 * L.u);
      var right = L.velv.x + L.velv.w - (p.x + p.w), left = p.x - L.velv.x;
      if (right >= rBig * 2 + 16) {
        var cxr = p.x + p.w + right / 2;
        gears.push({ x: cxr, y: p.y + p.h / 2 - rSm * 0.3, r: rBig, k: 1, spr: gearSprite(rBig, 10) });
        gears.push({ x: cxr - rBig * 0.55, y: p.y + p.h / 2 + rBig * 0.95, r: rSm, k: -1.67, spr: gearSprite(rSm, 6), off: 0.26 });
      }
      if (!L.vert && left >= rBig * 2 + 70) {
        var cxl = p.x - left / 2 + 20;
        gears.push({ x: cxl, y: p.y + p.h / 2 - rSm * 0.3, r: rBig, k: -1, spr: gearSprite(rBig, 10) });
        gears.push({ x: cxl + rBig * 0.55, y: p.y + p.h / 2 + rBig * 0.95, r: rSm, k: 1.67, spr: gearSprite(rSm, 6), off: 0.26 });
      }
      st.gears = gears;
    }
    function rebuild() { layout(); buildSprites(); buildBg(); buildComb(); buildGears(); }

    /* ---------- song ---------- */
    function gapFor(beats) { var L = st.L; return L.minGap * (1 + 0.38 * Math.max(0, beats - 1)); }
    function computeOffs() {
      var o = [0], s = st.song, i;
      for (i = 0; i < s.notes.length; i++) o.push(o[i] + gapFor(s.notes[i][1]));
      st.offs = o;
    }
    function setSong(song, quick) {
      st.song = song; computeOffs(); st.idx = 0; st.done = false; st.doneT = -9; st.hitI = [];
      st.prevTitle = st.title; st.title = song.title; st.titleT = st.now;
      st.S = quick ? 0 : -st.L.VH * 0.95; st.Sto = 0; st.k = quick ? 14 : 3.4; st.enterT = st.now;
      st.parts = st.parts.filter(function (p) { return p.k !== "c"; });
    }
    function hit(i) {
      var s = st.song; if (!s || i < 0 || i >= s.notes.length) return;
      var n = s.notes[i][0], j = LANE[n], L = st.L, X = laneX(n), t = st.now;
      st.hit[j] = t; st.hitI[i] = t; st.taps++;
      st.idx = i + 1; st.Sto = st.offs[i + 1]; st.k = st.reduce ? 40 : 15;
      var sc = toScreen(X, L.yTip), cnt = st.reduce ? 3 : 9, q;
      st.blooms.push({ x: sc[0], y: sc[1], n: n, t0: t });
      st.rings.push({ x: sc[0], y: sc[1], n: n, t0: t });
      for (q = 0; q < cnt; q++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, sp = 70 + Math.random() * 190;
        st.parts.push({ k: q % 3 === 0 ? "n" : "s", x: sc[0] + (Math.random() - 0.5) * 14, y: sc[1] - 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 150, life: 0.7 + Math.random() * 0.7, age: 0, sz: 8 + Math.random() * 9, col: q % 2 ? LIT[n] : COL[n], rot: (Math.random() - 0.5) * 0.8, two: q % 6 === 0 });
      }
      if (i === s.notes.length - 1) { st.done = true; st.doneT = t + 120; }
      if (st.parts.length > 220) st.parts.splice(0, st.parts.length - 220);
    }
    function rewind() { st.idx = 0; st.done = false; st.hitI = []; st.Sto = 0; st.k = 5; }
    function celebrate() {
      var L = st.L, t = st.now, cols = NOTES.map(function (n) { return COL[n]; }), lits = NOTES.map(function (n) { return LIT[n]; });
      st.glowT = t;
      var cnt = st.reduce ? 24 : 90, q, o = toScreen(L.VW / 2, L.yTip);
      for (q = 0; q < cnt; q++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, sp = 160 + Math.random() * 380, ci = q % 7;
        st.parts.push({ k: q % 4 === 0 ? "n" : q % 9 === 1 ? "s" : "c", x: o[0] + (Math.random() - 0.5) * L.R.w * 0.5, y: o[1] - 6, vx: Math.cos(a) * sp * (L.vert ? 1 : 0.8), vy: Math.sin(a) * sp, g: 260, life: 1.5 + Math.random() * 1.1, age: 0, sz: 7 + Math.random() * 9, col: q % 3 ? cols[ci] : lits[ci], rot: Math.random() * 6, spin: (Math.random() - 0.5) * 9, two: q % 8 === 0 });
      }
    }

    /* ---------- drawing ---------- */
    function pinAlpha(a) { return a >= 0 ? 1 : clamp(1 + a / (st.L.pinD * 0.75), 0, 1); }
    function drawStrip(t) {
      var L = st.L, c = ctx, VW = L.VW, VH = L.VH, i, j;
      /* paper */
      c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(-3, 3, VW + 6, VH);
      var pg = c.createLinearGradient(0, 0, VW, 0); pg.addColorStop(0, "#f2e5c0"); pg.addColorStop(0.5, PAPER); pg.addColorStop(1, "#efe1ba");
      c.fillStyle = pg; c.fillRect(0, 0, VW, VH);
      for (j = 0; j < 7; j++) {
        var n = NOTES[L.vert ? j : 6 - j];
        c.fillStyle = COL[n] + "1c"; c.fillRect(j * L.laneW, 0, L.laneW, VH);
        if (j) { c.fillStyle = "rgba(120,86,40,0.22)"; c.fillRect(j * L.laneW - 0.5, 0, 1, VH); }
      }
      /* sprocket holes */
      var ph = ((st.S % 22) + 22) % 22;
      c.fillStyle = VEL_LO;
      for (var y = -22 + ph; y < VH + 22; y += 22) { c.beginPath(); c.ellipse(5.5, y, 2.4, 3.2, 0, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(VW - 5.5, y, 2.4, 3.2, 0, 0, 6.283); c.fill(); }
      c.fillStyle = "rgba(90,60,20,0.12)"; c.fillRect(0, 0, 11, VH); c.fillRect(VW - 11, 0, 11, VH);
      /* the end of the song */
      var notes = st.song.notes, n0 = notes.length, aEnd = L.ready + st.offs[n0] + L.pinD * 0.4 - st.S, YE = L.yTip - aEnd;
      if (YE > -90 && YE < VH + 30) {
        c.fillStyle = "rgba(120,80,30,0.55)"; c.fillRect(8, YE - 1, VW - 16, 2);
        upright(c, VW / 2, YE - L.pinD * 1.1, function () {
          c.font = "italic 700 " + Math.round(L.pinD * 0.62) + "px " + SERIF; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgba(100,64,24,0.75)"; c.fillText("The End", 0, 0);
        });
      }
      /* dotted melody path */
      var lo = Math.max(0, st.idx - 2), hi = Math.min(n0 - 1, st.idx + 14), prev = null;
      c.lineWidth = 2 * L.u; c.lineCap = "round"; c.setLineDash([2 * L.u, 6 * L.u]);
      for (i = lo; i <= hi; i++) {
        var a = L.ready + st.offs[i] - st.S, X = laneX(notes[i][0]), Y = L.yTip - a;
        if (prev) { c.strokeStyle = "rgba(110,72,28," + (0.5 * pinAlpha(a)).toFixed(3) + ")"; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(X, Y); c.stroke(); }
        prev = [X, Y];
      }
      c.setLineDash([]);
      /* pins */
      var spr = st.spr, D = L.pinD;
      for (i = Math.max(0, st.idx - 3); i < n0; i++) {
        var aa = L.ready + st.offs[i] - st.S, YY = L.yTip - aa;
        if (YY < -D) break;
        if (YY > VH + D) continue;
        var nn = notes[i][0], XX = laneX(nn), al = pinAlpha(aa);
        if (al <= 0.01) continue;
        var sp = spr.pin[nn], sc = 1, lift = 0, ht = st.hitI[i];
        if (i === st.idx && !st.done) { sc = 1 + (st.reduce ? 0.04 : 0.07 * (0.5 + 0.5 * Math.sin(t * 0.008))); }
        if (ht != null) { var ha = (t - ht) / 1000; if (ha < 0.3) { sc = 1 + 0.35 * Math.sin(ha / 0.3 * Math.PI); } }
        c.globalAlpha = al;
        upright(c, XX, YY, function () {
          if (i === st.idx && !st.done) {
            var gl = spr.glow[nn], gs = gl.S * (0.7 + 0.18 * (st.reduce ? 0 : Math.sin(t * 0.007)));
            c.globalCompositeOperation = "lighter"; c.globalAlpha = al * 0.65; c.drawImage(gl.o.c, -gs / 2, -gs / 2, gs, gs);
            c.globalCompositeOperation = "source-over"; c.globalAlpha = al;
          }
          c.scale(sc, sc); c.drawImage(sp.o.c, -sp.S / 2, -sp.S / 2, sp.S, sp.S);
        });
        c.globalAlpha = 1;
      }
    }
    function drawTeeth(t) {
      var L = st.L, c = ctx, tw = L.laneW * 0.56, yB = L.VH - L.baseH + 3;
      NOTES.forEach(function (n) {
        var X = laneX(n), j = LANE[n], age = (t - st.hit[j]) / 1000, ang = 0;
        if (age < 0.7 && !st.reduce) ang = Math.sin(age * 78) * Math.exp(-age * 8.5) * 0.17;
        else if (age < 0.25) ang = 0.06 * Math.exp(-age * 12);
        c.save(); c.translate(X, yB); c.rotate(ang); c.translate(-X, -yB);
        var x0 = X - tw / 2, h = yB - L.yTip;
        c.fillStyle = "rgba(0,0,0,0.3)"; rr(c, x0 + 2, L.yTip + 2, tw, h, 3); c.fill();
        var g = c.createLinearGradient(x0, 0, x0 + tw, 0); g.addColorStop(0, "#9b7222"); g.addColorStop(0.3, "#f2d27e"); g.addColorStop(0.5, "#fff3c0"); g.addColorStop(0.75, "#d4a13a"); g.addColorStop(1, "#7d5a1a");
        c.fillStyle = g; rr(c, x0, L.yTip, tw, h, 3.5); c.fill();
        c.lineWidth = 1; c.strokeStyle = "rgba(70,40,5,0.55)"; c.stroke();
        var capH = Math.min(15, h * 0.24); c.fillStyle = COL[n]; rr(c, x0 + 2, L.yTip + 2, tw - 4, capH, 3); c.fill();
        c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(x0 + 4, L.yTip + 3.5, tw * 0.28, capH - 3);
        c.restore();
      });
    }
    function drawFx(t, dt) {
      var c = ctx, L = st.L, i;
      c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      c.globalCompositeOperation = "lighter";
      for (i = st.blooms.length - 1; i >= 0; i--) {
        var b = st.blooms[i], age = (t - b.t0) / 1000;
        if (age > 0.5) { st.blooms.splice(i, 1); continue; }
        var gl = st.spr.glow[b.n], s = gl.S * (1.0 + age * 1.6), a = (1 - age / 0.5);
        c.globalAlpha = a * 0.9; c.drawImage(gl.o.c, b.x - s / 2, b.y - s / 2, s, s);
      }
      for (i = st.rings.length - 1; i >= 0; i--) {
        var r = st.rings[i], ra = (t - r.t0) / 1000;
        if (ra > 0.55) { st.rings.splice(i, 1); continue; }
        c.globalAlpha = (1 - ra / 0.55) * 0.9; c.strokeStyle = LIT[r.n]; c.lineWidth = 3 * (1 - ra / 0.55) + 1;
        c.beginPath(); c.arc(r.x, r.y, L.pinD * (0.4 + ra * 2.4), 0, 6.283); c.stroke();
      }
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      for (i = st.parts.length - 1; i >= 0; i--) {
        var p = st.parts[i]; p.age += dt;
        if (p.age >= p.life) { st.parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.995; if (p.spin) p.rot += p.spin * dt;
        var al = 1 - Math.pow(p.age / p.life, 2.2);
        c.save(); c.globalAlpha = clamp(al, 0, 1); c.translate(p.x, p.y);
        if (p.k === "n") { c.rotate(p.rot); c.fillStyle = p.col; c.strokeStyle = "rgba(20,10,30,0.55)"; c.lineWidth = 1; noteGlyph(c, p.sz, p.two); }
        else if (p.k === "s") { c.rotate(p.rot + p.age * 2); c.fillStyle = "#fffbe0"; star4(c, p.sz * 0.5); c.globalCompositeOperation = "lighter"; c.fillStyle = p.col; star4(c, p.sz * 0.8); }
        else { c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.sz * 0.35, -p.sz * 0.2, p.sz * 0.7, p.sz * 0.4); }
        c.restore();
      }
      /* motes in the velvet */
      if (!st.reduce) {
        for (i = 0; i < st.dust.length; i++) {
          var d = st.dust[i]; d.y -= d.v * dt; d.x += Math.sin(t * 0.0005 + d.p) * 6 * dt; if (d.y < L.velv.y) { d.y = L.velv.y + L.velv.h; d.x = L.velv.x + Math.random() * L.velv.w; }
          c.globalAlpha = 0.16 + 0.16 * Math.sin(t * 0.002 + d.p); c.fillStyle = "#bff6ee"; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 6.283); c.fill();
        }
        c.globalAlpha = 1;
      }
    }
    function drawPlate(t) {
      var L = st.L, c = ctx, p = L.plate, i;
      c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      function line(text, a) {
        if (a <= 0.01) return;
        var fs = Math.round(21 * L.u), maxW = p.w - 34 * L.u, lines, minFs = Math.round(15 * L.u);
        c.font = "800 " + fs + "px " + FONT;
        while (c.measureText(text).width > maxW && fs > minFs) { fs -= 1; c.font = "800 " + fs + "px " + FONT; }
        lines = [text];
        if (c.measureText(text).width > maxW) {
          fs = minFs; c.font = "800 " + fs + "px " + FONT;
          var words = text.split(" "), l1 = "", k = 0; for (; k < words.length; k++) { if (c.measureText((l1 + " " + words[k]).trim()).width > maxW * 0.9 && l1) break; l1 = (l1 + " " + words[k]).trim(); }
          lines = [l1, words.slice(k).join(" ")];
        }
        c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = a;
        lines.forEach(function (ln, q) {
          var y = p.y + p.h / 2 + (lines.length === 1 ? 1 : (q - 0.5) * (fs + 1));
          c.fillStyle = "rgba(255,248,210,0.85)"; c.fillText(ln, p.x + p.w / 2, y + 1.3);
          c.fillStyle = "#4a2a08"; c.fillText(ln, p.x + p.w / 2, y);
        });
        c.globalAlpha = 1;
      }
      var f = clamp((t - st.titleT) / 320, 0, 1);
      line(st.prevTitle, 1 - f); line(st.title, f);
      /* gold shimmer when the song is done */
      var ga = (t - st.glowT) / 1000;
      if (ga >= 0 && ga < 1.4) {
        c.save(); rr(c, p.x, p.y, p.w, p.h, 10); c.clip();
        var gx = p.x + (ga / 1.4) * (p.w + 80) - 40, sg = c.createLinearGradient(gx - 30, 0, gx + 30, 0);
        sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.7)"); sg.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = sg; c.fillRect(p.x, p.y, p.w, p.h); c.restore();
      }
      /* progress */
      var pr = L.prog, px0 = Math.round(L.w / 2 - pr.w / 2), n0 = st.song ? st.song.notes.length : 1, fr = clamp(st.idx / n0, 0, 1);
      if (fr > 0) {
        var gr = c.createLinearGradient(px0, 0, px0 + pr.w, 0); gr.addColorStop(0, "#ffe27a"); gr.addColorStop(1, "#ff9f43");
        c.fillStyle = gr; rr(c, px0 + 1, pr.y + 4, Math.max(5, (pr.w - 2) * fr), 4, 2); c.fill();
        var bx = px0 + 1 + Math.max(5, (pr.w - 2) * fr);
        c.fillStyle = "#fff"; c.beginPath(); c.arc(bx - 1, pr.y + 6, 4.6, 0, 6.283); c.fill(); c.fillStyle = "#ffcf56"; c.beginPath(); c.arc(bx - 1, pr.y + 6, 3.1, 0, 6.283); c.fill();
      }
    }
    function frame(ts) {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var t = ts, dt = Math.min(0.05, Math.max(0.001, (t - st.last) / 1000));
      if (!st.last) dt = 0.016;
      st.last = t; st.now = t; st.reduce = !!(mq && mq.matches);
      if (!st.song || !st.bg) return;
      var L = st.L, c = ctx;
      st.S += (st.Sto - st.S) * (1 - Math.exp(-dt * (st.reduce ? Math.max(st.k, 30) : st.k)));
      c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      c.drawImage(st.bg, 0, 0, st.w, st.h);
      /* a soft colour wash behind the comb on every pluck */
      c.save(); c.beginPath(); c.rect(L.velv.x, L.velv.y, L.velv.w, L.velv.h); c.clip();
      setVirt(c, st.dpr);
      c.save(); rr(c, 0, 0, L.VW, L.VH, 3); c.clip();
      drawStrip(t);
      c.restore();
      drawTeeth(t);
      c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      c.drawImage(st.comb, 0, 0, st.w, st.h);
      c.restore();
      drawFx(t, dt);
      drawPlate(t);
      var gi, g, ga = st.S * 0.012 + (st.reduce ? 0 : t * 0.0001);
      for (gi = 0; gi < (st.gears || []).length; gi++) {
        g = st.gears[gi]; c.save(); c.translate(g.x, g.y); c.rotate(ga * g.k + (g.off || 0)); c.drawImage(g.spr.o.c, -g.spr.S / 2, -g.spr.S / 2, g.spr.S, g.spr.S); c.restore();
      }
    }

    /* ---------- control ---------- */
    function resize() {
      var w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      st.w = w; st.h = h;
      canvas.width = Math.round(w * st.dpr); canvas.height = Math.round(h * st.dpr);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      rebuild();
      if (st.song) { var keep = st.idx; computeOffs(); st.S = st.Sto = st.offs[Math.min(keep, st.song.notes.length)]; }
      st.dust = [];
      for (var i = 0; i < 18; i++) st.dust.push({ x: st.L.velv.x + Math.random() * st.L.velv.w, y: st.L.velv.y + Math.random() * st.L.velv.h, v: 6 + Math.random() * 12, r: 0.8 + Math.random() * 1.6, p: Math.random() * 6 });
    }
    function start() {
      if (st.running) return;
      st.running = true; st.last = 0; resize();
      st.raf = requestAnimationFrame(frame);
    }
    function stop() { st.running = false; if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; }
    return {
      start: start, stop: stop, resize: resize, setSong: setSong, hit: hit, rewind: rewind, celebrate: celebrate,
      state: function () { return { idx: st.idx, S: Math.round(st.S), vert: st.L && st.L.vert, taps: st.taps, done: st.done, title: st.title, w: st.w, h: st.h, pinD: st.L && Math.round(st.L.pinD) }; }
    };
  }

  /* a little paper-strip picture of a song for the menu card and the song list */
  function previewSvg(song, count, w, h) {
    var n = Math.min(count || 9, song.notes.length), W = w || 300, H = h || 66, i, s = "";
    var pad = 6, lh = (H - 2 * pad) / 7, step = (W - 60) / Math.max(1, n);
    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    s += '<rect x="30" y="2" width="' + (W - 32) + '" height="' + (H - 4) + '" rx="5" fill="' + PAPER + '" stroke="#b58a3d" stroke-width="1"/>';
    for (i = 0; i < 7; i++) s += '<rect x="31" y="' + (pad + i * lh) + '" width="' + (W - 34) + '" height="' + lh + '" fill="' + COL[NOTES[6 - i]] + '" opacity="0.1"/>';
    var prev = null;
    for (i = 0; i < n; i++) {
      var nn = song.notes[i][0], cy = pad + (6 - LANE[nn] + 0.5) * lh, cx = 40 + i * step + step * 0.4;
      if (prev) s += '<line x1="' + prev[0] + '" y1="' + prev[1] + '" x2="' + cx + '" y2="' + cy + '" stroke="#8a5a1c" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="2 4" stroke-linecap="round"/>';
      prev = [cx, cy];
    }
    for (i = 0; i < n; i++) {
      var q = song.notes[i][0], y = pad + (6 - LANE[q] + 0.5) * lh, x = 40 + i * step + step * 0.4, r = Math.min(lh * 0.46, step * 0.46, 9);
      s += '<circle cx="' + x + '" cy="' + (y + 1) + '" r="' + r + '" fill="' + DARK[q] + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.84) + '" fill="' + COL[q] + '"/><circle cx="' + (x - r * 0.28) + '" cy="' + (y - r * 0.32) + '" r="' + (r * 0.26) + '" fill="#fff" opacity="0.6"/>';
    }
    /* comb */
    s += '<rect x="2" y="2" width="26" height="' + (H - 4) + '" rx="4" fill="#d9a93f" stroke="#7a5518"/>';
    for (i = 0; i < 7; i++) { var ty = pad + (6 - i + 0.5) * lh; s += '<rect x="10" y="' + (ty - lh * 0.3) + '" width="26" height="' + (lh * 0.6) + '" rx="2" fill="#f3d687" stroke="#8c6420" stroke-width="0.8"/><rect x="28" y="' + (ty - lh * 0.3) + '" width="8" height="' + (lh * 0.6) + '" rx="2" fill="' + COL[NOTES[i]] + '"/>'; }
    return s + "</svg>";
  }

  window.MusicBox = { create: create, previewSvg: previewSvg, COL: COL, NOTES: NOTES };
})();
