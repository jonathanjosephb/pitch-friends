/* Lumi's Lantern Voyage (37th mode):
   A much longer, all-12-chromatic-note storybook airship & sky-lantern voyage inspired by
   Pip's Paper Parade, with a brand-new lantern-skyship world, 3 Acts (24 interactive stops +
   Grand Twelve-Lantern Symphony Finale), and live Triad / Jazz 7th harmony voiced strictly
   from jj's own C4..B4 recordings. */
(function () {
  "use strict";

  var FRIENDS = [
    {
      idx: 0, id: "C4", name: "C", deg: "1", friend: "Ember Fox", landmark: "Sunrise Lighthouse",
      color: "#E84B3C", glow: "#FF9F7A", accent: "#FFE184", shape: "fox", island: "lighthouse",
      ask: "Who glows in the Sunrise Lighthouse? Tap!",
      say: "Yip! I'm Ember Fox — C (1)!",
      sky: ["#2c1d4c", "#7f3557", "#eb7e5a", "#ffd48d"],
      triad: [0, 4, 7], triadLabel: "C · 1-3-5",
      jazz: [0, 4, 7, 11], jazzLabel: "Cmaj7 · 1-3-5-7"
    },
    {
      idx: 1, id: "Cs4", name: "D♭", deg: "♭2", friend: "Misty Crane", landmark: "Cloud Pagoda",
      color: "#1EB5AD", glow: "#7FF0E8", accent: "#D5FFF8", shape: "crane", island: "pagoda",
      ask: "Who perches on the Cloud Pagoda? Tap!",
      say: "Whoosh! I'm Misty Crane — D♭ (♭2)!",
      sky: ["#282052", "#693b6b", "#c9748b", "#ffd7bd"],
      triad: [1, 5, 8], triadLabel: "D♭ · ♭2-4-♭6",
      jazz: [1, 5, 8, 0], jazzLabel: "D♭maj7 · ♭2-4-♭6-1"
    },
    {
      idx: 2, id: "D4", name: "D", deg: "2", friend: "Amber Turtle", landmark: "Honeycomb Windmill",
      color: "#F29024", glow: "#FFD07A", accent: "#FFF0B8", shape: "turtle", island: "windmill",
      ask: "Who naps by the Honeycomb Windmill? Tap!",
      say: "Hello! I'm Amber Turtle — D (2)!",
      sky: ["#263266", "#585f99", "#e09c69", "#ffe7a8"],
      triad: [2, 5, 9], triadLabel: "Dm · 2-4-6",
      jazz: [2, 5, 9, 0], jazzLabel: "Dm7 · 2-4-6-1"
    },
    {
      idx: 3, id: "Ds4", name: "E♭", deg: "♭3", friend: "Velvet Moth", landmark: "Dewdrop Conservatory",
      color: "#7AC242", glow: "#C0F27C", accent: "#EEFFBE", shape: "moth", island: "conservatory",
      ask: "Who flutters in the Glass Conservatory? Tap!",
      say: "Flutter! I'm Velvet Moth — E♭ (♭3)!",
      sky: ["#1c3a57", "#2e6d7e", "#76b39d", "#dcefb7"],
      triad: [3, 7, 10], triadLabel: "E♭ · ♭3-5-♭7",
      jazz: [3, 7, 10, 2], jazzLabel: "E♭maj7 · ♭3-5-♭7-2"
    },
    {
      idx: 4, id: "E4", name: "E", deg: "3", friend: "Azure Jay", landmark: "Sunbeam Clocktower",
      color: "#43A4EC", glow: "#98DBFF", accent: "#E1F6FF", shape: "jay", island: "clocktower",
      ask: "Who chimes the Sunbeam Clocktower? Tap!",
      say: "Chirp! I'm Azure Jay — E (3)!",
      sky: ["#183b7a", "#2c74b8", "#6fb7e8", "#d7f0ff"],
      triad: [4, 7, 11], triadLabel: "Em · 3-5-7",
      jazz: [4, 7, 11, 2], jazzLabel: "Em7 · 3-5-7-2"
    },
    {
      idx: 5, id: "F4", name: "F", deg: "4", friend: "Blossom Deer", landmark: "Peony Archway",
      color: "#F067A8", glow: "#FFAAD4", accent: "#FFE5F2", shape: "deer", island: "archway",
      ask: "Who hides behind the Peony Archway? Tap!",
      say: "Prance! I'm Blossom Deer — F (4)!",
      sky: ["#2b2d6e", "#6d508d", "#d9849e", "#ffdfb8"],
      triad: [5, 9, 0], triadLabel: "F · 4-6-1",
      jazz: [5, 9, 0, 4], jazzLabel: "Fmaj7 · 4-6-1-3"
    },
    {
      idx: 6, id: "Fs4", name: "G♭", deg: "♭5", friend: "Opal Koi", landmark: "Prism Waterfall",
      color: "#E47C30", glow: "#FFB97A", accent: "#FFE7C4", shape: "koi", island: "waterfall",
      ask: "Who leaps in the Prism Waterfall? Tap!",
      say: "Splash! I'm Opal Koi — G♭ (♭5)!",
      sky: ["#291c52", "#6c3673", "#c96768", "#ffc47a"],
      triad: [6, 10, 1], triadLabel: "G♭ · ♭5-♭7-♭2",
      jazz: [6, 10, 1, 5], jazzLabel: "G♭maj7 · ♭5-♭7-♭2-4"
    },
    {
      idx: 7, id: "G4", name: "G", deg: "5", friend: "Copper Badger", landmark: "Bell-Tree Observatory",
      color: "#F5A623", glow: "#FFE07D", accent: "#FFF6CC", shape: "badger", island: "observatory",
      ask: "Who rings the Bell-Tree Observatory? Tap!",
      say: "Ding! I'm Copper Badger — G (5)!",
      sky: ["#241848", "#5f2c5f", "#c85b4f", "#f7a959"],
      triad: [7, 11, 2], triadLabel: "G · 5-7-2",
      jazz: [7, 11, 2, 5], jazzLabel: "G7 · 5-7-2-4"
    },
    {
      idx: 8, id: "Gs4", name: "A♭", deg: "♭6", friend: "Indigo Cat", landmark: "Velvet Teahouse",
      color: "#3AA856", glow: "#8CE8A0", accent: "#D9FFE0", shape: "cat", island: "teahouse",
      ask: "Who purrs in the Velvet Teahouse? Tap!",
      say: "Purr! I'm Indigo Cat — A♭ (♭6)!",
      sky: ["#1a143d", "#482664", "#8a4278", "#d68189"],
      triad: [8, 0, 3], triadLabel: "A♭ · ♭6-1-♭3",
      jazz: [8, 0, 3, 7], jazzLabel: "A♭maj7 · ♭6-1-♭3-5"
    },
    {
      idx: 9, id: "A4", name: "A", deg: "6", friend: "Starling Swan", landmark: "Moon-Bridge Pavilion",
      color: "#E34A5E", glow: "#FF9AA8", accent: "#FFDCE2", shape: "swan", island: "pavilion",
      ask: "Who glides by the Moon-Bridge Pavilion? Tap!",
      say: "Swoosh! I'm Starling Swan — A (6)!",
      sky: ["#111538", "#252f6b", "#504e94", "#987eb8"],
      triad: [9, 0, 4], triadLabel: "Am · 6-1-3",
      jazz: [9, 0, 4, 7], jazzLabel: "Am7 · 6-1-3-5"
    },
    {
      idx: 10, id: "As4", name: "B♭", deg: "♭7", friend: "Silver Hare", landmark: "Crystal Spire",
      color: "#99A8BE", glow: "#D5E4FA", accent: "#F2F8FF", shape: "hare", island: "spire",
      ask: "Who hops at the Crystal Spire? Tap!",
      say: "Boing! I'm Silver Hare — B♭ (♭7)!",
      sky: ["#0c1130", "#192659", "#2c4c7c", "#6689b0"],
      triad: [10, 2, 5], triadLabel: "B♭ · ♭7-2-4",
      jazz: [10, 2, 5, 9], jazzLabel: "B♭maj7 · ♭7-2-4-6"
    },
    {
      idx: 11, id: "B4", name: "B", deg: "7", friend: "Comet Dragon", landmark: "Starlight Citadel",
      color: "#B47A46", glow: "#F2C38B", accent: "#FFF0D4", shape: "dragon", island: "citadel",
      ask: "Who guards the Starlight Citadel? Tap!",
      say: "Sparkle! I'm Comet Dragon — B (7)!",
      sky: ["#080a22", "#141845", "#292a6e", "#5b488c"],
      triad: [11, 2, 5], triadLabel: "Bdim · 7-2-4",
      jazz: [11, 2, 5, 9], jazzLabel: "Bm7♭5 · 7-2-4-6"
    }
  ];

  // Act II: 6 Harmony Bridges (stops 13..18)
  var BRIDGES = [
    {
      title: "Bridge of Dawn & Velvet",
      pair: [0, 8],
      ask: "Act II · Bridge 1! Tap to light C (1) and A♭ (♭6) together!",
      say: "C and A♭ shimmer across the aurora!",
      sky: ["#0f1234", "#28225c", "#6a3a72", "#c86c7c"]
    },
    {
      title: "Bridge of Mist & Bells",
      pair: [1, 7],
      ask: "Bridge 2! Tap to ring D♭ (♭2) and G (5) in harmony!",
      say: "D♭ and G sparkle like twin lanterns!",
      sky: ["#0d1538", "#1d3666", "#46658c", "#a38d7e"]
    },
    {
      title: "Bridge of Dew & Silver",
      pair: [3, 10],
      ask: "Bridge 3! Tap to pair E♭ (♭3) and B♭ (♭7)!",
      say: "E♭ and B♭ glide on silver wind!",
      sky: ["#0b1a36", "#183e63", "#366e85", "#7eaeb0"]
    },
    {
      title: "Bridge of Petals & Prisms",
      pair: [5, 6],
      ask: "Bridge 4! Tap to hear F (4) and G♭ (♭5) shine side by side!",
      say: "F and G♭ paint a prism rainbow!",
      sky: ["#1a123a", "#4a2462", "#8e4074", "#df7f7a"]
    },
    {
      title: "Bridge of Honey & Stars",
      pair: [2, 9],
      ask: "Bridge 5! Tap to pair D (2) and A (6)!",
      say: "Dm and Am glow under the moon!",
      sky: ["#0d1130", "#22295e", "#4e478a", "#997cb0"]
    },
    {
      title: "Bridge of Sunbeams & Comets",
      pair: [4, 11],
      ask: "Bridge 6! Tap to light E (3) and B (7) into the sky!",
      say: "E and B open the way to the Great Festival!",
      sky: ["#090e2b", "#18285e", "#34508f", "#738ec4"]
    }
  ];

  // Act III: 6 Starlight Festival Gates (stops 19..24)
  var GATES = [
    {
      title: "Crimson Moon Gate",
      notes: [0, 3, 7], chordLabel: "Cm · 1-♭3-5",
      ask: "Act III · Festival Gate 1! Tap to light C – E♭ – G!",
      say: "Crimson lantern fireworks bloom!",
      sky: ["#0a0b24", "#241547", "#5a245c", "#a33c5d"]
    },
    {
      title: "Rose-Mist Gate",
      notes: [1, 5, 8], chordLabel: "D♭ · ♭2-4-♭6",
      ask: "Festival Gate 2! Tap to light D♭ – F – A♭!",
      say: "Rose-mist lanterns rise through the clouds!",
      sky: ["#0b0e29", "#241c54", "#553278", "#a85c8c"]
    },
    {
      title: "Golden Sun Gate",
      notes: [2, 6, 9], chordLabel: "D · 2-♭5-6",
      ask: "Festival Gate 3! Tap to light D – G♭ – A!",
      say: "Golden sparks dance in the sky!",
      sky: ["#0d102a", "#2b2152", "#6c4362", "#c9835b"]
    },
    {
      title: "Cerulean Star Gate",
      notes: [4, 7, 11], chordLabel: "Em · 3-5-7",
      ask: "Festival Gate 4! Tap to light E – G – B!",
      say: "Cerulean starlight rings out!",
      sky: ["#070e28", "#13295c", "#24548f", "#5a99c9"]
    },
    {
      title: "Plum-Bloom Gate",
      notes: [5, 8, 0], chordLabel: "Fm · 4-♭6-1",
      ask: "Festival Gate 5! Tap to light F – A♭ – C!",
      say: "Velvet lanterns fill the aurora!",
      sky: ["#0e0a28", "#301954", "#6b2e73", "#ba5c8b"]
    },
    {
      title: "Aurora Crown Gate",
      notes: [7, 10, 2], chordLabel: "Gm · 5-♭7-2",
      ask: "Final Gate! Tap to light G – B♭ – D and start the Grand Symphony!",
      say: "All 12 Lanterns are ready for the Grand Symphony!",
      sky: ["#07091f", "#141d4d", "#24477a", "#4ea8a6"]
    }
  ];

  // Build unified 24-stop itinerary
  var STOPS = [];
  var i;
  for (i = 0; i < 12; i++) {
    STOPS.push({ act: 1, actLabel: "Act I · Sky Islands", type: "island", friendIdx: i, data: FRIENDS[i] });
  }
  for (i = 0; i < BRIDGES.length; i++) {
    STOPS.push({ act: 2, actLabel: "Act II · Harmony Bridges", type: "bridge", bridgeIdx: i, data: BRIDGES[i] });
  }
  for (i = 0; i < GATES.length; i++) {
    STOPS.push({ act: 3, actLabel: "Act III · Starlight Festival", type: "gate", gateIdx: i, data: GATES[i] });
  }

  var TOTAL_STOPS = STOPS.length; // 24 interactive stops!
  var HARM_MODES = ["triad", "jazz", "solo"];
  var HARM_LABELS = { triad: "Triad", jazz: "Jazz 7th", solo: "Solo" };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function parseRgb(col) {
    if (col.charAt(0) === "#") {
      var h = col.slice(1);
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    var m = col.match(/\d+/g);
    return m && m.length >= 3 ? [Number(m[0]), Number(m[1]), Number(m[2])] : [20, 16, 48];
  }
  function lerpColor(c1, c2, t) {
    var a = parseRgb(c1), b = parseRgb(c2);
    var r = Math.round(lerp(a[0], b[0], t));
    var g = Math.round(lerp(a[1], b[1], t));
    var bl = Math.round(lerp(a[2], b[2], t));
    return "rgb(" + r + "," + g + "," + bl + ")";
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ----- Bespoke storybook drawing helpers ----- */
  function drawFriendIcon(ctx, friend, x, y, r, pulse) {
    var sc = 1 + (pulse || 0) * 0.16;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Soft lantern aura
    var aura = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.65);
    aura.addColorStop(0, friend.glow);
    aura.addColorStop(0.55, friend.color + "55");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Character body silhouette by shape
    ctx.fillStyle = friend.color;
    ctx.strokeStyle = friend.accent;
    ctx.lineWidth = Math.max(1.5, r * 0.1);

    var s = friend.shape;
    if (s === "fox" || s === "cat") {
      // Pointed ears
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.2);
      ctx.lineTo(-r * 0.55, -r * 1.02);
      ctx.lineTo(-r * 0.08, -r * 0.58);
      ctx.lineTo(r * 0.08, -r * 0.58);
      ctx.lineTo(r * 0.55, -r * 1.02);
      ctx.lineTo(r * 0.72, -r * 0.2);
      ctx.arc(0, r * 0.05, r * 0.76, -0.25, Math.PI + 0.25);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Cream muzzle
      ctx.fillStyle = friend.accent;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.26, r * 0.42, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (s === "hare") {
      // Tall bunny ears
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.85, r * 0.2, r * 0.52, -0.15, 0, Math.PI * 2);
      ctx.ellipse(r * 0.34, -r * 0.85, r * 0.2, r * 0.52, 0.15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.72, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (s === "moth") {
      // Winged lantern moth
      ctx.beginPath();
      ctx.ellipse(-r * 0.58, -r * 0.05, r * 0.52, r * 0.36, -0.35, 0, Math.PI * 2);
      ctx.ellipse(r * 0.58, -r * 0.05, r * 0.52, r * 0.36, 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = friend.accent;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.36, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (s === "crane" || s === "jay" || s === "swan") {
      // Plumed bird head + wings
      ctx.beginPath();
      ctx.ellipse(-r * 0.52, r * 0.14, r * 0.44, r * 0.26, -0.4, 0, Math.PI * 2);
      ctx.ellipse(r * 0.52, r * 0.14, r * 0.44, r * 0.26, 0.4, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.05, r * 0.62, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Little beak
      ctx.fillStyle = "#FFD15C";
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, r * 0.08);
      ctx.lineTo(r * 0.16, r * 0.08);
      ctx.lineTo(0, r * 0.34);
      ctx.closePath();
      ctx.fill();
    } else if (s === "deer") {
      // Little golden antlers
      ctx.strokeStyle = "#FFE194";
      ctx.lineWidth = Math.max(1.8, r * 0.11);
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, -r * 0.55); ctx.lineTo(-r * 0.54, -r * 1.05);
      ctx.moveTo(-r * 0.42, -r * 0.8); ctx.lineTo(-r * 0.22, -r * 0.92);
      ctx.moveTo(r * 0.28, -r * 0.55); ctx.lineTo(r * 0.54, -r * 1.05);
      ctx.moveTo(r * 0.42, -r * 0.8); ctx.lineTo(r * 0.22, -r * 0.92);
      ctx.stroke();
      ctx.strokeStyle = friend.accent;
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.7, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (s === "koi") {
      // Lantern koi fish
      ctx.beginPath();
      ctx.moveTo(r * 0.52, 0);
      ctx.lineTo(r * 1.05, -r * 0.42);
      ctx.lineTo(r * 0.88, 0);
      ctx.lineTo(r * 1.05, r * 0.42);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-r * 0.1, 0, r * 0.74, r * 0.54, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (s === "dragon") {
      // Crowned comet dragon
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.3); ctx.lineTo(-r * 0.48, -r * 0.98); ctx.lineTo(-r * 0.18, -r * 0.55);
      ctx.lineTo(0, -r * 0.95); ctx.lineTo(r * 0.18, -r * 0.55);
      ctx.lineTo(r * 0.48, -r * 0.98); ctx.lineTo(r * 0.65, -r * 0.3);
      ctx.arc(0, r * 0.05, r * 0.74, -0.3, Math.PI + 0.3);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      // Turtle / Badger round friend with ears
      ctx.beginPath();
      ctx.arc(-r * 0.5, -r * 0.52, r * 0.24, 0, Math.PI * 2);
      ctx.arc(r * 0.5, -r * 0.52, r * 0.24, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.74, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Happy eyes + rosy cheeks
    ctx.fillStyle = "#19122b";
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.08, Math.max(1.6, r * 0.11), 0, Math.PI * 2);
    ctx.arc(r * 0.24, -r * 0.08, Math.max(1.6, r * 0.11), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.12, Math.max(0.8, r * 0.045), 0, Math.PI * 2);
    ctx.arc(r * 0.20, -r * 0.12, Math.max(0.8, r * 0.045), 0, Math.PI * 2);
    ctx.fill();

    // Smile
    if (s !== "crane" && s !== "jay" && s !== "swan") {
      ctx.strokeStyle = "#19122b";
      ctx.lineWidth = Math.max(1.4, r * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.2, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSkyship(ctx, x, y, scale, t, bob) {
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // Warm balloon glow
    var g = ctx.createRadialGradient(0, -34, 8, 0, -34, 72);
    g.addColorStop(0, "rgba(255, 224, 130, 0.55)");
    g.addColorStop(0.6, "rgba(255, 160, 74, 0.18)");
    g.addColorStop(1, "rgba(255, 140, 60, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -34, 72, 0, Math.PI * 2);
    ctx.fill();

    // Silk ropes
    ctx.strokeStyle = "rgba(255, 228, 168, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, -4); ctx.lineTo(-16, 16);
    ctx.moveTo(22, -4); ctx.lineTo(16, 16);
    ctx.moveTo(0, -2); ctx.lineTo(0, 16);
    ctx.stroke();

    // Striped silk lantern balloon
    var bg = ctx.createLinearGradient(-44, -68, 44, -6);
    bg.addColorStop(0, "#ffcf66");
    bg.addColorStop(0.5, "#f58549");
    bg.addColorStop(1, "#c9445f");
    ctx.fillStyle = bg;
    ctx.strokeStyle = "#ffe8ad";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -36, 42, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Decorative gold ribs on balloon
    ctx.strokeStyle = "rgba(255, 240, 190, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -36, 22, 32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-40, -36); ctx.lineTo(40, -36);
    ctx.stroke();

    // Spinning brass tail propeller
    var prop = Math.sin(t * 14) * 9;
    ctx.strokeStyle = "#ffd980";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-36, 24); ctx.lineTo(-46, 24);
    ctx.moveTo(-46, 24 - prop); ctx.lineTo(-46, 24 + prop);
    ctx.stroke();

    // Captain Lumi (golden lantern-fox) peeking over the rail
    ctx.fillStyle = "#ffbd4a";
    ctx.strokeStyle = "#fff1c2";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, 8); ctx.lineTo(-8, -3); ctx.lineTo(-2, 4);
    ctx.lineTo(2, 4); ctx.lineTo(8, -3); ctx.lineTo(10, 8);
    ctx.arc(0, 10, 11, -0.2, Math.PI + 0.2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Lumi goggles + eyes
    ctx.fillStyle = "#22153b";
    ctx.beginPath();
    ctx.arc(-4, 9, 2, 0, Math.PI * 2);
    ctx.arc(4, 9, 2, 0, Math.PI * 2);
    ctx.fill();

    // Brass-and-wood gondola hull
    var hg = ctx.createLinearGradient(-34, 14, 34, 36);
    hg.addColorStop(0, "#7c422a");
    hg.addColorStop(0.5, "#b5693c");
    hg.addColorStop(1, "#5c2c1c");
    ctx.fillStyle = hg;
    ctx.strokeStyle = "#ffd682";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-34, 16);
    ctx.lineTo(36, 16);
    ctx.quadraticCurveTo(30, 36, 12, 36);
    ctx.lineTo(-18, 36);
    ctx.quadraticCurveTo(-32, 36, -34, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Prow lantern
    ctx.fillStyle = "#fff09c";
    ctx.beginPath();
    ctx.arc(37, 22, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFloatingIsland(ctx, friend, cx, cy, scale, t, revealed, waiting) {
    ctx.save();
    ctx.translate(cx, cy + Math.sin(t * 1.6) * 5);
    ctx.scale(scale, scale);

    // Floating island rocky underside
    var rockG = ctx.createLinearGradient(0, 10, 0, 90);
    rockG.addColorStop(0, "#4e3d6b");
    rockG.addColorStop(1, "#211938");
    ctx.fillStyle = rockG;
    ctx.beginPath();
    ctx.moveTo(-98, 22);
    ctx.quadraticCurveTo(-72, 74, -22, 86);
    ctx.quadraticCurveTo(4, 96, 26, 82);
    ctx.quadraticCurveTo(78, 70, 98, 22);
    ctx.closePath();
    ctx.fill();

    // Lush glowing meadow cap
    var capG = ctx.createLinearGradient(-98, 8, 98, 28);
    capG.addColorStop(0, "#3a7a6c");
    capG.addColorStop(0.5, "#67b887");
    capG.addColorStop(1, "#3d7a72");
    ctx.fillStyle = capG;
    ctx.beginPath();
    ctx.ellipse(0, 22, 102, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Landmark silhouette
    ctx.fillStyle = "#2b1e48";
    ctx.strokeStyle = friend.glow;
    ctx.lineWidth = 2.4;

    var kind = friend.island;
    if (kind === "lighthouse" || kind === "clocktower" || kind === "spire") {
      // Tall glowing tower
      roundRect(ctx, -28, -96, 56, 114, 10);
      ctx.fill(); ctx.stroke();
      // Roof
      ctx.fillStyle = friend.color;
      ctx.beginPath();
      ctx.moveTo(-36, -94); ctx.lineTo(0, -134); ctx.lineTo(36, -94);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Beacon window
      ctx.fillStyle = revealed ? friend.glow : "#ffe89e";
      ctx.beginPath(); ctx.arc(0, -64, 16, 0, Math.PI * 2); ctx.fill();
    } else if (kind === "pagoda" || kind === "teahouse" || kind === "pavilion") {
      // Curved lantern pavilion
      roundRect(ctx, -46, -68, 92, 84, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = friend.color;
      ctx.beginPath();
      ctx.moveTo(-66, -64); ctx.quadraticCurveTo(0, -112, 66, -64);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-46, -94); ctx.quadraticCurveTo(0, -128, 46, -94);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glowing paper door
      ctx.fillStyle = revealed ? friend.glow : "#ffe6a6";
      roundRect(ctx, -18, -36, 36, 48, 16);
      ctx.fill();
    } else if (kind === "windmill") {
      roundRect(ctx, -34, -84, 68, 100, 14);
      ctx.fill(); ctx.stroke();
      // Turning blades
      ctx.save();
      ctx.translate(0, -56);
      ctx.rotate(t * 0.7);
      ctx.strokeStyle = "#ffe59e";
      ctx.lineWidth = 4;
      for (var b = 0; b < 4; b++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
        ctx.fillStyle = friend.color + "cc";
        ctx.fillRect(2, -48, 14, 30);
      }
      ctx.restore();
    } else if (kind === "conservatory" || kind === "observatory") {
      // Glass dome
      ctx.fillStyle = "rgba(180, 240, 255, 0.22)";
      ctx.beginPath();
      ctx.arc(0, 14, 62, Math.PI, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-42, 14); ctx.quadraticCurveTo(0, -52, 42, 14);
      ctx.stroke();
    } else if (kind === "waterfall") {
      // Arching rock & shimmering prism falls
      ctx.fillStyle = "#3a2e62";
      roundRect(ctx, -56, -86, 112, 102, 26);
      ctx.fill(); ctx.stroke();
      var wf = ctx.createLinearGradient(0, -76, 0, 22);
      wf.addColorStop(0, "#a8f0ff");
      wf.addColorStop(0.5, friend.glow);
      wf.addColorStop(1, "#70d6ff");
      ctx.fillStyle = wf;
      roundRect(ctx, -26, -74, 52, 96, 14);
      ctx.fill();
    } else {
      // Peony Archway / Starlight Citadel
      ctx.lineWidth = 10;
      ctx.strokeStyle = friend.color;
      ctx.beginPath();
      ctx.arc(0, 14, 58, Math.PI, 0);
      ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = friend.accent;
      ctx.beginPath();
      ctx.arc(0, 14, 63, Math.PI, 0);
      ctx.stroke();
    }

    // Pulsing tap-me ring while waiting
    if (waiting && !revealed) {
      var ringP = (t * 0.9) % 1;
      ctx.strokeStyle = "rgba(255, 232, 148, " + (1 - ringP).toFixed(2) + ")";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -42, 26 + ringP * 44, 0, Math.PI * 2);
      ctx.stroke();

      // Mystery glowing lantern orb
      var orbG = ctx.createRadialGradient(0, -42, 4, 0, -42, 24);
      orbG.addColorStop(0, "#ffffff");
      orbG.addColorStop(0.5, friend.glow);
      orbG.addColorStop(1, "rgba(255,220,120,0)");
      ctx.fillStyle = orbG;
      ctx.beginPath();
      ctx.arc(0, -42, 24 + Math.sin(t * 5) * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1d1236";
      ctx.font = "900 18px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", 0, -41);
    }

    // Revealed Sky-Friend popping out!
    if (revealed) {
      drawFriendIcon(ctx, friend, 0, -56, 30, Math.max(0, Math.sin(t * 6) * 0.5));
    }

    ctx.restore();
  }

  function drawHarmonyBridge(ctx, bridge, cx, cy, scale, t, litStage, waiting) {
    var f1 = FRIENDS[bridge.pair[0]];
    var f2 = FRIENDS[bridge.pair[1]];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Arched celestial bridge
    ctx.strokeStyle = "rgba(255, 224, 156, 0.85)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 74, 126, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.strokeStyle = litStage >= 2 ? "#ffe89e" : "rgba(255, 220, 140, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 62, 126, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Harmony rainbow ribbon connecting the two friends once lit
    if (litStage >= 2) {
      var rg = ctx.createLinearGradient(-74, -44, 74, -44);
      rg.addColorStop(0, f1.glow);
      rg.addColorStop(0.5, "#fff4b8");
      rg.addColorStop(1, f2.glow);
      ctx.strokeStyle = rg;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-74, -34);
      ctx.quadraticCurveTo(0, -108 - Math.sin(t * 5) * 6, 74, -34);
      ctx.stroke();
    }

    // Left & right friend pedestals
    drawFriendIcon(ctx, f1, -74, -34, 28, litStage >= 1 ? 0.55 + Math.sin(t * 7) * 0.2 : 0);
    drawFriendIcon(ctx, f2, 74, -34, 28, litStage >= 2 ? 0.55 + Math.sin(t * 7 + 1) * 0.2 : 0);

    // Note labels under each friend
    ctx.font = "800 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff5dc";
    ctx.fillText(f1.name + " (" + f1.deg + ")", -74, 12);
    ctx.fillText(f2.name + " (" + f2.deg + ")", 74, 12);

    if (waiting && litStage === 0) {
      var rp = (t * 0.9) % 1;
      ctx.strokeStyle = "rgba(255, 232, 148, " + (1 - rp).toFixed(2) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -48, 30 + rp * 54, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFestivalGate(ctx, gate, cx, cy, scale, t, litCount, waiting) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Grand Torii / Constellation Festival Gate
    ctx.strokeStyle = "#ffd682";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-88, 36); ctx.lineTo(-76, -88);
    ctx.moveTo(88, 36); ctx.lineTo(76, -88);
    ctx.moveTo(-112, -88); ctx.quadraticCurveTo(0, -112, 112, -88);
    ctx.moveTo(-92, -64); ctx.lineTo(92, -64);
    ctx.stroke();

    // Three constellation lantern spots
    var pts = [[-62, -24], [0, -54], [62, -24]];
    if (litCount >= 3) {
      ctx.strokeStyle = "rgba(255, 236, 150, 0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.closePath();
      ctx.stroke();
    }

    for (var k = 0; k < 3; k++) {
      var fr = FRIENDS[gate.notes[k]];
      var isLit = k < litCount;
      ctx.save();
      if (!isLit) ctx.globalAlpha = 0.55;
      drawFriendIcon(ctx, fr, pts[k][0], pts[k][1], 24, isLit ? 0.5 + Math.sin(t * 7 + k) * 0.2 : 0);
      ctx.restore();
      ctx.font = "800 13px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff5dc";
      ctx.fillText(fr.name + " (" + fr.deg + ")", pts[k][0], pts[k][1] + 38);
    }

    if (waiting && litCount === 0) {
      var rp = (t * 0.95) % 1;
      ctx.strokeStyle = "rgba(255, 232, 148, " + (1 - rp).toFixed(2) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -36, 32 + rp * 58, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  /* ----- Main mode controller ----- */
  function create(canvas, opts) {
    opts = opts || {};
    var onSolo = opts.onSolo || function () {};
    var onChord = opts.onChord || function () {};
    var ctx = canvas.getContext("2d");

    var W = 0, H = 0, dpr = 1;
    var running = false;
    var rafId = 0;
    var lastTs = 0;
    var t = 0;

    // Voyage state
    var phase = "opening"; // "opening" | "stop" | "finale" | "ended"
    var stopIdx = -1;      // 0..23
    var waiting = false;
    var busy = false;
    var revealState = 0;   // Act I: 0/1; Act II: 0/1/2; Act III: 0/1/2/3
    var found = [];        // array of 12 booleans
    var harmMode = "triad";
    var autoSail = false;

    // Camera & sky interpolation
    var camX = 0;
    var camTarget = 0;
    var curSky = FRIENDS[0].sky.slice();
    var targetSky = FRIENDS[0].sky.slice();

    // UI banners & bubbles
    var bubbleText = "";
    var bubbleSub = "";
    var chordBadge = "";
    var chordBadgeTimer = 0;

    // Visual effects
    var sparks = [];
    var ribbons = [];
    var dockPulses = new Array(12).fill(0);
    var stars = [];
    var clouds = [];
    var timers = [];

    // Hitboxes (computed each frame for crisp pointer interaction)
    var dockBoxes = [];
    var hudBtns = {};
    var restartBtn = null;

    function initBackdrop() {
      stars = [];
      for (var s = 0; s < 90; s++) {
        stars.push({
          x: Math.random(),
          y: Math.random() * 0.68,
          r: 0.8 + Math.random() * 1.9,
          tw: Math.random() * Math.PI * 2
        });
      }
      clouds = [];
      for (var c = 0; c < 14; c++) {
        clouds.push({
          x: c * 220 + Math.random() * 90,
          y: 0.16 + Math.random() * 0.44,
          w: 90 + Math.random() * 90,
          h: 26 + Math.random() * 20,
          spd: 0.15 + Math.random() * 0.25
        });
      }
    }
    initBackdrop();

    function later(ms, fn) {
      var id = setTimeout(function () {
        timers = timers.filter(function (x) { return x !== id; });
        if (running) fn();
      }, ms);
      timers.push(id);
      return id;
    }
    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function spawnBurst(x, y, color, count) {
      var palette = [color, "#ffe680", "#ffffff", "#ff9e7d", "#8ef2ff"];
      for (var k = 0; k < count; k++) {
        var ang = (k / count) * Math.PI * 2 + Math.random() * 0.45;
        var spd = 75 + Math.random() * 175;
        sparks.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          r: 2.5 + Math.random() * 4,
          col: palette[k % palette.length],
          life: 0.75 + Math.random() * 0.5,
          maxLife: 1.25
        });
      }
    }

    function addRibbon(x1, y1, x2, y2, color) {
      ribbons.push({ x1: x1, y1: y1, x2: x2, y2: y2, color: color, life: 1.2, maxLife: 1.2 });
    }

    function playNoteWithHarmony(noteIdx, delayChordMs) {
      var fr = FRIENDS[noteIdx];
      if (!fr) return;
      dockPulses[noteIdx] = 1;
      onSolo(noteIdx);

      if (harmMode === "solo") {
        chordBadge = fr.name + " · degree " + fr.deg;
        chordBadgeTimer = 2.1;
        return;
      }

      var chord = harmMode === "jazz" ? fr.jazz : fr.triad;
      var label = harmMode === "jazz" ? fr.jazzLabel : fr.triadLabel;
      var wait = typeof delayChordMs === "number" ? delayChordMs : 220;

      later(wait, function () {
        onChord(chord, { root: noteIdx, mode: harmMode, label: label });
        chordBadge = label;
        chordBadgeTimer = 2.6;
        for (var k = 0; k < chord.length; k++) {
          dockPulses[chord[k]] = 1;
        }
        if (dockBoxes.length === 12) {
          var bRoot = dockBoxes[noteIdx];
          for (var m = 1; m < chord.length; m++) {
            var bOther = dockBoxes[chord[m]];
            if (bRoot && bOther) {
              addRibbon(
                bRoot.x + bRoot.w / 2, bRoot.y + 6,
                bOther.x + bOther.w / 2, bOther.y + 6,
                fr.glow
              );
            }
          }
        }
      });
    }

    function goToStop(idx) {
      clearTimers();
      if (idx >= TOTAL_STOPS) {
        startFinale();
        return;
      }
      phase = "stop";
      stopIdx = idx;
      waiting = false;
      busy = false;
      revealState = 0;
      camTarget = (idx + 1) * 1000;
      var st = STOPS[idx];
      targetSky = st.data.sky.slice();

      // Ensure all 12 friends are marked found once Act II begins
      if (st.act >= 2) {
        for (var f = 0; f < 12; f++) found[f] = true;
      }

      bubbleText = st.data.ask;
      bubbleSub = st.actLabel + " · Stop " + (idx + 1) + " of " + TOTAL_STOPS;

      later(520, function () {
        waiting = true;
        if (autoSail) {
          later(950, function () {
            if (waiting && autoSail && stopIdx === idx) triggerCurrentStop();
          });
        }
      });
    }

    function triggerCurrentStop() {
      if (phase === "opening") {
        goToStop(0);
        return;
      }
      if (phase === "ended") {
        reset();
        return;
      }
      if (phase !== "stop" || !waiting || busy) return;

      var st = STOPS[stopIdx];
      waiting = false;
      busy = true;

      var landmarkX = W * 0.64;
      var landmarkY = H * 0.44;

      if (st.type === "island") {
        var fIdx = st.friendIdx;
        var fr = FRIENDS[fIdx];
        found[fIdx] = true;
        revealState = 1;
        bubbleText = fr.say;
        bubbleSub = fr.landmark + " · " + fr.friend + " joined the caravan!";
        playNoteWithHarmony(fIdx, 230);
        spawnBurst(landmarkX, landmarkY - 30, fr.glow, 24);
        later(1650, function () {
          busy = false;
          goToStop(stopIdx + 1);
        });
      } else if (st.type === "bridge") {
        var p = st.data.pair;
        revealState = 1;
        playNoteWithHarmony(p[0], 180);
        spawnBurst(landmarkX - 50, landmarkY - 25, FRIENDS[p[0]].glow, 18);
        bubbleText = FRIENDS[p[0]].name + " (" + FRIENDS[p[0]].deg + ") calls across the bridge…";
        later(760, function () {
          revealState = 2;
          playNoteWithHarmony(p[1], 180);
          spawnBurst(landmarkX + 50, landmarkY - 25, FRIENDS[p[1]].glow, 22);
          bubbleText = st.data.say;
          later(1700, function () {
            busy = false;
            goToStop(stopIdx + 1);
          });
        });
      } else if (st.type === "gate") {
        var notes = st.data.notes;
        revealState = 1;
        onSolo(notes[0]);
        dockPulses[notes[0]] = 1;
        spawnBurst(landmarkX - 48, landmarkY - 20, FRIENDS[notes[0]].glow, 14);
        bubbleText = st.data.title + ": " + FRIENDS[notes[0]].name + "…";

        later(420, function () {
          revealState = 2;
          onSolo(notes[1]);
          dockPulses[notes[1]] = 1;
          spawnBurst(landmarkX, landmarkY - 46, FRIENDS[notes[1]].glow, 16);
          bubbleText = st.data.title + ": " + FRIENDS[notes[0]].name + " – " + FRIENDS[notes[1]].name + "…";
        });

        later(840, function () {
          revealState = 3;
          onSolo(notes[2]);
          dockPulses[notes[2]] = 1;
          spawnBurst(landmarkX + 48, landmarkY - 20, FRIENDS[notes[2]].glow, 20);
          later(220, function () {
            onChord(notes, { mode: "gate", label: st.data.chordLabel });
            chordBadge = st.data.chordLabel;
            chordBadgeTimer = 2.6;
            for (var k = 0; k < notes.length; k++) dockPulses[notes[k]] = 1;
            spawnBurst(landmarkX, landmarkY - 36, "#ffe680", 28);
            bubbleText = st.data.say;
          });
        });

        later(2450, function () {
          busy = false;
          goToStop(stopIdx + 1);
        });
      }
    }

    function startFinale() {
      clearTimers();
      phase = "finale";
      stopIdx = TOTAL_STOPS;
      waiting = false;
      busy = true;
      for (var f = 0; f < 12; f++) found[f] = true;
      camTarget = (TOTAL_STOPS + 1) * 1000;
      targetSky = ["#06081c", "#141845", "#2b2f78", "#6558a6"];
      bubbleText = "Grand Finale! All 12 Lantern Friends sing the Chromatic Symphony!";
      bubbleSub = "12 Notes · C to B · Real Harmony";

      // Ascending 12-note chromatic cascade, uncut: each recording finishes before the next begins.
      var recapAt = [0, 2069, 3671, 5463, 7110, 8638, 10240, 11975, 13744, 15429, 17047, 18679];
      var recapShift = 21095 - (550 + 11 * 320);
      for (var n = 0; n < 12; n++) {
        (function (idx) {
          later(550 + recapAt[idx], function () {
            onSolo(idx);
            dockPulses[idx] = 1;
            var angle = Math.PI + (idx / 11) * Math.PI;
            var fx = W * 0.5 + Math.cos(angle) * Math.min(W * 0.36, 280);
            var fy = H * 0.44 + Math.sin(angle) * Math.min(H * 0.22, 110);
            spawnBurst(fx, fy, FRIENDS[idx].glow, 14);
          });
        })(n);
      }

      // 4-chord chromatic finale cadence voiced in jj's recordings
      var cadence = [
        { at: 4700, notes: [0, 4, 7], label: "C · 1-3-5" },
        { at: 5750, notes: [8, 0, 3, 7], label: "A♭maj7 · ♭6-1-♭3-5" },
        { at: 6800, notes: [3, 7, 10, 2], label: "E♭maj7 · ♭3-5-♭7-2" },
        { at: 7850, notes: [7, 11, 2, 5], label: "G7 · 5-7-2-4" },
        { at: 8900, notes: [0, 4, 7, 11], label: "Cmaj7 · 1-3-5-7" }
      ];
      cadence.forEach(function (c) {
        later(c.at + recapShift, function () {
          onChord(c.notes, { mode: "finale", label: c.label });
          chordBadge = c.label;
          chordBadgeTimer = 2.4;
          c.notes.forEach(function (ni) { dockPulses[ni] = 1; });
          spawnBurst(W * (0.28 + Math.random() * 0.44), H * (0.24 + Math.random() * 0.22), "#ffe680", 26);
        });
      });

      later(10400 + recapShift, function () {
        phase = "ended";
        busy = false;
        bubbleText = "Hooray! You sailed all 12 notes & 24 stops! Tap any lantern to play, or Voyage Again!";
        bubbleSub = "Lumi's Lantern Voyage · Complete";
      });
    }

    function reset() {
      clearTimers();
      phase = "opening";
      stopIdx = -1;
      waiting = true;
      busy = false;
      revealState = 0;
      found = new Array(12).fill(false);
      camX = 0;
      camTarget = 0;
      curSky = FRIENDS[0].sky.slice();
      targetSky = FRIENDS[0].sky.slice();
      sparks = [];
      ribbons = [];
      chordBadge = "";
      chordBadgeTimer = 0;
      bubbleText = "Ahoy! I'm Captain Lumi! Tap anywhere to sail the 12 Sky Islands!";
      bubbleSub = "3 Acts · 24 Stops · All 12 Notes";

      later(2600, function () {
        if (phase === "opening") goToStop(0);
      });
    }

    function skipAhead() {
      if (phase === "opening") { goToStop(0); return; }
      if (phase === "ended") { reset(); return; }
      if (phase === "finale") {
        clearTimers();
        phase = "ended";
        busy = false;
        bubbleText = "Tap any of the 12 lanterns below to play chords, or tap Voyage Again!";
        return;
      }
      // Mark current island found if skipping Act I
      if (stopIdx >= 0 && stopIdx < 12) found[stopIdx] = true;
      goToStop(stopIdx + 1);
    }

    function cycleHarmMode() {
      var idx = HARM_MODES.indexOf(harmMode);
      harmMode = HARM_MODES[(idx + 1) % HARM_MODES.length];
      chordBadge = "Harmony: " + HARM_LABELS[harmMode];
      chordBadgeTimer = 1.8;
    }

    function toggleAutoSail() {
      autoSail = !autoSail;
      if (autoSail && waiting && phase === "stop") {
        triggerCurrentStop();
      } else if (autoSail && phase === "opening") {
        goToStop(0);
      }
    }

    /* ----- Layout & rendering ----- */
    function resize() {
      var rect = canvas.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width || window.innerWidth));
      H = Math.max(280, Math.round(rect.height || window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    function computeDock() {
      dockBoxes = [];
      var compact = W < 680;
      var cols = compact ? 6 : 12;
      var rows = compact ? 2 : 1;
      var padX = compact ? 8 : 14;
      var gap = compact ? 6 : 7;
      var bottomPad = compact ? 10 : 12;
      var rowH = compact ? Math.min(54, Math.max(44, H * 0.088)) : Math.min(68, Math.max(54, H * 0.125));
      var totalH = rows * rowH + (rows - 1) * gap;
      var startY = H - bottomPad - totalH;
      var cellW = (W - padX * 2 - gap * (cols - 1)) / cols;

      for (var k = 0; k < 12; k++) {
        var r = Math.floor(k / cols);
        var c = k % cols;
        dockBoxes.push({
          idx: k,
          x: padX + c * (cellW + gap),
          y: startY + r * (rowH + gap),
          w: cellW,
          h: rowH
        });
      }
      return startY;
    }

    function drawHud() {
      hudBtns = {};
      var compact = W < 560;
      var topY = 12;
      var btnH = compact ? 34 : 38;
      var leftSafe = 68; // clears hold-to-exit button at top-left

      // Progress pill (left-center)
      var pillText = phase === "opening"
        ? "Lumi's Lantern Voyage"
        : phase === "finale" || phase === "ended"
          ? "Grand Symphony · 12/12"
          : (STOPS[stopIdx].act === 1 ? "Act I" : STOPS[stopIdx].act === 2 ? "Act II" : "Act III") +
            " · " + (stopIdx + 1) + "/" + TOTAL_STOPS;

      ctx.font = "800 " + (compact ? 12 : 14) + "px system-ui, -apple-system, sans-serif";
      var pillW = Math.min(compact ? 132 : 210, ctx.measureText(pillText).width + 24);
      ctx.fillStyle = "rgba(18, 12, 42, 0.72)";
      ctx.strokeStyle = "rgba(255, 214, 130, 0.65)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, leftSafe, topY, pillW, btnH, 19);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#ffe9b5";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, leftSafe + pillW / 2, topY + btnH / 2 + 0.5);

      // Right-aligned buttons: Skip, Auto-Sail, Harmony mode
      var rx = W - 12;
      var gap = 7;

      // Skip button
      var skipW = compact ? 42 : 52;
      rx -= skipW;
      hudBtns.skip = { x: rx, y: topY, w: skipW, h: btnH };
      ctx.fillStyle = "rgba(22, 16, 48, 0.76)";
      ctx.strokeStyle = "rgba(255, 214, 130, 0.65)";
      roundRect(ctx, rx, topY, skipW, btnH, 19);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff1cc";
      ctx.fillText("»", rx + skipW / 2, topY + btnH / 2 + 0.5);

      // Auto-Sail (Play/Pause) button
      var sailLabel = autoSail ? "⏸ Sail" : "▶ Sail";
      var sailW = compact ? 64 : 78;
      rx -= (gap + sailW);
      hudBtns.sail = { x: rx, y: topY, w: sailW, h: btnH };
      ctx.fillStyle = autoSail ? "rgba(245, 166, 35, 0.88)" : "rgba(22, 16, 48, 0.76)";
      ctx.strokeStyle = autoSail ? "#fff1b8" : "rgba(255, 214, 130, 0.65)";
      roundRect(ctx, rx, topY, sailW, btnH, 19);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = autoSail ? "#1b1033" : "#fff1cc";
      ctx.fillText(sailLabel, rx + sailW / 2, topY + btnH / 2 + 0.5);

      // Harmony mode button
      var hLabel = HARM_LABELS[harmMode];
      var harmW = compact ? 68 : 88;
      rx -= (gap + harmW);
      hudBtns.harm = { x: rx, y: topY, w: harmW, h: btnH };
      ctx.fillStyle = harmMode === "solo" ? "rgba(22, 16, 48, 0.76)" : "rgba(74, 42, 118, 0.86)";
      ctx.strokeStyle = "#ffd682";
      roundRect(ctx, rx, topY, harmW, btnH, 19);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffe9b5";
      ctx.fillText(hLabel, rx + harmW / 2, topY + btnH / 2 + 0.5);
    }

    function drawBubble(dockTop) {
      if (!bubbleText) return;
      var compact = W < 560;
      var maxW = Math.min(W - 28, 560);
      var bx = (W - maxW) / 2;
      var bh = compact ? 52 : 56;
      var by = Math.max(58, Math.min(dockTop - bh - 12, 62));

      ctx.fillStyle = "rgba(18, 12, 40, 0.82)";
      ctx.strokeStyle = "rgba(255, 218, 140, 0.78)";
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, maxW, bh, 18);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#fff7e3";
      ctx.font = "800 " + (compact ? 13 : 15) + "px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bubbleText, W / 2, by + (bubbleSub ? bh * 0.37 : bh * 0.5), maxW - 22);

      if (bubbleSub) {
        ctx.fillStyle = "#ffd88a";
        ctx.font = "700 " + (compact ? 10.5 : 11.5) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText(bubbleSub, W / 2, by + bh * 0.73, maxW - 22);
      }
    }

    function drawChordBadge(dockTop) {
      if (!chordBadge || chordBadgeTimer <= 0) return;
      var alpha = clamp(chordBadgeTimer / 0.5, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "900 15px system-ui, -apple-system, sans-serif";
      var bw = Math.max(120, ctx.measureText(chordBadge).width + 32);
      var bh = 32;
      var bx = (W - bw) / 2;
      var by = dockTop - bh - 12;
      ctx.fillStyle = "rgba(255, 216, 118, 0.94)";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, bh, 16);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1f1238";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(chordBadge, W / 2, by + bh / 2 + 0.5);
      ctx.restore();
    }

    function drawDock() {
      var compact = W < 680;
      for (var k = 0; k < 12; k++) {
        var b = dockBoxes[k];
        var fr = FRIENDS[k];
        var isFound = !!found[k];
        var p = dockPulses[k];

        ctx.save();
        var lift = p * 6;
        var y = b.y - lift;

        // Lantern tile background
        var bg = ctx.createLinearGradient(b.x, y, b.x, y + b.h);
        if (isFound || p > 0.05) {
          bg.addColorStop(0, fr.color);
          bg.addColorStop(1, "#261646");
        } else {
          bg.addColorStop(0, "rgba(38, 28, 72, 0.85)");
          bg.addColorStop(1, "rgba(20, 14, 42, 0.9)");
        }
        ctx.fillStyle = bg;
        ctx.strokeStyle = p > 0.1 ? "#ffffff" : (isFound ? fr.glow : "rgba(255, 214, 140, 0.35)");
        ctx.lineWidth = p > 0.1 ? 2.8 : 1.6;
        roundRect(ctx, b.x, y, b.w, b.h, 13);
        ctx.fill(); ctx.stroke();

        // Mini friend icon or glowing lantern dot
        var iconR = compact ? 9 : 11;
        if (isFound) {
          drawFriendIcon(ctx, fr, b.x + b.w / 2, y + b.h * 0.31, iconR, p * 0.6);
        } else {
          ctx.fillStyle = fr.color + "aa";
          ctx.beginPath();
          ctx.arc(b.x + b.w / 2, y + b.h * 0.3, iconR * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }

        // Note name + scale degree (zero solfège!)
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 " + (compact ? 12 : 13) + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(fr.name, b.x + b.w / 2, y + b.h * 0.67);

        ctx.fillStyle = "#ffe5a8";
        ctx.font = "700 " + (compact ? 9.5 : 10.5) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText(fr.deg, b.x + b.w / 2, y + b.h * 0.87);

        ctx.restore();
      }
    }

    function drawFrame(dt) {
      t += dt;
      camX = lerp(camX, camTarget, Math.min(1, dt * 4.2));
      for (var c = 0; c < 4; c++) {
        curSky[c] = lerpColor(curSky[c], targetSky[c], Math.min(1, dt * 2.5));
      }
      if (chordBadgeTimer > 0) chordBadgeTimer = Math.max(0, chordBadgeTimer - dt);
      for (var d = 0; d < 12; d++) {
        if (dockPulses[d] > 0) dockPulses[d] = Math.max(0, dockPulses[d] - dt * 2.1);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Sky gradient
      var sg = ctx.createLinearGradient(0, 0, 0, H);
      sg.addColorStop(0, curSky[0]);
      sg.addColorStop(0.36, curSky[1]);
      sg.addColorStop(0.72, curSky[2]);
      sg.addColorStop(1, curSky[3]);
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);

      // 2. Stars & aurora ribbons
      var nightAmt = stopIdx >= 8 || phase === "finale" || phase === "ended" ? 1 : clamp((stopIdx + 1) / 10, 0.22, 0.95);
      for (var s = 0; s < stars.length; s++) {
        var st = stars[s];
        var sx = ((st.x * W - camX * 0.05) % W + W) % W;
        var sy = st.y * H;
        var tw = 0.45 + 0.55 * Math.sin(t * 2.6 + st.tw);
        ctx.fillStyle = "rgba(255, 246, 215, " + (nightAmt * tw).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft aurora wave in Acts II, III, Finale
      if (stopIdx >= 11 || phase === "finale" || phase === "ended") {
        ctx.save();
        var ag = ctx.createLinearGradient(0, H * 0.14, 0, H * 0.46);
        ag.addColorStop(0, "rgba(110, 242, 214, 0)");
        ag.addColorStop(0.42, "rgba(150, 210, 255, 0.20)");
        ag.addColorStop(0.75, "rgba(190, 130, 255, 0.12)");
        ag.addColorStop(1, "rgba(190, 130, 255, 0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, H * 0.28);
        for (var ax = 0; ax <= W; ax += 40) {
          ctx.lineTo(ax, H * 0.24 + Math.sin(ax * 0.012 + t * 1.1) * 24);
        }
        ctx.lineTo(W, H * 0.45);
        ctx.lineTo(0, H * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 3. Parallax distant clouds
      for (var cl = 0; cl < clouds.length; cl++) {
        var cObj = clouds[cl];
        var span = W + 360;
        var cx = ((cObj.x - camX * 0.22 - t * 10 * cObj.spd) % span + span) % span - 180;
        var cy = cObj.y * H;
        ctx.fillStyle = "rgba(255, 240, 224, 0.16)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, cObj.w * 0.5, cObj.h * 0.5, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - cObj.w * 0.26, cy + 4, cObj.w * 0.34, cObj.h * 0.42, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cObj.w * 0.26, cy + 5, cObj.w * 0.32, cObj.h * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      var dockTop = computeDock();
      var stageMidY = (118 + dockTop) * 0.5;
      var stageScale = clamp(Math.min(W / 760, (dockTop - 110) / 340), 0.62, 1.18);

      // 4. Current stop world landmark (parallax scroll)
      if (phase === "stop" && stopIdx >= 0 && stopIdx < TOTAL_STOPS) {
        var curStop = STOPS[stopIdx];
        var offsetPx = (camTarget - camX) * 0.72;
        var lx = W * 0.67 + offsetPx;
        var ly = stageMidY + 14;
        if (curStop.type === "island") {
          drawFloatingIsland(ctx, curStop.data, lx, ly, stageScale, t, revealState >= 1, waiting);
        } else if (curStop.type === "bridge") {
          drawHarmonyBridge(ctx, curStop.data, lx - W * 0.04, ly + 8, stageScale, t, revealState, waiting);
        } else if (curStop.type === "gate") {
          drawFestivalGate(ctx, curStop.data, lx - W * 0.04, ly + 8, stageScale, t, revealState, waiting);
        }
      }

      // 5. Grand Finale / Ended 12-Lantern Arc
      if (phase === "finale" || phase === "ended") {
        var arcRx = Math.min(W * 0.38, 300);
        var arcRy = Math.min((dockTop - 140) * 0.34, 108);
        var arcCy = stageMidY + 24;
        for (var fn = 0; fn < 12; fn++) {
          var ang = Math.PI + (fn / 11) * Math.PI;
          var fx = W * 0.5 + Math.cos(ang) * arcRx;
          var fy = arcCy + Math.sin(ang) * arcRy + Math.sin(t * 2.4 + fn * 0.5) * 6;
          drawFriendIcon(ctx, FRIENDS[fn], fx, fy, 17 * stageScale, dockPulses[fn] * 0.9);
        }
      }

      // 6. Captain Lumi's Skyship + trailing Lantern Gondola caravan!
      var shipX = phase === "finale" || phase === "ended" ? W * 0.5 : W * 0.28;
      var shipY = phase === "finale" || phase === "ended" ? stageMidY + 42 : stageMidY + 8;
      var bob = Math.sin(t * 2.4) * 7;

      // Trailing found lantern gondolas (show up to 6 closest behind ship in flight)
      if (phase !== "finale" && phase !== "ended") {
        var foundIds = [];
        for (var fi = 0; fi < 12; fi++) if (found[fi]) foundIds.push(fi);
        var shown = foundIds.slice(-6);
        for (var gi = 0; gi < shown.length; gi++) {
          var fObj = FRIENDS[shown[shown.length - 1 - gi]];
          var gx = shipX - (gi + 1) * (36 * stageScale) - 18 * stageScale;
          var gy = shipY + 12 + Math.sin(t * 2.8 - gi * 0.7) * 6;
          if (gx > -30) {
            ctx.strokeStyle = "rgba(255, 224, 150, 0.55)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(gx + 14 * stageScale, gy);
            ctx.lineTo(gx + 34 * stageScale, gy);
            ctx.stroke();
            drawFriendIcon(ctx, fObj, gx, gy, 13 * stageScale, dockPulses[fObj.idx] * 0.7);
          }
        }
      }

      drawSkyship(ctx, shipX, shipY, stageScale * 0.95, t, bob);

      // 7. Harmony ribbons
      for (var ri = ribbons.length - 1; ri >= 0; ri--) {
        var rb = ribbons[ri];
        rb.life -= dt;
        if (rb.life <= 0) { ribbons.splice(ri, 1); continue; }
        var a = clamp(rb.life / rb.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = rb.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(rb.x1, rb.y1);
        var midX = (rb.x1 + rb.x2) / 2;
        var archH = Math.min(90, Math.abs(rb.x2 - rb.x1) * 0.32 + 24);
        ctx.quadraticCurveTo(midX, Math.min(rb.y1, rb.y2) - archH, rb.x2, rb.y2);
        ctx.stroke();
        ctx.restore();
      }

      // 8. Sparks / Lantern fireworks
      for (var pi = sparks.length - 1; pi >= 0; pi--) {
        var sp = sparks[pi];
        sp.life -= dt;
        if (sp.life <= 0) { sparks.splice(pi, 1); continue; }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        ctx.fillStyle = sp.col;
        ctx.globalAlpha = clamp(sp.life / sp.maxLife, 0, 1);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 9. Restart button at ended phase
      restartBtn = null;
      if (phase === "ended") {
        var rw = 190, rh = 44;
        var rx = (W - rw) / 2;
        var ry = dockTop - rh - 18;
        restartBtn = { x: rx, y: ry, w: rw, h: rh };
        ctx.fillStyle = "#f7b538";
        ctx.strokeStyle = "#fff5d6";
        ctx.lineWidth = 2.4;
        roundRect(ctx, rx, ry, rw, rh, 22);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1c1038";
        ctx.font = "900 16px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Voyage Again!", W / 2, ry + rh / 2 + 0.5);
      } else {
        drawChordBadge(dockTop);
      }

      // 10. HUD, Story Bubble & 12-Lantern Dock
      drawHud();
      drawBubble(dockTop);
      drawDock();

      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      drawFrame(dt);
      rafId = requestAnimationFrame(loop);
    }

    function hit(box, x, y) {
      return box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
    }

    function onPointerDown(e) {
      if (!running) return;
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;

      if (hit(hudBtns.skip, x, y)) { skipAhead(); return; }
      if (hit(hudBtns.sail, x, y)) { toggleAutoSail(); return; }
      if (hit(hudBtns.harm, x, y)) { cycleHarmMode(); return; }
      if (hit(restartBtn, x, y)) { reset(); return; }

      // Check 12-Lantern Dock first (all 12 chromatic notes playable anytime!)
      for (var k = 0; k < dockBoxes.length; k++) {
        if (hit(dockBoxes[k], x, y)) {
          var b = dockBoxes[k];
          playNoteWithHarmony(k, 210);
          spawnBurst(b.x + b.w / 2, b.y + 8, FRIENDS[k].glow, 12);
          return;
        }
      }

      // Otherwise tapping anywhere on the sky advances the current stop (just like Pip's Paper Parade!)
      if (phase === "opening" || (phase === "stop" && waiting)) {
        triggerCurrentStop();
      } else {
        spawnBurst(x, y, "#ffe48f", 10);
      }
    }

    function onKeyDown(e) {
      if (!running || e.repeat) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); triggerCurrentStop(); }
      else if (e.key === "ArrowRight") { skipAhead(); }
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", resize);

    return {
      start: function () {
        resize();
        running = true;
        lastTs = 0;
        reset();
        window.addEventListener("keydown", onKeyDown);
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      },
      stop: function () {
        running = false;
        clearTimers();
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        window.removeEventListener("keydown", onKeyDown);
      },
      trigger: triggerCurrentStop,
      skip: skipAhead,
      playNote: function (idx) { playNoteWithHarmony(idx, 200); },
      setHarmMode: function (m) { if (HARM_MODES.indexOf(m) >= 0) harmMode = m; },
      state: function () {
        return {
          phase: phase,
          stopIdx: stopIdx,
          totalStops: TOTAL_STOPS,
          harmMode: harmMode,
          autoSail: autoSail,
          foundCount: found.filter(Boolean).length
        };
      }
    };
  }

  /* ----- Menu card preview canvas ----- */
  function drawPreview(canvas) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(220, Math.round(rect.width || 300));
    var h = Math.max(70, Math.round(rect.height || 84));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#150e36");
    bg.addColorStop(0.55, "#422164");
    bg.addColorStop(1, "#9c435a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Stars
    for (var s = 0; s < 22; s++) {
      ctx.fillStyle = "rgba(255, 244, 210, " + (0.35 + (s % 4) * 0.16) + ")";
      ctx.beginPath();
      ctx.arc((s * 37) % w, (s * 19) % (h * 0.72), 1 + (s % 2) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mini Lumi skyship on the left
    drawSkyship(ctx, w * 0.18, h * 0.56, 0.48, 0.6, 0);

    // All 12 colorful glowing chromatic lanterns arcing across the sky!
    for (var k = 0; k < 12; k++) {
      var lx = w * 0.34 + (k / 11) * (w * 0.6);
      var ly = h * 0.56 - Math.sin((k / 11) * Math.PI) * (h * 0.28);
      var fr = FRIENDS[k];
      ctx.fillStyle = fr.color;
      ctx.strokeStyle = fr.accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(lx, ly, 6.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  window.LanternVoyage = {
    create: create,
    drawPreview: drawPreview,
    FRIENDS: FRIENDS,
    TOTAL_STOPS: TOTAL_STOPS
  };
})();
