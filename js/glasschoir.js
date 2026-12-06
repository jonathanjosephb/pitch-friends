/* Glass Choir (14th mode): CHORDS in a stained-glass window. Three tall glass windows each hold one original
   glass friend (cat, bear, bunny, flower, frog, bird, star), one note of a chord. Tap a window and its friend
   sings jj's note and lights up from behind; the lit friends keep glowing. When all three are lit the three
   friends sing TOGETHER as one chord (app.js starts all three of jj's recordings on the same audio-clock time)
   and the room fills with colored light. The big round rose window at the top plays the whole chord at once
   and lights up the three friends inside it ("hear the chord, see its notes"). Sunny (major) chords make it
   daytime with a sun; moon (minor) chords make it night with a moon. Finished chords land as little glass gems
   on the sill. Only drawing and game logic live here; app.js plays jj's recordings and the kid voices. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var LET = ["C", "D", "E", "F", "G", "A", "B"];
  var COL = ["#E23B2F", "#F08A1F", "#E6C800", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var COLD = ["#8e1d14", "#9a4f08", "#7a6200", "#42691a", "#0b6460", "#222f95", "#8c2160"];
  /* C-major friends (sun) alternate with their minor neighbours (moon). Notes are low to high, left to right. */
  var CHORDS = [
    { name: "C", notes: ["C4", "E4", "G4"], mood: "sun" },
    { name: "Am", notes: ["C4", "E4", "A4"], mood: "moon" },
    { name: "F", notes: ["C4", "F4", "A4"], mood: "sun" },
    { name: "Dm", notes: ["D4", "F4", "A4"], mood: "moon" },
    { name: "G", notes: ["D4", "G4", "B4"], mood: "sun" },
    { name: "Em", notes: ["E4", "G4", "B4"], mood: "moon" }
  ];
  var LEAD = "#1c1824";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hsl(hex) {
    var c = hexRgb(hex), r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, hh = 0, s = 0;
    if (mx !== mn) {
      var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60;
    }
    return [hh, s * 100, l * 100];
  }
  function hs(h, s, l, a) { return "hsla(" + ((h % 360) + 360) % 360 + "," + clamp(s, 0, 100) + "%," + clamp(l, 0, 100) + "%," + (a == null ? 1 : a) + ")"; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mk(w, h, dpr) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
    var x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, x: x };
  }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }
  function rrect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  /* pointed (gothic) arch */
  function arch(c, x, y, w, h) {
    var s = y + w * 0.62;
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, s);
    c.quadraticCurveTo(x, y + w * 0.14, x + w / 2, y);
    c.quadraticCurveTo(x + w, y + w * 0.14, x + w, s);
    c.lineTo(x + w, y + h); c.closePath();
  }
  function glassPiece(c, fill, lw) { c.fillStyle = fill; c.fill(); c.strokeStyle = LEAD; c.lineWidth = lw; c.stroke(); }

  /* ---- one stained-glass window with friend i, drawn in a w x h box. lit = backlit and singing ---- */
  function drawPane(c, i, w, h, lit) {
    var lw = Math.max(1, w * 0.028), f = lw * 1.5;
    var base = hsl(COL[i]), H = base[0], R = rng(31 + i * 977);
    var x0 = f, y0 = f, aw = w - 2 * f, ah = h - 2 * f;
    c.save();
    c.lineJoin = "round"; c.lineCap = "round";
    arch(c, x0, y0, aw, ah);
    c.save(); c.clip();
    /* background: a jittered mosaic of pale jewel glass */
    var cols = 4, rows = Math.max(6, Math.round(ah / aw * 4)), cw = aw / cols, rh = ah / rows, P = [], r, k;
    for (r = 0; r <= rows; r++) {
      P.push([]);
      for (k = 0; k <= cols; k++) P[r].push([x0 + k * cw + (k > 0 && k < cols ? (R() - 0.5) * cw * 0.6 : 0), y0 + r * rh + (r > 0 && r < rows ? (R() - 0.5) * rh * 0.6 : 0)]);
    }
    for (r = 0; r < rows; r++) {
      for (k = 0; k < cols; k++) {
        var a = P[r][k], b = P[r][k + 1], d = P[r + 1][k + 1], e = P[r + 1][k];
        var roll = R(), fill;
        if (roll < 0.16) fill = hs(H + 180 + (R() - 0.5) * 30, 55, 80 + R() * 8);
        else if (roll < 0.3) fill = hs(48, 70, 84 + R() * 6);
        else fill = hs(H + (R() - 0.5) * 50, 50 + R() * 25, 66 + R() * 18);
        /* split some quads into two triangles for a hand-cut look */
        if (R() < 0.35) {
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); glassPiece(c, fill, lw * 0.7);
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); glassPiece(c, hs(H + (R() - 0.5) * 60, 50, 70 + R() * 14), lw * 0.7);
        } else {
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); glassPiece(c, fill, lw * 0.7);
        }
      }
    }
    /* glass ripples */
    c.globalAlpha = 0.16; c.strokeStyle = "#fff"; c.lineWidth = Math.max(0.6, lw * 0.35);
    for (k = 0; k < 14; k++) { var sx = x0 + R() * aw, sy = y0 + R() * ah; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + aw * 0.06, sy + ah * 0.02, sx + aw * 0.12, sy - ah * 0.01); c.stroke(); }
    c.globalAlpha = 1;
    /* the friend medallion */
    var mr = aw * 0.34, mx = x0 + aw / 2, my = Math.max(y0 + aw * 0.72, y0 + ah * 0.36);
    var main = COL[i], light = hs(H, base[1], Math.min(88, base[2] + 18)), dark = COLD[i];
    var eyeY = my - mr * 0.12, eyeDX = mr * 0.36;
    if (i === 0) { /* C: cat ears */
      [-1, 1].forEach(function (s) {
        c.beginPath(); c.moveTo(mx + s * mr * 0.2, my - mr * 0.9); c.lineTo(mx + s * mr * 0.85, my - mr * 1.35); c.lineTo(mx + s * mr * 0.92, my - mr * 0.45); c.closePath(); glassPiece(c, main, lw);
        c.beginPath(); c.moveTo(mx + s * mr * 0.42, my - mr * 0.85); c.lineTo(mx + s * mr * 0.78, my - mr * 1.1); c.lineTo(mx + s * mr * 0.8, my - mr * 0.62); c.closePath(); glassPiece(c, "#ffc2cf", lw * 0.7);
      });
    } else if (i === 1) { /* D: bear ears */
      [-1, 1].forEach(function (s) { circ(c, mx + s * mr * 0.72, my - mr * 0.74, mr * 0.34); glassPiece(c, dark, lw); circ(c, mx + s * mr * 0.72, my - mr * 0.74, mr * 0.17); glassPiece(c, light, lw * 0.7); });
    } else if (i === 2) { /* E: bunny ears */
      [-1, 1].forEach(function (s) { ell(c, mx + s * mr * 0.36, my - mr * 1.2, mr * 0.2, mr * 0.58, s * 0.12); glassPiece(c, light, lw); ell(c, mx + s * mr * 0.36, my - mr * 1.18, mr * 0.09, mr * 0.4, s * 0.12); glassPiece(c, "#ffc2cf", lw * 0.7); });
    } else if (i === 3) { /* F: flower petals */
      for (k = 0; k < 10; k++) { var pa = k / 10 * Math.PI * 2; ell(c, mx + Math.cos(pa) * mr * 1.08, my + Math.sin(pa) * mr * 1.08, mr * 0.34, mr * 0.2, pa); glassPiece(c, k % 2 ? "#ff9fc4" : "#ffd25e", lw); }
    } else if (i === 4) { /* G: frog eye bumps */
      eyeY = my - mr * 0.82; eyeDX = mr * 0.46;
      [-1, 1].forEach(function (s) { circ(c, mx + s * eyeDX, eyeY, mr * 0.33); glassPiece(c, main, lw); circ(c, mx + s * eyeDX, eyeY, mr * 0.22); glassPiece(c, "#fffbe8", lw * 0.7); });
    } else if (i === 5) { /* A: bird crest */
      [-0.5, 0, 0.5].forEach(function (s) { ell(c, mx + s * mr * 0.5, my - mr * 1.12, mr * 0.13, mr * 0.34, s * 0.7); glassPiece(c, s ? light : "#ffd25e", lw); });
    } else { /* B: star behind */
      c.beginPath();
      for (k = 0; k < 10; k++) { var sa = -Math.PI / 2 + k * Math.PI / 5, sr = k % 2 ? mr * 0.95 : mr * 1.42; c.lineTo(mx + Math.cos(sa) * sr, my + Math.sin(sa) * sr); }
      c.closePath(); glassPiece(c, "#ffd84a", lw);
    }
    /* face: eight wedges of two tones */
    for (k = 0; k < 8; k++) {
      c.beginPath(); c.moveTo(mx, my); c.arc(mx, my, mr, k * Math.PI / 4 - Math.PI / 8, (k + 1) * Math.PI / 4 - Math.PI / 8); c.closePath();
      glassPiece(c, k % 2 ? main : light, lw * 0.6);
    }
    circ(c, mx, my + mr * 0.12, mr * 0.62); glassPiece(c, hs(H, 40, 92), lw * 0.6);
    circ(c, mx, my, mr); c.strokeStyle = LEAD; c.lineWidth = lw * 1.3; c.stroke();
    /* eyes */
    [-1, 1].forEach(function (s) {
      ell(c, mx + s * eyeDX, eyeY, mr * 0.12, mr * 0.16, 0); c.fillStyle = "#2a2233"; c.fill();
      circ(c, mx + s * eyeDX - mr * 0.04, eyeY - mr * 0.06, mr * 0.045); c.fillStyle = "#fff"; c.fill();
      ell(c, mx + s * mr * 0.55, my + mr * 0.26, mr * 0.13, mr * 0.09, 0); c.fillStyle = "rgba(255,120,150,0.75)"; c.fill();
    });
    /* mouth: a smile at rest, an open singing "O" when lit */
    if (lit) {
      ell(c, mx, my + mr * 0.36, mr * 0.15, mr * 0.2, 0); glassPiece(c, "#8c1f32", lw * 0.8);
      ell(c, mx, my + mr * 0.46, mr * 0.09, mr * 0.07, 0); c.fillStyle = "#ff7d97"; c.fill();
    } else {
      c.beginPath(); c.arc(mx, my + mr * 0.2, mr * 0.24, 0.2 * Math.PI, 0.8 * Math.PI); c.strokeStyle = LEAD; c.lineWidth = lw * 1.1; c.stroke();
    }
    /* letter plaque */
    var top = my + mr * 1.22, avail = y0 + ah - top - lw * 2;
    if (avail > aw * 0.25) {
      var phh = Math.min(aw * 0.62, avail * 0.8), pw = aw * 0.66, py = top + (avail - phh) / 2;
      rrect(c, mx - pw / 2, py, pw, phh, Math.min(pw, phh) * 0.24); glassPiece(c, "#fff4d6", lw);
      c.font = "900 " + Math.round(phh * 0.78) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = lw * 1.3; c.strokeStyle = LEAD; c.strokeText(LET[i], mx, py + phh * 0.54);
      c.fillStyle = main; c.fillText(LET[i], mx, py + phh * 0.54);
    }
    /* backlight */
    c.globalCompositeOperation = "source-atop";
    if (lit) {
      var g = c.createRadialGradient(mx, my, mr * 0.2, mx, my, ah * 0.75);
      g.addColorStop(0, "rgba(255,255,240,0.42)"); g.addColorStop(1, "rgba(255,255,240,0)");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    } else {
      c.fillStyle = "rgba(22,18,48,0.5)"; c.fillRect(0, 0, w, h);
    }
    c.globalCompositeOperation = "source-over";
    c.restore();
    /* lead frame */
    arch(c, x0, y0, aw, ah); c.strokeStyle = LEAD; c.lineWidth = lw * 2.4; c.stroke();
    arch(c, x0, y0, aw, ah); c.strokeStyle = "rgba(255,230,190,0.35)"; c.lineWidth = lw * 0.5; c.stroke();
    c.restore();
  }

  /* little sun / moon face */
  function drawSun(c, x, y, r, t) {
    c.save(); c.translate(x, y); c.rotate(t * 0.4);
    c.fillStyle = "#ffcf3a"; c.strokeStyle = LEAD; c.lineWidth = Math.max(1, r * 0.06); c.lineJoin = "round";
    for (var k = 0; k < 12; k++) { c.save(); c.rotate(k * Math.PI / 6); c.beginPath(); c.moveTo(-r * 0.2, -r * 0.92); c.lineTo(0, -r * 1.45); c.lineTo(r * 0.2, -r * 0.92); c.closePath(); c.fillStyle = k % 2 ? "#ff9a2e" : "#ffd84a"; c.fill(); c.stroke(); c.restore(); }
    c.rotate(-t * 0.4);
    circ(c, 0, 0, r); c.fillStyle = "#ffd84a"; c.fill(); c.stroke();
    face(c, r, false);
    c.restore();
  }
  function drawMoon(c, x, y, r) {
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r, Math.PI * 0.25, Math.PI * 1.75, false);
    c.arc(r * 0.55, -r * 0.1, r * 0.78, Math.PI * 1.55, Math.PI * 0.45, true); c.closePath();
    c.fillStyle = "#f3f0ff"; c.fill(); c.strokeStyle = LEAD; c.lineWidth = Math.max(1, r * 0.06); c.stroke();
    /* sleepy eye + smile on the crescent */
    c.beginPath(); c.arc(-r * 0.42, -r * 0.18, r * 0.13, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.beginPath(); c.arc(-r * 0.4, r * 0.2, r * 0.16, 0.15 * Math.PI, 0.75 * Math.PI); c.stroke();
    ell(c, -r * 0.62, r * 0.05, r * 0.1, r * 0.07, 0); c.fillStyle = "rgba(255,140,170,0.6)"; c.fill();
    c.restore();
  }
  function face(c, r, sleepy) {
    c.fillStyle = "#3b2a28";
    ell(c, -r * 0.33, -r * 0.12, r * 0.09, r * 0.13, 0); c.fill(); ell(c, r * 0.33, -r * 0.12, r * 0.09, r * 0.13, 0); c.fill();
    c.beginPath(); c.arc(0, r * 0.12, r * 0.33, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = "#3b2a28"; c.lineWidth = Math.max(1, r * 0.08); c.stroke();
    ell(c, -r * 0.55, r * 0.2, r * 0.12, r * 0.08, 0); c.fillStyle = "rgba(255,110,90,0.55)"; c.fill(); ell(c, r * 0.55, r * 0.2, r * 0.12, r * 0.08, 0); c.fill();
  }

  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, L: null, ci: 0, lit: [false, false, false], flash: [0, 0, 0], pop: [0, 0, 0],
      rose: 0, mood: 0, moodTo: 0, moodAt: 0, cel: null, ghost: null, sill: [], parts: [], motes: [],
      lastAct: 0, taps: 0, listens: 0, chords: 0, t0: 0, last: 0, cache: {}, wall: null
    };
    function chord() { return CHORDS[st.ci]; }

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var L = { w: w, h: h, dpr: dpr, land: w > h * 1.15 };
      var pad = Math.max(12, Math.min(w, h) * 0.04);
      if (!L.land) {
        L.floorH = clamp(h * 0.13, 70, 130); L.floorY = h - L.floorH;
        L.R = clamp(Math.min(w * 0.27, h * 0.12), 46, 130);
        L.rx = w / 2; L.ry = 60 + L.R;
        var gap = pad * 0.7, pw = (w - pad * 2 - gap * 2) / 3;
        var top = L.ry + L.R + 22, ph = Math.min(L.floorY - 8 - top, pw * 3.3);
        L.split = L.ry + L.R + 11;
        L.panes = [0, 1, 2].map(function (k) { return { x: pad + k * (pw + gap), y: L.floorY - 8 - ph, w: pw, h: ph }; });
      } else {
        L.floorH = clamp(h * 0.16, 48, 110); L.floorY = h - L.floorH;
        var colW = Math.min(w * 0.3, h * 0.75);
        L.R = clamp(Math.min(colW * 0.4, h * 0.3), 40, 150);
        L.rx = pad + colW / 2; L.ry = Math.max(L.R + 64, (L.floorY) * 0.55);
        if (L.ry + L.R > L.floorY - 6) L.ry = L.floorY - 6 - L.R;
        L.split = pad + colW;
        var gx = pad * 0.7, x1 = pad + colW + pad * 0.5, pw2 = (w - x1 - pad - gx * 2) / 3;
        var ph2 = L.floorY - 8 - 16;
        if (ph2 > pw2 * 3.3) ph2 = pw2 * 3.3;
        if (pw2 > ph2 * 0.62) { var nw = ph2 * 0.62; x1 += (pw2 - nw) * 1.5; pw2 = nw; }
        L.panes = [0, 1, 2].map(function (k) { return { x: x1 + k * (pw2 + gx), y: L.floorY - 8 - ph2, w: pw2, h: ph2 }; });
      }
      return L;
    }
    function paneImg(noteIdx, lit) {
      var p = st.L.panes[0], key = noteIdx + (lit ? "L" : "D");
      if (!st.cache[key]) { var o = mk(p.w, p.h, st.L.dpr); drawPane(o.x, noteIdx, p.w, p.h, lit); st.cache[key] = o.c; }
      return st.cache[key];
    }
    function buildWall() {
      var L = st.L, o = mk(L.w, L.h, L.dpr), c = o.x, R = rng(4242);
      var g = c.createLinearGradient(0, 0, 0, L.floorY);
      g.addColorStop(0, "#7d7468"); g.addColorStop(1, "#5c544b");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.floorY);
      /* stone blocks */
      var bh = Math.max(22, L.h / 22), row = 0;
      for (var y = 0; y < L.floorY; y += bh, row++) {
        var bw = bh * 2.1, x = row % 2 ? -bw / 2 : 0;
        for (; x < L.w; x += bw) {
          var l = 36 + R() * 12;
          c.fillStyle = hs(30 + R() * 14, 10 + R() * 8, l); rrect(c, x + 2, y + 2, bw - 4, bh - 4, 4); c.fill();
          c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(x + 4, y + 3, bw - 8, 2);
        }
      }
      /* deep window recesses */
      L.panes.forEach(function (p) {
        c.save(); arch(c, p.x - 7, p.y - 7, p.w + 14, p.h + 14); c.fillStyle = "#2c2620"; c.fill();
        c.lineWidth = 5; c.strokeStyle = "#a89a86"; c.stroke(); c.restore();
      });
      circ(c, L.rx, L.ry, L.R * 1.12); c.fillStyle = "#2c2620"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#a89a86"; c.stroke();
      /* floor: warm flagstones in perspective */
      var fg = c.createLinearGradient(0, L.floorY, 0, L.h);
      fg.addColorStop(0, "#4a3f36"); fg.addColorStop(1, "#2a231f");
      c.fillStyle = fg; c.fillRect(0, L.floorY, L.w, L.floorH);
      c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
      for (var k = -6; k <= 6; k++) { c.beginPath(); c.moveTo(L.w / 2 + k * L.w * 0.09, L.floorY); c.lineTo(L.w / 2 + k * L.w * 0.22, L.h); c.stroke(); }
      for (var j = 1; j < 4; j++) { var yy = L.floorY + L.floorH * (j * j) / 16; c.beginPath(); c.moveTo(0, yy); c.lineTo(L.w, yy); c.stroke(); }
      /* sill */
      c.fillStyle = "#b3a58f"; c.fillRect(0, L.floorY - 6, L.w, 10);
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(0, L.floorY + 4, L.w, 4);
      st.wall = o.c;
    }
    function rebuild() {
      var L = layout();
      canvas.width = Math.round(L.w * L.dpr); canvas.height = Math.round(L.h * L.dpr);
      st.L = L; st.cache = {}; buildWall();
      st.motes = [];
      var R = rng(99);
      for (var k = 0; k < 40; k++) st.motes.push({ x: R(), y: R(), s: 0.6 + R() * 1.6, v: 0.2 + R() * 0.6, ph: R() * 6.28 });
    }

    function burst(x, y, cols, n, power) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2, sp = (0.3 + Math.random()) * power;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - power * 0.6, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10,
          s: 4 + Math.random() * 7, col: cols[k % cols.length], life: 0, max: 0.9 + Math.random() * 0.7 });
      }
    }
    function paneCenter(k) { var p = st.L.panes[k]; return [p.x + p.w / 2, p.y + p.h * 0.4]; }

    function tapPane(k) {
      var now = performance.now(), ch = chord(), id = ch.notes[k], ni = NOTES.indexOf(id);
      st.lastAct = now; st.taps += 1;
      st.lit[k] = true; st.flash[k] = 1;
      var c = paneCenter(k);
      burst(c[0], c[1], [COL[ni], "#fff6c8"], 10, 160);
      if (st.lit[0] && st.lit[1] && st.lit[2]) { complete(now); return; }
      if (hooks.onNote) hooks.onNote(id, k);
    }
    function complete(now) {
      var ch = chord(), L = st.L;
      st.chords += 1;
      if (hooks.onChord) hooks.onChord(ch.notes.slice(), ch);
      /* the finished window flies up in light while the next one is already there to tap */
      st.ghost = { ci: st.ci, t0: now };
      st.cel = { mood: ch.mood, t0: now, cols: ch.notes.map(function (id) { return COL[NOTES.indexOf(id)]; }) };
      for (var k = 0; k < 3; k++) { var c = paneCenter(k); burst(c[0], c[1], st.cel.cols.concat(["#fff6c8"]), 26, 260); }
      var slots = Math.max(3, Math.floor((L.w - 24) / 52));
      st.sill.push({ ci: st.ci, t0: now, from: paneCenter(1) });
      while (st.sill.length > slots) st.sill.shift();
      st.ci = (st.ci + 1) % CHORDS.length;
      st.lit = [false, false, false]; st.flash = [0, 0, 0];
      st.pop = [now, now + 70, now + 140];
      st.moodTo = CHORDS[st.ci].mood === "moon" ? 1 : 0; st.moodAt = now + 1500;
    }
    function listen() {
      var now = performance.now(), ch = chord();
      st.lastAct = now; st.listens += 1; st.rose = 1;
      st.flash = [1, 1, 1];
      burst(st.L.rx, st.L.ry, ch.notes.map(function (id) { return COL[NOTES.indexOf(id)]; }), 18, 180);
      if (hooks.onListen) hooks.onListen(ch.notes.slice(), ch);
    }
    function hit(x, y) {
      var L = st.L;
      if (!L) return null;
      if (!L.land ? y < L.split : x < L.split) return "rose";
      var best = 0, bd = 1e9;
      for (var k = 0; k < 3; k++) { var p = L.panes[k], d = Math.abs(x - (p.x + p.w / 2)); if (d < bd) { bd = d; best = k; } }
      return best;
    }
    function down(x, y) {
      var t = hit(x, y);
      if (t === null) return null;
      if (t === "rose") { listen(); return "rose"; }
      tapPane(t); return t;
    }

    function frame(ts) {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var now = performance.now(), dt = st.last ? Math.min(0.05, (ts - st.last) / 1000) : 0.016;
      st.last = ts;
      draw(now, dt);
    }
    function draw(now, dt) {
      var L = st.L, c = ctx, t = now / 1000, k, ch = chord();
      c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      for (k = 0; k < 3; k++) st.flash[k] *= Math.exp(-dt * 2.2);
      st.rose *= Math.exp(-dt * 1.8);
      if (now >= st.moodAt) st.mood += (st.moodTo - st.mood) * Math.min(1, dt * 2.5);
      var m = st.mood;
      c.drawImage(st.wall, 0, 0, L.w, L.h);
      /* day / night light in the room */
      c.fillStyle = "rgba(255,196,110," + (0.16 * (1 - m)).toFixed(3) + ")"; c.fillRect(0, 0, L.w, L.h);
      c.fillStyle = "rgba(16,22,80," + (0.5 * m).toFixed(3) + ")"; c.fillRect(0, 0, L.w, L.h);

      drawRoseWindow(c, L, t, m, ch);

      /* floor light pools and beams first, so the glass sits on top */
      c.save(); c.globalCompositeOperation = "lighter";
      for (k = 0; k < 3; k++) {
        var p = L.panes[k], ni = NOTES.indexOf(ch.notes[k]);
        var b = Math.max(st.lit[k] ? 0.7 : 0, st.flash[k]);
        if (b < 0.02) continue;
        var bg = c.createLinearGradient(0, p.y + p.h, 0, L.h);
        bg.addColorStop(0, rgba(COL[ni], 0.45 * b)); bg.addColorStop(1, rgba(COL[ni], 0));
        c.fillStyle = bg; c.beginPath();
        c.moveTo(p.x, p.y + p.h); c.lineTo(p.x + p.w, p.y + p.h); c.lineTo(p.x + p.w * 1.5, L.h); c.lineTo(p.x - p.w * 0.5, L.h); c.closePath(); c.fill();
        var hg = c.createRadialGradient(p.x + p.w / 2, p.y + p.h * 0.45, 0, p.x + p.w / 2, p.y + p.h * 0.45, p.h * 0.7);
        hg.addColorStop(0, rgba(COL[ni], 0.5 * b)); hg.addColorStop(1, rgba(COL[ni], 0));
        c.fillStyle = hg; c.fillRect(p.x - p.w, p.y - p.h * 0.3, p.w * 3, p.h * 1.6);
      }
      c.restore();

      /* the three windows */
      for (k = 0; k < 3; k++) {
        var P = L.panes[k], id = ch.notes[k], nidx = NOTES.indexOf(id);
        var bb = Math.max(st.lit[k] ? 0.78 : 0, st.flash[k]);
        var ap = clamp((now - st.pop[k]) / 320, 0, 1), sc = st.pop[k] ? (ap < 1 ? 0.7 + 0.3 * easeOutBack(ap) : 1) : 1;
        sc *= 1 + 0.05 * st.flash[k];
        c.save();
        c.translate(P.x + P.w / 2, P.y + P.h); c.scale(sc, sc); c.translate(-P.w / 2, -P.h);
        if (ap < 1) c.globalAlpha = 0.3 + 0.7 * ap;
        c.drawImage(paneImg(nidx, false), 0, 0, P.w, P.h);
        if (bb > 0.01) { c.globalAlpha = bb * (ap < 1 ? ap : 1); c.drawImage(paneImg(nidx, true), 0, 0, P.w, P.h); }
        c.restore();
      }
      /* the finished window rises away in light */
      if (st.ghost) {
        var ga = (now - st.ghost.t0) / 700;
        if (ga >= 1) st.ghost = null;
        else {
          var gch = CHORDS[st.ghost.ci];
          for (k = 0; k < 3; k++) {
            var Q = L.panes[k], s2 = 1 + ga * 0.25;
            c.save(); c.globalAlpha = (1 - ga) * 0.9; c.globalCompositeOperation = "lighter";
            c.translate(Q.x + Q.w / 2, Q.y + Q.h / 2 - ga * Q.h * 0.25); c.scale(s2, s2);
            c.drawImage(paneImg(NOTES.indexOf(gch.notes[k]), true), -Q.w / 2, -Q.h / 2, Q.w, Q.h);
            c.restore();
          }
        }
      }
      /* hint: the next window to light glows softly after a while */
      if (now - st.lastAct > 6000) {
        var nx = st.lit.indexOf(false), pu = 0.5 + 0.5 * Math.sin(t * 4);
        if (nx >= 0) {
          var HP = L.panes[nx];
          c.save(); arch(c, HP.x - 10, HP.y - 10, HP.w + 20, HP.h + 20);
          c.strokeStyle = "rgba(255,240,170," + (0.35 + 0.5 * pu).toFixed(2) + ")"; c.lineWidth = 5 + 4 * pu; c.stroke(); c.restore();
        }
      }
      /* dust motes dancing in the light */
      c.save(); c.globalCompositeOperation = "lighter";
      var anyLit = Math.max(st.flash[0], st.flash[1], st.flash[2], st.lit[0] || st.lit[1] || st.lit[2] ? 0.6 : 0.25);
      c.fillStyle = "rgba(255,245,210," + (0.5 * anyLit).toFixed(2) + ")";
      st.motes.forEach(function (o) {
        var my = ((o.y - t * o.v * 0.03) % 1 + 1) % 1, mx = o.x + Math.sin(t * 0.7 + o.ph) * 0.02;
        circ(c, mx * L.w, L.floorY * 0.2 + my * L.floorY * 0.9, o.s); c.fill();
      });
      c.restore();

      drawSill(c, L, now);
      drawCelebration(c, L, now, t);

      /* glass shards */
      for (k = st.parts.length - 1; k >= 0; k--) {
        var q = st.parts[k];
        q.life += dt; if (q.life > q.max) { st.parts.splice(k, 1); continue; }
        q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
        c.save(); c.globalAlpha = 1 - q.life / q.max; c.translate(q.x, q.y); c.rotate(q.r);
        c.beginPath(); c.moveTo(0, -q.s); c.lineTo(q.s * 0.8, q.s * 0.6); c.lineTo(-q.s * 0.7, q.s * 0.5); c.closePath();
        c.fillStyle = q.col; c.fill(); c.strokeStyle = LEAD; c.lineWidth = 1.2; c.stroke(); c.restore();
      }
    }
    function drawRoseWindow(c, L, t, m, ch) {
      var x = L.rx, y = L.ry, R = L.R, k;
      var cols = ch.notes.map(function (id) { return COL[NOTES.indexOf(id)]; });
      var idle = (performance.now() - st.lastAct > 6000) && st.lit.indexOf(true) < 0;
      if (st.rose > 0.02 || idle) {
        var gl = Math.max(st.rose, idle ? 0.25 + 0.2 * Math.sin(t * 4) : 0);
        c.save(); c.globalCompositeOperation = "lighter";
        var hg = c.createRadialGradient(x, y, R * 0.5, x, y, R * 1.9);
        hg.addColorStop(0, "rgba(255,240,200," + (0.6 * gl).toFixed(3) + ")"); hg.addColorStop(1, "rgba(255,240,200,0)");
        c.fillStyle = hg; c.fillRect(x - R * 2, y - R * 2, R * 4, R * 4); c.restore();
      }
      c.save();
      circ(c, x, y, R); c.clip();
      var sky = c.createLinearGradient(0, y - R, 0, y + R);
      sky.addColorStop(0, "#69c8ff"); sky.addColorStop(1, "#fff1b0");
      c.fillStyle = sky; c.fillRect(x - R, y - R, R * 2, R * 2);
      if (m > 0.01) {
        var night = c.createLinearGradient(0, y - R, 0, y + R);
        night.addColorStop(0, "#141a46"); night.addColorStop(1, "#3b3c8c");
        c.globalAlpha = m; c.fillStyle = night; c.fillRect(x - R, y - R, R * 2, R * 2);
        c.fillStyle = "#fff"; for (k = 0; k < 9; k++) { var a = k * 2.4, rr = R * (0.45 + (k % 3) * 0.15); circ(c, x + Math.cos(a) * rr, y + Math.sin(a) * rr, 1.3 + (k % 2)); c.fill(); }
        c.globalAlpha = 1;
      }
      /* sun or moon inside the clear middle */
      c.globalAlpha = 1 - m; if (m < 0.98) drawSun(c, x, y, R * 0.2, t);
      c.globalAlpha = m; if (m > 0.02) drawMoon(c, x, y, R * 0.3);
      c.globalAlpha = 1;
      /* eight petals in the chord's three colors */
      var lw = Math.max(2, R * 0.045);
      for (k = 0; k < 8; k++) {
        var pa = k * Math.PI / 4 - Math.PI / 2;
        ell(c, x + Math.cos(pa) * R * 0.7, y + Math.sin(pa) * R * 0.7, R * 0.28, R * 0.16, pa);
        c.fillStyle = cols[k % 3]; c.globalAlpha = 0.6 + 0.4 * st.rose; c.fill(); c.globalAlpha = 1;
        c.strokeStyle = LEAD; c.lineWidth = lw; c.stroke();
      }
      for (k = 0; k < 8; k++) {
        var qa = k * Math.PI / 4 - Math.PI / 2 + Math.PI / 8;
        circ(c, x + Math.cos(qa) * R * 0.86, y + Math.sin(qa) * R * 0.86, R * 0.09);
        c.fillStyle = "#ffe08a"; c.fill(); c.strokeStyle = LEAD; c.lineWidth = lw * 0.8; c.stroke();
      }
      if (st.rose < 0.5) { c.fillStyle = "rgba(20,16,44," + (0.3 * (1 - st.rose * 2)).toFixed(2) + ")"; c.fillRect(x - R, y - R, R * 2, R * 2); }
      c.restore();
      circ(c, x, y, R * 0.42); c.strokeStyle = LEAD; c.lineWidth = lw; c.stroke();
      circ(c, x, y, R); c.strokeStyle = LEAD; c.lineWidth = lw * 2; c.stroke();
      /* a little "listen" ear-shaped play mark under the rose: three dots for three notes */
      for (k = 0; k < 3; k++) {
        var dx = x + (k - 1) * R * 0.3, dy = y + R + Math.max(8, R * 0.14), bounce = st.rose > 0.05 ? Math.sin(t * 12 + k) * 3 * st.rose : 0;
        if (L.land) dy = Math.min(dy, L.floorY - 10);
        circ(c, dx, dy - bounce, Math.max(4, R * 0.075)); c.fillStyle = cols[k]; c.fill(); c.strokeStyle = LEAD; c.lineWidth = 2; c.stroke();
      }
    }
    function drawGem(c, x, y, s, ci) {
      var ch = CHORDS[ci];
      for (var k = 0; k < 3; k++) {
        var a = -Math.PI / 2 + k * Math.PI * 2 / 3 + Math.PI;
        circ(c, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.46);
        c.fillStyle = COL[NOTES.indexOf(ch.notes[k])]; c.fill(); c.strokeStyle = LEAD; c.lineWidth = 2; c.stroke();
      }
      c.save(); c.globalAlpha = 0.9;
      if (ch.mood === "sun") { circ(c, x, y - s * 1.05, s * 0.22); c.fillStyle = "#ffd84a"; c.fill(); c.stroke(); }
      else drawMoon(c, x, y - s * 1.05, s * 0.26);
      c.restore();
    }
    function drawSill(c, L, now) {
      var s = clamp(L.floorH * 0.18, 9, 16), y = L.floorY + L.floorH * 0.55;
      for (var k = 0; k < st.sill.length; k++) {
        var g = st.sill[k], tx = 26 + k * 52, a = clamp((now - g.t0) / 750, 0, 1);
        var x = lerp(g.from[0], tx, a), yy = lerp(g.from[1], y, a) - Math.sin(a * Math.PI) * 60;
        drawGem(c, x, yy, s * (1 + (1 - a) * 1.5), g.ci);
      }
    }
    function drawCelebration(c, L, now, t) {
      if (!st.cel) return;
      var e = (now - st.cel.t0) / 1700;
      if (e >= 1) { st.cel = null; return; }
      var al = e < 0.75 ? 1 : 1 - (e - 0.75) / 0.25;
      /* three colored beams of chord light from the rose window down to the floor */
      c.save(); c.globalCompositeOperation = "lighter";
      for (var k = 0; k < 3; k++) {
        var p = L.panes[k], bg = c.createLinearGradient(L.rx, L.ry, p.x + p.w / 2, L.h);
        bg.addColorStop(0, rgba(st.cel.cols[k], 0.5 * al)); bg.addColorStop(1, rgba(st.cel.cols[k], 0));
        c.fillStyle = bg; c.beginPath(); c.moveTo(L.rx - L.R * 0.3, L.ry); c.lineTo(L.rx + L.R * 0.3, L.ry);
        c.lineTo(p.x + p.w * 1.1, L.h); c.lineTo(p.x - p.w * 0.1, L.h); c.closePath(); c.fill();
      }
      c.restore();
      /* the chord's mood: a smiling sun (major) or a sleepy moon (minor) swells up */
      var r = Math.min(L.panes[0].w * 0.75, L.h * 0.12) * easeOutBack(clamp(e / 0.3, 0, 1));
      var cx = L.land ? (L.panes[0].x + L.panes[2].x + L.panes[2].w) / 2 : L.w / 2, cy = L.panes[0].y + L.panes[0].h * 0.38 - e * 30;
      c.save(); c.globalAlpha = al;
      var hg = c.createRadialGradient(cx, cy, 0, cx, cy, r * 2.4);
      hg.addColorStop(0, st.cel.mood === "sun" ? "rgba(255,230,140,0.8)" : "rgba(190,200,255,0.75)"); hg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = hg; c.fillRect(cx - r * 2.5, cy - r * 2.5, r * 5, r * 5);
      if (st.cel.mood === "sun") drawSun(c, cx, cy, r * 0.62, t * 2); else drawMoon(c, cx, cy, r * 0.8);
      c.restore();
    }

    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.lastAct = performance.now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.parts = []; st.cel = null; st.ghost = null; },
      reset: function () { st.ci = 0; st.lit = [false, false, false]; st.flash = [0, 0, 0]; st.sill = []; st.mood = 0; st.moodTo = 0; st.taps = 0; st.listens = 0; st.chords = 0; },
      resize: function () { if (st.running) rebuild(); },
      down: down, listen: listen, tapPane: tapPane,
      touch: function () { st.lastAct = performance.now(); },
      draw: function (dt) { draw(performance.now(), dt || 0.016); },
      paneCenter: function (k) { var p = st.L.panes[k]; return { x: Math.round(p.x + p.w / 2), y: Math.round(p.y + p.h / 2) }; },
      roseCenter: function () { return { x: Math.round(st.L.rx), y: Math.round(st.L.ry) }; },
      state: function () {
        var ch = chord();
        return { chord: ch.name, notes: ch.notes.slice(), mood: ch.mood, lit: st.lit.slice(), taps: st.taps, listens: st.listens, chords: st.chords,
          sill: st.sill.length, roomMood: +st.mood.toFixed(2), land: st.L ? st.L.land : null, w: st.L ? st.L.w : 0, h: st.L ? st.L.h : 0 };
      }
    };
  }

  /* menu card preview: a sunny trio (C E G) and a moon trio (A C E) of glass windows */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var ph = h - 6, pw = Math.min(ph * 0.46, w / 8.4), gap = pw * 0.12, iw = pw * 1.0;
    var gw = pw * 3 + gap * 2, x = (w - (gw * 2 + iw * 2)) / 2;
    [[0, 2, 4, "sun"], [0, 2, 5, "moon"]].forEach(function (g) {
      for (var k = 0; k < 3; k++) { c.save(); c.translate(x + k * (pw + gap), 3); drawPane(c, g[k], pw, ph, true); c.restore(); }
      var ix = x + gw + iw / 2, r = Math.min(iw * 0.32, 13);
      if (g[3] === "sun") drawSun(c, ix, h * 0.32, r, 0); else drawMoon(c, ix, h * 0.32, r * 1.25);
      x += gw + iw;
    });
  }

  window.GlassChoir = { create: create, preview: preview, NOTES: NOTES, CHORDS: CHORDS };
})();
