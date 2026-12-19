/* Wobbly Clay Tower (33rd mode): a stop-motion polymer-clay physics stacking harmony studio.
   Tap or drag any of the 7 sculpted clay creatures (1..7, C4..B4) onto the springy wooden pedestal.
   Each creature leaps onto the wobbly tower; on landing, the pedestal compresses, the tower sways with
   real spring-pendulum physics, and EVERY stacked creature sings TOGETHER in genuine harmony using ONLY
   jj's C4..B4 recordings. Discovering triads and 7th chords triggers warm kiln-glaze halos, clay stars,
   and cheers. Swipe the tower or tap Timber! to topple the stack in bouncy 2D clay physics, or tap the
   Magic Chord stamp to auto-stack a 3- or 4-note chord. Only drawing, physics, and interaction live here;
   app.js plays the audio. */
(function () {
  "use strict";

  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var LIGHT = ["#ff8073", "#ffbb6e", "#fff08a", "#9ce072", "#6be6de", "#8ca0ff", "#ff95d0"];
  var DARK = ["#9c1d15", "#a85408", "#b08f06", "#356e1c", "#0c6b66", "#213191", "#8f2160"];
  var NUMS = ["1", "2", "3", "4", "5", "6", "7"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;

  /* Recognizable harmonies by sorted degree set (0=C .. 6=B) */
  var HARMONY_MAP = {
    "0,2,4":   { name: "C",     kind: "triad",   label: "1 · 3 · 5" },
    "1,3,5":   { name: "Dm",    kind: "triad",   label: "2 · 4 · 6" },
    "2,4,6":   { name: "Em",    kind: "triad",   label: "3 · 5 · 7" },
    "0,3,5":   { name: "F",     kind: "triad",   label: "4 · 6 · 1" },
    "1,4,6":   { name: "G",     kind: "triad",   label: "5 · 7 · 2" },
    "0,2,5":   { name: "Am",    kind: "triad",   label: "6 · 1 · 3" },
    "0,2,4,6": { name: "Cmaj7", kind: "seventh", label: "1 · 3 · 5 · 7" },
    "0,1,3,5": { name: "Dm7",   kind: "seventh", label: "2 · 4 · 6 · 1" },
    "1,2,4,6": { name: "Em7",   kind: "seventh", label: "3 · 5 · 7 · 2" },
    "0,2,3,5": { name: "Fmaj7", kind: "seventh", label: "4 · 6 · 1 · 3" },
    "1,3,4,6": { name: "G7",    kind: "seventh", label: "5 · 7 · 2 · 4" },
    "0,2,4,5": { name: "Am7",   kind: "seventh", label: "6 · 1 · 3 · 5" },
    "1,3,5,6": { name: "Bm7b5", kind: "seventh", label: "7 · 2 · 4 · 6" }
  };

  var MAGIC_CHORDS = [
    { degs: [0, 2, 4],    name: "C" },
    { degs: [3, 5, 0],    name: "F" },
    { degs: [4, 6, 1, 3], name: "G7" },
    { degs: [5, 0, 2],    name: "Am" },
    { degs: [0, 2, 4, 6], name: "Cmaj7" },
    { degs: [1, 3, 5, 0], name: "Dm7" },
    { degs: [4, 6, 1],    name: "G" },
    { degs: [3, 5, 0, 2], name: "Fmaj7" },
    { degs: [2, 4, 6],    name: "Em" },
    { degs: [5, 0, 2, 4], name: "Am7" }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) { var s = 1.65; t -= 1; return 1 + (s + 1) * t * t * t + s * t * t; }
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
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

  function analyzeHarmony(degs) {
    if (!degs || !degs.length) return null;
    var uniq = [];
    for (var i = 0; i < degs.length; i++) {
      if (uniq.indexOf(degs[i]) < 0) uniq.push(degs[i]);
    }
    var sorted = uniq.slice().sort(function (a, b) { return a - b; });
    var key = sorted.join(",");
    if (HARMONY_MAP[key]) return HARMONY_MAP[key];
    if (uniq.length === 1) {
      return { name: NUMS[uniq[0]], kind: "single", label: NUMS[uniq[0]] };
    }
    if (uniq.length === 2) {
      var diff = (sorted[1] - sorted[0]);
      var sweet = diff === 2 || diff === 4 || diff === 5 || diff === 3;
      return {
        name: sweet ? "Harmony!" : "Duet",
        kind: sweet ? "interval" : "cluster",
        label: degs.map(function (d) { return NUMS[d]; }).join(" · ")
      };
    }
    if (uniq.length === 7) {
      return { name: "Rainbow 7!", kind: "rainbow", label: "1 · 2 · 3 · 4 · 5 · 6 · 7" };
    }
    return {
      name: uniq.length + "-Note Choir",
      kind: "cluster",
      label: degs.map(function (d) { return NUMS[d]; }).join(" · ")
    };
  }

  /* ---------- Sculpted Polymer-Clay Creature Renderer (7 original critters) ---------- */
  function drawClayCreature(c, deg, x, y, r, opts) {
    opts = opts || {};
    var rot = opts.rot || 0;
    var squish = opts.squish || 0; // positive = wide/flat, negative = tall/stretched
    var sing = opts.sing || 0;     // 0..1
    var blink = opts.blink || false;
    var wave = opts.wave || 0;     // arm wave angle
    var ghost = opts.ghost || false;
    var bob = opts.bob || 0;

    c.save();
    c.translate(x, y + bob);
    c.rotate(rot);

    var sx = 1 + squish * 0.22;
    var sy = 1 - squish * 0.19;
    c.scale(sx, sy);

    if (ghost) {
      /* Empty stamped clay indent on the wooden shelf */
      c.fillStyle = "rgba(255, 246, 232, 0.28)";
      c.beginPath();
      c.ellipse(0, 2, r * 0.96, r * 0.82, 0, 0, TAU);
      c.fill();
      c.strokeStyle = rgba(COL[deg], 0.55);
      c.lineWidth = Math.max(2, r * 0.08);
      c.setLineDash([r * 0.18, r * 0.14]);
      c.beginPath();
      c.ellipse(0, 2, r * 0.9, r * 0.76, 0, 0, TAU);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = rgba(DARK[deg], 0.78);
      c.font = "800 " + Math.round(r * 0.68) + "px " + FONT;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(NUMS[deg], 0, 3);
      c.restore();
      return;
    }

    var col = COL[deg];
    var lit = LIGHT[deg];
    var drk = DARK[deg];

    /* Soft contact shadow */
    if (!opts.noShadow) {
      c.fillStyle = "rgba(74, 38, 16, 0.22)";
      c.beginPath();
      c.ellipse(0, r * 0.82, r * 0.88, r * 0.24, 0, 0, TAU);
      c.fill();
    }

    /* Singing outer clay aura */
    if (sing > 0.04) {
      c.strokeStyle = rgba(lit, sing * 0.85);
      c.lineWidth = Math.max(2.5, r * 0.11);
      c.beginPath();
      c.ellipse(0, 0, r * (1.12 + (1 - sing) * 0.24), r * (0.98 + (1 - sing) * 0.22), 0, 0, TAU);
      c.stroke();
    }

    /* Stubby clay arms that wave when wobbling or singing */
    var armLift = wave + sing * 0.55;
    [-1, 1].forEach(function (side) {
      c.save();
      c.translate(side * r * 0.86, r * 0.05);
      c.rotate(side * (-0.35 - armLift));
      c.fillStyle = col;
      c.strokeStyle = drk;
      c.lineWidth = Math.max(1.4, r * 0.055);
      c.beginPath();
      c.ellipse(side * r * 0.14, 0, r * 0.26, r * 0.16, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.restore();
    });

    /* Ears / top sculptural silhouette unique to each of the 7 creatures */
    c.fillStyle = col;
    c.strokeStyle = drk;
    c.lineWidth = Math.max(1.5, r * 0.06);
    if (deg === 0) {
      /* 1: Chubby Clay Bear — round ears */
      [-1, 1].forEach(function (s) {
        c.beginPath(); c.arc(s * r * 0.62, -r * 0.64, r * 0.3, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = lit;
        c.beginPath(); c.arc(s * r * 0.62, -r * 0.64, r * 0.15, 0, TAU); c.fill();
        c.fillStyle = col;
      });
    } else if (deg === 1) {
      /* 2: Plump Clay Fox — pointy ears */
      [-1, 1].forEach(function (s) {
        c.beginPath();
        c.moveTo(s * r * 0.25, -r * 0.68);
        c.lineTo(s * r * 0.78, -r * 1.06);
        c.lineTo(s * r * 0.82, -r * 0.38);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = "#fff3dc";
        c.beginPath();
        c.moveTo(s * r * 0.4, -r * 0.66);
        c.lineTo(s * r * 0.7, -r * 0.9);
        c.lineTo(s * r * 0.7, -r * 0.48);
        c.closePath(); c.fill();
        c.fillStyle = col;
      });
    } else if (deg === 2) {
      /* 3: Squishy Clay Duckling — cute 2-plume tuft */
      c.beginPath();
      c.ellipse(-r * 0.08, -r * 0.86, r * 0.14, r * 0.24, -0.3, 0, TAU);
      c.ellipse(r * 0.1, -r * 0.84, r * 0.12, r * 0.2, 0.35, 0, TAU);
      c.fill(); c.stroke();
    } else if (deg === 3) {
      /* 4: Bouncy Clay Frog — perched clay eye-domes */
      [-1, 1].forEach(function (s) {
        c.beginPath(); c.arc(s * r * 0.44, -r * 0.72, r * 0.28, 0, TAU); c.fill(); c.stroke();
      });
    } else if (deg === 4) {
      /* 5: Cozy Clay Owl — feathered ear tufts */
      [-1, 1].forEach(function (s) {
        c.beginPath();
        c.moveTo(s * r * 0.38, -r * 0.72);
        c.quadraticCurveTo(s * r * 0.76, -r * 1.05, s * r * 0.82, -r * 0.54);
        c.closePath(); c.fill(); c.stroke();
      });
    } else if (deg === 5) {
      /* 6: Floppy Clay Bunny — tall clay ears that flop slightly with sway */
      [-1, 1].forEach(function (s) {
        c.save();
        c.translate(s * r * 0.34, -r * 0.68);
        c.rotate(s * 0.16 + rot * 0.7);
        c.beginPath(); c.ellipse(0, -r * 0.38, r * 0.2, r * 0.48, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = "#ffd6e6";
        c.beginPath(); c.ellipse(0, -r * 0.36, r * 0.1, r * 0.3, 0, 0, TAU); c.fill();
        c.restore();
        c.fillStyle = col;
      });
    } else if (deg === 6) {
      /* 7: Whiskered Clay Kitty — triangular cat ears */
      [-1, 1].forEach(function (s) {
        c.beginPath();
        c.moveTo(s * r * 0.22, -r * 0.7);
        c.lineTo(s * r * 0.66, -r * 1.02);
        c.lineTo(s * r * 0.8, -r * 0.46);
        c.closePath(); c.fill(); c.stroke();
      });
    }

    /* Main sculpted polymer-clay rounded-cube / plump pillow body (flat-ish top & bottom so stacking looks physical!) */
    var bw = r * 1.98;
    var bh = r * 1.66;
    var grad = c.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.12, 0, 0, r * 1.25);
    grad.addColorStop(0, lit);
    grad.addColorStop(0.55, col);
    grad.addColorStop(1, drk);
    c.fillStyle = grad;
    rr(c, -bw / 2, -bh / 2, bw, bh, r * 0.66);
    c.fill();
    c.strokeStyle = drk;
    c.lineWidth = Math.max(1.6, r * 0.06);
    c.stroke();

    /* Subtle glossy kiln highlight on upper-left */
    c.fillStyle = "rgba(255, 255, 255, 0.32)";
    c.beginPath();
    c.ellipse(-r * 0.42, -r * 0.44, r * 0.3, r * 0.15, -0.45, 0, TAU);
    c.fill();

    /* Subtle ceramic clay speckles */
    c.fillStyle = "rgba(70, 34, 14, 0.11)";
    c.beginPath();
    c.arc(r * 0.56, -r * 0.28, r * 0.045, 0, TAU);
    c.arc(-r * 0.62, r * 0.18, r * 0.04, 0, TAU);
    c.arc(r * 0.52, r * 0.42, r * 0.05, 0, TAU);
    c.fill();

    /* Eyes */
    var eyeY = deg === 3 ? -r * 0.66 : -r * 0.24;
    var eyeDx = deg === 3 ? r * 0.42 : r * 0.34;
    if (deg === 4) {
      /* Owl cream eye rings */
      c.fillStyle = "#fff7e8";
      [-1, 1].forEach(function (s) {
        c.beginPath(); c.arc(s * eyeDx, eyeY, r * 0.24, 0, TAU); c.fill();
      });
    }
    [-1, 1].forEach(function (s) {
      if (blink) {
        c.strokeStyle = "#2d1a12";
        c.lineWidth = Math.max(1.8, r * 0.07);
        c.lineCap = "round";
        c.beginPath();
        c.arc(s * eyeDx, eyeY + r * 0.02, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
      } else {
        c.fillStyle = "#fff";
        c.beginPath(); c.arc(s * eyeDx, eyeY, r * 0.17, 0, TAU); c.fill();
        c.fillStyle = "#2b1912";
        c.beginPath(); c.arc(s * eyeDx + r * 0.02, eyeY + r * 0.02, r * 0.105, 0, TAU); c.fill();
        c.fillStyle = "#fff";
        c.beginPath(); c.arc(s * eyeDx - r * 0.04, eyeY - r * 0.05, r * 0.045, 0, TAU); c.fill();
      }
    });

    /* Rosy clay cheeks */
    c.fillStyle = "rgba(255, 130, 140, 0.42)";
    [-1, 1].forEach(function (s) {
      c.beginPath(); c.ellipse(s * r * 0.56, -r * 0.04, r * 0.15, r * 0.09, 0, 0, TAU); c.fill();
    });

    /* Kitty whiskers */
    if (deg === 6) {
      c.strokeStyle = "rgba(65, 22, 42, 0.5)";
      c.lineWidth = Math.max(1.2, r * 0.04);
      [-1, 1].forEach(function (s) {
        c.beginPath();
        c.moveTo(s * r * 0.58, -r * 0.06); c.lineTo(s * r * 0.86, -r * 0.11);
        c.moveTo(s * r * 0.58, r * 0.03);  c.lineTo(s * r * 0.85, r * 0.06);
        c.stroke();
      });
    }

    /* Mouth / beak (opens into joyful singing O when singing!) */
    var mouthY = deg === 3 ? -r * 0.28 : -r * 0.06;
    if (deg === 2 || deg === 4) {
      /* Duck / Owl clay beak */
      c.fillStyle = "#ff9d2e";
      c.strokeStyle = "#9c4b00";
      c.lineWidth = Math.max(1.2, r * 0.04);
      c.beginPath();
      c.ellipse(0, mouthY + (sing > 0.1 ? r * 0.02 : 0), r * 0.16, r * (0.1 + sing * 0.09), 0, 0, TAU);
      c.fill(); c.stroke();
    } else if (sing > 0.12) {
      c.fillStyle = "#4d141b";
      c.beginPath();
      c.ellipse(0, mouthY + r * 0.04, r * (0.14 + sing * 0.08), r * (0.12 + sing * 0.13), 0, 0, TAU);
      c.fill();
      c.fillStyle = "#ff7c8e";
      c.beginPath();
      c.ellipse(0, mouthY + r * 0.12, r * 0.1, r * 0.055, 0, 0, TAU);
      c.fill();
    } else {
      c.strokeStyle = "#3a1e14";
      c.lineWidth = Math.max(1.8, r * 0.065);
      c.lineCap = "round";
      c.beginPath();
      c.arc(0, mouthY - r * 0.04, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
    }

    /* Stamped cream clay medallion on belly with scale-degree number 1..7 */
    c.fillStyle = "#fff8ec";
    c.strokeStyle = rgba(drk, 0.45);
    c.lineWidth = Math.max(1.2, r * 0.045);
    c.beginPath();
    c.arc(0, r * 0.4, r * 0.34, 0, TAU);
    c.fill();
    c.stroke();

    c.fillStyle = drk;
    c.font = "900 " + Math.round(r * 0.5) + "px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(NUMS[deg], 0, r * 0.42);

    c.restore();
  }

  /* ---------- Wooden Studio Button ---------- */
  function drawWoodButton(c, x, y, r, icon, label, accent, pulse) {
    c.save();
    c.translate(x, y);
    var sc = 1 + (pulse || 0) * 0.1;
    c.scale(sc, sc);

    /* Shadow */
    c.fillStyle = "rgba(88, 46, 18, 0.24)";
    c.beginPath(); c.arc(0, 4, r, 0, TAU); c.fill();

    /* Turned wood disc */
    var g = c.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#fff4df");
    g.addColorStop(0.65, accent);
    g.addColorStop(1, "#8d4f24");
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();

    c.strokeStyle = "#fff7e8";
    c.lineWidth = Math.max(2.5, r * 0.09);
    c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.stroke();

    c.fillStyle = "#fffaf0";
    c.font = "900 " + Math.round(r * 0.82) + "px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(icon, 0, -r * 0.04);

    if (label) {
      c.fillStyle = "#5c3318";
      c.font = "800 " + Math.round(Math.max(11, r * 0.34)) + "px " + FONT;
      c.fillText(label, 0, r + Math.max(12, r * 0.36));
    }
    c.restore();
  }

  /* ---------- Preview thumbnail for the mode picker ---------- */
  function preview(canvas) {
    if (!canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.clientWidth || 220;
    var H = canvas.clientHeight || 84;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#fdf3e2");
    bg.addColorStop(0.75, "#f3d8b8");
    bg.addColorStop(0.76, "#cfa06f");
    bg.addColorStop(1, "#b8824e");
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    /* Harmonic rings */
    var cx = W * 0.5;
    c.strokeStyle = "rgba(242, 206, 27, 0.45)";
    c.lineWidth = 2;
    c.beginPath(); c.arc(cx, H * 0.44, 34, 0, TAU); c.stroke();
    c.strokeStyle = "rgba(26, 168, 161, 0.38)";
    c.beginPath(); c.arc(cx, H * 0.44, 48, 0, TAU); c.stroke();

    /* Wooden pedestal */
    c.fillStyle = "#9c5e2d";
    rr(c, cx - 30, H * 0.68, 60, 11, 5); c.fill();
    c.fillStyle = "#f9e8d2";
    rr(c, cx - 26, H * 0.64, 52, 6, 3); c.fill();

    /* Mini 3-creature C-major tower (1, 3, 5) with playful tilt */
    drawClayCreature(c, 0, cx,      H * 0.53, 13.5, { rot: -0.04, sing: 0.5, noShadow: true });
    drawClayCreature(c, 2, cx + 2,  H * 0.34, 12.8, { rot: 0.06,  sing: 0.6, noShadow: true });
    drawClayCreature(c, 4, cx - 1,  H * 0.16, 12.0, { rot: -0.08, sing: 0.7, noShadow: true });

    /* Two shelf friends peeking on left & right */
    drawClayCreature(c, 3, cx - 64, H * 0.62, 12, { rot: 0.05 });
    drawClayCreature(c, 6, cx + 64, H * 0.62, 12, { rot: -0.05 });
  }

  /* ---------- Main Interactive Mode ---------- */
  function create(canvas, hooks) {
    hooks = hooks || {};
    var c = canvas.getContext("2d");
    var running = false;
    var raf = 0;
    var lastT = 0;
    var W = 390, H = 844, dpr = 1;
    var isLand = false;

    /* Layout geometry computed on resize */
    var L = {};

    /* Game state */
    var stack = [];          // array of { deg, squish, sing, blinkT, id }
    var flyers = [];         // creatures leaping from shelf -> stack OR returning -> shelf
    var tumblers = [];       // 2D rigid-body clay creatures during Timber! topple
    var rings = [];          // expanding harmonic sound-wave rings
    var particles = [];      // clay stars, dust puffs, prism sparkles
    var dustMotes = [];      // ambient sunlit studio dust motes
    var chordInfo = null;    // current recognized harmony object
    var badgePulse = 0;
    var magicPulse = 0;
    var topplePulse = 0;
    var magicIdx = 0;
    var magicQueue = [];     // timed launches for Magic Chord button
    var discoveries = 0;
    var topples = 0;
    var autoToppleTimer = 0;

    /* Spring-pendulum tower physics */
    var swayAng = 0;
    var swayVel = 0;
    var pedSquish = 0;
    var pedVel = 0;
    var towerHopY = 0;
    var towerHopV = 0;

    /* Pointer / drag state */
    var drag = null;         // { kind: "shelf"|"tower", deg, ptrId, x, y, sx, sy, moved }
    var nextId = 1;

    /* Seed floating sunlit dust motes */
    for (var m = 0; m < 18; m++) {
      dustMotes.push({
        x: Math.random(),
        y: Math.random() * 0.72,
        r: 1.5 + Math.random() * 2.5,
        sp: 0.008 + Math.random() * 0.012,
        ph: Math.random() * TAU
      });
    }

    function computeLayout() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(240, canvas.clientWidth || window.innerWidth || 390);
      H = Math.max(240, canvas.clientHeight || window.innerHeight || 844);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      isLand = W > H * 1.15;

      var shelfSlots = [];
      if (!isLand) {
        /* Portrait layout: tall stacking stage above, 2-row sturdy wooden shelf at bottom */
        var shelfTop = H * 0.735;
        var benchY = shelfTop - 8;
        var pedX = W * 0.5;
        var pedY = benchY - 22;
        var pedW = Math.min(148, W * 0.37);
        var unitR = clamp(Math.min(W * 0.088, (pedY - H * 0.14) / 11.2), 22, 34);
        var shelfR = clamp(Math.min(W * 0.095, (H - shelfTop) * 0.19), 24, 34);

        /* Row 1: 1, 2, 3, 4 | Row 2: 5, 6, 7 */
        var row1Y = shelfTop + (H - shelfTop) * 0.3;
        var row2Y = shelfTop + (H - shelfTop) * 0.74;
        var padX = Math.max(46, W * 0.14);
        for (var i = 0; i < 4; i++) {
          shelfSlots.push({ deg: i, x: lerp(padX, W - padX, i / 3), y: row1Y, r: shelfR });
        }
        var padX2 = Math.max(72, W * 0.22);
        for (var j = 0; j < 3; j++) {
          shelfSlots.push({ deg: 4 + j, x: lerp(padX2, W - padX2, j / 2), y: row2Y, r: shelfR });
        }

        var btnR = clamp(W * 0.075, 25, 34);
        L = {
          benchY: benchY,
          shelfTop: shelfTop,
          pedX: pedX,
          pedY: pedY,
          pedW: pedW,
          unitR: unitR,
          stackStep: unitR * 1.48,
          shelfSlots: shelfSlots,
          magicBtn: { x: Math.max(btnR + 18, pedX - pedW * 0.78 - btnR * 0.55), y: benchY - btnR - 28, r: btnR },
          toppleBtn: { x: Math.min(W - btnR - 18, pedX + pedW * 0.78 + btnR * 0.55), y: benchY - btnR - 28, r: btnR },
          badgeX: W * 0.5,
          badgeY: Math.max(48, H * 0.068),
          stageLeft: 14,
          stageRight: W - 14
        };
      } else {
        /* Landscape layout: left/center stacking stage, right 2-row studio shelf */
        var splitX = W * 0.57;
        var benchY2 = H * 0.86;
        var pedX2 = splitX * 0.5;
        var pedY2 = benchY2 - 18;
        var pedW2 = Math.min(138, splitX * 0.34);
        var unitR2 = clamp(Math.min(splitX * 0.072, (pedY2 - 48) / 10.6), 17, 27);

        var shelfLeft = splitX + 18;
        var shelfRight = W - 22;
        var shelfTop2 = Math.max(66, H * 0.21);
        var shelfBot = H - 22;
        var shelfR2 = clamp(Math.min((shelfRight - shelfLeft) / 9.2, (shelfBot - shelfTop2) / 5.0), 21, 30);

        var r1Y = lerp(shelfTop2 + shelfR2 + 6, shelfBot - shelfR2 - 8, 0.22);
        var r2Y = lerp(shelfTop2 + shelfR2 + 6, shelfBot - shelfR2 - 8, 0.82);
        var sPad = shelfR2 + 12;
        for (var i2 = 0; i2 < 4; i2++) {
          shelfSlots.push({ deg: i2, x: lerp(shelfLeft + sPad, shelfRight - sPad, i2 / 3), y: r1Y, r: shelfR2 });
        }
        var sPad2 = shelfR2 + 36;
        for (var j2 = 0; j2 < 3; j2++) {
          shelfSlots.push({ deg: 4 + j2, x: lerp(shelfLeft + sPad2, shelfRight - sPad2, j2 / 2), y: r2Y, r: shelfR2 });
        }

        var btnR2 = clamp(H * 0.072, 22, 30);
        L = {
          benchY: benchY2,
          shelfTop: shelfTop2,
          shelfLeft: shelfLeft,
          pedX: pedX2,
          pedY: pedY2,
          pedW: pedW2,
          unitR: unitR2,
          stackStep: unitR2 * 1.46,
          shelfSlots: shelfSlots,
          magicBtn: { x: Math.max(btnR2 + 16, pedX2 - pedW2 * 0.78 - btnR2 * 0.6), y: benchY2 - btnR2 - 18, r: btnR2 },
          toppleBtn: { x: Math.min(splitX - btnR2 - 10, pedX2 + pedW2 * 0.78 + btnR2 * 0.6), y: benchY2 - btnR2 - 18, r: btnR2 },
          badgeX: pedX2,
          badgeY: Math.max(32, H * 0.095),
          stageLeft: 14,
          stageRight: splitX - 10
        };
      }
    }

    function slotFor(deg) {
      return L.shelfSlots ? L.shelfSlots[deg] : { x: W * 0.5, y: H * 0.85, r: 28 };
    }

    function isDegInUse(deg) {
      for (var i = 0; i < stack.length; i++) if (stack[i].deg === deg) return true;
      for (var j = 0; j < flyers.length; j++) if (flyers[j].deg === deg) return true;
      for (var k = 0; k < tumblers.length; k++) if (tumblers[k].deg === deg) return true;
      if (drag && drag.deg === deg) return true;
      return false;
    }

    /* World position of stack index idx (0 = bottom on pedestal) */
    function stackPos(idx) {
      var h = (idx + 0.52) * L.stackStep;
      var pedDrop = pedSquish * 9;
      var curve = Math.sin(swayAng) * h * (1.0 + idx * 0.09);
      var dropY = (1 - Math.cos(swayAng)) * h * 0.45;
      return {
        x: L.pedX + curve,
        y: L.pedY - h + dropY + pedDrop + towerHopY,
        rot: swayAng * (0.48 + idx * 0.16)
      };
    }

    function spawnBurst(x, y, col, count, stars) {
      for (var i = 0; i < count; i++) {
        var a = (TAU * i) / count + (Math.random() - 0.5) * 0.5;
        var sp = 55 + Math.random() * 135;
        particles.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 45,
          r: 4 + Math.random() * 5,
          col: col || COL[Math.floor(Math.random() * 7)],
          star: !!stars,
          rot: Math.random() * TAU,
          vrot: (Math.random() - 0.5) * 8,
          life: 1
        });
      }
    }

    function spawnRing(x, y, col, maxR) {
      rings.push({ x: x, y: y, r: L.unitR * 0.8, maxR: maxR || L.unitR * 4.4, col: col, life: 1 });
    }

    function triggerTowerHarmony(celebrate) {
      if (!stack.length) { chordInfo = null; return; }
      var degs = stack.map(function (s) { return s.deg; });
      chordInfo = analyzeHarmony(degs);
      badgePulse = 1;

      for (var i = 0; i < stack.length; i++) {
        stack[i].sing = 1;
        stack[i].squish = Math.max(stack[i].squish, 0.55);
      }

      var mid = stackPos(Math.floor(stack.length / 2));
      if (chordInfo) {
        if (chordInfo.kind === "triad") {
          spawnRing(mid.x, mid.y, "#F2CE1B", L.unitR * 5.2);
          spawnRing(mid.x, mid.y, COL[degs[degs.length - 1]], L.unitR * 4.0);
          spawnBurst(mid.x, mid.y, "#F2CE1B", 14, true);
          if (celebrate) discoveries++;
        } else if (chordInfo.kind === "seventh" || chordInfo.kind === "rainbow") {
          spawnRing(mid.x, mid.y, "#ff7cc4", L.unitR * 6.0);
          spawnRing(mid.x, mid.y, "#F2CE1B", L.unitR * 4.8);
          spawnRing(mid.x, mid.y, "#1AA8A1", L.unitR * 3.8);
          spawnBurst(mid.x, mid.y, null, 22, true);
          if (celebrate) {
            discoveries++;
            if (hooks.onCheer) hooks.onCheer();
          }
        } else {
          spawnRing(mid.x, mid.y, COL[degs[degs.length - 1]], L.unitR * 3.6);
        }
      }

      if (hooks.onChord) hooks.onChord(degs, chordInfo);

      /* Full 7-creature rainbow stack: joyful celebratory tumble after 1.15s */
      if (stack.length >= 7 && autoToppleTimer <= 0) {
        autoToppleTimer = 1.15;
      }
    }

    function landOnStack(deg) {
      /* Guard against duplicate degree in stack */
      for (var i = 0; i < stack.length; i++) {
        if (stack[i].deg === deg) return;
      }
      var item = { deg: deg, squish: 0.95, sing: 1, blinkT: 1.5 + Math.random() * 2.5, id: nextId++ };
      stack.push(item);

      /* Juicy physical landing impact */
      pedVel += 7.5 + stack.length * 1.1;
      swayVel += (Math.random() < 0.5 ? -1 : 1) * (0.35 + stack.length * 0.12);
      for (var j = 0; j < stack.length - 1; j++) {
        stack[j].squish = Math.min(0.85, stack[j].squish + 0.42);
      }

      var pos = stackPos(stack.length - 1);
      spawnBurst(pos.x, pos.y + L.unitR * 0.5, COL[deg], 7, false);
      triggerTowerHarmony(true);
    }

    function launchToStack(deg, fromX, fromY, playSoloNow) {
      if (isDegInUse(deg)) return false;
      var slot = slotFor(deg);
      var sx = fromX != null ? fromX : slot.x;
      var sy = fromY != null ? fromY : slot.y;
      var targetIdx = stack.length + flyers.filter(function (f) { return f.to === "stack"; }).length;
      var tgt = stackPos(targetIdx);

      flyers.push({
        deg: deg,
        to: "stack",
        sx: sx, sy: sy,
        tx: tgt.x, ty: tgt.y,
        t: 0, dur: 0.21
      });
      if (playSoloNow !== false && hooks.onSolo) hooks.onSolo(deg);
      return true;
    }

    function returnFromStack(idx) {
      if (idx < 0 || idx >= stack.length) return false;
      var item = stack.splice(idx, 1)[0];
      var pos = stackPos(idx);
      var slot = slotFor(item.deg);
      flyers.push({
        deg: item.deg,
        to: "shelf",
        sx: pos.x, sy: pos.y,
        tx: slot.x, ty: slot.y,
        t: 0, dur: 0.24
      });
      autoToppleTimer = 0;
      swayVel += (slot.x < L.pedX ? -0.5 : 0.5);
      if (stack.length > 0) {
        triggerTowerHarmony(false);
      } else {
        chordInfo = null;
      }
      return true;
    }

    function topple(dir) {
      if (!stack.length && !flyers.length) {
        /* Gentle pedestal boing even when empty */
        pedVel += 6;
        topplePulse = 1;
        return false;
      }
      magicQueue = [];
      autoToppleTimer = 0;
      topplePulse = 1;
      topples++;
      var pushDir = dir || (swayAng >= 0 ? 1 : -1);

      /* Cancel incoming stack flyers back to shelf */
      for (var f = flyers.length - 1; f >= 0; f--) {
        if (flyers[f].to === "stack") {
          var fl = flyers.splice(f, 1)[0];
          var sl = slotFor(fl.deg);
          flyers.push({ deg: fl.deg, to: "shelf", sx: fl.sx, sy: fl.sy, tx: sl.x, ty: sl.y, t: 0, dur: 0.2 });
        }
      }

      /* Turn every stacked creature into a live 2D bouncing clay rigid body */
      for (var i = 0; i < stack.length; i++) {
        var pos = stackPos(i);
        var spread = (i - (stack.length - 1) * 0.5) * 38;
        tumblers.push({
          deg: stack[i].deg,
          x: pos.x,
          y: pos.y,
          vx: pushDir * (110 + i * 48) + spread + (Math.random() - 0.5) * 60,
          vy: -140 - i * 45 - Math.random() * 55,
          r: L.unitR,
          rot: pos.rot,
          vrot: pushDir * (3.5 + i * 1.1) + (Math.random() - 0.5) * 2,
          bounced: false,
          age: 0,
          squish: 0.3,
          sing: 0.6
        });
      }
      stack = [];
      chordInfo = null;
      swayAng = 0;
      swayVel = 0;
      pedVel -= 6;
      return true;
    }

    function singTower() {
      if (!stack.length) {
        /* If empty, launch Magic Chord so toddler tap is always rewarded! */
        magicChord();
        return;
      }
      towerHopV = -195;
      pedVel += 7;
      swayVel += (Math.random() < 0.5 ? -0.45 : 0.45);
      triggerTowerHarmony(false);
    }

    function magicChord() {
      magicPulse = 1;
      autoToppleTimer = 0;
      /* Clear existing stack smoothly back to shelf */
      for (var i = stack.length - 1; i >= 0; i--) {
        var it = stack.splice(i, 1)[0];
        var p = stackPos(i);
        var sl = slotFor(it.deg);
        flyers.push({ deg: it.deg, to: "shelf", sx: p.x, sy: p.y, tx: sl.x, ty: sl.y, t: 0, dur: 0.16 });
      }
      /* Clear tumblers quickly */
      for (var t = tumblers.length - 1; t >= 0; t--) {
        var tb = tumblers.splice(t, 1)[0];
        var s2 = slotFor(tb.deg);
        flyers.push({ deg: tb.deg, to: "shelf", sx: tb.x, sy: tb.y, tx: s2.x, ty: s2.y, t: 0, dur: 0.16 });
      }
      chordInfo = null;

      var ch = MAGIC_CHORDS[magicIdx % MAGIC_CHORDS.length];
      magicIdx++;
      magicQueue = [];
      for (var k = 0; k < ch.degs.length; k++) {
        magicQueue.push({ deg: ch.degs[k], delay: 0.18 + k * 0.145 });
      }
    }

    function stackToggle(deg) {
      if (deg < 0 || deg > 6) return;
      for (var i = 0; i < stack.length; i++) {
        if (stack[i].deg === deg) { returnFromStack(i); return; }
      }
      launchToStack(deg);
    }

    /* ---------- Pointer Hit-Testing & Gestures ---------- */
    function canvasPt(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function hitCircle(px, py, cx, cy, r) {
      var dx = px - cx, dy = py - cy;
      return dx * dx + dy * dy <= r * r;
    }

    function onPointerDown(e) {
      if (!running) return;
      var pt = canvasPt(e);

      /* 1. Magic Chord button */
      if (hitCircle(pt.x, pt.y, L.magicBtn.x, L.magicBtn.y, L.magicBtn.r * 1.25)) {
        magicChord();
        return;
      }
      /* 2. Timber / Topple button */
      if (hitCircle(pt.x, pt.y, L.toppleBtn.x, L.toppleBtn.y, L.toppleBtn.r * 1.25)) {
        topple(1);
        return;
      }

      /* 3. Shelf slots (big generous toddler hitbox) */
      for (var i = 0; i < L.shelfSlots.length; i++) {
        var sl = L.shelfSlots[i];
        if (hitCircle(pt.x, pt.y, sl.x, sl.y, sl.r * 1.32)) {
          /* If already in stack, call it back; otherwise grab/tap to stack! */
          var inStackIdx = -1;
          for (var s = 0; s < stack.length; s++) {
            if (stack[s].deg === sl.deg) { inStackIdx = s; break; }
          }
          if (inStackIdx >= 0) {
            returnFromStack(inStackIdx);
            return;
          }
          if (!isDegInUse(sl.deg)) {
            if (hooks.onSolo) hooks.onSolo(sl.deg);
            drag = { kind: "shelf", deg: sl.deg, ptrId: e.pointerId, x: pt.x, y: pt.y, sx: pt.x, sy: pt.y, moved: false };
            try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          }
          return;
        }
      }

      /* 4. Tower / Pedestal interaction (tap = sing & bounce; swipe sideways = topple!) */
      if (stack.length > 0) {
        drag = { kind: "tower", deg: -1, ptrId: e.pointerId, x: pt.x, y: pt.y, sx: pt.x, sy: pt.y, moved: false };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      } else if (Math.abs(pt.x - L.pedX) < L.pedW * 0.9 && pt.y < L.benchY + 20) {
        /* Tapping empty pedestal gently launches a magic chord! */
        magicChord();
      }
    }

    function onPointerMove(e) {
      if (!running || !drag || e.pointerId !== drag.ptrId) return;
      var pt = canvasPt(e);
      var dx = pt.x - drag.sx;
      var dy = pt.y - drag.sy;
      if (dx * dx + dy * dy > 144) drag.moved = true;

      if (drag.kind === "tower" && stack.length > 0) {
        /* Push tower tilt in real time */
        var stepDx = pt.x - drag.x;
        swayVel += clamp(stepDx * 0.045, -1.6, 1.6);
        if (Math.abs(dx) > 54) {
          var d = dx > 0 ? 1 : -1;
          drag = null;
          topple(d);
          return;
        }
      }
      drag.x = pt.x;
      drag.y = pt.y;
    }

    function onPointerUp(e) {
      if (!running || !drag || e.pointerId !== drag.ptrId) return;
      var d = drag;
      drag = null;

      if (d.kind === "shelf") {
        /* Both a quick tap AND a drag-drop onto the stage launch the creature onto the tower! */
        launchToStack(d.deg, d.x, d.y, false);
      } else if (d.kind === "tower") {
        if (!d.moved) {
          singTower();
        }
      }
    }

    /* ---------- Simulation Step ---------- */
    function step(dt) {
      /* Magic chord timed launch queue */
      for (var q = magicQueue.length - 1; q >= 0; q--) {
        magicQueue[q].delay -= dt;
        if (magicQueue[q].delay <= 0) {
          var item = magicQueue.splice(q, 1)[0];
          launchToStack(item.deg, null, null, true);
        }
      }

      /* Auto-topple after celebratory 7-creature rainbow stack */
      if (autoToppleTimer > 0) {
        autoToppleTimer -= dt;
        if (autoToppleTimer <= 0 && stack.length >= 7) {
          topple(1);
        }
      }

      /* Pedestal spring physics */
      var pedAcc = -240 * pedSquish - 17 * pedVel;
      pedVel += pedAcc * dt;
      pedSquish += pedVel * dt;
      pedSquish = clamp(pedSquish, -0.5, 1.3);

      /* Tower hop physics */
      if (towerHopY < 0 || towerHopV !== 0) {
        towerHopV += 980 * dt;
        towerHopY += towerHopV * dt;
        if (towerHopY >= 0) {
          towerHopY = 0;
          towerHopV = 0;
          pedVel += 6.5;
        }
      }

      /* Tower spring-pendulum sway (higher stacks wobble more playfully!) */
      var stiff = 36 / (1 + stack.length * 0.22);
      var damp = 3.2;
      var swayAcc = -stiff * swayAng - damp * swayVel;
      swayVel += swayAcc * dt;
      swayAng += swayVel * dt;
      swayAng = clamp(swayAng, -0.46, 0.46);

      /* Per-creature animation in stack */
      for (var i = 0; i < stack.length; i++) {
        var st = stack[i];
        st.squish *= Math.exp(-9 * dt);
        st.sing = Math.max(0, st.sing - dt * 1.15);
        st.blinkT -= dt;
        if (st.blinkT < -0.14) st.blinkT = 2.2 + Math.random() * 3.2;
      }

      /* Flyers (leaping onto tower or hopping back to shelf) */
      for (var f = flyers.length - 1; f >= 0; f--) {
        var fl = flyers[f];
        fl.t += dt / fl.dur;
        if (fl.t >= 1) {
          flyers.splice(f, 1);
          if (fl.to === "stack") {
            landOnStack(fl.deg);
          }
        }
      }

      /* Tumblers (2D rigid-body clay physics during Timber!) */
      var floorY = L.benchY - L.unitR * 0.85;
      for (var tb = tumblers.length - 1; tb >= 0; tb--) {
        var b = tumblers[tb];
        b.age += dt;
        b.vy += 1350 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        b.squish *= Math.exp(-8 * dt);
        b.sing = Math.max(0, b.sing - dt * 1.3);

        if (b.y > floorY) {
          b.y = floorY;
          if (Math.abs(b.vy) > 90) {
            b.vy = -b.vy * 0.54;
            b.vx *= 0.82;
            b.vrot *= 0.78;
            b.squish = 0.75;
            if (!b.bounced) {
              b.bounced = true;
              b.sing = 0.9;
              if (hooks.onSolo) hooks.onSolo(b.deg);
              spawnBurst(b.x, floorY + L.unitR * 0.5, COL[b.deg], 5, false);
            }
          } else {
            b.vy = 0;
            b.vx *= Math.exp(-6 * dt);
            b.vrot *= Math.exp(-6 * dt);
          }
        }
        if (b.x < L.stageLeft + b.r) { b.x = L.stageLeft + b.r; b.vx = Math.abs(b.vx) * 0.65; }
        if (b.x > L.stageRight - b.r) { b.x = L.stageRight - b.r; b.vx = -Math.abs(b.vx) * 0.65; }

        /* Return cleanly to shelf after bouncing */
        if (b.age > 1.05) {
          tumblers.splice(tb, 1);
          var sl = slotFor(b.deg);
          flyers.push({ deg: b.deg, to: "shelf", sx: b.x, sy: b.y, tx: sl.x, ty: sl.y, t: 0, dur: 0.28 });
        }
      }

      /* Elastic collisions between tumbling clay creatures */
      for (var a = 0; a < tumblers.length; a++) {
        for (var b2 = a + 1; b2 < tumblers.length; b2++) {
          var p1 = tumblers[a], p2 = tumblers[b2];
          var dx = p2.x - p1.x, dy = p2.y - p1.y;
          var dist = Math.hypot(dx, dy) || 0.01;
          var minD = (p1.r + p2.r) * 0.92;
          if (dist < minD) {
            var nx = dx / dist, ny = dy / dist;
            var ov = (minD - dist) * 0.5;
            p1.x -= nx * ov; p1.y -= ny * ov;
            p2.x += nx * ov; p2.y += ny * ov;
            var rvx = p2.vx - p1.vx, rvy = p2.vy - p1.vy;
            var vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              var imp = -vn * 0.72;
              p1.vx -= imp * nx; p1.vy -= imp * ny;
              p2.vx += imp * nx; p2.vy += imp * ny;
            }
          }
        }
      }

      /* Expanding harmonic rings */
      for (var r = rings.length - 1; r >= 0; r--) {
        rings[r].life -= dt * 1.1;
        rings[r].r = lerp(rings[r].r, rings[r].maxR, 1 - Math.exp(-4.5 * dt));
        if (rings[r].life <= 0) rings.splice(r, 1);
      }

      /* Particles */
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.life -= dt * 1.15;
        pt.vy += 320 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += pt.vrot * dt;
        if (pt.life <= 0) particles.splice(p, 1);
      }

      /* Ambient dust motes */
      for (var dm = 0; dm < dustMotes.length; dm++) {
        dustMotes[dm].y -= dustMotes[dm].sp * dt;
        dustMotes[dm].ph += dt * 1.2;
        if (dustMotes[dm].y < -0.05) {
          dustMotes[dm].y = 0.72;
          dustMotes[dm].x = Math.random();
        }
      }

      badgePulse = Math.max(0, badgePulse - dt * 2.8);
      magicPulse = Math.max(0, magicPulse - dt * 3.2);
      topplePulse = Math.max(0, topplePulse - dt * 3.2);
    }

    /* ---------- Render ---------- */
    function drawStar(x, y, r, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      for (var i = 0; i < 10; i++) {
        var rad = i % 2 === 0 ? r : r * 0.45;
        var a = (i * Math.PI) / 5;
        if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath();
      c.fill();
      c.restore();
    }

    function draw() {
      computeLayout();
      c.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* Beat-synced subtle bob from shared 96 BPM clock */
      var beatBob = 0;
      if (hooks.clock) {
        var ck = hooks.clock();
        if (ck && ck.step > 0) {
          var bf = ((ck.now - ck.t0) / ck.step) % 1;
          if (bf < 0) bf += 1;
          beatBob = -Math.pow(Math.max(0, 1 - bf * 2.4), 2) * 3.2;
        }
      }

      /* 1. Warm sunlit plaster studio wall */
      var wall = c.createLinearGradient(0, 0, 0, H);
      wall.addColorStop(0, "#fff8eb");
      wall.addColorStop(0.58, "#f7e2c7");
      wall.addColorStop(1, "#ebd0ae");
      c.fillStyle = wall;
      c.fillRect(0, 0, W, H);

      /* Diagonal morning sunlight rays from studio window */
      c.save();
      c.fillStyle = "rgba(255, 252, 236, 0.34)";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(W * 0.46, 0);
      c.lineTo(W * 0.72, L.benchY);
      c.lineTo(W * 0.14, L.benchY);
      c.closePath();
      c.fill();
      c.restore();

      /* Subtle arched studio window silhouette in upper-left */
      c.save();
      c.strokeStyle = "rgba(210, 166, 120, 0.22)";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(W * 0.15, H * 0.22, Math.min(W, H) * 0.14, Math.PI, 0);
      c.lineTo(W * 0.15 + Math.min(W, H) * 0.14, H * 0.38);
      c.lineTo(W * 0.15 - Math.min(W, H) * 0.14, H * 0.38);
      c.closePath();
      c.stroke();
      c.restore();

      /* Floating golden studio dust motes */
      c.fillStyle = "rgba(255, 240, 198, 0.65)";
      for (var dm = 0; dm < dustMotes.length; dm++) {
        var mt = dustMotes[dm];
        c.beginPath();
        c.arc(mt.x * W + Math.sin(mt.ph) * 6, mt.y * H, mt.r, 0, TAU);
        c.fill();
      }

      /* 2. Wooden Workbench & Shelf */
      if (!isLand) {
        /* Portrait: full-width wooden bench + clay shelf below */
        var benchGrad = c.createLinearGradient(0, L.benchY - 8, 0, H);
        benchGrad.addColorStop(0, "#e5b27d");
        benchGrad.addColorStop(0.08, "#d49860");
        benchGrad.addColorStop(0.14, "#b97a43");
        benchGrad.addColorStop(1, "#9f6331");
        c.fillStyle = benchGrad;
        c.fillRect(0, L.benchY - 8, W, H - L.benchY + 8);

        /* Workbench top lip highlight */
        c.fillStyle = "rgba(255, 242, 220, 0.5)";
        c.fillRect(0, L.benchY - 8, W, 3);
      } else {
        /* Landscape: left workbench + right wooden studio cabinet shelf */
        var bGrad = c.createLinearGradient(0, L.benchY - 8, 0, H);
        bGrad.addColorStop(0, "#e5b27d");
        bGrad.addColorStop(0.25, "#c98b52");
        bGrad.addColorStop(1, "#a76a37");
        c.fillStyle = bGrad;
        c.fillRect(0, L.benchY - 8, L.shelfLeft - 4, H - L.benchY + 8);

        /* Right craft shelf cabinet */
        c.fillStyle = "#c98c54";
        rr(c, L.shelfLeft - 4, L.shelfTop - 16, W - L.shelfLeft + 16, H - L.shelfTop + 26, 20);
        c.fill();
        c.fillStyle = "#f2d8b8";
        rr(c, L.shelfLeft + 6, L.shelfTop - 6, W - L.shelfLeft - 14, H - L.shelfTop - 6, 14);
        c.fill();
        /* Middle wooden shelf plank */
        var midShelfY = (L.shelfSlots[0].y + L.shelfSlots[4].y) * 0.5 + 8;
        c.fillStyle = "#b97a43";
        rr(c, L.shelfLeft + 4, midShelfY, W - L.shelfLeft - 10, 10, 4);
        c.fill();
      }

      /* 3. Expanding Harmonic Sound-Wave Rings behind the tower */
      for (var r = 0; r < rings.length; r++) {
        var rg = rings[r];
        c.strokeStyle = rgba(rg.col, clamp(rg.life * 0.72, 0, 1));
        c.lineWidth = Math.max(2, rg.life * 7);
        c.beginPath();
        c.arc(rg.x, rg.y, rg.r, 0, TAU);
        c.stroke();
      }

      /* 4. Turned-Wood Spring Pedestal */
      var pedDrop = pedSquish * 9;
      c.save();
      c.translate(L.pedX, L.pedY + pedDrop);
      /* Pedestal shadow */
      c.fillStyle = "rgba(82, 42, 16, 0.25)";
      c.beginPath(); c.ellipse(0, 22 - pedDrop * 0.4, L.pedW * 0.62, 11, 0, 0, TAU); c.fill();
      /* Coiled brass spring under pedestal */
      c.strokeStyle = "#c98e2b";
      c.lineWidth = 4;
      c.lineCap = "round";
      var springH = Math.max(7, 16 - pedDrop * 0.75);
      c.beginPath();
      c.moveTo(-18, 6); c.lineTo(18, 6 + springH * 0.35);
      c.lineTo(-18, 6 + springH * 0.7); c.lineTo(18, 6 + springH);
      c.stroke();
      /* Pedestal wooden base */
      var pGrad = c.createLinearGradient(-L.pedW * 0.5, 0, L.pedW * 0.5, 0);
      pGrad.addColorStop(0, "#9c5928");
      pGrad.addColorStop(0.5, "#d89254");
      pGrad.addColorStop(1, "#8d4e21");
      c.fillStyle = pGrad;
      rr(c, -L.pedW * 0.52, -4, L.pedW * 1.04, 17, 8);
      c.fill();
      /* Cushioned cream felt top pad */
      c.fillStyle = "#fff4e0";
      c.strokeStyle = "#c8864c";
      c.lineWidth = 2;
      rr(c, -L.pedW * 0.46, -10, L.pedW * 0.92, 9, 4.5);
      c.fill(); c.stroke();
      c.restore();

      /* Soft drop-target halo when empty or dragging */
      if (stack.length === 0 || (drag && drag.kind === "shelf")) {
        var topIdx = stack.length;
        var tgt = stackPos(topIdx);
        c.save();
        c.strokeStyle = drag ? rgba(COL[drag.deg], 0.7) : "rgba(185, 122, 67, 0.38)";
        c.lineWidth = 3;
        c.setLineDash([7, 6]);
        c.beginPath();
        c.ellipse(tgt.x, tgt.y, L.unitR * 0.92, L.unitR * 0.76, 0, 0, TAU);
        c.stroke();
        c.setLineDash([]);
        c.restore();
      }

      /* 5. Glowing Harmonic Connection Arcs between stacked creatures */
      if (stack.length >= 2) {
        c.save();
        for (var h = 0; h < stack.length - 1; h++) {
          var pA = stackPos(h);
          var pB = stackPos(h + 1);
          var glow = Math.max(stack[h].sing, stack[h + 1].sing, 0.25);
          var side = h % 2 === 0 ? 1 : -1;
          c.strokeStyle = rgba(COL[stack[h + 1].deg], glow * 0.72);
          c.lineWidth = 3 + glow * 3;
          c.beginPath();
          c.moveTo(pA.x, pA.y);
          c.quadraticCurveTo(
            (pA.x + pB.x) * 0.5 + side * L.unitR * 1.45,
            (pA.y + pB.y) * 0.5,
            pB.x, pB.y
          );
          c.stroke();
        }
        c.restore();
      }

      /* 6. Stacked Clay Tower Creatures (bottom to top) */
      for (var s = 0; s < stack.length; s++) {
        var st = stack[s];
        var pos = stackPos(s);
        drawClayCreature(c, st.deg, pos.x, pos.y, L.unitR, {
          rot: pos.rot,
          squish: st.squish,
          sing: st.sing,
          blink: st.blinkT < 0,
          wave: Math.sin(swayAng * 5 + s) * 0.4,
          bob: beatBob * (1 + s * 0.14),
          noShadow: s > 0
        });
      }

      /* 7. Studio Action Buttons (Magic Chord & Timber!) */
      drawWoodButton(c, L.magicBtn.x, L.magicBtn.y, L.magicBtn.r, "★", "Chord", "#e29a38", magicPulse);
      drawWoodButton(c, L.toppleBtn.x, L.toppleBtn.y, L.toppleBtn.r, "↺", "Timber!", "#cf6746", topplePulse);

      /* 8. Shelf Slots & Sitting Clay Creatures */
      for (var slIdx = 0; slIdx < L.shelfSlots.length; slIdx++) {
        var sl = L.shelfSlots[slIdx];
        var inUse = isDegInUse(sl.deg);
        drawClayCreature(c, sl.deg, sl.x, sl.y, sl.r, {
          ghost: inUse,
          bob: inUse ? 0 : beatBob * 0.5
        });
      }

      /* 9. Tumbling 2D Physics Clay Creatures */
      for (var tb = 0; tb < tumblers.length; tb++) {
        var b = tumblers[tb];
        drawClayCreature(c, b.deg, b.x, b.y, b.r, {
          rot: b.rot,
          squish: b.squish,
          sing: b.sing,
          wave: 0.75
        });
      }

      /* 10. Flying Clay Creatures (parabolic arc) */
      for (var f = 0; f < flyers.length; f++) {
        var fl = flyers[f];
        var u = clamp(fl.t, 0, 1);
        var e = easeOutBack(u);
        var fx = lerp(fl.sx, fl.tx, u);
        var arcH = fl.to === "stack" ? 72 : 42;
        var fy = lerp(fl.sy, fl.ty, Math.min(1, e)) - Math.sin(u * Math.PI) * arcH;
        drawClayCreature(c, fl.deg, fx, fy, L.unitR, {
          rot: (1 - u) * (fl.tx > fl.sx ? 0.35 : -0.35),
          squish: -0.25 * Math.sin(u * Math.PI),
          sing: 0.85,
          wave: 0.7,
          noShadow: true
        });
      }

      /* 11. Currently Dragged Clay Creature */
      if (drag && drag.kind === "shelf") {
        drawClayCreature(c, drag.deg, drag.x, drag.y - 12, L.unitR * 1.12, {
          rot: 0.08,
          squish: -0.18,
          sing: 0.7,
          wave: 0.65,
          noShadow: true
        });
      }

      /* 12. Ceramic Chord Medallion Banner at Top */
      c.save();
      c.translate(L.badgeX, L.badgeY);
      var bsc = 1 + badgePulse * 0.09;
      c.scale(bsc, bsc);
      var pillW = chordInfo ? Math.min(W * 0.66, 224) : Math.min(W * 0.64, 210);
      var pillH = 40;
      c.fillStyle = "rgba(255, 250, 240, 0.92)";
      c.strokeStyle = chordInfo && (chordInfo.kind === "triad" || chordInfo.kind === "seventh" || chordInfo.kind === "rainbow")
        ? "#e8a825" : "rgba(182, 126, 76, 0.55)";
      c.lineWidth = chordInfo && chordInfo.kind !== "single" ? 3 : 2;
      rr(c, -pillW / 2, -pillH / 2, pillW, pillH, 20);
      c.fill(); c.stroke();

      c.textAlign = "center";
      c.textBaseline = "middle";
      if (!chordInfo) {
        c.fillStyle = "#8a532c";
        c.font = "800 15px " + FONT;
        c.fillText("Stack friends to harmonize!", 0, 1);
      } else {
        var titleStr = chordInfo.kind === "triad" || chordInfo.kind === "seventh"
          ? "★ " + chordInfo.name + "   " + chordInfo.label
          : chordInfo.name + " · " + chordInfo.label;
        if (chordInfo.kind === "single") titleStr = "Note " + chordInfo.label + " — add more!";
        c.fillStyle = "#5c2f14";
        c.font = "800 15px " + FONT;
        c.fillText(titleStr, 0, 1);
      }
      c.restore();

      /* 13. Confetti Stars & Clay Dust Particles */
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        c.globalAlpha = clamp(pt.life, 0, 1);
        c.fillStyle = pt.col;
        if (pt.star) {
          drawStar(pt.x, pt.y, pt.r * 1.45, pt.rot);
        } else {
          c.beginPath(); c.arc(pt.x, pt.y, pt.r, 0, TAU); c.fill();
        }
      }
      c.globalAlpha = 1;
    }

    function loop(now) {
      if (!running) return;
      var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;
      running = true;
      lastT = 0;
      computeLayout();
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
      raf = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    }

    function reset() {
      stack = [];
      flyers = [];
      tumblers = [];
      rings = [];
      particles = [];
      magicQueue = [];
      chordInfo = null;
      swayAng = 0;
      swayVel = 0;
      pedSquish = 0;
      pedVel = 0;
      towerHopY = 0;
      towerHopV = 0;
      autoToppleTimer = 0;
      drag = null;
      computeLayout();
    }

    function state() {
      return {
        stack: stack.map(function (s) { return s.deg; }),
        chord: chordInfo,
        discoveries: discoveries,
        topples: topples,
        flying: flyers.length,
        tumbling: tumblers.length,
        isLand: isLand,
        shelfPoints: (L.shelfSlots || []).map(function (s) { return { deg: s.deg, x: Math.round(s.x), y: Math.round(s.y) }; }),
        magicPoint: L.magicBtn ? { x: Math.round(L.magicBtn.x), y: Math.round(L.magicBtn.y) } : null,
        topplePoint: L.toppleBtn ? { x: Math.round(L.toppleBtn.x), y: Math.round(L.toppleBtn.y) } : null,
        pedestalPoint: { x: Math.round(L.pedX || 0), y: Math.round(L.pedY || 0) }
      };
    }

    return {
      start: start,
      stop: stop,
      reset: reset,
      stackToggle: stackToggle,
      magicChord: magicChord,
      topple: topple,
      singTower: singTower,
      state: state
    };
  }

  window.ClayTower = { create: create, preview: preview };
})();
