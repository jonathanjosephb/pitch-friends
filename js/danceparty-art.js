/* ===== Mode 42: Disco Paws Dance Party — 60fps Articulated Character Engine =====
   Full-stage, richly shaded multi-part animated animal rigs for all 12 chromatic notes (C4..B4).
   Every animal has:
   - True 2-segment articulated arms/wings/flippers/tentacles (shoulder -> elbow -> hand/tip)
   - True 2-segment articulated legs/feet (hip -> knee -> foot) with weight shift & jumps
   - Volume-preserving squash & stretch torso + breathing idle groove
   - Phase-delayed head tilt/bob, natural eye blinks, happy singing squint, animated mouth
   - Spring-delayed secondary motion: ears, tails, feathers, trunk, tutu, lei, silk ribbon
   - Distinct idle dance style + dramatic signature tap flourish!
*/
(function () {
  "use strict";

  var TAU = Math.PI * 2;

  var DANCERS = [
    { idx: 0,  id: "C4",  name: "C",  deg: "1",  kind: "bunny",     short: "Pippa",   title: "Pippa the Ballet Bunny",      move: "Pirouette Leap",   color: "#FF6B9D", accent: "#FFD6E7", outfit: "#FF85C0", bgGlow: "#FF5DA8", voice: "d00", line: "Pippa the bunny twirls on C!" },
    { idx: 1,  id: "Cs4", name: "D♭", deg: "♭2", kind: "flamingo",  short: "Tango",   title: "Tango the Salsa Flamingo",    move: "Salsa High-Kick",  color: "#FF5C7C", accent: "#FFE169", outfit: "#FF2E63", bgGlow: "#FF4D79", voice: "d01", line: "Tango the flamingo salsas on D flat!" },
    { idx: 2,  id: "D4",  name: "D",  deg: "2",  kind: "penguin",   short: "Waddles", title: "Waddles the Tap Penguin",     move: "Tap Shuffle",      color: "#38BDF8", accent: "#FFE57F", outfit: "#EF4444", bgGlow: "#38BDF8", voice: "d02", line: "Waddles the penguin tap dances on D!" },
    { idx: 3,  id: "Ds4", name: "E♭", deg: "♭3", kind: "bear",      short: "Barnaby", title: "Barnaby the Breakdance Bear", move: "B-Boy Freeze",     color: "#F59E42", accent: "#6EE7FF", outfit: "#3B82F6", bgGlow: "#F59E42", voice: "d03", line: "Barnaby the bear breakdances on E flat!" },
    { idx: 4,  id: "E4",  name: "E",  deg: "3",  kind: "octopus",   short: "Inky",    title: "Inky the Disco Octopus",      move: "8-Arm Disco Wave", color: "#B85CFF", accent: "#5CF2E8", outfit: "#FFE14D", bgGlow: "#B85CFF", voice: "d04", line: "Inky the octopus does the disco on E!" },
    { idx: 5,  id: "F4",  name: "F",  deg: "4",  kind: "fox",       short: "Foxy",    title: "Foxy the Jazz-Hands Fox",     move: "Jazz Hands Kick",  color: "#FF7B3B", accent: "#FFF099", outfit: "#8B5CF6", bgGlow: "#FF7B3B", voice: "d05", line: "Foxy does jazz hands on F!" },
    { idx: 6,  id: "Fs4", name: "G♭", deg: "♭5", kind: "swan",      short: "Odette",  title: "Odette the Waltzing Swan",    move: "Swan Wing Leap",   color: "#67E8F9", accent: "#FFF5C0", outfit: "#FBBF24", bgGlow: "#56D8F5", voice: "d06", line: "Odette the swan waltzes on G flat!" },
    { idx: 7,  id: "G4",  name: "G",  deg: "5",  kind: "cat",       short: "Jazzy",   title: "Jazzy the Moonwalk Cat",      move: "Moonwalk Glide",   color: "#818CF8", accent: "#FDE047", outfit: "#F43F5E", bgGlow: "#818CF8", voice: "d07", line: "Jazzy the cat moonwalks on G!" },
    { idx: 8,  id: "Gs4", name: "A♭", deg: "♭6", kind: "redpanda",  short: "Mochi",   title: "Mochi the Twirling Panda",    move: "Silk Ribbon Swirl",color: "#E85D3F", accent: "#7BF1A8", outfit: "#FF4DB8", bgGlow: "#F97316", voice: "d08", line: "Mochi the red panda twirls on A flat!" },
    { idx: 9,  id: "A4",  name: "A",  deg: "6",  kind: "frog",      short: "Ribbit",  title: "Ribbit the Swing Frog",       move: "Sky-High Leap",    color: "#4ADE80", accent: "#FFE45E", outfit: "#EF4444", bgGlow: "#34D399", voice: "d09", line: "Ribbit the frog swing dances on A!" },
    { idx: 10, id: "As4", name: "B♭", deg: "♭7", kind: "elephant",  short: "Bombo",   title: "Bombo the Conga Elephant",    move: "Trumpet Stomp",    color: "#60A5FA", accent: "#FDBA74", outfit: "#FACC15", bgGlow: "#60A5FA", voice: "d10", line: "Bombo the elephant leads the conga on B flat!" },
    { idx: 11, id: "B4",  name: "B",  deg: "7",  kind: "koala",     short: "Kiki",    title: "Kiki the Hula Koala",         move: "Tropical Hula",    color: "#A78BFA", accent: "#5EEAD4", outfit: "#34D399", bgGlow: "#A78BFA", voice: "d11", line: "Kiki the koala does the hula on B!" }
  ];

  // 8 lush 3-note harmony trios (scale-degree numbers ONLY, never solfege!)
  var TRIOS = [
    { id: "cmaj",  name: "C Major",  degrees: "1 · 3 · 5",   notes: [0, 4, 7],  color: "#FF6B9D", voice: "t0",    line: "C major! Dance together!" },
    { id: "fmaj",  name: "F Major",  degrees: "4 · 6 · 1",   notes: [5, 9, 0],  color: "#FF8A3D", voice: "party", line: "F major harmony! Dance together!" },
    { id: "gmaj",  name: "G Major",  degrees: "5 · 7 · 2",   notes: [7, 11, 2], color: "#38BDF8", voice: "party", line: "G major harmony! Dance together!" },
    { id: "amin",  name: "A Minor",  degrees: "6 · 1 · 3",   notes: [9, 0, 4],  color: "#C084FC", voice: "t3",    line: "A minor ballet! Leap so high!" },
    { id: "ebmaj", name: "E♭ Major", degrees: "♭3 · 5 · ♭7", notes: [3, 7, 10], color: "#F59E42", voice: "party", line: "E flat major! Groove together!" },
    { id: "dmin",  name: "D Minor",  degrees: "2 · 4 · 6",   notes: [2, 5, 9],  color: "#34D399", voice: "party", line: "D minor! Tap and swing!" },
    { id: "bbmaj", name: "B♭ Major", degrees: "♭7 · 2 · 4",  notes: [10, 2, 5], color: "#60A5FA", voice: "party", line: "B flat major! Stomp and groove!" },
    { id: "emin",  name: "E Minor",  degrees: "3 · 5 · 7",   notes: [4, 7, 11], color: "#E879F9", voice: "party", line: "E minor! Twirl together!" }
  ];

  function hexToRgba(hex, a) {
    var h = hex.replace("#", "");
    var n = parseInt(h, 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function easeOutCubic(x) { return 1 - Math.pow(1 - clamp(x, 0, 1), 3); }

  // Draw a seamless 2-segment organic articulated limb (shoulder/hip -> elbow/knee -> hand/foot)
  // with smooth rounded join, warm outline, and subtle specular highlight (no ugly joint seam!)
  function drawSeamlessLimb(ctx, pt, thickness, col, darkCol) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Outer soft colored outline
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = thickness + 4.8;
    ctx.beginPath();
    ctx.moveTo(pt.ox, pt.oy);
    ctx.quadraticCurveTo(pt.ex, pt.ey, pt.hx, pt.hy);
    ctx.stroke();
    // Main limb body
    ctx.strokeStyle = col;
    ctx.lineWidth = thickness;
    ctx.stroke();
    // Soft glossy highlight along limb
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = Math.max(2.5, thickness * 0.28);
    ctx.beginPath();
    ctx.moveTo(pt.ox - 1.5, pt.oy - 2);
    ctx.quadraticCurveTo(pt.ex - 1.5, pt.ey - 2, pt.hx - 1.5, pt.hy - 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw a smooth shaded capsule limb segment from (x0,y0) to (x1,y1)
  function drawCapsule(ctx, x0, y0, x1, y1, r0, r1, fill, stroke, lineW) {
    var dx = x1 - x0, dy = y1 - y0;
    var len = Math.hypot(dx, dy) || 0.001;
    var ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.arc(0, 0, r0, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(len, 0, r1, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW || 2.2;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    ctx.restore();
  }

  // Compute 2-segment articulated limb endpoints (shoulder/hip -> elbow/knee -> hand/foot)
  function limbPoints(ox, oy, upperLen, upperAng, lowerLen, lowerRelAng) {
    var ex = ox + Math.cos(upperAng) * upperLen;
    var ey = oy + Math.sin(upperAng) * upperLen;
    var a2 = upperAng + lowerRelAng;
    var hx = ex + Math.cos(a2) * lowerLen;
    var hy = ey + Math.sin(a2) * lowerLen;
    return { ox: ox, oy: oy, ex: ex, ey: ey, hx: hx, hy: hy, ang2: a2 };
  }

  // Expressive eyes with natural periodic blinks & joyful singing crescent-squint
  function drawEyes(ctx, lx, rx, y, radius, pose, opts) {
    opts = opts || {};
    var iris = opts.iris || "#231538";
    var happy = pose.singOpen > 0.35 || pose.flourish > 0.48;
    var blinking = pose.blink > 0.72;
    var xs = [lx, rx];
    for (var i = 0; i < 2; i++) {
      var ex = xs[i];
      if (happy) {
        // Joyful curved laughing/singing eyes (^ ^)
        ctx.save();
        ctx.strokeStyle = "#2A163D";
        ctx.lineWidth = Math.max(2.6, radius * 0.34);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, y + radius * 0.3, radius * 0.92, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        // Little sparkle eyelash flick
        ctx.lineWidth = Math.max(1.8, radius * 0.22);
        var side = i === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(ex + side * radius * 0.85, y - radius * 0.05);
        ctx.lineTo(ex + side * radius * 1.18, y - radius * 0.34);
        ctx.stroke();
        ctx.restore();
      } else if (blinking) {
        ctx.save();
        ctx.strokeStyle = "#2A163D";
        ctx.lineWidth = Math.max(2.4, radius * 0.3);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, y - radius * 0.1, radius * 0.85, Math.PI * 0.18, Math.PI * 0.82);
        ctx.stroke();
        ctx.restore();
      } else {
        // Rich glossy eyes with warm white sclera, deep iris, dual catchlights
        ctx.save();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.ellipse(ex, y, radius * 1.04, radius * 1.15, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(42,22,61,0.35)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        var lookX = Math.sin(pose.t * 1.7 + pose.seed) * radius * 0.16;
        var lookY = -radius * 0.05 + Math.cos(pose.t * 2.3 + pose.seed) * radius * 0.08;
        ctx.fillStyle = iris;
        ctx.beginPath();
        ctx.arc(ex + lookX, y + lookY, radius * 0.68, 0, TAU);
        ctx.fill();

        // Warm lower iris glow
        ctx.fillStyle = opts.glow || "rgba(120, 90, 210, 0.38)";
        ctx.beginPath();
        ctx.arc(ex + lookX, y + lookY + radius * 0.22, radius * 0.34, 0, TAU);
        ctx.fill();

        // Crisp specular catchlights
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(ex + lookX - radius * 0.24, y + lookY - radius * 0.26, radius * 0.28, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + lookX + radius * 0.22, y + lookY + radius * 0.2, radius * 0.12, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawCheeks(ctx, lx, rx, y, rxSize, rySize, color, alpha) {
    ctx.save();
    ctx.fillStyle = hexToRgba(color || "#FF7BAC", alpha || 0.45);
    ctx.beginPath(); ctx.ellipse(lx, y, rxSize, rySize, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(rx, y, rxSize, rySize, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawMouth(ctx, x, y, w, pose) {
    var open = pose.singOpen;
    ctx.save();
    if (open > 0.14) {
      // Joyful singing open mouth with rosy tongue
      var mh = w * (0.45 + open * 0.72);
      var mw = w * (0.68 + open * 0.26);
      ctx.fillStyle = "#6B1235";
      ctx.beginPath();
      ctx.ellipse(x, y + mh * 0.25, mw, mh, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#FF6B9D";
      ctx.beginPath();
      ctx.ellipse(x, y + mh * 0.65, mw * 0.62, mh * 0.42, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#2A163D";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y + mh * 0.25, mw, mh, 0, 0, TAU);
      ctx.stroke();
    } else {
      // Warm curved smile
      ctx.strokeStyle = "#2A163D";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(x, y - w * 0.12, w * 0.75, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    }
    ctx.restore();
  }

  function radialBody(ctx, x, y, r, lightCol, midCol, darkCol) {
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.15);
    g.addColorStop(0, lightCol);
    g.addColorStop(0.58, midCol);
    g.addColorStop(1, darkCol);
    return g;
  }

  // ===== Articulated Pose Solver =====
  // Computes fluid 60fps groove + species-specific choreography + dramatic tap flourish
  function computePose(dancer, t, flourishAmt, singAmt) {
    var seed = dancer.idx * 1.37;
    var f = clamp(flourishAmt || 0, 0, 1);
    var fBell = Math.sin(f * Math.PI); // 0 -> 1 -> 0 smooth arc
    var fFast = Math.sin(f * Math.PI * 2);

    // Base musical groove (~112 BPM = ~1.86 beats/sec)
    var beat = t * 5.6 + seed * 0.35;
    var halfBeat = beat * 0.5;
    var grooveBounce = Math.abs(Math.sin(beat));
    var sway = Math.sin(halfBeat);
    var swayLag = Math.sin(halfBeat - 0.38);
    var tailLag = Math.sin(halfBeat - 0.72);

    // Natural eye blink every ~3.4s
    var blinkPhase = (t + seed * 0.9) % 3.4;
    var blink = blinkPhase > 3.24 ? Math.sin(((blinkPhase - 3.24) / 0.16) * Math.PI) : 0;

    // Singing vibrato
    var singOpen = clamp((singAmt || 0) * (0.72 + 0.28 * Math.sin(t * 22)), 0, 1);

    // Default articulate pose (units in character-space where full animal height ~ 220px at scale=1)
    var p = {
      t: t,
      seed: seed,
      flourish: f,
      fBell: fBell,
      singOpen: singOpen,
      blink: blink,
      jumpY: grooveBounce * 10,
      hipX: sway * 11,
      hipTilt: sway * 0.11,
      spinScaleX: 1,
      squashX: 1 + (1 - grooveBounce) * 0.065 - fBell * 0.07,
      stretchY: 1 - (1 - grooveBounce) * 0.065 + fBell * 0.11,
      headBobY: Math.abs(Math.sin(beat - 0.26)) * 6,
      headTilt: swayLag * 0.16 + fFast * 0.14 * fBell,
      earLag: Math.sin(beat - 0.52) * 0.24 + fBell * 0.32,
      tailSwish: tailLag * 0.42 + fFast * 0.45 * fBell,
      // Arms: shoulder angles in radians (0 = right, PI = left, -PI/2 = up, PI/2 = down)
      lSh: Math.PI * 0.72 + Math.sin(beat) * 0.35,
      lEl: 0.55 + Math.sin(beat - 0.4) * 0.38,
      rSh: Math.PI * 0.28 - Math.sin(beat) * 0.35,
      rEl: -0.55 - Math.sin(beat - 0.4) * 0.38,
      // Legs: hip angles (PI/2 = straight down)
      lHip: Math.PI * 0.54 + Math.sin(halfBeat) * 0.22,
      lKnee: -0.22 - Math.max(0, Math.sin(beat)) * 0.35,
      rHip: Math.PI * 0.46 - Math.sin(halfBeat) * 0.22,
      rKnee: 0.22 + Math.max(0, -Math.sin(beat)) * 0.35
    };

    // Species-specific dance style & dramatic signature tap flourish!
    var k = dancer.kind;
    if (k === "bunny") {
      // Ballet plie + arabesque + pirouette leap flourish
      p.jumpY = grooveBounce * 10 + fBell * 36;
      p.lSh = -Math.PI * 0.72 + Math.sin(halfBeat) * 0.28 - fBell * 0.35;
      p.lEl = 0.65 + Math.sin(halfBeat - 0.3) * 0.25;
      p.rSh = -Math.PI * 0.28 - Math.sin(halfBeat) * 0.28 + fBell * 0.35;
      p.rEl = -0.65 - Math.sin(halfBeat - 0.3) * 0.25;
      p.lHip = Math.PI * 0.58 + Math.sin(halfBeat) * 0.22 + fBell * 0.45;
      p.lKnee = -0.3 - fBell * 0.35;
      p.rHip = Math.PI * 0.42 - Math.sin(halfBeat) * 0.22 - fBell * 0.52;
      p.rKnee = 0.28 + fBell * 0.25;
      if (f > 0.02) {
        // Graceful 360-degree pirouette!
        p.spinScaleX = Math.cos(f * TAU);
        if (Math.abs(p.spinScaleX) < 0.22) p.spinScaleX = p.spinScaleX < 0 ? -0.22 : 0.22;
      }
    } else if (k === "flamingo") {
      // Sassy salsa hip shimmy + dramatic high kick flourish
      var shimmy = Math.sin(t * 14);
      p.hipX = sway * 16 + shimmy * 4 * fBell;
      p.hipTilt = sway * 0.18 + shimmy * 0.08 * fBell;
      p.jumpY = grooveBounce * 8 + fBell * 30;
      p.lSh = Math.PI * 0.85 - Math.sin(beat) * 0.5 - fBell * 0.75;
      p.lEl = 0.45 + Math.cos(beat) * 0.45;
      p.rSh = Math.PI * 0.15 + Math.sin(beat) * 0.5 + fBell * 0.75;
      p.rEl = -0.45 - Math.cos(beat) * 0.45;
      // Standing leg + tucked/high-kicking flamingo leg
      p.lHip = Math.PI * 0.52 + sway * 0.08;
      p.lKnee = -0.08 - grooveBounce * 0.16;
      p.rHip = Math.PI * 0.32 - Math.sin(halfBeat) * 0.25 - fBell * 0.95;
      p.rKnee = 0.95 - fBell * 0.85;
    } else if (k === "penguin") {
      // Snappy tap-dance shuffle + rapid heel-toe kicks
      var tap = Math.sin(t * 13);
      p.jumpY = Math.abs(tap) * 9 + fBell * 34;
      p.hipX = Math.sin(beat) * 14;
      p.hipTilt = Math.sin(beat) * 0.16;
      p.lSh = Math.PI * 0.78 - Math.abs(tap) * 0.45 - fBell * 0.85;
      p.lEl = 0.35;
      p.rSh = Math.PI * 0.22 + Math.abs(tap) * 0.45 + fBell * 0.85;
      p.rEl = -0.35;
      p.lHip = Math.PI * 0.56 + tap * 0.32 + fBell * 0.45 * Math.sin(t * 22);
      p.lKnee = -0.25 - Math.max(0, tap) * 0.4;
      p.rHip = Math.PI * 0.44 - tap * 0.32 - fBell * 0.45 * Math.sin(t * 22);
      p.rKnee = 0.25 + Math.max(0, -tap) * 0.4;
    } else if (k === "bear") {
      // Funky B-Boy shoulder-pop & breakdance freeze tilt
      p.jumpY = grooveBounce * 12 + fBell * 42;
      p.hipX = sway * 15;
      p.hipTilt = sway * 0.14 + fBell * 0.44 * Math.sin(f * Math.PI * 1.5);
      p.lSh = Math.PI * 0.82 - Math.sin(beat) * 0.65 - fBell * 1.1;
      p.lEl = 0.95 - Math.sin(beat) * 0.45;
      p.rSh = Math.PI * 0.18 + Math.sin(beat) * 0.65 - fBell * 0.65;
      p.rEl = -0.95 + Math.sin(beat) * 0.45;
      p.lHip = Math.PI * 0.62 + Math.sin(beat) * 0.25 + fBell * 0.48;
      p.lKnee = -0.45 - fBell * 0.3;
      p.rHip = Math.PI * 0.38 - Math.sin(beat) * 0.25 - fBell * 0.55;
      p.rKnee = 0.45;
    } else if (k === "octopus") {
      // Smooth disco bob + starburst disco flourish
      p.jumpY = grooveBounce * 14 + fBell * 44;
      p.hipX = Math.sin(halfBeat) * 18;
      p.hipTilt = Math.sin(halfBeat) * 0.15 + fFast * 0.2 * fBell;
      p.squashX = 1 + Math.sin(beat) * 0.09;
      p.stretchY = 1 - Math.sin(beat) * 0.09 + fBell * 0.12;
    } else if (k === "fox") {
      // Broadway Jazz-Hands walk + high kick & shimmer hands
      var shimmer = Math.sin(t * 24) * 0.22;
      p.jumpY = grooveBounce * 11 + fBell * 38;
      p.hipX = sway * 14;
      p.lSh = -Math.PI * 0.82 + Math.sin(beat) * 0.35 + shimmer * (0.4 + fBell);
      p.lEl = 0.55 + shimmer;
      p.rSh = -Math.PI * 0.18 - Math.sin(beat) * 0.35 - shimmer * (0.4 + fBell);
      p.rEl = -0.55 - shimmer;
      p.lHip = Math.PI * 0.55 + Math.sin(halfBeat) * 0.28;
      p.lKnee = -0.25;
      p.rHip = Math.PI * 0.45 - Math.sin(halfBeat) * 0.28 - fBell * 0.92;
      p.rKnee = 0.2 - fBell * 0.15;
    } else if (k === "swan") {
      // Floating classical waltz glide + soaring wing leap
      var waltz = Math.sin(t * 3.4 + seed);
      p.jumpY = (0.5 + 0.5 * Math.sin(t * 3.4)) * 14 + fBell * 52;
      p.hipX = waltz * 20;
      p.hipTilt = waltz * 0.12;
      p.lSh = Math.PI * 0.92 - (0.35 + 0.35 * Math.sin(t * 4.5) + fBell * 0.55);
      p.lEl = 0.32 + Math.sin(t * 4.5 - 0.5) * 0.3;
      p.rSh = Math.PI * 0.08 + (0.35 + 0.35 * Math.sin(t * 4.5) + fBell * 0.55);
      p.rEl = -0.32 - Math.sin(t * 4.5 - 0.5) * 0.3;
    } else if (k === "cat") {
      // Smooth Moonwalk glide + toe-stand freeze
      var moon = Math.sin(t * 3.8);
      p.hipX = moon * 22 - fBell * 24 * Math.sin(f * Math.PI * 2);
      p.hipTilt = -0.09 + moon * 0.08 - fBell * 0.16;
      p.jumpY = Math.abs(Math.sin(t * 7.6)) * 6 + fBell * 22;
      p.lSh = Math.PI * 0.75 + moon * 0.45 - fBell * 0.9;
      p.lEl = 0.85;
      p.rSh = Math.PI * 0.25 + moon * 0.45 - fBell * 0.55;
      p.rEl = -0.75;
      p.lHip = Math.PI * 0.52 + Math.sin(t * 7.6) * 0.38;
      p.lKnee = -0.35 - Math.max(0, Math.sin(t * 7.6)) * 0.4;
      p.rHip = Math.PI * 0.48 - Math.sin(t * 7.6) * 0.38;
      p.rKnee = 0.35 + Math.max(0, -Math.sin(t * 7.6)) * 0.4;
    } else if (k === "redpanda") {
      // Bouncy silk-ribbon twirl
      p.jumpY = grooveBounce * 12 + fBell * 48;
      p.hipX = sway * 15;
      p.lSh = -Math.PI * 0.65 + Math.sin(beat) * 0.45;
      p.lEl = 0.45 + Math.cos(beat) * 0.35;
      p.rSh = -Math.PI * 0.35 - Math.sin(beat * 1.2) * 0.55 - fBell * 0.45;
      p.rEl = -0.4 + Math.sin(beat * 1.2) * 0.45;
      if (f > 0.02) {
        p.spinScaleX = Math.cos(f * TAU);
        if (Math.abs(p.spinScaleX) < 0.24) p.spinScaleX = p.spinScaleX < 0 ? -0.24 : 0.24;
      }
    } else if (k === "frog") {
      // Elastic Lindy-hop + HUGE sky-high frog leap!
      var hop = Math.pow(Math.abs(Math.sin(beat * 0.7)), 1.4);
      p.jumpY = hop * 22 + fBell * 78;
      p.squashX = 1 + (1 - hop) * 0.14 - fBell * 0.14;
      p.stretchY = 1 - (1 - hop) * 0.14 + fBell * 0.22;
      p.lSh = -Math.PI * 0.78 + Math.sin(beat) * 0.55 - fBell * 0.35;
      p.lEl = 0.65 - fBell * 0.4;
      p.rSh = -Math.PI * 0.22 - Math.sin(beat) * 0.55 + fBell * 0.35;
      p.rEl = -0.65 + fBell * 0.4;
      p.lHip = Math.PI * 0.68 - fBell * 0.12;
      p.lKnee = -0.75 + fBell * 0.65;
      p.rHip = Math.PI * 0.32 + fBell * 0.12;
      p.rKnee = 0.75 - fBell * 0.65;
    } else if (k === "elephant") {
      // Heavy joyful conga stomp + trumpet-trunk raise
      var stomp = Math.abs(Math.sin(beat * 0.85));
      p.jumpY = stomp * 12 + fBell * 34;
      p.squashX = 1 + (1 - stomp) * 0.1;
      p.stretchY = 1 - (1 - stomp) * 0.1 + fBell * 0.1;
      p.hipX = sway * 13;
      p.hipTilt = sway * 0.13;
      p.lSh = Math.PI * 0.72 + Math.sin(beat) * 0.45 - fBell * 0.8;
      p.lEl = 0.45;
      p.rSh = Math.PI * 0.28 - Math.sin(beat) * 0.45 + fBell * 0.8;
      p.rEl = -0.45;
      p.lHip = Math.PI * 0.55 + Math.sin(beat * 0.85) * 0.24;
      p.lKnee = -0.25 - Math.max(0, Math.sin(beat * 0.85)) * 0.35;
      p.rHip = Math.PI * 0.45 - Math.sin(beat * 0.85) * 0.24;
      p.rKnee = 0.25 + Math.max(0, -Math.sin(beat * 0.85)) * 0.35;
    } else if (k === "koala") {
      // Flowing tropical hula hip-sway + wave arms
      var hula = Math.sin(t * 4.4);
      p.hipX = hula * 20;
      p.hipTilt = -hula * 0.18;
      p.jumpY = grooveBounce * 8 + fBell * 32;
      p.lSh = Math.PI * 0.88 - hula * 0.42 - fBell * 0.55;
      p.lEl = 0.55 + Math.sin(t * 4.4 - 0.7) * 0.48;
      p.rSh = Math.PI * 0.12 - hula * 0.42 + fBell * 0.55;
      p.rEl = -0.55 + Math.sin(t * 4.4 - 0.7) * 0.48;
    }

    return p;
  }

  // ===== Individual Richly-Illustrated Articulated Animal Renderers =====
  // Each renderer draws in local character space with feet resting at y = 0,
  // torso centered around y = -85, head around y = -165, total height ~235px.

  function drawLegsStandard(ctx, pose, col, darkCol, shoeCol, opts) {
    opts = opts || {};
    var hipY = opts.hipY || -52;
    var spread = opts.spread || 22;
    var uLen = opts.uLen || 28;
    var lLen = opts.lLen || 26;
    var r0 = opts.r0 || 12;
    var r1 = opts.r1 || 9;

    var L = limbPoints(-spread, hipY, uLen, pose.lHip, lLen, pose.lKnee);
    var R = limbPoints(spread, hipY, uLen, pose.rHip, lLen, pose.rKnee);

    // Seamless 2-segment articulated legs (no joint seam!)
    drawSeamlessLimb(ctx, L, (r0 + r1) * 0.95, col, darkCol);
    drawSeamlessLimb(ctx, R, (r0 + r1) * 0.95, col, darkCol);

    // Cute articulated feet / dance shoes
    var feet = [
      { pt: L, dir: -1 },
      { pt: R, dir: 1 }
    ];
    for (var i = 0; i < 2; i++) {
      var f = feet[i];
      ctx.save();
      ctx.translate(f.pt.hx, f.pt.hy);
      ctx.rotate(f.dir * 0.14 + Math.sin(pose.t * 5.6 + i * 2) * 0.12);
      ctx.fillStyle = shoeCol || col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(f.dir * 6, 3, opts.footW || 15, opts.footH || 9, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      // Shoe highlight
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.beginPath();
      ctx.ellipse(f.dir * 4, 0, (opts.footW || 15) * 0.45, (opts.footH || 9) * 0.32, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawArmsStandard(ctx, pose, col, darkCol, pawCol, opts) {
    opts = opts || {};
    var shY = opts.shY || -110;
    var spread = opts.spread || 36;
    var uLen = opts.uLen || 30;
    var lLen = opts.lLen || 28;
    var r0 = opts.r0 || 11;
    var r1 = opts.r1 || 8.5;

    var L = limbPoints(-spread, shY, uLen, pose.lSh, lLen, pose.lEl);
    var R = limbPoints(spread, shY, uLen, pose.rSh, lLen, pose.rEl);

    drawSeamlessLimb(ctx, L, (r0 + r1) * 0.95, col, darkCol);
    drawSeamlessLimb(ctx, R, (r0 + r1) * 0.95, col, darkCol);

    // Paws / hands
    var paws = [L, R];
    for (var i = 0; i < 2; i++) {
      ctx.save();
      ctx.translate(paws[i].hx, paws[i].hy);
      ctx.fillStyle = pawCol || col;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, opts.pawR || 10, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    return { L: L, R: R };
  }

  // 1. PIPPA THE BALLET BUNNY (C / 1)
  function drawBunny(ctx, pose) {
    var fur = "#FFF5F9", furDark = "#D89EB8", pink = "#FF7EB6", pinkDark = "#C94482";

    // Fluffy cotton tail behind
    ctx.save();
    ctx.translate(Math.sin(pose.tailSwish) * 8 + 26, -68);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Articulated ballet legs + pink pointe slippers
    drawLegsStandard(ctx, pose, fur, furDark, "#FF6BA9", { hipY: -54, spread: 19, uLen: 27, lLen: 26, r0: 10, r1: 8, footW: 14, footH: 8 });

    // Torso
    ctx.save();
    ctx.fillStyle = radialBody(ctx, 0, -96, 44, "#FFFFFF", fur, "#F6D9E6");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -92, 34, 42, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Pink ballet bodice
    ctx.fillStyle = radialBody(ctx, 0, -94, 34, "#FFACD0", "#FF6BA9", "#D93B80");
    ctx.beginPath(); ctx.ellipse(0, -90, 32, 28, 0, 0, TAU); ctx.fill();

    // Layered fluttering ballet tutu (secondary sway!)
    ctx.save();
    ctx.translate(0, -68);
    ctx.rotate(pose.tailSwish * 0.14);
    var tutuGrad = ctx.createLinearGradient(0, -10, 0, 22);
    tutuGrad.addColorStop(0, "#FF85C0");
    tutuGrad.addColorStop(0.55, "#FFB8DC");
    tutuGrad.addColorStop(1, "#FFE4F2");
    ctx.fillStyle = tutuGrad;
    ctx.strokeStyle = pinkDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -4);
    ctx.quadraticCurveTo(-56, 6 + Math.sin(pose.t * 8) * 3, -48, 16);
    for (var s = -36; s <= 36; s += 18) {
      ctx.quadraticCurveTo(s, 25 + Math.sin(pose.t * 9 + s) * 3, s + 9, 16);
    }
    ctx.quadraticCurveTo(56, 6 - Math.sin(pose.t * 8) * 3, 30, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Articulated arms
    drawArmsStandard(ctx, pose, fur, furDark, "#FFE4F0", { shY: -108, spread: 30, uLen: 28, lLen: 26, r0: 9.5, r1: 7.5, pawR: 8.5 });

    // Head with phase delay + long springy bunny ears
    ctx.save();
    ctx.translate(0, -154 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    // Long floppy/perky articulated bunny ears with secondary lag!
    var ears = [{ sx: -17, baseAng: -0.22 }, { sx: 17, baseAng: 0.22 }];
    for (var i = 0; i < 2; i++) {
      var e = ears[i];
      ctx.save();
      ctx.translate(e.sx, -32);
      ctx.rotate(e.baseAng + pose.earLag * (i === 0 ? -0.9 : 0.9));
      ctx.fillStyle = radialBody(ctx, 0, -28, 36, "#FFFFFF", fur, "#F3D3E2");
      ctx.strokeStyle = furDark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, -28, 12.5, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FF99C8";
      ctx.beginPath(); ctx.ellipse(0, -26, 6.8, 24, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // Little pink bow at ear base
    ctx.fillStyle = "#FF4D94";
    ctx.strokeStyle = pinkDark;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(-8, -33, 10, 6.5, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(8, -33, 10, 6.5, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -33, 5, 0, TAU); ctx.fill(); ctx.stroke();

    // Head sphere
    ctx.fillStyle = radialBody(ctx, 0, -4, 44, "#FFFFFF", fur, "#F4D6E4");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 39, 35, 0, 0, TAU); ctx.fill(); ctx.stroke();

    drawEyes(ctx, -14, 14, -4, 8.2, pose, { iris: "#3B1B54", glow: "rgba(255,110,180,0.4)" });
    drawCheeks(ctx, -24, 24, 7, 8, 5, "#FF6BA9", 0.5);
    // Cute pink triangle nose
    ctx.fillStyle = "#FF5C9E";
    ctx.beginPath(); ctx.ellipse(0, 5, 5.5, 4, 0, 0, TAU); ctx.fill();
    drawMouth(ctx, 0, 14, 11, pose);
    ctx.restore();
  }

  // 2. TANGO THE SALSA FLAMINGO (D♭ / ♭2)
  function drawFlamingo(ctx, pose) {
    var coral = "#FF6B8B", coralDark = "#B82952", legCol = "#FF9E80";

    // Long graceful flamingo legs (articulated high-kick!)
    drawLegsStandard(ctx, pose, legCol, "#C25B3F", "#FF7058", { hipY: -62, spread: 14, uLen: 34, lLen: 32, r0: 6.5, r1: 5.5, footW: 16, footH: 6 });

    // Layered salsa tail feathers
    ctx.save();
    ctx.translate(-32, -82);
    ctx.rotate(-0.35 + pose.tailSwish * 0.45);
    var cols = ["#FF2E63", "#FF6B8B", "#FFD166"];
    for (var f = 0; f < 3; f++) {
      ctx.fillStyle = cols[f];
      ctx.strokeStyle = coralDark;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-10 - f * 5, f * 6 - 6, 22, 8.5, -0.35 + f * 0.3, 0, TAU);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Plump oval flamingo body
    ctx.fillStyle = radialBody(ctx, 0, -94, 48, "#FFB3C6", coral, "#E03563");
    ctx.strokeStyle = coralDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -92, 40, 34, -0.1, 0, TAU); ctx.fill(); ctx.stroke();

    // Ruffled salsa skirt waist
    ctx.fillStyle = "#FF2E63";
    ctx.strokeStyle = "#FFE169";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -72, 36, 12, 0, 0, TAU);
    ctx.fill(); ctx.stroke();

    // Articulated fanning wings (left & right!)
    var lw = limbPoints(-34, -98, 28, pose.lSh, 26, pose.lEl);
    var rw = limbPoints(34, -98, 28, pose.rSh, 26, pose.rEl);
    var wings = [lw, rw];
    for (var w = 0; w < 2; w++) {
      var W = wings[w];
      drawCapsule(ctx, W.ox, W.oy, W.ex, W.ey, 13, 10, "#FF4D79", coralDark, 2.2);
      drawCapsule(ctx, W.ex, W.ey, W.hx, W.hy, 11, 6, "#FF85A2", coralDark, 2.2);
      // Wing tip feather
      ctx.save();
      ctx.translate(W.hx, W.hy);
      ctx.rotate(W.ang2);
      ctx.fillStyle = "#FFE169";
      ctx.beginPath(); ctx.ellipse(6, 0, 10, 5, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // Graceful S-curved flamingo neck + head
    var headX = Math.sin(pose.t * 4.5 + pose.seed) * 9;
    var headY = -172 - pose.headBobY;
    ctx.save();
    ctx.strokeStyle = coralDark;
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(4, -118);
    ctx.bezierCurveTo(26, -138, -20, -152, headX, headY + 14);
    ctx.stroke();
    ctx.strokeStyle = coral;
    ctx.lineWidth = 15;
    ctx.stroke();

    // Head
    ctx.translate(headX, headY);
    ctx.rotate(pose.headTilt);

    // Crest feathers
    ctx.fillStyle = "#FFE169";
    ctx.strokeStyle = coralDark;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(-4, -28, 7, 14, -0.3 + pose.earLag * 0.6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FF2E63";
    ctx.beginPath(); ctx.ellipse(5, -26, 6, 12, 0.25 + pose.earLag * 0.6, 0, TAU); ctx.fill(); ctx.stroke();

    ctx.fillStyle = radialBody(ctx, 0, -2, 30, "#FFC2D1", coral, "#E03563");
    ctx.strokeStyle = coralDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 25, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Iconic curved flamingo beak (opens to sing!)
    ctx.save();
    ctx.translate(18, 4);
    ctx.fillStyle = "#FFE169";
    ctx.strokeStyle = "#2A163D";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(22, -4, 24, 10 - pose.singOpen * 5);
    ctx.lineTo(14, 12 - pose.singOpen * 4);
    ctx.quadraticCurveTo(10, 4, 0, 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Black beak tip
    ctx.fillStyle = "#231538";
    ctx.beginPath();
    ctx.ellipse(20, 9 - pose.singOpen * 4, 5, 4, 0.5, 0, TAU);
    ctx.fill();
    if (pose.singOpen > 0.16) {
      ctx.fillStyle = "#FF4D79";
      ctx.beginPath();
      ctx.ellipse(10, 8 + pose.singOpen * 4, 7, 4 + pose.singOpen * 4, 0.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    drawEyes(ctx, -9, 10, -4, 7.2, pose);
    drawCheeks(ctx, -18, 14, 6, 6.5, 4, "#FF2E63", 0.45);
    ctx.restore();
  }

  // 3. WADDLES THE TAP PENGUIN (D / 2)
  function drawPenguin(ctx, pose) {
    var navy = "#1E2942", navyDark = "#0F172A", orange = "#FF922B";

    // Snappy orange tap-dancing webbed feet
    drawLegsStandard(ctx, pose, orange, "#B45309", "#1F2937", { hipY: -42, spread: 21, uLen: 20, lLen: 20, r0: 9, r1: 8, footW: 18, footH: 8.5 });

    // Plump tuxedo penguin body
    ctx.fillStyle = radialBody(ctx, 0, -96, 56, "#3B4D75", navy, navyDark);
    ctx.strokeStyle = navyDark;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, -94, 46, 56, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Snowy white tuxedo belly
    ctx.fillStyle = radialBody(ctx, 0, -90, 42, "#FFFFFF", "#F1F5F9", "#CBD5E1");
    ctx.beginPath(); ctx.ellipse(0, -88, 32, 43, 0, 0, TAU); ctx.fill();

    // Red bow tie!
    ctx.save();
    ctx.translate(0, -132);
    ctx.rotate(Math.sin(pose.t * 10) * 0.08);
    ctx.fillStyle = "#EF4444";
    ctx.strokeStyle = "#991B1B";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-16, -9); ctx.lineTo(-16, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -9); ctx.lineTo(16, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Articulated flippers
    drawArmsStandard(ctx, pose, navy, navyDark, "#38BDF8", { shY: -112, spread: 42, uLen: 28, lLen: 24, r0: 12, r1: 8, pawR: 7 });

    // Head + shiny tap-dancer top hat (tips on flourish!)
    ctx.save();
    ctx.translate(0, -158 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    ctx.fillStyle = radialBody(ctx, 0, -4, 40, "#3B4D75", navy, navyDark);
    ctx.strokeStyle = navyDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 33, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // White face mask
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.ellipse(-11, 2, 16, 19, -0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, 2, 16, 19, 0.1, 0, TAU); ctx.fill();

    drawEyes(ctx, -13, 13, -3, 7.8, pose);
    drawCheeks(ctx, -23, 23, 8, 7, 4.5, "#FF7BAC", 0.5);

    // Orange beak (opens when singing)
    ctx.fillStyle = "#FF922B";
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 4); ctx.lineTo(10, 4); ctx.lineTo(0, 16 + pose.singOpen * 6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    if (pose.singOpen > 0.16) {
      ctx.fillStyle = "#991B1B";
      ctx.beginPath(); ctx.ellipse(0, 11 + pose.singOpen * 2, 6, 3 + pose.singOpen * 4, 0, 0, TAU); ctx.fill();
    }

    // Shiny Top Hat (bounces & tips during flourish!)
    ctx.save();
    ctx.translate(0, -30 - pose.fBell * 12);
    ctx.rotate(-0.12 + pose.earLag * 0.4 + pose.fBell * 0.35);
    ctx.fillStyle = "#1E293B";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-19, -30, 38, 30, 6); ctx.fill(); ctx.stroke();
    // Gold ribbon band
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(-19, -10, 38, 7);
    ctx.restore();
    ctx.restore();
  }

  // 4. BARNABY THE BREAKDANCE BEAR (E♭ / ♭3)
  function drawBear(ctx, pose) {
    var fur = "#C97A3D", furDark = "#6E3A16", tan = "#F8D5A8";

    // B-boy sneakers + articulated legs
    drawLegsStandard(ctx, pose, fur, furDark, "#3B82F6", { hipY: -50, spread: 24, uLen: 26, lLen: 24, r0: 14, r1: 11, footW: 18, footH: 10 });

    // Big warm bear torso + hoodie
    ctx.fillStyle = radialBody(ctx, 0, -96, 56, "#60A5FA", "#3B82F6", "#1D4ED8");
    ctx.strokeStyle = "#1E3A8A";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -94, 46, 48, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Hoodie pocket & gold star medallion
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.roundRect(-24, -84, 48, 22, 10); ctx.fill();
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, -118, 16, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath(); ctx.arc(0, -100, 8, 0, TAU); ctx.fill();

    // Articulated arms
    drawArmsStandard(ctx, pose, fur, furDark, tan, { shY: -112, spread: 42, uLen: 30, lLen: 28, r0: 13, r1: 10.5, pawR: 11 });

    // Bear head + backwards B-Boy cap
    ctx.save();
    ctx.translate(0, -158 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    // Round bear ears
    var es = [-30, 30];
    for (var i = 0; i < 2; i++) {
      ctx.fillStyle = fur;
      ctx.strokeStyle = furDark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(es[i], -24 + pose.earLag * 5, 14, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = tan;
      ctx.beginPath(); ctx.arc(es[i], -24 + pose.earLag * 5, 7.5, 0, TAU); ctx.fill();
    }

    ctx.fillStyle = radialBody(ctx, 0, -4, 44, "#E59D5F", fur, "#9E5622");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 42, 37, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Snout
    ctx.fillStyle = tan;
    ctx.beginPath(); ctx.ellipse(0, 10, 19, 14, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#3E1E0B";
    ctx.beginPath(); ctx.ellipse(0, 4, 8, 5.5, 0, 0, TAU); ctx.fill();

    drawEyes(ctx, -16, 16, -6, 7.8, pose);
    drawCheeks(ctx, -28, 28, 6, 8, 5, "#FF7BAC", 0.45);
    drawMouth(ctx, 0, 15, 11, pose);

    // Backwards cyan/blue cap
    ctx.save();
    ctx.translate(0, -24);
    ctx.rotate(-0.14 + pose.earLag * 0.25);
    ctx.fillStyle = "#06B6D4";
    ctx.strokeStyle = "#164E63";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 29, Math.PI, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FACC15";
    ctx.beginPath(); ctx.roundRect(12, -5, 28, 9, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // 5. INKY THE DISCO OCTOPUS (E / 3) — True 8-Arm Traveling-Wave Bezier Tentacles!
  function drawOctopus(ctx, pose) {
    var purp = "#B85CFF", purpDark = "#5B1E99", teal = "#5CF2E8";

    // Draw 8 smooth articulated curved tentacles (4 back, 4 front)
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < 8; i++) {
        var isBack = (i === 1 || i === 2 || i === 5 || i === 6);
        if ((pass === 0 && !isBack) || (pass === 1 && isBack)) continue;

        var side = i < 4 ? -1 : 1;
        var slot = i < 4 ? i : (7 - i); // 0 = top disco arm, 3 = bottom stepping tentacle
        var baseX = side * (22 + slot * 5);
        var baseY = -108 + slot * 11;
        var wave = Math.sin(pose.t * 6.5 - slot * 0.9 + side * 0.8);
        var wave2 = Math.cos(pose.t * 6.5 - slot * 0.9 + side * 0.8);

        var reach = 50 + pose.fBell * 12;
        var ang = side < 0
          ? (Math.PI * (0.98 - slot * 0.16) + wave * 0.35 - (slot === 0 ? 0.55 + pose.fBell * 0.45 : 0))
          : (Math.PI * (0.02 + slot * 0.16) - wave * 0.35 + (slot === 0 ? 0.55 + pose.fBell * 0.45 : 0));

        // 2-segment curved bezier tentacle
        var mx = baseX + Math.cos(ang) * (reach * 0.55) + wave2 * 10;
        var my = baseY + Math.sin(ang) * (reach * 0.55) + (slot >= 2 ? 22 : -8);
        var tx = mx + Math.cos(ang + wave * 0.55) * (reach * 0.58);
        var ty = Math.min(-4, my + Math.sin(ang + wave * 0.55) * (reach * 0.52) + (slot >= 2 ? 10 : -14));

        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = purpDark;
        ctx.lineWidth = isBack ? 20 : 23;
        ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();

        ctx.strokeStyle = isBack ? "#9333EA" : purp;
        ctx.lineWidth = isBack ? 15 : 18;
        ctx.stroke();

        // Cute teal suction dots along tentacle
        ctx.fillStyle = teal;
        ctx.beginPath(); ctx.arc((baseX + mx) * 0.5, (baseY + my) * 0.5 + 3, 3.6, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc((mx + tx) * 0.5, (my + ty) * 0.5 + 2, 3.0, 0, TAU); ctx.fill();
        ctx.restore();
      }

      if (pass === 0) {
        // Draw big glossy octopus dome head/body between back & front tentacles
        ctx.save();
        ctx.translate(0, -142 - pose.headBobY * 0.7);
        ctx.rotate(pose.headTilt);

        ctx.fillStyle = radialBody(ctx, 0, -16, 62, "#E5B8FF", purp, "#7E22CE");
        ctx.strokeStyle = purpDark;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, -12, 50, 56, 0, 0, TAU);
        ctx.fill(); ctx.stroke();

        // Glossy disco highlight on dome
        ctx.fillStyle = "rgba(255,255,255,0.34)";
        ctx.beginPath(); ctx.ellipse(-18, -36, 15, 9, -0.5, 0, TAU); ctx.fill();

        // Eyes + Disco Star-Shades!
        drawEyes(ctx, -17, 17, 0, 8.5, pose);
        // Translucent golden star-rim disco glasses
        ctx.save();
        ctx.strokeStyle = "#FDE047";
        ctx.fillStyle = "rgba(92, 242, 232, 0.28)";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-33, -12, 29, 22, 9); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(4, -12, 29, 22, 9); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(4, -2); ctx.stroke();
        ctx.restore();

        drawCheeks(ctx, -28, 28, 15, 8, 5, "#FF7BAC", 0.55);
        drawMouth(ctx, 0, 20, 12, pose);
        ctx.restore();
      }
    }
  }

  // 6. FOXY THE JAZZ-HANDS FOX (F / 4)
  function drawFox(ctx, pose) {
    var fur = "#FF7B3B", furDark = "#9A3412", cream = "#FFF7ED";

    // Huge plush white-tipped fox tail with delayed spring swish!
    ctx.save();
    ctx.translate(22, -62);
    ctx.rotate(0.45 + pose.tailSwish * 0.7);
    ctx.fillStyle = radialBody(ctx, 26, -12, 42, "#FFA566", fur, "#C2410C");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(28, -32, 68, -28, 72, -4);
    ctx.bezierCurveTo(64, 22, 22, 24, 0, 8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // White fluffy tail tip
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(60, -4, 15, 11, 0.2, 0, TAU); ctx.fill();
    ctx.restore();

    drawLegsStandard(ctx, pose, "#27272A", "#18181B", "#8B5CF6", { hipY: -50, spread: 20, uLen: 27, lLen: 25, r0: 10, r1: 8, footW: 15, footH: 8 });

    // Jazz vest torso
    ctx.fillStyle = radialBody(ctx, 0, -96, 46, "#A78BFA", "#7C3AED", "#5B21B6");
    ctx.strokeStyle = "#4C1D95";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -92, 35, 42, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // Cream chest + gold buttons
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(0, -96, 15, 28, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#FDE047";
    ctx.beginPath(); ctx.arc(0, -104, 3.8, 0, TAU); ctx.arc(0, -90, 3.8, 0, TAU); ctx.fill();

    // Articulated arms with shimmering jazz hands!
    var arms = drawArmsStandard(ctx, pose, fur, furDark, cream, { shY: -110, spread: 33, uLen: 29, lLen: 27, r0: 10, r1: 8, pawR: 9.5 });
    // Jazz-hand finger sparkles
    if (pose.fBell > 0.1 || Math.sin(pose.t * 10) > 0.2) {
      ctx.save();
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      var hs = [arms.L, arms.R];
      for (var h = 0; h < 2; h++) {
        for (var r = -1; r <= 1; r++) {
          var a = hs[h].ang2 + r * 0.45;
          ctx.beginPath();
          ctx.moveTo(hs[h].hx + Math.cos(a) * 11, hs[h].hy + Math.sin(a) * 11);
          ctx.lineTo(hs[h].hx + Math.cos(a) * (17 + pose.fBell * 7), hs[h].hy + Math.sin(a) * (17 + pose.fBell * 7));
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Fox head
    ctx.save();
    ctx.translate(0, -154 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    // Big pointed fox ears with secondary lag
    for (var s = -1; s <= 1; s += 2) {
      ctx.save();
      ctx.translate(s * 24, -22);
      ctx.rotate(s * (0.28 + pose.earLag * 0.45));
      ctx.fillStyle = fur;
      ctx.strokeStyle = furDark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(0, -34); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(0, -22); ctx.lineTo(7, 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = radialBody(ctx, 0, -4, 42, "#FFA566", fur, "#C2410C");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 41, 32, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // Cream fox cheek ruffs
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(-20, 12, 20, 14, 0.25, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, 12, 20, 14, -0.25, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 16, 15, 11, 0, 0, TAU); ctx.fill();

    drawEyes(ctx, -15, 15, -4, 8, pose);
    drawCheeks(ctx, -26, 26, 8, 7, 4.5, "#FF5DA2", 0.45);
    ctx.fillStyle = "#1F2937";
    ctx.beginPath(); ctx.ellipse(0, 8, 6.5, 4.5, 0, 0, TAU); ctx.fill();
    drawMouth(ctx, 0, 17, 10, pose);
    ctx.restore();
  }

  // 7. ODETTE THE WALTZING SWAN (G♭ / ♭5)
  function drawSwan(ctx, pose) {
    var white = "#FFFFFF", shade = "#CBD5E1", strokeCol = "#64748B";

    // Delicate golden ballet feet
    drawLegsStandard(ctx, pose, "#FBBF24", "#B45309", "#FDE047", { hipY: -46, spread: 16, uLen: 22, lLen: 22, r0: 7, r1: 6, footW: 15, footH: 6 });

    // Wide layered feathered swan wings (articulated!)
    var lw = limbPoints(-34, -96, 36, pose.lSh, 34, pose.lEl);
    var rw = limbPoints(34, -96, 36, pose.rSh, 34, pose.rEl);
    var ws = [lw, rw];
    for (var i = 0; i < 2; i++) {
      var W = ws[i];
      drawCapsule(ctx, W.ox, W.oy, W.ex, W.ey, 16, 13, "#F8FAFC", strokeCol, 2.2);
      drawCapsule(ctx, W.ex, W.ey, W.hx, W.hy, 13, 6, "#E0F2FE", strokeCol, 2.2);
      // Shimmering feather tips
      for (var f = 0; f < 3; f++) {
        ctx.save();
        ctx.translate(W.hx, W.hy);
        ctx.rotate(W.ang2 + (f - 1) * 0.28);
        ctx.fillStyle = f === 1 ? "#FFFFFF" : "#BAE6FD";
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(9, 0, 12, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // Graceful swan body + shimmering star tutu
    ctx.fillStyle = radialBody(ctx, 0, -90, 52, "#FFFFFF", "#F8FAFC", shade);
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -88, 44, 38, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Sparkling cyan-white tutu skirt
    ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -68, 48, 14, pose.tailSwish * 0.1, 0, TAU); ctx.fill(); ctx.stroke();

    // Long graceful S-curve swan neck + head + golden tiara
    var hx = Math.sin(pose.t * 3.4 + pose.seed) * 10;
    var hy = -170 - pose.headBobY;
    ctx.save();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -114);
    ctx.bezierCurveTo(-22, -138, 22, -152, hx, hy + 14);
    ctx.stroke();
    ctx.strokeStyle = white;
    ctx.lineWidth = 17;
    ctx.stroke();

    ctx.translate(hx, hy);
    ctx.rotate(pose.headTilt);

    ctx.fillStyle = radialBody(ctx, 0, -2, 30, "#FFFFFF", "#F8FAFC", "#DCE7F3");
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 25, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Golden swan crown/tiara
    ctx.fillStyle = "#FACC15";
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -22); ctx.lineTo(-10, -37); ctx.lineTo(-3, -27);
    ctx.lineTo(0, -42); ctx.lineTo(3, -27); ctx.lineTo(10, -37); ctx.lineTo(14, -22);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Orange swan beak
    ctx.fillStyle = "#FB923C";
    ctx.strokeStyle = "#9A3412";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, -2); ctx.quadraticCurveTo(32, 0, 30, 8 + pose.singOpen * 4);
    ctx.lineTo(14, 9); ctx.closePath(); ctx.fill(); ctx.stroke();

    drawEyes(ctx, -9, 10, -4, 7.4, pose, { iris: "#1E3A8A" });
    drawCheeks(ctx, -18, 12, 6, 6.5, 4, "#FF7BAC", 0.45);
    ctx.restore();
  }

  // 8. JAZZY THE MOONWALK CAT (G / 5)
  function drawCat(ctx, pose) {
    var fur = "#7C7AFF", furDark = "#3730A3", belly = "#E0E7FF";

    // Curled expressive cat tail with smooth secondary wave
    ctx.save();
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    var sw = Math.sin(pose.t * 5.2) * 20;
    ctx.beginPath();
    ctx.moveTo(26, -64);
    ctx.bezierCurveTo(64, -70 + sw, 78, -118 + sw * 0.6, 54, -138 + pose.tailSwish * 24);
    ctx.stroke();
    ctx.strokeStyle = fur;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();

    // Smooth moonwalk legs + glossy white dance spats
    drawLegsStandard(ctx, pose, fur, furDark, "#FFFFFF", { hipY: -50, spread: 19, uLen: 27, lLen: 25, r0: 10, r1: 8, footW: 16, footH: 8 });

    // Cool jazz jacket torso
    ctx.fillStyle = radialBody(ctx, 0, -96, 46, "#FB7185", "#E11D48", "#9F1239");
    ctx.strokeStyle = "#881337";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -92, 35, 41, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.moveTo(-10, -124); ctx.lineTo(10, -124); ctx.lineTo(0, -86); ctx.closePath(); ctx.fill();

    // Articulated arms with white jazz glove paws!
    drawArmsStandard(ctx, pose, fur, furDark, "#FFFFFF", { shY: -110, spread: 34, uLen: 28, lLen: 27, r0: 10, r1: 8, pawR: 9.5 });

    // Cat head + tilted jazz fedora
    ctx.save();
    ctx.translate(0, -154 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    for (var s = -1; s <= 1; s += 2) {
      ctx.fillStyle = fur;
      ctx.strokeStyle = furDark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(s * 14, -22); ctx.lineTo(s * 34, -46); ctx.lineTo(s * 34, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FDA4AF";
      ctx.beginPath(); ctx.moveTo(s * 18, -22); ctx.lineTo(s * 30, -38); ctx.lineTo(s * 30, -15); ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = radialBody(ctx, 0, -4, 42, "#A5B4FC", fur, "#4F46E5");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 39, 33, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Whiskers
    ctx.strokeStyle = "#E0E7FF";
    ctx.lineWidth = 2;
    for (var w = -1; w <= 1; w += 2) {
      ctx.beginPath(); ctx.moveTo(w * 20, 6); ctx.lineTo(w * 42, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 20, 11); ctx.lineTo(w * 42, 13); ctx.stroke();
    }

    drawEyes(ctx, -14, 14, -4, 8.2, pose, { iris: "#1E1B4B", glow: "rgba(253,224,71,0.5)" });
    drawCheeks(ctx, -24, 24, 8, 7, 4.5, "#FF7BAC", 0.45);
    ctx.fillStyle = "#FDA4AF";
    ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(5, 4); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    drawMouth(ctx, 0, 15, 11, pose);

    // Stylish tilted fedora hat (dips on flourish!)
    ctx.save();
    ctx.translate(4, -27);
    ctx.rotate(0.18 + pose.fBell * 0.25);
    ctx.fillStyle = "#1E1B4B";
    ctx.strokeStyle = "#FDE047";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-21, -22, 42, 22, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#F43F5E";
    ctx.fillRect(-21, -8, 42, 6);
    ctx.restore();
    ctx.restore();
  }

  // 9. MOCHI THE TWIRLING RED PANDA (A♭ / ♭6) — Flowing Multi-Point Silk Ribbon!
  function drawRedPanda(ctx, pose) {
    var rust = "#E85D3F", rustDark = "#7C2D12", cream = "#FFF7ED";

    // Fluffy striped red-panda tail
    ctx.save();
    ctx.translate(-26, -60);
    ctx.rotate(-0.4 + pose.tailSwish * 0.65);
    ctx.fillStyle = radialBody(ctx, -30, 0, 44, "#FB923C", rust, "#9A3412");
    ctx.strokeStyle = rustDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(-34, -4, 38, 16, 0.15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FED7AA";
    ctx.beginPath(); ctx.ellipse(-22, -2, 6, 13, 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-44, -6, 6, 12, 0.1, 0, TAU); ctx.fill();
    ctx.restore();

    drawLegsStandard(ctx, pose, "#3F2318", "#1C0F0A", "#FF4DB8", { hipY: -48, spread: 20, uLen: 25, lLen: 23, r0: 11, r1: 9, footW: 15, footH: 8.5 });

    // Torso
    ctx.fillStyle = radialBody(ctx, 0, -92, 48, "#FB923C", rust, "#9A3412");
    ctx.strokeStyle = rustDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -90, 38, 42, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3F2318";
    ctx.beginPath(); ctx.ellipse(0, -84, 24, 28, 0, 0, TAU); ctx.fill();

    // Arms + Swirling Silk Dance Ribbon attached to right paw!
    var arms = drawArmsStandard(ctx, pose, "#3F2318", "#1C0F0A", "#3F2318", { shY: -108, spread: 36, uLen: 27, lLen: 25, r0: 10.5, r1: 8.5, pawR: 9 });

    // Flowing multi-point silk ribbon!
    ctx.save();
    var rx = arms.R.hx, ry = arms.R.hy;
    var rGrad = ctx.createLinearGradient(rx, ry, rx + 65, ry - 55);
    rGrad.addColorStop(0, "#FF4DB8");
    rGrad.addColorStop(0.5, "#FDE047");
    rGrad.addColorStop(1, "#5EEAD4");
    ctx.strokeStyle = rGrad;
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    var amp = 24 + pose.fBell * 24;
    for (var s = 1; s <= 10; s++) {
      var u = s / 10;
      var px = rx + u * 72 + Math.sin(pose.t * 8 - u * 5.2) * amp * u;
      var py = ry - u * 44 + Math.cos(pose.t * 8 - u * 5.2) * amp * 0.7 * u;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Red Panda Head
    ctx.save();
    ctx.translate(0, -152 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    for (var e = -1; e <= 1; e += 2) {
      ctx.fillStyle = rust;
      ctx.strokeStyle = rustDark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(e * 28, -22 + pose.earLag * 5, 14, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.arc(e * 28, -22 + pose.earLag * 5, 9, 0, TAU); ctx.fill();
    }

    ctx.fillStyle = radialBody(ctx, 0, -4, 42, "#FB923C", rust, "#9A3412");
    ctx.strokeStyle = rustDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 41, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Iconic red panda white markings
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(-18, 12, 16, 12, 0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(18, 12, 16, 12, -0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-14, -15, 7, 4.5, -0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -15, 7, 4.5, 0.2, 0, TAU); ctx.fill();

    drawEyes(ctx, -14, 14, -4, 7.8, pose);
    drawCheeks(ctx, -26, 26, 8, 7, 4.5, "#FF4DB8", 0.5);
    ctx.fillStyle = "#1C0F0A";
    ctx.beginPath(); ctx.ellipse(0, 6, 6, 4.5, 0, 0, TAU); ctx.fill();
    drawMouth(ctx, 0, 15, 10, pose);
    ctx.restore();
  }

  // 10. RIBBIT THE SWING FROG (A / 6)
  function drawFrog(ctx, pose) {
    var green = "#4ADE80", greenDark = "#15803D", lime = "#DCFCE7";

    // Big springy articulated frog legs
    drawLegsStandard(ctx, pose, green, greenDark, "#22C55E", { hipY: -48, spread: 24, uLen: 30, lLen: 28, r0: 13, r1: 9.5, footW: 20, footH: 8 });

    // Plump elastic frog belly
    ctx.fillStyle = radialBody(ctx, 0, -90, 50, "#86EFAC", green, "#16A34A");
    ctx.strokeStyle = greenDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -88, 43, 44, 0, 0, TAU); ctx.fill(); ctx.stroke();

    ctx.fillStyle = lime;
    ctx.beginPath(); ctx.ellipse(0, -84, 29, 32, 0, 0, TAU); ctx.fill();

    // Red swing bowtie
    ctx.fillStyle = "#EF4444";
    ctx.strokeStyle = "#991B1B";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -124); ctx.lineTo(-16, -132); ctx.lineTo(-16, -116); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -124); ctx.lineTo(16, -132); ctx.lineTo(16, -116); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -124, 5, 0, TAU); ctx.fill(); ctx.stroke();

    // Articulated arms
    drawArmsStandard(ctx, pose, green, greenDark, "#86EFAC", { shY: -108, spread: 38, uLen: 28, lLen: 26, r0: 10, r1: 8, pawR: 10 });

    // Big expressive frog head with raised eye domes
    ctx.save();
    ctx.translate(0, -148 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    ctx.fillStyle = radialBody(ctx, 0, -2, 46, "#86EFAC", green, "#16A34A");
    ctx.strokeStyle = greenDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 2, 44, 30, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Raised frog eye domes
    ctx.beginPath(); ctx.arc(-20, -22, 16, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, -22, 16, 0, TAU); ctx.fill(); ctx.stroke();

    drawEyes(ctx, -20, 20, -22, 10.5, pose, { iris: "#14532D", glow: "rgba(254,240,138,0.5)" });
    drawCheeks(ctx, -31, 31, 4, 8.5, 5, "#FF7BAC", 0.55);
    drawMouth(ctx, 0, 12, 18, pose);
    ctx.restore();
  }

  // 11. BOMBO THE CONGA ELEPHANT (B♭ / ♭7) — Articulated Curling Trunk & Big Flapping Ears!
  function drawElephant(ctx, pose) {
    var blue = "#7DD3FC", mid = "#60A5FA", dark = "#1D4ED8", earPink = "#FBCFE8";

    // Sturdy joyful stomping legs
    drawLegsStandard(ctx, pose, mid, dark, "#93C5FD", { hipY: -46, spread: 25, uLen: 24, lLen: 22, r0: 15, r1: 13, footW: 18, footH: 10 });

    // Big lovable elephant body + festive conga sash
    ctx.fillStyle = radialBody(ctx, 0, -96, 58, "#BAE6FD", mid, "#2563EB");
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, -94, 49, 50, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Golden festive conga belt
    ctx.fillStyle = "#FACC15";
    ctx.strokeStyle = "#B45309";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-42, -78, 84, 14, 7); ctx.fill(); ctx.stroke();

    // Articulated arms
    drawArmsStandard(ctx, pose, mid, dark, blue, { shY: -112, spread: 44, uLen: 28, lLen: 25, r0: 13, r1: 10.5, pawR: 11 });

    // Head with HUGE flapping ears + articulated curling trunk!
    ctx.save();
    ctx.translate(0, -158 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    // Big flapping ears with spring lag
    for (var s = -1; s <= 1; s += 2) {
      ctx.save();
      ctx.translate(s * 30, -4);
      ctx.rotate(s * (-0.12 + pose.earLag * 0.55 + pose.fBell * 0.3));
      ctx.fillStyle = radialBody(ctx, s * 22, 0, 38, "#BAE6FD", mid, "#3B82F6");
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(s * 24, 4, 28, 36, s * 0.15, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = earPink;
      ctx.beginPath(); ctx.ellipse(s * 22, 6, 17, 23, s * 0.15, 0, TAU); ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = radialBody(ctx, 0, -4, 44, "#BAE6FD", mid, "#2563EB");
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 39, 36, 0, 0, TAU); ctx.fill(); ctx.stroke();

    drawEyes(ctx, -15, 15, -7, 8, pose);
    drawCheeks(ctx, -26, 26, 6, 8, 5, "#FF7BAC", 0.5);

    // Articulated curling elephant trunk (raises joyfully on flourish!)
    ctx.save();
    var lift = pose.fBell * 48 + Math.sin(pose.t * 5.6) * 10;
    var tx = 36 + pose.fBell * 8;
    var ty = 18 - lift;
    ctx.lineCap = "round";
    ctx.strokeStyle = dark;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(6, 36 - lift * 0.4, 34, 38 - lift * 0.85, tx, ty);
    ctx.stroke();
    ctx.strokeStyle = mid;
    ctx.lineWidth = 15;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // 12. KIKI THE HULA KOALA (B / 7)
  function drawKoala(ctx, pose) {
    var fur = "#A78BFA", furDark = "#5B21B6", cream = "#F5F3FF";

    drawLegsStandard(ctx, pose, fur, furDark, "#C4B5FD", { hipY: -48, spread: 20, uLen: 25, lLen: 23, r0: 11, r1: 9, footW: 15, footH: 8.5 });

    // Torso
    ctx.fillStyle = radialBody(ctx, 0, -94, 48, "#DDD6FE", fur, "#7C3AED");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -92, 38, 42, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(0, -90, 23, 28, 0, 0, TAU); ctx.fill();

    // Swaying tropical grass hula skirt!
    ctx.save();
    ctx.translate(0, -70);
    ctx.rotate(pose.tailSwish * 0.25);
    var leafCols = ["#34D399", "#10B981", "#6EE7B7"];
    for (var l = -34; l <= 34; l += 9.5) {
      ctx.fillStyle = leafCols[Math.abs(Math.round(l)) % 3];
      ctx.strokeStyle = "#047857";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(l - 4, 0);
      ctx.quadraticCurveTo(l + Math.sin(pose.t * 8 + l) * 5, 16, l, 28);
      ctx.quadraticCurveTo(l + 6, 14, l + 5, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Flower lei around neck
    var leiCols = ["#FF6B9D", "#FDE047", "#5EEAD4", "#FF8A3D", "#FF6B9D"];
    for (var f = 0; f < 5; f++) {
      var lx = -24 + f * 12;
      var ly = -124 + Math.abs(f - 2) * -3 + 6;
      ctx.fillStyle = leiCols[f];
      ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, TAU); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(lx, ly, 2.3, 0, TAU); ctx.fill();
    }

    // Flowing hula wave arms
    drawArmsStandard(ctx, pose, fur, furDark, cream, { shY: -108, spread: 36, uLen: 28, lLen: 26, r0: 10.5, r1: 8.5, pawR: 9.5 });

    // Koala head with big fluffy ears + hibiscus flower
    ctx.save();
    ctx.translate(0, -154 - pose.headBobY);
    ctx.rotate(pose.headTilt);

    for (var s = -1; s <= 1; s += 2) {
      ctx.save();
      ctx.translate(s * 34, -14);
      ctx.rotate(s * pose.earLag * 0.35);
      ctx.fillStyle = fur;
      ctx.strokeStyle = furDark;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.arc(0, 2, 13, 0, TAU); ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = radialBody(ctx, 0, -4, 42, "#DDD6FE", fur, "#7C3AED");
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 39, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();

    // Hibiscus flower on ear
    ctx.save();
    ctx.translate(28, -28);
    ctx.rotate(pose.t * 0.8);
    ctx.fillStyle = "#FF5DA2";
    for (var p = 0; p < 5; p++) {
      ctx.rotate(TAU / 5);
      ctx.beginPath(); ctx.ellipse(0, -7, 4.5, 6.5, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = "#FDE047";
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
    ctx.restore();

    drawEyes(ctx, -16, 16, -4, 7.8, pose);
    drawCheeks(ctx, -27, 27, 8, 7.5, 4.5, "#FF7BAC", 0.5);
    // Iconic big cute oval koala nose
    ctx.fillStyle = "#2E1065";
    ctx.beginPath(); ctx.ellipse(0, 5, 9.5, 12.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.ellipse(-3, 0, 3, 4.5, -0.2, 0, TAU); ctx.fill();
    drawMouth(ctx, 0, 21, 10, pose);
    ctx.restore();
  }

  var RENDERERS = {
    bunny: drawBunny,
    flamingo: drawFlamingo,
    penguin: drawPenguin,
    bear: drawBear,
    octopus: drawOctopus,
    fox: drawFox,
    swan: drawSwan,
    cat: drawCat,
    redpanda: drawRedPanda,
    frog: drawFrog,
    elephant: drawElephant,
    koala: drawKoala
  };

  // ===== Master Dancer Draw Function =====
  // Draws ground shadow, glossy stage reflection, spotlight halo, and the articulated animal.
  // feetX, feetY: stage floor contact point; scale: 1.0 = ~235px tall.
  function drawDancer(ctx, dancer, feetX, feetY, scale, t, flourishAmt, singAmt) {
    var pose = computePose(dancer, t, flourishAmt, singAmt);
    var jumpFactor = clamp(1 - pose.jumpY / 130, 0.42, 1);

    // 1. Pulsing floor glow ring under the dancer
    ctx.save();
    ctx.translate(feetX + pose.hipX * scale * 0.6, feetY);
    var ringR = (68 + pose.fBell * 24) * scale;
    var ringG = ctx.createRadialGradient(0, 0, ringR * 0.1, 0, 0, ringR);
    ringG.addColorStop(0, hexToRgba(dancer.color, 0.42 + pose.fBell * 0.25));
    ringG.addColorStop(0.6, hexToRgba(dancer.accent, 0.16 + pose.fBell * 0.14));
    ringG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ringG;
    ctx.beginPath(); ctx.ellipse(0, 0, ringR, ringR * 0.28, 0, 0, TAU); ctx.fill();

    // 2. Dynamic ground contact shadow (shrinks & softens as the animal leaps!)
    ctx.fillStyle = "rgba(8, 3, 24, " + (0.48 * jumpFactor).toFixed(3) + ")";
    ctx.beginPath();
    ctx.ellipse(0, 2 * scale, 48 * scale * jumpFactor, 12 * scale * jumpFactor, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 3. Subtle glossy floor reflection
    ctx.save();
    ctx.translate(feetX + pose.hipX * scale, feetY + pose.jumpY * scale * 0.55 + 4 * scale);
    ctx.scale(scale * pose.squashX * pose.spinScaleX, -scale * 0.28 * pose.stretchY);
    ctx.globalAlpha = 0.15 * jumpFactor;
    var fn = RENDERERS[dancer.kind] || drawBunny;
    fn(ctx, pose);
    ctx.restore();

    // 4. Hero articulated animal!
    ctx.save();
    ctx.translate(feetX + pose.hipX * scale, feetY - pose.jumpY * scale);
    ctx.rotate(pose.hipTilt);
    ctx.scale(scale * pose.squashX * pose.spinScaleX, scale * pose.stretchY);
    fn(ctx, pose);
    ctx.restore();

    return {
      x: feetX + pose.hipX * scale,
      topY: feetY - (232 + pose.jumpY) * scale,
      bottomY: feetY - pose.jumpY * scale,
      width: 145 * scale,
      height: 235 * scale
    };
  }

  // ===== Warm Glowing Dance Stage Backdrop =====
  function drawStage(ctx, w, h, t, accentColor, energy) {
    var glowCol = accentColor || "#FF6B9D";
    var e = clamp(energy || 0, 0, 1);

    // Deep velvety twilight stage gradient
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#140930");
    bg.addColorStop(0.55, "#251152");
    bg.addColorStop(1, "#12072B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm radial center aura tinted to current hero dancer
    var aura = ctx.createRadialGradient(w * 0.5, h * 0.46, 10, w * 0.5, h * 0.46, Math.max(w, h) * 0.62);
    aura.addColorStop(0, hexToRgba(glowCol, 0.34 + e * 0.18));
    aura.addColorStop(0.45, hexToRgba(glowCol, 0.12 + e * 0.08));
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Gently swaying volumetric spotlight beams
    ctx.save();
    for (var b = 0; b < 3; b++) {
      var bx = w * (0.2 + b * 0.3);
      var sway = Math.sin(t * (0.75 + b * 0.18) + b * 2.1) * (w * 0.14);
      var beamGrad = ctx.createLinearGradient(bx, 0, bx + sway, h * 0.88);
      beamGrad.addColorStop(0, hexToRgba(b === 1 ? "#FFE88A" : glowCol, 0.16 + e * 0.08));
      beamGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 16, 0);
      ctx.lineTo(bx + 16, 0);
      ctx.lineTo(bx + sway + w * 0.15, h * 0.9);
      ctx.lineTo(bx + sway - w * 0.15, h * 0.9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Subtle twinkling background stars/light motes
    ctx.save();
    for (var s = 0; s < 22; s++) {
      var sx = ((s * 173.7 + t * 8) % (w + 40)) - 20;
      var sy = ((s * 97.3) % (h * 0.66)) + 20;
      var tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + s * 1.9));
      ctx.fillStyle = s % 3 === 0 ? hexToRgba("#FFE88A", tw) : hexToRgba(glowCol, tw * 0.85);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (s % 3) * 1.1, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Curved glossy dance stage floor
    var floorTop = h * 0.71;
    ctx.save();
    var flGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    flGrad.addColorStop(0, "#3C1E78");
    flGrad.addColorStop(0.35, "#2A1459");
    flGrad.addColorStop(1, "#160936");
    ctx.fillStyle = flGrad;
    ctx.beginPath();
    ctx.moveTo(0, floorTop + 18);
    ctx.quadraticCurveTo(w * 0.5, floorTop - 26, w, floorTop + 18);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Glowing golden-pink stage rim
    ctx.strokeStyle = hexToRgba("#FFE88A", 0.55 + e * 0.25);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, floorTop + 18);
    ctx.quadraticCurveTo(w * 0.5, floorTop - 26, w, floorTop + 18);
    ctx.stroke();

    // Subtle glowing stage center oval
    var centerFloor = ctx.createRadialGradient(w * 0.5, h * 0.81, 10, w * 0.5, h * 0.81, w * 0.44);
    centerFloor.addColorStop(0, hexToRgba(glowCol, 0.26 + e * 0.16));
    centerFloor.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = centerFloor;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.81, w * 0.44, h * 0.12, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // ===== Musical Confetti & Sparkle Particles =====
  function drawParticles(ctx, particles) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === "note") {
        ctx.fillStyle = p.color;
        ctx.font = "bold " + Math.round(p.size) + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.glyph, 0, 0);
      } else if (p.kind === "star") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (var k = 0; k < 10; k++) {
          var rad = (k % 2 === 0 ? p.size : p.size * 0.42);
          var ang = (k * Math.PI) / 5;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  window.DiscoPawsArt = {
    DANCERS: DANCERS,
    TRIOS: TRIOS,
    hexToRgba: hexToRgba,
    computePose: computePose,
    drawDancer: drawDancer,
    drawStage: drawStage,
    drawParticles: drawParticles
  };
})();
