/* Sundae Chords (15th mode): JAZZ SEVENTH CHORDS as ice-cream sundaes. ONE tap anywhere: a new cone appears and
   FOUR scoops plop onto it one after another, low note to high note (the 1, 3, 5 and 7 of the chord), each scoop
   singing its own note (jj's recording); then the topper lands and all four scoops sing TOGETHER as one chord
   (app.js starts the four recordings on the same audio-clock time). The next tap serves that sundae to the glass
   display case and the next chord starts at once. Eight seventh chords: Ebmaj7, Cm7, D7, E7, A7, Bm7, F#m7b5 and
   Bdim7, every one with at least one black key, voiced inside C4..B4. White-key scoops are bright fruity flavours;
   black-key scoops are chocolate with fudge, gold sprinkles, a gold rim and cool sunglasses. A little piano along
   the top lights the keys as they sing (black keys are black) and you can tap a key to hear that single note.
   Only drawing and game logic live here; app.js plays jj's recordings and the kid voices. */
(function () {
  "use strict";
  var KEYS = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  var BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];
  var WHITE_IDX = [0, 2, 4, 5, 7, 9, 11];
  var LETTER = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  /* flavour colours of the seven natural notes (same friends as everywhere in the game) */
  var NAT = { C: "#E23B2F", D: "#F08A1F", E: "#F2CE1B", F: "#7CB342", G: "#1AA8A1", A: "#4B5FE0", B: "#D94A9A" };
  var GOLD = "#ffcf3a";
  var T_GAP = 0.24;   /* seconds between scoops (app.js uses the same numbers on the audio clock) */
  var T_CHORD = 1.10; /* seconds after the tap when all four sing together */
  var NS = 4;         /* four scoops: the 1, 3, 5 and 7, low to high */
  /* Eight jazz seventh chords. Notes are low to high inside C4..B4 (inversions), spelled the jazz way. */
  var CHORDS = [
    { name: "E♭maj7", mood: "maj7", notes: ["D4", "Ds4", "G4", "As4"], spell: ["D", "E♭", "G", "B♭"], topper: "cherry" },
    { name: "Cm7", mood: "m7", notes: ["C4", "Ds4", "G4", "As4"], spell: ["C", "E♭", "G", "B♭"], topper: "wafer" },
    { name: "D7", mood: "7", notes: ["C4", "D4", "Fs4", "A4"], spell: ["C", "D", "F♯", "A"], topper: "berry" },
    { name: "E7", mood: "7", notes: ["D4", "E4", "Gs4", "B4"], spell: ["D", "E", "G♯", "B"], topper: "umbrella" },
    { name: "A7", mood: "7", notes: ["Cs4", "E4", "G4", "A4"], spell: ["C♯", "E", "G", "A"], topper: "blue" },
    { name: "Bm7", mood: "m7", notes: ["D4", "Fs4", "A4", "B4"], spell: ["D", "F♯", "A", "B"], topper: "star" },
    { name: "F♯m7♭5", mood: "m7b5", notes: ["C4", "E4", "Fs4", "A4"], spell: ["C", "E", "F♯", "A"], topper: "lolly" },
    { name: "Bdim7", mood: "dim7", notes: ["D4", "F4", "Gs4", "B4"], spell: ["D", "F", "A♭", "B"], topper: "heart" }
  ];
  var NC = CHORDS.length;
  var TICKET = { maj7: "#fff8ee", "7": "#ffe8d0", m7: "#efe6ff", m7b5: "#e0e8ff", dim7: "#f0d8ff" };
  var INK = "rgba(70,36,52,0.62)";
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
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
  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function noteColor(ki) { return BLACK[ki] ? GOLD : NAT[LETTER[ki]]; }
  function keyOf(id) { return KEYS.indexOf(id); }
  function star4(c, x, y, r, rot) {
    c.beginPath();
    for (var k = 0; k < 8; k++) { var a = rot + k * Math.PI / 4, rr = k % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }

  /* ------------------------------ drawing one scoop, cone and topper ------------------------------ */
  function drawFace(c, r, black, sing, blink) {
    var ey = -r * 0.1, ex = r * 0.34;
    if (black) {
      /* cool sunglasses */
      c.fillStyle = "#12141f"; c.strokeStyle = "#000"; c.lineWidth = Math.max(1, r * 0.04);
      rrect(c, -ex - r * 0.27, ey - r * 0.17, r * 0.5, r * 0.34, r * 0.13); c.fill(); c.stroke();
      rrect(c, ex - r * 0.23, ey - r * 0.17, r * 0.5, r * 0.34, r * 0.13); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-ex + r * 0.23, ey - r * 0.06); c.quadraticCurveTo(0, ey - r * 0.16, ex - r * 0.23, ey - r * 0.06);
      c.strokeStyle = "#000"; c.lineWidth = Math.max(1.2, r * 0.05); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = Math.max(1, r * 0.04); c.lineCap = "round";
      c.beginPath(); c.moveTo(-ex - r * 0.18, ey - r * 0.1); c.lineTo(-ex - r * 0.08, ey + r * 0.02); c.stroke();
      c.beginPath(); c.moveTo(ex - r * 0.14, ey - r * 0.1); c.lineTo(ex - r * 0.04, ey + r * 0.02); c.stroke();
    } else {
      var open = blink ? 0.12 : 1;
      ell(c, -ex, ey, r * 0.1, r * 0.13 * open); c.fillStyle = "#3b2530"; c.fill();
      ell(c, ex, ey, r * 0.1, r * 0.13 * open); c.fill();
      if (!blink) {
        circ(c, -ex - r * 0.035, ey - r * 0.05, r * 0.035); c.fillStyle = "#fff"; c.fill();
        circ(c, ex - r * 0.035, ey - r * 0.05, r * 0.035); c.fill();
      }
    }
    /* blush */
    ell(c, -r * 0.6, r * 0.14, r * 0.14, r * 0.085); c.fillStyle = "rgba(255,120,150,0.5)"; c.fill();
    ell(c, r * 0.6, r * 0.14, r * 0.14, r * 0.085); c.fill();
    /* mouth: a smile, wide open and singing when sing > 0 */
    var my = r * 0.28;
    if (sing > 0.04) {
      var mo = r * (0.1 + 0.2 * sing);
      c.beginPath(); c.moveTo(-r * 0.2, my - r * 0.02); c.quadraticCurveTo(0, my + mo * 1.9, r * 0.2, my - r * 0.02); c.quadraticCurveTo(0, my - r * 0.06, -r * 0.2, my - r * 0.02);
      c.fillStyle = "#6b1f33"; c.fill();
      ell(c, 0, my + mo * 0.75, r * 0.1, mo * 0.4); c.fillStyle = "#ff7d9c"; c.fill();
    } else {
      c.beginPath(); c.moveTo(-r * 0.16, my - r * 0.02); c.quadraticCurveTo(0, my + r * 0.16, r * 0.16, my - r * 0.02);
      c.strokeStyle = "#3b2530"; c.lineWidth = Math.max(1.2, r * 0.055); c.lineCap = "round"; c.stroke();
    }
  }
  /* A scoop centred at (0,0) in the current transform. ki = key index 0..11. */
  function drawScoop(c, r, ki, sing, blink, seed) {
    var black = BLACK[ki], base = black ? "#5a3320" : NAT[LETTER[ki]], R = rng(seed * 31 + ki * 7 + 5), k;
    /* melted lip, scalloped */
    var lipY = r * 0.34, bumps = 7, lw = r * 1.14;
    c.beginPath(); c.moveTo(-lw, lipY - r * 0.1);
    for (k = 0; k < bumps; k++) {
      var x0 = -lw + (2 * lw) * k / bumps, x1 = -lw + (2 * lw) * (k + 1) / bumps;
      c.quadraticCurveTo((x0 + x1) / 2, lipY + r * (0.34 + 0.06 * ((k * 5) % 3)), x1, lipY - r * 0.04);
    }
    c.lineTo(lw, lipY - r * 0.4); c.lineTo(-lw, lipY - r * 0.4); c.closePath();
    c.fillStyle = mix(base, "#000000", black ? 0.35 : 0.18); c.fill();
    c.lineWidth = Math.max(1.4, r * 0.045); c.strokeStyle = INK; c.stroke();
    /* dome */
    circ(c, 0, 0, r);
    var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
    g.addColorStop(0, mix(base, "#ffffff", black ? 0.22 : 0.5)); g.addColorStop(0.55, base); g.addColorStop(1, mix(base, "#000000", black ? 0.45 : 0.2));
    c.fillStyle = g; c.fill(); c.stroke();
    c.save(); circ(c, 0, 0, r - 1); c.clip();
    if (black) {
      /* glossy fudge cap with drips */
      c.beginPath(); c.moveTo(-r * 1.1, -r * 1.1); c.lineTo(r * 1.1, -r * 1.1); c.lineTo(r * 1.1, -r * 0.22);
      var drips = [0.9, 0.62, 0.3, -0.05, -0.38, -0.68, -0.95], dl = [0.32, 0.12, 0.5, 0.2, 0.42, 0.14, 0.34];
      for (k = 0; k < drips.length; k++) {
        var dx = drips[k] * r, dy = -r * 0.22 + dl[k] * r;
        c.quadraticCurveTo(dx + r * 0.12, -r * 0.2, dx, dy); c.quadraticCurveTo(dx - r * 0.12, dy + r * 0.12, dx - r * 0.13, -r * 0.18);
      }
      c.lineTo(-r * 1.1, -r * 0.22); c.closePath();
      var fg = c.createLinearGradient(0, -r, 0, 0); fg.addColorStop(0, "#3a1b0e"); fg.addColorStop(1, "#1d0c05");
      c.fillStyle = fg; c.fill();
      c.fillStyle = "rgba(255,255,255,0.35)"; ell(c, -r * 0.32, -r * 0.62, r * 0.28, r * 0.07, -0.5); c.fill();
      /* gold sprinkles */
      for (k = 0; k < 11; k++) {
        c.save(); c.translate((R() - 0.5) * r * 1.5, -r * 0.95 + R() * r * 0.8); c.rotate(R() * 3.14);
        c.fillStyle = k % 3 ? GOLD : "#fff3b0"; rrect(c, -r * 0.1, -r * 0.028, r * 0.2, r * 0.056, r * 0.03); c.fill(); c.restore();
      }
    } else {
      /* a soft swirl and a few pastel sprinkles */
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = Math.max(2, r * 0.09); c.lineCap = "round";
      c.beginPath(); c.arc(-r * 0.05, -r * 0.35, r * 0.62, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      for (k = 0; k < 7; k++) {
        c.save(); c.translate((R() - 0.5) * r * 1.4, -r * 0.9 + R() * r * 0.55); c.rotate(R() * 3.14);
        c.fillStyle = ["#fff", "#ffe6f0", "#fff6c0", "#d8f5ff"][k % 4]; rrect(c, -r * 0.09, -r * 0.027, r * 0.18, r * 0.054, r * 0.03); c.fill(); c.restore();
      }
    }
    c.restore();
    if (black) { c.lineWidth = Math.max(1.6, r * 0.06); c.strokeStyle = GOLD; c.beginPath(); c.arc(0, 0, r - r * 0.03, Math.PI * 0.08, Math.PI * 0.92); c.stroke(); }
    c.save(); c.translate(0, 0); drawFace(c, r, black, sing, blink); c.restore();
    /* gloss */
    c.fillStyle = "rgba(255,255,255," + (black ? 0.28 : 0.55) + ")"; ell(c, -r * 0.5, -r * 0.5, r * 0.15, r * 0.09, -0.7); c.fill();
  }
  function drawCone(c, r) {
    var topY = 0, hh = r * 2.3, hw = r * 0.95;
    c.save();
    c.beginPath(); c.moveTo(-hw, topY); c.lineTo(hw, topY); c.lineTo(0, hh); c.closePath();
    var g = c.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, "#e5a85a"); g.addColorStop(0.5, "#f7cf86"); g.addColorStop(1, "#cf8f44");
    c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.4, r * 0.045); c.strokeStyle = INK; c.stroke();
    c.clip();
    c.strokeStyle = "rgba(140,80,30,0.5)"; c.lineWidth = Math.max(1, r * 0.04);
    for (var k = -6; k <= 6; k++) {
      c.beginPath(); c.moveTo(k * r * 0.34 - r, topY); c.lineTo(k * r * 0.34 + r * 0.6, hh); c.stroke();
      c.beginPath(); c.moveTo(k * r * 0.34 + r, topY); c.lineTo(k * r * 0.34 - r * 0.6, hh); c.stroke();
    }
    c.restore();
  }
  function drawTopper(c, kind, r, t) {
    var k, s = r * 0.5;
    c.lineWidth = Math.max(1.2, r * 0.04); c.strokeStyle = INK; c.lineCap = "round";
    if (kind === "cherry") {
      c.beginPath(); c.moveTo(0, -s * 0.3); c.quadraticCurveTo(s * 0.5, -s * 1.5, s * 0.9, -s * 1.7); c.strokeStyle = "#4a7a24"; c.lineWidth = r * 0.07; c.stroke();
      circ(c, 0, 0, s * 0.62); var g = c.createRadialGradient(-s * 0.2, -s * 0.2, 1, 0, 0, s * 0.7); g.addColorStop(0, "#ff7a7a"); g.addColorStop(1, "#c4162a");
      c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.2, r * 0.04); c.stroke();
      circ(c, -s * 0.22, -s * 0.22, s * 0.14); c.fillStyle = "rgba(255,255,255,0.8)"; c.fill();
    } else if (kind === "wafer") {
      for (k = -1; k <= 1; k++) {
        c.save(); c.rotate(k * 0.42); c.translate(0, -s * 0.2);
        rrect(c, -s * 0.3, -s * 1.5, s * 0.6, s * 1.6, s * 0.14); c.fillStyle = k ? "#f2d49a" : "#f8e2b4"; c.fill(); c.strokeStyle = INK; c.stroke();
        c.strokeStyle = "rgba(160,100,40,0.55)"; for (var j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-s * 0.25, -s * (0.3 + j * 0.34)); c.lineTo(s * 0.25, -s * (0.3 + j * 0.34)); c.stroke(); }
        c.restore();
      }
    } else if (kind === "berry") {
      c.beginPath(); c.moveTo(-s * 0.6, -s * 0.5); c.quadraticCurveTo(-s * 0.7, s * 0.3, 0, s * 0.75); c.quadraticCurveTo(s * 0.7, s * 0.3, s * 0.6, -s * 0.5);
      c.quadraticCurveTo(0, -s * 0.85, -s * 0.6, -s * 0.5); c.closePath(); c.fillStyle = "#e8283f"; c.fill(); c.strokeStyle = INK; c.stroke();
      c.fillStyle = "#ffe08a"; for (k = 0; k < 6; k++) { ell(c, (k % 3 - 1) * s * 0.3, -s * 0.15 + Math.floor(k / 3) * s * 0.45, s * 0.04, s * 0.07); c.fill(); }
      c.fillStyle = "#4fa23a"; for (k = -2; k <= 2; k++) { c.save(); c.translate(0, -s * 0.62); c.rotate(k * 0.5); ell(c, 0, -s * 0.2, s * 0.13, s * 0.3); c.fill(); c.restore(); }
    } else if (kind === "umbrella") {
      c.strokeStyle = "#7a5a3a"; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(0, s * 0.5); c.lineTo(0, -s * 1.3); c.stroke();
      c.save(); c.translate(0, -s * 0.9);
      var cols = ["#ff5a8a", "#fff", "#ffc83a", "#fff", "#4fb7ff"];
      for (k = 0; k < 5; k++) {
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * 1.15, Math.PI + k * Math.PI / 5, Math.PI + (k + 1) * Math.PI / 5); c.closePath();
        c.fillStyle = cols[k]; c.fill();
      }
      c.beginPath(); c.arc(0, 0, s * 1.15, Math.PI, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = Math.max(1.2, r * 0.04); c.stroke(); c.restore();
    } else if (kind === "blue") {
      var pos = [[-0.55, 0.1], [0.5, 0.15], [0, -0.45]];
      for (k = 0; k < 3; k++) {
        circ(c, pos[k][0] * s, pos[k][1] * s, s * 0.52); var bg = c.createRadialGradient(pos[k][0] * s - 3, pos[k][1] * s - 3, 1, pos[k][0] * s, pos[k][1] * s, s * 0.6);
        bg.addColorStop(0, "#8fa0ff"); bg.addColorStop(1, "#2c3bb0"); c.fillStyle = bg; c.fill(); c.strokeStyle = INK; c.stroke();
        c.fillStyle = "#1a2270"; star4(c, pos[k][0] * s, pos[k][1] * s - s * 0.12, s * 0.16, 0); c.fill();
      }
    } else if (kind === "star") {
      c.save(); c.rotate(Math.sin(t * 2) * 0.12);
      c.beginPath(); for (k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * 0.5 : s * 1.1; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr - s * 0.4); }
      c.closePath(); c.fillStyle = GOLD; c.fill(); c.strokeStyle = INK; c.stroke();
      c.fillStyle = "rgba(255,255,255,0.7)"; ell(c, -s * 0.2, -s * 0.7, s * 0.14, s * 0.07, -0.6); c.fill(); c.restore();
    } else if (kind === "heart") {
      var hs = s * 0.95;
      c.beginPath(); c.moveTo(0, hs * 0.55);
      c.bezierCurveTo(-hs * 1.15, -hs * 0.05, -hs * 0.55, -hs * 1.2, 0, -hs * 0.4);
      c.bezierCurveTo(hs * 0.55, -hs * 1.2, hs * 1.15, -hs * 0.05, 0, hs * 0.55);
      c.closePath(); c.fillStyle = "#ff4f7a"; c.fill(); c.strokeStyle = INK; c.stroke();
      c.fillStyle = "rgba(255,255,255,0.75)"; ell(c, -s * 0.22, -s * 0.22, s * 0.13, s * 0.08, -0.6); c.fill();
    } else {
      c.strokeStyle = "#f4f0ea"; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(0, s * 0.5); c.lineTo(0, -s * 0.6); c.stroke();
      c.save(); c.translate(0, -s * 1.0); circ(c, 0, 0, s * 0.82); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.2, r * 0.04); c.stroke();
      c.clip(); c.strokeStyle = "#ff4f93"; c.lineWidth = s * 0.2; c.beginPath();
      for (k = 0; k < 40; k++) { var aa = k * 0.35, rr2 = k * s * 0.02; c.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); }
      c.stroke(); c.restore();
    }
  }
  /* A whole sundae with its cone TIP at (x, tipY) and scoop radius r. Four scoops, tightly stacked. */
  function sundaeGeom(r) {
    var coneH = r * 2.05, topY = -coneH - r * 0.02, step = r * 1.22;
    var scoopY = [0, 1, 2, 3].map(function (k) { return topY - r * 0.02 - k * step; });
    return { coneH: coneH, scoopY: scoopY, topperY: scoopY[3] - r * 0.88 };
  }
  function drawSundae(c, x, tipY, r, ci, ages, ct, t, sway, still) {
    var ch = CHORDS[ci], G = sundaeGeom(r), k;
    c.save(); c.translate(x, tipY);
    if (sway) c.rotate(Math.sin(t * 1.7 + ci) * 0.012);
    c.save(); c.translate(0, -G.coneH); drawCone(c, r); c.restore();
    for (k = 0; k < NS; k++) {
      var age = ages[k];
      if (age < 0) continue;
      var a = clamp(age / 330, 0, 1), sc = still ? 1 : (0.25 + 0.75 * easeOutBack(a));
      var drop = still ? 0 : (1 - clamp(age / 200, 0, 1)) * -r * 0.9;
      var chordBeat = ct >= 0 ? Math.max(0, 1 - ct / 650) : 0, scoopBeat = Math.max(0, 1 - age / 650);
      var sing = still ? 0 : Math.max(chordBeat, scoopBeat * (ct >= 0 && ct < 650 ? 0 : 1)), wob = sing * Math.sin(age / 55 + k) * 0.05;
      var sq = still ? 1 : 1 + 0.07 * Math.sin(Math.min(age, 520) / 52) * Math.max(0, 1 - age / 520) + (sway ? 0.012 * Math.sin(t * 2.4 + k * 1.7) : 0);
      var jump = still ? 0 : -chordBeat * r * 0.16 * Math.sin(Math.min(1, ct / 160) * Math.PI * 0.5 + 0) * (ct >= 0 ? 1 : 0);
      c.save(); c.translate(0, G.scoopY[k] + drop + jump); c.rotate(wob); c.scale(sc / sq, sc * sq);
      var blink = !still && (Math.floor(t * 0.9 + k * 1.7 + ci) % 5 === 0) && (t * 0.9 + k * 1.7 + ci) % 1 < 0.13;
      drawScoop(c, r, keyOf(ch.notes[k]), still ? 0 : sing, blink, ci * 4 + k);
      c.restore();
    }
    if (ct >= 0 || still) {
      var tp = still ? 1 : clamp(ct / 320, 0, 1);
      if (tp > 0) {
        c.save(); c.translate(0, G.topperY + (1 - tp) * -r * 0.8 + (still ? 0 : -Math.max(0, 1 - ct / 650) * r * 0.1)); var ts = easeOutBack(tp); c.scale(ts, ts);
        drawTopper(c, ch.topper, r, t); c.restore();
      }
    }
    c.restore();
  }

  /* ------------------------------ the game ------------------------------ */
  function create(canvas, hooks) {
    hooks = hooks || {};
    var ctx = canvas.getContext("2d");
    var st = {
      running: false, raf: 0, L: null, wall: null, ci: -1, t0: 0, built: false, shelf: [], parts: [], taps: 0, chords: 0, round: 0,
      keyLit: new Array(12).fill(-1e9), restKeys: [], lastAct: 0, fin: null, last: 0, keysTapped: 0, topped: false, sparked: [false, false, false, false]
    };

    function layout() {
      var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var L = { w: w, h: h, dpr: dpr, land: w > h * 1.15 };
      if (!L.land) {
        L.awn = h * 0.07;
        L.kb = { x: w * 0.04, y: h * 0.095, w: w * 0.92, h: clamp(h * 0.105, 58, 120) };
        L.ticket = { cx: w / 2, y: L.kb.y + L.kb.h + h * 0.012, h: clamp(h * 0.05, 32, 52) };
        L.counterY = h * 0.845;
        L.r = Math.min(w * 0.165, h * 0.062);
        L.cx = w / 2;
        L.shelf = { x: w * 0.045, y: L.counterY + h * 0.022, w: w * 0.91, h: h - L.counterY - h * 0.04 };
      } else {
        L.awn = h * 0.09;
        var cw = Math.min(w * 0.44, 460), x0 = w - cw - w * 0.03;
        L.kb = { x: x0, y: h * 0.13, w: cw, h: clamp(h * 0.2, 56, 110) };
        L.ticket = { cx: x0 + cw / 2, y: L.kb.y + L.kb.h + h * 0.03, h: clamp(h * 0.1, 30, 48) };
        L.counterY = h * 0.9;
        L.r = Math.min(h * 0.078, w * 0.09);
        L.cx = x0 / 2;
        L.shelf = { x: x0, y: h * 0.58, w: cw, h: h * 0.34 };
      }
      L.tipY = L.counterY - L.r * 0.3;
      L.slotW = L.shelf.w / NC;
      L.miniR = Math.min(L.slotW * 0.17, L.shelf.h / 10.6);
      return L;
    }
    function slotPos(i) { var L = st.L; return [L.shelf.x + L.slotW * (i + 0.5), L.shelf.y + L.shelf.h * 0.9]; }

    function buildWall() {
      var L = st.L, o = mk(L.w, L.h, L.dpr), c = o.x, R = rng(77), k, x, y;
      /* mint wallpaper with cream polka dots */
      var g = c.createLinearGradient(0, 0, 0, L.counterY); g.addColorStop(0, "#c4f1e2"); g.addColorStop(1, "#a6e4d2");
      c.fillStyle = g; c.fillRect(0, 0, L.w, L.h);
      c.fillStyle = "rgba(255,255,255,0.38)";
      var step = Math.max(34, Math.min(L.w, L.h) * 0.09);
      for (y = 0, k = 0; y < L.counterY; y += step * 0.86, k++) for (x = (k % 2) * step / 2; x < L.w + step; x += step) { circ(c, x, y, step * 0.13); c.fill(); }
      /* a warm spotlight behind the sundae */
      var sg = c.createRadialGradient(L.cx, L.tipY - L.r * 5, 10, L.cx, L.tipY - L.r * 5, L.r * 8);
      sg.addColorStop(0, "rgba(255,250,225,0.9)"); sg.addColorStop(1, "rgba(255,250,225,0)");
      c.fillStyle = sg; c.fillRect(0, 0, L.w, L.h);
      /* striped awning with scalloped edge */
      var n = Math.max(8, Math.round(L.w / (L.awn * 1.25))), sw = L.w / n;
      for (k = 0; k < n; k++) {
        c.fillStyle = k % 2 ? "#fff8ee" : "#ff7aa8"; c.fillRect(k * sw, 0, sw + 1, L.awn);
        c.beginPath(); c.arc(k * sw + sw / 2, L.awn, sw / 2, 0, Math.PI); c.fill();
        c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(k * sw + sw / 2, L.awn, sw / 2, 0, Math.PI); c.stroke();
      }
      c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(0, L.awn * 0.78, L.w, L.awn * 0.08);
      /* counter: pink front, cream top, glass case window for the served sundaes */
      c.fillStyle = "#fff4e2"; c.fillRect(0, L.counterY - 8, L.w, 14);
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, L.counterY - 8); c.lineTo(L.w, L.counterY - 8); c.stroke();
      var cg = c.createLinearGradient(0, L.counterY, 0, L.h); cg.addColorStop(0, "#ff93b9"); cg.addColorStop(1, "#f0709f");
      c.fillStyle = cg; c.fillRect(0, L.counterY + 6, L.w, L.h);
      if (!L.land) {
        c.fillStyle = "rgba(255,255,255,0.35)"; for (k = 0; k < 14; k++) { var bx = (k + 0.5) * L.w / 14; c.fillRect(bx - 1.5, L.counterY + 8, 3, L.shelf.y - L.counterY - 10); }
      }
      var sh = L.shelf;
      rrect(c, sh.x - 6, sh.y - 6, sh.w + 12, sh.h + 12, 18); c.fillStyle = "#fff4e2"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      var gg = c.createLinearGradient(0, sh.y, 0, sh.y + sh.h); gg.addColorStop(0, "#5a3a5c"); gg.addColorStop(1, "#3a2340");
      rrect(c, sh.x, sh.y, sh.w, sh.h, 14); c.fillStyle = gg; c.fill();
      for (k = 0; k < NC; k++) {
        var sx = sh.x + L.slotW * (k + 0.5);
        c.fillStyle = "rgba(255,255,255,0.1)"; ell(c, sx, sh.y + sh.h * 0.9, L.slotW * 0.4, L.slotW * 0.09); c.fill();
      }
      c.fillStyle = "rgba(255,255,255,0.1)"; c.beginPath(); c.moveTo(sh.x + 14, sh.y + 4); c.lineTo(sh.x + sh.w * 0.35, sh.y + 4); c.lineTo(sh.x + sh.w * 0.2, sh.y + sh.h - 4); c.lineTo(sh.x + 4, sh.y + sh.h - 4); c.closePath(); c.fill();
      /* the cone stand on the counter */
      ell(c, L.cx, L.counterY - 2, L.r * 1.25, L.r * 0.26); c.fillStyle = "#ff7aa8"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      ell(c, L.cx, L.counterY - 8, L.r * 1.05, L.r * 0.18); c.fillStyle = "#ffc1d8"; c.fill();
      /* a hanging light string over the sundae */
      c.strokeStyle = "rgba(70,36,52,0.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, L.awn + 14);
      var bulbs = [];
      for (k = 0; k <= 10; k++) { var u = k / 10, bx2 = u * L.w, by = L.awn + 18 + Math.sin(u * Math.PI) * Math.min(L.h * 0.025, 26); c.lineTo(bx2, by); bulbs.push([bx2, by]); }
      c.stroke();
      bulbs.forEach(function (b, i) { circ(c, b[0], b[1] + 5, Math.max(3.5, L.w * 0.01)); c.fillStyle = ["#ffd84a", "#ff8aa8", "#8be3ff", "#b9f58a"][i % 4]; c.fill(); });
      st.wall = o.c;
    }
    function rebuild() { var L = layout(); canvas.width = Math.round(L.w * L.dpr); canvas.height = Math.round(L.h * L.dpr); st.L = L; buildWall(); }

    function burst(x, y, cols, n, power) {
      for (var k = 0; k < n; k++) {
        var a = Math.random() * Math.PI * 2, sp = (0.35 + Math.random()) * power;
        st.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - power * 0.7, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 14,
          s: 3.5 + Math.random() * 4, col: cols[k % cols.length], life: 0, max: 0.9 + Math.random() * 0.8, star: k % 4 === 0 });
      }
    }
    function scoopPos(k) { var G = sundaeGeom(st.L.r); return [st.L.cx, st.L.tipY + G.scoopY[k]]; }
    function lightKey(ki, now) { st.keyLit[ki] = now; }

    /* THE tap: serve the sundae on the cone (if any) and start the next chord right away. */
    function next() {
      var now = performance.now(), L = st.L, k;
      st.lastAct = now; st.taps += 1;
      if (st.ci >= 0) {
        st.shelf.push({ ci: st.ci, t0: now, from: [L.cx, L.tipY - L.r * 4.4], done: st.built });
        if (st.shelf.length >= NC) {
          /* the last sundae of the set is served: the whole case dances, floats away and the next case starts empty */
          st.fin = { t0: now, items: st.shelf.slice(0, NC) };
          st.shelf = [];
          st.round += 1;
          for (k = 0; k < NC; k++) { var p = slotPos(k); burst(p[0], p[1] - L.miniR * 3, ["#ff7aa8", "#ffd84a", "#7fe0c8", "#8fa0ff", "#fff"], 8, 220); }
          burst(L.w / 2, L.h * 0.3, ["#ff7aa8", "#ffd84a", "#7fe0c8", "#8fa0ff", "#fff"], 30, 300);
        }
      }
      st.ci = st.taps === 1 ? 0 : (st.ci + 1) % NC;
      st.t0 = now; st.built = false; st.topped = false; st.sparked = [false, false, false, false];
      st.restKeys = [];
      var ch = CHORDS[st.ci];
      if (hooks.onChord) hooks.onChord(ch.notes.slice(), ch, { gap: T_GAP, at: T_CHORD, finale: !!(st.fin && st.fin.t0 === now) });
      return st.ci;
    }
    function tapKey(ki) {
      var now = performance.now();
      st.lastAct = now; st.keysTapped += 1; lightKey(ki, now);
      var p = keyRect(ki); burst(p.x + p.w / 2, p.y + p.h * 0.6, [noteColor(ki), "#fff6c8"], 8, 140);
      if (hooks.onKey) hooks.onKey(KEYS[ki]);
    }
    function keyRect(ki) {
      var kb = st.L.kb, kw = kb.w / 7, wi = WHITE_IDX.indexOf(ki);
      if (wi >= 0) return { x: kb.x + wi * kw, y: kb.y, w: kw, h: kb.h, black: false };
      var after = { 1: 1, 3: 2, 6: 4, 8: 5, 10: 6 }[ki], off = { 1: -0.04, 3: 0.04, 6: -0.06, 8: 0, 10: 0.06 }[ki];
      var bw = kw * 0.62;
      return { x: kb.x + (after + off) * kw - bw / 2, y: kb.y, w: bw, h: kb.h * 0.62, black: true };
    }
    function keyAt(x, y) {
      var kb = st.L.kb, ki;
      if (x < kb.x || x > kb.x + kb.w || y < kb.y || y > kb.y + kb.h) return -1;
      for (ki = 0; ki < 12; ki++) { if (!BLACK[ki]) continue; var r = keyRect(ki); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return ki; }
      var wi = clamp(Math.floor((x - kb.x) / (kb.w / 7)), 0, 6);
      return WHITE_IDX[wi];
    }
    function down(x, y) {
      var ki = st.L ? keyAt(x, y) : -1;
      if (ki >= 0) { tapKey(ki); return "key"; }
      next(); return "sundae";
    }

    function drawKeyboard(c, L, now) {
      var kb = L.kb, kw = kb.w / 7, ki, p, lit;
      /* wooden frame */
      rrect(c, kb.x - 6, kb.y - 6, kb.w + 12, kb.h + 14, 12); c.fillStyle = "#b86a3c"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
      for (var wi = 0; wi < 7; wi++) {
        ki = WHITE_IDX[wi]; p = keyRect(ki); lit = clamp(1 - (now - st.keyLit[ki]) / 1100, 0, 1);
        c.save(); c.beginPath(); c.moveTo(p.x + 1, p.y); c.lineTo(p.x + p.w - 1, p.y); c.lineTo(p.x + p.w - 1, p.y + p.h - 8); c.quadraticCurveTo(p.x + p.w - 1, p.y + p.h, p.x + p.w - 9, p.y + p.h);
        c.lineTo(p.x + 9, p.y + p.h); c.quadraticCurveTo(p.x + 1, p.y + p.h, p.x + 1, p.y + p.h - 8); c.closePath();
        c.fillStyle = lit > 0.02 ? mix("#fffdf4", noteColor(ki), lit * 0.9) : "#fffdf4"; c.fill(); c.strokeStyle = "rgba(70,36,52,0.55)"; c.lineWidth = 1.5; c.stroke(); c.restore();
        c.fillStyle = "rgba(70,36,52,0.55)"; c.font = "700 " + Math.round(clamp(kw * 0.28, 9, 18)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "alphabetic";
        c.fillText(LETTER[ki], p.x + p.w / 2, p.y + p.h - 7);
      }
      for (ki = 0; ki < 12; ki++) {
        if (!BLACK[ki]) continue;
        p = keyRect(ki); lit = clamp(1 - (now - st.keyLit[ki]) / 1100, 0, 1);
        if (lit > 0.02) { c.save(); c.globalCompositeOperation = "lighter"; var hg = c.createRadialGradient(p.x + p.w / 2, p.y + p.h * 0.7, 2, p.x + p.w / 2, p.y + p.h * 0.7, p.w * 1.5); hg.addColorStop(0, rgba(GOLD, 0.8 * lit)); hg.addColorStop(1, rgba(GOLD, 0)); c.fillStyle = hg; c.fillRect(p.x - p.w, p.y - 4, p.w * 3, p.h + p.w); c.restore(); }
        var bg = c.createLinearGradient(0, p.y, 0, p.y + p.h); bg.addColorStop(0, "#3a3a48"); bg.addColorStop(1, "#0c0c12");
        rrect(c, p.x, p.y - 2, p.w, p.h + 2, 6); c.fillStyle = lit > 0.02 ? mix("#15151d", GOLD, lit * 0.85) : bg; c.fill(); c.strokeStyle = "#000"; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = "rgba(255,255,255," + (0.22 + 0.2 * lit) + ")"; rrect(c, p.x + p.w * 0.16, p.y + 2, p.w * 0.2, p.h * 0.7, 3); c.fill();
        /* a little gold crown mark so black keys read as the special ones */
        c.fillStyle = GOLD; star4(c, p.x + p.w / 2, p.y + p.h - p.w * 0.38, p.w * 0.2, 0); c.fill();
      }
      /* the chord's shape: a dot under each of its three keys */
      if (st.ci >= 0) {
        var ch = CHORDS[st.ci], on = now - st.t0 > 40;
        ch.notes.forEach(function (id, i) {
          if (!on || now - st.t0 < i * T_GAP * 1000) return;
          var k2 = keyOf(id), q = keyRect(k2), by = BLACK[k2] ? q.y + q.h + Math.max(5, kw * 0.1) : q.y + q.h - Math.max(26, kw * 0.55);
          if (BLACK[k2]) { by = q.y + q.h - q.w * 0.95; }
          circ(c, q.x + q.w / 2, by, Math.max(4, kw * 0.1)); c.fillStyle = noteColor(k2); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
        });
      }
    }
    function drawTicket(c, L, now, t) {
      if (st.ci < 0) return;
      var ch = CHORDS[st.ci], tk = L.ticket, w = Math.min(L.land ? tk.cx * 0.0 + L.kb.w : L.w * 0.7, 360), x = tk.cx - w / 2, pop = easeOutBack(clamp((now - st.t0) / 260, 0, 1));
      c.save(); c.translate(tk.cx, tk.y + tk.h / 2); c.rotate(-0.02 + Math.sin(t * 1.3) * 0.01); c.scale(pop, pop);
      c.translate(-tk.cx, -(tk.y + tk.h / 2));
      rrect(c, x, tk.y, w, tk.h, tk.h * 0.28); c.fillStyle = TICKET[ch.mood] || "#fff8ee"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
      c.setLineDash([5, 5]); c.strokeStyle = "rgba(70,36,52,0.35)"; c.beginPath(); c.moveTo(x + tk.h * 0.35, tk.y + tk.h - 6); c.lineTo(x + w - tk.h * 0.35, tk.y + tk.h - 6); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#6a2a46"; c.font = "800 " + Math.round(tk.h * (ch.name.length > 5 ? 0.42 : 0.5)) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(ch.name, tk.cx, tk.y + tk.h * 0.46);
      c.restore();
    }
    function drawTags(c, L, now) {
      if (st.ci < 0) return;
      var ch = CHORDS[st.ci], G = sundaeGeom(L.r), ft = clamp(L.r * 0.46, 11, 30);
      for (var k = 0; k < NS; k++) {
        var age = now - st.t0 - k * T_GAP * 1000; if (age < 250) continue;
        var ki = keyOf(ch.notes[k]), sc = easeOutBack(clamp((age - 250) / 260, 0, 1)), x = L.cx + L.r * 1.18, y = L.tipY + G.scoopY[k] + L.r * 0.1;
        c.save(); c.translate(x, y); c.scale(sc, sc);
        var w = ft * (ch.spell[k].length > 1 ? 2.1 : 1.6), h = ft * 1.3;
        rrect(c, 0, -h / 2, w, h, h * 0.4);
        if (BLACK[ki]) { c.fillStyle = "#2a1710"; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke(); c.fillStyle = GOLD; }
        else { c.fillStyle = "#fffdf4"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = "#6a2a46"; }
        c.font = "800 " + Math.round(ft) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch.spell[k], w / 2, 1);
        c.restore();
      }
    }

    function frame(ts) {
      if (!st.running) return;
      st.raf = requestAnimationFrame(frame);
      var now = performance.now(), dt = st.last ? Math.min(0.05, (ts - st.last) / 1000) : 0.016;
      st.last = ts;
      draw(now, dt);
    }
    function draw(now, dt) {
      var L = st.L, c = ctx, t = now / 1000, k;
      if (!L) return;
      c.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
      c.drawImage(st.wall, 0, 0, L.w, L.h);
      /* scheduled moments of the current chord: each scoop's note, then the whole chord */
      var el = now - st.t0, ages = [-1, -1, -1, -1], ct = -1;
      if (st.ci >= 0) {
        for (k = 0; k < NS; k++) {
          ages[k] = el - k * T_GAP * 1000;
          if (ages[k] >= 0 && !st.sparked[k]) {
            st.sparked[k] = true; var ki = keyOf(CHORDS[st.ci].notes[k]), sp = scoopPos(k);
            lightKey(ki, now); burst(sp[0], sp[1], BLACK[ki] ? [GOLD, "#fff3b0", "#7a4a2a"] : [NAT[LETTER[ki]], "#fff"], 9, 170);
          }
        }
        ct = el - T_CHORD * 1000;
        if (ct >= 0 && !st.topped) {
          st.topped = true; st.built = true; st.chords += 1;
          var ch = CHORDS[st.ci], cols = ch.notes.map(function (id) { var q = keyOf(id); return noteColor(q); });
          ch.notes.forEach(function (id) { lightKey(keyOf(id), now); });
          var tp = scoopPos(NS - 1); burst(tp[0], tp[1] - L.r, cols.concat(["#fff6c8"]), 34, 300);
        }
        if (ct < 0) ct = -1;
      }
      /* sundae on the counter */
      if (st.ci >= 0) {
        var slide = easeOutBack(clamp(el / 260, 0, 1));
        c.save(); c.globalAlpha = clamp(el / 90, 0, 1);
        drawSundae(c, L.cx + (1 - slide) * L.r * 1.6, L.tipY, L.r, st.ci, ages, ct, t, true, false);
        c.restore();
        drawTags(c, L, now);
      } else {
        /* an empty cone waiting for the first tap */
        c.save(); c.translate(L.cx, L.tipY - sundaeGeom(L.r).coneH - L.r * 0.02 + Math.sin(t * 2) * 3); drawCone(c, L.r); c.restore();
      }
      /* served sundaes in the glass case */
      function served(sv, k2, lift, alpha) {
        var a = clamp((now - sv.t0) / 520, 0, 1), e = easeInOut(a), sp2 = slotPos(k2);
        var mr = lerp(L.r, L.miniR, e), x = lerp(sv.from[0], sp2[0], e), y = lerp(sv.from[1] + L.r * 4.4, sp2[1], e) - Math.sin(a * Math.PI) * L.r * 1.4;
        c.save(); c.globalAlpha = alpha;
        drawSundae(c, x, y - lift, mr, sv.ci, [999, 999, 999, 999], 999, t, false, true);
        c.restore();
      }
      for (k = 0; k < st.shelf.length; k++) served(st.shelf[k], k, 0, 1);
      if (st.fin) {
        var fa = (now - st.fin.t0) / 1000;
        for (k = 0; k < NC; k++) {
          var fe = fa - k * 0.09, hop = fe > 0 && fe < 1.1 ? Math.sin(fe * Math.PI) * L.miniR * 1.6 : 0, rise = clamp((fa - 1.1) / 0.8, 0, 1);
          served(st.fin.items[k], k, hop + rise * L.h * 0.16, 1 - rise);
        }
        var fe2 = fa / 2.6;
        if (fe2 >= 1) st.fin = null;
        else {
          var al = fe2 < 0.8 ? 1 : 1 - (fe2 - 0.8) / 0.2, bp = easeOutBack(clamp(fe2 / 0.15, 0, 1));
          c.save(); c.globalAlpha = al; c.translate(L.shelf.x + L.shelf.w / 2, L.shelf.y - L.h * 0.025); c.scale(bp, bp);
          var bw2 = Math.min(L.w * 0.8, 340), bh2 = clamp(L.h * 0.06, 34, 54);
          rrect(c, -bw2 / 2, -bh2 / 2, bw2, bh2, bh2 / 2); c.fillStyle = "#ffd84a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
          c.fillStyle = "#6a2a46"; c.font = "900 " + Math.round(bh2 * 0.55) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Eight sundaes!", 0, 2);
          c.restore();
        }
      }
      drawKeyboard(c, L, now);
      drawTicket(c, L, now, t);
      /* idle hint: a pulsing TAP bubble over the sundae */
      if (now - st.lastAct > 6000 || st.taps === 0) {
        var pu = 0.5 + 0.5 * Math.sin(t * 5), bx = L.cx, by2 = Math.max(L.ticket.y + L.ticket.h + L.r * 0.7, L.tipY + sundaeGeom(L.r).topperY - L.r * 1.15);
        c.save(); c.translate(bx, by2); var hs = 1 + 0.08 * pu; c.scale(hs, hs);
        var tw = L.r * 1.9, th = L.r * 0.9;
        c.beginPath(); c.moveTo(-tw / 2 + 12, -th / 2); c.lineTo(tw / 2 - 12, -th / 2); c.arcTo(tw / 2, -th / 2, tw / 2, th / 2, 14); c.arcTo(tw / 2, th / 2, -tw / 2, th / 2, 14);
        c.lineTo(8, th / 2); c.lineTo(0, th / 2 + th * 0.35); c.lineTo(-8, th / 2); c.arcTo(-tw / 2, th / 2, -tw / 2, -th / 2, 14); c.arcTo(-tw / 2, -th / 2, tw / 2, -th / 2, 14); c.closePath();
        c.fillStyle = "#fffdf4"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        c.fillStyle = "#e0306a"; c.font = "900 " + Math.round(th * 0.62) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAP!", 0, 2);
        c.restore();
      }
      /* sprinkles, sparkles and gold stars */
      for (k = st.parts.length - 1; k >= 0; k--) {
        var q = st.parts[k];
        q.life += dt; if (q.life > q.max) { st.parts.splice(k, 1); continue; }
        q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
        c.save(); c.globalAlpha = clamp(1.6 * (1 - q.life / q.max), 0, 1); c.translate(q.x, q.y); c.rotate(q.r);
        if (q.star) { star4(c, 0, 0, q.s * 1.5, 0); c.fillStyle = q.col; c.fill(); }
        else { rrect(c, -q.s * 1.2, -q.s * 0.4, q.s * 2.4, q.s * 0.8, q.s * 0.4); c.fillStyle = q.col; c.fill(); c.strokeStyle = "rgba(70,36,52,0.35)"; c.lineWidth = 0.8; c.stroke(); }
        c.restore();
      }
    }

    return {
      start: function () { if (st.running) return; st.running = true; rebuild(); st.last = 0; st.lastAct = performance.now(); st.raf = requestAnimationFrame(frame); },
      stop: function () { st.running = false; cancelAnimationFrame(st.raf); st.parts = []; },
      reset: function () { st.ci = -1; st.shelf = []; st.fin = null; st.taps = 0; st.chords = 0; st.round = 0; st.built = false; st.keyLit = new Array(12).fill(-1e9); st.keysTapped = 0; st.parts = []; },
      resize: function () { if (st.running) rebuild(); },
      down: down, next: next, tapKey: function (id) { var ki = typeof id === "number" ? id : keyOf(id); if (ki >= 0) tapKey(ki); },
      touch: function () { st.lastAct = performance.now(); },
      draw: function (dt) { draw(performance.now(), dt || 0.016); },
      keyCenter: function (id) { var p = keyRect(keyOf(id)); return { x: Math.round(p.x + p.w / 2), y: Math.round(p.y + p.h * (p.black ? 0.3 : 0.75)) }; },
      sundaeCenter: function () { return { x: Math.round(st.L.cx), y: Math.round(st.L.tipY + sundaeGeom(st.L.r).scoopY[1]) }; },
      state: function () {
        var ch = st.ci >= 0 ? CHORDS[st.ci] : null;
        return { chord: ch ? ch.name : null, notes: ch ? ch.notes.slice() : [], index: st.ci, built: st.built, shelf: st.shelf.length, taps: st.taps, chords: st.chords, round: st.round, keysTapped: st.keysTapped,
          w: st.L ? st.L.w : 0, h: st.L ? st.L.h : 0, land: st.L ? st.L.land : null };
      }
    };
  }

  /* menu card preview: four little sundaes, two with black-key scoops in sunglasses */
  function preview(canvas) {
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 84, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    var r = Math.min((h - 4) / 9.8, w / 26), picks = [0, 2, 6, 7], span = w / picks.length;
    picks.forEach(function (ci, i) { drawSundae(c, span * (i + 0.5), h - 2, r, ci, [999, 999, 999, 999], 999, 0, false, true); });
  }

  window.SundaeChords = { create: create, preview: preview, CHORDS: CHORDS, KEYS: KEYS, T_GAP: T_GAP, T_CHORD: T_CHORD };
})();
