/* Tippy Domino Zoo (27th mode): a CHAIN-REACTION domino rally plus a POP-UP finale.
   Seven big candy-striped wooden dominoes stand in a zig-zag rally on a toy-room wooden floor. Each domino belongs to one
   letter friend (and its note 1..7 = jj's recordings C..B): the friend is fast asleep in a hammock on the BACK of its domino,
   hidden until the domino falls toward us and tips its back face into view.
   Tap a standing domino: it sings jj's note at once and starts to tip; it knocks the next one over, which knocks the next,
   a real chain reaction (each falling domino tips about its bottom edge toward the camera, and every domino it knocks over
   sings its own note as it is hit). Every domino that lands wakes its friend, who pops up, waves and shows its letter.
   Tap a domino that is already down: it springs back up and its friend goes back to sleep; tap it again and a new rally runs.
   Swipe a finger across standing dominoes to knock them over like a push.
   If the rally is broken (a gap), Pip the hedgehog waddles along the track; on the next beat of the shared 96 BPM groove
   (clock from js/beat.js) Pip gives the next standing domino after the gap a nudge and it sings its note on that beat.
   Domino 7 knocks the big present at the end of the track: the lid pops and a paper POP-UP book springs up in folded layers
   (a 3D pop-up, perspective fold) with all seven letter friends awake and dancing on the beat; cheer from audio/cheers/.
   Then the dominoes stand back up one by one for a new rally. Only drawing, animation and timing live here; app.js plays audio. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var BRIGHT = ["#ff6b5e", "#ffa645", "#ffe45c", "#a0e060", "#4de0d8", "#7f8dff", "#ff7cc4"];
  var LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h1, h2, t) { var a = hexRgb(h1), b = hexRgb(h2); return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * t) + "," + Math.round(a[1] + (b[1] - a[1]) * t) + "," + Math.round(a[2] + (b[2] - a[2]) * t) + ")"; }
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
  function drawPip(c, x, y, s, tt, dir, walk, push) {
    // Pip: an original little hedgehog with a scarf
    c.save(); c.translate(x, y); c.scale(dir < 0 ? -1 : 1, 1);
    var bob = Math.abs(Math.sin(walk)) * 3 * s;
    c.translate(0, -bob); c.rotate(-push * 0.35);
    c.fillStyle = "rgba(60,30,10,0.22)"; c.beginPath(); c.ellipse(0, 17 * s + bob, 24 * s, 5 * s, 0, 0, TAU); c.fill();
    // spines
    c.fillStyle = "#7a4a2a"; c.beginPath();
    for (var k = 0; k <= 14; k++) { var a = Math.PI + (k / 14) * Math.PI, r = (k % 2 ? 27 : 21) * s; var px = -3 * s + Math.cos(a) * r, py = 2 * s + Math.sin(a) * r; if (k === 0) c.moveTo(px, py); else c.lineTo(px, py); }
    c.lineTo(20 * s, 8 * s); c.lineTo(-26 * s, 8 * s); c.closePath(); c.fill();
    c.strokeStyle = "#5a3219"; c.lineWidth = 1.5 * s; c.stroke();
    // body / face
    c.fillStyle = "#f3cfaa"; c.beginPath(); c.ellipse(2 * s, 6 * s, 20 * s, 11 * s, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(14 * s, -2 * s); c.quadraticCurveTo(30 * s, 4 * s, 16 * s, 12 * s); c.closePath(); c.fill();
    c.fillStyle = "#3a2418"; circ(c, 27 * s, 5 * s, 2.6 * s); c.fill();
    c.fillStyle = "#2b2230"; circ(c, 16 * s, 1 * s, 2.4 * s); c.fill(); c.fillStyle = "#fff"; circ(c, 15.3 * s, 0.2 * s, 0.9 * s); c.fill();
    c.fillStyle = "rgba(255,120,140,0.45)"; circ(c, 14 * s, 7 * s, 3 * s); c.fill();
    // scarf
    c.fillStyle = "#3aa0d8"; rr(c, 4 * s, 9 * s, 14 * s, 5 * s, 2 * s); c.fill(); rr(c, 6 * s, 12 * s, 4 * s, 9 * s, 2 * s); c.fill();
    // feet
    c.fillStyle = "#c99a72"; c.beginPath(); c.ellipse(-6 * s + Math.sin(walk) * 3 * s, 16 * s, 5 * s, 3 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(8 * s - Math.sin(walk) * 3 * s, 16 * s, 5 * s, 3 * s, 0, 0, TAU); c.fill();
    c.restore();
  }

  /* ---------- domino ---------- */
  // d: {x, y (bottom centre = pivot), i, th (0 standing .. PI/2 flat toward viewer)}
  // Tip toward the viewer: rotate about the bottom edge. Camera looks slightly down (elevation EL), so a domino lying
  // toward us spreads DOWN the screen and shows its BACK, where its letter friend sleeps in a hammock.
  var EL = 0.62, CE = Math.cos(EL), SE = Math.sin(EL);
  function drawDomino(c, d, L, tt) {
    var w = L.dw, h = L.dh, t = L.dt, s = L.s;
    var sway = d.state === "stand" ? Math.sin(tt * TAU * 96 / 60 / 2 + d.i) * 0.012 : 0;
    var th = clamp(d.th + sway, 0, Math.PI / 2 + 0.05), cs = Math.cos(th), sn = Math.sin(th);
    var bounce = d.land ? Math.sin(d.land * Math.PI) * 0.08 : 0; th = Math.max(0, th - bounce); cs = Math.cos(th); sn = Math.sin(th);
    function P(u, Y, Z) { var k = L.f / (L.f - Z); return { x: d.x + u * k, y: d.y + (-Y * CE + Z * SE) * k }; }
    // shadow
    c.save();
    c.fillStyle = "rgba(70,35,10,0.22)";
    c.beginPath(); c.ellipse(d.x, d.y + 4 * s + sn * h * SE * 0.45, w * 0.62 + 4 * s, 8 * s + sn * h * SE * 0.5, 0, 0, TAU); c.fill();
    var glow = d.glow || 0;
    if (glow > 0) {
      var gy = d.y - h * 0.5 * cs * CE + sn * h * SE * 0.5, g = c.createRadialGradient(d.x, gy, 4, d.x, gy, h * 0.85);
      g.addColorStop(0, rgba(BRIGHT[d.i], 0.55 * glow)); g.addColorStop(1, rgba(BRIGHT[d.i], 0)); c.fillStyle = g; circ(c, d.x, gy, h * 0.85); c.fill();
    }
    function drawFront(hw) {
        var g = c.createLinearGradient(-hw, 0, hw, 0); g.addColorStop(0, mix(COL[d.i], "#ffffff", 0.14)); g.addColorStop(0.5, COL[d.i]); g.addColorStop(1, mix(COL[d.i], "#000000", 0.12));
        c.fillStyle = g; c.fillRect(-hw - 0.1, -0.1, 2 * hw + 0.2, 1.2);
        c.fillStyle = "rgba(255,255,255,0.26)"; for (var k = -2; k < 4; k++) { var x0 = -hw + k * 0.2; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + 0.08, 0); c.lineTo(x0 - 0.1, 1); c.lineTo(x0 - 0.18, 1); c.closePath(); c.fill(); }
        c.fillStyle = "#fff8e6"; circ(c, 0, 0.3, 0.19); c.fill();
        c.strokeStyle = rgba(COL[d.i], 0.6); c.lineWidth = 0.018; c.stroke();
        c.fillStyle = mix(COL[d.i], "#000000", 0.3); c.font = "bold 0.29px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(d.i + 1), 0, 0.31);
        c.strokeStyle = "rgba(60,30,20,0.55)"; c.lineWidth = 0.022; c.lineCap = "round";
        c.beginPath(); c.arc(-0.1, 0.66, 0.045, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.beginPath(); c.arc(0.1, 0.66, 0.045, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
        c.fillStyle = "rgba(60,30,20,0.45)"; c.font = "bold 0.11px " + FONT; c.fillText("z", hw * 0.55, 0.2); c.font = "bold 0.075px " + FONT; c.fillText("z", hw * 0.8, 0.12);
        c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 0.025; c.strokeRect(-hw + 0.035, 0.05, 2 * hw - 0.07, 0.9);
    }
    function drawBack(hw) {
        c.fillStyle = mix(COL[d.i], "#ffffff", 0.66); c.fillRect(-hw - 0.1, -0.1, 2 * hw + 0.2, 1.2);
        c.fillStyle = rgba(COL[d.i], 0.35); for (var k = 0; k < 5; k++) for (var j = -1; j <= 1; j++) { circ(c, j * hw * 0.62 + (k % 2) * hw * 0.3, 0.08 + k * 0.2, 0.02); c.fill(); }
        var wk = d.wake || 0;
        c.strokeStyle = "#8a5a30"; c.lineWidth = 0.025; c.lineCap = "round";
        c.beginPath(); c.moveTo(-hw * 0.86, 0.12); c.lineTo(-hw * 0.86, 0.72); c.moveTo(hw * 0.86, 0.12); c.lineTo(hw * 0.86, 0.72); c.stroke();
        if (wk < 0.45) {
          c.save(); c.translate(0, 0.46); c.rotate(-Math.PI / 2); drawFriend(c, d.i, 0, 0, 0.0105, { awake: 0 }); c.restore();
          c.fillStyle = "rgba(70,40,90,0.6)"; c.font = "bold 0.1px " + FONT; c.textAlign = "center"; c.fillText("z", hw * 0.5, 0.2); c.font = "bold 0.07px " + FONT; c.fillText("z", hw * 0.72, 0.11);
        } else {
          var up = easeBack(clamp((wk - 0.45) / 0.55, 0, 1));
          var bob = Math.abs(Math.sin(tt * TAU * 96 / 60 / 2 + d.i * 0.8)) * 0.025;
          c.save(); c.translate(0, 0.62 - up * 0.3 - bob); c.scale(1, Math.max(0.05, up)); drawFriend(c, d.i, 0, 0, 0.0125, { awake: 1, happy: d.happy || 0 }); c.restore();
        }
        c.fillStyle = mix(COL[d.i], "#ffffff", 0.2); c.strokeStyle = mix(COL[d.i], "#000000", 0.25); c.lineWidth = 0.012;
        c.beginPath(); c.moveTo(-hw * 0.86, 0.5); c.quadraticCurveTo(0, 0.86, hw * 0.86, 0.5); c.lineTo(hw * 0.86, 0.6); c.quadraticCurveTo(0, 0.94, -hw * 0.86, 0.6); c.closePath(); c.fill(); c.stroke();
        if (wk >= 0.45) {
          c.fillStyle = "#fff"; circ(c, hw * 0.64, 0.84, 0.1); c.fill(); c.strokeStyle = rgba(COL[d.i], 0.7); c.stroke();
          c.fillStyle = mix(COL[d.i], "#000000", 0.2); c.font = "bold 0.14px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(LETTERS[d.i], hw * 0.64, 0.85);
        }
    }
    // front face corners (z = 0): bottom fb, top ft.  back face (z = -t)
    var fbl = P(-w / 2, 0, 0), fbr = P(w / 2, 0, 0);
    var ftl = P(-w / 2, h * cs, h * sn), ftr = P(w / 2, h * cs, h * sn);
    var bbl = P(-w / 2, t * sn, -t * cs), bbr = P(w / 2, t * sn, -t * cs);
    var btl = P(-w / 2, h * cs + t * sn, h * sn - t * cs), btr = P(w / 2, h * cs + t * sn, h * sn - t * cs);
    function faceQuad(bl, br, tr, tl, fn) {
      // draws in pixel-like units: 1 unit = domino height; x spans +-w/(2h)
      c.save(); c.beginPath(); c.moveTo(bl.x, bl.y); c.lineTo(br.x, br.y); c.lineTo(tr.x, tr.y); c.lineTo(tl.x, tl.y); c.closePath();
      var hw = w / h / 2;
      c.save();
      var ox = (bl.x + br.x) / 2, oy = (bl.y + br.y) / 2;
      c.transform((br.x - bl.x) / (w / h), (br.y - bl.y) / (w / h), bl.x - tl.x, bl.y - tl.y, ox, oy);
      c.translate(0, -1); // local +y now points DOWN the face (upright text), y = 0 at the top edge, 1 at the bottom edge
      fn(hw);
      c.restore();
      c.strokeStyle = "rgba(90,50,20,0.35)"; c.lineWidth = 1.5 * s; c.stroke();
      c.restore();
    }
    var backAmt = sn * CE - cs * SE; // > 0 once the back face turns toward the camera
    var backVisible = backAmt > 0.2;
    var showBack = backAmt > -0.05; // the back starts to peek over the top edge
    if (sn > 0.05) {
      c.fillStyle = mix(COL[d.i], "#000000", 0.18);
      [[fbl, ftl, btl, bbl], [fbr, ftr, btr, bbr]].forEach(function (q) { c.beginPath(); q.forEach(function (p, k) { if (k) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.closePath(); c.fill(); });
    }
    if (!backVisible) {
      c.fillStyle = mix(COL[d.i], "#ffffff", 0.35);
      c.beginPath(); c.moveTo(ftl.x, ftl.y); c.lineTo(ftr.x, ftr.y); c.lineTo(btr.x, btr.y); c.lineTo(btl.x, btl.y); c.closePath(); c.fill();
      faceQuad(fbl, fbr, ftr, ftl, drawFront);
    }
    if (showBack && sn > 0.05) {
      // keep the back art upright on screen whichever way the face projects: local y = 0 goes to the upper edge on screen
      var topIsPivot = (fbl.y + fbr.y) < (btl.y + btr.y);
      var span = Math.abs((fbl.y + fbr.y) - (btl.y + btr.y)) / 2 / h;
      var alpha = clamp((backAmt + 0.05) / 0.3, 0, 1) * clamp((span - 0.12) / 0.25, 0, 1);
      if (alpha > 0.01) {
        c.save(); c.globalAlpha = alpha;
        if (topIsPivot) faceQuad(btl, btr, fbr, fbl, drawBack); else faceQuad(fbl, fbr, btr, btl, drawBack);
        c.restore();
      }
    }
    if (backVisible) {
      c.fillStyle = mix(COL[d.i], "#000000", 0.1);
      c.beginPath(); c.moveTo(fbl.x, fbl.y); c.lineTo(fbr.x, fbr.y); c.lineTo(bbr.x, bbr.y); c.lineTo(bbl.x, bbl.y); c.closePath(); c.fill();
    }
    c.restore();
  }

  function create(cv, opt) {
    var c = cv.getContext("2d");
    var W = 400, H = 800, L = null, running = false, raf = 0, lastT = 0, tt = 0;
    var doms = [], parts = [], pops = [];
    var gift = { open: 0, shake: 0, lid: 0, dance: 0 };
    var pip = { seg: 0, u: 0, x: 0, y: 0, dir: 1, walk: 0, push: 0, wait: 0, target: -1, moving: false };
    var lastBeat = -1, pending = [], heard = {}, lastHeardAt = -99, finales = 0, taps = 0, sung = 0, tgNow = 0, fallback = 0;
    var celeb = 0, resetT = -1, ptr = null, rounds = 0, hint = 0, idle = 0;

    function layout() {
      var s = Math.min(W / 400, H / 760);
      var land = W > H * 1.1;
      L = { s: s, land: land };
      L.f = 900 * s;
      var top = Math.max(56, H * 0.07);
      var pts = [];
      if (!land) {
        var dw = Math.min(W * 0.2, 92 * s * 1.15), dh = dw * 1.7;
        L.dw = dw; L.dh = dh; L.dt = dw * 0.22;
        var xs = [W * 0.16, W * 0.5, W * 0.84];
        var y0 = top + dh * 1.05, gap = (H - y0 - dh * 1.35) / 2;
        pts = [[xs[0], y0], [xs[1], y0], [xs[2], y0], [xs[2], y0 + gap], [xs[1], y0 + gap], [xs[0], y0 + gap], [xs[0], y0 + 2 * gap]];
        L.gift = { x: W * 0.55, y: y0 + 2 * gap + dh * 0.02, w: W * 0.5 };
      } else {
        var dw2 = Math.min(H * 0.2, W * 0.085), dh2 = dw2 * 1.7;
        L.dw = dw2; L.dh = dh2; L.dt = dw2 * 0.22;
        var lx = [0.08, 0.21, 0.34, 0.47, 0.34, 0.21, 0.08].map(function (f) { return f * W + W * 0.02; });
        var ly0 = top + dh2 * 0.95, lg = (H - ly0 - dh2 * 0.75) / 2;
        pts = [[lx[0], ly0], [lx[1], ly0], [lx[2], ly0], [lx[3], ly0], [lx[3], ly0 + lg], [lx[4], ly0 + lg], [lx[4], ly0 + 2 * lg]];
        L.gift = { x: W * 0.74, y: ly0 + lg * 1.25, w: W * 0.36 };
      }
      L.pts = pts;
      for (var i = 0; i < 7; i++) {
        var d = doms[i] || { i: i, th: 0, om: 0, state: "stand", wake: 0, glow: 0, happy: 0, rise: 0 };
        d.x = pts[i][0]; d.y = pts[i][1]; doms[i] = d;
      }
    }
    function resize() {
      var r = cv.getBoundingClientRect();
      W = Math.max(200, Math.round(r.width || window.innerWidth)); H = Math.max(200, Math.round(r.height || window.innerHeight));
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout();
      pipPlace();
    }
    function segPoint(seg, u) {
      // track from domino seg to seg+1 (seg 7 = gift)
      var a = L.pts[Math.min(seg, 6)], b = seg < 6 ? L.pts[seg + 1] : [L.gift.x, L.gift.y];
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u };
    }
    function pipPlace() { var p = segPoint(pip.seg, pip.u); pip.x = p.x; pip.y = p.y; }

    function burst(x, y, col, n, sp) {
      for (var k = 0; k < n; k++) { var a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.4, life: 0.8 + Math.random() * 0.5, t: 0, col: col, r: 3 + Math.random() * 4, rot: Math.random() * TAU }); }
    }
    function confetti(n) {
      for (var k = 0; k < n; k++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 60, vy: 80 + Math.random() * 120, life: 3.2, t: 0, col: BRIGHT[k % 7], r: 4 + Math.random() * 5, rot: Math.random() * TAU, conf: true });
    }

    function tip(i, src) {
      var d = doms[i];
      if (d.state !== "stand") return false;
      d.state = "fall"; d.om = 1.6; d.glow = 1;
      return true;
    }
    function standUp(i) {
      var d = doms[i];
      if (d.state !== "down" && d.state !== "fall") return false;
      d.state = "rise"; d.wake = 0; d.happy = 0; d.glow = 1;
      return true;
    }
    function say(i, beatIdx) { if (opt.onSing) opt.onSing(i, beatIdx); sung++; }

    function hitTest(x, y) {
      var best = -1, bd = 1e9;
      for (var i = 0; i < 7; i++) {
        var d = doms[i];
        // generous cell: whole column/area around the domino
        var hw = L.land ? L.dw * 0.95 : W / 6 * 0.98, hh = L.dh * 0.72;
        var cy = d.y - L.dh * 0.45;
        var dx = Math.abs(x - d.x) / hw, dy = Math.abs(y - cy) / hh;
        if (dx <= 1 && dy <= 1.15) { var dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = i; } }
      }
      return best;
    }
    function inGift(x, y) { var g = L.gift; return Math.abs(x - g.x) < g.w * 0.55 && y > g.y - g.w * 1.1 && y < g.y + g.w * 0.45; }

    function update(dt) {
      tt += dt; idle += dt;
      var cl = opt.clock && opt.clock(), step = 60 / 96, tg;
      if (cl && cl.t0 != null) { tg = cl.now - cl.t0; step = cl.step; fallback = 0; } else { fallback += dt; tg = fallback; }
      tgNow = tg;
      var i, d;
      // domino physics-ish tipping
      for (i = 0; i < 7; i++) {
        d = doms[i];
        d.glow = Math.max(0, d.glow - dt * 1.6);
        if (d.state === "fall") {
          d.om += (9.5 * Math.sin(d.th + 0.12)) * dt * 2.2;
          d.th += d.om * dt;
          if (d.th >= 1.02 && !d.knocked) { d.knocked = true; knockNext(i); }
          if (d.th >= Math.PI / 2) {
            d.th = Math.PI / 2; d.state = "down"; d.land = 1; d.knocked = false;
            burst(d.x, d.y + L.dh * 0.75, BRIGHT[i], 8, 140 * L.s);
          }
        } else if (d.state === "rise") {
          d.th -= dt * 3.2;
          if (d.th <= 0) { d.th = 0; d.state = "stand"; }
        } else if (d.state === "down") {
          d.wake = Math.min(1, d.wake + dt * 1.6);
          d.happy = Math.min(1, d.happy + dt * 2);
        }
        if (d.land) { d.land = Math.max(0, d.land - dt * 4); }
      }
      // gift
      if (celeb > 0) {
        celeb += dt;
        gift.open = Math.min(1, gift.open + dt * 0.9);
        gift.dance += dt;
        if (celeb > 6.2 && resetT < 0) { resetT = 0; }
      } else gift.shake = Math.max(0, gift.shake - dt * 3);
      if (resetT >= 0) {
        resetT += dt;
        gift.open = Math.max(0, gift.open - dt * 1.2);
        var k = Math.floor(resetT / 0.28);
        for (i = 0; i < Math.min(7, k); i++) if (doms[6 - i].state === "down") standUp(6 - i);
        if (resetT > 2.4 && gift.open <= 0) { resetT = -1; celeb = 0; heard = {}; rounds++; pip.seg = 0; pip.u = 0; pipPlace(); }
      }
      // beat: Pip nudges the next standing domino when the rally has a gap
      var kb = Math.floor((tg + 0.1) / step);
      if (kb > lastBeat) {
        if (lastBeat < 0) lastBeat = kb - 1;
        if (kb === lastBeat + 1 && kb >= 1) onBeat(kb);
        lastBeat = kb;
      }
      for (var pq = pending.length - 1; pq >= 0; pq--) { var pe = pending[pq]; if (tg >= pe.at) { pending.splice(pq, 1); pe.fn(); } }

      updatePip(dt);
      // particles
      for (var q = parts.length - 1; q >= 0; q--) {
        var p = parts[q]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.conf ? 20 : 420 * L.s) * dt; p.rot += dt * 4;
        if (p.t > p.life || p.y > H + 30) parts.splice(q, 1);
      }
    }
    function knockNext(i) {
      if (i < 6) {
        var n = doms[i + 1];
        if (n.state === "stand") { tip(i + 1); say(i + 1, null); heardMark(i + 1); }
      } else {
        // domino 7 knocks the present
        if (celeb <= 0 && resetT < 0) openGift();
      }
    }
    function heardMark(i) {
      heard[i] = tgNow; lastHeardAt = tgNow;
    }
    function openGift() {
      celeb = 0.001; finales++; gift.shake = 1;
      confetti(90);
      if (opt.onFinale) opt.onFinale();
    }
    function onBeat(kb) {
      if (celeb > 0 || resetT >= 0) return;
      // find a gap: a standing domino that follows a fallen one, while nothing is falling
      var falling = doms.some(function (d) { return d.state === "fall"; });
      if (falling) return;
      var anyDown = doms.some(function (d) { return d.state === "down"; });
      if (!anyDown) return;
      var target = -1;
      for (var i = 1; i < 7; i++) if (doms[i].state === "stand" && doms[i - 1].state === "down") { target = i; break; }
      var allDown = doms.every(function (d) { return d.state === "down"; });
      if (allDown && doms[6].state === "down") { target = 7; }
      if (target < 0) return;
      pip.target = target;
      // wait until Pip is next to the target
      var near = target === 7 ? (pip.seg >= 6 && pip.u > 0.6) : (pip.seg === target - 1 && pip.u > 0.45);
      if (!near) return;
      var step = 60 / 96;
      pending.push({ at: kb * step, fn: function () {
        pip.push = 1;
        if (target === 7) { openGift(); }
        else { tip(target); heardMark(target); }
      } });
      if (target < 7) say(target, kb);
    }
    function updatePip(dt) {
      pip.push = Math.max(0, pip.push - dt * 3);
      var goalSeg = 0, goalU = 0;
      // Pip walks to just before the first standing domino that follows a fallen one; otherwise wanders behind the rally
      var t = -1;
      for (var i = 1; i < 7; i++) if (doms[i].state === "stand" && (doms[i - 1].state === "down" || doms[i - 1].state === "fall")) { t = i; break; }
      if (t < 0 && doms.every(function (d) { return d.state === "down"; })) t = 7;
      if (t > 0) { goalSeg = t - 1; goalU = t === 7 ? 0.8 : 0.62; }
      else { goalSeg = 0; goalU = 0; }
      var cur = pip.seg + pip.u, goal = goalSeg + goalU;
      var sp = 0.55 * dt;
      if (Math.abs(goal - cur) > 0.02) {
        var dir = goal > cur ? 1 : -1; pip.dir = dir === 1 ? 1 : (L.pts[Math.min(pip.seg + 1, 6)][0] < L.pts[pip.seg][0] ? -1 : 1);
        cur += dir * Math.min(sp, Math.abs(goal - cur));
        pip.walk += dt * 10;
      }
      pip.seg = Math.min(6, Math.floor(cur)); pip.u = cur - pip.seg;
      if (pip.seg === 6 && pip.u > 1) pip.u = 1;
      pipPlace();
      // facing: along the segment direction
      var a = L.pts[pip.seg], b = pip.seg < 6 ? L.pts[pip.seg + 1] : [L.gift.x, L.gift.y];
      var going = goal >= cur ? 1 : -1;
      pip.dir = (b[0] - a[0]) * going >= 0 ? 1 : -1;
      if (Math.abs(b[0] - a[0]) < 2) pip.dir = 1;
    }

    /* ---------- drawing ---------- */
    function drawRoom() {
      var wallH = Math.max(56, H * 0.07) + L.dh * 0.1;
      var g = c.createLinearGradient(0, 0, 0, wallH);
      g.addColorStop(0, "#ffe3ef"); g.addColorStop(1, "#ffd0e2");
      c.fillStyle = g; c.fillRect(0, 0, W, wallH);
      // wallpaper dots
      c.fillStyle = "rgba(255,255,255,0.55)";
      for (var y = 12; y < wallH; y += 26 * L.s) for (var x = 12 + ((y / (26 * L.s)) % 2) * 13 * L.s; x < W; x += 26 * L.s) { circ(c, x, y, 3.2 * L.s); c.fill(); }
      // floor boards
      var fg = c.createLinearGradient(0, wallH, 0, H); fg.addColorStop(0, "#f0c48a"); fg.addColorStop(1, "#d99a5b");
      c.fillStyle = fg; c.fillRect(0, wallH, W, H - wallH);
      var bh = 46 * L.s;
      for (var r = 0, yy = wallH; yy < H; yy += bh, r++) {
        c.fillStyle = r % 2 ? "rgba(255,230,190,0.10)" : "rgba(150,80,30,0.06)"; c.fillRect(0, yy, W, bh);
        c.strokeStyle = "rgba(120,65,25,0.22)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke();
        for (var xx = ((r * 97) % 160) * L.s; xx < W; xx += 170 * L.s) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + bh); c.stroke(); }
      }
      c.fillStyle = "#b8743c"; c.fillRect(0, wallH - 8 * L.s, W, 8 * L.s);
      c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(0, wallH - 8 * L.s, W, 2 * L.s);
      // bunting
      var n = 9, bw = W / n;
      c.strokeStyle = "rgba(120,70,40,0.5)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(W / 2, 18, W, 6); c.stroke();
      for (var k = 0; k < n; k++) {
        var bx = k * bw + bw * 0.15, by = 7 + Math.sin((k + 0.5) / n * Math.PI) * 7;
        c.fillStyle = COL[(k + rounds) % 7]; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + bw * 0.7, by); c.lineTo(bx + bw * 0.35, by + 22 * L.s); c.closePath(); c.fill();
      }
    }
    function drawTrack() {
      c.save(); c.lineCap = "round"; c.setLineDash([10 * L.s, 12 * L.s]);
      c.strokeStyle = "rgba(255,250,235,0.55)"; c.lineWidth = 7 * L.s;
      c.beginPath(); c.moveTo(L.pts[0][0], L.pts[0][1] + 6 * L.s);
      for (var i = 1; i < 7; i++) c.lineTo(L.pts[i][0], L.pts[i][1] + 6 * L.s);
      c.lineTo(L.gift.x, L.gift.y + 6 * L.s); c.stroke();
      c.restore();
    }
    function drawGift() {
      var g = L.gift, s = L.s, w = g.w * 0.62, h = w * 0.62, o = gift.open;
      c.save(); c.translate(g.x + (gift.shake ? Math.sin(tt * 40) * 3 * gift.shake : 0), g.y);
      // box body (open front)
      var bg = c.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, "#ff7aa8"); bg.addColorStop(0.5, "#ff5d95"); bg.addColorStop(1, "#e8467f");
      c.fillStyle = bg; rr(c, -w / 2, -h, w, h, 8 * s); c.fill();
      c.fillStyle = "#ffe45c"; c.fillRect(-w * 0.08, -h, w * 0.16, h);
      c.strokeStyle = "rgba(120,20,60,0.35)"; c.lineWidth = 2 * s; rr(c, -w / 2, -h, w, h, 8 * s); c.stroke();
      c.restore();
    }
    function drawLid() {
      var g = L.gift, s = L.s, w = g.w * 0.62, h = w * 0.62, o = gift.open;
      if (o <= 0.01) {
        c.save(); c.translate(g.x, g.y);
        c.fillStyle = "#ff8fba"; rr(c, -w / 2 - 4 * s, -h - h * 0.2, w + 8 * s, h * 0.22, 5 * s); c.fill();
        c.fillStyle = "#ffe45c"; c.fillRect(-w * 0.08, -h - h * 0.2, w * 0.16, h * 0.22);
        c.fillStyle = "#ffe45c"; c.beginPath(); c.ellipse(-w * 0.18, -h * 1.25, w * 0.14, h * 0.1, -0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w * 0.18, -h * 1.25, w * 0.14, h * 0.1, 0.4, 0, TAU); c.fill();
        circ(c, 0, -h * 1.24, h * 0.07); c.fill();
        c.restore();
        return;
      }
      // lid pops off and tumbles to the side of the box
      var e = easeOut(o);
      c.save(); c.translate(g.x + w * (L.land ? 0.8 : 0.62) * e, g.y - h * 0.1 - Math.sin(e * Math.PI) * h * (L.land ? 0.5 : 1.6) + h * 0.05); c.rotate(e * (L.land ? 0.35 : 1.3));
      c.fillStyle = "#ff8fba"; rr(c, -w * 0.5 - 4 * s, -h * 0.11, w + 8 * s, h * 0.22, 5 * s); c.fill();
      c.fillStyle = "#ffe45c"; c.fillRect(-w * 0.08, -h * 0.11, w * 0.16, h * 0.22);
      c.restore();
    }
    function drawPopupScene() {
      var g = L.gift, o = gift.open;
      if (o <= 0.02) return;
      var pw = L.land ? Math.min(g.w * 1.15, H * 0.62) : Math.min(W * 0.9, g.w * 1.8);
      var baseY = g.y - g.w * 0.62 * 0.62 * 0.95;
      if (L.land) baseY = Math.min(H - pw * 0.2, Math.max(baseY, Math.max(56, H * 0.07) + pw * 0.6 + pw * 0.15));
      drawPopup(g.x, baseY, pw, o);
    }
    function drawPopup(cx, baseY, w, o) {
      // a folded paper pop-up: back panel stands up, hills fold up in the middle, friends pop up in two rows
      var s = L.s, e = easeOut(clamp(o, 0, 1));
      c.save(); c.translate(cx, baseY);
      var hw = w / 2, ph = w * 0.6 * e;
      c.fillStyle = "rgba(70,35,10,0.18)"; c.beginPath(); c.ellipse(0, w * 0.1, hw * 1.05, w * 0.06, 0, 0, TAU); c.fill();
      // back panel
      c.strokeStyle = "#c9a36a"; c.lineWidth = 2 * s;
      c.fillStyle = "#bfe8ff"; c.beginPath(); c.moveTo(-hw, 0); c.lineTo(-hw, -ph); c.lineTo(hw, -ph); c.lineTo(hw, 0); c.closePath(); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.rect(-hw, -ph, w, ph); c.clip();
      c.fillStyle = "#ffe45c"; circ(c, hw * 0.66, -ph * 0.72, w * 0.075); c.fill();
      c.fillStyle = "rgba(255,255,255,0.9)"; [[-0.55, 0.7], [-0.35, 0.78], [0.25, 0.62]].forEach(function (p) { c.beginPath(); c.ellipse(p[0] * hw, -ph * p[1], w * 0.09, w * 0.035, 0, 0, TAU); c.fill(); });
      for (var k = 0; k < 7; k++) { c.fillStyle = COL[k]; var bx = -hw + (k + 0.15) * w / 7; c.beginPath(); c.moveTo(bx, -ph * 0.97); c.lineTo(bx + w / 8.5, -ph * 0.97); c.lineTo(bx + w / 17, -ph * 0.87); c.closePath(); c.fill(); }
      c.restore();
      // paper fold line
      c.strokeStyle = "rgba(150,110,60,0.35)"; c.beginPath(); c.moveTo(-hw, 0); c.lineTo(hw, 0); c.stroke();
      // middle layer: hills folding up
      var m2 = clamp((o - 0.15) / 0.6, 0, 1), mh = w * 0.3 * easeOut(m2);
      c.fillStyle = "#9ad86b"; c.strokeStyle = "#5f9a3a"; c.lineWidth = 2 * s;
      c.beginPath(); c.moveTo(-hw * 0.94, 0); c.lineTo(-hw * 0.94, -mh * 0.55); c.quadraticCurveTo(-hw * 0.35, -mh * 1.2, hw * 0.1, -mh * 0.7); c.quadraticCurveTo(hw * 0.5, -mh * 1.2, hw * 0.94, -mh * 0.55); c.lineTo(hw * 0.94, 0); c.closePath(); c.fill(); c.stroke();
      var fs = w / 300;
      // back row of 4 on the hills
      function drawRow(ri) {
      var row = [[3, 4, 5, 6], [0, 1, 2]][ri];
      {
        var ap = clamp((o - 0.3 - ri * 0.15) / 0.5, 0, 1); if (ap <= 0) return;
        var up = easeBack(ap);
        row.forEach(function (k, j) {
          var fx = (j - (row.length - 1) / 2) * w / (row.length + 0.3) * 0.98;
          var fy = ri === 0 ? -mh * 0.62 : fl * 0.5 + w * 0.11;
          var hop = celeb > 0 && resetT < 0 ? Math.abs(Math.sin(gift.dance * TAU * 96 / 60 / 2 + k * 0.7)) * w * 0.045 : 0;
          c.save(); c.translate(fx, fy - hop); c.scale(1, Math.max(0.02, up));
          c.fillStyle = mix(COL[k], "#ffffff", 0.65); rr(c, -w * 0.05, -w * 0.01, w * 0.1, w * 0.12, 3 * s); c.fill();
          drawFriend(c, k, 0, -w * 0.07, fs * (ri === 0 ? 1.25 : 1.4), { awake: 1, happy: 1 });
          c.restore();
        });
      }
      }
      drawRow(0);
      // front flap folded toward the viewer: grass floor
      var fl = w * 0.17 * e;
      c.fillStyle = "#86c96e"; c.beginPath(); c.moveTo(-hw, 0); c.lineTo(hw, 0); c.lineTo(hw * 1.05, fl); c.lineTo(-hw * 1.05, fl); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(-hw, 0, w, 2 * s);
      drawRow(1);
      if (o > 0.6) {
        var ba = clamp((o - 0.6) / 0.4, 0, 1);
        c.save(); c.globalAlpha = ba; c.translate(0, -ph - w * 0.065);
        c.fillStyle = "#fff"; rr(c, -w * 0.3, -w * 0.065, w * 0.6, w * 0.13, w * 0.06); c.fill();
        c.strokeStyle = "#e8467f"; c.lineWidth = 2 * s; c.stroke();
        c.fillStyle = "#e8467f"; c.font = "bold " + Math.round(w * 0.08) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("All awake!", 0, 0);
        c.restore();
      }
      c.restore();
    }
    function drawParts() {
      parts.forEach(function (p) {
        c.save(); c.globalAlpha = clamp(1 - p.t / p.life, 0, 1); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
        if (p.conf) c.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); else { circ(c, 0, 0, p.r * L.s); c.fill(); }
        c.restore();
      });
    }
    function draw() {
      drawRoom(); drawTrack();
      // painter's order: things higher on the screen (smaller y) first
      var items = [];
      doms.forEach(function (d) { items.push({ y: d.y, f: function () { drawDomino(c, d, L, tt); } }); });
      items.push({ y: L.gift.y + 1, f: drawGift });
      if (!L.land) items.push({ y: L.gift.y + 2, f: drawPopupScene });
      items.push({ y: L.gift.y + 3, f: drawLid });
      items.push({ y: pip.y + L.dh * 0.55, f: function () { drawPip(c, pip.x, pip.y + L.dh * 0.42, L.s * 1.25 * (L.dw / 80), tt, pip.dir, pip.walk, pip.push); } });
      items.sort(function (a, b) { return a.y - b.y; });
      items.forEach(function (it) { it.f(); });
      if (L.land) drawPopupScene(); // landscape: the pop-up book always sits in front of the box and the dominoes
      // hint hand on the first domino at the start
      if (taps === 0 && idle > 1.2 && doms[0].state === "stand") {
        var hp = (Math.sin(tt * 5) + 1) / 2, d0 = doms[0];
        c.save(); c.globalAlpha = 0.85; c.translate(d0.x + L.dw * 0.25, d0.y - L.dh * 0.45 + hp * 8 * L.s);
        c.fillStyle = "#fff"; c.strokeStyle = "#7a4a2a"; c.lineWidth = 2;
        circ(c, 0, 0, 13 * L.s); c.fill(); c.stroke(); rr(c, -5 * L.s, -26 * L.s, 10 * L.s, 22 * L.s, 5 * L.s); c.fill(); c.stroke();
        c.restore();
      }
      drawParts();
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
      update(dt); draw();
      raf = requestAnimationFrame(frame);
    }

    function resetAll() {
      doms.forEach(function (d) { d.th = 0; d.state = "stand"; d.wake = 0; d.happy = 0; d.glow = 0; d.knocked = false; });
      gift.open = 0; celeb = 0; resetT = -1; heard = {}; parts = []; pending = []; pip.seg = 0; pip.u = 0; pipPlace(); taps = 0; idle = 0; lastBeat = -1;
    }

    return {
      start: function () { if (running) return; running = true; resize(); lastT = performance.now(); raf = requestAnimationFrame(frame); },
      stop: function () { running = false; cancelAnimationFrame(raf); },
      resize: resize,
      reset: resetAll,
      down: function (x, y) {
        idle = 0;
        var i = hitTest(x, y);
        ptr = { x: x, y: y, moved: false, last: i };
        if (i >= 0) {
          taps++;
          var d = doms[i];
          if (celeb > 0 || resetT >= 0) { say(i, null); d.glow = 1; return { party: i }; }
          if (d.state === "stand") { tip(i); say(i, null); heardMark(i); return { tip: i }; }
          if (d.state === "down" || d.state === "fall") { standUp(i); say(i, null); return { up: i }; }
          say(i, null); return { rising: i };
        }
        if (inGift(x, y)) { taps++; if (celeb > 0) return { gift: true }; gift.shake = 1; return { gift: true }; }
        // tap the floor: knock over the nearest standing domino
        var best = -1, bd = 1e9;
        doms.forEach(function (d, k) { if (d.state === "stand") { var dd = Math.hypot(d.x - x, d.y - L.dh * 0.5 - y); if (dd < bd) { bd = dd; best = k; } } });
        if (best >= 0 && !(celeb > 0)) { taps++; tip(best); say(best, null); heardMark(best); return { floor: best }; }
        return null;
      },
      move: function (x, y) {
        if (!ptr) return;
        if (Math.hypot(x - ptr.x, y - ptr.y) > 12) ptr.moved = true;
        if (!ptr.moved || celeb > 0) return;
        var i = hitTest(x, y);
        if (i >= 0 && i !== ptr.last && doms[i].state === "stand") { tip(i); say(i, null); heardMark(i); }
        if (i >= 0) ptr.last = i;
      },
      up: function () { ptr = null; },
      domPoint: function (i) { var d = doms[i]; return { x: d.x, y: d.y - L.dh * 0.45 }; },
      giftPoint: function () { return { x: L.gift.x, y: L.gift.y - L.gift.w * 0.3 }; },
      state: function () {
        return { taps: taps, sung: sung, finales: finales, rounds: rounds, celeb: +celeb.toFixed(2), gift: +gift.open.toFixed(2),
          doms: doms.map(function (d) { return d.state; }), pip: [pip.seg, +pip.u.toFixed(2)], W: W, H: H };
      }
    };
  }

  /* menu tile preview: zig-zag rally, one domino tipped showing its friend, Pip and the present */
  function preview(cv) {
    var r = cv.getBoundingClientRect(), W = Math.max(40, Math.round(r.width || 200)), H = Math.max(30, Math.round(r.height || 84)), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f0c48a"); g.addColorStop(1, "#d99a5b"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var s = H / 84, dw = 15 * s, dh = 27 * s;
    var L = { s: s * 0.8, dw: dw, dh: dh, dt: dw * 0.22, f: 700 };
    var xs = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68];
    xs.forEach(function (fx, i) {
      var d = { x: fx * W + dw, y: H * 0.8, i: i % 7, th: i === 3 ? 1.3 : i === 4 ? 0.6 : 0, state: i === 3 ? "down" : "stand", wake: i === 3 ? 1 : 0, happy: 1, glow: 0 };
      drawDomino(c, d, L, 0);
    });
    drawPip(c, W * 0.86, H * 0.72, s * 0.9, 0, 1, 1, 0);
    // present
    c.fillStyle = "#ff5d95"; rr(c, W * 0.9, H * 0.42, W * 0.08, H * 0.3, 3); c.fill(); c.fillStyle = "#ffe45c"; c.fillRect(W * 0.935, H * 0.42, W * 0.012, H * 0.3);
  }
  window.TippyDominoes = { create: create, preview: preview };
})();
