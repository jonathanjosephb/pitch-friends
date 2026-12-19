/* Choo-Choo Chords (30th mode): a sunlit Nordic painted wooden toy train & harmony railway
   where Blue plays 6 beloved public-domain songs with BOTH melody AND warm multi-note harmony
   chords using ONLY jj's real C4..B4 recordings.
   - Along the rolling wooden railway sit painted Melody Bell-Arches (height = pitch, numbered 1..7)
     with swinging brass station bells.
   - In the foreground rides Toby the Red Wooden Steam Engine pulling 3 or 4 Painted Beechwood
     Harmony Carriages — each carriage holds a big coloured wooden block (1..7) and a peeking
     wooden toy animal for one note of the current chord (e.g. C 1-3-5, F 4-6-1, G7 5-7-2-4,
     Am 6-1-3, Dm 2-4-6).
   - Tap ANYWHERE on the sky, track, arches or engine: Toby chugs forward IMMEDIATELY, rings the
     next Melody Bell-Arch, AND on chord changes / strong beats all Harmony Carriages bounce and
     puff luminous coloured steam-chord rings as all chord notes sound sample-synced underneath!
   - Tap directly on the Harmony Carriages anytime to strum/bloom the current chord on its own.
   - Tap the top-right wooden Station Signpost to switch songs anytime.
   - Reach the Grand Wooden Station at the end of a song: a cheer plays (audio/cheers/), confetti
     bursts, and Toby runs an Express Harmony Parade replaying the full song in tempo on the
     shared 96 BPM beat (melody + harmony chords together), then rolls into the next song!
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

  /* Six 100% public-domain songs (all pre-1900, all different from Coral Chorus),
     every melody note strictly in 0..6 (C4..B4), paired with rich harmony changes.
     Each step: { d: degree 0..6, ch: chord key, b: duration in 8ths (2=quarter), h?: 1 to bloom chord }. */
  var SONGS = [
    {
      id: "mary",
      title: "Mary's Lamb",
      steps: [
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 4, h: 1 },
        { d: 1, ch: "G7", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 }, { d: 1, ch: "G7", b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "Dm", b: 2, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 2, ch: "Am", b: 2, h: 1 }, { d: 2, ch: "Am", b: 2 },
        { d: 1, ch: "Dm", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 },
        { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "buns",
      title: "Hot Cross Buns",
      steps: [
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 2, ch: "Am", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 0, ch: "F",  b: 1, h: 1 }, { d: 0, ch: "F",  b: 1 }, { d: 0, ch: "F",  b: 1 }, { d: 0, ch: "F",  b: 1 },
        { d: 1, ch: "Dm", b: 1, h: 1 }, { d: 1, ch: "Dm", b: 1 }, { d: 1, ch: "G7", b: 1, h: 1 }, { d: 1, ch: "G7", b: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "baabaa",
      title: "Black Sheep",
      steps: [
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 2 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2 },
        { d: 5, ch: "F",  b: 2, h: 1 }, { d: 5, ch: "F",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 3, ch: "F",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 1, ch: "G7", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2 },
        { d: 3, ch: "Dm", b: 2, h: 1 }, { d: 3, ch: "Dm", b: 2 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 1, ch: "G7", b: 4, h: 1 },
        { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "saints",
      title: "Saints Marching",
      steps: [
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 3, h: 1 },
        { d: 2, ch: "Am", b: 2, h: 1 }, { d: 0, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 2 }, { d: 1, ch: "G7", b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 3, h: 1 },
        { d: 0, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 2 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "G",  b: 2 }, { d: 3, ch: "F",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "Am", b: 2, h: 1 },
        { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "oldman",
      title: "This Old Man",
      steps: [
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 5, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 1, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 3, ch: "F",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 2 }, { d: 4, ch: "C",  b: 2, h: 1 },
        { d: 0, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 1 },
        { d: 0, ch: "Am", b: 1, h: 1 }, { d: 1, ch: "Dm", b: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 3, ch: "F",  b: 1 }, { d: 4, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "G7", b: 2, h: 1 }, { d: 1, ch: "G7", b: 2 }, { d: 1, ch: "G7", b: 2 }, { d: 3, ch: "G7", b: 2, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "rhody",
      title: "Aunt Rhody",
      steps: [
        { d: 2, ch: "C",  b: 3, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 0, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4 },
        { d: 1, ch: "G7", b: 3, h: 1 }, { d: 1, ch: "G7", b: 1 }, { d: 3, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "C",  b: 3, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 2, ch: "Am", b: 2, h: 1 }, { d: 2, ch: "Am", b: 2 }, { d: 2, ch: "C",  b: 2, h: 1 },
        { d: 1, ch: "Dm", b: 2, h: 1 }, { d: 0, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G7", b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 }, { d: 0, ch: "C",  b: 4, h: 1 }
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

  /* Draw one of 7 original painted wooden toy animal passengers peeking above a harmony block. */
  function drawWoodenAnimal(c, cx, cy, s, deg, bounce, happy) {
    c.save();
    c.translate(cx, cy - bounce * s * 0.35);
    var col = COL[deg], lt = LIGHT[deg], dk = DARK[deg];
    var headR = s * 0.34;
    // Wooden body shoulders
    c.fillStyle = "#f5dfbd";
    c.strokeStyle = "#b07d4f";
    c.lineWidth = Math.max(1.2, s * 0.045);

    if (deg === 0) {
      // Bear: round ears
      c.fillStyle = "#d99b66";
      c.beginPath(); c.arc(-headR * 0.78, -headR * 0.74, headR * 0.36, 0, TAU); c.arc(headR * 0.78, -headR * 0.74, headR * 0.36, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = lt;
      c.beginPath(); c.arc(-headR * 0.78, -headR * 0.74, headR * 0.18, 0, TAU); c.arc(headR * 0.78, -headR * 0.74, headR * 0.18, 0, TAU); c.fill();
      c.fillStyle = "#e5b07c";
      c.beginPath(); c.arc(0, 0, headR, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#fff1db";
      c.beginPath(); c.ellipse(0, headR * 0.22, headR * 0.45, headR * 0.32, 0, 0, TAU); c.fill();
    } else if (deg === 1) {
      // Fox: pointy ears
      c.fillStyle = "#ec7d32";
      c.beginPath(); c.moveTo(-headR * 0.85, -headR * 0.3); c.lineTo(-headR * 0.52, -headR * 1.25); c.lineTo(-headR * 0.1, -headR * 0.75); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(headR * 0.85, -headR * 0.3); c.lineTo(headR * 0.52, -headR * 1.25); c.lineTo(headR * 0.1, -headR * 0.75); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, 0, headR, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#fff5e6";
      c.beginPath(); c.arc(-headR * 0.35, headR * 0.32, headR * 0.36, 0, TAU); c.arc(headR * 0.35, headR * 0.32, headR * 0.36, 0, TAU); c.fill();
    } else if (deg === 2) {
      // Duckling: yellow head + little tuft + orange beak
      c.fillStyle = "#f9d648";
      c.beginPath(); c.arc(0, -headR * 0.96, headR * 0.22, 0, TAU); c.fill();
      c.beginPath(); c.arc(0, 0, headR, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#f07b22";
      c.beginPath(); c.ellipse(0, headR * 0.24, headR * 0.42, headR * 0.22, 0, 0, TAU); c.fill();
    } else if (deg === 3) {
      // Frog: big top eye bumps
      c.fillStyle = "#6cc24a";
      c.beginPath(); c.arc(-headR * 0.55, -headR * 0.72, headR * 0.34, 0, TAU); c.arc(headR * 0.55, -headR * 0.72, headR * 0.34, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, headR * 0.06, headR * 1.04, headR * 0.86, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#fff";
      c.beginPath(); c.arc(-headR * 0.55, -headR * 0.72, headR * 0.2, 0, TAU); c.arc(headR * 0.55, -headR * 0.72, headR * 0.2, 0, TAU); c.fill();
      c.fillStyle = "#2b231d";
      c.beginPath(); c.arc(-headR * 0.55, -headR * 0.72, headR * 0.1, 0, TAU); c.arc(headR * 0.55, -headR * 0.72, headR * 0.1, 0, TAU); c.fill();
    } else if (deg === 4) {
      // Owl: ear tufts + cream face mask + tiny beak
      c.fillStyle = "#26a8a3";
      c.beginPath(); c.moveTo(-headR * 0.78, -headR * 0.42); c.lineTo(-headR * 0.92, -headR * 1.15); c.lineTo(-headR * 0.22, -headR * 0.85); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(headR * 0.78, -headR * 0.42); c.lineTo(headR * 0.92, -headR * 1.15); c.lineTo(headR * 0.22, -headR * 0.85); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, 0, headR, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#fff4dc";
      c.beginPath(); c.arc(-headR * 0.34, -headR * 0.04, headR * 0.34, 0, TAU); c.arc(headR * 0.34, -headR * 0.04, headR * 0.34, 0, TAU); c.fill();
      c.fillStyle = "#f2a424";
      c.beginPath(); c.moveTo(-headR * 0.16, headR * 0.1); c.lineTo(headR * 0.16, headR * 0.1); c.lineTo(0, headR * 0.36); c.closePath(); c.fill();
    } else if (deg === 5) {
      // Bunny: tall floppy ears
      c.fillStyle = "#eef0ff";
      c.beginPath(); c.ellipse(-headR * 0.42, -headR * 1.15, headR * 0.24, headR * 0.62, -0.14, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(headR * 0.42, -headR * 1.15, headR * 0.24, headR * 0.62, 0.14, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#ffb5d8";
      c.beginPath(); c.ellipse(-headR * 0.42, -headR * 1.15, headR * 0.11, headR * 0.38, -0.14, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(headR * 0.42, -headR * 1.15, headR * 0.11, headR * 0.38, 0.14, 0, TAU); c.fill();
      c.fillStyle = "#f7f6ff";
      c.beginPath(); c.arc(0, 0, headR, 0, TAU); c.fill(); c.stroke();
    } else {
      // Cat: perky pink-lined ears
      c.fillStyle = "#e878b8";
      c.beginPath(); c.moveTo(-headR * 0.8, -headR * 0.32); c.lineTo(-headR * 0.62, -headR * 1.16); c.lineTo(-headR * 0.08, -headR * 0.78); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(headR * 0.8, -headR * 0.32); c.lineTo(headR * 0.62, -headR * 1.16); c.lineTo(headR * 0.08, -headR * 0.78); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#f7a3d2";
      c.beginPath(); c.arc(0, 0, headR, 0, TAU); c.fill(); c.stroke();
    }

    // Eyes (skip for frog whose eyes are on top)
    if (deg !== 3) {
      c.fillStyle = "#2b231d";
      c.beginPath();
      c.arc(-headR * 0.34, -headR * 0.08, headR * 0.12, 0, TAU);
      c.arc(headR * 0.34, -headR * 0.08, headR * 0.12, 0, TAU);
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(-headR * 0.37, -headR * 0.12, headR * 0.045, 0, TAU);
      c.arc(headR * 0.31, -headR * 0.12, headR * 0.045, 0, TAU);
      c.fill();
    }
    // Rosy cheeks
    c.fillStyle = "rgba(235, 96, 106, 0.38)";
    c.beginPath();
    c.ellipse(-headR * 0.56, headR * 0.18, headR * 0.18, headR * 0.11, 0, 0, TAU);
    c.ellipse(headR * 0.56, headR * 0.18, headR * 0.18, headR * 0.11, 0, 0, TAU);
    c.fill();

    // Singing mouth / happy smile
    c.strokeStyle = "#4d2b18";
    c.lineWidth = Math.max(1.3, s * 0.045);
    c.lineCap = "round";
    if (happy > 0.25 && deg !== 2 && deg !== 4) {
      c.fillStyle = "#c94b59";
      c.beginPath();
      c.ellipse(0, headR * 0.34, headR * 0.22, headR * (0.12 + happy * 0.16), 0, 0, TAU);
      c.fill();
      c.stroke();
    } else if (deg !== 2 && deg !== 4) {
      c.beginPath();
      c.arc(0, headR * 0.18, headR * 0.24, 0.2, Math.PI - 0.2);
      c.stroke();
    }

    // Little painted wooden collar accent
    c.fillStyle = col;
    c.strokeStyle = dk;
    c.lineWidth = Math.max(1, s * 0.03);
    rrect(c, -headR * 0.62, headR * 0.72, headR * 1.24, headR * 0.36, headR * 0.15);
    c.fill();
    c.stroke();
    c.restore();
  }

  /* Draw a wooden spoked wheel. */
  function drawWheel(c, x, y, r, angle, rimCol) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    // Outer tire
    c.fillStyle = "#4b2c1a";
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    // Painted wooden rim
    c.fillStyle = rimCol || "#d99a4e";
    c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.fill();
    // Spokes
    c.strokeStyle = "#fff1d6";
    c.lineWidth = Math.max(1.4, r * 0.14);
    for (var i = 0; i < 4; i++) {
      var a = (i * Math.PI) / 4;
      c.beginPath();
      c.moveTo(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65);
      c.lineTo(-Math.cos(a) * r * 0.65, -Math.sin(a) * r * 0.65);
      c.stroke();
    }
    // Brass hub
    c.fillStyle = "#f2c14e";
    c.strokeStyle = "#8c5b19";
    c.lineWidth = Math.max(1, r * 0.08);
    c.beginPath(); c.arc(0, 0, r * 0.28, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }

  /* Draw Toby the Red Wooden Steam Engine. */
  function drawLocomotive(c, x, y, w, h, wheelAng, chugBounce, glow, headlampGlow) {
    c.save();
    c.translate(x, y - chugBounce);
    var wheelR = h * 0.24;
    var baseY = h * 0.34;

    // Ground shadow
    c.fillStyle = "rgba(74, 46, 22, 0.22)";
    c.beginPath(); c.ellipse(0, baseY + wheelR * 0.85, w * 0.54, wheelR * 0.34, 0, 0, TAU); c.fill();

    // Wooden chassis beam
    c.fillStyle = "#8a4b24";
    c.strokeStyle = "#542a10";
    c.lineWidth = Math.max(1.5, h * 0.025);
    rrect(c, -w * 0.48, baseY - h * 0.14, w * 0.96, h * 0.22, h * 0.08);
    c.fill(); c.stroke();

    // Cowcatcher (wooden plow on right front)
    c.fillStyle = "#f2b844";
    c.beginPath();
    c.moveTo(w * 0.44, baseY - h * 0.06);
    c.lineTo(w * 0.60, baseY + h * 0.10);
    c.lineTo(w * 0.44, baseY + h * 0.10);
    c.closePath();
    c.fill(); c.stroke();

    // Cab (left side of engine)
    var cabW = w * 0.44, cabH = h * 0.64;
    var cabX = -w * 0.46, cabY = baseY - cabH - h * 0.08;
    var cabGrad = c.createLinearGradient(cabX, cabY, cabX, cabY + cabH);
    cabGrad.addColorStop(0, "#ec4c3b");
    cabGrad.addColorStop(1, "#b8281c");
    c.fillStyle = cabGrad;
    rrect(c, cabX, cabY, cabW, cabH, h * 0.09);
    c.fill(); c.stroke();

    // Cab arched roof (beechwood gold)
    c.fillStyle = "#e8a948";
    rrect(c, cabX - w * 0.05, cabY - h * 0.10, cabW + w * 0.10, h * 0.16, h * 0.08);
    c.fill(); c.stroke();

    // Cab window
    c.fillStyle = "#fff4d1";
    rrect(c, cabX + cabW * 0.18, cabY + cabH * 0.16, cabW * 0.64, cabH * 0.40, h * 0.07);
    c.fill();
    c.strokeStyle = "#8a4b24";
    c.stroke();

    // Boiler (right side of engine)
    var bX = -w * 0.04, bW = w * 0.50, bH = h * 0.44;
    var bY = baseY - bH - h * 0.08;
    var boilGrad = c.createLinearGradient(bX, bY, bX, bY + bH);
    boilGrad.addColorStop(0, "#f56351");
    boilGrad.addColorStop(0.5, "#d93529");
    boilGrad.addColorStop(1, "#9c1e16");
    c.fillStyle = boilGrad;
    rrect(c, bX, bY, bW, bH, h * 0.12);
    c.fill(); c.stroke();

    // Brass boiler bands
    c.fillStyle = "#f5cb5c";
    c.fillRect(bX + bW * 0.24, bY, bW * 0.08, bH);
    c.fillRect(bX + bW * 0.62, bY, bW * 0.08, bH);

    // Brass steam dome
    c.fillStyle = "#f5cb5c";
    c.beginPath(); c.arc(bX + bW * 0.28, bY, h * 0.12, Math.PI, 0); c.fill(); c.stroke();

    // Flared brass smokestack
    var smX = bX + bW * 0.72, smY = bY - h * 0.26;
    c.fillStyle = "#4d2f1e";
    c.beginPath();
    c.moveTo(smX - h * 0.09, bY + 2);
    c.lineTo(smX - h * 0.14, smY);
    c.lineTo(smX + h * 0.14, smY);
    c.lineTo(smX + h * 0.09, bY + 2);
    c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = "#f5cb5c";
    rrect(c, smX - h * 0.16, smY - h * 0.05, h * 0.32, h * 0.09, h * 0.04);
    c.fill(); c.stroke();

    // Glowing headlamp + warm beam
    if (headlampGlow > 0.05) {
      var beam = c.createLinearGradient(bX + bW, bY + bH * 0.35, bX + bW + w * 0.7, bY + bH * 0.35);
      beam.addColorStop(0, "rgba(255, 240, 160, " + (0.45 * headlampGlow).toFixed(2) + ")");
      beam.addColorStop(1, "rgba(255, 240, 160, 0)");
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(bX + bW, bY + bH * 0.18);
      c.lineTo(bX + bW + w * 0.72, bY - h * 0.12);
      c.lineTo(bX + bW + w * 0.72, bY + bH + h * 0.22);
      c.lineTo(bX + bW, bY + bH * 0.56);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#fff4a8";
    c.beginPath(); c.arc(bX + bW + h * 0.02, bY + bH * 0.28, h * 0.09, 0, TAU); c.fill(); c.stroke();

    // Friendly smiling face on the front wooden nose
    var faceX = bX + bW * 0.86, faceY = bY + bH * 0.62;
    c.fillStyle = "#2b1d14";
    c.beginPath(); c.arc(faceX - h * 0.04, faceY - h * 0.04, h * 0.032, 0, TAU); c.fill();
    c.fillStyle = "#fff";
    c.beginPath(); c.arc(faceX - h * 0.05, faceY - h * 0.05, h * 0.012, 0, TAU); c.fill();
    c.strokeStyle = "#4d1f12";
    c.lineWidth = Math.max(1.3, h * 0.024);
    c.beginPath(); c.arc(faceX - h * 0.02, faceY + h * 0.03, h * 0.06, 0.1, Math.PI * 0.85); c.stroke();

    // Glow halo when singing
    if (glow > 0.05) {
      c.strokeStyle = "rgba(255, 240, 168, " + (glow * 0.85).toFixed(2) + ")";
      c.lineWidth = Math.max(2, h * 0.045);
      rrect(c, -w * 0.50, cabY - h * 0.12, w * 1.02, h * 0.88, h * 0.14);
      c.stroke();
    }

    // Wheels + animated coupling rod
    var wx1 = -w * 0.28, wx2 = w * 0.04, wx3 = w * 0.34;
    var wy = baseY + wheelR * 0.18;
    drawWheel(c, wx1, wy, wheelR * 1.08, wheelAng, "#f0b44c");
    drawWheel(c, wx2, wy + wheelR * 0.10, wheelR * 0.92, wheelAng, "#f0b44c");
    drawWheel(c, wx3, wy + wheelR * 0.10, wheelR * 0.92, wheelAng, "#f0b44c");

    // Brass coupling rod
    var rx = Math.cos(wheelAng) * wheelR * 0.42;
    var ry = Math.sin(wheelAng) * wheelR * 0.42;
    c.strokeStyle = "#f7d774";
    c.lineWidth = Math.max(2.2, h * 0.045);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(wx1 + rx, wy + ry);
    c.lineTo(wx3 + rx, wy + wheelR * 0.10 + ry);
    c.stroke();
    c.restore();
  }

  /* Draw one Painted Beechwood Harmony Carriage holding a big numbered note block + wooden animal. */
  function drawCarriage(c, x, y, w, h, deg, wheelAng, bounce, glow) {
    c.save();
    c.translate(x, y - bounce);
    var col = COL[deg], dk = DARK[deg], lt = LIGHT[deg];
    var wheelR = h * 0.21;
    var baseY = h * 0.34;

    // Shadow
    c.fillStyle = "rgba(74, 46, 22, 0.20)";
    c.beginPath(); c.ellipse(0, baseY + wheelR * 0.85, w * 0.48, wheelR * 0.32, 0, 0, TAU); c.fill();

    // Glowing chord halo behind carriage when harmony blooms
    if (glow > 0.05) {
      var rg = c.createRadialGradient(0, -h * 0.08, w * 0.1, 0, -h * 0.08, w * 0.78);
      rg.addColorStop(0, "rgba(255, 248, 200, " + (0.68 * glow).toFixed(2) + ")");
      rg.addColorStop(0.6, lt + "44");
      rg.addColorStop(1, "rgba(255, 255, 255, 0)");
      c.fillStyle = rg;
      c.beginPath(); c.arc(0, -h * 0.08, w * 0.78, 0, TAU); c.fill();
    }

    // Wooden passenger peeking out behind the note block
    drawWoodenAnimal(c, 0, baseY - h * 0.66, Math.min(w, h) * 0.72, deg, glow * 0.7, glow);

    // Painted wooden Note-Block body
    var bkW = w * 0.86, bkH = h * 0.56;
    var bkX = -bkW * 0.5, bkY = baseY - bkH - h * 0.06;
    var bg = c.createLinearGradient(bkX, bkY, bkX, bkY + bkH);
    bg.addColorStop(0, lt);
    bg.addColorStop(0.28, col);
    bg.addColorStop(1, dk);
    c.fillStyle = bg;
    c.strokeStyle = "#5c3318";
    c.lineWidth = Math.max(1.5, h * 0.025);
    rrect(c, bkX, bkY, bkW, bkH, h * 0.11);
    c.fill(); c.stroke();

    // Subtle wooden bevel highlight
    c.strokeStyle = "rgba(255, 250, 232, 0.45)";
    c.lineWidth = Math.max(1.2, h * 0.02);
    rrect(c, bkX + 3, bkY + 3, bkW - 6, bkH - 6, h * 0.08);
    c.stroke();

    // Big crisp cream scale-degree numeral (1..7)
    var fs = Math.round(Math.min(bkW * 0.56, bkH * 0.72));
    c.font = "900 " + fs + "px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "rgba(58, 28, 12, 0.35)";
    c.fillText(DEGREES[deg], 0, bkY + bkH * 0.54 + 2);
    c.fillStyle = "#fffaf0";
    c.fillText(DEGREES[deg], 0, bkY + bkH * 0.53);

    // Beechwood flatbed chassis
    c.fillStyle = "#d9a66c";
    c.strokeStyle = "#6e411d";
    c.lineWidth = Math.max(1.5, h * 0.024);
    rrect(c, -w * 0.50, baseY - h * 0.10, w, h * 0.18, h * 0.07);
    c.fill(); c.stroke();

    // Wheels
    drawWheel(c, -w * 0.27, baseY + wheelR * 0.22, wheelR, wheelAng, "#e6ad5e");
    drawWheel(c, w * 0.27, baseY + wheelR * 0.22, wheelR, wheelAng, "#e6ad5e");
    c.restore();
  }

  /* Draw a painted wooden Melody Bell-Arch along the upper panoramic railway. */
  function drawBellArch(c, x, trackY, deg, archH, isNext, isDone, swing, pulse, beatBob) {
    c.save();
    var col = COL[deg], dk = DARK[deg], lt = LIGHT[deg];
    var archW = Math.max(36, archH * 0.58);
    var topY = trackY - archH - (isNext ? beatBob * 4 : 0);

    // Warm golden aura on the next active arch
    if (isNext) {
      var rg = c.createRadialGradient(x, topY + archW * 0.35, archW * 0.15, x, topY + archW * 0.35, archW * 1.15);
      rg.addColorStop(0, "rgba(255, 244, 175, 0.85)");
      rg.addColorStop(0.55, lt + "55");
      rg.addColorStop(1, "rgba(255, 244, 175, 0)");
      c.fillStyle = rg;
      c.beginPath(); c.arc(x, topY + archW * 0.35, archW * 1.15, 0, TAU); c.fill();
    }

    // Wooden arch pillars & curved top
    c.lineCap = "round";
    c.strokeStyle = isDone ? "rgba(180, 145, 110, 0.55)" : dk;
    c.lineWidth = Math.max(8, archW * 0.22);
    c.beginPath();
    c.moveTo(x - archW * 0.48, trackY);
    c.lineTo(x - archW * 0.48, topY + archW * 0.48);
    c.arc(x, topY + archW * 0.48, archW * 0.48, Math.PI, 0, false);
    c.lineTo(x + archW * 0.48, trackY);
    c.stroke();

    c.strokeStyle = isDone ? "#d9c3a3" : col;
    c.lineWidth = Math.max(5.5, archW * 0.15);
    c.beginPath();
    c.moveTo(x - archW * 0.48, trackY);
    c.lineTo(x - archW * 0.48, topY + archW * 0.48);
    c.arc(x, topY + archW * 0.48, archW * 0.48, Math.PI, 0, false);
    c.lineTo(x + archW * 0.48, trackY);
    c.stroke();

    // Hanging brass bell inside arch
    c.save();
    c.translate(x, topY + archW * 0.08);
    c.rotate(swing);
    var bellR = archW * 0.30 * (1 + pulse * 0.16);
    var bg = c.createLinearGradient(-bellR, 0, bellR, bellR * 1.2);
    bg.addColorStop(0, "#fff2a6");
    bg.addColorStop(0.5, "#f0b93c");
    bg.addColorStop(1, "#b57614");
    c.fillStyle = isDone ? "#e6d2a8" : bg;
    c.strokeStyle = "#7a4d0e";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-bellR * 0.55, bellR * 0.2);
    c.quadraticCurveTo(-bellR * 0.65, bellR * 0.95, -bellR * 0.95, bellR * 1.18);
    c.lineTo(bellR * 0.95, bellR * 1.18);
    c.quadraticCurveTo(bellR * 0.65, bellR * 0.95, bellR * 0.55, bellR * 0.2);
    c.arc(0, bellR * 0.2, bellR * 0.55, 0, Math.PI, true);
    c.closePath();
    c.fill(); c.stroke();
    // Clapper
    c.fillStyle = "#8c5712";
    c.beginPath(); c.arc(0, bellR * 1.28, bellR * 0.22, 0, TAU); c.fill();
    c.restore();

    // Wooden Scale-Degree Medallion at top of arch (1..7)
    var medR = Math.max(13, archW * 0.36) * (isNext ? 1.14 + pulse * 0.12 : 1);
    c.fillStyle = isDone ? "#e6d5bc" : col;
    c.strokeStyle = isNext ? "#fff9e0" : dk;
    c.lineWidth = isNext ? 3 : 2;
    c.beginPath(); c.arc(x, topY, medR, 0, TAU); c.fill(); c.stroke();

    c.font = "900 " + Math.round(medR * 1.18) + "px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = isDone ? "#8f7556" : "#fffaf0";
    c.fillText(DEGREES[deg], x, topY + 1);

    c.restore();
  }

  /* Draw a charming Scandinavian wooden tree. */
  function drawWoodTree(c, x, y, s, col) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "#8f5932";
    rrect(c, -s * 0.12, -s * 0.42, s * 0.24, s * 0.46, s * 0.06);
    c.fill();
    c.fillStyle = col;
    c.beginPath(); c.arc(0, -s * 0.72, s * 0.42, 0, TAU); c.fill();
    c.fillStyle = "rgba(255, 250, 224, 0.22)";
    c.beginPath(); c.arc(-s * 0.12, -s * 0.84, s * 0.16, 0, TAU); c.fill();
    c.restore();
  }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var W = 390, H = 844, dpr = 1;
    var running = false, raf = 0, lastTs = 0, time = 0;

    // Song & train state
    var songIdx = 0;
    var stepIdx = 0;          // next melody step to play (0..steps.length)
    var activeChord = "C";
    var mode = "play";        // "play" | "parade"
    var taps = 0, chordsPlayed = 0, songsFinished = 0;

    // Smooth camera / animation state
    var scrollPos = 0, scrollTarget = 0;
    var wheelAngle = 0;
    var trainBoost = 0;
    var engineGlow = 0;
    var chordGlow = 0;
    var carriageGlows = [0, 0, 0, 0];
    var bellSwings = [];
    var archPulses = [];
    var puffs = [];           // steam chord rings & note clouds
    var confetti = [];
    var sparkles = [];

    // Express Harmony Parade (finale) scheduling on the shared 96 BPM beat
    var paradeStep = 0;
    var paradeNextBeat = 0;
    var paradeEndAt = 0;

    // Cached hitboxes
    var signBox = { x: 0, y: 0, w: 0, h: 0 };
    var playBox = { x: 0, y: 0, w: 0, h: 0 };
    var autoPlays = 0;
    var carriageBoxes = [];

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
      bellSwings = s.steps.map(function () { return 0; });
      archPulses = s.steps.map(function () { return 0; });
      paradeStep = 0;
      paradeNextBeat = 0;
      paradeEndAt = 0;
      chordGlow = 0.7;
      carriageGlows = [0.7, 0.7, 0.7, 0.7];
    }

    function reset() {
      taps = 0; chordsPlayed = 0; songsFinished = 0;
      puffs = []; confetti = []; sparkles = [];
      resetSong(0);
    }

    function spawnSteamChord(chKey, focusIdx) {
      var ch = CHORDS[chKey] || CHORDS.C;
      var degs = ch.degs;
      // Puff from each carriage + Toby's smokestack
      for (var i = 0; i < degs.length; i++) {
        var box = carriageBoxes[i];
        var px = box ? box.cx : W * (0.25 + i * 0.14);
        var py = box ? box.cy - box.h * 0.45 : H * 0.68;
        puffs.push({
          x: px, y: py,
          vx: (Math.random() - 0.5) * 18,
          vy: -(36 + Math.random() * 22),
          r: (focusIdx === i ? 24 : 18),
          deg: degs[i],
          life: 1.0
        });
      }
      // Extra warm cream puff from Toby's brass smokestack
      var lBox = carriageBoxes.loco;
      if (lBox) {
        puffs.push({
          x: lBox.sx, y: lBox.sy,
          vx: -12 + Math.random() * 24,
          vy: -48,
          r: 22,
          deg: -1,
          label: ch.name,
          life: 1.0
        });
      }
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
        carriageGlows[i] = (focusIdx == null || focusIdx === i) ? 1.0 : 0.78;
      }
      chordsPlayed++;
      spawnSteamChord(activeChord, focusIdx);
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
        trainBoost = Math.max(trainBoost, 1.0);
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
      bellSwings[stepIdx] = 0.65;
      archPulses[stepIdx] = 1.0;
      engineGlow = 1.0;
      trainBoost = 1.6;
      scrollTarget = stepIdx + 1;

      if (opts.onMelody) opts.onMelody(st.d, null, "tap");
      if (st.h || chordChanged || stepIdx === 0) {
        bloomChord(st.ch, null);
      }
      // Sparkles around the active arch
      var ax = archScreenX(stepIdx);
      var ay = trackCurveY(ax) - archHeightFor(st.d);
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
        // Brief pause then start Grand Station Express Harmony Parade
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
      // 1. Song Signpost (top-right wooden sign)
      if (x >= signBox.x - 8 && x <= signBox.x + signBox.w + 8 &&
          y >= signBox.y - 8 && y <= signBox.y + signBox.h + 8) {
        if (mode === "auto") haltSound();
        resetSong(songIdx + 1);   // switching songs also stops any play-through
        bloomChord(activeChord, null);
        return;
      }
      // 2. Any Harmony Carriage directly tapped -> bloom full harmony chord!
      for (var i = 0; i < carriageBoxes.length; i++) {
        var b = carriageBoxes[i];
        if (x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 16 && y <= b.y + b.h + 10) {
          taps++;
          bloomChord(activeChord, null, i);
          return;
        }
      }
      // 3. Anywhere else (sky, hills, bell-arches, locomotive, track) -> advance melody + harmony!
      advanceMelody();
    }

    /* Geometry helpers responsive to both portrait (390x844) and landscape (844x390). */
    function portrait() { return H >= W; }
    function trackCurveY(x) {
      var base = H * (H > W ? 0.50 : 0.54);
      var amp = Math.min(26, H * 0.032);
      return base + Math.sin((x / W) * Math.PI * 1.4 - 0.3) * amp;
    }
    function archSpacing() {
      var vis = W < 500 ? 3.8 : 5.4;
      return Math.max(76, Math.min(148, W / vis));
    }
    function archScreenX(idx) {
      var leadX = W * (W < 500 ? 0.25 : 0.22);
      return leadX + (idx - scrollPos) * archSpacing();
    }
    function archHeightFor(deg) {
      var minH = Math.max(54, H * 0.095);
      var maxH = Math.max(108, H * (H > W ? 0.20 : 0.24));
      return minH + (deg / 6) * (maxH - minH);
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
          bellSwings[paradeStep] = 0.65;
          archPulses[paradeStep] = 1.0;
          engineGlow = 1.0;
          trainBoost = 1.5;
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

    function drawBackground(beatPhase) {
      // Warm sunlit Nordic gouache sky
      var sky = ctx.createLinearGradient(0, 0, 0, H * 0.64);
      sky.addColorStop(0, "#fff5db");
      sky.addColorStop(0.52, "#d8eef8");
      sky.addColorStop(1, "#bde0f0");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Smiling golden wooden sun (top-left-ish, clear of exit button)
      var sunX = W * (W < 500 ? 0.16 : 0.14);
      var sunY = H * (H > W ? 0.16 : 0.18);
      var sunR = Math.max(20, Math.min(34, Math.min(W, H) * 0.055));
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.rotate(time * 0.18);
      ctx.fillStyle = "#f9c74f";
      for (var r = 0; r < 10; r++) {
        ctx.rotate(TAU / 10);
        rrect(ctx, -sunR * 0.12, -sunR * 1.48, sunR * 0.24, sunR * 0.42, sunR * 0.1);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "#ffd966";
      ctx.strokeStyle = "#e09f24";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, TAU); ctx.fill(); ctx.stroke();

      // Drifting cream gouache clouds
      ctx.fillStyle = "rgba(255, 252, 244, 0.88)";
      for (var ci = 0; ci < 3; ci++) {
        var cx = ((ci * W * 0.38 + time * (10 + ci * 4)) % (W + 140)) - 70;
        var cy = H * (0.11 + ci * 0.06);
        var cs = Math.max(18, Math.min(30, W * 0.05));
        ctx.beginPath();
        ctx.arc(cx, cy, cs, 0, TAU);
        ctx.arc(cx + cs * 0.85, cy + cs * 0.12, cs * 0.78, 0, TAU);
        ctx.arc(cx - cs * 0.85, cy + cs * 0.16, cs * 0.72, 0, TAU);
        ctx.fill();
      }

      // Distant warm ochre hills
      ctx.fillStyle = "#d9c98a";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.56);
      ctx.quadraticCurveTo(W * 0.28, H * 0.38, W * 0.56, H * 0.48);
      ctx.quadraticCurveTo(W * 0.82, H * 0.56, W, H * 0.42);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      // Midground sage-green rolling meadow
      ctx.fillStyle = "#96c77e";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.48);
      ctx.quadraticCurveTo(W * 0.32, H * 0.43, W * 0.62, H * 0.51);
      ctx.quadraticCurveTo(W * 0.85, H * 0.56, W, H * 0.47);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      // Little painted wooden trees & a red-roofed cottage on the hill
      var treeS = Math.max(24, Math.min(38, Math.min(W, H) * 0.065));
      drawWoodTree(ctx, W * 0.12, H * 0.49, treeS, "#5f9e52");
      drawWoodTree(ctx, W * 0.84, H * 0.50, treeS * 0.92, "#4f8f48");
      drawWoodTree(ctx, W * 0.92, H * 0.52, treeS * 0.78, "#7ab85a");

      // Cozy wooden village cottage
      var cotX = W * 0.72, cotY = H * 0.48, cotS = treeS * 0.82;
      ctx.fillStyle = "#fff1d6";
      ctx.strokeStyle = "#8a5a36";
      ctx.lineWidth = 1.6;
      ctx.fillRect(cotX - cotS * 0.5, cotY - cotS * 0.6, cotS, cotS * 0.62);
      ctx.strokeRect(cotX - cotS * 0.5, cotY - cotS * 0.6, cotS, cotS * 0.62);
      ctx.fillStyle = "#d94b3b";
      ctx.beginPath();
      ctx.moveTo(cotX - cotS * 0.65, cotY - cotS * 0.58);
      ctx.lineTo(cotX, cotY - cotS * 1.12);
      ctx.lineTo(cotX + cotS * 0.65, cotY - cotS * 0.58);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Warm beechwood foreground toy-train table deck
      var deckY = H * (H > W ? 0.60 : 0.62);
      var wood = ctx.createLinearGradient(0, deckY, 0, H);
      wood.addColorStop(0, "#f2d6a7");
      wood.addColorStop(0.18, "#e6be83");
      wood.addColorStop(1, "#c99559");
      ctx.fillStyle = wood;
      ctx.fillRect(0, deckY, W, H - deckY);

      // Soft wood-grain horizontal lines
      ctx.strokeStyle = "rgba(138, 86, 36, 0.10)";
      ctx.lineWidth = 1.5;
      for (var gy = deckY + 14; gy < H; gy += 18) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
      // Beveled wooden table edge
      ctx.fillStyle = "#b87f44";
      ctx.fillRect(0, deckY, W, 6);
    }

    function drawUpperRailway(beatBob) {
      var s = curSong();
      // Beechwood curved track bed
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "#8c572b";
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 24) {
        var y = trackCurveY(x);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = "#edd09f";
      ctx.lineWidth = 9;
      ctx.stroke();

      // Wooden ties along the track
      ctx.strokeStyle = "#a36a39";
      ctx.lineWidth = 3;
      var tieOff = (scrollPos * archSpacing()) % 22;
      for (var tx = -tieOff; tx < W + 22; tx += 22) {
        var ty = trackCurveY(tx);
        ctx.beginPath(); ctx.moveTo(tx, ty - 6); ctx.lineTo(tx, ty + 6); ctx.stroke();
      }
      ctx.restore();

      // Melody Bell-Arches for visible steps
      var activeIdx = (mode === "parade" || mode === "auto") ? Math.max(0, paradeStep - 1) : stepIdx;
      for (var i = 0; i < s.steps.length; i++) {
        var ax = archScreenX(i);
        if (ax < -90 || ax > W + 90) continue;
        var st = s.steps[i];
        var isNext = (mode === "play" && i === stepIdx) || ((mode === "parade" || mode === "auto") && i === paradeStep - 1);
        var isDone = (mode === "play" && i < stepIdx);
        drawBellArch(
          ctx, ax, trackCurveY(ax), st.d, archHeightFor(st.d),
          isNext, isDone, bellSwings[i] || 0, archPulses[i] || 0, beatBob
        );
      }

      // Grand Wooden Station at the end of the song
      var stX = archScreenX(s.steps.length);
      if (stX > -120 && stX < W + 140) {
        var stY = trackCurveY(stX);
        var sw = Math.max(66, Math.min(96, W * 0.14));
        var sh = sw * 0.92;
        ctx.fillStyle = "#fff1d6";
        ctx.strokeStyle = "#7a4620";
        ctx.lineWidth = 2;
        rrect(ctx, stX - sw * 0.5, stY - sh, sw, sh, 8);
        ctx.fill(); ctx.stroke();
        // Red station roof
        ctx.fillStyle = "#d93b2e";
        ctx.beginPath();
        ctx.moveTo(stX - sw * 0.62, stY - sh + 4);
        ctx.lineTo(stX, stY - sh * 1.48);
        ctx.lineTo(stX + sw * 0.62, stY - sh + 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Station clock
        ctx.fillStyle = "#fffaf0";
        ctx.beginPath(); ctx.arc(stX, stY - sh * 0.68, sw * 0.18, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#4d2c18";
        ctx.beginPath(); ctx.moveTo(stX, stY - sh * 0.68); ctx.lineTo(stX, stY - sh * 0.80);
        ctx.moveTo(stX, stY - sh * 0.68); ctx.lineTo(stX + sw * 0.09, stY - sh * 0.65); ctx.stroke();
      }
    }

    function drawHeroTrain(beatBob) {
      var ch = CHORDS[activeChord] || CHORDS.C;
      var degs = ch.degs;
      var nCars = degs.length;

      // Foreground railway rail on the beechwood table
      var railY = H * (H > W ? 0.835 : 0.855);
      ctx.fillStyle = "#8a5228";
      ctx.fillRect(0, railY, W, 10);
      ctx.fillStyle = "#f2d6a7";
      ctx.fillRect(0, railY + 2, W, 5);
      ctx.fillStyle = "#6e3e1c";
      var tOff = (wheelAngle * 14) % 28;
      for (var tx = -tOff; tx < W + 28; tx += 28) {
        ctx.fillRect(tx, railY + 8, 10, 6);
      }

      // Compute responsive sizing so Locomotive + up to 4 Harmony Carriages ALWAYS fit cleanly!
      var maxTrainW = W - Math.max(24, W * 0.06);
      var gap = Math.max(7, Math.min(14, W * 0.018));
      // Train proportions: locoW = 1.48 * unit, each carW = 1.0 * unit
      var unitW = (maxTrainW - gap * nCars) / (1.48 + nCars);
      var maxH = H * (H > W ? 0.165 : 0.24);
      var carW = Math.min(unitW, maxH * 1.05, 112);
      var carH = Math.min(maxH, carW * 1.04);
      var locoW = carW * 1.48;
      var locoH = carH * 1.16;

      var totalW = locoW + nCars * carW + nCars * gap;
      var startX = (W - totalW) * 0.5;
      var carBaseY = railY - carH * 0.44;
      var locoBaseY = railY - locoH * 0.46;

      carriageBoxes = [];
      // Draw Harmony Carriages from left to right, coupled to Toby on the right!
      for (var i = 0; i < nCars; i++) {
        var cx = startX + i * (carW + gap) + carW * 0.5;
        var cy = carBaseY;
        var glow = carriageGlows[i] || 0;
        var bounce = glow * 10 + beatBob * 2.5;
        // Brass coupling link to next car/loco
        ctx.strokeStyle = "#d99b38";
        ctx.lineWidth = Math.max(3, carH * 0.06);
        ctx.beginPath();
        ctx.moveTo(cx + carW * 0.46, cy + carH * 0.28);
        ctx.lineTo(cx + carW * 0.5 + gap + 6, cy + carH * 0.28);
        ctx.stroke();

        drawCarriage(ctx, cx, cy, carW, carH, degs[i], wheelAngle, bounce, glow);
        carriageBoxes.push({
          x: cx - carW * 0.5, y: cy - carH * 0.65, w: carW, h: carH * 1.25,
          cx: cx, cy: cy, deg: degs[i]
        });
      }

      // Draw Toby the Red Wooden Steam Engine at the front (right)
      var locoX = startX + nCars * (carW + gap) + locoW * 0.5;
      var locoBounce = engineGlow * 8 + beatBob * 3.5;
      drawLocomotive(ctx, locoX, locoBaseY, locoW, locoH, wheelAngle, locoBounce, engineGlow, 0.35 + engineGlow * 0.65);
      carriageBoxes.loco = {
        x: locoX, y: locoBaseY,
        sx: locoX + locoW * 0.32,
        sy: locoBaseY - locoH * 0.52
      };

    }

    function drawHUD() {
      var s = curSong();
      // Top-right Wooden Song Signpost (safe from top-left exit button)
      var pad = 12;
      var sh = 40;
      var sw = Math.min(208, Math.max(146, W * 0.46));
      var sx = W - sw - pad;
      var sy = 12;
      signBox = { x: sx, y: sy, w: sw, h: sh };

      ctx.save();
      ctx.fillStyle = "#8a4b24";
      ctx.strokeStyle = "#fff2d1";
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

      else { pg.addColorStop(0, "#ffe7a0"); pg.addColorStop(1, "#d9902f"); }

      ctx.fillStyle = pg;

      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5, 0, TAU); ctx.fill();

      ctx.strokeStyle = "#fff6dc"; ctx.lineWidth = 2.5; ctx.stroke();

      ctx.strokeStyle = "#8a4b24"; ctx.lineWidth = 1.2;

      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5 + 1.5, 0, TAU); ctx.stroke();

      if (isAuto) {

        ctx.fillStyle = "#fff8ec";

        rrect(ctx, pcx - pd * 0.17, pcy - pd * 0.17, pd * 0.34, pd * 0.34, pd * 0.06); ctx.fill();

      } else {

        ctx.fillStyle = "#5c2e12";

        ctx.beginPath();

        ctx.moveTo(pcx - pd * 0.13, pcy - pd * 0.21);

        ctx.lineTo(pcx + pd * 0.22, pcy);

        ctx.lineTo(pcx - pd * 0.13, pcy + pd * 0.21);

        ctx.closePath(); ctx.fill();

      }

      ctx.restore();


      // Warm Wooden Chord Badge in the clean sky HUD (zero overlap with train or arches!)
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
      ctx.fillStyle = "rgba(92, 46, 18, 0.84)";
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

      // Bottom wooden progress rail (dots for song steps)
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
        ctx.fillStyle = done ? COL[s.steps[i].d] : (isCur ? "#fff7d6" : "rgba(92, 48, 20, 0.30)");
        ctx.beginPath();
        ctx.arc(dx, progY, isCur ? 5.5 : 3.5, 0, TAU);
        ctx.fill();
      }
    }

    function drawParticles(dt) {
      // Steam-chord rings rising from carriages & smokestack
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
      trainBoost = Math.max(0, trainBoost - dt * 2.4);
      wheelAngle += dt * (1.2 + trainBoost * 5.2 + ((mode === "parade" || mode === "auto") ? 2.4 : 0));
      engineGlow = Math.max(0, engineGlow - dt * 2.0);
      chordGlow = Math.max(0, chordGlow - dt * 1.4);
      for (var i = 0; i < 4; i++) carriageGlows[i] = Math.max(0, carriageGlows[i] - dt * 1.5);
      for (var b = 0; b < bellSwings.length; b++) {
        if (bellSwings[b]) {
          bellSwings[b] = Math.sin(time * 16 + b) * Math.abs(bellSwings[b]) * Math.pow(0.08, dt);
          if (Math.abs(bellSwings[b]) < 0.01) bellSwings[b] = 0;
        }
        if (archPulses[b]) archPulses[b] = Math.max(0, archPulses[b] - dt * 2.2);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(beatPhase);
      drawUpperRailway(beatBob);
      drawHeroTrain(beatBob);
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

    // Sunlit Nordic sky + meadow + beechwood rail
    var sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#fff4d8");
    sky.addColorStop(0.55, "#cce7f5");
    sky.addColorStop(1, "#9bc97f");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    // Wooden sun
    c.fillStyle = "#ffd65c";
    c.beginPath(); c.arc(W * 0.14, H * 0.24, 11, 0, TAU); c.fill();

    // Beechwood deck
    c.fillStyle = "#e6be83";
    c.fillRect(0, H * 0.72, W, H * 0.28);
    c.fillStyle = "#8a5228";
    c.fillRect(0, H * 0.76, W, 4);

    // 3 mini harmony carriages (1-3-5) + Toby the red engine
    var carW = Math.min(34, W * 0.15), carH = carW * 0.95;
    var locoW = carW * 1.45, locoH = carH * 1.15;
    var gap = 5;
    var tot = locoW + 3 * carW + 3 * gap;
    var sx = (W - tot) * 0.5;
    var degs = [0, 2, 4];
    for (var i = 0; i < 3; i++) {
      drawCarriage(c, sx + i * (carW + gap) + carW * 0.5, H * 0.58, carW, carH, degs[i], 0.4, 0, 0.4);
    }
    drawLocomotive(c, sx + 3 * (carW + gap) + locoW * 0.5, H * 0.54, locoW, locoH, 0.4, 0, 0.3, 0.4);
  }

  window.ChooChooChords = { create: create, preview: preview, SONGS: SONGS, CHORDS: CHORDS };
})();
