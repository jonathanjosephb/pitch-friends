/* ===== Mode 42: Disco Paws Dance Party =====
   A big, joyful dance-themed interactive ballroom with 12 distinct animated dancing
   animal characters (one for each chromatic note C4..B4), 4 switchable dance stages
   (Disco Ballroom, Ballet Theatre, Jungle Boogie, Starlight Swing), 3 formation modes
   (Solo, Chord Trio, Full Cast!), and 6 harmonic dance troupe routines + Grand Conga Finale.
   All notes & chords use ONLY jj's real C4..B4 chromatic recordings through the shared
   DynamicsCompressorNode; spoken callouts use the Clover's Peek-a-Boo Meadow AnaNeural voice.
   Zero solfege: note names + scale-degree numbers (1, 3, 5) only. */
(function () {
  "use strict";

  var TAU = Math.PI * 2;

  var DANCERS = [
    { idx: 0,  id: "C4",  name: "C",  deg: "1",  kind: "bunny",     short: "Pippa",   title: "Pippa the Ballet Bunny",     move: "Pirouette Leap",   color: "#FF6B9D", accent: "#FFD6E7", outfit: "#FF99C8", chord: [0, 4, 7],  chordName: "C",  voice: "d00", line: "Pippa the bunny twirls on C!" },
    { idx: 1,  id: "Cs4", name: "D♭", deg: "♭2", kind: "flamingo",  short: "Tango",   title: "Tango the Salsa Flamingo",   move: "Salsa Shimmy",     color: "#FF5E7E", accent: "#FFE169", outfit: "#FF3B6B", chord: [1, 5, 8],  chordName: "D♭", voice: "d01", line: "Tango the flamingo salsas on D flat!" },
    { idx: 2,  id: "D4",  name: "D",  deg: "2",  kind: "penguin",   short: "Waddles", title: "Waddles the Tap Penguin",    move: "Tap Shuffle",      color: "#43B0F1", accent: "#FFE57F", outfit: "#FF4D5A", chord: [2, 5, 9],  chordName: "Dm", voice: "d02", line: "Waddles the penguin tap dances on D!" },
    { idx: 3,  id: "Ds4", name: "E♭", deg: "♭3", kind: "bear",      short: "Barnaby", title: "Barnaby the Breakdance Bear", move: "Headspin Freeze",  color: "#F59E42", accent: "#6EE7FF", outfit: "#3B82F6", chord: [3, 7, 10], chordName: "E♭", voice: "d03", line: "Barnaby the bear breakdances on E flat!" },
    { idx: 4,  id: "E4",  name: "E",  deg: "3",  kind: "octopus",   short: "Inky",    title: "Inky the Disco Octopus",     move: "8-Arm Disco Wave", color: "#B85CFF", accent: "#5CF2E8", outfit: "#FFE14D", chord: [4, 7, 11], chordName: "Em", voice: "d04", line: "Inky the octopus does the disco on E!" },
    { idx: 5,  id: "F4",  name: "F",  deg: "4",  kind: "fox",       short: "Foxy",    title: "Foxy the Jazz-Hands Fox",    move: "Jazz Hands Kick",  color: "#FF7B3B", accent: "#FFF099", outfit: "#9B5DE5", chord: [5, 9, 0],  chordName: "F",  voice: "d05", line: "Foxy does jazz hands on F!" },
    { idx: 6,  id: "Fs4", name: "G♭", deg: "♭5", kind: "swan",      short: "Odette",  title: "Odette the Waltzing Swan",   move: "Waltz Glide",      color: "#7CE0FF", accent: "#FFF5C0", outfit: "#FFD166", chord: [6, 10, 1], chordName: "G♭", voice: "d06", line: "Odette the swan waltzes on G flat!" },
    { idx: 7,  id: "G4",  name: "G",  deg: "5",  kind: "cat",       short: "Jazzy",   title: "Jazzy the Moonwalk Cat",     move: "Moonwalk Glide",   color: "#7F7CFF", accent: "#FFDF6B", outfit: "#FF5DA2", chord: [7, 11, 2], chordName: "G",  voice: "d07", line: "Jazzy the cat moonwalks on G!" },
    { idx: 8,  id: "Gs4", name: "A♭", deg: "♭6", kind: "redpanda",  short: "Mochi",   title: "Mochi the Twirling Panda",   move: "Ribbon Twirl",     color: "#E85D3F", accent: "#7BF1A8", outfit: "#FF4DB8", chord: [8, 0, 3],  chordName: "A♭", voice: "d08", line: "Mochi the red panda twirls on A flat!" },
    { idx: 9,  id: "A4",  name: "A",  deg: "6",  kind: "frog",      short: "Ribbit",  title: "Ribbit the Swing Frog",      move: "Lindy High Jump",  color: "#4ADE80", accent: "#FFE45E", outfit: "#FF595E", chord: [9, 0, 4],  chordName: "Am", voice: "d09", line: "Ribbit the frog swing dances on A!" },
    { idx: 10, id: "As4", name: "B♭", deg: "♭7", kind: "elephant",  short: "Bombo",   title: "Bombo the Conga Elephant",   move: "Conga Stomp",      color: "#60A5FA", accent: "#FF9F43", outfit: "#FACC15", chord: [10, 2, 5], chordName: "B♭", voice: "d10", line: "Bombo the elephant leads the conga on B flat!" },
    { idx: 11, id: "B4",  name: "B",  deg: "7",  kind: "koala",     short: "Kiki",    title: "Kiki the Hula Koala",        move: "Hula Sway",        color: "#A78BFA", accent: "#5EEAD4", outfit: "#4ADE80", chord: [11, 3, 6], chordName: "B",  voice: "d11", line: "Kiki the koala does the hula on B!" }
  ];

  var STAGES = [
    { id: "disco",  label: "Disco",  icon: "🪩", title: "Disco Ballroom",   bgTop: "#1A0B3B", bgMid: "#2B1259", bgBot: "#120729", floorA: "#371D6B", floorB: "#25114E", glow: "#FF66CC" },
    { id: "ballet", label: "Ballet", icon: "🩰", title: "Ballet Theatre",   bgTop: "#2A0F29", bgMid: "#47193B", bgBot: "#240D1E", floorA: "#6B3A4E", floorB: "#542B3D", glow: "#FFD166" },
    { id: "jungle", label: "Jungle", icon: "🌴", title: "Jungle Boogie",    bgTop: "#092524", bgMid: "#113D36", bgBot: "#0A211C", floorA: "#1F5742", floorB: "#174233", glow: "#6EE7B7" },
    { id: "swing",  label: "Swing",  icon: "✨",      title: "Starlight Swing",  bgTop: "#0B1633", bgMid: "#162A59", bgBot: "#0C1836", floorA: "#223A6E", floorB: "#192C54", glow: "#FDE047" }
  ];

  var TROUPES = [
    { id: "waltz",   label: "C Waltz",    sub: "1-3-5",       title: "C Major Waltz",       notes: [0, 4, 7],             style: "circle",   color: "#FF6B9D", voice: "t0", line: "C major waltz! Spin together!" },
    { id: "disco",   label: "Fmaj7 Disco",sub: "4-6-1-3",     title: "Fmaj7 Disco Groove",  notes: [5, 9, 0, 4],          style: "diamond",  color: "#B85CFF", voice: "t1", line: "F major seven disco groove! Boogie!" },
    { id: "swing",   label: "G7 Swing",   sub: "5-7-2-4",     title: "G7 Swing Spin",       notes: [7, 11, 2, 5],         style: "pairs",    color: "#38BDF8", voice: "t2", line: "G seven swing spin! Go, go, go!" },
    { id: "ballet",  label: "Am Ballet",  sub: "6-1-3",       title: "A Minor Ballet",      notes: [9, 0, 4],             style: "arc",      color: "#F472B6", voice: "t3", line: "A minor ballet! Leap so high!" },
    { id: "moon",    label: "E♭maj7 Moon", sub: "♭3-5-♭7-2", title: "E♭maj7 Moonwalk", notes: [3, 7, 10, 2], style: "moonwalk", color: "#F59E42", voice: "t4", line: "E flat major seven moonwalk! So smooth!" },
    { id: "conga",   label: "Conga Finale", sub: "All 12!",   title: "Grand Conga Finale!", notes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], style: "conga", color: "#FACC15", voice: "t5", line: "Everybody conga! Full cast dance party!" }
  ];

  var FINALE_CHORDS = [
    { name: "C Major",     notes: [0, 4, 7] },
    { name: "Fmaj7",       notes: [5, 9, 0, 4] },
    { name: "G7",          notes: [7, 11, 2, 5] },
    { name: "C Major!",    notes: [0, 4, 7] }
  ];

  var VOICE_KEYS = [
    "welcome", "party",
    "d00", "d01", "d02", "d03", "d04", "d05", "d06", "d07", "d08", "d09", "d10", "d11",
    "t0", "t1", "t2", "t3", "t4", "t5"
  ];

  var MODES = [
    { id: "solo",  label: "Solo" },
    { id: "trio",  label: "Chord Trio" },
    { id: "all",   label: "Full Cast!" }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function hexToRgba(hex, a) {
    var h = hex.replace("#", "");
    var n = parseInt(h, 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ===== Expressive Vector-Art Character Renderer ===== */
  function drawCharacter(ctx, d, cx, cy, scale, t, energy, isFeatured) {
    var phase = t * (3.8 + (d.idx % 3) * 0.45) + d.idx * 0.9;
    var active = energy > 0.05;
    var boost = energy;

    // Unique per-character choreography transform
    var dx = 0, dy = 0, rot = 0, sx = 1, sy = 1, flipSpin = 0;
    var idleBob = Math.abs(Math.sin(phase)) * 4.5;
    var idleSway = Math.sin(phase * 0.5) * 0.07;

    dy = -idleBob;
    rot = idleSway;

    if (active) {
      var p = t * 9.5 + d.idx;
      switch (d.kind) {
        case "bunny": // Pirouette spin + high ballet leap
          dy -= Math.abs(Math.sin(p * 0.9)) * 28 * boost;
          sx = Math.cos(p * 1.4) * (0.35 + 0.65 * (1 - boost * 0.45));
          if (Math.abs(sx) < 0.22) sx = sx < 0 ? -0.22 : 0.22;
          sy = 1 + Math.sin(p * 1.8) * 0.1 * boost;
          break;
        case "flamingo": // Salsa hip-shimmy & snappy tilt
          dx += Math.sin(p * 1.7) * 14 * boost;
          rot = Math.sin(p * 1.7) * 0.24 * boost;
          dy -= Math.abs(Math.sin(p * 1.7)) * 12 * boost;
          break;
        case "penguin": // Rapid-fire tap shuffle & heel click
          dy -= Math.abs(Math.sin(p * 2.8)) * 14 * boost;
          rot = Math.sin(p * 2.8) * 0.16 * boost;
          dx += Math.sin(p * 1.4) * 9 * boost;
          break;
        case "bear": // Breakdance headspin!
          flipSpin = boost;
          dy -= 16 * boost + Math.abs(Math.sin(p * 1.3)) * 10 * boost;
          rot = Math.PI * Math.min(1, boost * 1.3) + Math.sin(p * 2.2) * 0.25 * boost;
          sx = Math.cos(p * 2.4) * 0.85;
          if (Math.abs(sx) < 0.28) sx = sx < 0 ? -0.28 : 0.28;
          break;
        case "octopus": // 8-arm disco groove & pulse
          dy -= Math.abs(Math.sin(p * 1.3)) * 18 * boost;
          sx = 1 + Math.sin(p * 2.0) * 0.12 * boost;
          sy = 1 - Math.sin(p * 2.0) * 0.1 * boost;
          rot = Math.sin(p * 1.0) * 0.15 * boost;
          break;
        case "fox": // Jazz-hands kick-ball-change
          dy -= Math.abs(Math.sin(p * 1.5)) * 20 * boost;
          rot = Math.sin(p * 1.5) * 0.22 * boost;
          dx += Math.cos(p * 1.5) * 10 * boost;
          break;
        case "swan": // Graceful gliding figure-8 waltz
          dx += Math.sin(p * 0.9) * 18 * boost;
          dy -= (Math.sin(p * 1.8) * 8 + 14) * boost;
          rot = Math.cos(p * 0.9) * 0.18 * boost;
          break;
        case "cat": // Smooth backward moonwalk glide!
          dx += Math.sin(p * 1.1) * 20 * boost;
          rot = -0.18 * Math.sign(Math.cos(p * 1.1) || 1) * boost;
          dy -= Math.abs(Math.sin(p * 2.2)) * 8 * boost;
          break;
        case "redpanda": // Ribbon twirl & joyful hop
          dy -= Math.abs(Math.sin(p * 1.6)) * 24 * boost;
          rot = Math.sin(p * 1.6) * 0.3 * boost;
          break;
        case "frog": // Lindy-hop super high bounce
          dy -= Math.abs(Math.sin(p * 1.35)) * 34 * boost;
          sy = 1 + Math.sin(p * 1.35) * 0.18 * boost;
          sx = 1 - Math.sin(p * 1.35) * 0.12 * boost;
          break;
        case "elephant": // Conga march & joyful stomp
          dy -= Math.abs(Math.sin(p * 1.4)) * 16 * boost;
          rot = Math.sin(p * 1.4) * 0.18 * boost;
          dx += Math.sin(p * 0.7) * 12 * boost;
          break;
        case "koala": // Breezy hula sway
          dx += Math.sin(p * 1.3) * 13 * boost;
          rot = Math.sin(p * 1.3) * 0.2 * boost;
          dy -= Math.abs(Math.cos(p * 1.3)) * 10 * boost;
          break;
      }
    }

    var s = scale * (isFeatured ? 1.18 : 1 + boost * 0.15);

    // Floor shadow & glowing disco pad under feet
    ctx.save();
    ctx.translate(cx + dx * s, cy + 28 * s);
    var padScale = Math.max(0.55, 1 - Math.abs(dy) / 90);
    if (active || isFeatured) {
      var rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 36 * s);
      rg.addColorStop(0, hexToRgba(d.color, 0.75 * Math.max(boost, isFeatured ? 0.55 : 0)));
      rg.addColorStop(1, hexToRgba(d.color, 0));
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36 * s, 14 * s, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * s * padScale, 7.5 * s * padScale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Spotlight beam when dancing!
    if (boost > 0.15) {
      ctx.save();
      var beamGrad = ctx.createLinearGradient(cx + dx * s, cy - 170 * s, cx + dx * s, cy + 32 * s);
      beamGrad.addColorStop(0, hexToRgba(d.accent, 0));
      beamGrad.addColorStop(0.55, hexToRgba(d.color, 0.22 * boost));
      beamGrad.addColorStop(1, hexToRgba(d.color, 0.36 * boost));
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx + dx * s - 16 * s, cy - 180 * s);
      ctx.lineTo(cx + dx * s + 16 * s, cy - 180 * s);
      ctx.lineTo(cx + dx * s + 44 * s, cy + 30 * s);
      ctx.lineTo(cx + dx * s - 44 * s, cy + 30 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx + dx * s, cy + dy * s);
    ctx.rotate(rot);
    ctx.scale(s * sx, s * sy);

    var wave = Math.sin(t * (active ? 12 : 4.2) + d.idx * 1.1);
    var wave2 = Math.cos(t * (active ? 12 : 4.2) + d.idx * 1.1);
    var blink = (Math.sin(t * 1.9 + d.idx * 2.7) > 0.965);

    // Draw species-specific dancing body & props
    switch (d.kind) {
      case "bunny": {
        // Long floppy ears
        ctx.fillStyle = "#FFF5FA";
        ctx.strokeStyle = "#5B2C48"; ctx.lineWidth = 2.2;
        for (var e = -1; e <= 1; e += 2) {
          ctx.save();
          ctx.translate(e * 9, -24);
          ctx.rotate(e * (0.22 + wave * 0.14));
          ctx.beginPath(); ctx.ellipse(0, -13, 6.5, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#FF9CC8";
          ctx.beginPath(); ctx.ellipse(0, -12, 3.2, 10.5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = "#FFF5FA";
          ctx.restore();
        }
        // Dancing legs (ballet en pointe)
        ctx.strokeStyle = "#FF6B9D"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-6, 14); ctx.lineTo(-9 + wave * 5, 27);
        ctx.moveTo(6, 14); ctx.lineTo(10 - wave * 5, 26);
        ctx.stroke();
        // Tutu skirt
        ctx.fillStyle = "#FF85BC";
        ctx.beginPath();
        ctx.moveTo(-18, 12); ctx.quadraticCurveTo(0, 22, 18, 12);
        ctx.lineTo(11, 2); ctx.lineTo(-11, 2); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = "#FFF0F7"; ctx.lineWidth = 1.6; ctx.stroke();
        // Body
        ctx.fillStyle = "#FFF5FA"; ctx.strokeStyle = "#5B2C48"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 2, 12, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Graceful raised ballet arms
        ctx.strokeStyle = "#FFF5FA"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-22, -14 + wave * 6, -15, -22 + wave * 5);
        ctx.moveTo(10, -2); ctx.quadraticCurveTo(22, -14 - wave * 6, 15, -22 - wave * 5);
        ctx.stroke();
        // Head
        ctx.fillStyle = "#FFF5FA"; ctx.strokeStyle = "#5B2C48"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -14, 13.5, 0, TAU); ctx.fill(); ctx.stroke();
        // Face
        drawHappyFace(ctx, 0, -13, blink, "#FF6B9D", active);
        break;
      }
      case "flamingo": {
        // Long salsa legs
        ctx.strokeStyle = "#FF8FA3"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-3, 12); ctx.lineTo(-5 + wave * 4, 28);
        ctx.moveTo(4, 12); ctx.lineTo(12, 19 + wave * 4); ctx.lineTo(6, 26);
        ctx.stroke();
        // Ruffled salsa skirt
        ctx.fillStyle = "#FF3B6B";
        ctx.beginPath();
        ctx.moveTo(-19, 13 + wave * 2); ctx.quadraticCurveTo(0, 20, 19, 11 - wave * 2);
        ctx.lineTo(12, 2); ctx.lineTo(-12, 2); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#FFE169"; ctx.lineWidth = 2; ctx.stroke();
        // Body + wings
        ctx.fillStyle = "#FF7AA2"; ctx.strokeStyle = "#6B1B3B"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 2, 14, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Flapping wings
        ctx.fillStyle = "#FF5E7E";
        ctx.beginPath(); ctx.ellipse(-15, -1 + wave * 4, 8, 4.5, -0.4 + wave * 0.4, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(15, -1 - wave * 4, 8, 4.5, 0.4 - wave * 0.4, 0, TAU); ctx.fill(); ctx.stroke();
        // Curvy neck & head
        ctx.strokeStyle = "#FF7AA2"; ctx.lineWidth = 7.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-5, -15, 2, -22); ctx.stroke();
        ctx.fillStyle = "#FF7AA2"; ctx.strokeStyle = "#6B1B3B"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(3, -23, 9.5, 0, TAU); ctx.fill(); ctx.stroke();
        // Beak
        ctx.fillStyle = "#2D1E2F";
        ctx.beginPath(); ctx.moveTo(10, -23); ctx.quadraticCurveTo(18, -22, 16, -16); ctx.lineTo(10, -19); ctx.closePath(); ctx.fill();
        // Rose on head
        ctx.fillStyle = "#FFE169";
        ctx.beginPath(); ctx.arc(-4, -30, 4.5, 0, TAU); ctx.fill();
        ctx.fillStyle = "#FF2E63";
        ctx.beginPath(); ctx.arc(-4, -30, 2.4, 0, TAU); ctx.fill();
        // Eye
        ctx.fillStyle = "#2D1E2F";
        ctx.beginPath(); ctx.arc(6, -24, 2.2, 0, TAU); ctx.fill();
        break;
      }
      case "penguin": {
        // Tapping shiny shoes
        ctx.fillStyle = "#FF9F1C"; ctx.strokeStyle = "#3B2800"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(-7, 25 + wave * 3.5, 7, 3.8, wave * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(7, 25 - wave * 3.5, 7, 3.8, -wave * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
        // Tuxedo body
        ctx.fillStyle = "#22334D"; ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 3, 16, 19, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F8FAFC";
        ctx.beginPath(); ctx.ellipse(0, 6, 10.5, 13.5, 0, 0, TAU); ctx.fill();
        // Flippers swinging
        ctx.fillStyle = "#22334D";
        ctx.beginPath(); ctx.ellipse(-17, 1 + wave * 5, 5, 11, 0.5 + wave * 0.4, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(17, 1 - wave * 5, 5, 11, -0.5 - wave * 0.4, 0, TAU); ctx.fill(); ctx.stroke();
        // Red bow tie
        ctx.fillStyle = "#FF4D5A";
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(-7, -10); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(7, -10); ctx.lineTo(7, -2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -6, 2.5, 0, TAU); ctx.fill();
        // Head
        ctx.fillStyle = "#22334D"; ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -16, 12.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F8FAFC";
        ctx.beginPath(); ctx.arc(-4.5, -15, 5.2, 0, TAU); ctx.arc(4.5, -15, 5.2, 0, TAU); ctx.fill();
        // Eyes & orange beak
        ctx.fillStyle = "#0F172A";
        ctx.beginPath(); ctx.arc(-4.5, -16, 2.2, 0, TAU); ctx.arc(4.5, -16, 2.2, 0, TAU); ctx.fill();
        ctx.fillStyle = "#FF9F1C";
        ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(4, -12); ctx.lineTo(0, -7); ctx.closePath(); ctx.fill();
        // Dapper top hat
        ctx.fillStyle = "#1E293B"; ctx.strokeStyle = "#FFE57F"; ctx.lineWidth = 1.6;
        roundRect(ctx, -11, -29, 22, 4, 2); ctx.fill(); ctx.stroke();
        roundRect(ctx, -8, -41, 16, 13, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FF4D5A"; ctx.fillRect(-8, -32, 16, 3);
        break;
      }
      case "bear": {
        // Chunky sneakers
        ctx.fillStyle = "#3B82F6"; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(-9, 24 + wave * 3, 7.5, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(9, 24 - wave * 3, 7.5, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Body with cool hoodie
        ctx.fillStyle = "#3B82F6"; ctx.strokeStyle = "#1E3A8A"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 4, 16.5, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#6EE7FF";
        ctx.beginPath(); ctx.moveTo(-7, 1); ctx.lineTo(7, 1); ctx.lineTo(0, 11); ctx.closePath(); ctx.fill();
        // Breakdance arms
        ctx.strokeStyle = "#B46A3B"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-14, -1); ctx.lineTo(-23, -10 + wave * 8);
        ctx.moveTo(14, -1); ctx.lineTo(23, -10 - wave * 8);
        ctx.stroke();
        // Ears
        ctx.fillStyle = "#B46A3B"; ctx.strokeStyle = "#4A2511"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-11, -24, 6, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(11, -24, 6, 0, TAU); ctx.fill(); ctx.stroke();
        // Head
        ctx.beginPath(); ctx.arc(0, -14, 14, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F3D3AA";
        ctx.beginPath(); ctx.ellipse(0, -10, 7, 5.5, 0, 0, TAU); ctx.fill();
        // Backwards baseball cap
        ctx.fillStyle = "#FF595E"; ctx.strokeStyle = "#7F1D1D"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -20, 11, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(11, -20, 7, 2.6, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
        drawHappyFace(ctx, 0, -13, blink, "#FF8FA3", active);
        break;
      }
      case "octopus": {
        // 8 groovy waving tentacles
        ctx.strokeStyle = "#B85CFF"; ctx.lineWidth = 5; ctx.lineCap = "round";
        for (var j = 0; j < 8; j++) {
          var a = -Math.PI * 0.85 + (j / 7) * Math.PI * 0.7 + Math.PI * 0.5;
          var ang = (j - 3.5) * 0.34;
          var wv = Math.sin(t * (active ? 13 : 4.5) + j * 0.9) * (active ? 9 : 4);
          var bx = Math.sin(ang) * 10;
          var ex = Math.sin(ang) * 24 + wv * 0.5;
          var ey = 18 + Math.cos(ang) * 9 - (j === 0 || j === 7 ? (active ? 18 : 6) : 0);
          ctx.beginPath();
          ctx.moveTo(bx, 6);
          ctx.quadraticCurveTo(bx + wv, 14, ex, ey);
          ctx.stroke();
        }
        // Bulbous disco head/body
        ctx.fillStyle = "#C77DFF"; ctx.strokeStyle = "#4A148C"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, -6, 17, 18, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Sparkly highlights
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath(); ctx.ellipse(-6, -15, 5, 3, -0.5, 0, TAU); ctx.fill();
        // Star-shaped disco shades!
        ctx.fillStyle = "#FFE14D"; ctx.strokeStyle = "#FF3B9A"; ctx.lineWidth = 1.8;
        drawMiniStar(ctx, -6.5, -7, 6.5, 3.2);
        drawMiniStar(ctx, 6.5, -7, 6.5, 3.2);
        ctx.strokeStyle = "#FF3B9A"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-2, -7); ctx.lineTo(2, -7); ctx.stroke();
        // Big disco grin
        ctx.strokeStyle = "#3B0764"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, -1, 5.5, 0.15, Math.PI - 0.15); ctx.stroke();
        break;
      }
      case "fox": {
        // Fluffy tail swishing
        ctx.save();
        ctx.translate(12, 8);
        ctx.rotate(0.4 + wave * 0.45);
        ctx.fillStyle = "#FF7B3B"; ctx.strokeStyle = "#6B240C"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(10, 0, 12, 6, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFF7ED";
        ctx.beginPath(); ctx.ellipse(18, 0, 5, 4, 0, 0, TAU); ctx.fill();
        ctx.restore();
        // Legs kicking
        ctx.strokeStyle = "#4A1C0A"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-6, 13); ctx.lineTo(-9 + wave * 6, 26);
        ctx.moveTo(6, 13); ctx.lineTo(10 - wave * 6, 25);
        ctx.stroke();
        // Sparkly purple vest body
        ctx.fillStyle = "#9B5DE5"; ctx.strokeStyle = "#4C1D95"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 3, 13, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFF099";
        ctx.beginPath(); ctx.arc(0, 0, 2, 0, TAU); ctx.arc(0, 6, 2, 0, TAU); ctx.fill();
        // Jazz hands!
        ctx.strokeStyle = "#FF7B3B"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-11, -1); ctx.lineTo(-22, -9 + wave * 7);
        ctx.moveTo(11, -1); ctx.lineTo(22, -9 - wave * 7);
        ctx.stroke();
        // Jazz hand sparkles
        ctx.fillStyle = "#FFF099";
        ctx.beginPath(); ctx.arc(-23, -10 + wave * 7, 4.2, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(23, -10 - wave * 7, 4.2, 0, TAU); ctx.fill();
        // Pointy fox ears & head
        ctx.fillStyle = "#FF7B3B"; ctx.strokeStyle = "#6B240C"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-13, -18); ctx.lineTo(-10, -34); ctx.lineTo(-2, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(13, -18); ctx.lineTo(10, -34); ctx.lineTo(2, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -14, 14.5, 12.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFF7ED";
        ctx.beginPath(); ctx.ellipse(-7, -10, 6, 5, 0, 0, TAU); ctx.ellipse(7, -10, 6, 5, 0, 0, TAU); ctx.fill();
        drawHappyFace(ctx, 0, -14, blink, "#FF4D6D", active);
        break;
      }
      case "swan": {
        // Sweeping feathery wings
        ctx.fillStyle = "#F0F9FF"; ctx.strokeStyle = "#38BDF8"; ctx.lineWidth = 2;
        ctx.save(); ctx.translate(-10, 0); ctx.rotate(-0.4 + wave * 0.45);
        ctx.beginPath(); ctx.ellipse(-10, -4, 14, 7.5, -0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(10, 0); ctx.rotate(0.4 - wave * 0.45);
        ctx.beginPath(); ctx.ellipse(10, -4, 14, 7.5, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        // Graceful swan body
        ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#0369A1"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 7, 17, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // S-curve neck
        ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 7.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, -2); ctx.bezierCurveTo(-9, -12, 7, -19, 1, -26); ctx.stroke();
        ctx.strokeStyle = "#0369A1"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-3, -2); ctx.bezierCurveTo(-11, -12, 3, -19, -2, -26); ctx.stroke();
        // Head
        ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#0369A1"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(1, -26, 8.5, 0, TAU); ctx.fill(); ctx.stroke();
        // Golden beak
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(15, -24); ctx.lineTo(8, -22); ctx.closePath(); ctx.fill();
        // Golden tiara
        ctx.fillStyle = "#FFD166"; ctx.strokeStyle = "#B45309"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-5, -33); ctx.lineTo(-3, -39); ctx.lineTo(1, -35); ctx.lineTo(5, -39); ctx.lineTo(7, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Eye
        ctx.fillStyle = "#0F172A";
        ctx.beginPath(); ctx.arc(4, -27, 2, 0, TAU); ctx.fill();
        break;
      }
      case "cat": {
        // Curving cat tail
        ctx.strokeStyle = "#5B54D6"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(10, 10); ctx.quadraticCurveTo(24, 4 + wave * 6, 20, -8); ctx.stroke();
        // Moonwalking legs
        ctx.strokeStyle = "#4338CA"; ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-5, 13); ctx.lineTo(-10 + wave * 8, 26);
        ctx.moveTo(5, 13); ctx.lineTo(10 - wave * 8, 26);
        ctx.stroke();
        // White moonwalk socks
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(-10 + wave * 8, 26, 3.6, 0, TAU); ctx.arc(10 - wave * 8, 26, 3.6, 0, TAU); ctx.fill();
        // Sequined jacket body
        ctx.fillStyle = "#5B54D6"; ctx.strokeStyle = "#1E1B4B"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 3, 13, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FF5DA2";
        ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-6, 8); ctx.lineTo(6, 8); ctx.closePath(); ctx.fill();
        // Sparkly glove arm raised to hat!
        ctx.strokeStyle = "#5B54D6"; ctx.lineWidth = 4.8; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-11, -1); ctx.lineTo(-19, -12 + wave * 4);
        ctx.moveTo(11, -1); ctx.lineTo(20, 4 - wave * 5);
        ctx.stroke();
        ctx.fillStyle = "#FFF9DB";
        ctx.beginPath(); ctx.arc(-19, -13 + wave * 4, 4.2, 0, TAU); ctx.fill();
        // Cat ears & head
        ctx.fillStyle = "#6C63FF"; ctx.strokeStyle = "#1E1B4B"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(-10, -30); ctx.lineTo(-3, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -18); ctx.lineTo(10, -30); ctx.lineTo(3, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -14, 13, 0, TAU); ctx.fill(); ctx.stroke();
        // Sequined fedora
        ctx.fillStyle = "#1E1B4B"; ctx.strokeStyle = "#FFDF6B"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, -24, 15, 3.8, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
        roundRect(ctx, -9, -34, 18, 10, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FF5DA2"; ctx.fillRect(-9, -27, 18, 2.5);
        drawHappyFace(ctx, 0, -13, blink, "#FFDF6B", active);
        break;
      }
      case "redpanda": {
        // Ringed bushy tail
        ctx.save(); ctx.translate(11, 8); ctx.rotate(0.3 + wave * 0.4);
        ctx.fillStyle = "#D9482B"; ctx.strokeStyle = "#5C1B0D"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(11, 0, 13, 6.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4A180D";
        ctx.fillRect(5, -5.5, 3, 11); ctx.fillRect(12, -5, 3, 10);
        ctx.restore();
        // Twirling silk ribbon wand!
        ctx.strokeStyle = "#FF4DB8"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-21, -10 + wave * 6);
        ctx.bezierCurveTo(-34, -24 + wave2 * 10, -16, -38, -28 + wave * 8, -42);
        ctx.stroke();
        // Legs
        ctx.strokeStyle = "#4A180D"; ctx.lineWidth = 4.8; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(-8 + wave * 5, 25); ctx.moveTo(6, 13); ctx.lineTo(8 - wave * 5, 25); ctx.stroke();
        // Body
        ctx.fillStyle = "#E85D3F"; ctx.strokeStyle = "#5C1B0D"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 3, 14, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4A180D";
        ctx.beginPath(); ctx.ellipse(0, 6, 8, 9, 0, 0, TAU); ctx.fill();
        // Arms
        ctx.strokeStyle = "#4A180D"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(-21, -10 + wave * 6); ctx.moveTo(12, -1); ctx.lineTo(21, -8 - wave * 6); ctx.stroke();
        // Ears & head
        ctx.fillStyle = "#FFF7ED"; ctx.strokeStyle = "#5C1B0D"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-11, -23, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(11, -23, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E85D3F";
        ctx.beginPath(); ctx.ellipse(0, -14, 14, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFF7ED";
        ctx.beginPath(); ctx.ellipse(-7, -11, 5, 4, 0, 0, TAU); ctx.ellipse(7, -11, 5, 4, 0, 0, TAU); ctx.fill();
        drawHappyFace(ctx, 0, -14, blink, "#7BF1A8", active);
        break;
      }
      case "frog": {
        // Springy frog legs doing splits when jumping!
        var split = active ? 10 * boost : 0;
        ctx.strokeStyle = "#22C55E"; ctx.lineWidth = 5.5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-7, 13); ctx.lineTo(-14 - split, 24 - split * 0.4);
        ctx.moveTo(7, 13); ctx.lineTo(14 + split, 24 - split * 0.4);
        ctx.stroke();
        // Body with red polka-dot suspenders
        ctx.fillStyle = "#4ADE80"; ctx.strokeStyle = "#14532D"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 3, 15.5, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#DCFCE7";
        ctx.beginPath(); ctx.ellipse(0, 5, 10, 9.5, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = "#FF595E"; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(-6, 13); ctx.moveTo(6, -9); ctx.lineTo(6, 13); ctx.stroke();
        // Arms up in swing celebration
        ctx.strokeStyle = "#4ADE80"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-13, -1); ctx.lineTo(-22, -13 + wave * 6); ctx.moveTo(13, -1); ctx.lineTo(22, -13 - wave * 6); ctx.stroke();
        // Wide frog head & big pop-up eyes
        ctx.fillStyle = "#4ADE80"; ctx.strokeStyle = "#14532D"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, -13, 15, 10.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(-7.5, -23, 6, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(7.5, -23, 6, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0F172A";
        ctx.beginPath(); ctx.arc(-7.5, -23, 2.8, 0, TAU); ctx.arc(7.5, -23, 2.8, 0, TAU); ctx.fill();
        // Big cheerful grin
        ctx.strokeStyle = "#14532D"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, -13, 8, 0.15, Math.PI - 0.15); ctx.stroke();
        break;
      }
      case "elephant": {
        // Big flapping ears
        ctx.fillStyle = "#60A5FA"; ctx.strokeStyle = "#1E3A8A"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(-19, -12, 10, 13, -0.25 + wave * 0.25, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(19, -12, 10, 13, 0.25 - wave * 0.25, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#BFDBFE";
        ctx.beginPath(); ctx.ellipse(-18, -12, 5.5, 8, -0.25 + wave * 0.25, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(18, -12, 5.5, 8, 0.25 - wave * 0.25, 0, TAU); ctx.fill();
        // Stomping legs
        ctx.fillStyle = "#60A5FA"; ctx.strokeStyle = "#1E3A8A"; ctx.lineWidth = 2;
        roundRect(ctx, -12, 13 + wave * 2.5, 8, 13, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 4, 13 - wave * 2.5, 8, 13, 4); ctx.fill(); ctx.stroke();
        // Round festive body
        ctx.beginPath(); ctx.ellipse(0, 4, 16, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Festive conga sash
        ctx.strokeStyle = "#FACC15"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(12, 11); ctx.stroke();
        // Head
        ctx.fillStyle = "#60A5FA"; ctx.strokeStyle = "#1E3A8A"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -13, 14, 0, TAU); ctx.fill(); ctx.stroke();
        // Bouncy waving trunk!
        ctx.strokeStyle = "#60A5FA"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(8 + wave * 6, -4, 13 + wave * 5, -15 + wave * 4); ctx.stroke();
        // Feathered carnival crown
        ctx.fillStyle = "#FF595E"; ctx.beginPath(); ctx.ellipse(-5, -31, 4, 8, -0.3, 0, TAU); ctx.fill();
        ctx.fillStyle = "#FACC15"; ctx.beginPath(); ctx.ellipse(0, -33, 4, 9, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#4ADE80"; ctx.beginPath(); ctx.ellipse(5, -31, 4, 8, 0.3, 0, TAU); ctx.fill();
        drawHappyFace(ctx, 0, -14, blink, "#FF9F43", active);
        break;
      }
      case "koala": {
        // Legs
        ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-8 + wave * 4, 25); ctx.moveTo(6, 14); ctx.lineTo(8 - wave * 4, 25); ctx.stroke();
        // Swaying hula grass skirt!
        ctx.fillStyle = "#4ADE80"; ctx.strokeStyle = "#15803D"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-17 + wave * 3, 16); ctx.quadraticCurveTo(0, 21, 17 + wave * 3, 16);
        ctx.lineTo(12, 3); ctx.lineTo(-12, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Fuzzy koala body
        ctx.fillStyle = "#A8B3C5"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 1, 13, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Flower lei
        var leiColors = ["#FF6B9D", "#FACC15", "#38BDF8", "#FF7B3B", "#C084FC"];
        for (var l = 0; l < 5; l++) {
          ctx.fillStyle = leiColors[l];
          ctx.beginPath(); ctx.arc(-9 + l * 4.5, -3 + Math.abs(l - 2) * 1.4, 3.2, 0, TAU); ctx.fill();
        }
        // Breezy hula arms
        ctx.strokeStyle = "#A8B3C5"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-11, -2); ctx.quadraticCurveTo(-20, -6 + wave * 6, -24, -1 + wave * 6);
        ctx.moveTo(11, -2); ctx.quadraticCurveTo(20, -6 + wave * 6, 24, -1 + wave * 6);
        ctx.stroke();
        // Fuzzy big round ears
        ctx.fillStyle = "#A8B3C5"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(-14, -18, 7.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(14, -18, 7.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F1F5F9";
        ctx.beginPath(); ctx.arc(-14, -18, 4.2, 0, TAU); ctx.arc(14, -18, 4.2, 0, TAU); ctx.fill();
        // Head & big cute koala nose
        ctx.fillStyle = "#A8B3C5"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -15, 13, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#334155";
        ctx.beginPath(); ctx.ellipse(0, -13, 4.2, 5.5, 0, 0, TAU); ctx.fill();
        // Eyes
        ctx.fillStyle = "#0F172A";
        ctx.beginPath(); ctx.arc(-5.5, -17, 2.1, 0, TAU); ctx.arc(5.5, -17, 2.1, 0, TAU); ctx.fill();
        // Hibiscus flower by ear
        ctx.fillStyle = "#FF6B9D";
        ctx.beginPath(); ctx.arc(12, -25, 4.5, 0, TAU); ctx.fill();
        ctx.fillStyle = "#FFE169";
        ctx.beginPath(); ctx.arc(12, -25, 2, 0, TAU); ctx.fill();
        break;
      }
    }

    ctx.restore();

    // Crisp Note + Scale-Degree pill under dancer (zero solfege)
    ctx.save();
    var pillY = cy + 37 * scale;
    var pillW = Math.max(46, 54 * scale);
    var pillH = Math.max(18, 20 * scale);
    ctx.fillStyle = active ? d.color : "rgba(18, 10, 42, 0.82)";
    ctx.strokeStyle = active ? "#FFFFFF" : hexToRgba(d.color, 0.85);
    ctx.lineWidth = active ? 2.2 : 1.5;
    roundRect(ctx, cx - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, pillH * 0.5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? "#140826" : "#FFF8F0";
    ctx.font = "800 " + Math.round(Math.max(10.5, 11.5 * scale)) + "px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(d.name + " · " + d.deg, cx, pillY + 0.5);
    ctx.restore();
  }

  function drawHappyFace(ctx, x, y, blink, blush, ecstatic) {
    ctx.fillStyle = hexToRgba(blush, 0.45);
    ctx.beginPath(); ctx.ellipse(x - 7.5, y + 2, 3.2, 2, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 7.5, y + 2, 3.2, 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#1E1B4B"; ctx.strokeStyle = "#1E1B4B"; ctx.lineWidth = 2; ctx.lineCap = "round";
    if (blink || ecstatic) {
      ctx.beginPath(); ctx.arc(x - 4.8, y - 1.5, 2.4, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 4.8, y - 1.5, 2.4, Math.PI, 0); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x - 4.8, y - 2, 2.2, 0, TAU); ctx.arc(x + 4.8, y - 2, 2.2, 0, TAU); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(x - 5.4, y - 2.7, 0.8, 0, TAU); ctx.arc(x + 4.2, y - 2.7, 0.8, 0, TAU); ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y + 1.5, ecstatic ? 4.2 : 3.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  function drawMiniStar(ctx, cx, cy, outerR, innerR) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = (i % 2 === 0) ? outerR : innerR;
      var a = (i * Math.PI) / 5 - Math.PI / 2;
      var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  /* ===== Main Interactive Dance Party Engine ===== */
  function create(canvas, cb) {
    var ctx = canvas.getContext("2d");
    var running = false;
    var rafId = 0;
    var W = 800, H = 600, dpr = 1;
    var t = 0, lastTs = 0;

    var stageIdx = 0; // 0=disco, 1=ballet, 2=jungle, 3=swing
    var modeIdx = 0;  // 0=solo, 1=trio, 2=all
    var activeTroupe = null; // { troupe, startedAt, duration, stepIdx, nextStepAt }
    var bannerText = "Tap any dancer to boogie!";
    var bannerColor = "#FFE88A";
    var bannerPulse = 0;
    var discoSpin = 0;
    var floorBeat = 0;
    var lastVoiceAt = 0;

    var dancers = DANCERS.map(function (d) {
      return {
        def: d,
        homeX: 0, homeY: 0,
        x: 0, y: 0,
        tx: 0, ty: 0,
        energy: 0,
        featured: false
      };
    });

    var particles = [];
    var hitBoxes = { stages: [], modes: [], troupes: [], bigBtn: null };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || window.innerWidth || 390;
      H = canvas.clientHeight || window.innerHeight || 844;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      layoutDancers();
    }

    function layoutDancers() {
      var portrait = H > W * 1.05;
      var cols = portrait ? 4 : 6;
      var rows = portrait ? 3 : 2;
      var topY = portrait ? Math.max(222, H * 0.28) : Math.max(204, H * 0.30);
      var botY = portrait ? H - Math.max(155, H * 0.21) : H - Math.max(112, H * 0.17);
      var padX = portrait ? Math.max(36, W * 0.105) : Math.max(68, W * 0.085);
      var usableW = W - padX * 2;
      var usableH = Math.max(140, botY - topY);

      for (var i = 0; i < dancers.length; i++) {
        var r = Math.floor(i / cols);
        var c = i % cols;
        var stagger = (r % 2 === 1) ? (usableW / cols) * 0.16 : -(usableW / cols) * 0.06;
        var hx = padX + (cols > 1 ? (c / (cols - 1)) * usableW : usableW * 0.5) + stagger;
        hx = Math.max(38, Math.min(W - 38, hx));
        var hy = topY + (rows > 1 ? (r / (rows - 1)) * usableH : usableH * 0.5);
        dancers[i].homeX = hx;
        dancers[i].homeY = hy;
        if (!dancers[i].x && !dancers[i].y) {
          dancers[i].x = hx; dancers[i].y = hy;
          dancers[i].tx = hx; dancers[i].ty = hy;
        } else if (!activeTroupe) {
          dancers[i].tx = hx; dancers[i].ty = hy;
        }
      }
    }

    function spawnBurst(x, y, color, count, kind) {
      var symbols = ["♪", "♫", "★", "✦", "♥"];
      for (var i = 0; i < count; i++) {
        var a = Math.random() * TAU;
        var sp = 55 + Math.random() * 140;
        particles.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 70,
          life: 1,
          decay: 0.7 + Math.random() * 0.65,
          size: 10 + Math.random() * 11,
          color: i % 3 === 0 ? "#FFF5B8" : (i % 3 === 1 ? color : "#FF7AD9"),
          sym: kind === "confetti" ? "" : symbols[i % symbols.length],
          rot: Math.random() * TAU,
          vrot: (Math.random() - 0.5) * 8,
          isConfetti: kind === "confetti"
        });
      }
      if (particles.length > 220) particles.splice(0, particles.length - 220);
    }

    function speakIfReady(key, line, force) {
      var now = performance.now();
      if (!force && now - lastVoiceAt < 900) return;
      lastVoiceAt = now;
      if (cb && cb.onSpeak) cb.onSpeak(key, line);
    }

    function resetTargetsHome() {
      for (var i = 0; i < dancers.length; i++) {
        dancers[i].tx = dancers[i].homeX;
        dancers[i].ty = dancers[i].homeY;
        dancers[i].featured = false;
      }
    }

    function triggerDancer(idx) {
      var d = dancers[idx];
      if (!d) return;
      activeTroupe = null;
      resetTargetsHome();
      floorBeat = 1;
      bannerPulse = 1;

      if (modeIdx === 2) {
        // Full Cast mode: everyone dances to this dancer's chord!
        for (var i = 0; i < dancers.length; i++) {
          dancers[i].energy = 1;
          dancers[i].featured = (d.def.chord.indexOf(i) >= 0);
        }
        bannerText = "Full Cast! " + d.def.chordName + " Dance Party (" + d.def.title + ")";
        bannerColor = d.def.color;
        if (cb && cb.onChord) cb.onChord(d.def.chord, { name: d.def.chordName });
        spawnBurst(d.x, d.y - 10, d.def.color, 26, "confetti");
        spawnBurst(W * 0.5, H * 0.42, "#FFE88A", 18, "notes");
        speakIfReady(d.def.voice, d.def.line, false);
        return;
      }

      if (modeIdx === 1) {
        // Chord Trio mode: dancer + 2 harmonic partners jump up together!
        var ch = d.def.chord;
        ch.forEach(function (ci) {
          dancers[ci].energy = 1;
          dancers[ci].featured = true;
          spawnBurst(dancers[ci].x, dancers[ci].y - 10, dancers[ci].def.color, 12, "notes");
        });
        var names = ch.map(function (ci) { return DANCERS[ci].name; }).join("-");
        bannerText = d.def.chordName + " Trio (" + names + ") • " + d.def.short + " leads!";
        bannerColor = d.def.color;
        if (cb && cb.onChord) cb.onChord(ch, { name: d.def.chordName });
        speakIfReady(d.def.voice, d.def.line, false);
        return;
      }

      // Solo spotlight mode
      d.energy = 1;
      d.featured = true;
      bannerText = d.def.title + " • " + d.def.name + " (" + d.def.deg + ") — " + d.def.move + "!";
      bannerColor = d.def.color;
      if (cb && cb.onSolo) cb.onSolo(idx);
      spawnBurst(d.x, d.y - 12, d.def.color, 16, "notes");
      speakIfReady(d.def.voice, d.def.line, false);
    }

    function triggerTroupe(troupeIdx) {
      var tr = TROUPES[troupeIdx];
      if (!tr) return;
      floorBeat = 1;
      bannerPulse = 1;
      bannerText = tr.title + " (" + tr.sub + ")";
      bannerColor = tr.color;

      activeTroupe = {
        troupe: tr,
        startedAt: t,
        duration: tr.style === "conga" ? 6.2 : 4.2,
        stepIdx: 0,
        nextStepAt: t + (tr.style === "conga" ? 1.15 : 99)
      };

      for (var i = 0; i < dancers.length; i++) {
        var inTroupe = tr.notes.indexOf(i) >= 0;
        dancers[i].featured = inTroupe;
        dancers[i].energy = inTroupe ? 1 : 0.45;
      }

      if (tr.style === "conga") {
        if (cb && cb.onChord) cb.onChord(FINALE_CHORDS[0].notes, { name: FINALE_CHORDS[0].name });
        spawnBurst(W * 0.25, H * 0.35, "#FF6B9D", 28, "confetti");
        spawnBurst(W * 0.75, H * 0.35, "#38BDF8", 28, "confetti");
      } else {
        if (cb && cb.onChord) cb.onChord(tr.notes, { name: tr.title });
        spawnBurst(W * 0.5, H * 0.45, tr.color, 26, "confetti");
      }
      speakIfReady(tr.voice, tr.line, true);
    }

    function updateChoreography(dt) {
      var cx = W * 0.5;
      var portrait = H > W * 1.05;
      var cy = portrait ? H * 0.48 : H * 0.51;
      var rx = Math.min(W * 0.34, 240);
      var ry = Math.min(H * 0.16, 110);

      if (activeTroupe) {
        var elapsed = t - activeTroupe.startedAt;
        var tr = activeTroupe.troupe;

        // Multi-chord progression during Grand Conga Finale!
        if (tr.style === "conga" && t >= activeTroupe.nextStepAt && activeTroupe.stepIdx < FINALE_CHORDS.length - 1) {
          activeTroupe.stepIdx++;
          activeTroupe.nextStepAt = t + 1.25;
          var fc = FINALE_CHORDS[activeTroupe.stepIdx];
          bannerText = "Grand Conga Finale! • " + fc.name;
          bannerPulse = 1;
          floorBeat = 1;
          if (cb && cb.onChord) cb.onChord(fc.notes, { name: fc.name });
          spawnBurst(W * (0.25 + 0.5 * (activeTroupe.stepIdx % 2)), H * 0.36, "#FACC15", 22, "confetti");
        }

        if (elapsed > activeTroupe.duration) {
          activeTroupe = null;
          resetTargetsHome();
        } else {
          var notes = tr.notes;
          for (var i = 0; i < dancers.length; i++) {
            var posInTroupe = notes.indexOf(i);
            if (posInTroupe >= 0) {
              dancers[i].energy = Math.max(dancers[i].energy, 0.92);
              var n = notes.length;
              if (tr.style === "conga") {
                // Winding figure-8 conga snake across the whole dance floor!
                var a = t * 1.65 - posInTroupe * (TAU / 12);
                dancers[i].tx = cx + Math.sin(a) * Math.min(W * 0.38, 320);
                dancers[i].ty = cy + Math.sin(a * 2) * Math.min(H * 0.18, 120);
              } else if (tr.style === "circle") {
                var ang = t * 2.0 + (posInTroupe / n) * TAU;
                dancers[i].tx = cx + Math.cos(ang) * (rx * 0.72);
                dancers[i].ty = cy + Math.sin(ang) * (ry * 0.78);
              } else if (tr.style === "diamond") {
                var dAng = t * 1.4 + (posInTroupe / n) * TAU;
                dancers[i].tx = cx + Math.cos(dAng) * (rx * 0.8);
                dancers[i].ty = cy + Math.sin(dAng) * (ry * 0.75);
              } else if (tr.style === "pairs") {
                var pair = Math.floor(posInTroupe / 2);
                var side = posInTroupe % 2 === 0 ? 1 : -1;
                var px = cx + (pair === 0 ? -rx * 0.55 : rx * 0.55);
                var spA = t * 3.1 + pair * Math.PI;
                dancers[i].tx = px + Math.cos(spA) * 44 * side;
                dancers[i].ty = cy + Math.sin(spA) * 28 * side;
              } else if (tr.style === "arc") {
                var frac = n > 1 ? (posInTroupe / (n - 1)) - 0.5 : 0;
                dancers[i].tx = cx + frac * rx * 1.5;
                dancers[i].ty = cy - Math.cos(frac * Math.PI) * 34 + Math.sin(t * 4 + posInTroupe) * 14;
              } else if (tr.style === "moonwalk") {
                var frac2 = n > 1 ? (posInTroupe / (n - 1)) - 0.5 : 0;
                var slide = Math.sin(t * 2.2) * 36;
                dancers[i].tx = cx + frac2 * rx * 1.45 + slide;
                dancers[i].ty = cy + frac2 * 44;
              }
            } else {
              dancers[i].tx = dancers[i].homeX;
              dancers[i].ty = dancers[i].homeY;
            }
          }
        }
      }

      // Smoothly move dancers toward target & decay energy
      var k = Math.min(1, dt * 6.5);
      for (var j = 0; j < dancers.length; j++) {
        dancers[j].x = lerp(dancers[j].x, dancers[j].tx, k);
        dancers[j].y = lerp(dancers[j].y, dancers[j].ty, k);
        if (!activeTroupe) {
          dancers[j].energy = Math.max(0, dancers[j].energy - dt * 0.34);
          if (dancers[j].energy <= 0.02) dancers[j].featured = false;
        }
      }
    }

    function drawStageBackdrop() {
      var st = STAGES[stageIdx];
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, st.bgTop);
      bg.addColorStop(0.55, st.bgMid);
      bg.addColorStop(1, st.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      var floorTop = H > W * 1.05 ? H * 0.26 : H * 0.28;

      // Stage-specific ceiling decor
      if (st.id === "disco") {
        // Sweeping rainbow spotlight cones from disco ball
        var ballX = W * 0.5, ballY = (H > W * 1.05) ? 156 : 150;
        var rayColors = ["#FF6B9D", "#38BDF8", "#FACC15", "#4ADE80", "#C084FC"];
        for (var r = 0; r < 5; r++) {
          var ang = Math.sin(t * 0.9 + r * 1.3) * 0.9 + (r - 2) * 0.36;
          ctx.save();
          ctx.translate(ballX, ballY);
          ctx.rotate(ang);
          var rg = ctx.createLinearGradient(0, 0, 0, H * 0.85);
          rg.addColorStop(0, hexToRgba(rayColors[r], 0.22 + floorBeat * 0.14));
          rg.addColorStop(1, hexToRgba(rayColors[r], 0));
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(75, H * 0.85); ctx.lineTo(-75, H * 0.85);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        // Hanging string & faceted mirror disco ball
        ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ballX, 0); ctx.lineTo(ballX, ballY - 22); ctx.stroke();
        var br = 24;
        var bgBall = ctx.createRadialGradient(ballX - 7, ballY - 7, 3, ballX, ballY, br);
        bgBall.addColorStop(0, "#FFFFFF");
        bgBall.addColorStop(0.55, "#CBD5E1");
        bgBall.addColorStop(1, "#64748B");
        ctx.fillStyle = bgBall;
        ctx.beginPath(); ctx.arc(ballX, ballY, br, 0, TAU); ctx.fill();
        // Twinkling mirror facets
        ctx.save();
        ctx.beginPath(); ctx.arc(ballX, ballY, br, 0, TAU); ctx.clip();
        ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1;
        for (var fy = -br; fy <= br; fy += 8) {
          ctx.beginPath(); ctx.moveTo(ballX - br, ballY + fy); ctx.lineTo(ballX + br, ballY + fy); ctx.stroke();
        }
        var shift = (discoSpin * 28) % 10;
        for (var fx = -br - 10; fx <= br + 10; fx += 10) {
          ctx.beginPath(); ctx.moveTo(ballX + fx + shift, ballY - br); ctx.lineTo(ballX + fx + shift, ballY + br); ctx.stroke();
        }
        ctx.restore();
        // Sparkle glints on disco ball
        for (var g = 0; g < 4; g++) {
          var ga = discoSpin * 1.4 + g * 1.6;
          var gx = ballX + Math.cos(ga) * 14, gy = ballY + Math.sin(ga * 1.3) * 10;
          ctx.fillStyle = "rgba(255,255,255," + (0.45 + 0.55 * Math.abs(Math.sin(t * 5 + g))) + ")";
          ctx.beginPath(); ctx.arc(gx, gy, 2.5, 0, TAU); ctx.fill();
        }
      } else if (st.id === "ballet") {
        // Golden opera proscenium drapes & warm crystal chandelier
        ctx.fillStyle = "#6B1B3B";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.16, 0); ctx.quadraticCurveTo(W * 0.08, H * 0.3, 0, H * 0.55); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.84, 0); ctx.quadraticCurveTo(W * 0.92, H * 0.3, W, H * 0.55); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(W * 0.5, floorTop + 40, Math.min(W * 0.48, 360), Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        // Crystal chandelier glow
        var chG = ctx.createRadialGradient(W * 0.5, 92, 6, W * 0.5, 92, 110);
        chG.addColorStop(0, "rgba(255,232,150,0.42)"); chG.addColorStop(1, "rgba(255,232,150,0)");
        ctx.fillStyle = chG; ctx.beginPath(); ctx.arc(W * 0.5, 92, 110, 0, TAU); ctx.fill();
      } else if (st.id === "jungle") {
        // Swaying palm fronds & glowing firefly lanterns
        for (var lf = 0; lf < 6; lf++) {
          var lx = (W / 7) * (lf + 1);
          var ly = 86 + Math.sin(t * 1.6 + lf) * 6;
          ctx.strokeStyle = "rgba(110,231,183,0.45)"; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly); ctx.stroke();
          var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24);
          lg.addColorStop(0, "#FEF08A"); lg.addColorStop(0.4, "rgba(250,204,21,0.55)"); lg.addColorStop(1, "rgba(250,204,21,0)");
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 24, 0, TAU); ctx.fill();
        }
      } else if (st.id === "swing") {
        // Twinkling starry skyline & golden crescent moon
        for (var s = 0; s < 26; s++) {
          var sx = ((s * 97) % 100) / 100 * W;
          var sy = ((s * 53) % 100) / 100 * floorTop;
          var al = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + s));
          ctx.fillStyle = "rgba(254, 240, 138, " + al + ")";
          ctx.beginPath(); ctx.arc(sx, sy, (s % 3 === 0) ? 2.2 : 1.3, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = "#FEF08A";
        ctx.beginPath(); ctx.arc(W * 0.84, 96, 18, 0, TAU); ctx.fill();
        ctx.fillStyle = st.bgTop;
        ctx.beginPath(); ctx.arc(W * 0.84 + 7, 92, 16, 0, TAU); ctx.fill();
      }

      // Perspective Glowing Dance Floor
      var cols = 8, rows = 5;
      var floorH = H - floorTop;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, floorTop, W, floorH); ctx.clip();
      for (var ry = 0; ry < rows; ry++) {
        var y0 = floorTop + (ry / rows) * floorH;
        var y1 = floorTop + ((ry + 1) / rows) * floorH;
        for (var cx = 0; cx < cols; cx++) {
          var x0 = (cx / cols) * W;
          var x1 = ((cx + 1) / cols) * W;
          var isAlt = (cx + ry) % 2 === 0;
          ctx.fillStyle = isAlt ? st.floorA : st.floorB;
          ctx.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
          // Subtle beat pulse on disco tiles
          var pulse = Math.sin(t * 3.2 + cx * 0.9 + ry * 1.1) * 0.5 + 0.5;
          if (pulse > 0.68 || floorBeat > 0.25) {
            ctx.fillStyle = hexToRgba(st.glow, (pulse * 0.08) + floorBeat * 0.09);
            ctx.fillRect(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4);
          }
        }
      }
      // Horizon glow line
      var hGlow = ctx.createLinearGradient(0, floorTop - 10, 0, floorTop + 26);
      hGlow.addColorStop(0, hexToRgba(st.glow, 0.5));
      hGlow.addColorStop(1, hexToRgba(st.glow, 0));
      ctx.fillStyle = hGlow;
      ctx.fillRect(0, floorTop, W, 28);
      ctx.restore();
    }

    function drawHarmonyRibbons() {
      var featured = dancers.filter(function (d) { return d.featured && d.energy > 0.15; });
      if (featured.length < 2) return;
      ctx.save();
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      for (var i = 0; i < featured.length; i++) {
        var a = featured[i];
        var b = featured[(i + 1) % featured.length];
        if (featured.length === 2 && i === 1) break;
        var g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        g.addColorStop(0, hexToRgba(a.def.color, 0.72));
        g.addColorStop(0.5, "rgba(255, 245, 180, 0.85)");
        g.addColorStop(1, hexToRgba(b.def.color, 0.72));
        ctx.strokeStyle = g;
        ctx.beginPath();
        var mx = (a.x + b.x) * 0.5;
        var my = (a.y + b.y) * 0.5 - 18 - Math.sin(t * 6 + i) * 8;
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawParticles(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 170 * dt;
        p.rot += p.vrot * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.isConfetti) {
          ctx.fillRect(-p.size * 0.4, -p.size * 0.22, p.size * 0.8, p.size * 0.44);
        } else {
          ctx.font = "700 " + Math.round(p.size) + "px system-ui, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(p.sym, 0, 0);
        }
        ctx.restore();
      }
    }

    function drawHUD() {
      var portrait = H > W * 1.05;
      hitBoxes.stages = [];
      hitBoxes.modes = [];
      hitBoxes.troupes = [];

      // 1. Top Stage Switcher Pills (leave top-left 68px clear for hold-to-exit button)
      var topY = 16;
      var leftSafe = 70;
      var availW = W - leftSafe - 12;
      var stGap = 6;
      var stW = Math.min(98, (availW - stGap * 3) / 4);
      var stH = 34;
      var stStartX = portrait ? leftSafe + (availW - (stW * 4 + stGap * 3)) * 0.5 : (W - (stW * 4 + stGap * 3)) * 0.5;
      if (stStartX < leftSafe) stStartX = leftSafe;

      for (var i = 0; i < STAGES.length; i++) {
        var bx = stStartX + i * (stW + stGap);
        var active = i === stageIdx;
        ctx.save();
        ctx.fillStyle = active ? "#FFE88A" : "rgba(20, 10, 46, 0.78)";
        ctx.strokeStyle = active ? "#FFFFFF" : "rgba(255, 224, 150, 0.45)";
        ctx.lineWidth = active ? 2.2 : 1.4;
        roundRect(ctx, bx, topY, stW, stH, 17);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = active ? "#1E0B3B" : "#FFF6E8";
        ctx.font = "800 " + (portrait ? 11.5 : 13) + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(STAGES[i].label, bx + stW * 0.5, topY + stH * 0.5 + 0.5);
        ctx.restore();
        hitBoxes.stages.push({ x: bx, y: topY, w: stW, h: stH, idx: i });
      }

      // 2. Formation Mode Toggle Row (Solo / Chord Trio / Full Cast!)
      var modeY = topY + stH + 8;
      var mGap = 8;
      var mW = portrait ? Math.min(108, (W - 36) / 3) : 112;
      var mH = 30;
      var mStartX = (W - (mW * 3 + mGap * 2)) * 0.5;
      for (var m = 0; m < MODES.length; m++) {
        var mx = mStartX + m * (mW + mGap);
        var mAct = m === modeIdx;
        ctx.save();
        ctx.fillStyle = mAct ? "#FF6B9D" : "rgba(24, 12, 54, 0.76)";
        ctx.strokeStyle = mAct ? "#FFF3F8" : "rgba(255, 160, 210, 0.45)";
        ctx.lineWidth = mAct ? 2 : 1.3;
        roundRect(ctx, mx, modeY, mW, mH, 15);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = mAct ? "#FFFFFF" : "#F3E8FF";
        ctx.font = "800 " + (portrait ? 11.5 : 12.5) + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(MODES[m].label, mx + mW * 0.5, modeY + mH * 0.5 + 0.5);
        ctx.restore();
        hitBoxes.modes.push({ x: mx, y: modeY, w: mW, h: mH, idx: m });
      }

      // 3. Now-Dancing Banner Pill
      var banY = modeY + mH + 8;
      var banH = 28;
      var banW = Math.min(W - 24, portrait ? W - 28 : 480);
      var banX = (W - banW) * 0.5;
      ctx.save();
      ctx.fillStyle = "rgba(16, 8, 38, 0.82)";
      ctx.strokeStyle = hexToRgba(bannerColor, 0.85);
      ctx.lineWidth = 1.8 + bannerPulse * 1.4;
      roundRect(ctx, banX, banY, banW, banH, 14);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = bannerColor;
      ctx.font = "800 " + (portrait ? 11.5 : 13) + "px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(bannerText, W * 0.5, banY + banH * 0.5 + 0.5);
      ctx.restore();

      // 4. Bottom Harmonic Dance Troupe Dock (2x3 on portrait, 1x6 on desktop)
      var cols = portrait ? 3 : 6;
      var rows = portrait ? 2 : 1;
      var padX = 12;
      var tGap = 8;
      var tH = portrait ? 46 : 52;
      var dockH = rows * tH + (rows - 1) * tGap + 18;
      var dockY = H - dockH;
      var tW = (W - padX * 2 - tGap * (cols - 1)) / cols;

      // Translucent dock backdrop
      ctx.save();
      ctx.fillStyle = "rgba(14, 6, 34, 0.84)";
      ctx.fillRect(0, dockY - 6, W, dockH + 12);
      ctx.strokeStyle = "rgba(255, 224, 150, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, dockY - 6); ctx.lineTo(W, dockY - 6); ctx.stroke();
      ctx.restore();

      for (var ti = 0; ti < TROUPES.length; ti++) {
        var tr = TROUPES[ti];
        var trRow = Math.floor(ti / cols);
        var trCol = ti % cols;
        var tx = padX + trCol * (tW + tGap);
        var ty = dockY + 4 + trRow * (tH + tGap);
        var isOn = activeTroupe && activeTroupe.troupe.id === tr.id;
        ctx.save();
        ctx.fillStyle = isOn ? tr.color : hexToRgba(tr.color, 0.22);
        ctx.strokeStyle = isOn ? "#FFFFFF" : hexToRgba(tr.color, 0.85);
        ctx.lineWidth = isOn ? 2.4 : 1.6;
        roundRect(ctx, tx, ty, tW, tH, 14);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = isOn ? "#180930" : "#FFFFFF";
        ctx.font = "800 " + (portrait ? 12 : 13) + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(tr.label, tx + tW * 0.5, ty + tH * 0.36);

        ctx.fillStyle = isOn ? "#2D124F" : "rgba(255,245,220,0.85)";
        ctx.font = "700 " + (portrait ? 10 : 11) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText(tr.sub, tx + tW * 0.5, ty + tH * 0.72);
        ctx.restore();

        hitBoxes.troupes.push({ x: tx, y: ty, w: tW, h: tH, idx: ti });
      }
    }

    function frame(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      t += dt;
      discoSpin += dt;
      floorBeat = Math.max(0, floorBeat - dt * 1.4);
      bannerPulse = Math.max(0, bannerPulse - dt * 2.2);

      updateChoreography(dt);

      ctx.save();
      ctx.scale(dpr, dpr);
      drawStageBackdrop();
      drawHarmonyRibbons();

      // Depth-sort dancers by Y so front dancers overlap back dancers cleanly
      var portrait = H > W * 1.05;
      var charScale = portrait ? Math.min(1.02, Math.max(0.76, W / 410)) : Math.min(1.22, Math.max(0.92, W / 1050));
      var order = dancers.slice().sort(function (a, b) { return a.y - b.y; });
      for (var i = 0; i < order.length; i++) {
        var d = order[i];
        drawCharacter(ctx, d.def, d.x, d.y, charScale, t, d.energy, d.featured);
      }

      drawParticles(dt);
      drawHUD();
      ctx.restore();

      rafId = requestAnimationFrame(frame);
    }

    function hitRect(box, px, py) {
      return px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;
    }

    function onPointerDown(e) {
      var rect = canvas.getBoundingClientRect();
      var px = e.clientX - rect.left;
      var py = e.clientY - rect.top;

      for (var i = 0; i < hitBoxes.stages.length; i++) {
        if (hitRect(hitBoxes.stages[i], px, py)) {
          stageIdx = hitBoxes.stages[i].idx;
          floorBeat = 1;
          bannerText = STAGES[stageIdx].title + " — Let's Dance!";
          bannerColor = STAGES[stageIdx].glow;
          bannerPulse = 1;
          spawnBurst(W * 0.5, H * 0.25, STAGES[stageIdx].glow, 18, "confetti");
          speakIfReady("party", "Woohoo! Everybody dance!", false);
          return;
        }
      }
      for (var m = 0; m < hitBoxes.modes.length; m++) {
        if (hitRect(hitBoxes.modes[m], px, py)) {
          modeIdx = hitBoxes.modes[m].idx;
          bannerPulse = 1;
          if (modeIdx === 2) {
            triggerTroupe(5); // Full Cast! immediately bursts into Conga Finale!
          } else {
            bannerText = modeIdx === 1 ? "Chord Trio Mode! Tap any dancer for 3-part harmony!" : "Solo Spotlight! Tap any dancer to see their signature move!";
            bannerColor = "#FF99C8";
          }
          return;
        }
      }
      for (var ti = 0; ti < hitBoxes.troupes.length; ti++) {
        if (hitRect(hitBoxes.troupes[ti], px, py)) {
          triggerTroupe(hitBoxes.troupes[ti].idx);
          return;
        }
      }

      // Check closest dancer tap
      var best = -1, bestDist = 66;
      for (var di = 0; di < dancers.length; di++) {
        var dx = px - dancers[di].x;
        var dy = py - dancers[di].y;
        var dist = Math.hypot(dx, dy);
        if (dist < bestDist) { bestDist = dist; best = di; }
      }
      if (best >= 0) {
        triggerDancer(best);
      } else {
        // Tapping empty dance floor triggers a fun mini sparkle & nearest dancer
        var near = 0, nd = 9999;
        for (var k = 0; k < dancers.length; k++) {
          var d2 = Math.hypot(px - dancers[k].x, py - dancers[k].y);
          if (d2 < nd) { nd = d2; near = k; }
        }
        triggerDancer(near);
      }
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", resize);

    return {
      start: function () {
        running = true;
        lastTs = 0;
        activeTroupe = null;
        resize();
        resetTargetsHome();
        // Welcome sparkle burst!
        spawnBurst(W * 0.5, H * 0.35, "#FFE88A", 24, "confetti");
        setTimeout(function () {
          if (running) speakIfReady("welcome", "Welcome to Disco Paws Dance Party! Tap any dancer to boogie!", true);
        }, 280);
        rafId = requestAnimationFrame(frame);
      },
      stop: function () {
        running = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      },
      triggerDancer: triggerDancer,
      triggerTroupe: triggerTroupe,
      setStage: function (i) { stageIdx = i % STAGES.length; },
      setMode: function (i) { modeIdx = i % MODES.length; }
    };
  }

  /* ===== Menu Card Preview Thumbnail ===== */
  function drawPreview(canvas) {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 260;
    var h = canvas.clientHeight || 84;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#240D4F");
    bg.addColorStop(1, "#12062B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Checkerboard mini dance floor
    var fy = h * 0.62;
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 10; c++) {
        ctx.fillStyle = (c + r) % 2 === 0 ? "#432180" : "#2B1459";
        ctx.fillRect(c * (w / 10), fy + r * ((h - fy) / 2), w / 10 + 1, (h - fy) / 2 + 1);
      }
    }
    // Mini disco ball + light rays
    var bx = w * 0.5, by = 14;
    var cols = ["#FF6B9D", "#38BDF8", "#FACC15", "#4ADE80"];
    for (var k = 0; k < 4; k++) {
      ctx.fillStyle = hexToRgba(cols[k], 0.2);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(w * (0.12 + k * 0.25), h);
      ctx.lineTo(w * (0.24 + k * 0.25), h);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, TAU); ctx.fill();

    // 4 dancing characters grooving on the preview stage!
    var cast = [0, 4, 7, 10];
    for (var i = 0; i < cast.length; i++) {
      var px = w * (0.16 + i * 0.225);
      drawCharacter(ctx, DANCERS[cast[i]], px, h * 0.6, 0.56, 1.2 + i * 0.7, 0.85, i === 1);
    }
    ctx.restore();
  }

  window.DiscoPawsDance = {
    create: create,
    drawPreview: drawPreview,
    VOICE_KEYS: VOICE_KEYS,
    DANCERS: DANCERS,
    TROUPES: TROUPES,
    STAGES: STAGES
  };
})();
