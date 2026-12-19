/* Kite Harmony Festival (31st mode): a breezy sunset kite festival on a flower hill
   where Blue plays 6 public-domain songs with BOTH melody AND warm multi-note harmony
   chords using ONLY jj's real C4..B4 recordings.
   - Across the sunset sky floats a Song Breeze of diamond Melody Kites (height = pitch,
     numbered 1..7) with fluttering ribbon tails.
   - On the hill in the foreground sits Kiko the little fox kite-flyer holding a big round
     Harmony Pinwheel of 3 or 4 coloured blades, each blade one note of the current chord
     (e.g. C 1-3-5, F 4-6-1, G7 5-7-2-4, Am 6-1-3, Dm 2-4-6).
   - Tap ANYWHERE on the sky, hill or kites: the breeze carries the next Melody Kite to the
     front, it sings its melody note, AND on chord changes / strong beats the Harmony Pinwheel
     whirls and releases all its chord notes sample-synced underneath as glowing chord bubbles!
   - Tap directly on the Harmony Pinwheel anytime to spin and hear the current chord on its own.
   - Tap the top-right festival pennant to switch songs anytime.
   - Reach the Festival Tent at the end of a song: a cheer plays (audio/cheers/), confetti
     bursts, and a Sunset Kite Parade replays the full song in tempo on the shared 96 BPM beat
     (melody + harmony chords together), then drifts into the next song!
   Only drawing, animation, hit-testing and timing live here; app.js plays all audio. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var DARK = ["#a32018", "#b35c0a", "#b89506", "#397020", "#0e6e69", "#243599", "#942364"];
  var LIGHT = ["#ff8d82", "#ffc078", "#ffec85", "#9be374", "#66ebe4", "#8f9eff", "#ff96d3"];
  var DEGREES = ["1", "2", "3", "4", "5", "6", "7"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;

  /* Diatonic chord dictionary — every voice is a scale degree 0..6 (C4..B4).
     Labeled with scale-degree numbers (1-3-5, etc.) per jj's preference. */
  var CHORDS = {
    C:  { name: "C",  label: "C  (1-3-5)",   degs: [0, 2, 4],    tint: "#f7c96b" },
    Dm: { name: "Dm", label: "Dm (2-4-6)",   degs: [1, 3, 5],    tint: "#ffa95e" },
    Em: { name: "Em", label: "Em (3-5-7)",   degs: [2, 4, 6],    tint: "#f7e06b" },
    F:  { name: "F",  label: "F  (4-6-1)",   degs: [3, 5, 0],    tint: "#8cd96c" },
    G:  { name: "G",  label: "G  (5-7-2)",   degs: [4, 6, 1],    tint: "#58d4cf" },
    G7: { name: "G7", label: "G7 (5-7-2-4)", degs: [4, 6, 1, 3], tint: "#f285c4" },
    Am: { name: "Am", label: "Am (6-1-3)",   degs: [5, 0, 2],    tint: "#8e9dff" }
  };

  /* Six 100% public-domain songs, none used in Coral Chorus (29) or Choo-Choo Chords (30),
     and, per jj's rule "always use new songs don't repeat songs across modes", never used in
     ANY earlier Pitch Friends mode (checked across js/ and modes-log.md). Every melody note is
     strictly in 0..6 (C4..B4; ranges checked against published letter-note sheets), paired with
     harmony changes.
     Each step: { d: degree 0..6, ch: chord key, b: duration in 8ths (2=quarter), h?: 1 to bloom chord }. */
  var SONGS = [
    {
      id: "popweasel",
      title: "Pop Goes the Weasel",
      steps: [
        { d: 0, ch: "C",   b: 1, h: 1 }, { d: 0, ch: "C",   b: 1 }, { d: 1, ch: "G7",  b: 1, h: 1 }, { d: 1, ch: "G7",  b: 1 },
        { d: 2, ch: "C",   b: 1, h: 1 }, { d: 4, ch: "C",   b: 1 }, { d: 2, ch: "C",   b: 1 }, { d: 0, ch: "C",   b: 1 },
        { d: 0, ch: "C",   b: 1 }, { d: 0, ch: "C",   b: 1 }, { d: 0, ch: "G7",  b: 1, h: 1 }, { d: 1, ch: "G7",  b: 1 },
        { d: 1, ch: "G7",  b: 1 }, { d: 2, ch: "C",   b: 1, h: 1 }, { d: 0, ch: "C",   b: 3 }, { d: 0, ch: "C",   b: 1 },
        { d: 0, ch: "C",   b: 1 }, { d: 1, ch: "G7",  b: 1, h: 1 }, { d: 1, ch: "G7",  b: 1 }, { d: 2, ch: "C",   b: 1, h: 1 },
        { d: 4, ch: "C",   b: 1 }, { d: 2, ch: "C",   b: 1 }, { d: 0, ch: "C",   b: 1 }, { d: 5, ch: "F",   b: 2, h: 1 },
        { d: 1, ch: "G7",  b: 1, h: 1 }, { d: 3, ch: "G7",  b: 1 }, { d: 2, ch: "C",   b: 2, h: 1 }, { d: 0, ch: "C",   b: 2 }
      ]
    },
    {
      id: "michael",
      title: "Michael Row the Boat",
      steps: [
        { d: 0, ch: "C",   b: 2, h: 1 }, { d: 2, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 },
        { d: 4, ch: "C",   b: 2 }, { d: 5, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 4 }, { d: 2, ch: "Am",  b: 2, h: 1 },
        { d: 4, ch: "Am",  b: 2 }, { d: 5, ch: "Am",  b: 2 }, { d: 4, ch: "Am",  b: 4 }, { d: 2, ch: "C",   b: 2, h: 1 },
        { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 3, ch: "C",   b: 2 },
        { d: 2, ch: "C",   b: 2 }, { d: 1, ch: "C",   b: 4 }, { d: 0, ch: "G7",  b: 2, h: 1 }, { d: 1, ch: "G7",  b: 2 },
        { d: 2, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 2 }, { d: 0, ch: "G7",  b: 4 }
      ]
    },
    {
      id: "lavenders",
      title: "Lavender's Blue",
      steps: [
        { d: 0, ch: "C",   b: 2, h: 1 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 },
        { d: 3, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 1, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 },
        { d: 0, ch: "F",   b: 2, h: 1 }, { d: 5, ch: "F",   b: 2 }, { d: 5, ch: "F",   b: 2 }, { d: 5, ch: "F",   b: 6 },
        { d: 0, ch: "C",   b: 2, h: 1 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 },
        { d: 3, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 1, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 },
        { d: 3, ch: "G7",  b: 2, h: 1 }, { d: 2, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 2 }, { d: 0, ch: "G7",  b: 6 }
      ]
    },
    {
      id: "merrily",
      title: "Merrily We Roll Along",
      steps: [
        { d: 2, ch: "C",   b: 2, h: 1 }, { d: 1, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 }, { d: 1, ch: "C",   b: 2 },
        { d: 2, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 4 }, { d: 1, ch: "G7",  b: 2, h: 1 },
        { d: 1, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 4 }, { d: 2, ch: "C",   b: 2, h: 1 }, { d: 4, ch: "C",   b: 2 },
        { d: 4, ch: "C",   b: 4 }, { d: 2, ch: "C",   b: 2, h: 1 }, { d: 1, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 },
        { d: 1, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 4 },
        { d: 2, ch: "G7",  b: 2, h: 1 }, { d: 1, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 2 }, { d: 2, ch: "G7",  b: 2 },
        { d: 1, ch: "G7",  b: 2 }, { d: 0, ch: "G7",  b: 4 }
      ]
    },
    {
      id: "rainrain",
      title: "Rain Rain Go Away",
      steps: [
        { d: 4, ch: "C",   b: 2, h: 1 }, { d: 2, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 },
        { d: 2, ch: "C",   b: 4 }, { d: 4, ch: "C",   b: 2, h: 1 }, { d: 4, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 },
        { d: 5, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 4 },
        { d: 3, ch: "G7",  b: 2, h: 1 }, { d: 3, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 2 },
        { d: 3, ch: "G7",  b: 2 }, { d: 3, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 4 }, { d: 4, ch: "C",   b: 2, h: 1 },
        { d: 3, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 }, { d: 1, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2 },
        { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 4 }
      ]
    },
    {
      id: "fiddledee",
      title: "Fiddle-De-Dee",
      steps: [
        { d: 2, ch: "C",   b: 2, h: 1 }, { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 },
        { d: 2, ch: "C",   b: 2, h: 1 }, { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 },
        { d: 0, ch: "G7",  b: 2, h: 1 }, { d: 1, ch: "G7",  b: 2 }, { d: 1, ch: "G7",  b: 2 }, { d: 4, ch: "G7",  b: 2 },
        { d: 4, ch: "G7",  b: 2 }, { d: 4, ch: "G7",  b: 2 }, { d: 2, ch: "G7",  b: 2 }, { d: 0, ch: "G7",  b: 2 },
        { d: 0, ch: "G7",  b: 2 }, { d: 0, ch: "F",   b: 2, h: 1 }, { d: 5, ch: "F",   b: 2 }, { d: 5, ch: "F",   b: 2 },
        { d: 5, ch: "F",   b: 2 }, { d: 5, ch: "F",   b: 2 }, { d: 5, ch: "C",   b: 2, h: 1 }, { d: 5, ch: "C",   b: 2 },
        { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "C",   b: 2 }, { d: 4, ch: "G7",  b: 2, h: 1 }, { d: 3, ch: "G7",  b: 2 },
        { d: 3, ch: "G7",  b: 2 }, { d: 3, ch: "G7",  b: 2 }, { d: 3, ch: "G7",  b: 2 }, { d: 3, ch: "C",   b: 2, h: 1 },
        { d: 2, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 4 }, { d: 2, ch: "C",   b: 2, h: 1 }, { d: 0, ch: "C",   b: 2 },
        { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 }, { d: 2, ch: "C",   b: 2, h: 1 }, { d: 0, ch: "C",   b: 2 },
        { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "C",   b: 2 }, { d: 0, ch: "G7",  b: 2, h: 1 }, { d: 1, ch: "G7",  b: 2 },
        { d: 1, ch: "G7",  b: 2 }, { d: 4, ch: "G7",  b: 2 }, { d: 4, ch: "G7",  b: 2 }, { d: 4, ch: "G7",  b: 2 },
        { d: 2, ch: "G7",  b: 2 }, { d: 0, ch: "G7",  b: 2 }, { d: 0, ch: "G7",  b: 4 }
      ]
    }
  ];

  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* A diamond Melody Kite: s = half-height. Paper panels in the note colour, crossed spars,
     white scale-degree number, fluttering ribbon tail with little bow ties. */
  function drawKite(c, x, y, s, deg, t, phase, isNext, isDone, pulse, tilt) {
    var col = COL[deg], dk = DARK[deg], lt = LIGHT[deg];
    var w = s * 0.78;
    c.save();
    c.translate(x, y);
    c.rotate(tilt || 0);
    c.globalAlpha = isDone ? 0.55 : 1;

    // Next-kite halo
    if (isNext) {
      var hg = c.createRadialGradient(0, 0, s * 0.4, 0, 0, s * 1.9);
      hg.addColorStop(0, "rgba(255, 250, 220, 0.85)");
      hg.addColorStop(1, "rgba(255, 250, 220, 0)");
      c.fillStyle = hg;
      c.beginPath(); c.arc(0, 0, s * 1.9, 0, TAU); c.fill();
    }

    // Ribbon tail (hangs down, waves in the wind)
    c.lineWidth = Math.max(2, s * 0.09);
    c.lineCap = "round";
    var pts = [];
    for (var k = 0; k <= 14; k++) {
      var u = k / 14;
      pts.push([Math.sin(t * 3.2 + phase + u * 5.5) * s * 0.42 * u, s + u * s * 2.3]);
    }
    c.strokeStyle = "rgba(255, 255, 255, 0.85)";
    c.beginPath();
    pts.forEach(function (p, i) { if (i === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); });
    c.stroke();
    for (var b = 2; b <= 12; b += 3) {
      var q = pts[b];
      c.fillStyle = b % 2 ? lt : col;
      c.save(); c.translate(q[0], q[1]); c.rotate(Math.sin(t * 4 + b) * 0.5);
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(-s * 0.26, -s * 0.13); c.lineTo(-s * 0.2, s * 0.12);
      c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(s * 0.26, -s * 0.13); c.lineTo(s * 0.2, s * 0.12);
      c.closePath(); c.fill();
      c.restore();
    }

    // Diamond body, four paper panels
    var top = [0, -s], right = [w, 0], bot = [0, s * 1.08], left = [-w, 0];
    var panels = [[top, right, col], [right, bot, lt], [bot, left, col], [left, top, lt]];
    panels.forEach(function (pn) {
      c.fillStyle = pn[2];
      c.beginPath(); c.moveTo(0, 0); c.lineTo(pn[0][0], pn[0][1]); c.lineTo(pn[1][0], pn[1][1]); c.closePath(); c.fill();
    });
    c.strokeStyle = dk;
    c.lineWidth = Math.max(1.6, s * 0.07) + (pulse || 0) * s * 0.06;
    c.lineJoin = "round";
    c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(right[0], right[1]); c.lineTo(bot[0], bot[1]); c.lineTo(left[0], left[1]); c.closePath(); c.stroke();
    // Spars
    c.strokeStyle = "rgba(255, 255, 255, 0.7)";
    c.lineWidth = Math.max(1, s * 0.045);
    c.beginPath(); c.moveTo(0, -s); c.lineTo(0, s * 1.08); c.moveTo(-w, 0); c.lineTo(w, 0); c.stroke();

    // Scale-degree number on a soft white disc
    c.fillStyle = "rgba(255, 255, 255, 0.92)";
    c.beginPath(); c.arc(0, s * 0.02, s * 0.42, 0, TAU); c.fill();
    c.font = "900 " + Math.round(s * 0.62) + "px " + FONT;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = dk;
    c.fillText(DEGREES[deg], 0, s * 0.05);

    if (pulse > 0.05) {
      c.strokeStyle = "rgba(255, 255, 255, " + (pulse * 0.9).toFixed(2) + ")";
      c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, s * (1.25 + (1 - pulse) * 0.6), 0, TAU); c.stroke();
    }
    c.restore();
  }

  /* The Harmony Pinwheel: n = 3 or 4 curved blades, one per chord tone, each with its
     scale-degree number; spins faster while the chord glows. */
  function drawPinwheel(c, x, y, R, degs, angle, glow, beatBob) {
    var n = degs.length;
    c.save();
    c.translate(x, y);
    if (glow > 0.03) {
      var hg = c.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 1.55);
      hg.addColorStop(0, "rgba(255, 246, 200, " + (0.75 * glow).toFixed(2) + ")");
      hg.addColorStop(1, "rgba(255, 246, 200, 0)");
      c.fillStyle = hg;
      c.beginPath(); c.arc(0, 0, R * 1.55, 0, TAU); c.fill();
    }
    // Soft round paper backing
    c.fillStyle = "rgba(255, 250, 240, 0.55)";
    c.beginPath(); c.arc(0, 0, R * 1.06, 0, TAU); c.fill();
    c.rotate(angle);
    for (var i = 0; i < n; i++) {
      var a0 = (i / n) * TAU;
      var a1 = ((i + 1) / n) * TAU;
      var d = degs[i];
      c.save();
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, R, a0, a1);
      c.closePath();
      var g = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
      g.addColorStop(0, LIGHT[d]);
      g.addColorStop(1, COL[d]);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = DARK[d];
      c.lineWidth = Math.max(1.5, R * 0.03);
      c.stroke();
      // curved blade highlight
      c.strokeStyle = "rgba(255, 255, 255, 0.45)";
      c.lineWidth = Math.max(1.5, R * 0.05);
      c.beginPath(); c.arc(0, 0, R * 0.82, a0 + 0.12, a1 - 0.12); c.stroke();
      // number (kept upright)
      var am = (a0 + a1) * 0.5;
      var nx = Math.cos(am) * R * 0.6, ny = Math.sin(am) * R * 0.6;
      c.save();
      c.translate(nx, ny);
      c.rotate(-angle);
      c.fillStyle = "rgba(255, 255, 255, 0.9)";
      c.beginPath(); c.arc(0, 0, R * (n > 3 ? 0.21 : 0.24), 0, TAU); c.fill();
      c.font = "900 " + Math.round(R * (n > 3 ? 0.3 : 0.34)) + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = DARK[d];
      c.fillText(DEGREES[d], 0, R * 0.015);
      c.restore();
      c.restore();
    }
    c.restore();
    // Hub
    c.save();
    c.translate(x, y);
    c.fillStyle = "#fff6dc";
    c.strokeStyle = "#b5651d";
    c.lineWidth = Math.max(1.5, R * 0.035);
    c.beginPath(); c.arc(0, 0, R * 0.15, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = "#e0503a";
    c.beginPath(); c.arc(0, 0, R * 0.07, 0, TAU); c.fill();
    c.restore();
  }

  /* Kiko the little fox kite-flyer: sits on the hill holding the pinwheel stick. */
  function drawFox(c, x, y, s, t, happy) {
    c.save();
    c.translate(x, y);
    var bob = Math.sin(t * 2.2) * s * 0.03;
    c.translate(0, bob);
    // tail
    c.fillStyle = "#e8763a";
    c.beginPath();
    c.moveTo(-s * 0.35, s * 0.35);
    c.quadraticCurveTo(-s * 1.25, s * 0.25 + Math.sin(t * 3) * s * 0.08, -s * 1.05, -s * 0.25);
    c.quadraticCurveTo(-s * 0.8, s * 0.05, -s * 0.4, s * 0.1);
    c.closePath(); c.fill();
    c.fillStyle = "#fff4e6";
    c.beginPath(); c.ellipse(-s * 1.02, -s * 0.2, s * 0.14, s * 0.17, 0.4, 0, TAU); c.fill();
    // body
    c.fillStyle = "#ee8143";
    c.beginPath(); c.ellipse(0, s * 0.28, s * 0.46, s * 0.5, 0, 0, TAU); c.fill();
    c.fillStyle = "#fff4e6";
    c.beginPath(); c.ellipse(0, s * 0.38, s * 0.27, s * 0.34, 0, 0, TAU); c.fill();
    // feet
    c.fillStyle = "#3b2418";
    c.beginPath(); c.ellipse(-s * 0.22, s * 0.76, s * 0.14, s * 0.08, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.22, s * 0.76, s * 0.14, s * 0.08, 0, 0, TAU); c.fill();
    // head
    c.fillStyle = "#ee8143";
    c.beginPath(); c.ellipse(0, -s * 0.32, s * 0.5, s * 0.42, 0, 0, TAU); c.fill();
    // ears
    [[-1, 1], [1, 1]].forEach(function (e) {
      c.fillStyle = "#ee8143";
      c.beginPath(); c.moveTo(e[0] * s * 0.46, -s * 0.5); c.lineTo(e[0] * s * 0.4, -s * 1.02); c.lineTo(e[0] * s * 0.12, -s * 0.66); c.closePath(); c.fill();
      c.fillStyle = "#4a2a1c";
      c.beginPath(); c.moveTo(e[0] * s * 0.42, -s * 0.62); c.lineTo(e[0] * s * 0.4, -s * 0.98); c.lineTo(e[0] * s * 0.24, -s * 0.72); c.closePath(); c.fill();
    });
    // cheeks
    c.fillStyle = "#fff4e6";
    c.beginPath(); c.ellipse(-s * 0.24, -s * 0.16, s * 0.22, s * 0.17, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.24, -s * 0.16, s * 0.22, s * 0.17, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, -s * 0.12, s * 0.16, s * 0.12, 0, 0, TAU); c.fill();
    // eyes
    c.fillStyle = "#2a1a12";
    if (happy > 0.4) {
      c.strokeStyle = "#2a1a12"; c.lineWidth = Math.max(1.5, s * 0.045);
      [-1, 1].forEach(function (e) { c.beginPath(); c.arc(e * s * 0.2, -s * 0.36, s * 0.08, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
    } else {
      c.beginPath(); c.arc(-s * 0.2, -s * 0.37, s * 0.06, 0, TAU); c.fill();
      c.beginPath(); c.arc(s * 0.2, -s * 0.37, s * 0.06, 0, TAU); c.fill();
    }
    // nose + smile
    c.fillStyle = "#2a1a12";
    c.beginPath(); c.ellipse(0, -s * 0.14, s * 0.06, s * 0.045, 0, 0, TAU); c.fill();
    c.strokeStyle = "#2a1a12"; c.lineWidth = Math.max(1.2, s * 0.035);
    c.beginPath(); c.arc(0, -s * 0.12, s * 0.1, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    // scarf
    c.fillStyle = "#3f7fd6";
    c.beginPath(); c.ellipse(0, s * 0.02, s * 0.4, s * 0.1, 0, 0, TAU); c.fill();
    c.save(); c.translate(s * 0.25, s * 0.05); c.rotate(0.5 + Math.sin(t * 4) * 0.2);
    c.fillRect(0, 0, s * 0.14, s * 0.42); c.restore();
    c.restore();
  }

  /* Striped festival tent at the end of the Song Breeze. */
  function drawTent(c, x, groundY, w) {
    var h = w * 0.95;
    c.save();
    c.translate(x, groundY);
    c.fillStyle = "#fff6e8";
    c.fillRect(-w * 0.45, -h * 0.5, w * 0.9, h * 0.5);
    c.save();
    c.beginPath();
    c.moveTo(-w * 0.58, -h * 0.46); c.lineTo(0, -h * 1.02); c.lineTo(w * 0.58, -h * 0.46);
    c.quadraticCurveTo(w * 0.3, -h * 0.38, 0, -h * 0.46);
    c.quadraticCurveTo(-w * 0.3, -h * 0.54, -w * 0.58, -h * 0.46);
    c.closePath(); c.clip();
    for (var i = -4; i <= 4; i++) {
      c.fillStyle = i % 2 ? "#fff6e8" : "#e0503a";
      c.beginPath(); c.moveTo(0, -h * 1.02); c.lineTo(i * w * 0.15, -h * 0.3); c.lineTo((i + 1) * w * 0.15, -h * 0.3); c.closePath(); c.fill();
    }
    c.restore();
    // door
    c.fillStyle = "#7a3b8f";
    c.beginPath(); c.moveTo(-w * 0.14, 0); c.lineTo(-w * 0.14, -h * 0.25);
    c.quadraticCurveTo(0, -h * 0.46, w * 0.14, -h * 0.25); c.lineTo(w * 0.14, 0); c.closePath(); c.fill();
    // flag
    c.strokeStyle = "#6b4a2a"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -h * 1.0); c.lineTo(0, -h * 1.28); c.stroke();
    c.fillStyle = "#f2c230";
    c.beginPath(); c.moveTo(0, -h * 1.28); c.lineTo(w * 0.24, -h * 1.2); c.lineTo(0, -h * 1.12); c.closePath(); c.fill();
    c.restore();
  }
  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var W = 390, H = 844, dpr = 1;
    var running = false, raf = 0, lastTs = 0, time = 0;

    // Song & festival state
    var songIdx = 0;
    var stepIdx = 0;          // next melody step to play (0..steps.length)
    var activeChord = "C";
    var mode = "play";        // "play" | "parade"
    var taps = 0, chordsPlayed = 0, songsFinished = 0;

    // Smooth camera / animation state
    var scrollPos = 0, scrollTarget = 0;
    var pinAngle = 0;
    var windBoost = 0;
    var foxHappy = 0;
    var chordGlow = 0;
    var bladeGlows = [0, 0, 0, 0];
    var kiteSways = [];
    var kitePulses = [];
    var puffs = [];           // steam chord rings & note clouds
    var confetti = [];
    var sparkles = [];

    // Sunset Kite Parade (finale) scheduling on the shared 96 BPM beat
    var paradeStep = 0;
    var paradeNextBeat = 0;
    var paradeEndAt = 0;

    // Cached hitboxes
    var signBox = { x: 0, y: 0, w: 0, h: 0 };
    var playBox = { x: 0, y: 0, w: 0, h: 0 };
    var autoPlays = 0;
    var pinwheelBox = [];

    function curSong() { return SONGS[songIdx % SONGS.length]; }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(300, r.width || window.innerWidth || 390);
      H = Math.max(300, r.height || window.innerHeight || 844);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    function resetSong(idx) {
      songIdx = ((idx % SONGS.length) + SONGS.length) % SONGS.length;
      var s = curSong();
      stepIdx = 0;
      activeChord = s.steps[0].ch;
      mode = "play";
      scrollPos = 0;
      scrollTarget = 0;
      kiteSways = s.steps.map(function () { return 0; });
      kitePulses = s.steps.map(function () { return 0; });
      paradeStep = 0;
      paradeNextBeat = 0;
      paradeEndAt = 0;
      chordGlow = 0.7;
      bladeGlows = [0.7, 0.7, 0.7, 0.7];
    }

    function reset() {
      taps = 0; chordsPlayed = 0; songsFinished = 0;
      puffs = []; confetti = []; sparkles = [];
      resetSong(0);
    }

    function spawnChordBubbles(chKey, focusIdx) {
      var ch = CHORDS[chKey] || CHORDS.C;
      var degs = ch.degs;
      var pb = pinwheelBox.hub;
      var cx = pb ? pb.x : W * 0.55, cy = pb ? pb.y : H * 0.72;
      var R = pb ? pb.R : 60;
      for (var i = 0; i < degs.length; i++) {
        var a = -Math.PI * 0.5 + (i - (degs.length - 1) / 2) * 0.55;
        puffs.push({
          x: cx + Math.cos(a) * R * 0.7, y: cy + Math.sin(a) * R * 0.7,
          vx: Math.cos(a) * 40 + (Math.random() - 0.5) * 14,
          vy: -(46 + Math.random() * 26),
          r: (focusIdx === i ? 22 : 17),
          deg: degs[i],
          life: 1.0
        });
      }
      // A little chord-name bubble floating up beside the pinwheel
      puffs.push({ x: cx + R * 1.05, y: cy - R * 0.6, vx: 14, vy: -40, r: 20, deg: -1, label: ch.name, life: 1.0 });
    }

    function spawnConfettiBurst(cx, cy, count) {
      for (var i = 0; i < count; i++) {
        var a = Math.random() * TAU;
        var sp = 80 + Math.random() * 200;
        confetti.push({
          x: cx, y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 110,
          rot: Math.random() * TAU,
          vrot: (Math.random() - 0.5) * 9,
          col: COL[i % COL.length],
          sz: 6 + Math.random() * 7,
          life: 1.0
        });
      }
    }

    function bloomChord(chKey, beatIdx, focusIdx) {
      activeChord = chKey || activeChord;
      var ch = CHORDS[activeChord] || CHORDS.C;
      chordGlow = 1.0;
      for (var i = 0; i < 4; i++) {
        bladeGlows[i] = (focusIdx == null || focusIdx === i) ? 1.0 : 0.78;
      }
      chordsPlayed++;
      spawnChordBubbles(activeChord, focusIdx);
      if (opts.onHarmony) opts.onHarmony(ch.degs.slice(), activeChord, beatIdx == null ? null : beatIdx);
    }

    function startParade() {
      mode = "parade";
      songsFinished++;
      var s = curSong();
      paradeStep = 0;
      scrollTarget = 0;
      scrollPos = 0;
      spawnConfettiBurst(W * 0.5, H * 0.36, 42);
      if (opts.onFinale) opts.onFinale(s.id);
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        var curBeat = Math.ceil((ck.now - ck.t0) / ck.step);
        paradeNextBeat = Math.max(curBeat + 2, 2);
      } else {
        paradeNextBeat = 0;
      }
      paradeEndAt = 0;
    }

    function advanceMelody() {
      var s = curSong();
      if (mode === "auto") return;
      if ((mode === "parade" || mode === "auto")) {
        // Tapping during the parade puffs a joyful chord burst!
        bloomChord(activeChord, null);
        windBoost = Math.max(windBoost, 1.0);
        return;
      }
      if (stepIdx >= s.steps.length) {
        startParade();
        return;
      }
      taps++;
      var st = s.steps[stepIdx];
      var chordChanged = (st.ch !== activeChord);
      activeChord = st.ch;
      kiteSways[stepIdx] = 0.65;
      kitePulses[stepIdx] = 1.0;
      foxHappy = 1.0;
      windBoost = 1.6;
      scrollTarget = stepIdx + 1;

      if (opts.onMelody) opts.onMelody(st.d, null, "tap");
      if (st.h || chordChanged || stepIdx === 0) {
        bloomChord(st.ch, null);
      }
      // Sparkles around the active arch
      var ax = kiteScreenX(stepIdx);
      var ay = kiteY(stepIdx, st.d);
      for (var k = 0; k < 8; k++) {
        var a = (k / 8) * TAU + Math.random() * 0.4;
        sparkles.push({
          x: ax, y: ay,
          vx: Math.cos(a) * (45 + Math.random() * 55),
          vy: Math.sin(a) * (45 + Math.random() * 55),
          col: COL[st.d],
          r: 4 + Math.random() * 4,
          life: 1.0
        });
      }

      stepIdx++;
      if (stepIdx >= s.steps.length) {
        // Brief pause then start the Sunset Kite Parade
        setTimeout(function () {
          if (running && mode === "play" && stepIdx >= curSong().steps.length) {
            startParade();
          }
        }, 420);
      }
    }

    function inBox(b, x, y, pad) {
      return b && b.w && x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
    }

    /* Play / Stop button: plays the current song all the way through on the shared beat. */
    function toggleAuto() {
      if (mode === "auto") { stopAuto(); return; }
      startAuto();
    }
    function startAuto() {
      var idx = songIdx;
      resetSong(idx);            // always play the chosen song from its beginning
      mode = "auto";
      autoPlays++;
      paradeStep = 0;
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        var curBeat = Math.ceil((ck.now - ck.t0) / ck.step);
        paradeNextBeat = Math.max(curBeat + 1, 1);
      } else {
        paradeNextBeat = 0;
      }
      paradeEndAt = 0;
    }
    function haltSound() { if (opts.onStop) opts.onStop(); }
    function stopAuto() {
      if (mode !== "auto") return;
      var s = curSong();
      mode = "play";
      haltSound();
      // continue by tapping from where the play-through stopped
      stepIdx = Math.min(paradeStep, s.steps.length);
      if (stepIdx >= s.steps.length) stepIdx = 0;
      scrollTarget = stepIdx;
      if (stepIdx === 0) { scrollPos = 0; activeChord = s.steps[0].ch; }
      else activeChord = s.steps[stepIdx - 1].ch;
      paradeStep = 0;
      paradeEndAt = 0;
    }

    function down(x, y) {
      // 0. Play / Stop button (left of the song sign)
      if (inBox(playBox, x, y, 6)) {
        toggleAuto();
        return;
      }
      // 1. Festival pennant (top-right) -> next song
      if (x >= signBox.x - 8 && x <= signBox.x + signBox.w + 8 &&
          y >= signBox.y - 8 && y <= signBox.y + signBox.h + 8) {
        if (mode === "auto") haltSound();
        resetSong(songIdx + 1);   // switching songs also stops any play-through
        bloomChord(activeChord, null);
        return;
      }
      // 2. Harmony Pinwheel (or Kiko the fox) tapped directly -> spin and hear the chord on its own
      var pb = pinwheelBox.hub;
      if (pb) {
        var dx = x - pb.x, dy = y - pb.y;
        if (dx * dx + dy * dy <= (pb.R * 1.2) * (pb.R * 1.2)) {
          taps++;
          bloomChord(activeChord, null);
          windBoost = Math.max(windBoost, 1.4);
          return;
        }
        var fb = pinwheelBox.fox;
        if (fb && x >= fb.x && x <= fb.x + fb.w && y >= fb.y && y <= fb.y + fb.h) {
          taps++;
          bloomChord(activeChord, null);
          foxHappy = 1.0;
          return;
        }
      }
      // 3. Anywhere else (sky, hill, melody kites) -> advance melody + harmony!
      advanceMelody();
    }

    /* Geometry helpers responsive to both portrait (390x844) and landscape (844x390). */
    function portrait() { return H >= W; }
    function breezeY(x) {
      var base = H * (portrait() ? 0.50 : 0.50);
      var amp = Math.min(22, H * 0.028);
      return base + Math.sin((x / W) * Math.PI * 1.4 - 0.3) * amp;
    }
    function kiteSpacing() {
      var vis = W < 500 ? 3.8 : 5.4;
      return Math.max(76, Math.min(148, W / vis));
    }
    function kiteScreenX(idx) {
      var leadX = W * (W < 500 ? 0.25 : 0.22);
      return leadX + (idx - scrollPos) * kiteSpacing();
    }
    function kiteLiftFor(deg) {
      var minH = portrait() ? Math.max(54, H * 0.11) : Math.max(40, H * 0.11);
      var maxH = portrait() ? Math.max(120, H * 0.25) : Math.max(84, H * 0.23);
      return minH + (deg / 6) * (maxH - minH);
    }

    function kiteSize() {
      return portrait() ? Math.max(24, Math.min(34, W * 0.078)) : Math.max(20, Math.min(30, H * 0.07));
    }
    function kiteY(idx, deg) {
      var x = kiteScreenX(idx);
      return breezeY(x) - kiteLiftFor(deg) + Math.sin(time * 1.8 + idx * 0.9) * 4;
    }

    function updateParade() {
      if (mode !== "parade" && mode !== "auto") return;
      var auto = mode === "auto";
      var s = curSong();
      var ck = opts.clock ? opts.clock() : null;
      if (!ck) return;
      var curBeat = (ck.now - ck.t0) / ck.step;
      if (paradeStep < s.steps.length) {
        if (curBeat >= paradeNextBeat - 0.15) {
          var st = s.steps[paradeStep];
          var chordChanged = (st.ch !== activeChord);
          activeChord = st.ch;
          kiteSways[paradeStep] = 0.65;
          kitePulses[paradeStep] = 1.0;
          foxHappy = 1.0;
          windBoost = 1.5;
          scrollTarget = paradeStep;
          if (opts.onMelody) opts.onMelody(st.d, paradeNextBeat, auto ? "autoplay" : "parade");
          if (st.h || chordChanged || paradeStep === 0) {
            bloomChord(st.ch, paradeNextBeat);
          }
          paradeNextBeat += Math.max(1, st.b || 2);
          paradeStep++;
          if (paradeStep >= s.steps.length) {
            paradeEndAt = ck.now + 1.5;
          }
        }
      } else if (paradeEndAt && ck.now >= paradeEndAt) {
        if (auto) {
          // Play-through finished: stay on this song, ready to tap or play again
          resetSong(songIdx);
        } else {
          resetSong(songIdx + 1);
        }
      }
    }
    function hillY(x) {
      var base = H * (portrait() ? 0.66 : 0.70);
      return base + Math.sin((x / W) * Math.PI * 1.1 + 0.6) * H * 0.025;
    }

    function drawFlower(x, y, s, col) {
      ctx.strokeStyle = "#4f8a3c"; ctx.lineWidth = Math.max(1.2, s * 0.18);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 1.6); ctx.stroke();
      ctx.fillStyle = col;
      for (var p = 0; p < 5; p++) {
        var a = (p / 5) * TAU - Math.PI / 2;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * s * 0.55, y - s * 1.6 + Math.sin(a) * s * 0.55, s * 0.42, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = "#ffe27a";
      ctx.beginPath(); ctx.arc(x, y - s * 1.6, s * 0.3, 0, TAU); ctx.fill();
    }

    function drawBackground(beatPhase) {
      // Sunset sky: violet -> rose -> peach -> gold
      var sky = ctx.createLinearGradient(0, 0, 0, H * 0.75);
      sky.addColorStop(0, "#6f5bb5");
      sky.addColorStop(0.32, "#c86fa6");
      sky.addColorStop(0.62, "#f6a07e");
      sky.addColorStop(1, "#ffd79a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Setting sun low on the right
      var sunX = W * (portrait() ? 0.80 : 0.86);
      var sunY = H * (portrait() ? 0.60 : 0.62);
      var sunR = Math.max(26, Math.min(52, Math.min(W, H) * 0.085));
      var sg = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 2.6);
      sg.addColorStop(0, "rgba(255, 236, 170, 0.75)");
      sg.addColorStop(1, "rgba(255, 236, 170, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = "#ffe39a";
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, TAU); ctx.fill();

      // Soft wispy sunset clouds
      for (var ci = 0; ci < 4; ci++) {
        var cx = ((ci * W * 0.31 + time * (7 + ci * 3)) % (W + 180)) - 90;
        var cy = H * (0.13 + (ci % 3) * 0.07);
        var cs = Math.max(16, Math.min(30, W * 0.05));
        ctx.fillStyle = ci % 2 ? "rgba(255, 214, 214, 0.55)" : "rgba(255, 236, 214, 0.6)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, cs * 1.9, cs * 0.55, 0, 0, TAU);
        ctx.ellipse(cx + cs * 0.6, cy - cs * 0.3, cs * 1.0, cs * 0.5, 0, 0, TAU);
        ctx.fill();
      }

      // Tiny distant kites drifting high
      for (var dk = 0; dk < 3; dk++) {
        var dxx = ((dk * W * 0.37 + time * 9) % (W + 60)) - 30;
        var dyy = H * (0.2 + dk * 0.05) + Math.sin(time + dk) * 5;
        var ds = 7;
        ctx.fillStyle = ["rgba(255,255,255,0.55)", "rgba(255,236,150,0.6)", "rgba(190,240,230,0.6)"][dk];
        ctx.beginPath(); ctx.moveTo(dxx, dyy - ds); ctx.lineTo(dxx + ds * 0.75, dyy); ctx.lineTo(dxx, dyy + ds); ctx.lineTo(dxx - ds * 0.75, dyy); ctx.closePath(); ctx.fill();
      }

      // Far lavender hills
      ctx.fillStyle = "#a77ab0";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.62);
      ctx.quadraticCurveTo(W * 0.25, H * 0.52, W * 0.5, H * 0.60);
      ctx.quadraticCurveTo(W * 0.78, H * 0.68, W, H * 0.56);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      // Festival flower hill (foreground)
      var hg = ctx.createLinearGradient(0, H * 0.6, 0, H);
      hg.addColorStop(0, "#8cc46a");
      hg.addColorStop(1, "#4f8f4a");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(0, hillY(0));
      for (var hx = 0; hx <= W; hx += 20) ctx.lineTo(hx, hillY(hx));
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      // Bunting of little triangular flags strung across the hill top
      ctx.strokeStyle = "rgba(255, 246, 226, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (var bx = 0; bx <= W; bx += 16) {
        var byy = hillY(bx) + 8 + Math.sin((bx / W) * Math.PI) * 10;
        if (bx === 0) ctx.moveTo(bx, byy); else ctx.lineTo(bx, byy);
      }
      ctx.stroke();
      for (var fx = 10, fi = 0; fx < W; fx += 26, fi++) {
        var fy = hillY(fx) + 8 + Math.sin((fx / W) * Math.PI) * 10;
        ctx.fillStyle = COL[(fi * 2) % 7];
        ctx.beginPath(); ctx.moveTo(fx - 7, fy); ctx.lineTo(fx + 7, fy); ctx.lineTo(fx + Math.sin(time * 3 + fi) * 2, fy + 13); ctx.closePath(); ctx.fill();
      }

      // Flowers on the hill
      var fs = Math.max(4, Math.min(7, W * 0.014));
      var fl = [[0.06, 0.86, 0], [0.14, 0.93, 5], [0.30, 0.90, 3], [0.92, 0.88, 6], [0.84, 0.95, 2], [0.70, 0.92, 4]];
      fl.forEach(function (f) { drawFlower(W * f[0], H * f[1], fs, LIGHT[f[2]]); });
    }

    function drawSongBreeze(beatBob) {
      var s = curSong();
      var ks = kiteSize();
      // Dotted wind breeze line
      ctx.save();
      ctx.setLineDash([3, 9]);
      ctx.lineDashOffset = -time * 30;
      ctx.strokeStyle = "rgba(255, 248, 230, 0.7)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 12) {
        var y = breezeY(x);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      var activeIdx = (mode === "parade" || mode === "auto") ? Math.max(0, paradeStep - 1) : stepIdx - 1;
      var nextIdx = (mode === "parade" || mode === "auto") ? paradeStep : stepIdx;
      // Strings from the active kite down toward Kiko
      if (activeIdx >= 0 && activeIdx < s.steps.length) {
        var kx = kiteScreenX(activeIdx);
        if (kx > -60 && kx < W + 60 && pinwheelBox.fox) {
          ctx.strokeStyle = "rgba(255, 250, 235, 0.75)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(kx, kiteY(activeIdx, s.steps[activeIdx].d) + ks);
          ctx.quadraticCurveTo((kx + pinwheelBox.fox.hx) * 0.5 + 20, (kiteY(activeIdx, s.steps[activeIdx].d) + pinwheelBox.fox.hy) * 0.5 + 30, pinwheelBox.fox.hx, pinwheelBox.fox.hy);
          ctx.stroke();
        }
      }
      for (var i = 0; i < s.steps.length; i++) {
        var kxx = kiteScreenX(i);
        if (kxx < -90 || kxx > W + 90) continue;
        var st = s.steps[i];
        var isNext = i === nextIdx;
        var isDone = i < nextIdx && mode === "play" ? true : ((mode === "parade" || mode === "auto") && i < paradeStep - 1);
        var tilt = Math.sin(time * 1.6 + i) * 0.10 + (kiteSways[i] || 0) * 0.25 - 0.08;
        drawKite(ctx, kxx, kiteY(i, st.d), ks * (isNext ? 1.15 : 1), st.d, time, i * 0.8, isNext, isDone, kitePulses[i] || 0, tilt);
      }

      // Festival tent at the end of the song
      var stX = kiteScreenX(s.steps.length + 0.3);
      if (stX > -120 && stX < W + 140) {
        drawTent(ctx, stX, breezeY(stX) + ks * 1.2, Math.max(60, Math.min(92, W * 0.15)));
      }
    }

    function drawHarmonyPinwheel(beatBob) {
      var ch = CHORDS[activeChord] || CHORDS.C;
      var degs = ch.degs;
      var P = portrait();
      var R = P ? Math.max(58, Math.min(92, Math.min(W * 0.21, H * 0.105))) : Math.max(40, Math.min(58, H * 0.14));
      var groundBase = H * (P ? 0.955 : 0.94);
      var px, py, fx, fy, fsx;
      if (P) {
        px = W * 0.57; py = groundBase - R * 2.05;
        fsx = R * 0.78; fx = W * 0.22; fy = groundBase - fsx * 0.8;
      } else {
        px = W * 0.60; py = groundBase - R * 1.12;
        fsx = R * 0.80; fx = W * 0.36; fy = groundBase - fsx * 0.8;
      }
      py -= beatBob * 2;
      // Stick
      ctx.strokeStyle = "#f3dfb8";
      ctx.lineWidth = Math.max(4, R * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + R * 0.10, groundBase + 4); ctx.stroke();
      ctx.strokeStyle = "#b98a52";
      ctx.lineWidth = Math.max(1.2, R * 0.025);
      ctx.stroke();

      // Fox shadow
      ctx.fillStyle = "rgba(40, 60, 30, 0.22)";
      ctx.beginPath(); ctx.ellipse(fx, groundBase + 2, fsx * 0.7, fsx * 0.14, 0, 0, TAU); ctx.fill();
      drawFox(ctx, fx, fy, fsx, time, Math.max(foxHappy, (mode === "parade" || mode === "auto") ? 0.6 : 0));

      drawPinwheel(ctx, px, py, R, degs, pinAngle, chordGlow, beatBob);

      pinwheelBox = [];
      pinwheelBox.hub = { x: px, y: py, R: R };
      pinwheelBox.fox = { x: fx - fsx * 1.3, y: fy - fsx * 1.1, w: fsx * 2.0, h: fsx * 2.0, hx: fx + fsx * 0.3, hy: fy - fsx * 0.1 };
    }

    function drawHUD() {
      var s = curSong();
      // Top-right festival song pennant (safe from top-left exit button)
      var pad = 12;
      var sh = 40;
      var sw = Math.min(208, Math.max(146, W * 0.46));
      var sx = W - sw - pad;
      var sy = 12;
      signBox = { x: sx, y: sy, w: sw, h: sh };

      ctx.save();
      ctx.fillStyle = "#7b3f9e";
      ctx.strokeStyle = "#fff1d6";
      ctx.lineWidth = 2;
      rrect(ctx, sx, sy, sw, sh, 20);
      ctx.fill(); ctx.stroke();

      ctx.font = "800 14px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff8e6";
      var label = (mode === "parade" ? "★ " : "♪ ") + s.title + " ▸";
      ctx.fillText(label, sx + sw * 0.5, sy + sh * 0.5 + 1, sw - 18);
      ctx.restore();


      // Big round Play / Stop button right beside the song sign (jj: play each song through)

      var pd = portrait() ? 54 : 48;

      var px = sx - pd - (portrait() ? 8 : 10);

      var pyb = sy + (sh - pd) * 0.5;

      playBox = { x: px, y: pyb, w: pd, h: pd };

      var isAuto = mode === "auto";

      ctx.save();

      var pcx = px + pd / 2, pcy = pyb + pd / 2;

      var pgl = ctx.createRadialGradient(pcx, pcy, pd * 0.3, pcx, pcy, pd * 0.85);

      pgl.addColorStop(0, isAuto ? "rgba(255, 120, 150, 0.55)" : "rgba(255, 214, 120, 0.6)");

      pgl.addColorStop(1, "rgba(255, 226, 140, 0)");

      ctx.fillStyle = pgl; ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.85, 0, TAU); ctx.fill();

      var pg = ctx.createRadialGradient(pcx - pd * 0.15, pcy - pd * 0.2, pd * 0.05, pcx, pcy, pd * 0.5);

      if (isAuto) { pg.addColorStop(0, "#ff8aa6"); pg.addColorStop(1, "#c8263a"); }

      else { pg.addColorStop(0, "#ffe7a0"); pg.addColorStop(1, "#f2a93a"); }

      ctx.fillStyle = pg;

      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5, 0, TAU); ctx.fill();

      ctx.strokeStyle = "#fff6dc"; ctx.lineWidth = 2.5; ctx.stroke();

      ctx.strokeStyle = "#7b3f9e"; ctx.lineWidth = 1.2;

      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5 + 1.5, 0, TAU); ctx.stroke();

      if (isAuto) {

        ctx.fillStyle = "#fff8ec";

        rrect(ctx, pcx - pd * 0.17, pcy - pd * 0.17, pd * 0.34, pd * 0.34, pd * 0.06); ctx.fill();

      } else {

        ctx.fillStyle = "#5a2578";

        ctx.beginPath();

        ctx.moveTo(pcx - pd * 0.13, pcy - pd * 0.21);

        ctx.lineTo(pcx + pd * 0.22, pcy);

        ctx.lineTo(pcx - pd * 0.13, pcy + pd * 0.21);

        ctx.closePath(); ctx.fill();

      }

      ctx.restore();


      // Sunset Chord Badge in the clean sky HUD (zero overlap with kites or pinwheel!)
      var ch = CHORDS[activeChord] || CHORDS.C;
      var bw = Math.min(186, Math.max(138, W * 0.36));
      var bh = 34;
      var bx, by;
      if (W > H) {
        // Landscape: centered cleanly in the top sky bar between exit button and song signpost
        bx = Math.max(76, Math.min(sx - bw - 14, (W - bw) * 0.5));
        by = 15;
      } else {
        // Portrait: centered cleanly below the top bar in open sky
        bx = (W - bw) * 0.5;
        by = 64;
      }
      ctx.save();
      ctx.fillStyle = "rgba(94, 42, 110, 0.82)";
      ctx.strokeStyle = chordGlow > 0.2 ? "#ffe885" : "rgba(255, 244, 214, 0.78)";
      ctx.lineWidth = chordGlow > 0.2 ? 2.5 : 1.5;
      rrect(ctx, bx, by, bw, bh, 17);
      ctx.fill(); ctx.stroke();
      ctx.font = "800 14px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff8e6";
      ctx.fillText("♫ " + ch.label, bx + bw * 0.5, by + bh * 0.5 + 1);
      ctx.restore();

      // Bottom progress dots (dots for song steps)
      var total = s.steps.length;
      var progY = H - 18;
      var maxW = Math.min(W - 40, 380);
      var startX = (W - maxW) * 0.5;
      var gap = total > 1 ? maxW / (total - 1) : 0;
      var cur = (mode === "parade" || mode === "auto") ? paradeStep : stepIdx;
      for (var i = 0; i < total; i++) {
        var dx = startX + i * gap;
        var done = i < cur;
        var isCur = i === cur;
        ctx.fillStyle = done ? COL[s.steps[i].d] : (isCur ? "#fff7d6" : "rgba(80, 40, 90, 0.32)");
        ctx.beginPath();
        ctx.arc(dx, progY, isCur ? 5.5 : 3.5, 0, TAU);
        ctx.fill();
      }
    }

    function drawParticles(dt) {
      // Chord bubbles rising from the Harmony Pinwheel
      for (var i = puffs.length - 1; i >= 0; i--) {
        var p = puffs[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 14 * dt;
        p.life -= dt * 0.78;
        if (p.life <= 0) { puffs.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        if (p.deg >= 0) {
          ctx.fillStyle = "rgba(255, 252, 240, 0.88)";
          ctx.strokeStyle = COL[p.deg];
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.font = "900 " + Math.round(p.r * 0.95) + "px " + FONT;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = DARK[p.deg];
          ctx.fillText(DEGREES[p.deg], p.x, p.y + 1);
        } else {
          ctx.fillStyle = "rgba(255, 249, 232, 0.85)";
          ctx.strokeStyle = "#e09f24";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.stroke();
          if (p.label) {
            ctx.font = "800 " + Math.round(p.r * 0.65) + "px " + FONT;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillStyle = "#6e3b18";
            ctx.fillText(p.label, p.x, p.y + 1);
          }
        }
        ctx.restore();
      }
      // Sparkles
      for (var j = sparkles.length - 1; j >= 0; j--) {
        var sp = sparkles[j];
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 120 * dt;
        sp.life -= dt * 1.4;
        if (sp.life <= 0) { sparkles.splice(j, 1); continue; }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.col;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // Confetti
      for (var k = confetti.length - 1; k >= 0; k--) {
        var cf = confetti[k];
        cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.vy += 260 * dt; cf.rot += cf.vrot * dt;
        cf.life -= dt * 0.55;
        if (cf.life <= 0) { confetti.splice(k, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, cf.life * 1.4);
        ctx.translate(cf.x, cf.y); ctx.rotate(cf.rot);
        ctx.fillStyle = cf.col;
        ctx.fillRect(-cf.sz * 0.5, -cf.sz * 0.3, cf.sz, cf.sz * 0.6);
        ctx.restore();
      }
    }

    function tick(ts) {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      time += dt;

      // Sync subtle bounce to the shared 96 BPM beat
      var beatPhase = (time * 96 / 60) % 1;
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        beatPhase = (((ck.now - ck.t0) / (ck.step * 2)) % 1 + 1) % 1;
      }
      var beatBob = Math.pow(Math.max(0, 1 - beatPhase * 2.2), 2);

      updateParade();

      // Smooth scrolling & spring decay
      scrollPos += (scrollTarget - scrollPos) * Math.min(1, dt * 7.5);
      windBoost = Math.max(0, windBoost - dt * 2.4);
      pinAngle += dt * (1.2 + windBoost * 5.2 + ((mode === "parade" || mode === "auto") ? 2.4 : 0));
      foxHappy = Math.max(0, foxHappy - dt * 2.0);
      chordGlow = Math.max(0, chordGlow - dt * 1.4);
      for (var i = 0; i < 4; i++) bladeGlows[i] = Math.max(0, bladeGlows[i] - dt * 1.5);
      for (var b = 0; b < kiteSways.length; b++) {
        if (kiteSways[b]) {
          kiteSways[b] = Math.sin(time * 16 + b) * Math.abs(kiteSways[b]) * Math.pow(0.08, dt);
          if (Math.abs(kiteSways[b]) < 0.01) kiteSways[b] = 0;
        }
        if (kitePulses[b]) kitePulses[b] = Math.max(0, kitePulses[b] - dt * 2.2);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(beatPhase);
      drawSongBreeze(beatBob);
      drawHarmonyPinwheel(beatBob);
      drawParticles(dt);
      drawHUD();
    }

    function start() {
      resize();
      if (running) return;
      running = true;
      lastTs = 0;
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    function state() {
      var s = curSong();
      return {
        songId: s.id,
        songTitle: s.title,
        stepIdx: stepIdx,
        totalSteps: s.steps.length,
        activeChord: activeChord,
        mode: mode,
        autoPlaying: mode === "auto",
        autoPlays: autoPlays,
        playButton: { x: Math.round(playBox.x), y: Math.round(playBox.y), w: Math.round(playBox.w), h: Math.round(playBox.h) },
        signBox: { x: Math.round(signBox.x), y: Math.round(signBox.y), w: Math.round(signBox.w), h: Math.round(signBox.h) },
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

    var sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#7a62bd");
    sky.addColorStop(0.5, "#e0839f");
    sky.addColorStop(1, "#ffcf8f");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffe39a";
    c.beginPath(); c.arc(W * 0.84, H * 0.62, H * 0.16, 0, TAU); c.fill();
    c.fillStyle = "#6fb35a";
    c.beginPath(); c.moveTo(0, H * 0.74);
    c.quadraticCurveTo(W * 0.5, H * 0.64, W, H * 0.74);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();

    var ks = H * 0.15;
    drawKite(c, W * 0.14, H * 0.30, ks, 0, 0.3, 0, false, false, 0, -0.08);
    drawKite(c, W * 0.32, H * 0.22, ks, 2, 0.3, 1, false, false, 0, -0.08);
    drawKite(c, W * 0.50, H * 0.32, ks, 4, 0.3, 2, true, false, 0, -0.08);
    drawFox(c, W * 0.66, H * 0.78, H * 0.2, 0.3, 0.6);
    drawPinwheel(c, W * 0.85, H * 0.66, H * 0.24, [0, 2, 4], 0.4, 0.5, 0);
  }

  window.KiteFestival = { create: create, preview: preview, SONGS: SONGS, CHORDS: CHORDS };
})();
