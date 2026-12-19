/* Mirror Lake (34th mode): a moonlit Swan Lake mirror world.
   The screen is a still lake split at the waterline.
   - ABOVE the waterline: a midnight sky with moon, stars and drifting mist. The White Swan (Odette)
     glides left along the lake, and a curving ribbon of glowing feathers floats ahead of her; each
     feather's height is its pitch. Touch or glide your finger across the sky / feathers: the White
     Swan swims to the next feather, lifts it and sings its melody note, and its mirrored feather
     below the waterline answers.
   - BELOW the waterline: the mirror world, where the Black Swan (Odile) glides upside-down in
     perfect reflection. The harmony lives here as three or four glowing lily-lanterns (the chord
     tones). Touch the water to make ripples: the lily-lanterns bloom and ring the chord, and the
     Black Swan mirrors the White Swan's pose.
   - The White Swan / Black Swan moon medallion turns the whole lake from moonlit silver (White Swan)
     to a crimson-violet midnight (Black Swan) with different ripple colours.
   - Six swan cameos pick the piece. A big Play / Stop button lets the swans perform the whole piece
     by themselves on the silent tempo clock; touching the lake during playback lets you join in.
   Six public-domain pieces from Tchaikovsky's Swan Lake (1876), none used in any earlier mode.
   Every melody was taken from a published score engraving (MIDI), transposed AS A WHOLE (never note
   by note) into jj's recorded chromatic C4..B4, so every interval is exactly Tchaikovsky's, with
   sharps and flats at their recorded pitch, and matching chords. b = duration in quarter-note beats.
   Only drawing, animation, hit-testing and timing live here; app.js plays all audio. */
