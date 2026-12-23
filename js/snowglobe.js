/* ===== Snowglobe Village (40th mode, v8j) =====
   A shakeable crystal glass snowglobe on a carved mahogany & brass base enclosing a miniature
   isometric alpine village of 7 glowing cottages (1-7 = C4..B4) around a frozen skating pond.
   - Tap any cottage: lights its golden windows, pops out its bundled-up winter animal villager,
     puffs a chimney smoke ring, drapes glowing roof-to-roof string-light garlands across its
     harmonizing partner cottages, and sings jj's real C4..B4 recordings together!
   - Swipe/shake the glass dome (or tap Shake!): physically tilts & wobbles the entire snowglobe,
     erupts a 3D swirling snowstorm vortex, and lands 4 Golden Star-Flakes onto the roofs to
     perform a lush winter chord progression.
   - Tap the frozen pond: Milo the Skating Bear glides a sparkling figure-8 and rings the full chord.
   - Harmony styles: Triad (3-note), Jazz 7th (4-note), or Choir (free-build up to 4 cottages).
   - Wind-Up Brass Key on the base: Play/Stop 4 brand-new public-domain songs (melody + chords,
     silent beat, zero overlap with any earlier mode):
       1. Jolly Old Saint Nicholas (1865)
       2. Up on the Housetop (Benjamin Hanby, 1864)
       3. Hush, Little Baby (Traditional American, 1800s)
       4. Alouette (Traditional French-Canadian, 1879)
   Audio: ONLY jj's real C4..B4 recordings via callbacks; zero synthesized notes. */
