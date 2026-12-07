/* Comet Drop (16th mode): a PLINKO PHYSICS toy in outer space. Tap anywhere and a little comet drops from the top
   and tumbles down through seven rows of friendly planets, bouncing off them for real (gravity, bounce, tumble).
   Every time it bumps a planet that planet sings jj's recording, so each fall is a brand-new tune. Pitch is
   HEIGHT: the top row is 7 (B), the bottom row is 1 (C), so a comet that zig-zags straight down plays the scale
   going down. Tap a planet itself and it sings at once. Comets that reach the bottom fall into the star nest and
   light its next numbered socket (1 to 7); fill all seven and the planets sing 1 2 3 4 5 6 7 up the board under a
   rainbow. Only drawing, physics and game logic live here; app.js plays jj's recordings, the cheers and the kid
   voices. */
(function () {
  "use strict";
  var NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#7CB342", "#1AA8A1", "#4B5FE0", "#D94A9A"];
  var ROWS = 7;
  var INK = "rgba(20,14,50,0.7)";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var STEP = 0.28;      /* seconds between planets in the finale scale (app.js schedules on the audio clock) */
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
  function mk(w, h, dpr) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
    var x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, x: x };
  }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }
  function star5(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 10; k++) { var a = rot - Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function star4(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 8; k++) { var a = rot + k * Math.PI / 4, rr = k % 2 ? r * 0.26 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }

  /* ------------------------------ the seven planet families, one per scale degree ------------------------------ */
  /* sprite of a planet body (no face) centred in a 2.6R square; deg = 0..6 for notes C..B (degrees 1..7) */
  function planetBody(c, deg, R) {
    var base = COL[deg], k;
    var rr = rng(deg * 17 + 3);
    if (deg === 6) { /* 7: pink ringed planet, back half of the ring first */
      c.save(); c.translate(0, R * 0.1); c.rotate(-0.28);
      ell(c, 0, 0, R * 1.55, R * 0.46); c.lineWidth = R * 0.2; c.strokeStyle = "#ffd2ec"; c.stroke();
      c.restore();
    }
    circ(c, 0, 0, R);
    var g = c.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.1, 0, 0, R * 1.05);
    g.addColorStop(0, mix(base, "#ffffff", 0.5)); g.addColorStop(0.55, base); g.addColorStop(1, mix(base, "#1a0b3a", 0.45));
    c.fillStyle = g; c.fill();
    c.save(); circ(c, 0, 0, R - 0.5); c.clip();
    if (deg === 0) { /* 1: red crater planet */
      for (k = 0; k < 6; k++) {
        var cx = (rr() - 0.5) * R * 1.4, cy = (rr() - 0.5) * R * 1.4, cr = R * (0.1 + rr() * 0.14);
        ell(c, cx, cy, cr, cr * 0.7); c.fillStyle = "rgba(90,10,20,0.35)"; c.fill();
        ell(c, cx - cr * 0.15, cy - cr * 0.15, cr * 0.8, cr * 0.5); c.fillStyle = "rgba(255,200,190,0.35)"; c.fill();
      }
    } else if (deg === 1) { /* 2: orange gas giant with bands */
      for (k = 0; k < 5; k++) {
        c.fillStyle = k % 2 ? "rgba(255,240,200,0.45)" : "rgba(160,60,0,0.3)";
        c.beginPath(); c.moveTo(-R, -R * 0.7 + k * R * 0.34);
        c.quadraticCurveTo(0, -R * 0.7 + k * R * 0.34 + R * 0.14, R, -R * 0.7 + k * R * 0.34);
        c.lineTo(R, -R * 0.7 + k * R * 0.34 + R * 0.2); c.quadraticCurveTo(0, -R * 0.7 + k * R * 0.34 + R * 0.34, -R, -R * 0.7 + k * R * 0.34 + R * 0.2); c.fill();
      }
    } else if (deg === 2) { /* 3: sunny yellow planet with little rays of light spots */
      for (k = 0; k < 9; k++) { var a = k * 0.7; circ(c, Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7, R * 0.09); c.fillStyle = "rgba(255,255,255,0.55)"; c.fill(); }
      ell(c, R * 0.3, R * 0.55, R * 0.4, R * 0.15); c.fillStyle = "rgba(220,150,0,0.35)"; c.fill();
    } else if (deg === 3) { /* 4: green planet with continents */
      c.fillStyle = "#2f7d32";
      c.beginPath(); c.moveTo(-R * 0.9, -R * 0.1); c.quadraticCurveTo(-R * 0.4, -R * 0.7, 0, -R * 0.3); c.quadraticCurveTo(R * 0.2, 0.1 * R, -R * 0.3, R * 0.4); c.quadraticCurveTo(-R * 0.7, R * 0.5, -R * 0.9, -R * 0.1); c.fill();
      c.beginPath(); c.moveTo(R * 0.3, -R * 0.6); c.quadraticCurveTo(R * 0.9, -R * 0.4, R * 0.7, R * 0.1); c.quadraticCurveTo(R * 0.3, -R * 0.1, R * 0.3, -R * 0.6); c.fill();
      c.fillStyle = "rgba(255,255,255,0.35)"; ell(c, R * 0.1, R * 0.7, R * 0.5, R * 0.1); c.fill();
    } else if (deg === 4) { /* 5: teal ice planet with polka craters and an ice cap */
      c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.ellipse(0, -R * 0.95, R * 0.7, R * 0.3, 0, 0, Math.PI * 2); c.fill();
      for (k = 0; k < 5; k++) { circ(c, (rr() - 0.5) * R * 1.3, (rr() - 0.3) * R * 1.1, R * 0.1); c.fillStyle = "rgba(10,70,80,0.3)"; c.fill(); }
    } else if (deg === 5) { /* 6: blue ocean planet with swirly clouds */
      c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = R * 0.12; c.lineCap = "round";
      c.beginPath(); c.arc(-R * 0.2, -R * 0.1, R * 0.5, Math.PI * 1.1, Math.PI * 2.1); c.stroke();
      c.beginPath(); c.arc(R * 0.25, R * 0.35, R * 0.4, Math.PI * 0.1, Math.PI * 1.0); c.stroke();
    } else { /* 7: pink planet with polka spots */
      for (k = 0; k < 6; k++) { circ(c, (rr() - 0.5) * R * 1.5, (rr() - 0.5) * R * 1.5, R * (0.08 + rr() * 0.08)); c.fillStyle = "rgba(255,255,255,0.4)"; c.fill(); }
    }
    c.restore();
    c.lineWidth = Math.max(1.6, R * 0.07); c.strokeStyle = INK; circ(c, 0, 0, R); c.stroke();
    if (deg === 6) { /* front half of the ring */
      c.save(); c.translate(0, R * 0.1); c.rotate(-0.28);
      c.beginPath(); c.ellipse(0, 0, R * 1.55, R * 0.46, 0, 0.05, Math.PI - 0.05); c.lineWidth = R * 0.2; c.strokeStyle = "#ffd2ec"; c.stroke();
      c.beginPath(); c.ellipse(0, 0, R * 1.55, R * 0.46, 0, 0.05, Math.PI - 0.05); c.lineWidth = R * 0.07; c.strokeStyle = INK; c.stroke();
      c.restore();
    }
    if (deg === 5) { /* a tiny moon */
      circ(c, R * 1.05, -R * 0.78, R * 0.22); c.fillStyle = "#f4f0ea"; c.fill(); c.lineWidth = Math.max(1.2, R * 0.05); c.strokeStyle = INK; c.stroke();
    }
    /* gloss */
    c.fillStyle = "rgba(255,255,255,0.5)"; ell(c, -R * 0.45, -R * 0.5, R * 0.18, R * 0.1, -0.7); c.fill();
  }
  function drawFace(c, R, sing, blink) {
    var ey = -R * 0.08, ex = R * 0.33;
    ell(c, -ex, ey, R * 0.1, R * 0.13 * (blink ? 0.12 : 1)); c.fillStyle = "#2c1a3a"; c.fill();
    ell(c, ex, ey, R * 0.1, R * 0.13 * (blink ? 0.12 : 1)); c.fill();
    if (!blink) { circ(c, -ex - R * 0.035, ey - R * 0.05, R * 0.035); c.fillStyle = "#fff"; c.fill(); circ(c, ex - R * 0.035, ey - R * 0.05, R * 0.035); c.fill(); }
    ell(c, -R * 0.58, R * 0.14, R * 0.13, R * 0.08); c.fillStyle = "rgba(255,110,150,0.5)"; c.fill();
    ell(c, R * 0.58, R * 0.14, R * 0.13, R * 0.08); c.fill();
    var my = R * 0.26;
    if (sing > 0.05) {
      var mo = R * (0.1 + 0.22 * sing);
      c.beginPath(); c.moveTo(-R * 0.2, my - R * 0.02); c.quadraticCurveTo(0, my + mo * 1.9, R * 0.2, my - R * 0.02); c.quadraticCurveTo(0, my - R * 0.06, -R * 0.2, my - R * 0.02);
      c.fillStyle = "#5b1633"; c.fill();
      ell(c, 0, my + mo * 0.75, R * 0.1, mo * 0.4); c.fillStyle = "#ff7d9c"; c.fill();
    } else {
      c.beginPath(); c.moveTo(-R * 0.16, my - R * 0.02); c.quadraticCurveTo(0, my + R * 0.15, R * 0.16, my - R * 0.02);
      c.strokeStyle = "#2c1a3a"; c.lineWidth = Math.max(1.2, R * 0.055); c.lineCap = "round"; c.stroke();
    }
  }
  /* degree badge: a white button with the scale-degree number */
  function drawBadge(c, deg, R, lit) {
    var br = R * 0.36;
    circ(c, 0, 0, br); c.fillStyle = lit ? "#fff7b8" : "#ffffff"; c.fill(); c.lineWidth = Math.max(1.4, R * 0.06); c.strokeStyle = INK; c.stroke();
    c.fillStyle = mix(COL[deg], "#1a0b3a", 0.35); c.font = "900 " + Math.round(br * 1.3) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(deg + 1), 0, br * 0.06);
  }

  /* ------------------------------ the game ------------------------------ */
  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, L: null, bg: null, sprites: null, planets: [], comets: [], parts: [], nest: 0, landed: 0, drops: 0, bumps: 0, rounds: 0,
      lastAct: 0, last: 0, rainbow: null, seq: -1, t0: 0, ripples: [], stars: [], hits: [0, 0, 0, 0, 0, 0, 0], twinkleAt: 0, flash: [0, 0, 0, 0, 0, 0, 0]
    };

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var L = { w: w, h: h, dpr: dpr, land: w > h * 1.15 };
      L.sc = Math.min(h / 844, w / 390 * 1.15);
      if (L.land) {
        L.top = h * 0.1; L.floorY = h * 0.8; L.bx = w * 0.06; L.bw = w * 0.88; L.nestY = h * 0.9;
      } else {
        L.top = h * 0.14; L.floorY = h * 0.805; L.bx = 0; L.bw = w; L.nestY = h * 0.905;
      }
      L.rowH = (L.floorY - L.top) / ROWS;
      var per = L.land ? 5 : 4;
      L.per = per;
      L.R = Math.min(L.bw * 0.07, L.rowH * 0.36);
      L.rc = L.R * 0.4;
      L.g = 1250 * (L.land ? Math.min(1.1, h / 600) : L.sc);
      return L;
    }
    function buildPlanets() {
      var L = st.L, r, j, list = [];
      for (r = 0; r < ROWS; r++) {
        var deg = ROWS - 1 - r, even = r % 2 === 0, n = even ? L.per : L.per - 1;
        var xl = L.bx + L.R + L.rc * 2 + 10, sp = (L.bw - (xl - L.bx) * 2) / (L.per - 1);
        for (j = 0; j < n; j++) {
          var x = even ? xl + sp * j : xl + sp * (j + 0.5);
          list.push({ row: r, deg: deg, id: NOTES[deg], x: x, y: L.top + L.rowH * (r + 0.5), R: L.R, hit: 0, sing: 0, cool: 0, ph: Math.random() * 6 });
        }
      }
      st.planets = list;
    }
    function buildSprites() {
      var L = st.L, S = Math.ceil(L.R * 3.4), sp = [];
      for (var d = 0; d < 7; d++) {
        var o = mk(S, S, L.dpr);
        o.x.translate(S / 2, S / 2);
        planetBody(o.x, d, L.R);
        sp.push({ c: o.c, S: S });
      }
      st.sprites = sp;
    }
    function buildBg() {
      var L = st.L, o = mk(L.w, L.h, L.dpr), c = o.x, R = rng(2025), k;
      var g = c.createLinearGradient(0, 0, 0, L.h); g.addColorStop(0, "#150b3d"); g.addColorStop(0.55, "#2b1a6b"); g.addColorStop(1, "#4a2a86");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.h);
      /* soft nebula clouds */
      var neb = [["#ff5fa8", 0.2, 0.2, 0.5], ["#4fc3ff", 0.85, 0.42, 0.55], ["#9b6bff", 0.3, 0.68, 0.6], ["#ffb347", 0.8, 0.86, 0.4]];
      neb.forEach(function (n) {
        var rr = Math.max(L.w, L.h) * n[3], gg = c.createRadialGradient(L.w * n[1], L.h * n[2], 0, L.w * n[1], L.h * n[2], rr);
        gg.addColorStop(0, rgba(n[0], 0.26)); gg.addColorStop(1, rgba(n[0], 0)); c.fillStyle = gg; c.fillRect(0, 0, L.w, L.h);
      });
      /* stars */
      st.stars = [];
      for (k = 0; k < 90; k++) {
        var x = R() * L.w, y = R() * L.nestY, s = 0.6 + R() * 1.8;
        st.stars.push({ x: x, y: y, s: s, ph: R() * 6.28, sp: 0.8 + R() * 2 });
      }
      /* a big friendly moon in the corner */
      var mx = L.w * 0.86, my = L.h * 0.07, mr = Math.min(L.w, L.h) * 0.06;
      circ(c, mx, my, mr * 1.9); var mg = c.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 1.9); mg.addColorStop(0, "rgba(255,246,200,0.5)"); mg.addColorStop(1, "rgba(255,246,200,0)"); c.fillStyle = mg; c.fill();
      circ(c, mx, my, mr); c.fillStyle = "#fff3c4"; c.fill(); c.fillStyle = "rgba(200,170,110,0.35)";
      circ(c, mx - mr * 0.3, my - mr * 0.2, mr * 0.22); c.fill(); circ(c, mx + mr * 0.35, my + mr * 0.25, mr * 0.16); c.fill();
      /* board rails: soft glowing guide lines at both sides */
      if (!L.land) {
        c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(0, L.top - 6, L.w, L.floorY - L.top + 12);
      } else {
        c.fillStyle = "rgba(255,255,255,0.05)"; rrectPath(c, L.bx - 8, L.top - 10, L.bw + 16, L.floorY - L.top + 20, 18); c.fill();
      }
      /* the star nest: a purple hill with seven sockets */
      var hg = c.createLinearGradient(0, L.floorY, 0, L.h); hg.addColorStop(0, "#5b3aa8"); hg.addColorStop(1, "#2a1766");
      c.beginPath(); c.moveTo(0, L.floorY + 10);
      c.quadraticCurveTo(L.w * 0.25, L.floorY - 14, L.w * 0.5, L.floorY + 6); c.quadraticCurveTo(L.w * 0.75, L.floorY + 26, L.w, L.floorY - 2);
      c.lineTo(L.w, L.h); c.lineTo(0, L.h); c.closePath(); c.fillStyle = hg; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      st.bg = o.c;
    }
    function rrectPath(c, x, y, w, h, r) {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }
    function rebuild() {
      var L = layout(); canvas.width = Math.round(L.w * L.dpr); canvas.height = Math.round(L.h * L.dpr);
      st.L = L; buildPlanets(); buildSprites(); buildBg();
      st.comets = [];
    }
    function slotPos(i) { var L = st.L, sp = Math.min(L.w * 0.12, 54); return [L.w / 2 + (i - 3) * sp, L.nestY]; }

    function burst(x, y, cols, n, power, big) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2, s = (0.3 + Math.random()) * power;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * 0.35, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8,
          s: (big ? 4 : 2.5) + Math.random() * 3.5, col: cols[k % cols.length], life: 0, max: 0.6 + Math.random() * 0.7, star: k % 3 === 0 });
      }
    }

    /* ---- physics ---- */
    function drop(x, y0) {
      var L = st.L, now = performance.now();
      if (!L) return null;
      st.lastAct = now; st.drops += 1;
      var cx = clamp(x, L.bx + L.rc + 4, L.bx + L.bw - L.rc - 4);
      var cm = { x: cx, y: y0 != null ? y0 : L.top - L.rowH * 0.25, vx: (Math.random() - 0.5) * 50 * L.sc, vy: 160 * L.sc, col: "#fff6c8", rot: 0, trail: [], rows: {}, nrows: 0, born: now, spin: (Math.random() - 0.5) * 6 };
      st.comets.push(cm);
      if (st.comets.length > 8) st.comets.shift();
      burst(cm.x, L.top - L.rowH * 0.25, ["#fff6c8", "#ffd84a", "#ffffff"], 8, 120 * L.sc, false);
      st.ripples.push({ x: cx, y: L.top - L.rowH * 0.25, t0: now, col: "#fff6c8" });
      return cm;
    }
    function hitPlanet(p, speed, cm) {
      var now = performance.now();
      p.hit = 1; p.sing = 1; p.cool = now + 90; st.bumps += 1; st.hits[p.deg] += 1; st.flash[p.deg] = 1;
      if (cm) { cm.col = COL[p.deg]; if (!cm.rows[p.row]) { cm.rows[p.row] = 1; cm.nrows += 1; } }
      burst(p.x, p.y, [COL[p.deg], "#ffffff", "#fff6c8"], 8, 150 * st.L.sc, false);
      st.ripples.push({ x: p.x, y: p.y, t0: now, col: COL[p.deg] });
      var vol = clamp(0.55 + speed / 900, 0.55, 1);
      if (hooks.onNote) hooks.onNote(p.id, p.deg, vol);
    }
    function stepPhysics(dt) {
      var L = st.L, i, j, n = 4, sdt = dt / n, s;
      for (s = 0; s < n; s++) {
        for (i = st.comets.length - 1; i >= 0; i--) {
          var c = st.comets[i];
          c.vy += L.g * sdt; c.x += c.vx * sdt; c.y += c.vy * sdt; c.rot += c.spin * sdt;
          c.vx *= (1 - 0.06 * sdt);
          if (c.x < L.bx + L.rc) { c.x = L.bx + L.rc; c.vx = Math.abs(c.vx) * 0.6; }
          if (c.x > L.bx + L.bw - L.rc) { c.x = L.bx + L.bw - L.rc; c.vx = -Math.abs(c.vx) * 0.6; }
          for (j = 0; j < st.planets.length; j++) {
            var p = st.planets[j], dx = c.x - p.x, dy = c.y - p.y, rr = p.R + L.rc;
            if (Math.abs(dy) > rr || Math.abs(dx) > rr) continue;
            var d2 = dx * dx + dy * dy;
            if (d2 < rr * rr) {
              var d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d;
              c.x = p.x + nx * rr; c.y = p.y + ny * rr;
              var vn = c.vx * nx + c.vy * ny;
              if (vn < 0) {
                var e = 0.5;
                c.vx -= (1 + e) * vn * nx; c.vy -= (1 + e) * vn * ny;
                /* keep it lively: a minimum bounce, and a little sideways nudge so it never balances on top */
                var nv = c.vx * nx + c.vy * ny, mn = 100 * L.sc;
                if (nv < mn) { c.vx += (mn - nv) * nx; c.vy += (mn - nv) * ny; }
                c.vx += (Math.random() - 0.5) * 36 * L.sc + (nx >= 0 ? 1 : -1) * 22 * L.sc;
                c.spin = (Math.random() - 0.5) * 12;
                if (-vn > 70 * L.sc && performance.now() > p.cool) hitPlanet(p, -vn / L.sc, c);
              }
            }
          }
        }
      }
      for (i = st.comets.length - 1; i >= 0; i--) {
        var q = st.comets[i];
        q.trail.push(q.x, q.y); if (q.trail.length > 26) q.trail.splice(0, 2);
        if (q.y > L.floorY + L.rc * 0.5) { landed(q); st.comets.splice(i, 1); }
      }
    }
    function landed(cm) {
      var L = st.L, now = performance.now();
      st.landed += 1;
      if (st.rainbow || st.nest >= 7) { burst(cm.x, L.floorY, [cm.col, "#fff6c8", "#ffffff"], 10, 200 * L.sc, true); return; }
      var slot = st.nest, p = slotPos(slot);
      burst(cm.x, L.floorY, [cm.col, "#fff6c8", "#ffffff"], 12, 200 * L.sc, true);
      st.stars.push({ fly: { x0: cm.x, y0: L.floorY, t0: now, slot: slot, col: cm.col }, x: p[0], y: p[1], s: 0, ph: 0, sp: 0 });
      st.nest += 1;
      if (cm.nrows >= 5 && now > st.twinkleAt) { st.twinkleAt = now + 4000; if (hooks.onWow) hooks.onWow(cm.nrows); }
      if (st.nest >= 7) finale(now + 500);
    }
    function finale(t0) {
      st.rainbow = { t0: t0 };
      st.seq = 0; st.t0 = t0;
      if (hooks.onScale) hooks.onScale(NOTES.slice(), STEP, 0.5);
      st.rounds += 1;
    }

    function tapPlanet(p) {
      var now = performance.now();
      st.lastAct = now;
      hitPlanet(p, 520, null);
      p.cool = now + 120;
    }
    function planetAt(x, y) {
      var best = null, bd = 1e9;
      st.planets.forEach(function (p) { var d = Math.hypot(p.x - x, p.y - y); if (d < p.R * 1.4 && d < bd) { bd = d; best = p; } });
      return best;
    }
    function down(x, y) {
      var p = planetAt(x, y);
      if (p) { tapPlanet(p); return "planet"; }
      drop(x); return "drop";
    }

    /* ---- drawing ---- */
    function frame(ts) {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var now = performance.now(), dt = st.last ? Math.min(0.05, (ts - st.last) / 1000) : 0.016;
      st.last = ts;
      draw(now, dt);
    }
    function draw(now, dt) {
      var L = st.L, c = ctx, t = now / 1000, i, k;
      if (!L) return;
      stepPhysics(dt);
      c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      c.drawImage(st.bg, 0, 0, L.w, L.h);
      /* twinkling stars */
      for (i = 0; i < st.stars.length; i++) {
        var s = st.stars[i]; if (s.fly) continue;
        var tw = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph);
        c.fillStyle = "rgba(255,255,255," + (0.35 + 0.6 * tw).toFixed(2) + ")"; circ(c, s.x, s.y, s.s * (0.7 + 0.5 * tw)); c.fill();
      }
      /* finale rainbow sweeping up behind the planets */
      if (st.rainbow) {
        var rp = clamp((now - st.rainbow.t0) / (STEP * 7 * 1000), 0, 1), fade = clamp(1 - (now - st.rainbow.t0 - STEP * 7000 - 900) / 900, 0, 1);
        if (now >= st.rainbow.t0 && fade > 0) {
          c.save(); c.globalAlpha = 0.5 * fade; c.beginPath(); c.rect(0, L.floorY - (L.floorY - L.top) * rp, L.w, (L.floorY - L.top) * rp + 4); c.clip();
          for (k = 0; k < 7; k++) {
            c.strokeStyle = COL[k]; c.lineWidth = L.w * 0.07;
            c.beginPath(); c.arc(L.w / 2, L.floorY + L.w * 0.5, L.w * (0.95 - k * 0.07), Math.PI * 1.08, Math.PI * 1.92); c.stroke();
          }
          c.restore();
        }
        if (now - st.rainbow.t0 > STEP * 7000 + 1800) { st.rainbow = null; st.nest = 0; st.stars = st.stars.filter(function (q) { return !q.fly; }); st.flyDone = 0; }
      }
      /* planets */
      for (i = 0; i < st.planets.length; i++) {
        var p = st.planets[i];
        p.hit *= Math.exp(-dt * 6); p.sing *= Math.exp(-dt * 3.2);
        var sq = 1 + 0.2 * p.hit * Math.sin(t * 40 + p.ph), sx = 1 + 0.13 * p.hit - 0.0 * sq, sy = 1 - 0.1 * p.hit;
        var bob = Math.sin(t * 1.3 + p.ph) * 1.8;
        var sp = st.sprites[p.deg];
        /* glow when sung */
        if (p.sing > 0.03) {
          c.save(); c.globalCompositeOperation = "lighter";
          var gr = c.createRadialGradient(p.x, p.y + bob, p.R * 0.6, p.x, p.y + bob, p.R * 2.1);
          gr.addColorStop(0, rgba(COL[p.deg], 0.65 * p.sing)); gr.addColorStop(1, rgba(COL[p.deg], 0));
          c.fillStyle = gr; c.fillRect(p.x - p.R * 2.2, p.y + bob - p.R * 2.2, p.R * 4.4, p.R * 4.4); c.restore();
        }
        c.save(); c.translate(p.x, p.y + bob); c.scale(sx, sy);
        c.drawImage(sp.c, -sp.S / 2, -sp.S / 2, sp.S, sp.S);
        var blink = (Math.floor(t * 0.8 + p.ph) % 4 === 0) && ((t * 0.8 + p.ph) % 1) < 0.12;
        drawFace(c, p.R, p.sing, blink);
        c.save(); c.translate(p.R * 0.78, p.R * 0.78); drawBadge(c, p.deg, p.R, p.sing > 0.3); c.restore();
        c.restore();
      }
      /* ripples */
      for (i = st.ripples.length - 1; i >= 0; i--) {
        var rp2 = st.ripples[i], e = (now - rp2.t0) / 520;
        if (e >= 1) { st.ripples.splice(i, 1); continue; }
        c.save(); c.globalAlpha = 1 - e; c.strokeStyle = rp2.col; c.lineWidth = 3; circ(c, rp2.x, rp2.y, st.L.R * (0.6 + e * 1.4)); c.stroke(); c.restore();
      }
      /* comets: a rainbow-ish tail in the colour of the last planet, then a little star face */
      for (i = 0; i < st.comets.length; i++) {
        var cm = st.comets[i], tr = cm.trail, rc = L.rc;
        if (tr.length > 4) {
          for (k = 2; k < tr.length; k += 2) {
            var f = k / tr.length;
            c.strokeStyle = rgba(cm.col.charAt(0) === "#" ? cm.col : "#fff6c8", f * 0.75); c.lineWidth = rc * 1.6 * f; c.lineCap = "round";
            c.beginPath(); c.moveTo(tr[k - 2], tr[k - 1]); c.lineTo(tr[k], tr[k + 1]); c.stroke();
          }
        }
        c.save(); c.globalCompositeOperation = "lighter";
        var cg = c.createRadialGradient(cm.x, cm.y, 0, cm.x, cm.y, rc * 3); cg.addColorStop(0, rgba(cm.col, 0.55)); cg.addColorStop(1, rgba(cm.col, 0));
        c.fillStyle = cg; c.fillRect(cm.x - rc * 3, cm.y - rc * 3, rc * 6, rc * 6); c.restore();
        c.save(); c.translate(cm.x, cm.y); c.rotate(cm.rot);
        star5(c, 0, 0, rc * 1.45, 0); c.fillStyle = "#fff3b0"; c.fill(); c.lineWidth = Math.max(1.5, rc * 0.16); c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
        c.rotate(-cm.rot);
        circ(c, -rc * 0.3, -rc * 0.1, rc * 0.14); c.fillStyle = "#2c1a3a"; c.fill(); circ(c, rc * 0.3, -rc * 0.1, rc * 0.14); c.fill();
        c.beginPath(); c.arc(0, rc * 0.12, rc * 0.28, 0.15, Math.PI - 0.15); c.strokeStyle = "#2c1a3a"; c.lineWidth = Math.max(1, rc * 0.1); c.stroke();
        c.restore();
      }
      /* the star nest sockets */
      for (k = 0; k < 7; k++) {
        var sp2 = slotPos(k), sr = Math.min(L.w * 0.045, 22), filled = k < st.nest, f2 = 1;
        var seqLit = st.rainbow && now >= st.rainbow.t0 ? clamp(1 - Math.abs((now - st.rainbow.t0) / (STEP * 1000) - k) * 1.2, 0, 1) : 0;
        circ(c, sp2[0], sp2[1], sr); c.fillStyle = "rgba(10,4,40,0.6)"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = filled ? COL[k] : "rgba(255,255,255,0.35)"; c.stroke();
        if (filled) {
          var fl = null;
          for (i = 0; i < st.stars.length; i++) if (st.stars[i].fly && st.stars[i].fly.slot === k) fl = st.stars[i].fly;
          var u = fl ? clamp((now - fl.t0) / 600, 0, 1) : 1, ex = lerp(fl ? fl.x0 : sp2[0], sp2[0], u), ey = lerp(fl ? fl.y0 : sp2[1], sp2[1], u) - (fl ? Math.sin(u * Math.PI) * 40 : 0);
          c.save(); c.translate(ex, ey); var ss = (1 + seqLit * 0.4) * (0.5 + 0.5 * easeOutBack(u)); c.scale(ss, ss);
          c.shadowColor = COL[k]; c.shadowBlur = 10 + seqLit * 14; star5(c, 0, 0, sr * 0.95, 0); c.fillStyle = COL[k]; c.fill(); c.shadowBlur = 0;
          c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore();
        } else {
          c.fillStyle = "rgba(255,255,255,0.55)"; c.font = "900 " + Math.round(sr * 1.05) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(k + 1), sp2[0], sp2[1] + 1);
        }
      }
      /* idle hint */
      if ((st.comets.length === 0 && now - st.lastAct > 5000) || st.drops === 0) {
        var pu = 0.5 + 0.5 * Math.sin(t * 5), hx = L.bx + L.bw / 2, hy = L.top - L.rowH * 0.1 - 6;
        c.save(); c.translate(hx, hy); c.scale(1 + 0.08 * pu, 1 + 0.08 * pu);
        var tw2 = Math.min(L.w * 0.5, 190), th = 46;
        rrectPath(c, -tw2 / 2, -th / 2, tw2, th, 23); c.fillStyle = "#fffdf4"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#6a2a8a"; c.font = "900 " + Math.round(th * 0.5) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAP TO DROP!", 0, 2);
        c.restore();
      }
      /* sparkles */
      for (k = st.parts.length - 1; k >= 0; k--) {
        var q = st.parts[k];
        q.life += dt; if (q.life > q.max) { st.parts.splice(k, 1); continue; }
        q.vy += 600 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
        c.save(); c.globalAlpha = clamp(1.6 * (1 - q.life / q.max), 0, 1); c.translate(q.x, q.y); c.rotate(q.r);
        c.fillStyle = q.col; if (q.star) { star4(c, 0, 0, q.s * 1.6, 0); c.fill(); } else { circ(c, 0, 0, q.s * 0.7); c.fill(); }
        c.restore();
      }
    }

    function reset() { st.comets = []; st.parts = []; st.nest = 0; st.landed = 0; st.drops = 0; st.bumps = 0; st.rounds = 0; st.rainbow = null; st.hits = [0, 0, 0, 0, 0, 0, 0]; st.stars = st.stars.filter(function (q) { return !q.fly; }); st.ripples = []; }
    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.lastAct = performance.now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.parts = []; st.comets = []; },
      reset: reset,
      resize: function () { if (st.running) rebuild(); },
      down: down, drop: drop,
      tapDegree: function (deg) { var p = st.planets.filter(function (q) { return q.deg === deg; })[0]; if (p) tapPlanet(p); },
      touch: function () { st.lastAct = performance.now(); },
      draw: function (dt) { draw(performance.now(), dt || 0.016); },
      planetCenter: function (deg, idx) { var l = st.planets.filter(function (q) { return q.deg === deg; }), p = l[idx || 0]; return p ? { x: Math.round(p.x), y: Math.round(p.y) } : null; },
      emptyPoint: function () { return { x: Math.round(st.L.w * 0.5), y: Math.round(st.L.top + st.L.rowH * 0.2) }; },
      state: function () {
        return { comets: st.comets.length, nest: st.nest, landed: st.landed, drops: st.drops, bumps: st.bumps, rounds: st.rounds, hits: st.hits.slice(), planets: st.planets.length,
          finale: !!st.rainbow, w: st.L ? st.L.w : 0, h: st.L ? st.L.h : 0, land: st.L ? st.L.land : null };
      }
    };
  }

  /* menu card preview: a few planets in a row with a comet tail between them */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var R = Math.min(h * 0.3, w / 19), degs = [6, 5, 4, 3, 2, 1, 0], x0 = R * 1.75, sp = (w - 2 * x0) / 6;
    degs.forEach(function (d, i) {
      var y = h * (i % 2 ? 0.68 : 0.36), S = Math.ceil(R * 3.4), o = mk(S, S, dpr);
      o.x.translate(S / 2, S / 2); planetBody(o.x, d, R);
      c.drawImage(o.c, x0 + sp * i - S / 2, y - S / 2, S, S);
      c.save(); c.translate(x0 + sp * i, y); drawFace(c, R, 0, false); c.restore();
    });
    c.strokeStyle = "rgba(255,246,200,0.7)"; c.lineWidth = 3; c.lineCap = "round"; c.setLineDash([2, 7]);
    c.beginPath(); c.moveTo(x0, h * 0.36); for (var i2 = 1; i2 < 7; i2++) c.lineTo(x0 + sp * i2, h * (i2 % 2 ? 0.68 : 0.36)); c.stroke(); c.setLineDash([]);
  }

  window.CometDrop = { create: create, preview: preview, NOTES: NOTES, STEP: STEP };
})();