(function () {
  "use strict";
  var TAU = Math.PI * 2;
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';

  var CHORDS = {
    "Am": { name: "Am", ids: ["C4", "E4", "A4"] },
    "B": { name: "B", ids: ["Ds4", "Fs4", "B4"] },
    "B7": { name: "B7", ids: ["Ds4", "Fs4", "A4", "B4"] },
    "Bm": { name: "Bm", ids: ["B4", "D4", "Fs4"] },
    "B\u266d": { name: "B♭", ids: ["D4", "F4", "As4"] },
    "B\u266d7": { name: "B♭7", ids: ["D4", "F4", "Gs4", "As4"] },
    "D": { name: "D", ids: ["D4", "Fs4", "A4"] },
    "Edim": { name: "Edim", ids: ["Ds4", "G4", "As4"] },
    "Em": { name: "Em", ids: ["E4", "G4", "B4"] },
    "E\u266dm": { name: "E♭m", ids: ["Ds4", "Fs4", "As4"] },
    "F": { name: "F", ids: ["C4", "F4", "A4"] },
    "F#7": { name: "F#7", ids: ["Cs4", "E4", "Fs4", "As4"] }
  };

  var SONGS = [
    { id: "swan", title: "Swan Theme", sub: "The famous oboe theme by the lake", key: "E minor", steps: [ { m: 71, id: "B4", ch: "Em", b: 2 }, { m: 64, id: "E4", ch: "Am", b: 0.5 }, { m: 66, id: "Fs4", ch: "Am", b: 0.5 }, { m: 67, id: "G4", ch: "Am", b: 0.5 }, { m: 69, id: "A4", ch: "Am", b: 0.5 }, { m: 71, id: "B4", ch: "Em", b: 1.5 }, { m: 67, id: "G4", ch: "Em", b: 0.5 }, { m: 71, id: "B4", ch: "Em", b: 1.5 }, { m: 67, id: "G4", ch: "Em", b: 0.5 }, { m: 71, id: "B4", ch: "Em", b: 1.5 }, { m: 64, id: "E4", ch: "Em", b: 0.5 }, { m: 67, id: "G4", ch: "Edim", b: 0.5 }, { m: 64, id: "E4", ch: "Edim", b: 0.5 }, { m: 60, id: "C4", ch: "Am", b: 0.5 }, { m: 67, id: "G4", ch: "Am", b: 0.5 }, { m: 64, id: "E4", ch: "Em", b: 2.5 }, { m: 69, id: "A4", ch: "Am", b: 0.5 }, { m: 67, id: "G4", ch: "Em", b: 0.5 }, { m: 66, id: "Fs4", ch: "Em", b: 0.5 }, { m: 71, id: "B4", ch: "Em", b: 2 }, { m: 64, id: "E4", ch: "Edim", b: 0.5 }, { m: 66, id: "Fs4", ch: "Edim", b: 0.5 }, { m: 67, id: "G4", ch: "Am", b: 0.5 }, { m: 69, id: "A4", ch: "Am", b: 0.5 }, { m: 71, id: "B4", ch: "Em", b: 1.5 }, { m: 67, id: "G4", ch: "Edim", b: 0.5 }, { m: 71, id: "B4", ch: "B7", b: 1.5 }, { m: 67, id: "G4", ch: "Em", b: 0.5 }, { m: 71, id: "B4", ch: "B7", b: 1.5 }, { m: 64, id: "E4", ch: "Em", b: 0.5 }, { m: 67, id: "G4", ch: "Edim", b: 0.5 }, { m: 64, id: "E4", ch: "Edim", b: 0.5 }, { m: 60, id: "C4", ch: "Am", b: 0.5 }, { m: 67, id: "G4", ch: "Am", b: 0.5 }, { m: 64, id: "E4", ch: "Em", b: 3 }, { m: 64, id: "E4", ch: "Em", b: 1 } ] },
    { id: "cygnets", title: "Dance of the Little Swans", sub: "Four little swans, heads bobbing", key: "B minor", steps: [ { m: 62, id: "D4", ch: "Bm", b: 0.5 }, { m: 62, id: "D4", ch: "Bm", b: 0.5 }, { m: 62, id: "D4", ch: "Bm", b: 0.5 }, { m: 62, id: "D4", ch: "Bm", b: 0.75 }, { m: 61, id: "Cs4", ch: "Bm", b: 0.125 }, { m: 62, id: "D4", ch: "Bm", b: 0.125 }, { m: 64, id: "E4", ch: "Bm", b: 0.5 }, { m: 62, id: "D4", ch: "Bm", b: 0.5 }, { m: 61, id: "Cs4", ch: "Bm", b: 0.5 }, { m: 64, id: "E4", ch: "Bm", b: 0.5 }, { m: 64, id: "E4", ch: "Bm", b: 0.5 }, { m: 64, id: "E4", ch: "Bm", b: 0.5 }, { m: 64, id: "E4", ch: "Bm", b: 0.75 }, { m: 62, id: "D4", ch: "Bm", b: 0.125 }, { m: 64, id: "E4", ch: "Bm", b: 0.125 }, { m: 66, id: "Fs4", ch: "Bm", b: 0.5 }, { m: 64, id: "E4", ch: "Bm", b: 0.5 }, { m: 62, id: "D4", ch: "Bm", b: 0.5 }, { m: 66, id: "Fs4", ch: "Bm", b: 0.5 }, { m: 71, id: "B4", ch: "Bm", b: 0.5 }, { m: 70, id: "As4", ch: "Bm", b: 0.5 }, { m: 66, id: "Fs4", ch: "Bm", b: 2 }, { m: 62, id: "D4", ch: "Bm", b: 0.5 }, { m: 66, id: "Fs4", ch: "Bm", b: 0.5 }, { m: 71, id: "B4", ch: "Bm", b: 0.5 }, { m: 70, id: "As4", ch: "Bm", b: 0.5 }, { m: 66, id: "Fs4", ch: "Bm", b: 2 } ] },
    { id: "waltz", title: "Act I Waltz", sub: "The grand sweeping waltz", key: "D major", steps: [ { m: 66, id: "Fs4", ch: "D", b: 1.5 }, { m: 64, id: "E4", ch: "D", b: 0.5 }, { m: 67, id: "G4", ch: "D", b: 2 }, { m: 66, id: "Fs4", ch: "D", b: 1 }, { m: 66, id: "Fs4", ch: "D", b: 1.5 }, { m: 64, id: "E4", ch: "D", b: 0.5 }, { m: 67, id: "G4", ch: "D", b: 2 }, { m: 66, id: "Fs4", ch: "B7", b: 1 }, { m: 64, id: "E4", ch: "B7", b: 1.5 }, { m: 63, id: "Ds4", ch: "B7", b: 0.5 }, { m: 66, id: "Fs4", ch: "B7", b: 2 }, { m: 64, id: "E4", ch: "B7", b: 1 }, { m: 63, id: "Ds4", ch: "B7", b: 1 }, { m: 64, id: "E4", ch: "B7", b: 1 }, { m: 69, id: "A4", ch: "B7", b: 3 }, { m: 66, id: "Fs4", ch: "B7", b: 1.5 }, { m: 64, id: "E4", ch: "B7", b: 0.5 }, { m: 67, id: "G4", ch: "B7", b: 2 }, { m: 66, id: "Fs4", ch: "D", b: 1 }, { m: 66, id: "Fs4", ch: "D", b: 1.5 }, { m: 64, id: "E4", ch: "D", b: 0.5 }, { m: 67, id: "G4", ch: "D", b: 2 }, { m: 66, id: "Fs4", ch: "D", b: 1 }, { m: 64, id: "E4", ch: "D", b: 1.5 }, { m: 66, id: "Fs4", ch: "D", b: 0.5 }, { m: 62, id: "D4", ch: "D", b: 0.5 }, { m: 66, id: "Fs4", ch: "D", b: 1.5 }, { m: 64, id: "E4", ch: "D", b: 0.5 }, { m: 62, id: "D4", ch: "D", b: 0.5 }, { m: 61, id: "Cs4", ch: "B7", b: 1.5 }, { m: 60, id: "C4", ch: "B7", b: 0.5 }, { m: 61, id: "Cs4", ch: "B7", b: 1 } ] },
    { id: "napolitaine", title: "Neapolitan Dance", sub: "The trumpet tune with a tambourine swing", key: "B major", steps: [ { m: 66, id: "Fs4", ch: "B", b: 0.25 }, { m: 68, id: "Gs4", ch: "B", b: 0.25 }, { m: 71, id: "B4", ch: "B", b: 0.25 }, { m: 70, id: "As4", ch: "B", b: 0.25 }, { m: 68, id: "Gs4", ch: "B", b: 0.25 }, { m: 66, id: "Fs4", ch: "B", b: 0.25 }, { m: 70, id: "As4", ch: "F#7", b: 1 }, { m: 70, id: "As4", ch: "F#7", b: 1.5 }, { m: 68, id: "Gs4", ch: "F#7", b: 0.25 }, { m: 70, id: "As4", ch: "F#7", b: 0.25 }, { m: 71, id: "B4", ch: "F#7", b: 0.25 }, { m: 70, id: "As4", ch: "F#7", b: 0.25 }, { m: 68, id: "Gs4", ch: "F#7", b: 0.25 }, { m: 70, id: "As4", ch: "F#7", b: 0.25 }, { m: 68, id: "Gs4", ch: "B", b: 1 }, { m: 66, id: "Fs4", ch: "B", b: 1.5 }, { m: 66, id: "Fs4", ch: "B", b: 0.25 }, { m: 66, id: "Fs4", ch: "B", b: 0.25 }, { m: 68, id: "Gs4", ch: "B", b: 0.25 }, { m: 66, id: "Fs4", ch: "B", b: 0.25 }, { m: 64, id: "E4", ch: "B", b: 0.25 }, { m: 63, id: "Ds4", ch: "B", b: 0.25 }, { m: 66, id: "Fs4", ch: "F#7", b: 1 }, { m: 64, id: "E4", ch: "F#7", b: 1.5 }, { m: 64, id: "E4", ch: "F#7", b: 0.25 }, { m: 64, id: "E4", ch: "F#7", b: 0.25 }, { m: 66, id: "Fs4", ch: "F#7", b: 0.25 }, { m: 64, id: "E4", ch: "F#7", b: 0.25 }, { m: 63, id: "Ds4", ch: "F#7", b: 0.25 }, { m: 61, id: "Cs4", ch: "F#7", b: 0.25 }, { m: 63, id: "Ds4", ch: "B", b: 1 } ] },
    { id: "czardas", title: "Hungarian Dance (Czardas)", sub: "The slow, proud Hungarian dance", key: "E♭ minor", steps: [ { m: 70, id: "As4", ch: "E♭m", b: 2 }, { m: 68, id: "Gs4", ch: "B♭7", b: 0.25 }, { m: 66, id: "Fs4", ch: "B♭7", b: 0.25 }, { m: 65, id: "F4", ch: "B♭7", b: 1.5 }, { m: 66, id: "Fs4", ch: "E♭m", b: 0.25 }, { m: 65, id: "F4", ch: "E♭m", b: 0.25 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.5 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.5 }, { m: 66, id: "Fs4", ch: "E♭m", b: 0.5 }, { m: 65, id: "F4", ch: "B♭7", b: 2 }, { m: 70, id: "As4", ch: "E♭m", b: 2 }, { m: 68, id: "Gs4", ch: "B♭7", b: 0.25 }, { m: 66, id: "Fs4", ch: "B♭7", b: 0.25 }, { m: 65, id: "F4", ch: "B♭7", b: 1.5 }, { m: 66, id: "Fs4", ch: "E♭m", b: 0.25 }, { m: 65, id: "F4", ch: "E♭m", b: 0.25 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.5 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.5 }, { m: 66, id: "Fs4", ch: "E♭m", b: 0.5 }, { m: 65, id: "F4", ch: "B♭7", b: 2 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.5 }, { m: 62, id: "D4", ch: "E♭m", b: 0.25 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.25 }, { m: 65, id: "F4", ch: "E♭m", b: 0.5 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.25 }, { m: 65, id: "F4", ch: "E♭m", b: 0.25 }, { m: 66, id: "Fs4", ch: "B♭7", b: 0.5 }, { m: 65, id: "F4", ch: "B♭7", b: 0.25 }, { m: 66, id: "Fs4", ch: "B♭7", b: 0.25 }, { m: 70, id: "As4", ch: "B♭7", b: 0.5 }, { m: 68, id: "Gs4", ch: "B♭7", b: 0.25 }, { m: 70, id: "As4", ch: "B♭7", b: 0.25 }, { m: 71, id: "B4", ch: "E♭m", b: 0.75 }, { m: 70, id: "As4", ch: "E♭m", b: 2 }, { m: 63, id: "Ds4", ch: "B♭7", b: 0.5 }, { m: 62, id: "D4", ch: "B♭7", b: 0.25 }, { m: 63, id: "Ds4", ch: "B♭7", b: 0.25 }, { m: 65, id: "F4", ch: "B♭7", b: 0.5 }, { m: 63, id: "Ds4", ch: "E♭m", b: 0.25 }, { m: 65, id: "F4", ch: "E♭m", b: 0.25 }, { m: 66, id: "Fs4", ch: "E♭m", b: 0.5 }, { m: 65, id: "F4", ch: "E♭m", b: 0.25 }, { m: 66, id: "Fs4", ch: "E♭m", b: 0.25 }, { m: 70, id: "As4", ch: "E♭m", b: 0.5 }, { m: 68, id: "Gs4", ch: "B♭7", b: 0.25 }, { m: 70, id: "As4", ch: "B♭7", b: 0.25 }, { m: 71, id: "B4", ch: "B♭7", b: 0.75 }, { m: 70, id: "As4", ch: "B♭7", b: 2 } ] },
    { id: "blackswan", title: "Black Swan Coda", sub: "Odile’s dazzling coda", key: "F major", steps: [ { m: 61, id: "Cs4", ch: "F", b: 0.75 }, { m: 63, id: "Ds4", ch: "F", b: 0.125 }, { m: 61, id: "Cs4", ch: "F", b: 0.125 }, { m: 60, id: "C4", ch: "F", b: 0.5 }, { m: 61, id: "Cs4", ch: "F", b: 0.5 }, { m: 63, id: "Ds4", ch: "F", b: 0.5 }, { m: 65, id: "F4", ch: "F", b: 0.5 }, { m: 66, id: "Fs4", ch: "F", b: 1 }, { m: 68, id: "Gs4", ch: "F", b: 1 }, { m: 69, id: "A4", ch: "F", b: 1 }, { m: 70, id: "As4", ch: "F", b: 2 }, { m: 71, id: "B4", ch: "B♭", b: 1 }, { m: 69, id: "A4", ch: "F", b: 1 }, { m: 70, id: "As4", ch: "F", b: 2 } ] }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  /* Palettes: White Swan = moonlit silver & indigo; Black Swan = crimson-violet midnight. */
  var PAL = {
    white: {
      skyTop: "#070b24", skyMid: "#16204f", skyHor: "#3a4a86",
      waterHor: "#2c3a72", waterBot: "#05081a",
      moon: "#f4f1ff", moonGlow: "rgba(210, 220, 255,",
      star: "230,236,255",
      feather: "#f6f3ff", featherEdge: "#a9b8ee", featherGlow: "rgba(190,205,255,",
      accent: "#dfe6ff", accent2: "#9fb2f0",
      lily: ["#b9c8ff", "#e3d4ff", "#a6f0ea", "#ffd6ee"],
      ripple: "200,214,255",
      text: "#eef1ff", hud: "rgba(12, 16, 44, 0.72)", hudEdge: "rgba(200, 212, 255, 0.55)",
      mist: "170,186,240"
    },
    black: {
      skyTop: "#12030f", skyMid: "#350a2c", skyHor: "#6d1d4c",
      waterHor: "#54153e", waterBot: "#0a020a",
      moon: "#ffd9c2", moonGlow: "rgba(255, 150, 120,",
      star: "255,220,210",
      feather: "#2a0c22", featherEdge: "#ff7aa8", featherGlow: "rgba(255, 110, 160,",
      accent: "#ffd1e0", accent2: "#ff8fb4",
      lily: ["#ff8fb4", "#ffc07a", "#e07aff", "#ff6a7a"],
      ripple: "255,150,190",
      text: "#ffeaf1", hud: "rgba(40, 6, 30, 0.74)", hudEdge: "rgba(255, 150, 190, 0.6)",
      mist: "230,130,170"
    }
  };

  /* ---------- Swan drawing ----------
     A graceful swan seen from the side, facing dir (+1 right, -1 left). (x, y) is the waterline
     point under the body centre. s = body length. */
  function drawSwan(c, x, y, s, o) {
    o = o || {};
    var dir = o.dir || -1;
    var black = !!o.black;
    var flap = o.flap || 0;          // 0..1 wing lift
    var neckUp = o.neck == null ? 0.5 : o.neck; // 0..1 neck stretch
    var sing = o.sing || 0;
    var t = o.t || 0;
    var alpha = o.alpha == null ? 1 : o.alpha;
    var body = black ? "#5c1d4c" : "#fbfbff";
    var shade = black ? "#6a2456" : "#d6dcf2";
    var edge = black ? "#ff7aa8" : "#aeb9e0";
    var beak = black ? "#e23a5a" : "#f29a2e";
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.scale(dir, 1);
    if (o.reflect) c.scale(1, -1);
    var bob = Math.sin(t * 1.7 + (o.phase || 0)) * s * 0.015;
    c.translate(0, bob);

    // glow
    if (sing > 0.02 || o.glow) {
      var g = c.createRadialGradient(0, -s * 0.2, s * 0.1, 0, -s * 0.2, s * 0.95);
      var gc = black ? "255,110,160," : "210,222,255,";
      g.addColorStop(0, "rgba(" + gc + (0.35 * Math.max(sing, o.glow || 0)) + ")");
      g.addColorStop(1, "rgba(" + gc + "0)");
      c.fillStyle = g;
      c.beginPath(); c.arc(0, -s * 0.2, s * 0.95, 0, TAU); c.fill();
    }

    if (black) {
      var rg = c.createRadialGradient(0, -s * 0.2, s * 0.2, 0, -s * 0.2, s * 0.8);
      rg.addColorStop(0, "rgba(255, 140, 185, 0.20)"); rg.addColorStop(1, "rgba(255, 140, 185, 0)");
      c.fillStyle = rg; c.beginPath(); c.arc(0, -s * 0.2, s * 0.8, 0, TAU); c.fill();
    }
    // tail feathers (left, behind)
    c.fillStyle = body;
    c.strokeStyle = black ? "#8e3a70" : edge; c.lineWidth = Math.max(1, s * 0.018);
    c.beginPath();
    c.moveTo(-s * 0.36, -s * 0.2);
    c.quadraticCurveTo(-s * 0.62, -s * 0.34 - flap * s * 0.05, -s * 0.66, -s * 0.2);
    c.quadraticCurveTo(-s * 0.56, -s * 0.08, -s * 0.34, -s * 0.06);
    c.closePath(); c.fill(); c.stroke();

    // body
    var bg = c.createLinearGradient(0, -s * 0.42, 0, 0);
    bg.addColorStop(0, body); bg.addColorStop(1, shade);
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(-s * 0.46, -s * 0.12);
    c.bezierCurveTo(-s * 0.5, -s * 0.34, -s * 0.2, -s * 0.42, s * 0.05, -s * 0.36);
    c.bezierCurveTo(s * 0.3, -s * 0.31, s * 0.42, -s * 0.22, s * 0.36, -s * 0.1);
    c.bezierCurveTo(s * 0.3, s * 0.02, -s * 0.3, s * 0.03, -s * 0.46, -s * 0.12);
    c.closePath(); c.fill(); c.stroke();

    // wing: layered feathers that lift when singing / flapping
    var lift = flap * 0.55 + sing * 0.35;
    c.save();
    c.translate(-s * 0.05, -s * 0.24);
    c.rotate(-lift * 0.9);
    for (var k = 3; k >= 0; k--) {
      var kk = k / 3;
      c.fillStyle = black ? (k % 2 ? "#6e2659" : "#5c1d4c") : (k % 2 ? "#f1f3fd" : "#ffffff");
      c.beginPath();
      c.moveTo(s * 0.2, s * 0.02);
      c.quadraticCurveTo(-s * 0.05, -s * (0.2 + kk * 0.1), -s * (0.34 + kk * 0.08), -s * (0.02 + kk * 0.09) - lift * s * 0.12);
      c.quadraticCurveTo(-s * 0.12, s * (0.12 - kk * 0.02), s * 0.2, s * 0.02);
      c.closePath(); c.fill(); c.stroke();
    }
    c.restore();

    // neck: classic S curve; stretches up a little when singing
    var nx0 = s * 0.3, ny0 = -s * 0.2;
    var up = s * (0.62 + neckUp * 0.12 + sing * 0.06);
    var hx = s * (0.5 + sing * 0.04), hy = -up;
    c.strokeStyle = body; c.lineWidth = s * 0.085; c.lineCap = "round";
    c.beginPath();
    c.moveTo(nx0, ny0);
    c.bezierCurveTo(s * 0.5, -s * 0.3, s * 0.2, -up * 0.72, hx - s * 0.02, hy + s * 0.04);
    c.stroke();
    c.strokeStyle = black ? "rgba(255,156,192,0.55)" : edge; c.lineWidth = Math.max(0.8, s * 0.012);
    c.beginPath();
    c.moveTo(nx0 + s * 0.035, ny0);
    c.bezierCurveTo(s * 0.53, -s * 0.3, s * 0.24, -up * 0.72, hx + s * 0.015, hy + s * 0.04);
    c.stroke();

    // head
    c.fillStyle = body;
    c.beginPath(); c.ellipse(hx + s * 0.02, hy, s * 0.075, s * 0.06, -0.2, 0, TAU); c.fill();
    // beak (opens when singing)
    c.fillStyle = beak;
    var open = sing * s * 0.035;
    c.beginPath();
    c.moveTo(hx + s * 0.08, hy - s * 0.02);
    c.lineTo(hx + s * 0.2, hy + s * 0.005 - open * 0.3);
    c.lineTo(hx + s * 0.08, hy + s * 0.025);
    c.closePath(); c.fill();
    if (open > 0.2) {
      c.beginPath();
      c.moveTo(hx + s * 0.08, hy + s * 0.025);
      c.lineTo(hx + s * 0.18, hy + s * 0.03 + open);
      c.lineTo(hx + s * 0.08, hy + s * 0.045);
      c.closePath(); c.fill();
    }
    // eye
    c.fillStyle = black ? "#ffd1e0" : "#1a1a2e";
    c.beginPath(); c.arc(hx + s * 0.035, hy - s * 0.012, s * 0.013, 0, TAU); c.fill();
    // black swan: red eye and a small crown glint
    if (black) {
      c.fillStyle = "#ff3355";
      c.beginPath(); c.arc(hx + s * 0.035, hy - s * 0.012, s * 0.009, 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawFeather(c, x, y, s, P, o) {
    o = o || {};
    var glow = o.glow || 0, done = !!o.done, next = !!o.next, mirror = !!o.mirror;
    c.save();
    c.translate(x, y);
    c.rotate(o.rot || 0);
    if (mirror) c.scale(1, -1);
    var a = done ? 0.38 : 1;
    if (glow > 0.02 || next) {
      var g = c.createRadialGradient(0, 0, s * 0.1, 0, 0, s * (1.6 + glow * 0.6));
      g.addColorStop(0, P.featherGlow + (0.55 * Math.max(glow, next ? 0.45 + 0.2 * Math.sin((o.t || 0) * 4) : 0)) + ")");
      g.addColorStop(1, P.featherGlow + "0)");
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, s * 2.2, 0, TAU); c.fill();
    }
    c.globalAlpha = a * (mirror ? 0.55 : 1);
    // feather vane
    var fg = c.createLinearGradient(-s * 0.3, -s, s * 0.3, s);
    fg.addColorStop(0, "#ffffff"); fg.addColorStop(0.5, P.feather); fg.addColorStop(1, P.featherEdge);
    c.fillStyle = mirror ? P.featherEdge : fg;
    c.strokeStyle = P.featherEdge; c.lineWidth = Math.max(0.8, s * 0.06);
    c.beginPath();
    c.moveTo(0, s * 0.95);
    c.bezierCurveTo(-s * 0.62, s * 0.35, -s * 0.5, -s * 0.65, s * 0.08, -s * 1.0);
    c.bezierCurveTo(s * 0.55, -s * 0.55, s * 0.5, s * 0.35, 0, s * 0.95);
    c.closePath(); c.fill(); c.stroke();
    // shaft
    c.strokeStyle = mirror ? P.feather : "rgba(120,130,180,0.7)";
    c.lineWidth = Math.max(0.7, s * 0.05);
    c.beginPath(); c.moveTo(0, s * 1.25); c.quadraticCurveTo(s * 0.02, 0, s * 0.06, -s * 0.9); c.stroke();
    c.restore();
  }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var W = 390, H = 844, dpr = 1;
    var running = false, raf = 0, lastTs = 0, time = 0;

    var songIdx = 0;
    var cursor = 0;            // next melody step to play by touch
    var activeChord = "Em";
    var mode = "touch";        // touch | auto
    var mood = "white";        // white | black
    var moodMix = 0;           // 0 white .. 1 black (animated)
    var taps = 0, waterTaps = 0, chordsPlayed = 0, autoPlays = 0, songsFinished = 0;

    // auto playback
    var playStep = 0, nextBeat = 0, lastChordBeat = null, endAt = 0, lastChordTouchBeat = -99;

    // visuals
    var feathers = [];         // per step: glow, lift
    var ripples = [];
    var sparks = [];
    var lilyPulse = [0, 0, 0, 0];
    var whiteSing = 0, blackSing = 0, whiteFlap = 0;
    var swanX = 0, swanTargetX = 0;
    var scroll = 0, scrollTarget = 0;
    var chordFlash = 0;
    var bubbles = [];          // rising chord-name wisps
    var stars = [], mist = [];
    (function () {
      var seed = 11;
      function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
      for (var i = 0; i < 90; i++) stars.push({ x: rnd(), y: rnd(), r: 0.5 + rnd() * 1.4, sp: 0.6 + rnd() * 2.2, ph: rnd() * TAU });
      for (var j = 0; j < 7; j++) mist.push({ x: rnd(), y: rnd(), sp: 0.006 + rnd() * 0.012, w: 0.3 + rnd() * 0.4 });
    })();

    var playBox = { x: 0, y: 0, w: 0, h: 0 };
    var moodBox = { x: 0, y: 0, w: 0, h: 0 };
    var cameos = [];
    var titleBox = { x: 0, y: 0, w: 0, h: 0 };

    // pointer gesture
    var ptr = null;

    function curSong() { return SONGS[songIdx % SONGS.length]; }
    function portrait() { return H >= W; }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(300, r.width || window.innerWidth || 390);
      H = Math.max(300, r.height || window.innerHeight || 844);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    function firstChord(s) { return s.steps.length ? s.steps[0].ch : "Em"; }
    function chordBefore(s, idx) {
      for (var i = Math.min(idx, s.steps.length) - 1; i >= 0; i--) return s.steps[i].ch;
      return firstChord(s);
    }

    function resetSong(idx) {
      songIdx = ((idx % SONGS.length) + SONGS.length) % SONGS.length;
      var s = curSong();
      cursor = 0;
      activeChord = firstChord(s);
      mode = "touch";
      feathers = s.steps.map(function () { return { glow: 0, lift: 0, done: false }; });
      playStep = 0; nextBeat = 0; lastChordBeat = null; endAt = 0;
      scroll = 0; scrollTarget = 0;
      lilyPulse = [0, 0, 0, 0];
    }
    function reset() {
      taps = 0; waterTaps = 0; chordsPlayed = 0; autoPlays = 0; songsFinished = 0;
      ripples = []; sparks = []; bubbles = [];
      resetSong(0);
    }

    /* ---------- geometry ---------- */
    function horizon() { return H * (portrait() ? 0.53 : 0.52); }
    function spacing() { return portrait() ? clamp(W / 5.2, 58, 84) : clamp(W / 9, 64, 100); }
    function leadX() { return W * (portrait() ? 0.36 : 0.3); }   // x of the NEXT feather
    function featherX(i) { return leadX() + (i - scroll) * spacing(); }
    function skyTop() { return portrait() ? 150 : 92; }
    function featherY(m) {
      var top = skyTop() + 18;
      var bot = horizon() - (portrait() ? 78 : 52);
      var f = (m - 60) / 11;
      return bot - f * (bot - top);
    }
    function reflY(m) { var hz = horizon(); return hz + (hz - featherY(m)) * 0.82; }
    function swanBaseX() { return W * (portrait() ? 0.17 : 0.15); }
    function swanSize() { return portrait() ? clamp(W * 0.27, 84, 120) : clamp(H * 0.27, 76, 120); }

    /* ---------- sound-triggering actions ---------- */
    function chordIds(ch) { var c = CHORDS[ch] || CHORDS.Em; return c.ids.slice(); }
    function lilyCentres() {
      var ids = chordIds(activeChord);
      var n = ids.length;
      var hz = horizon();
      var cy = hz + (H - hz) * (portrait() ? 0.34 : 0.36);
      var spread = Math.min(W * 0.62, n * (portrait() ? 74 : 92));
      var out = [];
      for (var i = 0; i < n; i++) {
        var x = W * 0.56 + (i - (n - 1) / 2) * (spread / Math.max(1, n - 1 || 1)) * (n > 1 ? 1 : 0);
        out.push({ x: x, y: cy + Math.sin(i * 1.7) * 6, id: ids[i] });
      }
      return out;
    }
    function spawnRipple(x, y, strength, col) {
      ripples.push({ x: x, y: y, r: 4, max: 40 + strength * 90, life: 1, col: col || null, w: 1.2 + strength * 1.6 });
    }
    function bloomChord(chKey, beatIdx, x, y) {
      activeChord = chKey || activeChord;
      chordsPlayed++;
      chordFlash = 1;
      var lc = lilyCentres();
      for (var i = 0; i < lc.length; i++) {
        lilyPulse[i] = 1;
        spawnRipple(lc[i].x, lc[i].y, 0.8);
        for (var k = 0; k < 3; k++) {
          sparks.push({ x: lc[i].x, y: lc[i].y, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 50, life: 1, r: 1.5 + Math.random() * 2, water: true });
        }
      }
      if (x != null) spawnRipple(x, y, 1.1);
      blackSing = 1;
      if (opts.onHarmony) opts.onHarmony(chordIds(activeChord), activeChord, beatIdx == null ? null : beatIdx);
    }
    function featherBurst(i) {
      var s = curSong();
      var st = s.steps[i];
      if (!st) return;
      var x = featherX(i), y = featherY(st.m);
      for (var k = 0; k < 9; k++) {
        var a = Math.random() * TAU;
        sparks.push({ x: x, y: y, vx: Math.cos(a) * (30 + Math.random() * 60), vy: Math.sin(a) * (30 + Math.random() * 60) - 20, life: 1, r: 1.5 + Math.random() * 2.5, water: false });
      }
      spawnRipple(x, reflY(st.m), 0.5);
    }
    function singStep(i, beatIdx, kind) {
      var s = curSong();
      var st = s.steps[i];
      if (!st) return;
      feathers[i].glow = 1;
      feathers[i].lift = 1;
      feathers[i].done = true;
      whiteSing = 1; whiteFlap = 1;
      featherBurst(i);
      if (opts.onMelody) opts.onMelody(st.id, beatIdx == null ? null : beatIdx, kind || "touch");
    }

    /* Touch above the water: the White Swan takes the next feather. */
    function advanceTouch() {
      var s = curSong();
      if (mode === "auto") {
        // join in: sing the next feather of the performance without disturbing its timing
        var j = Math.min(playStep, s.steps.length - 1);
        if (s.steps[j]) { feathers[j].glow = 1; featherBurst(j); whiteSing = 1; }
        taps++;
        return;
      }
      if (cursor >= s.steps.length) {
        resetSong(songIdx);
        s = curSong();
      }
      var st = s.steps[cursor];
      var changed = st.ch !== activeChord;
      taps++;
      singStep(cursor, null, "touch");
      if (changed || cursor === 0) bloomChord(st.ch, null);
      else activeChord = st.ch;
      cursor++;
      scrollTarget = cursor;
      if (cursor >= s.steps.length) {
        songsFinished++;
        spawnFinaleSparkles();
      }
    }
    function spawnFinaleSparkles() {
      var hz = horizon();
      for (var k = 0; k < 40; k++) {
        sparks.push({ x: Math.random() * W, y: hz - Math.random() * hz * 0.6, vx: (Math.random() - 0.5) * 40, vy: -10 - Math.random() * 40, life: 1.4, r: 1.5 + Math.random() * 2.5, water: false });
      }
    }

    /* Touch the water: ripples ring the current chord. */
    function waterTouch(x, y) {
      waterTaps++;
      var s = curSong();
      var ch = activeChord;
      if (mode !== "auto" && cursor > 0) ch = chordBefore(s, cursor);
      bloomChord(ch, null, x, y);
      spawnRipple(x, y, 1.4);
    }

    /* ---------- Play / Stop ---------- */
    function haltSound() { if (opts.onStop) opts.onStop(); }
    function startAuto() {
      haltSound();
      resetSong(songIdx);
      mode = "auto";
      autoPlays++;
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        var curBeat = Math.ceil((ck.now - ck.t0) / ck.step);
        nextBeat = Math.max(curBeat + 1, 1);
      } else nextBeat = 0;
    }
    function stopAuto() {
      if (mode !== "auto") return;
      haltSound();
      var s = curSong();
      mode = "touch";
      cursor = Math.min(playStep, s.steps.length);
      if (cursor >= s.steps.length) { resetSong(songIdx); return; }
      scrollTarget = cursor;
      activeChord = cursor === 0 ? firstChord(s) : chordBefore(s, cursor);
      playStep = 0; endAt = 0;
    }
    function toggleAuto() { if (mode === "auto") stopAuto(); else startAuto(); }

    function updateAuto() {
      if (mode !== "auto") return;
      var s = curSong();
      var ck = opts.clock ? opts.clock() : null;
      if (!ck) return;
      var curBeat = (ck.now - ck.t0) / ck.step;
      // keep the harmony alive under long notes: restrike the chord every 2 beats
      var guard = 0;
      while (lastChordBeat != null && curBeat >= lastChordBeat + 2 - 0.15 && curBeat < nextBeat - 0.15 && guard++ < 8) {
        lastChordBeat += 2;
        bloomChord(activeChord, lastChordBeat);
      }
      if (playStep < s.steps.length) {
        if (curBeat >= nextBeat - 0.15) {
          var st = s.steps[playStep];
          var changed = st.ch !== activeChord;
          activeChord = st.ch;
          singStep(playStep, nextBeat, "autoplay");
          if (changed || lastChordBeat == null || nextBeat - lastChordBeat >= 0.99) {
            bloomChord(st.ch, nextBeat);
            lastChordBeat = nextBeat;
          }
          playStep++;
          cursor = playStep;
          scrollTarget = playStep;
          nextBeat += st.b > 0 ? st.b : 0.5;
          if (playStep >= s.steps.length) { endAt = ck.now + 1.6; songsFinished++; spawnFinaleSparkles(); }
        }
      } else if (endAt && ck.now >= endAt) {
        resetSong(songIdx);
      }
    }

    /* ---------- input ---------- */
    function inBox(b, x, y, pad) {
      return b && b.w && x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
    }
    function hitUI(x, y) {
      if (inBox(playBox, x, y, 6)) return "play";
      if (inBox(moodBox, x, y, 6)) return "mood";
      for (var i = 0; i < cameos.length; i++) if (inBox(cameos[i], x, y, 4)) return "song" + i;
      return null;
    }
    function doUI(h) {
      if (h === "play") { toggleAuto(); return; }
      if (h === "mood") { mood = mood === "white" ? "black" : "white"; spawnRipple(W * 0.5, horizon(), 1.2); return; }
      if (h && h.indexOf("song") === 0) {
        var i = Number(h.slice(4));
        if (mode === "auto") haltSound();
        resetSong(i);
        bloomChord(activeChord, null);
      }
    }
    function down(x, y) {
      var h = hitUI(x, y);
      ptr = { x0: x, y0: y, x: x, y: y, ui: h, moved: 0, lastAdvX: x, water: y >= horizon(), lastRip: 0 };
      if (h) { doUI(h); return; }
      if (y >= horizon()) {
        waterTouch(x, y);
      } else {
        advanceTouch();
        spawnSkyTouch(x, y);
      }
    }
    function spawnSkyTouch(x, y) {
      for (var k = 0; k < 5; k++) sparks.push({ x: x, y: y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.8, r: 1 + Math.random() * 2, water: false });
    }
    function move(x, y) {
      if (!ptr || ptr.ui) return;
      var dx = x - ptr.x;
      ptr.x = x; ptr.y = y;
      ptr.moved = Math.max(ptr.moved, Math.hypot(x - ptr.x0, y - ptr.y0));
      if (ptr.water || y >= horizon()) {
        // dragging across the water paints ripples
        if (Math.hypot(x - (ptr.lx == null ? -999 : ptr.lx), y - (ptr.ly == null ? -999 : ptr.ly)) > 26) {
          ptr.lx = x; ptr.ly = y;
          spawnRipple(x, Math.max(y, horizon() + 4), 0.45);
        }
        return;
      }
      // gliding across the sky: every feather-width of glide takes the next feather
      var sp = spacing() * 0.9;
      if (Math.abs(x - ptr.lastAdvX) >= sp) {
        ptr.lastAdvX = x;
        advanceTouch();
        spawnSkyTouch(x, y);
      }
    }
    function up() { ptr = null; }

    /* ---------- drawing ---------- */
    function mix(a, b, t) {
      var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
      var r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
      var g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
      var bl = Math.round(lerp(pa & 255, pb & 255, t));
      return "rgb(" + r + "," + g + "," + bl + ")";
    }
    function P() {
      // blended palette
      var A = PAL.white, B = PAL.black, t = moodMix, o = {};
      Object.keys(A).forEach(function (k) {
        if (typeof A[k] === "string" && A[k][0] === "#") o[k] = mix(A[k], B[k], t);
        else if (Array.isArray(A[k])) o[k] = t < 0.5 ? A[k] : B[k];
        else o[k] = t < 0.5 ? A[k] : B[k];
      });
      return o;
    }

    function drawScene(beatBob) {
      var p = P();
      var hz = horizon();
      // sky
      var sky = ctx.createLinearGradient(0, 0, 0, hz);
      sky.addColorStop(0, p.skyTop); sky.addColorStop(0.65, p.skyMid); sky.addColorStop(1, p.skyHor);
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz);
      // stars
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.sp + s.ph));
        ctx.fillStyle = "rgba(" + p.star + "," + a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(s.x * W, s.y * hz * 0.92, s.r, 0, TAU); ctx.fill();
      }
      // moon
      var mx = portrait() ? W * 0.60 : W * 0.80, my = hz * (portrait() ? 0.25 : 0.40);
      var mr = Math.min(W, H) * (portrait() ? 0.085 : 0.1);
      var mg = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.2);
      mg.addColorStop(0, p.moonGlow + "0.45)"); mg.addColorStop(1, p.moonGlow + "0)");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 3.2, 0, TAU); ctx.fill();
      ctx.fillStyle = p.moon; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(150,150,190,0.18)";
      ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.18, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + mr * 0.25, my + mr * 0.3, mr * 0.12, 0, TAU); ctx.fill();
      // distant shore silhouette
      ctx.fillStyle = "rgba(4,6,20,0.55)";
      ctx.beginPath(); ctx.moveTo(0, hz);
      for (var sx = 0; sx <= W; sx += 8) {
        var hgt = 10 + 12 * Math.sin(sx * 0.011 + 1) + 7 * Math.sin(sx * 0.027) + 4 * Math.sin(sx * 0.06 + 2);
        ctx.lineTo(sx, hz - hgt - 6);
      }
      ctx.lineTo(W, hz); ctx.closePath(); ctx.fill();
      // mist
      for (var m = 0; m < mist.length; m++) {
        var mi = mist[m];
        var mxx = ((mi.x + time * mi.sp) % 1.3 - 0.15) * W;
        var myy = hz - 12 - mi.y * 30;
        var mwd = mi.w * W;
        var mgr = ctx.createRadialGradient(mxx, myy, 2, mxx, myy, mwd * 0.5);
        mgr.addColorStop(0, "rgba(" + p.mist + ",0.16)"); mgr.addColorStop(1, "rgba(" + p.mist + ",0)");
        ctx.fillStyle = mgr;
        ctx.save(); ctx.translate(mxx, myy); ctx.scale(1, 0.22); ctx.beginPath(); ctx.arc(0, 0, mwd * 0.5, 0, TAU); ctx.fill(); ctx.restore();
      }

      // water
      var wg = ctx.createLinearGradient(0, hz, 0, H);
      wg.addColorStop(0, p.waterHor); wg.addColorStop(1, p.waterBot);
      ctx.fillStyle = wg; ctx.fillRect(0, hz, W, H - hz);
      // moon path shimmer on the water
      for (var k = 0; k < 16; k++) {
        var yy = hz + 8 + k * ((H - hz) / 17);
        var ww = mr * (0.6 + k * 0.09) * (0.8 + 0.2 * Math.sin(time * 2 + k));
        var off = Math.sin(time * 1.3 + k * 0.9) * (4 + k * 0.8);
        ctx.fillStyle = p.moonGlow + (0.16 * (1 - k / 18)).toFixed(3) + ")";
        ctx.fillRect(mx - ww / 2 + off, yy, ww, 2);
      }
      // caustic lines
      ctx.lineWidth = 1;
      for (var c = 0; c < 9; c++) {
        var cy = hz + 14 + c * ((H - hz) / 10);
        ctx.strokeStyle = "rgba(" + p.star + "," + (0.05 + 0.03 * Math.sin(time + c)).toFixed(3) + ")";
        ctx.beginPath();
        for (var cx = 0; cx <= W; cx += 10) {
          var yo = Math.sin(cx * 0.03 + time * 1.2 + c * 1.3) * 2.5 + Math.sin(cx * 0.011 - time * 0.7 + c) * 2;
          if (cx === 0) ctx.moveTo(cx, cy + yo); else ctx.lineTo(cx, cy + yo);
        }
        ctx.stroke();
      }
      // waterline
      ctx.strokeStyle = "rgba(" + p.star + ",0.55)"; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var wx = 0; wx <= W; wx += 6) {
        var wy = hz + Math.sin(wx * 0.025 + time * 1.5) * 1.2;
        if (wx === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }

    function drawPath() {
      var p = P();
      var s = curSong();
      // ribbon through the feathers (sky) and its reflection
      [false, true].forEach(function (mirror) {
        ctx.save();
        ctx.strokeStyle = mirror ? "rgba(" + p.star + ",0.13)" : "rgba(" + p.star + ",0.28)";
        ctx.lineWidth = mirror ? 1.2 : 1.8;
        ctx.setLineDash(mirror ? [3, 6] : [2, 7]);
        ctx.beginPath();
        var started = false;
        for (var i = 0; i < s.steps.length; i++) {
          var x = featherX(i);
          if (x < -60 || x > W + 60) { started = false; continue; }
          var y = mirror ? reflY(s.steps[i].m) : featherY(s.steps[i].m);
          if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      });
    }

    function drawFeathers() {
      var p = P();
      var s = curSong();
      var fs = portrait() ? clamp(W * 0.034, 11, 15) : clamp(H * 0.036, 10, 15);
      var nextI = mode === "auto" ? playStep : cursor;
      for (var i = 0; i < s.steps.length; i++) {
        var x = featherX(i);
        if (x < -40 || x > W + 40) continue;
        var st = s.steps[i];
        var f = feathers[i] || { glow: 0, lift: 0, done: false };
        var y = featherY(st.m) - f.lift * 8;
        var isNext = i === nextI && nextI < s.steps.length;
        var rot = Math.sin(time * 1.3 + i) * 0.18 + 0.25;
        drawFeather(ctx, x, y, fs * (isNext ? 1.18 : 1), p, { glow: f.glow, done: f.done && !isNext, next: isNext, rot: rot, t: time });
        // mirrored feather in the water
        var ry = reflY(st.m) + Math.sin(time * 2 + i * 0.7) * 1.5;
        drawFeather(ctx, x + Math.sin(time * 1.6 + i) * 1.5, ry, fs * 0.92, p, { glow: f.glow * 0.6, done: f.done && !isNext, next: isNext, rot: rot, mirror: true, t: time });
      }
    }

    function drawSwans(beatBob) {
      var hz = horizon();
      var sz = swanSize();
      var bx = swanBaseX();
      var moving = mode === "auto" ? 1 : 0;
      // White Swan on the waterline, facing right toward the feathers
      var wy = hz + 2 + beatBob * 1.5;
      drawSwan(ctx, bx, wy, sz, { dir: 1, black: false, sing: whiteSing, flap: whiteFlap * 0.6 + moving * 0.15, t: time, glow: 0.25 });
      // Black Swan: mirrored below the waterline, facing right too (reflection), darker
      ctx.save();
      ctx.globalAlpha = 0.9;
      drawSwan(ctx, bx + sz * 0.08, hz + sz * 0.66, sz * 0.86, { dir: 1, black: true, sing: blackSing, flap: blackSing * 0.5, t: time + 0.4, reflect: false, alpha: 0.95, phase: 1 });
      ctx.restore();
      // soft reflection fade of the white swan? (black swan IS the reflection's inhabitant)
    }

    function drawLilies() {
      var p = P();
      var lc = lilyCentres();
      var R = portrait() ? clamp(W * 0.062, 20, 28) : clamp(H * 0.065, 18, 28);
      var names = { C4: "C", Cs4: "C\u266f", D4: "D", Ds4: "E\u266d", E4: "E", F4: "F", Fs4: "F\u266f", G4: "G", Gs4: "A\u266d", A4: "A", As4: "B\u266d", B4: "B" };
      for (var i = 0; i < lc.length; i++) {
        var L = lc[i];
        var pu = lilyPulse[i] || 0;
        var y = L.y + Math.sin(time * 1.4 + i) * 2;
        // lily pad
        ctx.save();
        ctx.fillStyle = moodMix < 0.5 ? "rgba(40, 90, 80, 0.75)" : "rgba(70, 30, 60, 0.8)";
        ctx.beginPath(); ctx.ellipse(L.x, y + R * 0.35, R * 1.55, R * 0.55, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(" + p.star + ",0.25)"; ctx.lineWidth = 1; ctx.stroke();
        // lantern glow
        var col = p.lily[i % p.lily.length];
        var g = ctx.createRadialGradient(L.x, y - R * 0.2, R * 0.2, L.x, y - R * 0.2, R * (1.8 + pu));
        g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.35 + pu * 0.5;
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L.x, y - R * 0.2, R * (1.8 + pu), 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        // lotus bloom: petals
        var petals = 6;
        var open = 0.75 + pu * 0.25;
        for (var k = 0; k < petals; k++) {
          var a = -Math.PI / 2 + (k - (petals - 1) / 2) * (0.42 * open);
          ctx.save();
          ctx.translate(L.x, y + R * 0.25);
          ctx.rotate(a + Math.PI / 2);
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.92;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-R * 0.42, -R * 0.7, 0, -R * (1.25 + pu * 0.15));
          ctx.quadraticCurveTo(R * 0.42, -R * 0.7, 0, 0);
          ctx.fill();
          ctx.restore();
        }
        // centre with note name
        ctx.fillStyle = "rgba(10, 8, 26, 0.55)";
        ctx.beginPath(); ctx.arc(L.x, y - R * 0.05, R * 0.46, 0, TAU); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 " + Math.round(R * 0.56) + "px " + FONT;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(names[L.id] || "", L.x, y - R * 0.03);
        ctx.restore();
      }
      // chord name under the lilies
      var hz = horizon();
      var ch = CHORDS[activeChord] || CHORDS.Em;
      ctx.save();
      ctx.font = "italic 600 " + Math.round(portrait() ? 17 : 16) + "px " + SERIF;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(" + p.star + "," + (0.55 + chordFlash * 0.45).toFixed(3) + ")";
      var cy = lc.length ? lc[0].y + R * 1.35 : hz + 80;
      ctx.fillText(ch.name, W * 0.56, Math.min(cy, cameoTop() - 16));
      ctx.restore();
    }

    function cameoTop() { return H - (portrait() ? 64 : 54); }

    function drawRipples(dt) {
      var p = P();
      for (var i = ripples.length - 1; i >= 0; i--) {
        var r = ripples[i];
        r.r += dt * (r.max * 1.1);
        r.life -= dt * 0.75;
        if (r.life <= 0 || r.r > r.max) { ripples.splice(i, 1); continue; }
        for (var k = 0; k < 3; k++) {
          var rr = r.r - k * 7;
          if (rr <= 0) continue;
          ctx.strokeStyle = "rgba(" + p.ripple + "," + (r.life * 0.55 * (1 - k * 0.28)).toFixed(3) + ")";
          ctx.lineWidth = r.w * (1 - k * 0.25);
          ctx.beginPath(); ctx.ellipse(r.x, r.y, rr, rr * 0.32, 0, 0, TAU); ctx.stroke();
        }
      }
    }
    function drawSparks(dt) {
      var p = P();
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.vy += (s.water ? -6 : 18) * dt;
        s.life -= dt * 0.9;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = "rgba(" + p.star + "," + clamp(s.life, 0, 1).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      }
    }

    function rrect(c, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    function drawHUD() {
      var p = P();
      var s = curSong();
      var port = portrait();
      // Title plaque, centred at top (exit button sits top-left, so leave room)
      var tw = port ? Math.min(W - 150, 230) : 250;
      var th = port ? 50 : 46;
      var tx = port ? Math.max(70, (W - tw) / 2 + 14) : (W - tw) / 2;
      if (port && tx + tw > W - 12) tx = W - 12 - tw;
      var ty = port ? 18 : 12;
      titleBox = { x: tx, y: ty, w: tw, h: th };
      ctx.save();
      ctx.fillStyle = p.hud;
      ctx.strokeStyle = p.hudEdge; ctx.lineWidth = 1.4;
      rrect(ctx, tx, ty, tw, th, 16); ctx.fill(); ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = p.text;
      ctx.font = "italic 600 " + (port ? 19 : 19) + "px " + SERIF;
      ctx.fillText(s.title, tx + tw / 2, ty + th * 0.38, tw - 16);
      ctx.font = "600 " + 11.5 + "px " + FONT;
      ctx.globalAlpha = 0.8;
      var prog = (mode === "auto" ? playStep : cursor) + " / " + s.steps.length;
      ctx.fillText(s.key + "  \u00b7  " + prog, tx + tw / 2, ty + th * 0.74, tw - 16);
      ctx.restore();

      // Play / Stop: big round button at the right
      var pd = port ? 58 : 54;
      var px = W - pd - 12;
      var py = port ? ty + th + 12 : ty + (th - pd) / 2 + 2;
      if (!port) px = W - pd - 14;
      playBox = { x: px, y: py, w: pd, h: pd };
      var auto = mode === "auto";
      ctx.save();
      var pcx = px + pd / 2, pcy = py + pd / 2;
      var gl = ctx.createRadialGradient(pcx, pcy, pd * 0.3, pcx, pcy, pd * 0.8);
      gl.addColorStop(0, "rgba(" + p.star + ",0.35)"); gl.addColorStop(1, "rgba(" + p.star + ",0)");
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.8, 0, TAU); ctx.fill();
      ctx.fillStyle = p.hud;
      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = auto ? "#ffd1e0" : p.accent; ctx.lineWidth = 2.4; ctx.stroke();
      if (auto) {
        ctx.fillStyle = p.text;
        rrect(ctx, pcx - pd * 0.16, pcy - pd * 0.16, pd * 0.32, pd * 0.32, 3); ctx.fill();
      } else {
        ctx.fillStyle = p.text;
        ctx.beginPath();
        ctx.moveTo(pcx - pd * 0.12, pcy - pd * 0.2);
        ctx.lineTo(pcx + pd * 0.21, pcy);
        ctx.lineTo(pcx - pd * 0.12, pcy + pd * 0.2);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Mood medallion: White Swan / Black Swan, left side under the exit button
      var md = port ? 52 : 48;
      var mxp = 14, myp = port ? ty + th + 14 : ty + (th - md) / 2 + 2;
      if (!port) { mxp = 70; }
      moodBox = { x: mxp, y: myp, w: md, h: md };
      ctx.save();
      var mcx = mxp + md / 2, mcy = myp + md / 2;
      ctx.fillStyle = p.hud;
      ctx.beginPath(); ctx.arc(mcx, mcy, md / 2, 0, TAU); ctx.fill();
      ctx.strokeStyle = p.hudEdge; ctx.lineWidth = 1.6; ctx.stroke();
      // tiny swan icon: shows the OTHER swan? shows current mood's swan
      drawSwan(ctx, mcx - md * 0.02, mcy + md * 0.2, md * 0.62, { dir: 1, black: mood === "black", t: time, sing: 0 });
      ctx.restore();

      // Song cameos along the bottom: six little swan medallions
      var n = SONGS.length;
      var top = cameoTop();
      var ch = H - top;
      var gap = 6;
      var cw = Math.min(port ? 60 : 110, (W - 16 - gap * (n - 1)) / n);
      var total = cw * n + gap * (n - 1);
      var x0 = (W - total) / 2;
      cameos = [];
      for (var i = 0; i < n; i++) {
        var x = x0 + i * (cw + gap);
        var y = top + 4;
        var h = ch - 10;
        cameos.push({ x: x, y: y, w: cw, h: h });
        var sel = i === songIdx;
        ctx.save();
        ctx.fillStyle = sel ? "rgba(" + p.star + ",0.26)" : p.hud;
        ctx.strokeStyle = sel ? p.accent : p.hudEdge;
        ctx.lineWidth = sel ? 2.2 : 1.1;
        rrect(ctx, x, y, cw, h, 12); ctx.fill(); ctx.stroke();
        var ssz = Math.min(h * 0.62, cw * 0.5);
        drawSwan(ctx, x + cw / 2 - ssz * 0.02, y + h * (port ? 0.62 : 0.5), ssz, { dir: 1, black: i === 5 ? true : mood === "black" && false, t: time, phase: i });
        ctx.fillStyle = p.text;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        if (port) {
          ctx.font = "700 9.5px " + FONT;
          var short = ["Swan Theme", "Little Swans", "Waltz", "Neapolitan", "Hungarian", "Black Swan"][i];
          ctx.fillText(short, x + cw / 2, y + h - 8, cw - 4);
        } else {
          ctx.font = "700 12px " + FONT;
          ctx.fillText(SONGS[i].title.replace("Dance of the ", "").replace(" (Czardas)", ""), x + cw / 2 + ssz * 0.55, y + h / 2, cw - ssz - 8);
          // landscape: icon left, label right
        }
        ctx.restore();
      }
      // redraw landscape cameos properly (icon left)
      if (!port) {
        for (var j = 0; j < n; j++) {
          var b = cameos[j];
          ctx.save();
          var sel2 = j === songIdx;
          ctx.fillStyle = sel2 ? "rgba(" + p.star + ",0.26)" : p.hud;
          ctx.strokeStyle = sel2 ? p.accent : p.hudEdge;
          ctx.lineWidth = sel2 ? 2.2 : 1.1;
          rrect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill(); ctx.stroke();
          var ss = b.h * 0.66;
          drawSwan(ctx, b.x + ss * 0.62, b.y + b.h * 0.66, ss, { dir: 1, black: j === 5, t: time, phase: j });
          ctx.fillStyle = p.text;
          ctx.font = "700 12px " + FONT;
          ctx.textAlign = "left"; ctx.textBaseline = "middle";
          var lx = b.x + ss * 1.2;
          ctx.fillText(SONGS[j].title.replace("Dance of the ", "").replace(" (Czardas)", ""), lx, b.y + b.h / 2, b.x + b.w - lx - 4);
          ctx.restore();
        }
      }
    }

    function tick(ts) {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      time += dt;
      var beatBob = 0;
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        var bp = (((ck.now - ck.t0) / (ck.step * 2)) % 1 + 1) % 1;
        beatBob = Math.pow(Math.max(0, 1 - bp * 2.2), 2);
      }
      updateAuto();
      moodMix += ((mood === "black" ? 1 : 0) - moodMix) * Math.min(1, dt * 3.5);
      scroll += (scrollTarget - scroll) * Math.min(1, dt * 6);
      whiteSing = Math.max(0, whiteSing - dt * 2.2);
      blackSing = Math.max(0, blackSing - dt * 1.6);
      whiteFlap = Math.max(0, whiteFlap - dt * 1.8);
      chordFlash = Math.max(0, chordFlash - dt * 1.2);
      for (var i = 0; i < feathers.length; i++) {
        feathers[i].glow = Math.max(0, feathers[i].glow - dt * 1.3);
        feathers[i].lift = Math.max(0, feathers[i].lift - dt * 1.1);
      }
      for (var k = 0; k < 4; k++) lilyPulse[k] = Math.max(0, lilyPulse[k] - dt * 1.4);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(beatBob);
      drawPath();
      drawFeathers();
      drawLilies();
      drawSwans(beatBob);
      drawRipples(dt);
      drawSparks(dt);
      drawHUD();
    }

    function start() {
      resize();
      if (running) return;
      running = true; lastTs = 0;
      raf = requestAnimationFrame(tick);
    }
    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    function state() {
      var s = curSong();
      return {
        songId: s.id, songTitle: s.title, key: s.key,
        cursor: cursor, playStep: playStep, totalSteps: s.steps.length,
        activeChord: activeChord, mode: mode, autoPlaying: mode === "auto", mood: mood,
        taps: taps, waterTaps: waterTaps, chordsPlayed: chordsPlayed, autoPlays: autoPlays,
        songsFinished: songsFinished,
        horizon: Math.round(horizon()),
        playButton: { x: Math.round(playBox.x), y: Math.round(playBox.y), w: Math.round(playBox.w), h: Math.round(playBox.h) },
        moodButton: { x: Math.round(moodBox.x), y: Math.round(moodBox.y), w: Math.round(moodBox.w), h: Math.round(moodBox.h) },
        cameos: cameos.map(function (b) { return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) }; })
      };
    }
    return {
      start: start, stop: stop, reset: reset, resize: resize,
      down: down, move: move, up: up,
      advance: advanceTouch,
      water: function () { waterTouch(W * 0.6, horizon() + 60); },
      togglePlay: toggleAuto,
      toggleMood: function () { doUI("mood"); },
      selectSong: function (i) { doUI("song" + i); },
      nextSong: function () { doUI("song" + ((songIdx + 1) % SONGS.length)); },
      state: state
    };
  }

  function preview(canvas) {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    var W = Math.max(120, r.width || 240), H = Math.max(60, r.height || 84);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var hz = H * 0.55;
    var sky = c.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, "#070b24"); sky.addColorStop(1, "#3a4a86");
    c.fillStyle = sky; c.fillRect(0, 0, W, hz);
    var wg = c.createLinearGradient(0, hz, 0, H);
    wg.addColorStop(0, "#2c3a72"); wg.addColorStop(1, "#05081a");
    c.fillStyle = wg; c.fillRect(0, hz, W, H - hz);
    c.fillStyle = "#f4f1ff"; c.beginPath(); c.arc(W * 0.82, H * 0.22, H * 0.12, 0, TAU); c.fill();
    var P0 = PAL.white;
    for (var i = 0; i < 5; i++) {
      var x = W * (0.36 + i * 0.12);
      var y = hz - H * (0.14 + 0.06 * Math.sin(i * 1.2));
      drawFeather(c, x, y, H * 0.07, P0, { next: i === 1, rot: 0.2 });
      drawFeather(c, x, hz + (hz - y) * 0.8, H * 0.06, P0, { mirror: true, rot: 0.2 });
    }
    drawSwan(c, W * 0.17, hz + 1, H * 0.42, { dir: 1, black: false });
    drawSwan(c, W * 0.17, hz + 2, H * 0.4, { dir: 1, black: true, reflect: true, alpha: 0.85 });
  }

  window.MirrorLake = { create: create, preview: preview, SONGS: SONGS, CHORDS: CHORDS };
})();