(function () {
  "use strict";

  const COLORS = ["#ff6b6b", "#ff9f43", "#ffd93d", "#6bcb77", "#4d96ff", "#845ef7", "#f06595"];
  const ROOFS  = ["#c93b3b", "#cc6b1d", "#c79a16", "#378c47", "#2b67c4", "#5c3cc4", "#bd3566"];
  const WALLS  = ["#fff0e8", "#fff4e4", "#fffbe4", "#eefbe9", "#eaf3ff", "#f3edff", "#ffedf4"];
  const VILLAGERS = [
    { name: "Pip",   kind: "penguin",  scarf: "#ffd93d" },
    { name: "Rudy",  kind: "reindeer", scarf: "#ff6b6b" },
    { name: "Mochi", kind: "bear",     scarf: "#4d96ff" },
    { name: "Fifi",  kind: "fox",      scarf: "#ff9f43" },
    { name: "Ollie", kind: "owl",      scarf: "#f06595" },
    { name: "Bibi",  kind: "bunny",    scarf: "#6bcb77" },
    { name: "Rosie", kind: "robin",    scarf: "#845ef7" }
  ];

  const CHORDS = {
    C:     { name: "C",     degs: [0, 2, 4] },
    Dm:    { name: "Dm",    degs: [1, 3, 5] },
    Em:    { name: "Em",    degs: [2, 4, 6] },
    F:     { name: "F",     degs: [3, 5, 0] },
    G:     { name: "G",     degs: [4, 6, 1] },
    Am:    { name: "Am",    degs: [5, 0, 2] },
    Bdim:  { name: "Bdim",  degs: [6, 1, 3] },
    Cmaj7: { name: "Cmaj7", degs: [0, 2, 4, 6] },
    Dm7:   { name: "Dm7",   degs: [1, 3, 5, 0] },
    Em7:   { name: "Em7",   degs: [2, 4, 6, 1] },
    Fmaj7: { name: "Fmaj7", degs: [3, 5, 0, 2] },
    G7:    { name: "G7",    degs: [4, 6, 1, 3] },
    Am7:   { name: "Am7",   degs: [5, 0, 2, 4] },
    Bm7b5: { name: "Bm7♭5", degs: [6, 1, 3, 5] }
  };

  const TRIAD_BY_DEG  = ["C", "Dm", "Em", "F", "G", "Am", "Bdim"];
  const SEVENTH_BY_DEG = ["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7b5"];

  const SHAKE_PROGS = [
    ["C", "Am", "F", "G7"],
    ["Cmaj7", "Am7", "Dm7", "G7"],
    ["F", "C", "Dm", "G7"],
    ["Am7", "Fmaj7", "Cmaj7", "G7"]
  ];

  const SONGS = [
    {
      id: "nicholas",
      title: "Jolly Old St. Nicholas",
      by: "Traditional, 1865",
      bpm: 116,
      steps: [
        { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },
        { d: 1, b: 1, ch: "G" },  { d: 1, b: 1, ch: "G" },  { d: 1, b: 2, ch: "G" },
        { d: 0, b: 1, ch: "Am" }, { d: 0, b: 1, ch: "Am" }, { d: 0, b: 1, ch: "Am" }, { d: 0, b: 1, ch: "Am" },
        { d: 2, b: 4, ch: "C" },
        { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },
        { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 2, ch: "C" },
        { d: 1, b: 1, ch: "G7" }, { d: 0, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" }, { d: 2, b: 1, ch: "G7" },
        { d: 4, b: 4, ch: "G" },
        { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },
        { d: 1, b: 1, ch: "G" },  { d: 1, b: 1, ch: "G" },  { d: 1, b: 2, ch: "G" },
        { d: 0, b: 1, ch: "Am" }, { d: 0, b: 1, ch: "Am" }, { d: 0, b: 1, ch: "Am" }, { d: 0, b: 1, ch: "Am" },
        { d: 2, b: 4, ch: "C" },
        { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },
        { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 2, ch: "C" },
        { d: 1, b: 1, ch: "G7" }, { d: 0, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" }, { d: 2, b: 1, ch: "G7" },
        { d: 0, b: 4, ch: "C" }
      ]
    },
    {
      id: "housetop",
      title: "Up on the Housetop",
      by: "Benjamin Hanby, 1864",
      bpm: 122,
      steps: [
        { d: 4, b: 1, ch: "C" },  { d: 4, b: 0.5, ch: "C" }, { d: 5, b: 0.5, ch: "C" }, { d: 4, b: 1, ch: "C" }, { d: 2, b: 1, ch: "C" },
        { d: 0, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },   { d: 4, b: 2, ch: "C" },
        { d: 5, b: 1, ch: "F" },  { d: 5, b: 1, ch: "F" },   { d: 4, b: 1, ch: "C" },   { d: 2, b: 1, ch: "C" },
        { d: 1, b: 1, ch: "G" },  { d: 4, b: 1, ch: "G" },   { d: 4, b: 2, ch: "G" },
        { d: 4, b: 1, ch: "C" },  { d: 4, b: 0.5, ch: "C" }, { d: 5, b: 0.5, ch: "C" }, { d: 4, b: 1, ch: "C" }, { d: 2, b: 1, ch: "C" },
        { d: 0, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },   { d: 4, b: 2, ch: "C" },
        { d: 5, b: 1, ch: "F" },  { d: 5, b: 1, ch: "F" },   { d: 4, b: 1, ch: "C" },   { d: 2, b: 1, ch: "C" },
        { d: 1, b: 1, ch: "G7" }, { d: 0, b: 3, ch: "C" },
        { d: 3, b: 1, ch: "F" },  { d: 3, b: 1, ch: "F" },   { d: 3, b: 2, ch: "F" },
        { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },   { d: 2, b: 2, ch: "C" },
        { d: 1, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" },  { d: 1, b: 2, ch: "G7" },
        { d: 0, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },   { d: 4, b: 2, ch: "C" },
        { d: 4, b: 1, ch: "C" },  { d: 4, b: 0.5, ch: "C" }, { d: 5, b: 0.5, ch: "C" }, { d: 4, b: 1, ch: "C" }, { d: 2, b: 1, ch: "C" },
        { d: 5, b: 1, ch: "F" },  { d: 4, b: 1, ch: "C" },   { d: 1, b: 1, ch: "G7" },  { d: 0, b: 3, ch: "C" }
      ]
    },
    {
      id: "hushbaby",
      title: "Hush, Little Baby",
      by: "Traditional Lullaby, 1800s",
      bpm: 98,
      steps: [
        { d: 4, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },
        { d: 3, b: 1, ch: "C" },  { d: 4, b: 1, ch: "C" },  { d: 2, b: 2, ch: "C" },
        { d: 3, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" },
        { d: 2, b: 1, ch: "G7" }, { d: 3, b: 1, ch: "G7" }, { d: 1, b: 2, ch: "G7" },
        { d: 4, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },  { d: 2, b: 1, ch: "C" },
        { d: 3, b: 1, ch: "C" },  { d: 4, b: 1, ch: "C" },  { d: 2, b: 2, ch: "C" },
        { d: 3, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" }, { d: 1, b: 1, ch: "G7" }, { d: 2, b: 1, ch: "G7" },
        { d: 1, b: 1, ch: "G7" }, { d: 0, b: 3, ch: "C" }
      ]
    },
    {
      id: "alouette",
      title: "Alouette",
      by: "French-Canadian Folk, 1879",
      bpm: 114,
      steps: [
        { d: 3, b: 1.5, ch: "F" }, { d: 4, b: 0.5, ch: "F" }, { d: 5, b: 1, ch: "F" },   { d: 5, b: 1, ch: "F" },
        { d: 4, b: 0.5, ch: "C" }, { d: 3, b: 0.5, ch: "C" }, { d: 4, b: 0.5, ch: "C" }, { d: 5, b: 0.5, ch: "C" },
        { d: 3, b: 1, ch: "F" },   { d: 0, b: 1, ch: "C" },
        { d: 3, b: 1.5, ch: "F" }, { d: 4, b: 0.5, ch: "F" }, { d: 5, b: 1, ch: "F" },   { d: 5, b: 1, ch: "F" },
        { d: 4, b: 0.5, ch: "C" }, { d: 3, b: 0.5, ch: "C" }, { d: 4, b: 0.5, ch: "C" }, { d: 5, b: 0.5, ch: "C" },
        { d: 3, b: 2, ch: "F" },
        { d: 3, b: 0.5, ch: "F" }, { d: 3, b: 0.5, ch: "F" }, { d: 3, b: 0.5, ch: "F" }, { d: 3, b: 0.5, ch: "F" },
        { d: 3, b: 1, ch: "F" },   { d: 4, b: 1, ch: "C" },   { d: 5, b: 1, ch: "F" },   { d: 5, b: 1, ch: "F" },
        { d: 5, b: 0.5, ch: "F" }, { d: 4, b: 0.5, ch: "C" }, { d: 3, b: 1, ch: "F" },
        { d: 5, b: 0.5, ch: "F" }, { d: 4, b: 0.5, ch: "C" }, { d: 3, b: 1, ch: "F" },
        { d: 3, b: 0.5, ch: "F" }, { d: 4, b: 0.5, ch: "C" }, { d: 5, b: 1, ch: "F" },
        { d: 4, b: 0.5, ch: "C" }, { d: 3, b: 0.5, ch: "C" }, { d: 0, b: 1, ch: "C" },   { d: 3, b: 2, ch: "F" }
      ]
    }
  ];

  /* Organic miniature alpine village positions inside the glass dome (normalized -1..1 from globe center) */
  const COTTAGE_LAYOUT = [
    { nx: -0.58, ny: -0.08, s: 0.88 }, /* 1: C4 back-left */
    { nx: -0.66, ny:  0.27, s: 0.96 }, /* 2: D4 mid-left */
    { nx: -0.34, ny:  0.52, s: 1.04 }, /* 3: E4 front-left */
    { nx:  0.00, ny: -0.26, s: 0.90 }, /* 4: F4 top-center hill */
    { nx:  0.34, ny:  0.52, s: 1.04 }, /* 5: G4 front-right */
    { nx:  0.66, ny:  0.27, s: 0.96 }, /* 6: A4 mid-right */
    { nx:  0.58, ny: -0.08, s: 0.88 }  /* 7: B4 back-right */
  ];

  const SKIES = [
    { id: "starlight", label: "Starlight", top: "#081229", mid: "#132952", low: "#213f73", domeTop: "#122952", domeLow: "#264e85" },
    { id: "aurora",    label: "Aurora",    top: "#071a24", mid: "#0f3848", low: "#1f5363", domeTop: "#0e3142", domeLow: "#256670" },
    { id: "dawn",      label: "Dawn",      top: "#242854", mid: "#5c4a78", low: "#c9857d", domeTop: "#3d3f75", domeLow: "#8a6d99" }
  ];

  function uniqSorted(arr) {
    const seen = {};
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (v >= 0 && v <= 6 && !seen[v]) { seen[v] = true; out.push(v); }
    }
    return out.sort((a, b) => a - b);
  }

  function detectChord(degs) {
    const key = uniqSorted(degs).join(",");
    for (const k in CHORDS) {
      if (uniqSorted(CHORDS[k].degs).join(",") === key) {
        return { name: CHORDS[k].name, degs: CHORDS[k].degs.slice(), exact: true };
      }
    }
    const u = uniqSorted(degs);
    if (u.length === 2) {
      const diff = (u[1] - u[0] + 7) % 7;
      const iv = ["Unison", "2nd", "3rd", "4th", "5th", "6th", "7th"][diff] || "Harmony";
      return { name: iv, degs: u, exact: false };
    }
    if (u.length === 1) return { name: "Note " + (u[0] + 1), degs: u, exact: false };
    return { name: "Village Choir", degs: u, exact: false };
  }

  function plaqueLabel(name, degs) {
    if (!degs || !degs.length) return "Tap a cottage or Shake!";
    const nums = degs.map((d) => String(d + 1)).join("-");
    return name + "  ·  " + nums;
  }

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawVillager(ctx, x, y, scale, v, bounce) {
    ctx.save();
    ctx.translate(x, y - bounce * 9 * scale);
    ctx.scale(scale, scale);
    /* tiny shadow */
    ctx.fillStyle = "rgba(18, 30, 56, 0.25)";
    ctx.beginPath(); ctx.ellipse(0, 14, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();

    /* body + head by animal kind */
    if (v.kind === "penguin") {
      ctx.fillStyle = "#223047";
      ctx.beginPath(); ctx.ellipse(0, 4, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(0, 6, 5.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff9f43";
      ctx.beginPath(); ctx.moveTo(-3, -1); ctx.lineTo(3, -1); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    } else if (v.kind === "reindeer") {
      ctx.fillStyle = "#9c6234";
      ctx.beginPath(); ctx.ellipse(0, 4, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#6e401d"; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(-8, -12); ctx.moveTo(4, -5); ctx.lineTo(8, -12); ctx.stroke();
      ctx.fillStyle = "#ff4d4d";
      ctx.beginPath(); ctx.arc(0, 2, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (v.kind === "bear") {
      ctx.fillStyle = "#f4f7fb";
      ctx.beginPath(); ctx.arc(-6, -5, 3.5, 0, Math.PI * 2); ctx.arc(6, -5, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 10.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.beginPath(); ctx.arc(0, 1.5, 2, 0, Math.PI * 2); ctx.fill();
    } else if (v.kind === "fox") {
      ctx.fillStyle = "#eb7a34";
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-6, -11); ctx.lineTo(-1, -4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, -2); ctx.lineTo(6, -11); ctx.lineTo(1, -4); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 4, 9.5, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff5eb";
      ctx.beginPath(); ctx.ellipse(0, 7, 6, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (v.kind === "owl") {
      ctx.fillStyle = "#e2ebf5";
      ctx.beginPath(); ctx.ellipse(0, 4, 9.5, 10.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c4d4e6";
      ctx.beginPath(); ctx.arc(-3.5, -1, 3.5, 0, Math.PI * 2); ctx.arc(3.5, -1, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.moveTo(-2, 1); ctx.lineTo(2, 1); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    } else if (v.kind === "bunny") {
      ctx.fillStyle = "#f8f4ff";
      ctx.beginPath(); ctx.ellipse(-4, -10, 2.8, 7, -0.15, 0, Math.PI * 2); ctx.ellipse(4, -10, 2.8, 7, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 4, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath(); ctx.arc(0, 2, 1.8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#d94668";
      ctx.beginPath(); ctx.ellipse(0, 4, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe0b5";
      ctx.beginPath(); ctx.ellipse(0, 7, 6, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.moveTo(-2.5, 0); ctx.lineTo(2.5, 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    }

    /* eyes */
    ctx.fillStyle = "#162033";
    ctx.beginPath(); ctx.arc(-3.2, -2, 1.4, 0, Math.PI * 2); ctx.arc(3.2, -2, 1.4, 0, Math.PI * 2); ctx.fill();
    /* cozy scarf */
    ctx.fillStyle = v.scarf;
    rr(ctx, -8, 4.5, 16, 4.2, 2); ctx.fill();
    ctx.restore();
  }

  function create(canvas, hooks) {
    const ctx = canvas.getContext("2d");
    const cb = hooks || {};

    let W = 800, H = 600, dpr = 1;
    let running = false, raf = 0, lastT = 0, now = 0;

    /* Globe geometry */
    let gx = 400, gy = 270, gr = 200;
    let baseRect = { x: 200, y: 440, w: 400, h: 120 };
    let pond = { x: 400, y: 315, rx: 68, ry: 28 };
    let cottages = [];
    let buttons = [];

    /* Physics & visual state */
    let tilt = 0, tiltV = 0;
    let skyIdx = 0;
    let harmMode = "triad"; /* "triad" | "jazz" | "choir" */
    let lit = [0, 2, 4];
    let chordLabel = "C  ·  1-3-5";
    let activeChordDegs = [0, 2, 4];
    let choirLit = [];
    let flash = [0, 0, 0, 0, 0, 0, 0];
    let popOut = [0, 0, 0, 0, 0, 0, 0];
    let melodyDeg = -1;
    let melodyGlow = 0;

    /* Snow particles inside the dome (normalized coords) */
    const flakes = [];
    for (let i = 0; i < 110; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * 0.94;
      flakes.push({
        x: Math.cos(a) * rad,
        y: Math.sin(a) * rad,
        z: 0.35 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.08,
        vy: 0.06 + Math.random() * 0.14,
        r: 1.4 + Math.random() * 2.8,
        ph: Math.random() * Math.PI * 2
      });
    }

    /* Ambient background stars outside window */
    const bgStars = [];
    for (let i = 0; i < 42; i++) {
      bgStars.push({
        x: Math.random(), y: Math.random() * 0.72,
        r: 0.8 + Math.random() * 1.8, ph: Math.random() * Math.PI * 2
      });
    }

    let smokeRings = [];
    let starFlakes = []; /* golden falling star-flakes during Shake or Song */
    let sparkles = [];
    let shakeProgIdx = 0;
    let shakeTimers = [];

    /* Milo the Skating Bear on the frozen pond */
    const milo = { active: false, t: 0, dur: 2.2, trail: [] };

    /* Wind-up song state */
    const song = {
      idx: 0,
      playing: false,
      step: 0,
      done: false,
      timer: 0,
      keyAngle: 0,
      chordNow: ""
    };

    /* Drag / swipe-to-shake tracking */
    const drag = { active: false, id: -1, x0: 0, y0: 0, lastX: 0, moved: 0, shaken: false };

    function clearShakeTimers() {
      for (let i = 0; i < shakeTimers.length; i++) clearTimeout(shakeTimers[i]);
      shakeTimers = [];
    }

    function stopSong(silent) {
      if (song.timer) { clearTimeout(song.timer); song.timer = 0; }
      song.playing = false;
      melodyDeg = -1;
      if (!silent && cb.onStop) cb.onStop();
    }

    function layout() {
      const padTop = 18;
      const baseH = Math.max(118, Math.min(148, H * 0.24));
      const availH = H - baseH - padTop;
      gr = Math.max(115, Math.min(W * 0.44, availH * 0.50, 275));
      gx = W * 0.5;
      gy = padTop + gr + Math.max(4, (availH - gr * 2) * 0.42);

      const bw = Math.min(W - 24, Math.max(gr * 1.92, 340), 660);
      baseRect = {
        x: gx - bw * 0.5,
        y: gy + gr * 0.78,
        w: bw,
        h: Math.min(H - (gy + gr * 0.78) - 10, baseH)
      };
      if (baseRect.h < 104) {
        const lift = 104 - baseRect.h;
        gy = Math.max(padTop + gr, gy - lift);
        baseRect.y = gy + gr * 0.78;
        baseRect.h = Math.min(H - baseRect.y - 8, 126);
      }

      pond = { x: gx, y: gy + gr * 0.22, rx: gr * 0.26, ry: gr * 0.11 };

      cottages = COTTAGE_LAYOUT.map((c, i) => {
        const sc = (gr / 220) * c.s;
        return {
          deg: i,
          x: gx + c.nx * gr,
          y: gy + c.ny * gr,
          w: 62 * sc,
          h: 54 * sc,
          sc: sc,
          hitR: Math.max(36, 44 * sc)
        };
      });

      /* Build tactile brass & wood buttons on the mahogany base */
      const bx = baseRect.x + 14;
      const bwIn = baseRect.w - 28;
      const row2Y = baseRect.y + Math.max(42, baseRect.h * 0.44);
      const row2H = Math.max(42, Math.min(54, baseRect.h - (row2Y - baseRect.y) - 10));
      const gap = 8;

      const wShake = bwIn * 0.20;
      const wHarm  = bwIn * 0.24;
      const wPlay  = bwIn * 0.22;
      const wSong  = bwIn - wShake - wHarm - wPlay - gap * 3;

      buttons = [
        { id: "shake", x: bx, y: row2Y, w: wShake, h: row2H, label: "Shake!" },
        { id: "harm",  x: bx + wShake + gap, y: row2Y, w: wHarm, h: row2H, label: harmMode === "triad" ? "Triad" : harmMode === "jazz" ? "Jazz 7th" : "Choir" },
        { id: "play",  x: bx + wShake + wHarm + gap * 2, y: row2Y, w: wPlay, h: row2H, label: song.playing ? "Stop" : "Play" },
        { id: "song",  x: bx + wShake + wHarm + wPlay + gap * 3, y: row2Y, w: wSong, h: row2H, label: SONGS[song.idx].title },
        { id: "sky",   x: W - 64, y: 16, w: 48, h: 48, label: "Sky" }
      ];
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || window.innerWidth || 800;
      H = canvas.clientHeight || window.innerHeight || 600;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout();
    }

    function puffSmoke(deg) {
      const c = cottages[deg];
      if (!c) return;
      smokeRings.push({
        x: c.x + c.w * 0.24,
        y: c.y - c.h * 0.82,
        r: 4 * c.sc,
        a: 0.9,
        col: COLORS[deg]
      });
    }

    function burstSparkles(x, y, col, n) {
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const sp = 28 + Math.random() * 75;
        sparkles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18,
          r: 2.2 + Math.random() * 3, col, life: 1
        });
      }
    }

    function ringChord(degs, name, kind, source, melDeg) {
      const list = uniqSorted(degs);
      activeChordDegs = degs.slice();
      lit = list.slice();
      chordLabel = plaqueLabel(name, degs);
      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        flash[d] = 1;
        popOut[d] = 1;
        puffSmoke(d);
        if (cottages[d]) burstSparkles(cottages[d].x, cottages[d].y - cottages[d].h * 0.2, COLORS[d], 7);
      }
      if (typeof melDeg === "number" && melDeg >= 0 && melDeg <= 6) {
        melodyDeg = melDeg;
        melodyGlow = 1;
        if (cottages[melDeg]) {
          starFlakes.push({
            x: cottages[melDeg].x,
            y: gy - gr * 0.72,
            tx: cottages[melDeg].x,
            ty: cottages[melDeg].y - cottages[melDeg].h * 0.45,
            t: 0, dur: 0.32, col: COLORS[melDeg]
          });
        }
      }
      if (list.length === 1 && cb.onNote) {
        cb.onNote(list[0], { source: source || harmMode });
      } else if (list.length >= 2 && cb.onChord) {
        cb.onChord(list, { name, kind: kind || (list.length === 4 ? "seventh" : "triad"), source: source || harmMode, melody: melDeg });
      }
    }

    function tapCottage(deg) {
      if (!(deg >= 0 && deg <= 6)) return;
      clearShakeTimers();
      if (song.playing) {
        /* While a song is playing, tapping any cottage advances the song immediately! */
        advanceSongStep(false);
        return;
      }
      if (harmMode === "choir") {
        const idx = choirLit.indexOf(deg);
        if (idx >= 0) {
          choirLit.splice(idx, 1);
          if (choirLit.length === 0) {
            lit = [];
            activeChordDegs = [];
            chordLabel = "Tap cottages to build a choir!";
            if (cb.onStop) cb.onStop();
            return;
          }
        } else {
          choirLit.push(deg);
          if (choirLit.length > 4) choirLit.shift();
        }
        const det = detectChord(choirLit);
        ringChord(det.degs, det.name, det.degs.length === 4 ? "seventh" : det.degs.length === 3 ? "triad" : "interval", "choir");
        return;
      }
      const key = harmMode === "jazz" ? SEVENTH_BY_DEG[deg] : TRIAD_BY_DEG[deg];
      const ch = CHORDS[key];
      ringChord(ch.degs, ch.name, harmMode === "jazz" ? "seventh" : "triad", harmMode, deg);
    }

    function tapPond() {
      milo.active = true;
      milo.t = 0;
      milo.trail = [];
      const degs = activeChordDegs.length >= 2 ? activeChordDegs : CHORDS.C.degs;
      const det = detectChord(degs);
      ringChord(det.degs, det.name, det.degs.length === 4 ? "seventh" : "triad", "pond");
      burstSparkles(pond.x, pond.y, "#bfe9ff", 14);
    }

    function shakeGlobe(dir) {
      stopSong(true);
      clearShakeTimers();
      tiltV += (dir || 1) * 5.2;
      /* Swirl all snowflakes! */
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const a = Math.atan2(f.y, f.x) + Math.PI * 0.5;
        const kick = 0.65 + Math.random() * 0.9;
        f.vx += Math.cos(a) * kick + (Math.random() - 0.5) * 0.5;
        f.vy += Math.sin(a) * kick - 0.45;
      }
      const prog = SHAKE_PROGS[shakeProgIdx % SHAKE_PROGS.length];
      shakeProgIdx++;
      prog.forEach((ckey, stepIdx) => {
        const tid = setTimeout(() => {
          if (!running) return;
          const ch = CHORDS[ckey];
          if (!ch) return;
          ringChord(ch.degs, ch.name, ch.degs.length === 4 ? "seventh" : "triad", "shake", ch.degs[0]);
        }, stepIdx * 780);
        shakeTimers.push(tid);
      });
    }

    function advanceSongStep(auto) {
      const s = SONGS[song.idx];
      if (!s) return;
      if (song.step >= s.steps.length) {
        song.step = 0;
        song.done = false;
      }
      const st = s.steps[song.step];
      const ch = CHORDS[st.ch] || CHORDS.C;
      song.chordNow = ch.name;
      const union = uniqSorted(ch.degs.concat([st.d]));
      ringChord(union, ch.name + " · " + s.title, "song", auto ? "song-play" : "song-step", st.d);
      song.step++;
      if (song.step >= s.steps.length) {
        song.done = true;
        if (auto) {
          song.timer = setTimeout(() => {
            song.playing = false;
            song.step = 0;
            melodyDeg = -1;
            layout();
          }, (60 / s.bpm) * st.b * 1000 + 350);
        }
        return;
      }
      if (auto && song.playing) {
        const ms = Math.max(160, (60 / s.bpm) * st.b * 1000);
        song.timer = setTimeout(() => {
          if (running && song.playing) advanceSongStep(true);
        }, ms);
      }
    }

    function togglePlay() {
      clearShakeTimers();
      if (song.playing) {
        stopSong(false);
        layout();
        return;
      }
      song.playing = true;
      if (song.done || song.step >= SONGS[song.idx].steps.length) {
        song.step = 0;
        song.done = false;
      }
      layout();
      advanceSongStep(true);
    }

    function nextSong() {
      const wasPlaying = song.playing;
      stopSong(true);
      song.idx = (song.idx + 1) % SONGS.length;
      song.step = 0;
      song.done = false;
      layout();
      if (wasPlaying) togglePlay();
      else {
        const s = SONGS[song.idx];
        const first = s.steps[0];
        const ch = CHORDS[first.ch] || CHORDS.C;
        ringChord(uniqSorted(ch.degs.concat([first.d])), ch.name + " · " + s.title, "song", "song-pick", first.d);
      }
    }

    function setHarmMode(m) {
      if (m !== "triad" && m !== "jazz" && m !== "choir") return;
      harmMode = m;
      choirLit = [];
      layout();
    }

    function cycleHarmMode() {
      setHarmMode(harmMode === "triad" ? "jazz" : harmMode === "jazz" ? "choir" : "triad");
      const ch = harmMode === "jazz" ? CHORDS.Cmaj7 : CHORDS.C;
      ringChord(ch.degs, ch.name, harmMode === "jazz" ? "seventh" : "triad", "mode");
    }

    function cycleSky() {
      skyIdx = (skyIdx + 1) % SKIES.length;
    }

    function hitButton(x, y) {
      for (let i = 0; i < buttons.length; i++) {
        const b = buttons[i];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
      }
      return null;
    }

    function handleTap(x, y) {
      const bid = hitButton(x, y);
      if (bid === "shake") { shakeGlobe(Math.random() < 0.5 ? 1 : -1); return; }
      if (bid === "harm")  { cycleHarmMode(); return; }
      if (bid === "play")  { togglePlay(); return; }
      if (bid === "song")  { nextSong(); return; }
      if (bid === "sky")   { cycleSky(); return; }

      /* Check cottages first (generous toddler hit radius) */
      let best = -1, bestD = 1e9;
      for (let i = 0; i < cottages.length; i++) {
        const c = cottages[i];
        const d = Math.hypot(x - c.x, y - (c.y - c.h * 0.12));
        if (d <= c.hitR && d < bestD) { best = i; bestD = d; }
      }
      if (best >= 0) { tapCottage(best); return; }

      /* Check frozen skating pond */
      const pd = Math.hypot((x - pond.x) / pond.rx, (y - pond.y) / pond.ry);
      if (pd <= 1.25) { tapPond(); return; }

      /* Tap anywhere inside glass dome: snap to nearest cottage so toddler taps always reward! */
      if (Math.hypot(x - gx, y - gy) <= gr * 1.04) {
        let near = 0, nearD = 1e9;
        for (let i = 0; i < cottages.length; i++) {
          const d = Math.hypot(x - cottages[i].x, y - cottages[i].y);
          if (d < nearD) { near = i; nearD = d; }
        }
        tapCottage(near);
      }
    }

    function onPointerDown(e) {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (hitButton(x, y)) { handleTap(x, y); return; }
      drag.active = true;
      drag.id = e.pointerId;
      drag.x0 = x; drag.y0 = y; drag.lastX = x;
      drag.moved = 0; drag.shaken = false;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }

    function onPointerMove(e) {
      if (!drag.active || e.pointerId !== drag.id) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const dx = x - drag.lastX;
      drag.lastX = x;
      drag.moved += Math.hypot(x - drag.x0, y - drag.y0) > 12 ? Math.abs(dx) : 0;
      if (Math.hypot(x - gx, y - gy) <= gr * 1.15) {
        tiltV += dx * 0.015;
        if (!drag.shaken && drag.moved > 52) {
          drag.shaken = true;
          shakeGlobe(dx >= 0 ? 1 : -1);
        }
      }
    }

    function onPointerUp(e) {
      if (!drag.active || e.pointerId !== drag.id) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const wasShaken = drag.shaken;
      drag.active = false; drag.id = -1;
      if (!wasShaken) handleTap(x, y);
    }

    function update(dt) {
      now += dt;
      /* Spring-damped snowglobe wobble */
      const k = 38, damp = 5.2;
      tiltV += (-k * tilt - damp * tiltV) * dt;
      tilt += tiltV * dt;
      if (Math.abs(tilt) > 0.24) { tilt = Math.sign(tilt) * 0.24; tiltV *= -0.4; }

      if (song.playing) song.keyAngle += dt * 3.4;

      for (let i = 0; i < 7; i++) {
        flash[i] = Math.max(0, flash[i] - dt * 1.4);
        popOut[i] = Math.max(0, popOut[i] - dt * 0.55);
      }
      melodyGlow = Math.max(0, melodyGlow - dt * 1.5);

      /* Update snow particles */
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.vx *= Math.pow(0.28, dt);
        f.vy += (0.12 * f.z - f.vy) * Math.min(1, dt * 2.2);
        f.x += (f.vx + Math.sin(now * 1.3 + f.ph) * 0.035) * dt;
        f.y += f.vy * dt;
        const rad = Math.hypot(f.x, f.y);
        if (f.y > 0.86 || rad > 0.96) {
          const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
          f.x = Math.cos(a) * (0.2 + Math.random() * 0.72);
          f.y = -Math.sqrt(Math.max(0.05, 0.9 - f.x * f.x)) * (0.65 + Math.random() * 0.3);
          f.vx = (Math.random() - 0.5) * 0.05;
          f.vy = 0.07 + Math.random() * 0.12;
        }
      }

      /* Update chimney smoke rings */
      for (let i = smokeRings.length - 1; i >= 0; i--) {
        const s = smokeRings[i];
        s.y -= 26 * dt;
        s.r += 11 * dt;
        s.a -= 0.75 * dt;
        if (s.a <= 0) smokeRings.splice(i, 1);
      }

      /* Update falling golden star-flakes */
      for (let i = starFlakes.length - 1; i >= 0; i--) {
        const sf = starFlakes[i];
        sf.t += dt / sf.dur;
        if (sf.t >= 1) {
          burstSparkles(sf.tx, sf.ty, sf.col, 8);
          starFlakes.splice(i, 1);
        }
      }

      /* Update sparkles */
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i];
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vy += 90 * dt;
        p.life -= dt * 1.45;
        if (p.life <= 0) sparkles.splice(i, 1);
      }

      /* Update Milo the Skating Bear */
      if (milo.active) {
        milo.t += dt;
        const p = Math.min(1, milo.t / milo.dur);
        const ang = p * Math.PI * 2;
        const mx = pond.x + Math.sin(ang) * pond.rx * 0.66;
        const my = pond.y + Math.sin(ang * 2) * pond.ry * 0.48;
        milo.trail.push({ x: mx, y: my, a: 1 });
        if (milo.trail.length > 26) milo.trail.shift();
        if (p >= 1) milo.active = false;
      }
      for (let i = milo.trail.length - 1; i >= 0; i--) {
        milo.trail[i].a -= dt * 0.9;
        if (milo.trail[i].a <= 0) milo.trail.splice(i, 1);
      }
    }

    function drawCottage(c) {
      const i = c.deg;
      const isLit = lit.indexOf(i) >= 0;
      const fl = flash[i];
      const sc = c.sc;
      const w = c.w, h = c.h;

      ctx.save();
      ctx.translate(c.x, c.y);
      const bounce = fl > 0 ? Math.sin(fl * Math.PI) * 5 * sc : 0;
      ctx.translate(0, -bounce);

      /* Warm glow halo when lit */
      if (isLit || fl > 0.05) {
        const g = ctx.createRadialGradient(0, -h * 0.15, w * 0.1, 0, -h * 0.15, w * 0.95);
        g.addColorStop(0, COLORS[i] + "66");
        g.addColorStop(1, COLORS[i] + "00");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -h * 0.15, w * 0.95, 0, Math.PI * 2); ctx.fill();
      }

      /* Snow mound shadow */
      ctx.fillStyle = "rgba(35, 62, 108, 0.22)";
      ctx.beginPath(); ctx.ellipse(0, h * 0.36, w * 0.56, h * 0.14, 0, 0, Math.PI * 2); ctx.fill();

      /* Chimney */
      ctx.fillStyle = "#8a4b38";
      rr(ctx, w * 0.16, -h * 0.78, w * 0.18, h * 0.34, 3 * sc); ctx.fill();
      ctx.fillStyle = "#ffffff";
      rr(ctx, w * 0.14, -h * 0.81, w * 0.22, h * 0.09, 3 * sc); ctx.fill();

      /* Cottage walls */
      ctx.fillStyle = isLit ? "#fffdf5" : WALLS[i];
      ctx.strokeStyle = "#4d3a2c";
      ctx.lineWidth = Math.max(1.5, 2 * sc);
      rr(ctx, -w * 0.42, -h * 0.24, w * 0.84, h * 0.58, 6 * sc);
      ctx.fill(); ctx.stroke();

      /* Colored timber base trim */
      ctx.fillStyle = COLORS[i];
      rr(ctx, -w * 0.44, h * 0.22, w * 0.88, h * 0.14, 4 * sc);
      ctx.fill();

      /* Steep gable roof */
      ctx.fillStyle = ROOFS[i];
      ctx.beginPath();
      ctx.moveTo(-w * 0.54, -h * 0.18);
      ctx.lineTo(0, -h * 0.76);
      ctx.lineTo(w * 0.54, -h * 0.18);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      /* Frosted snow cap on roof */
      ctx.fillStyle = "#f4f9ff";
      ctx.beginPath();
      ctx.moveTo(-w * 0.52, -h * 0.21);
      ctx.quadraticCurveTo(-w * 0.25, -h * 0.50, 0, -h * 0.77);
      ctx.quadraticCurveTo(w * 0.25, -h * 0.50, w * 0.52, -h * 0.21);
      ctx.quadraticCurveTo(w * 0.28, -h * 0.30, 0, -h * 0.56);
      ctx.quadraticCurveTo(-w * 0.28, -h * 0.30, -w * 0.52, -h * 0.21);
      ctx.closePath();
      ctx.fill();

      /* Glowing arched windows */
      const winCol = isLit ? "#ffe37a" : "#3a5075";
      ctx.fillStyle = winCol;
      ctx.beginPath(); ctx.arc(-w * 0.22, 0, w * 0.10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.22, 0, w * 0.10, 0, Math.PI * 2); ctx.fill();

      /* Big numbered door medallion (1..7) */
      ctx.fillStyle = COLORS[i];
      ctx.strokeStyle = isLit ? "#fff5c4" : "#ffffff";
      ctx.lineWidth = Math.max(2, 2.4 * sc);
      ctx.beginPath(); ctx.arc(0, -h * 0.34, 13.5 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 " + Math.round(16 * sc) + "px 'Nunito', system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), 0, -h * 0.33);

      /* Melody crown star if active melody note */
      if (melodyDeg === i && melodyGlow > 0.05) {
        ctx.fillStyle = "#ffe66d";
        ctx.beginPath();
        ctx.arc(0, -h * 0.90, 7 * sc * (0.8 + 0.3 * melodyGlow), 0, Math.PI * 2);
        ctx.fill();
      }

      /* Villager pops out in front of the door when lit or singing */
      if (isLit || popOut[i] > 0.05) {
        const lift = Math.max(isLit ? 0.35 : 0, popOut[i]);
        drawVillager(ctx, 0, h * 0.20, 0.72 * sc, VILLAGERS[i], lift);
      }

      ctx.restore();
    }

    function drawStringLights() {
      if (lit.length < 2) return;
      ctx.save();
      for (let i = 0; i < lit.length; i++) {
        const a = cottages[lit[i]];
        const b = cottages[lit[(i + 1) % lit.length]];
        if (!a || !b || (lit.length === 2 && i === 1)) continue;
        const ax = a.x, ay = a.y - a.h * 0.62;
        const bx = b.x, by = b.y - b.h * 0.62;
        const mx = (ax + bx) * 0.5;
        const my = (ay + by) * 0.5 + 22;

        ctx.strokeStyle = "rgba(255, 224, 130, 0.85)";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();

        /* Glowing fairy bulbs along the catenary */
        for (let k = 1; k <= 5; k++) {
          const t = k / 6;
          const u = 1 - t;
          const px = u * u * ax + 2 * u * t * mx + t * t * bx;
          const py = u * u * ay + 2 * u * t * my + t * t * by;
          const pulse = 0.78 + 0.22 * Math.sin(now * 6 + k + i);
          ctx.fillStyle = k % 2 === 0 ? "#fff3a6" : COLORS[lit[i]];
          ctx.beginPath(); ctx.arc(px, py, 3.6 * pulse, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawBase() {
      const b = baseRect;
      ctx.save();

      /* Spinning brass wind-up key protruding from right side of mahogany base */
      const kx = b.x + b.w + 4;
      const ky = b.y + b.h * 0.48;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.fillStyle = "#c99738";
      rr(ctx, -6, -5, 16, 10, 3); ctx.fill();
      const s = Math.cos(song.keyAngle);
      ctx.strokeStyle = "#f2cf72";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(14, -7 * s, 9, Math.max(2.5, Math.abs(8 * s)), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(14,  7 * s, 9, Math.max(2.5, Math.abs(8 * s)), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      /* Mahogany pedestal body */
      const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      grad.addColorStop(0, "#6e3820");
      grad.addColorStop(0.25, "#542714");
      grad.addColorStop(1, "#331509");
      ctx.fillStyle = grad;
      ctx.strokeStyle = "#d9a94c";
      ctx.lineWidth = 2.6;
      rr(ctx, b.x, b.y, b.w, b.h, 20);
      ctx.fill(); ctx.stroke();

      /* Top brass collar where glass dome meets wood */
      ctx.fillStyle = "#e0b65a";
      rr(ctx, gx - gr * 0.72, b.y - 6, gr * 1.44, 11, 5);
      ctx.fill();

      /* Carved brass Chord Plaque on top half of base */
      const pw = Math.min(b.w - 36, 330);
      const ph = Math.max(28, Math.min(34, b.h * 0.28));
      const px = gx - pw * 0.5;
      const py = b.y + 9;
      const pg = ctx.createLinearGradient(px, py, px, py + ph);
      pg.addColorStop(0, "#fbe196");
      pg.addColorStop(1, "#c89332");
      ctx.fillStyle = pg;
      ctx.strokeStyle = "#7a4f12";
      ctx.lineWidth = 1.6;
      rr(ctx, px, py, pw, ph, 10);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#3b1f09";
      ctx.font = "800 " + Math.round(Math.min(16, ph * 0.54)) + "px 'Nunito', system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(chordLabel, gx, py + ph * 0.52, pw - 16);

      /* Tactile buttons on base */
      for (let i = 0; i < buttons.length; i++) {
        const bt = buttons[i];
        if (bt.id === "sky") {
          ctx.fillStyle = "rgba(24, 38, 68, 0.85)";
          ctx.strokeStyle = "rgba(245, 206, 118, 0.75)";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(bt.x + bt.w * 0.5, bt.y + bt.h * 0.5, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#ffe58a";
          ctx.font = "20px system-ui, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(skyIdx === 0 ? "★" : skyIdx === 1 ? "✦" : "☀", bt.x + bt.w * 0.5, bt.y + bt.h * 0.52);
          continue;
        }
        const isPlay = bt.id === "play" && song.playing;
        const isShake = bt.id === "shake";
        const bg = ctx.createLinearGradient(bt.x, bt.y, bt.x, bt.y + bt.h);
        if (isPlay) {
          bg.addColorStop(0, "#ff7b7b"); bg.addColorStop(1, "#c43838");
        } else if (isShake) {
          bg.addColorStop(0, "#7dd3fc"); bg.addColorStop(1, "#2563eb");
        } else {
          bg.addColorStop(0, "#f5d484"); bg.addColorStop(1, "#b88228");
        }
        ctx.fillStyle = bg;
        ctx.strokeStyle = "#fff1c7";
        ctx.lineWidth = 1.6;
        rr(ctx, bt.x, bt.y, bt.w, bt.h, 13);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = (isPlay || isShake) ? "#ffffff" : "#3a1e08";
        ctx.font = "800 " + Math.round(Math.min(15, bt.h * 0.34)) + "px 'Nunito', system-ui, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const txt = bt.id === "play" ? (song.playing ? "■ Stop" : "▶ Play")
          : bt.id === "shake" ? "❄ Shake!"
          : bt.id === "harm" ? (harmMode === "triad" ? "Triad 1-3-5" : harmMode === "jazz" ? "Jazz 7th" : "Choir Mix")
          : "♪ " + SONGS[song.idx].title;
        ctx.fillText(txt, bt.x + bt.w * 0.5, bt.y + bt.h * 0.52, bt.w - 12);
      }

      ctx.restore();
    }

    function render() {
      const sky = SKIES[skyIdx];
      /* Room & twilight window backdrop */
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, sky.top);
      bg.addColorStop(0.55, sky.mid);
      bg.addColorStop(1, sky.low);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      /* Twinkling background stars */
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const a = 0.35 + 0.55 * Math.sin(now * 2.1 + s.ph);
        ctx.fillStyle = "rgba(255, 248, 220, " + a.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
      }

      /* Northern Lights ribbon in Aurora sky */
      if (skyIdx === 1) {
        ctx.save();
        const ag = ctx.createLinearGradient(0, H * 0.08, W, H * 0.38);
        ag.addColorStop(0, "rgba(74, 222, 128, 0.0)");
        ag.addColorStop(0.35, "rgba(74, 222, 128, 0.24)");
        ag.addColorStop(0.7, "rgba(56, 189, 248, 0.22)");
        ag.addColorStop(1, "rgba(168, 85, 247, 0.0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, H * 0.26);
        for (let x = 0; x <= W; x += 40) {
          ctx.lineTo(x, H * 0.20 + Math.sin(x * 0.008 + now * 0.7) * 28);
        }
        ctx.lineTo(W, H * 0.42); ctx.lineTo(0, H * 0.42); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      /* Cozy wooden windowsill ledge */
      ctx.fillStyle = "#2b160d";
      ctx.fillRect(0, baseRect.y + baseRect.h * 0.55, W, H);

      /* === SHAKEABLE GLASS SNOWGLOBE === */
      ctx.save();
      ctx.translate(gx, gy + gr * 0.85);
      ctx.rotate(tilt);
      ctx.translate(-gx, -(gy + gr * 0.85));

      /* Clip inside the crystal dome */
      ctx.save();
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.clip();

      /* Dome interior sky */
      const dg = ctx.createRadialGradient(gx, gy - gr * 0.35, gr * 0.1, gx, gy, gr);
      dg.addColorStop(0, sky.domeLow);
      dg.addColorStop(1, sky.domeTop);
      ctx.fillStyle = dg;
      ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);

      /* Distant snowy alpine hills */
      ctx.fillStyle = "#d9e9fb";
      ctx.beginPath();
      ctx.moveTo(gx - gr, gy + gr * 0.18);
      ctx.quadraticCurveTo(gx - gr * 0.4, gy - gr * 0.34, gx, gy - gr * 0.08);
      ctx.quadraticCurveTo(gx + gr * 0.45, gy - gr * 0.34, gx + gr, gy + gr * 0.18);
      ctx.lineTo(gx + gr, gy + gr); ctx.lineTo(gx - gr, gy + gr); ctx.closePath();
      ctx.fill();

      /* Foreground snow blanket */
      ctx.fillStyle = "#f2f8ff";
      ctx.beginPath();
      ctx.ellipse(gx, gy + gr * 0.54, gr * 1.05, gr * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();

      /* Little snow-dusted pine trees */
      const pines = [
        [-0.30, -0.18, 0.72], [0.30, -0.18, 0.72], [-0.80, 0.08, 0.65],
        [0.80, 0.08, 0.65], [-0.14, 0.66, 0.68], [0.14, 0.66, 0.68]
      ];
      for (let i = 0; i < pines.length; i++) {
        const px = gx + pines[i][0] * gr;
        const py = gy + pines[i][1] * gr;
        const ps = (gr / 220) * pines[i][2];
        ctx.fillStyle = "#2b6b57";
        ctx.beginPath(); ctx.moveTo(px, py - 26 * ps); ctx.lineTo(px - 13 * ps, py + 4 * ps); ctx.lineTo(px + 13 * ps, py + 4 * ps); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.moveTo(px, py - 26 * ps); ctx.lineTo(px - 6 * ps, py - 12 * ps); ctx.lineTo(px + 6 * ps, py - 12 * ps); ctx.closePath(); ctx.fill();
      }

      /* Frozen Skating Pond in the village center */
      const ig = ctx.createRadialGradient(pond.x - pond.rx * 0.2, pond.y - pond.ry * 0.2, 4, pond.x, pond.y, pond.rx);
      ig.addColorStop(0, "#d8f5ff");
      ig.addColorStop(0.7, "#8ad6f5");
      ig.addColorStop(1, "#5caad6");
      ctx.fillStyle = ig;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      /* Milo's sparkling skate trail + Milo the Bear */
      if (milo.trail.length > 1) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < milo.trail.length; i++) {
          const pt = milo.trail[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      const mPos = milo.trail.length ? milo.trail[milo.trail.length - 1] : { x: pond.x, y: pond.y };
      drawVillager(ctx, mPos.x, mPos.y - 6, 0.68 * (gr / 220), { kind: "bear", scarf: "#ff6b6b" }, milo.active ? 0.5 : 0);

      /* Chimney smoke rings */
      for (let i = 0; i < smokeRings.length; i++) {
        const s = smokeRings[i];
        ctx.strokeStyle = s.col;
        ctx.globalAlpha = Math.max(0, s.a);
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      /* Roof-to-roof glowing string-light chord garlands */
      drawStringLights();

      /* 7 Cozy Storybook Cottages (sorted back-to-front by y) */
      const order = cottages.slice().sort((a, b) => a.y - b.y);
      for (let i = 0; i < order.length; i++) drawCottage(order[i]);

      /* Golden falling star-flakes */
      for (let i = 0; i < starFlakes.length; i++) {
        const sf = starFlakes[i];
        const ease = 1 - Math.pow(1 - sf.t, 2);
        const sx = sf.x + (sf.tx - sf.x) * ease;
        const sy = sf.y + (sf.ty - sf.y) * ease;
        ctx.fillStyle = "#ffe66d";
        ctx.beginPath(); ctx.arc(sx, sy, 7.5, 0, Math.PI * 2); ctx.fill();
      }

      /* Sparkles */
      for (let i = 0; i < sparkles.length; i++) {
        const p = sparkles[i];
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* 3D-depth snowflakes */
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.fillStyle = "rgba(255, 255, 255, " + (0.45 + 0.5 * f.z).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(gx + f.x * gr, gy + f.y * gr, f.r * f.z, 0, Math.PI * 2); ctx.fill();
      }

      /* Crystal glass specular highlight arcs */
      ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
      ctx.lineWidth = Math.max(5, gr * 0.036);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.89, -Math.PI * 0.82, -Math.PI * 0.52);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = Math.max(3, gr * 0.018);
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.92, Math.PI * 0.08, Math.PI * 0.25);
      ctx.stroke();

      ctx.restore(); /* end dome clip */

      /* Outer glass rim */
      ctx.strokeStyle = "rgba(220, 240, 255, 0.72)";
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();

      ctx.restore(); /* end globe tilt */

      /* Carved mahogany & brass base */
      drawBase();
    }

    function loop(ts) {
      if (!running) return;
      const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016;
      lastT = ts;
      update(dt);
      render();
      raf = requestAnimationFrame(loop);
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    return {
      start() {
        if (running) return;
        running = true; lastT = 0;
        resize();
        raf = requestAnimationFrame(loop);
      },
      stop() {
        running = false;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        clearShakeTimers();
        stopSong(true);
      },
      reset() {
        clearShakeTimers();
        stopSong(true);
        tilt = 0; tiltV = 0;
        harmMode = "triad";
        lit = [0, 2, 4];
        activeChordDegs = [0, 2, 4];
        chordLabel = "C  ·  1-3-5";
        choirLit = [];
        song.step = 0; song.done = false;
        layout();
      },
      resize,
      tapCottage,
      tapPond,
      shake: () => shakeGlobe(1),
      togglePlay,
      nextSong,
      setHarmMode,
      cycleSky,
      state() {
        return {
          harmMode,
          sky: SKIES[skyIdx].id,
          lit: lit.slice(),
          chordLabel,
          song: { idx: song.idx, title: SONGS[song.idx].title, playing: song.playing, step: song.step, total: SONGS[song.idx].steps.length }
        };
      }
    };
  }

  function drawPreview(canvas) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 240;
    const h = canvas.clientHeight || 84;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0d1f42"); g.addColorStop(1, "#243d6b");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    /* Mini snowglobe centered in preview */
    const cx = w * 0.5, cy = h * 0.46, r = Math.min(w * 0.24, h * 0.40);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#193666"; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "#eef6ff";
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.58, r * 1.1, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    /* 3 little glowing cottages */
    const minis = [[-0.45, 0.2, "#ff6b6b"], [0, 0.05, "#ffd93d"], [0.45, 0.2, "#4d96ff"]];
    for (let i = 0; i < minis.length; i++) {
      const mx = cx + minis[i][0] * r, my = cy + minis[i][1] * r;
      ctx.fillStyle = "#fff9e8"; ctx.fillRect(mx - 6, my - 2, 12, 9);
      ctx.fillStyle = minis[i][2];
      ctx.beginPath(); ctx.moveTo(mx - 8, my - 2); ctx.lineTo(mx, my - 10); ctx.lineTo(mx + 8, my - 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe37a"; ctx.fillRect(mx - 2, my + 1, 4, 4);
    }
    /* Snowflakes */
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 14; i++) {
      const sx = cx + Math.sin(i * 2.3) * r * 0.78;
      const sy = cy + Math.cos(i * 1.7) * r * 0.72;
      ctx.beginPath(); ctx.arc(sx, sy, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(220,240,255,0.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    /* Mahogany base */
    ctx.fillStyle = "#5c2b16";
    rr(ctx, cx - r * 0.85, cy + r * 0.76, r * 1.7, 13, 5); ctx.fill();
    ctx.fillStyle = "#e8be62";
    rr(ctx, cx - r * 0.45, cy + r * 0.82, r * 0.9, 6, 3); ctx.fill();
  }

  window.SnowglobeVillage = { create, drawPreview, SONGS, CHORDS };
})();
