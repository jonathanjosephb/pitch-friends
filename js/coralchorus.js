/* Coral Chorus (29th mode): a sunlit underwater coral reef where Blue plays real public-domain
   songs with BOTH melody AND warm multi-note harmony chords using ONLY jj's real C4..B4 recordings.
   - Lulu the singing seahorse swims along a curved Song Current of big glowing Melody Pearl Bubbles
     (higher notes float higher in the sunlit water, labeled with scale-degree numbers 1..7).
   - Along the sandy seabed below sit Giant Singing Clams — the Harmony Choir — holding glowing
     coloured pearls for each note of the current chord (e.g. C = 1-3-5, F = 4-6-1, G7 = 5-7-2-4,
     Am = 6-1-3, Dm = 2-4-6).
   - Tap ANYWHERE in the water (or on the glowing pearl bubble): Lulu darts forward IMMEDIATELY,
     pops the bubble to sing the melody note, AND whenever the harmony changes (or on strong chord
     beats) the Giant Clams bloom open together, sending glowing light pillars up through the water
     as all chord notes sound sample-synced underneath!
   - Tap directly on the Giant Clams at the bottom anytime to bloom/strum the current harmony chord
     on its own.
   - Finish a song: rainbow harmony fish swirl, a cheer plays (audio/cheers/), and Lulu automatically
     swims the full song back in tempo on the shared 96 BPM beat (melody + blooming chords together),
     then glides into the next song!
   Only drawing, animation, hit-testing and timing live here; app.js plays all audio. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var BRIGHT = ["#ff786b", "#ffb35c", "#ffe86b", "#96e068", "#59ebe2", "#8694ff", "#ff84cc"];
  var DEGREES = ["1", "2", "3", "4", "5", "6", "7"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;

  /* Chord dictionary — every voice is a scale degree 0..6 (C4..B4).
     Displayed with scale-degree numbers (1-3-5, etc.) per jj's preference. */
  var CHORDS = {
    C:  { name: "C",  label: "C  (1-3-5)",   degs: [0, 2, 4],    tint: "#4de0d8" },
    Dm: { name: "Dm", label: "Dm (2-4-6)",   degs: [1, 3, 5],    tint: "#ffb35c" },
    Em: { name: "Em", label: "Em (3-5-7)",   degs: [2, 4, 6],    tint: "#ffe86b" },
    F:  { name: "F",  label: "F  (4-6-1)",   degs: [3, 5, 0],    tint: "#96e068" },
    G:  { name: "G",  label: "G  (5-7-2)",   degs: [4, 6, 1],    tint: "#7ad7ff" },
    G7: { name: "G7", label: "G7 (5-7-2-4)", degs: [4, 6, 1, 3], tint: "#ff9ed6" },
    Am: { name: "Am", label: "Am (6-1-3)",   degs: [5, 0, 2],    tint: "#9ba8ff" }
  };

  /* Six 100% public-domain songs (all pre-1900), every melody note strictly in 0..6 (C4..B4),
     paired with rich harmony changes. Each step: { d: degree 0..6, ch: chord key, b: beats (in 8ths, 2=quarter), h?: 1 to bloom chord }. */
  var SONGS = [
    {
      id: "twinkle",
      title: "Twinkle Star",
      steps: [
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 2 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2 },
        { d: 5, ch: "F",  b: 2, h: 1 }, { d: 5, ch: "F",  b: 2 },
        { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 3, ch: "Dm", b: 2, h: 1 }, { d: 3, ch: "Dm", b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 1, ch: "G7", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 },
        { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "ode",
      title: "Ode to Joy",
      steps: [
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2, h: 1 },
        { d: 4, ch: "G",  b: 2, h: 1 }, { d: 3, ch: "G7", b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2, h: 1 },
        { d: 0, ch: "Am", b: 2, h: 1 }, { d: 0, ch: "Am", b: 2 },
        { d: 1, ch: "Dm", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 },
        { d: 1, ch: "G7", b: 3, h: 1 }, { d: 0, ch: "C",  b: 1 },
        { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "jingle",
      title: "Jingle Bells",
      steps: [
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2 }, { d: 0, ch: "Am", b: 3, h: 1 }, { d: 1, ch: "G7", b: 1 },
        { d: 2, ch: "C",  b: 6, h: 1 },
        { d: 3, ch: "F",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 }, { d: 3, ch: "F",  b: 3, h: 1 }, { d: 3, ch: "F",  b: 1 },
        { d: 3, ch: "Dm", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 2 },
        { d: 4, ch: "G7", b: 2, h: 1 }, { d: 4, ch: "G7", b: 2 }, { d: 3, ch: "G7", b: 2 }, { d: 1, ch: "G7", b: 2, h: 1 },
        { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "frere",
      title: "Frere Jacques",
      steps: [
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 2 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "G",  b: 1, h: 1 }, { d: 5, ch: "F",  b: 1 }, { d: 4, ch: "C",  b: 1, h: 1 }, { d: 3, ch: "G7", b: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "london",
      title: "London Bridge",
      steps: [
        { d: 4, ch: "C",  b: 3, h: 1 }, { d: 5, ch: "F",  b: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "Dm", b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 1, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "G7", b: 2 }, { d: 3, ch: "G7", b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "C",  b: 3, h: 1 }, { d: 5, ch: "F",  b: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "Dm", b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 1, ch: "G7", b: 4, h: 1 }, { d: 4, ch: "G",  b: 4, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "lightly",
      title: "Lightly Row",
      steps: [
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 4, h: 1 },
        { d: 3, ch: "G7", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 }, { d: 1, ch: "G7", b: 4, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 4, h: 1 },
        { d: 3, ch: "G7", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 }, { d: 1, ch: "G7", b: 4, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "G7", b: 2, h: 1 },
        { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    }
  ];

  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(h1, h2, t) {
    var a = hexRgb(h1), b = hexRgb(h2);
    return "#" + [0, 1, 2].map(function (i) {
      var v = Math.round(a[i] + (b[i] - a[i]) * t);
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - (1 - t) * (1 - t) * (1 - t); }

  /* ---------- Lulu the Singing Seahorse (original cartoon character) ---------- */
  function drawSeahorse(c, x, y, sc, t, singAmt, col) {
    c.save();
    c.translate(x, y);
    c.scale(sc, sc);
    var bodyCol = col || "#ff9e5e";
    var bellyCol = mix(bodyCol, "#fff4d6", 0.65);
    var darkCol = mix(bodyCol, "#2b1b3d", 0.42);
    var finFlutter = Math.sin(t * 14) * 0.25 + singAmt * 0.35;

    // shimmering dorsal fin (behind body)
    c.save();
    c.translate(-16, -2);
    c.rotate(-0.15 + finFlutter);
    c.fillStyle = rgba("#ffe87a", 0.85);
    c.strokeStyle = darkCol;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -10);
    c.quadraticCurveTo(-20, -14, -22, 0);
    c.quadraticCurveTo(-18, 14, 0, 10);
    c.closePath();
    c.fill(); c.stroke();
    c.restore();

    // crown crest
    c.fillStyle = "#ffe066";
    c.strokeStyle = darkCol;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-8, -26);
    c.lineTo(-14, -36);
    c.lineTo(-4, -30);
    c.lineTo(0, -40);
    c.lineTo(6, -30);
    c.lineTo(13, -35);
    c.lineTo(10, -24);
    c.closePath();
    c.fill(); c.stroke();

    // main curved seahorse body + curled tail
    c.fillStyle = bodyCol;
    c.strokeStyle = darkCol;
    c.lineWidth = 2.6;
    c.lineJoin = "round";
    c.beginPath();
    // head
    c.moveTo(8, -24);
    c.bezierCurveTo(18, -22, 22, -12, 18, -4);
    // snout
    c.lineTo(31, -4);
    c.quadraticCurveTo(35, -1, 31, 3);
    c.lineTo(16, 4);
    // plump belly
    c.bezierCurveTo(22, 14, 18, 28, 6, 36);
    // curled tail outer
    c.bezierCurveTo(-4, 42, -16, 44, -22, 36);
    c.bezierCurveTo(-27, 29, -20, 20, -12, 23);
    c.bezierCurveTo(-7, 25, -9, 32, -14, 31);
    // inner tail back up
    c.bezierCurveTo(-18, 30, -17, 36, -11, 36);
    c.bezierCurveTo(-3, 36, -1, 24, -6, 16);
    c.bezierCurveTo(-16, 8, -19, -8, -10, -20);
    c.bezierCurveTo(-5, -26, 2, -26, 8, -24);
    c.closePath();
    c.fill(); c.stroke();

    // warm ribbed belly patch
    c.fillStyle = bellyCol;
    c.beginPath();
    c.ellipse(7, 13, 8, 13, 0.15, -Math.PI * 0.6, Math.PI * 0.65);
    c.fill();
    c.strokeStyle = rgba(darkCol, 0.35);
    c.lineWidth = 1.6;
    for (var r = 0; r < 3; r++) {
      var ry = 6 + r * 6;
      c.beginPath(); c.moveTo(3, ry); c.lineTo(13, ry - 1); c.stroke();
    }

    // rosy cheek
    c.fillStyle = "rgba(255, 95, 135, 0.5)";
    circ(c, 12, -4, 4.2); c.fill();

    // big expressive eye
    c.fillStyle = "#fff";
    circ(c, 9, -12, 6.2); c.fill();
    c.strokeStyle = darkCol; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = "#1d1a2e";
    circ(c, 10.6, -12, 3.6); c.fill();
    c.fillStyle = "#fff";
    circ(c, 9.2, -13.8, 1.5); c.fill();

    // singing mouth / bubble note ring when singing
    if (singAmt > 0.08) {
      c.fillStyle = "#ff5f87";
      circ(c, 32, -0.5, 2.5 + singAmt * 2.5);
      c.fill();
      c.strokeStyle = rgba("#ffffff", singAmt * 0.85);
      c.lineWidth = 2;
      circ(c, 38 + (1 - singAmt) * 14, -2 - (1 - singAmt) * 10, 4 + (1 - singAmt) * 10);
      c.stroke();
    }
    c.restore();
  }

  /* ---------- Giant Singing Clam (one voice of the Harmony Choir) ---------- */
  function drawClam(c, x, y, r, deg, openAmt, glowAmt, t) {
    var col = COL[deg], br = BRIGHT[deg];
    var shellOuter = mix(col, "#ffffff", 0.35);
    var shellDark = mix(col, "#0a2540", 0.48);
    var shellInner = mix(col, "#fff6f0", 0.72);
    c.save();
    c.translate(x, y);

    // soft vertical bioluminescent light beam when chord blooms
    if (glowAmt > 0.02) {
      var beamH = r * (3.6 + glowAmt * 2.8);
      var grad = c.createLinearGradient(0, -r * 0.4, 0, -beamH);
      grad.addColorStop(0, rgba(br, 0.48 * glowAmt));
      grad.addColorStop(0.55, rgba(col, 0.20 * glowAmt));
      grad.addColorStop(1, rgba(br, 0));
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(-r * 0.65, -r * 0.2);
      c.lineTo(-r * 1.15, -beamH);
      c.lineTo(r * 1.15, -beamH);
      c.lineTo(r * 0.65, -r * 0.2);
      c.closePath();
      c.fill();
    }

    // soft shadow on seabed
    c.fillStyle = "rgba(4, 24, 48, 0.38)";
    c.beginPath();
    c.ellipse(0, r * 0.44, r * 0.95, r * 0.26, 0, 0, TAU);
    c.fill();

    // top shell lid (tilts back as openAmt increases)
    var lidLift = r * (0.28 + openAmt * 0.42);
    c.save();
    c.translate(0, -lidLift);
    c.fillStyle = shellOuter;
    c.strokeStyle = shellDark;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-r * 0.95, r * 0.16);
    for (var i = 0; i <= 4; i++) {
      var a = Math.PI + (i / 4) * Math.PI;
      var sx = Math.cos(a) * r * 0.95;
      var sy = Math.sin(a) * r * 0.68 + r * 0.16;
      if (i > 0) {
        var am = Math.PI + ((i - 0.5) / 4) * Math.PI;
        c.quadraticCurveTo(Math.cos(am) * r * 1.12, Math.sin(am) * r * 0.84 + r * 0.16, sx, sy);
      }
    }
    c.closePath();
    c.fill(); c.stroke();
    // shell ridges
    c.strokeStyle = rgba(shellDark, 0.28);
    c.lineWidth = 1.6;
    for (var k = -1; k <= 1; k++) {
      c.beginPath();
      c.moveTo(0, r * 0.14);
      c.lineTo(k * r * 0.48, -r * 0.44);
      c.stroke();
    }
    c.restore();

    // inner cozy cushion
    c.fillStyle = shellInner;
    c.beginPath();
    c.ellipse(0, r * 0.06, r * 0.82, r * 0.34, 0, 0, TAU);
    c.fill();

    // glowing singing pearl inside the clam!
    var pr = r * (0.44 + glowAmt * 0.09);
    var py = -r * (0.04 + openAmt * 0.14) + Math.sin(t * 3.5 + deg) * 1.8;
    if (glowAmt > 0.04) {
      var halo = c.createRadialGradient(0, py, pr * 0.3, 0, py, pr * 2.0);
      halo.addColorStop(0, rgba(br, 0.72 * glowAmt));
      halo.addColorStop(1, rgba(br, 0));
      c.fillStyle = halo;
      circ(c, 0, py, pr * 2.0); c.fill();
    }
    var pg = c.createRadialGradient(-pr * 0.32, py - pr * 0.32, pr * 0.1, 0, py, pr);
    pg.addColorStop(0, "#ffffff");
    pg.addColorStop(0.32, br);
    pg.addColorStop(1, col);
    c.fillStyle = pg;
    circ(c, 0, py, pr); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 2; c.stroke();

    // scale-degree number on the pearl
    c.fillStyle = "#fff";
    c.strokeStyle = "rgba(10, 26, 48, 0.55)";
    c.lineWidth = 3.2;
    c.font = "900 " + Math.round(pr * 1.12) + "px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.strokeText(DEGREES[deg], 0, py + 1);
    c.fillText(DEGREES[deg], 0, py + 1);

    // bottom shell lip (overlaps lower part of pearl for depth)
    c.fillStyle = shellOuter;
    c.strokeStyle = shellDark;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-r * 0.96, r * 0.1);
    c.quadraticCurveTo(0, r * 0.62, r * 0.96, r * 0.1);
    c.quadraticCurveTo(0, r * 0.36, -r * 0.96, r * 0.1);
    c.closePath();
    c.fill(); c.stroke();

    c.restore();
  }

  /* ---------- Melody Pearl Bubble on the Song Current ---------- */
  function drawPearlBubble(c, x, y, r, deg, isActive, isDone, pulse) {
    var col = COL[deg], br = BRIGHT[deg];
    c.save();
    c.translate(x, y);
    if (isActive) {
      // golden target ring + shimmering halo so toddler knows immediately what to tap
      var hr = r * (1.42 + Math.sin(pulse * 4.5) * 0.12);
      var hg = c.createRadialGradient(0, 0, r * 0.5, 0, 0, hr * 1.35);
      hg.addColorStop(0, rgba("#fff7b2", 0.72));
      hg.addColorStop(0.6, rgba(br, 0.32));
      hg.addColorStop(1, rgba(br, 0));
      c.fillStyle = hg;
      circ(c, 0, 0, hr * 1.35); c.fill();

      c.strokeStyle = "rgba(255, 250, 210, 0.92)";
      c.lineWidth = 3.2;
      c.setLineDash([7, 6]);
      c.lineDashOffset = -pulse * 18;
      circ(c, 0, 0, hr); c.stroke();
      c.setLineDash([]);
    }

    var alpha = isDone ? 0.32 : (isActive ? 1.0 : 0.82);
    c.globalAlpha = alpha;
    var g = c.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.12, 0, 0, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.28, br);
    g.addColorStop(0.86, col);
    g.addColorStop(1, mix(col, "#08294a", 0.35));
    c.fillStyle = g;
    circ(c, 0, 0, r); c.fill();

    // glossy bubble highlight
    c.fillStyle = "rgba(255,255,255,0.62)";
    c.beginPath();
    c.ellipse(-r * 0.32, -r * 0.35, r * 0.24, r * 0.13, -0.55, 0, TAU);
    c.fill();

    c.strokeStyle = isActive ? "#ffffff" : "rgba(255,255,255,0.65)";
    c.lineWidth = isActive ? 3 : 2;
    circ(c, 0, 0, r); c.stroke();

    // scale-degree number 1..7
    c.fillStyle = "#ffffff";
    c.strokeStyle = "rgba(10, 24, 46, 0.55)";
    c.lineWidth = 3.5;
    c.font = "900 " + Math.round(r * 0.96) + "px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.strokeText(DEGREES[deg], 0, 1);
    c.fillText(DEGREES[deg], 0, 1);
    c.restore();
  }

  /* ---------- Small rainbow fish for finale celebration ---------- */
  function drawFish(c, f) {
    c.save();
    c.translate(f.x, f.y);
    if (f.vx < 0) c.scale(-1, 1);
    c.fillStyle = f.col;
    c.beginPath();
    c.ellipse(0, 0, f.s * 1.15, f.s * 0.65, 0, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(-f.s * 0.9, 0);
    c.lineTo(-f.s * 1.75, -f.s * 0.62);
    c.lineTo(-f.s * 1.75, f.s * 0.62);
    c.closePath();
    c.fill();
    c.fillStyle = "#fff";
    circ(c, f.s * 0.45, -f.s * 0.12, f.s * 0.22); c.fill();
    c.fillStyle = "#142038";
    circ(c, f.s * 0.52, -f.s * 0.12, f.s * 0.12); c.fill();
    c.restore();
  }

  function create(canvas, cb) {
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1, raf = 0, running = false, lastTs = 0, t = 0;

    var songIdx = 0;
    var stepIdx = 0;         // next melody note waiting for Blue to tap
    var activeChord = "C";   // currently glowing chord on the Harmony Reef
    var chordBloom = 0;      // 0..1 glow/open intensity of clams
    var clamGlows = [0, 0, 0, 0];
    var singAmt = 0;         // Lulu singing animation decay
    var luluCol = COL[0];

    // Lulu smooth position
    var luluX = 120, luluY = 200, luluTargetX = 120, luluTargetY = 200;

    // Finale ("Chorus Swim" auto-replay on the 96 BPM beat)
    var mode = "play";       // "play" | "chorus" | "auto" (Play button)
    var autoPlays = 0;
    var chorusIdx = 0;
    var chorusNextBeat = 0;
    var chorusDoneAt = 0;
    var songsFinished = 0;
    var taps = 0;
    var chordsPlayed = 0;

    // Particles, bubbles, fish
    var ambBubbles = [];
    var popRings = [];
    var sparkles = [];
    var fish = [];

    // Hitboxes for top pills and clams (recomputed on draw/resize)
    var ui = { nextBtn: null, chorusBtn: null, reefY: 0, clams: [] };

    function seedAmbient() {
      ambBubbles = [];
      for (var i = 0; i < 24; i++) {
        ambBubbles.push({
          x: Math.random(),
          y: Math.random(),
          r: 2.5 + Math.random() * 6,
          sp: 0.03 + Math.random() * 0.05,
          ph: Math.random() * TAU
        });
      }
    }

    function spawnPop(x, y, deg) {
      var col = BRIGHT[deg];
      popRings.push({ x: x, y: y, r: 16, maxR: 88, a: 1, col: col });
      for (var i = 0; i < 12; i++) {
        var ang = (i / 12) * TAU + Math.random() * 0.3;
        var sp = 55 + Math.random() * 95;
        sparkles.push({
          x: x, y: y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 25,
          r: 3.5 + Math.random() * 4.5,
          a: 1,
          col: i % 3 === 0 ? "#ffffff" : col
        });
      }
    }

    function spawnFishSchool() {
      fish = [];
      for (var i = 0; i < 16; i++) {
        var dir = i % 2 === 0 ? 1 : -1;
        fish.push({
          x: dir > 0 ? -30 - Math.random() * 140 : W + 30 + Math.random() * 140,
          y: H * (0.2 + Math.random() * 0.45),
          vx: dir * (110 + Math.random() * 90),
          s: 10 + Math.random() * 8,
          col: BRIGHT[i % 7],
          ph: Math.random() * TAU
        });
      }
    }

    function curSong() { return SONGS[songIdx]; }

    function layoutMetrics() {
      var compact = H < 460;
      var topPad = compact ? 58 : 74;
      var reefH = clamp(H * (compact ? 0.30 : 0.28), 112, 220);
      var waterTop = topPad + 14;
      var waterBot = H - reefH - 18;
      return { compact: compact, topPad: topPad, reefH: reefH, waterTop: waterTop, waterBot: waterBot };
    }

    function bubblePos(relIdx, deg) {
      var m = layoutMetrics();
      var waterH = Math.max(80, m.waterBot - m.waterTop);
      // Higher degree (0..6) floats higher in the water!
      var normPitch = 1 - (deg / 6);
      var yBase = m.waterTop + 26 + normPitch * (waterH - 52);
      var activeX = W * (W < 520 ? 0.34 : 0.30);
      var spacing = clamp(W * 0.16, 72, 130);
      var x = activeX + relIdx * spacing;
      return { x: x, y: yBase };
    }

    function resetSong(idx) {
      songIdx = (idx + SONGS.length) % SONGS.length;
      stepIdx = 0;
      mode = "play";
      var first = curSong().steps[0];
      activeChord = first.ch;
      chordBloom = 0.35;
      luluCol = COL[first.d];
      var p = bubblePos(0, first.d);
      luluTargetX = Math.max(54, p.x - (W < 520 ? 64 : 84));
      luluTargetY = p.y;
      luluX = luluTargetX;
      luluY = luluTargetY;
    }

    function bloomChord(chKey, beatIdx) {
      activeChord = chKey;
      chordBloom = 1.0;
      var ch = CHORDS[chKey] || CHORDS.C;
      for (var i = 0; i < 4; i++) clamGlows[i] = i < ch.degs.length ? 1.0 : 0;
      chordsPlayed += 1;
      if (cb && cb.onHarmony) cb.onHarmony(ch.degs, chKey, beatIdx);
    }

    function startChorusSwim(auto) {
      mode = auto ? "auto" : "chorus";
      chorusIdx = 0;
      songsFinished += 1;
      spawnFishSchool();
      if (!auto && cb && cb.onFinale) cb.onFinale(curSong().id);
      var clk = cb && cb.clock ? cb.clock() : null;
      if (clk) {
        var curEighth = Math.ceil((clk.now - clk.t0) / clk.step);
        chorusNextBeat = curEighth + (auto ? 1 : 3); // small breath after cheer
      } else {
        chorusNextBeat = 0;
      }
      chorusDoneAt = 0;
    }

    function triggerStep(st, isAuto, beatIdx) {
      singAmt = 1.0;
      luluCol = COL[st.d];
      var p = bubblePos(0, st.d);
      spawnPop(p.x, p.y, st.d);
      var shouldHarmony = !!st.h || st.ch !== activeChord || stepIdx === 0;
      if (shouldHarmony) {
        bloomChord(st.ch, beatIdx);
      } else {
        chordBloom = Math.max(chordBloom, 0.55);
      }
      if (cb && cb.onMelody) cb.onMelody(st.d, beatIdx, isAuto ? (mode === "auto" ? "autoplay" : "chorus") : "tap");
    }

    function advanceMelody() {
      if (mode === "auto") return;   // a play-through runs on its own
      if (mode === "chorus") {
        // Toddler tapped during finale replay -> jump right into the next song immediately!
        resetSong(songIdx + 1);
        return;
      }
      var song = curSong();
      var st = song.steps[stepIdx];
      taps += 1;
      triggerStep(st, false, null);
      stepIdx += 1;
      if (stepIdx >= song.steps.length) {
        startChorusSwim();
      } else {
        var nxt = song.steps[stepIdx];
        var np = bubblePos(0, nxt.d);
        luluTargetX = Math.max(54, np.x - (W < 520 ? 64 : 84));
        luluTargetY = np.y;
      }
    }

    function hitRect(r, x, y) {
      return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    }

    function haltSound() { if (cb && cb.onStop) cb.onStop(); }
    function stopAuto() {
      if (mode !== "auto") return;
      var song = curSong();
      haltSound();
      var done = chorusIdx;          // notes already sung by the play-through
      mode = "play";
      // continue by tapping from where the play-through stopped
      stepIdx = Math.min(done, song.steps.length);
      if (stepIdx >= song.steps.length) stepIdx = 0;
      var st = song.steps[stepIdx];
      var p = bubblePos(0, st.d);
      luluTargetX = Math.max(54, p.x - (W < 520 ? 64 : 84));
      luluTargetY = p.y;
      activeChord = stepIdx === 0 ? song.steps[0].ch : song.steps[stepIdx - 1].ch;
      chorusIdx = 0;
      chorusDoneAt = 0;
    }
    function toggleAuto() {
      if (mode === "auto") { stopAuto(); return; }
      var idx = songIdx;
      resetSong(idx);                // always play the chosen song from its beginning
      autoPlays += 1;
      startChorusSwim(true);
    }

    function down(x, y) {
      // Play / Stop button: plays the current song all the way through on the shared beat
      if (hitRect(ui.playBtn, x, y)) {
        toggleAuto();
        return;
      }
      if (hitRect(ui.nextBtn, x, y)) {
        if (mode === "auto") haltSound();
        resetSong(songIdx + 1);   // switching songs also stops any play-through
        bloomChord(curSong().steps[0].ch, null);
        return;
      }
      if (mode === "chorus" && hitRect(ui.chorusBtn, x, y)) {
        resetSong(songIdx);   // during the finale swim, the old Chorus button spot stops it
        return;
      }
      // Tapping directly on the Harmony Reef clams at the bottom blooms the chord on demand!
      if (y >= ui.reefY && mode === "play") {
        bloomChord(activeChord, null);
        var ch = CHORDS[activeChord] || CHORDS.C;
        for (var i = 0; i < ui.clams.length && i < ch.degs.length; i++) {
          spawnPop(ui.clams[i].x, ui.clams[i].y - ui.clams[i].r * 0.25, ch.degs[i]);
        }
        return;
      }
      // Tap anywhere else in the sunlit water -> immediately advance melody + harmony!
      advanceMelody();
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var song = curSong();
      var st = song.steps[Math.min(stepIdx, song.steps.length - 1)];
      var p = bubblePos(0, st.d);
      luluTargetX = Math.max(54, p.x - (W < 520 ? 64 : 84));
      luluTargetY = p.y;
    }

    function updateChorus(dt) {
      if (mode !== "chorus" && mode !== "auto") return;
      var auto = mode === "auto";
      var song = curSong();
      var clk = cb && cb.clock ? cb.clock() : null;
      if (!clk) return;
      var nowEighth = (clk.now - clk.t0) / clk.step;
      if (chorusIdx < song.steps.length) {
        if (nowEighth >= chorusNextBeat - 0.15) {
          var st = song.steps[chorusIdx];
          stepIdx = chorusIdx;
          var p = bubblePos(0, st.d);
          luluTargetX = Math.max(54, p.x - (W < 520 ? 64 : 84));
          luluTargetY = p.y;
          triggerStep(st, true, chorusNextBeat);
          chorusNextBeat += Math.max(1, st.b);
          chorusIdx += 1;
          if (chorusIdx >= song.steps.length) {
            chorusDoneAt = clk.now + 1.6;
          }
        }
      } else if (chorusDoneAt && clk.now >= chorusDoneAt) {
        if (auto) resetSong(songIdx);   // play-through finished: stay on this song
        else resetSong(songIdx + 1);
      }
    }

    function update(dt) {
      t += dt;
      singAmt = Math.max(0, singAmt - dt * 2.2);
      chordBloom = Math.max(0.22, chordBloom - dt * 0.55);
      for (var i = 0; i < 4; i++) clamGlows[i] = Math.max(0.18, clamGlows[i] - dt * 0.6);

      // Lulu glides smoothly toward her target
      var k = 1 - Math.exp(-dt * 9);
      luluX += (luluTargetX - luluX) * k;
      luluY += (luluTargetY - luluY) * k;

      // Ambient bubbles
      for (var b = 0; b < ambBubbles.length; b++) {
        var ab = ambBubbles[b];
        ab.y -= ab.sp * dt;
        if (ab.y < -0.05) { ab.y = 1.05; ab.x = Math.random(); }
      }
      // Pop rings
      for (var p = popRings.length - 1; p >= 0; p--) {
        var pr = popRings[p];
        pr.r += dt * 165;
        pr.a -= dt * 2.1;
        if (pr.a <= 0) popRings.splice(p, 1);
      }
      // Sparkles
      for (var s = sparkles.length - 1; s >= 0; s--) {
        var sp = sparkles[s];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 60 * dt;
        sp.a -= dt * 1.7;
        if (sp.a <= 0) sparkles.splice(s, 1);
      }
      // Rainbow finale fish
      for (var f = fish.length - 1; f >= 0; f--) {
        var fi = fish[f];
        fi.x += fi.vx * dt;
        fi.y += Math.sin(t * 4 + fi.ph) * 18 * dt;
        if ((fi.vx > 0 && fi.x > W + 80) || (fi.vx < 0 && fi.x < -80)) fish.splice(f, 1);
      }

      updateChorus(dt);
    }

    function drawBackground(m) {
      // Sunlit ocean gradient
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#24bddb");
      bg.addColorStop(0.36, "#1082b0");
      bg.addColorStop(0.75, "#0a4c7d");
      bg.addColorStop(1, "#072c52");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Rippling sunlit surface glow at top
      var surf = ctx.createLinearGradient(0, 0, 0, 56);
      surf.addColorStop(0, "rgba(215, 252, 255, 0.55)");
      surf.addColorStop(1, "rgba(215, 252, 255, 0)");
      ctx.fillStyle = surf;
      ctx.fillRect(0, 0, W, 56);

      // Volumetric swaying caustic sunbeams
      ctx.save();
      for (var i = 0; i < 5; i++) {
        var bx = W * (0.12 + i * 0.2) + Math.sin(t * 0.6 + i * 1.4) * 28;
        var bw = W * (0.07 + (i % 2) * 0.035);
        var sg = ctx.createLinearGradient(bx, 0, bx + 40, H * 0.8);
        sg.addColorStop(0, "rgba(220, 255, 255, 0.16)");
        sg.addColorStop(0.65, "rgba(160, 240, 255, 0.06)");
        sg.addColorStop(1, "rgba(160, 240, 255, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(bx - bw * 0.5, 0);
        ctx.lineTo(bx + bw * 0.5, 0);
        ctx.lineTo(bx + bw * 1.6, H * 0.85);
        ctx.lineTo(bx - bw * 0.2, H * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Parallax swaying kelp silhouettes on left & right edges
      var kelpSpots = [0.05, 0.11, 0.89, 0.95];
      for (var k = 0; k < kelpSpots.length; k++) {
        var kx = W * kelpSpots[k];
        var kh = H * (0.28 + (k % 2) * 0.1);
        ctx.strokeStyle = "rgba(8, 72, 92, 0.45)";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(kx, H - m.reefH * 0.4);
        ctx.bezierCurveTo(
          kx + Math.sin(t * 1.4 + k) * 18, H - m.reefH * 0.4 - kh * 0.4,
          kx - Math.sin(t * 1.4 + k + 1) * 20, H - m.reefH * 0.4 - kh * 0.75,
          kx + Math.sin(t * 1.4 + k + 2) * 14, H - m.reefH * 0.4 - kh
        );
        ctx.stroke();
      }

      // Ambient rising bubbles
      ctx.strokeStyle = "rgba(220, 252, 255, 0.35)";
      ctx.lineWidth = 1.4;
      for (var b = 0; b < ambBubbles.length; b++) {
        var ab = ambBubbles[b];
        var ax = ab.x * W + Math.sin(t * 1.5 + ab.ph) * 8;
        var ay = ab.y * H;
        circ(ctx, ax, ay, ab.r); ctx.stroke();
      }
    }

    function drawSongCurrent(m) {
      var song = curSong();
      var baseIdx = Math.min(stepIdx, song.steps.length - 1);
      var visible = [];
      for (var rel = -1; rel <= 4; rel++) {
        var idx = baseIdx + rel;
        if (idx < 0 || idx >= song.steps.length) continue;
        var st = song.steps[idx];
        var p = bubblePos(rel, st.d);
        p.y += Math.sin(t * 2.6 + idx * 0.9) * 5;
        visible.push({ idx: idx, rel: rel, st: st, x: p.x, y: p.y });
      }

      // Shimmering current ribbon connecting the melody pearls
      if (visible.length >= 2) {
        ctx.save();
        ctx.strokeStyle = "rgba(195, 248, 255, 0.34)";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(visible[0].x, visible[0].y);
        for (var i = 1; i < visible.length; i++) {
          var prev = visible[i - 1], cur = visible[i];
          var mx = (prev.x + cur.x) * 0.5;
          ctx.bezierCurveTo(mx, prev.y, mx, cur.y, cur.x, cur.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw Melody Pearl Bubbles
      var bigR = clamp(Math.min(W, H) * 0.075, 28, 44);
      var smallR = bigR * 0.72;
      for (var j = 0; j < visible.length; j++) {
        var v = visible[j];
        var isActive = (v.rel === 0 && mode === "play") || (v.rel === 0 && (mode === "chorus" || mode === "auto"));
        var isDone = v.rel < 0;
        drawPearlBubble(ctx, v.x, v.y, isActive ? bigR : smallR, v.st.d, isActive, isDone, t);
      }

      // Draw Lulu the Singing Seahorse right beside the active bubble
      var sc = clamp(Math.min(W, H) / 480, 0.78, 1.32);
      var bob = Math.sin(t * 3.2) * 6;
      drawSeahorse(ctx, luluX, luluY + bob, sc, t, singAmt, luluCol);
    }

    function drawHarmonyReef(m) {
      var reefTop = H - m.reefH;
      ui.reefY = reefTop;

      // Gently curving warm sandy seabed
      var sand = ctx.createLinearGradient(0, reefTop, 0, H);
      sand.addColorStop(0, "#f2d194");
      sand.addColorStop(0.45, "#dcae68");
      sand.addColorStop(1, "#b58143");
      ctx.fillStyle = sand;
      ctx.beginPath();
      ctx.moveTo(0, reefTop + 26);
      ctx.quadraticCurveTo(W * 0.25, reefTop - 6, W * 0.5, reefTop + 14);
      ctx.quadraticCurveTo(W * 0.75, reefTop + 32, W, reefTop + 8);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Soft seabed highlight line
      ctx.strokeStyle = "rgba(255, 245, 215, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, reefTop + 26);
      ctx.quadraticCurveTo(W * 0.25, reefTop - 6, W * 0.5, reefTop + 14);
      ctx.quadraticCurveTo(W * 0.75, reefTop + 32, W, reefTop + 8);
      ctx.stroke();

      // Current Harmony Chord Badge tucked cleanly above the clams
      var ch = CHORDS[activeChord] || CHORDS.C;
      var badgeW = clamp(W * 0.44, 152, 224);
      var badgeH = m.compact ? 26 : 30;
      var badgeX = (W - badgeW) * 0.5;
      var badgeY = reefTop - badgeH * (m.compact ? 0.92 : 0.72);
      ctx.fillStyle = "rgba(8, 44, 80, 0.72)";
      rr(ctx, badgeX, badgeY, badgeW, badgeH, badgeH * 0.5); ctx.fill();
      ctx.strokeStyle = rgba(ch.tint, 0.85);
      ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 " + (m.compact ? 13 : 15) + "px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Chord: " + ch.label, W * 0.5, badgeY + badgeH * 0.52);

      // Giant Singing Clams (one per voice of the active chord)
      var count = ch.degs.length;
      var maxSpan = Math.min(W * 0.86, count * 165);
      var startX = (W - maxSpan) * 0.5 + maxSpan / (count * 2);
      var stepX = maxSpan / count;
      var clamR = clamp(Math.min(stepX * 0.42, m.reefH * (m.compact ? 0.36 : 0.42)), 26, 56);
      var clamY = H - m.reefH * (m.compact ? 0.34 : 0.42);

      ui.clams = [];
      for (var i = 0; i < count; i++) {
        var cx = startX + i * stepX;
        var cy = clamY + (i % 2 === 0 ? 4 : -4);
        ui.clams.push({ x: cx, y: cy, r: clamR });
        drawClam(ctx, cx, cy, clamR, ch.degs[i], chordBloom, clamGlows[i] || chordBloom, t);
      }
    }

    function drawTopHud(m) {
      var song = curSong();
      var pad = m.compact ? 10 : 14;
      var leftSafe = 68; // keeps top-left exit button completely clear!
      var pillH = m.compact ? 36 : 42;
      var y = pad;

      // Right-side controls: big round Play / Stop button + Next Song button
      var nextW = m.compact ? 82 : 96;
      var playD = m.compact ? 52 : 58;
      var gap = 8;
      var nextX = W - pad - nextW;
      var playX = nextX - gap - playD;
      var chorusX = playX; // title pill ends before the Play button

      // Song title pill (fits cleanly between leftSafe and chorusX)
      var titleX = leftSafe;
      var titleW = Math.max(110, chorusX - gap - titleX);
      ctx.fillStyle = "rgba(7, 46, 84, 0.56)";
      rr(ctx, titleX, y, titleW, pillH, pillH * 0.5); ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.6; ctx.stroke();

      // Song name + mini progress bar inside title pill
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 " + (m.compact ? 14 : 16) + "px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var label = mode === "chorus" ? ("Chorus: " + song.title) : song.title;
      ctx.fillText(label, titleX + titleW * 0.5, y + pillH * 0.42);

      // Pearl progress bar tucked inside bottom of title pill
      var progW = Math.max(50, titleW - 36);
      var progX = titleX + (titleW - progW) * 0.5;
      var progY = y + pillH - 8;
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      rr(ctx, progX, progY, progW, 4, 2); ctx.fill();
      var frac = clamp(stepIdx / Math.max(1, song.steps.length), 0, 1);
      ctx.fillStyle = "#ffe86b";
      rr(ctx, progX, progY, Math.max(6, progW * frac), 4, 2); ctx.fill();

      // Big round Play / Stop button right beside the song title / next-song picker
      var pcy = y + pillH * 0.5, pcx = playX + playD / 2;
      ui.playBtn = { x: playX, y: pcy - playD / 2, w: playD, h: playD };
      ui.chorusBtn = ui.playBtn;
      var isAuto = mode === "auto";
      ctx.save();
      var pgl = ctx.createRadialGradient(pcx, pcy, playD * 0.3, pcx, pcy, playD * 0.85);
      pgl.addColorStop(0, isAuto ? "rgba(255, 120, 150, 0.55)" : "rgba(150, 240, 255, 0.55)");
      pgl.addColorStop(1, "rgba(150, 240, 255, 0)");
      ctx.fillStyle = pgl; ctx.beginPath(); ctx.arc(pcx, pcy, playD * 0.85, 0, Math.PI * 2); ctx.fill();
      var pg = ctx.createRadialGradient(pcx - playD * 0.15, pcy - playD * 0.2, playD * 0.05, pcx, pcy, playD * 0.5);
      if (isAuto) { pg.addColorStop(0, "#ff8aa6"); pg.addColorStop(1, "#c8263a"); }
      else { pg.addColorStop(0, "#fff3b8"); pg.addColorStop(1, "#f2b33a"); }
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(pcx, pcy, playD * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
      if (isAuto) {
        ctx.fillStyle = "#fff8ec";
        rr(ctx, pcx - playD * 0.17, pcy - playD * 0.17, playD * 0.34, playD * 0.34, playD * 0.06); ctx.fill();
      } else {
        ctx.fillStyle = "#083b66";
        ctx.beginPath();
        ctx.moveTo(pcx - playD * 0.13, pcy - playD * 0.21);
        ctx.lineTo(pcx + playD * 0.22, pcy);
        ctx.lineTo(pcx - playD * 0.13, pcy + playD * 0.21);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Next song button
      ui.nextBtn = { x: nextX, y: y, w: nextW, h: pillH };
      ctx.fillStyle = "rgba(7, 46, 84, 0.56)";
      rr(ctx, nextX, y, nextW, pillH, pillH * 0.5); ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 " + (m.compact ? 13 : 14) + "px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Song " + (songIdx + 1) + "/" + SONGS.length + " ›", nextX + nextW * 0.5, y + pillH * 0.52);
    }

    function drawFx() {
      // Rainbow finale fish
      for (var f = 0; f < fish.length; f++) drawFish(ctx, fish[f]);

      // Pop rings
      for (var p = 0; p < popRings.length; p++) {
        var pr = popRings[p];
        ctx.strokeStyle = rgba(pr.col, clamp(pr.a, 0, 1));
        ctx.lineWidth = 3.5;
        circ(ctx, pr.x, pr.y, pr.r); ctx.stroke();
      }
      // Sparkles
      for (var s = 0; s < sparkles.length; s++) {
        var sp = sparkles[s];
        ctx.fillStyle = rgba(sp.col, clamp(sp.a, 0, 1));
        circ(ctx, sp.x, sp.y, sp.r); ctx.fill();
      }
    }

    function draw() {
      var m = layoutMetrics();
      drawBackground(m);
      drawHarmonyReef(m);
      drawSongCurrent(m);
      drawFx();
      drawTopHud(m);
    }

    function loop(ts) {
      if (!running) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;
      running = true;
      lastTs = 0;
      seedAmbient();
      resize();
      raf = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    function reset() {
      taps = 0;
      chordsPlayed = 0;
      songsFinished = 0;
      popRings = [];
      sparkles = [];
      fish = [];
      resetSong(0);
    }

    function state() {
      var song = curSong();
      return {
        songId: song.id,
        songTitle: song.title,
        songIdx: songIdx,
        stepIdx: stepIdx,
        totalSteps: song.steps.length,
        activeChord: activeChord,
        mode: mode,
        autoPlaying: mode === "auto",
        autoPlays: autoPlays,
        playButton: ui.playBtn ? { x: Math.round(ui.playBtn.x), y: Math.round(ui.playBtn.y), w: Math.round(ui.playBtn.w), h: Math.round(ui.playBtn.h) } : null,
        nextButton: ui.nextBtn ? { x: Math.round(ui.nextBtn.x), y: Math.round(ui.nextBtn.y), w: Math.round(ui.nextBtn.w), h: Math.round(ui.nextBtn.h) } : null,
        taps: taps,
        chordsPlayed: chordsPlayed,
        songsFinished: songsFinished
      };
    }

    return {
      start: start, stop: stop, reset: reset, resize: resize, down: down,
      advance: advanceMelody,
      nextSong: function () { if (mode === "auto") haltSound(); resetSong(songIdx + 1); },
      togglePlay: toggleAuto,
      bloom: function () { bloomChord(activeChord, null); },
      state: state
    };
  }

  /* ---------- Mode-picker card preview canvas ---------- */
  function preview(canvas) {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    var W = Math.max(120, r.width || 240), H = Math.max(60, r.height || 84);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#24bddb");
    bg.addColorStop(0.68, "#0b5e8f");
    bg.addColorStop(1, "#07345e");
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // sunbeams
    c.fillStyle = "rgba(220,255,255,0.16)";
    c.beginPath(); c.moveTo(W * 0.18, 0); c.lineTo(W * 0.28, 0); c.lineTo(W * 0.36, H); c.lineTo(W * 0.16, H); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(W * 0.62, 0); c.lineTo(W * 0.72, 0); c.lineTo(W * 0.80, H); c.lineTo(W * 0.60, H); c.closePath(); c.fill();

    // sandy floor
    c.fillStyle = "#e6bf7c";
    c.beginPath(); c.moveTo(0, H * 0.78); c.quadraticCurveTo(W * 0.5, H * 0.68, W, H * 0.78); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();

    // 3 mini harmony clams (1-3-5)
    var degs = [0, 2, 4];
    for (var i = 0; i < 3; i++) {
      drawClam(c, W * (0.28 + i * 0.22), H * 0.80, 15, degs[i], 0.85, 0.85, 1.2);
    }

    // Lulu + 3 melody bubbles
    drawSeahorse(c, W * 0.18, H * 0.42, 0.56, 1.0, 0.7, COL[4]);
    drawPearlBubble(c, W * 0.40, H * 0.34, 13, 4, true, false, 1.0);
    drawPearlBubble(c, W * 0.60, H * 0.26, 10, 5, false, false, 1.0);
    drawPearlBubble(c, W * 0.78, H * 0.38, 10, 4, false, false, 1.0);
  }

  window.CoralChorus = { create: create, preview: preview, SONGS: SONGS, CHORDS: CHORDS };
})();
