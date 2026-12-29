/* Clover's Peek-a-Boo Meadow (38th mode):
   A cozy, talking, illustrated peek-a-boo picture book for a two-year-old across all 12
   chromatic notes (17 pages + hardcover). Each page warmly narrates the scene, lets her tap
   and explore 3 animated storybook props in the picture, and hides a cute animal friend in a
   cozy spot ("Ooh, what's hiding inside? Tap!"). Tapping reveals the friend with jj's real
   chromatic recording + lush harmony voiced strictly from jj's C4..B4 recordings. */
(function () {
  "use strict";

  var ANIMALS = [
    { idx: 0,  id: "C4",  name: "C",  deg: "1",  animal: "fox",      label: "Little Fox",    color: "#E4663A", belly: "#FFF0D8", chord: [0, 4, 7],    chordName: "C" },
    { idx: 1,  id: "Cs4", name: "D♭", deg: "♭2", animal: "snail",    label: "Baby Snail",    color: "#36A89D", belly: "#F7DF9C", chord: [1, 5, 8],    chordName: "D♭" },
    { idx: 2,  id: "D4",  name: "D",  deg: "2",  animal: "bear",     label: "Honey Bear",    color: "#B86E3C", belly: "#F2CFA5", chord: [2, 5, 9],    chordName: "Dm" },
    { idx: 3,  id: "Ds4", name: "E♭", deg: "♭3", animal: "lamb",     label: "Woolly Lamb",   color: "#F7F3EA", belly: "#E8C3B0", chord: [3, 7, 10],   chordName: "E♭" },
    { idx: 4,  id: "E4",  name: "E",  deg: "3",  animal: "owl",      label: "Sleepy Owl",    color: "#7B5B44", belly: "#EFE0C2", chord: [4, 7, 11],   chordName: "Em" },
    { idx: 5,  id: "F4",  name: "F",  deg: "4",  animal: "bee",      label: "Bumble Bee",    color: "#F3BE2A", belly: "#3E2B1E", chord: [5, 9, 0],    chordName: "F" },
    { idx: 6,  id: "Fs4", name: "G♭", deg: "♭5", animal: "frog",     label: "Green Frog",    color: "#69B34C", belly: "#DDF5B0", chord: [6, 10, 1],   chordName: "G♭" },
    { idx: 7,  id: "G4",  name: "G",  deg: "5",  animal: "duck",     label: "Little Duck",   color: "#F7C932", belly: "#F08533", chord: [7, 11, 2],   chordName: "G" },
    { idx: 8,  id: "Gs4", name: "A♭", deg: "♭6", animal: "bunny",    label: "Fluffy Bunny",  color: "#E8DFD5", belly: "#F5B8C6", chord: [8, 0, 3],    chordName: "A♭" },
    { idx: 9,  id: "A4",  name: "A",  deg: "6",  animal: "cat",      label: "Tabby Cat",     color: "#E69244", belly: "#FFF1DC", chord: [9, 0, 4],    chordName: "Am" },
    { idx: 10, id: "As4", name: "B♭", deg: "♭7", animal: "hedgehog", label: "Baby Hedgehog", color: "#8B6A50", belly: "#F2DEC6", chord: [10, 2, 5],   chordName: "B♭" },
    { idx: 11, id: "B4",  name: "B",  deg: "7",  animal: "pup",      label: "Firefly Pup",   color: "#D49B54", belly: "#FFF5C0", chord: [11, 2, 5, 7], chordName: "G7" }
  ];

  var PAGES = [
    {
      num: 1, type: "single", friends: [0], spot: "teapot",
      sky: ["#9fd8f5", "#d9f0fa", "#fff4d9"], hill: "#8bc973", hillBack: "#a5d88b",
      askKey: "p1-ask", askText: "Ooh! Look at the big cozy teapot! What’s hiding inside? Tap the teapot!",
      sayKey: "p1-say", sayText: "Peek-a-boo! Hello, little Fox! Listen to C!",
      props: [
        { kind: "sun", x: 0.16, y: 0.21, key: "prop-sun", note: 4 },
        { kind: "cloud", x: 0.80, y: 0.20, key: "prop-cloud", note: 7 },
        { kind: "flower", x: 0.18, y: 0.74, key: "prop-flower", note: 0 }
      ]
    },
    {
      num: 2, type: "single", friends: [1], spot: "mushroom",
      sky: ["#a9daf7", "#e2f2fa", "#fef2e2"], hill: "#7ec278", hillBack: "#9ed492",
      askKey: "p2-ask", askText: "Look at the polka-dot mushroom! Who is hiding under there? Tap it!",
      sayKey: "p2-say", sayText: "Peek-a-boo! Hello, baby Snail! That’s D♭!",
      props: [
        { kind: "cloud", x: 0.20, y: 0.21, key: "prop-cloud", note: 5 },
        { kind: "bee", x: 0.80, y: 0.27, key: "prop-bee", note: 8 },
        { kind: "flower", x: 0.82, y: 0.74, key: "prop-flower", note: 1 }
      ]
    },
    {
      num: 3, type: "single", friends: [2], spot: "basket",
      sky: ["#96d5f5", "#d4eefc", "#fff3cf"], hill: "#88c76b", hillBack: "#a8d986",
      askKey: "p3-ask", askText: "Ooh, a yummy picnic basket! Who is hiding inside? Tap the basket!",
      sayKey: "p3-say", sayText: "Peek-a-boo! Hello, Honey Bear! Listen to D!",
      props: [
        { kind: "sun", x: 0.83, y: 0.20, key: "prop-sun", note: 9 },
        { kind: "bird", x: 0.19, y: 0.26, key: "prop-bird", note: 5 },
        { kind: "flower", x: 0.17, y: 0.75, key: "prop-flower", note: 2 }
      ]
    },
    {
      num: 4, type: "single", friends: [3], spot: "barn",
      sky: ["#8ecff2", "#d0ecfa", "#fff2d6"], hill: "#8bc668", hillBack: "#a6d687",
      askKey: "p4-ask", askText: "Look at the little red barn door! Who is hiding behind it? Tap!",
      sayKey: "p4-say", sayText: "Peek-a-boo! Hello, Woolly Lamb! That’s E♭!",
      props: [
        { kind: "cloud", x: 0.18, y: 0.20, key: "prop-cloud", note: 7 },
        { kind: "sun", x: 0.83, y: 0.20, key: "prop-sun", note: 10 },
        { kind: "flower", x: 0.82, y: 0.74, key: "prop-flower", note: 3 }
      ]
    },
    {
      num: 5, type: "single", friends: [4], spot: "tree",
      sky: ["#a5d4f0", "#dceef7", "#fae9cf"], hill: "#79ba6d", hillBack: "#97cb86",
      askKey: "p5-ask", askText: "Ooh, a cozy hollow oak tree! Who is peeking out? Tap the tree!",
      sayKey: "p5-say", sayText: "Peek-a-boo! Hoo-hoo! Hello, Sleepy Owl! Listen to E!",
      props: [
        { kind: "bird", x: 0.80, y: 0.24, key: "prop-bird", note: 11 },
        { kind: "cloud", x: 0.19, y: 0.21, key: "prop-cloud", note: 7 },
        { kind: "flower", x: 0.18, y: 0.74, key: "prop-flower", note: 4 }
      ]
    },
    {
      num: 6, type: "single", friends: [5], spot: "sunflower",
      sky: ["#8ad0f7", "#d3f0ff", "#fff5cc"], hill: "#89cb6a", hillBack: "#a6dc88",
      askKey: "p6-ask", askText: "Look at that giant yellow sunflower! Who is hiding in the petals? Tap!",
      sayKey: "p6-say", sayText: "Peek-a-boo! Buzz, buzz! Hello, Bumble Bee! Listen to F!",
      props: [
        { kind: "sun", x: 0.17, y: 0.20, key: "prop-sun", note: 0 },
        { kind: "bee", x: 0.80, y: 0.28, key: "prop-bee", note: 9 },
        { kind: "flower", x: 0.81, y: 0.75, key: "prop-flower", note: 5 }
      ]
    },
    {
      num: 7, type: "single", friends: [6], spot: "pond",
      sky: ["#9edaf2", "#d8f4f8", "#eef8df"], hill: "#75bd78", hillBack: "#94cf93",
      askKey: "p7-ask", askText: "Ooh, a splashy lily-pad pond! Who is hiding by the pads? Tap the pond!",
      sayKey: "p7-say", sayText: "Peek-a-boo! Ribbit! Hello, Green Frog! That’s G♭!",
      props: [
        { kind: "cloud", x: 0.20, y: 0.21, key: "prop-cloud", note: 10 },
        { kind: "bird", x: 0.81, y: 0.24, key: "prop-bird", note: 1 },
        { kind: "flower", x: 0.17, y: 0.73, key: "prop-flower", note: 6 }
      ]
    },
    {
      num: 8, type: "single", friends: [7], spot: "wateringcan",
      sky: ["#9cd5f2", "#d9f0fa", "#fff1d0"], hill: "#84c46c", hillBack: "#a0d48a",
      askKey: "p8-ask", askText: "Look at the garden watering can! Who is hiding inside? Tap!",
      sayKey: "p8-say", sayText: "Peek-a-boo! Quack, quack! Hello, Little Duck! Listen to G!",
      props: [
        { kind: "sun", x: 0.82, y: 0.20, key: "prop-sun", note: 2 },
        { kind: "flower", x: 0.18, y: 0.74, key: "prop-flower", note: 11 },
        { kind: "bee", x: 0.21, y: 0.28, key: "prop-bee", note: 7 }
      ]
    },
    {
      num: 9, type: "single", friends: [8], spot: "bush",
      sky: ["#c5c7ee", "#ebd9eb", "#ffe7c8"], hill: "#7cb86c", hillBack: "#97c986",
      askKey: "p9-ask", askText: "Ooh, a wiggly berry bush! Who is hiding in the leaves? Tap the bush!",
      sayKey: "p9-say", sayText: "Peek-a-boo! Hop, hop! Hello, Fluffy Bunny! That’s A♭!",
      props: [
        { kind: "sun", x: 0.18, y: 0.21, key: "prop-sun", note: 0 },
        { kind: "bird", x: 0.80, y: 0.25, key: "prop-bird", note: 3 },
        { kind: "flower", x: 0.82, y: 0.75, key: "prop-flower", note: 8 }
      ]
    },
    {
      num: 10, type: "single", friends: [9], spot: "haystack",
      sky: ["#c7b8e6", "#f2d2c9", "#ffe2a8"], hill: "#8ab55c", hillBack: "#a4c678",
      askKey: "p10-ask", askText: "Look at the big golden haystack! Who is napping in there? Tap!",
      sayKey: "p10-say", sayText: "Peek-a-boo! Meow! Hello, Tabby Cat! Listen to A!",
      props: [
        { kind: "cloud", x: 0.20, y: 0.20, key: "prop-cloud", note: 4 },
        { kind: "sun", x: 0.82, y: 0.22, key: "prop-sun", note: 0 },
        { kind: "flower", x: 0.18, y: 0.74, key: "prop-flower", note: 9 }
      ]
    },
    {
      num: 11, type: "single", friends: [10], spot: "log",
      sky: ["#7a88c4", "#c5a9cf", "#f8d3b8"], hill: "#6da364", hillBack: "#84b57b",
      askKey: "p11-ask", askText: "Ooh, a mossy hollow log! Who is curled up inside? Tap the log!",
      sayKey: "p11-say", sayText: "Peek-a-boo! Hello, Baby Hedgehog! That’s B♭!",
      props: [
        { kind: "star", x: 0.20, y: 0.21, key: "prop-star", note: 2 },
        { kind: "cloud", x: 0.80, y: 0.22, key: "prop-cloud", note: 5 },
        { kind: "flower", x: 0.82, y: 0.75, key: "prop-flower", note: 10 }
      ]
    },
    {
      num: 12, type: "single", friends: [11], spot: "tent",
      sky: ["#3a4882", "#6e6aa3", "#c89bb5"], hill: "#53845d", hillBack: "#689870",
      askKey: "p12-ask", askText: "Look at the starry meadow tent! Who is glowing inside? Tap the tent!",
      sayKey: "p12-say", sayText: "Peek-a-boo! Woof! Hello, Firefly Pup! Listen to B!",
      props: [
        { kind: "star", x: 0.18, y: 0.20, key: "prop-star", note: 7 },
        { kind: "star", x: 0.82, y: 0.21, key: "prop-star", note: 2 },
        { kind: "flower", x: 0.18, y: 0.75, key: "prop-flower", note: 11 }
      ]
    },
    // Cozy Harmony Encore Pages (13..16)
    {
      num: 13, type: "group", friends: [0, 8], chord: [0, 4, 7, 8], spot: "blanket",
      sky: ["#9ed8f5", "#def2fc", "#fff3d6"], hill: "#86c770", hillBack: "#a4d88c",
      askKey: "p13-ask", askText: "Wait! Look under the patchwork blanket! Who is hiding together? Tap!",
      sayKey: "p13-say", sayText: "Peek-a-boo! Fox and Bunny are singing together!",
      props: [
        { kind: "sun", x: 0.17, y: 0.20, key: "prop-sun", note: 0 },
        { kind: "cloud", x: 0.82, y: 0.21, key: "prop-cloud", note: 8 },
        { kind: "flower", x: 0.82, y: 0.75, key: "prop-flower", note: 4 }
      ]
    },
    {
      num: 14, type: "group", friends: [2, 9], chord: [2, 5, 9, 0], spot: "fence",
      sky: ["#a2d6f4", "#e3f1fa", "#fff1d2"], hill: "#84c36d", hillBack: "#a2d688",
      askKey: "p14-ask", askText: "Ooh, someone is giggling behind the rainbow fence! Tap the fence!",
      sayKey: "p14-say", sayText: "Peek-a-boo! Bear and Cat are singing in harmony!",
      props: [
        { kind: "bird", x: 0.18, y: 0.24, key: "prop-bird", note: 2 },
        { kind: "sun", x: 0.82, y: 0.20, key: "prop-sun", note: 9 },
        { kind: "flower", x: 0.18, y: 0.75, key: "prop-flower", note: 5 }
      ]
    },
    {
      num: 15, type: "group", friends: [3, 10], chord: [3, 7, 10, 2], spot: "wagon",
      sky: ["#a8d6f0", "#e6eef8", "#ffead1"], hill: "#7fbe6d", hillBack: "#9bd186",
      askKey: "p15-ask", askText: "Look inside the little meadow wagon! Who is riding together? Tap!",
      sayKey: "p15-say", sayText: "Peek-a-boo! Lamb and Hedgehog are singing together!",
      props: [
        { kind: "cloud", x: 0.20, y: 0.20, key: "prop-cloud", note: 3 },
        { kind: "bee", x: 0.80, y: 0.26, key: "prop-bee", note: 10 },
        { kind: "flower", x: 0.82, y: 0.75, key: "prop-flower", note: 7 }
      ]
    },
    {
      num: 16, type: "group", friends: [5, 6, 7], chord: [5, 9, 0, 7], spot: "umbrella",
      sky: ["#97d2f2", "#d8f0fc", "#fff0cc"], hill: "#82c56f", hillBack: "#a1d78b",
      askKey: "p16-ask", askText: "Ooh, a giant umbrella! Who is hiding underneath? Tap the umbrella!",
      sayKey: "p16-say", sayText: "Peek-a-boo! Bee, Frog, and Duck are singing a happy chord!",
      props: [
        { kind: "sun", x: 0.18, y: 0.20, key: "prop-sun", note: 5 },
        { kind: "bird", x: 0.81, y: 0.24, key: "prop-bird", note: 7 },
        { kind: "flower", x: 0.18, y: 0.75, key: "prop-flower", note: 6 }
      ]
    },
    // Page 17: Grand Meadow Finale
    {
      num: 17, type: "finale", friends: [0,1,2,3,4,5,6,7,8,9,10,11], spot: "finale",
      sky: ["#87cdf5", "#d4eefc", "#fff3cb"], hill: "#83c66c", hillBack: "#a3d888",
      askKey: "end-ask", askText: "Hooray! All twelve meadow friends are here! Tap to sing together!",
      sayKey: "end-say", sayText: "What a wonderful day in the meadow! Want to read again?",
      props: [
        { kind: "sun", x: 0.16, y: 0.20, key: "prop-sun", note: 0 },
        { kind: "cloud", x: 0.82, y: 0.20, key: "prop-cloud", note: 7 }
      ]
    }
  ];

  var VOICE_KEYS = ["cover", "prop-sun", "prop-cloud", "prop-flower", "prop-bird", "prop-bee", "prop-star"];
  PAGES.forEach(function (p) {
    VOICE_KEYS.push(p.askKey);
    VOICE_KEYS.push(p.sayKey);
  });

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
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

  /* ----- Warm Storybook Illustrations ----- */
  function drawAnimal(ctx, a, x, y, r, bounce) {
    var sc = 1 + (bounce || 0) * 0.16;
    ctx.save();
    ctx.translate(x, y - (bounce || 0) * 14);
    ctx.scale(sc, sc);

    // Soft paper-cut drop shadow
    ctx.fillStyle = "rgba(74, 48, 24, 0.16)";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.92, r * 0.72, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#4d321e";
    ctx.lineWidth = Math.max(2, r * 0.075);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    var k = a.animal;
    if (k === "fox" || k === "cat") {
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.moveTo(-r * 0.74, -r * 0.12);
      ctx.lineTo(-r * 0.56, -r * 1.04);
      ctx.lineTo(-r * 0.10, -r * 0.62);
      ctx.lineTo(r * 0.10, -r * 0.62);
      ctx.lineTo(r * 0.56, -r * 1.04);
      ctx.lineTo(r * 0.74, -r * 0.12);
      ctx.arc(0, r * 0.12, r * 0.78, -0.25, Math.PI + 0.25);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.belly;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.34, r * 0.46, r * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (k === "bunny") {
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.92, r * 0.21, r * 0.56, -0.14, 0, Math.PI * 2);
      ctx.ellipse(r * 0.32, -r * 0.92, r * 0.21, r * 0.56, 0.14, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.belly;
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.90, r * 0.10, r * 0.36, -0.14, 0, Math.PI * 2);
      ctx.ellipse(r * 0.32, -r * 0.90, r * 0.10, r * 0.36, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.arc(0, r * 0.10, r * 0.76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (k === "bear" || k === "pup" || k === "hedgehog") {
      ctx.fillStyle = a.color;
      if (k === "pup") {
        ctx.beginPath();
        ctx.ellipse(-r * 0.72, r * 0.05, r * 0.24, r * 0.46, 0.25, 0, Math.PI * 2);
        ctx.ellipse(r * 0.72, r * 0.05, r * 0.24, r * 0.46, -0.25, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-r * 0.54, -r * 0.52, r * 0.26, 0, Math.PI * 2);
        ctx.arc(r * 0.54, -r * 0.52, r * 0.26, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, r * 0.10, r * 0.78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.belly;
      ctx.beginPath(); ctx.ellipse(0, r * 0.30, r * 0.42, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    } else if (k === "lamb") {
      ctx.fillStyle = a.color;
      for (var fl = 0; fl < 8; fl++) {
        var ang = (fl / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r * 0.48, r * 0.06 + Math.sin(ang) * r * 0.44, r * 0.38, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = a.belly;
      ctx.beginPath(); ctx.arc(0, r * 0.14, r * 0.56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (k === "owl" || k === "duck") {
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.ellipse(-r * 0.62, r * 0.22, r * 0.34, r * 0.22, -0.35, 0, Math.PI * 2);
      ctx.ellipse(r * 0.62, r * 0.22, r * 0.34, r * 0.22, 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.74, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F28B30";
      ctx.beginPath();
      ctx.moveTo(-r * 0.20, r * 0.14); ctx.lineTo(r * 0.20, r * 0.14); ctx.lineTo(0, r * 0.40);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (k === "bee") {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.ellipse(-r * 0.46, -r * 0.50, r * 0.34, r * 0.24, -0.4, 0, Math.PI * 2);
      ctx.ellipse(r * 0.46, -r * 0.50, r * 0.34, r * 0.24, 0.4, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(0, r * 0.10, r * 0.80, r * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.belly;
      ctx.fillRect(-r * 0.52, r * 0.06, r * 1.04, r * 0.16);
      ctx.fillRect(-r * 0.44, r * 0.32, r * 0.88, r * 0.14);
    } else if (k === "frog") {
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.arc(-r * 0.44, -r * 0.52, r * 0.28, 0, Math.PI * 2);
      ctx.arc(r * 0.44, -r * 0.52, r * 0.28, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.82, r * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.belly;
      ctx.beginPath(); ctx.ellipse(0, r * 0.34, r * 0.52, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // Snail
      ctx.fillStyle = a.belly;
      ctx.beginPath(); ctx.arc(r * 0.22, -r * 0.04, r * 0.58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(-r * 0.22, r * 0.22, r * 0.56, r * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Friendly big storybook eyes + rosy cheeks + smile
    var ex = k === "snail" ? -r * 0.22 : 0;
    var ey = k === "frog" ? -r * 0.50 : -r * 0.04;
    var es = k === "frog" ? r * 0.44 : r * 0.26;
    ctx.fillStyle = "#2b1c12";
    ctx.beginPath();
    ctx.arc(ex - es, ey, Math.max(2.6, r * 0.115), 0, Math.PI * 2);
    ctx.arc(ex + es, ey, Math.max(2.6, r * 0.115), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - es - r * 0.03, ey - r * 0.04, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
    ctx.arc(ex + es - r * 0.03, ey - r * 0.04, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(242, 128, 120, 0.55)";
    ctx.beginPath();
    ctx.arc(ex - r * 0.42, r * 0.14, r * 0.12, 0, Math.PI * 2);
    ctx.arc(ex + r * 0.42, r * 0.14, r * 0.12, 0, Math.PI * 2);
    ctx.fill();

    if (k !== "owl" && k !== "duck") {
      ctx.strokeStyle = "#2b1c12";
      ctx.lineWidth = Math.max(2, r * 0.075);
      ctx.beginPath();
      ctx.arc(ex, r * 0.18, r * 0.20, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProp(ctx, prop, px, py, scale, t, pulse) {
    ctx.save();
    ctx.translate(px, py);
    var sc = scale * (1 + pulse * 0.24);
    ctx.scale(sc, sc);
    ctx.strokeStyle = "#5a3d24";
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";

    if (prop.kind === "sun") {
      ctx.rotate(Math.sin(t * 1.4) * 0.08 + pulse * 0.45);
      ctx.strokeStyle = "#f4a826";
      ctx.lineWidth = 4.5;
      for (var r = 0; r < 10; r++) {
        var a = (r / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
        ctx.lineTo(Math.cos(a) * 43, Math.sin(a) * 43);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffd954";
      ctx.strokeStyle = "#d4881c";
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4d321e";
      ctx.beginPath(); ctx.arc(-8, -3, 2.8, 0, Math.PI * 2); ctx.arc(8, -3, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 3, 7, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (prop.kind === "cloud") {
      ctx.translate(Math.sin(t * 1.1) * 4, -pulse * 10);
      ctx.fillStyle = "#ffffff";
      [[-22, 6, 18], [0, -4, 24], [24, 6, 17], [0, 10, 22]].forEach(function (c) {
        ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "#5a4638";
      ctx.beginPath(); ctx.arc(-6, 4, 2.2, 0, Math.PI * 2); ctx.arc(8, 4, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === "flower") {
      ctx.rotate(Math.sin(t * 2 + px) * 0.08 + pulse * 0.25);
      ctx.strokeStyle = "#4b9144";
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.stroke();
      ctx.fillStyle = "#ff85a2";
      ctx.strokeStyle = "#b84d69";
      ctx.lineWidth = 2;
      for (var p = 0; p < 6; p++) {
        var pa = (p / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(pa) * 14, Math.sin(pa) * 14, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#ffe05d";
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (prop.kind === "bird") {
      ctx.translate(0, Math.sin(t * 3) * 4 - pulse * 12);
      ctx.fillStyle = "#5aa9e6";
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd15c";
      ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(31, 1); ctx.lineTo(20, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b1c12";
      ctx.beginPath(); ctx.arc(10, -4, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (prop.kind === "bee") {
      ctx.translate(Math.sin(t * 4) * 6, Math.cos(t * 5) * 4 - pulse * 10);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath(); ctx.ellipse(-5, -14, 9, 6, -0.4, 0, Math.PI * 2); ctx.ellipse(6, -14, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3d291a";
      ctx.fillRect(-5, -11, 5, 22); ctx.fillRect(4, -10, 4, 20);
    } else {
      // Twinkling star
      ctx.rotate(t * 0.4 + pulse * 0.8);
      ctx.fillStyle = "#ffe57f";
      ctx.strokeStyle = "#d99d26";
      ctx.beginPath();
      for (var s = 0; s < 10; s++) {
        var sa = -Math.PI / 2 + (s * Math.PI) / 5;
        var sr = s % 2 ? 12 : 25;
        if (s === 0) ctx.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
        else ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHidingSpot(ctx, spot, cx, cy, scale, t, revealed, openAnim) {
    ctx.save();
    var wiggle = !revealed ? Math.sin(t * 4.2) * 0.045 : 0;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.rotate(wiggle);

    // Warm inviting tap halo while hidden
    if (!revealed) {
      var rp = (t * 0.75) % 1;
      ctx.strokeStyle = "rgba(255, 208, 92, " + ((1 - rp) * 0.75).toFixed(2) + ")";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -10, 74 + rp * 42, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ground shadow
    ctx.fillStyle = "rgba(62, 42, 20, 0.16)";
    ctx.beginPath(); ctx.ellipse(0, 78, 98, 22, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "#4d321e";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (spot === "teapot") {
      // Spout & handle
      ctx.fillStyle = "#e87a64";
      ctx.beginPath(); ctx.moveTo(-70, 10); ctx.quadraticCurveTo(-116, -24, -104, -52); ctx.lineTo(-86, -42); ctx.quadraticCurveTo(-88, -16, -64, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#e87a64"; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(68, 6, 32, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
      ctx.strokeStyle = "#4d321e"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(68, 6, 38, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
      // Body
      ctx.fillStyle = "#f28e74";
      ctx.beginPath(); ctx.ellipse(0, 18, 76, 60, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Polka dots
      ctx.fillStyle = "#fff5dc";
      [[-28, 22], [28, 22], [0, 36]].forEach(function (d) {
        ctx.beginPath(); ctx.arc(d[0], d[1], 9, 0, Math.PI * 2); ctx.fill();
      });
      // Pop-up lid
      ctx.save();
      ctx.translate(revealed ? 52 : 0, revealed ? -64 : -38);
      ctx.rotate(revealed ? 0.45 : 0);
      ctx.fillStyle = "#e06d55";
      ctx.beginPath(); ctx.ellipse(0, 0, 48, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -14, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (spot === "mushroom") {
      ctx.fillStyle = "#f7ead2";
      roundRect(ctx, -36, -10, 72, 86, 22); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.translate(0, revealed ? -34 : -8);
      ctx.fillStyle = "#df5349";
      ctx.beginPath(); ctx.arc(0, 0, 88, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff9eb";
      [[-40, -34, 14], [10, -56, 16], [46, -24, 13]].forEach(function (d) {
        ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    } else if (spot === "basket") {
      ctx.fillStyle = "#d99e52";
      roundRect(ctx, -78, -8, 156, 84, 18); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#9c6626"; ctx.lineWidth = 3;
      for (var gx = -52; gx <= 52; gx += 26) {
        ctx.beginPath(); ctx.moveTo(gx, -6); ctx.lineTo(gx, 74); ctx.stroke();
      }
      ctx.fillStyle = "#e85d5d";
      ctx.fillRect(-78, -8, 156, 16);
      ctx.strokeStyle = "#4d321e"; ctx.lineWidth = 4;
      ctx.strokeRect(-78, -8, 156, 16);
    } else if (spot === "barn") {
      ctx.fillStyle = "#d94e43";
      ctx.beginPath(); ctx.moveTo(-84, 76); ctx.lineTo(-84, -22); ctx.lineTo(0, -86); ctx.lineTo(84, -22); ctx.lineTo(84, 76); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = revealed ? "#543624" : "#b83b32";
      roundRect(ctx, -40, 2, 80, 74, 8); ctx.fill(); ctx.stroke();
      if (!revealed) {
        ctx.strokeStyle = "#fff6e5"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-36, 6); ctx.lineTo(36, 72); ctx.moveTo(36, 6); ctx.lineTo(-36, 72); ctx.stroke();
      }
    } else if (spot === "tree") {
      ctx.fillStyle = "#94623c";
      roundRect(ctx, -46, -24, 92, 102, 20); ctx.fill(); ctx.stroke();
      var tPuffs = [[-44, -46, 54], [44, -46, 54], [0, -76, 58]];
      ctx.fillStyle = "#4d321e";
      tPuffs.forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2] + 4, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#5c9e52";
      tPuffs.forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#3c2617";
      ctx.beginPath(); ctx.ellipse(0, 18, 28, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (spot === "sunflower") {
      ctx.strokeStyle = "#4b9144"; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, 78); ctx.stroke();
      ctx.strokeStyle = "#4d321e"; ctx.lineWidth = 3.5;
      ctx.fillStyle = "#ffcb36";
      for (var pet = 0; pet < 12; pet++) {
        var pa = (pet / 12) * Math.PI * 2;
        ctx.save(); ctx.rotate(pa);
        ctx.beginPath(); ctx.ellipse(0, -56, 17, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#7a4a2a";
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (spot === "pond") {
      ctx.fillStyle = "#5bbce8";
      ctx.beginPath(); ctx.ellipse(0, 46, 106, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#62b55b";
      ctx.beginPath(); ctx.ellipse(-44, 42, 34, 16, 0, 0.25, Math.PI * 1.9); ctx.lineTo(-44, 42); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(42, 52, 38, 17, 0, 0.4, Math.PI * 1.95); ctx.lineTo(42, 52); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (spot === "wateringcan") {
      ctx.fillStyle = "#58a9d6";
      roundRect(ctx, -58, -14, 112, 88, 18); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-58, 28); ctx.lineTo(-104, -22); ctx.lineTo(-92, -34); ctx.lineTo(-56, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(54, 24, 30, -Math.PI * 0.48, Math.PI * 0.48); ctx.stroke();
    } else if (spot === "bush") {
      var bPuffs = [[-50, 26, 46], [50, 26, 46], [0, 0, 56], [0, 32, 46]];
      ctx.fillStyle = "#4d321e";
      bPuffs.forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2] + 4, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#4d9c53";
      bPuffs.forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#e84a5f";
      [[-42, 12], [38, 18], [0, -14], [-14, 36], [24, -10]].forEach(function (pt) {
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2); ctx.fill();
      });
    } else if (spot === "haystack") {
      ctx.fillStyle = "#e6b84c";
      ctx.beginPath(); ctx.moveTo(-92, 74); ctx.quadraticCurveTo(0, -108, 92, 74); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (spot === "log") {
      ctx.fillStyle = "#8a5a38";
      roundRect(ctx, -96, 12, 192, 64, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3f2616";
      ctx.beginPath(); ctx.ellipse(-74, 44, 18, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (spot === "tent") {
      ctx.fillStyle = "#5c6bc0";
      ctx.beginPath(); ctx.moveTo(-94, 76); ctx.lineTo(0, -82); ctx.lineTo(94, 76); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = revealed ? "#ffe799" : "#353e7a";
      ctx.beginPath(); ctx.moveTo(-36, 76); ctx.lineTo(0, 0); ctx.lineTo(36, 76); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (spot === "blanket") {
      ctx.fillStyle = "#ef8a6b";
      ctx.beginPath(); ctx.moveTo(-104, 74); ctx.quadraticCurveTo(0, -28, 104, 74); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(-32, 48, 16, 0, Math.PI * 2); ctx.arc(32, 48, 16, 0, Math.PI * 2); ctx.fill();
    } else if (spot === "fence") {
      var fCols = ["#e85d5d", "#f29d38", "#f7d147", "#6cc067", "#5aa9e6", "#9d76d4"];
      for (var fi = 0; fi < 6; fi++) {
        ctx.fillStyle = fCols[fi];
        var fx = -96 + fi * 34;
        ctx.beginPath(); ctx.moveTo(fx, 76); ctx.lineTo(fx, -4); ctx.lineTo(fx + 14, -22); ctx.lineTo(fx + 28, -4); ctx.lineTo(fx + 28, 76); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    } else if (spot === "wagon") {
      ctx.fillStyle = "#e05248";
      roundRect(ctx, -88, 0, 176, 56, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4d321e";
      ctx.beginPath(); ctx.arc(-52, 66, 20, 0, Math.PI * 2); ctx.arc(52, 66, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe599";
      ctx.beginPath(); ctx.arc(-52, 66, 8, 0, Math.PI * 2); ctx.arc(52, 66, 8, 0, Math.PI * 2); ctx.fill();
    } else if (spot === "umbrella") {
      ctx.strokeStyle = "#8a5a38"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 76); ctx.stroke();
      ctx.strokeStyle = "#4d321e"; ctx.lineWidth = 4;
      ctx.fillStyle = "#ff7a90";
      ctx.beginPath(); ctx.arc(0, -6, 102, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff5d6";
      ctx.beginPath(); ctx.arc(0, -6, 54, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  /* ----- Mode Controller ----- */
  function create(canvas, opts) {
    opts = opts || {};
    var onSolo = opts.onSolo || function () {};
    var onChord = opts.onChord || function () {};
    var onSpeak = opts.onSpeak || function () {};
    var onStopSpeak = opts.onStopSpeak || function () {};
    var ctx = canvas.getContext("2d");

    var W = 0, H = 0, dpr = 1;
    var running = false;
    var rafId = 0;
    var lastTs = 0;
    var t = 0;

    var onCover = true;
    var pageIdx = 0;        // 0..16
    var revealed = false;
    var revealAnim = 0;
    var friendBounce = 0;
    var propPulses = [0, 0, 0];
    var finalePulses = new Array(12).fill(0);
    var finalePlayed = false;
    var caption = "";
    var confetti = [];
    var timers = [];

    // Hitboxes
    var coverBtn = null;
    var spotBox = null;
    var friendBoxes = [];
    var propBoxes = [];
    var nextBtn = null;
    var speakBtn = null;
    var restartBtn = null;

    function later(ms, fn) {
      var id = setTimeout(function () {
        timers = timers.filter(function (x) { return x !== id; });
        if (running) fn();
      }, ms);
      timers.push(id);
      return id;
    }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function spawnPetals(x, y, count) {
      var cols = ["#ff85a2", "#ffd15c", "#7bc96f", "#64b5f6", "#ff9e64", "#fff5dc"];
      for (var i = 0; i < count; i++) {
        var ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        var spd = 70 + Math.random() * 140;
        confetti.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          r: 4 + Math.random() * 4.5,
          col: cols[i % cols.length],
          life: 0.9 + Math.random() * 0.45,
          maxLife: 1.35
        });
      }
    }

    function openPage(idx) {
      clearTimers();
      onStopSpeak();
      onCover = false;
      pageIdx = clamp(idx, 0, PAGES.length - 1);
      revealed = false;
      revealAnim = 0;
      friendBounce = 0;
      propPulses = [0, 0, 0];
      finalePulses = new Array(12).fill(0);
      finalePlayed = false;
      var p = PAGES[pageIdx];
      caption = p.askText;
      later(220, function () {
        onSpeak(p.askKey, p.askText);
      });
    }

    function playFriendAudio(p) {
      onStopSpeak();
      if (p.type === "single") {
        var a = ANIMALS[p.friends[0]];
        onSolo(a.idx);
        later(260, function () {
          onChord(a.chord, { root: a.idx, label: a.chordName });
        });
      } else if (p.type === "group") {
        p.friends.forEach(function (fi, k) {
          later(k * 260, function () { onSolo(fi); });
        });
        later(p.friends.length * 260 + 180, function () {
          onChord(p.chord, { label: "Harmony" });
        });
      }
    }

    function revealCurrentPage() {
      var p = PAGES[pageIdx];
      if (p.type === "finale") {
        playFinale();
        return;
      }
      if (!revealed) {
        revealed = true;
        revealAnim = 0;
        friendBounce = 1;
        caption = p.sayText;
        playFriendAudio(p);
        if (spotBox) spawnPetals(spotBox.cx, spotBox.cy - 20, 22);
        // Narrator celebrates after jj's note & chord ring cleanly!
        var waitMs = p.type === "single" ? 1150 : 1450;
        later(waitMs, function () {
          onSpeak(p.sayKey, p.sayText);
        });
      } else {
        // Tapping the revealed friend again makes them bounce & sing their note + harmony!
        friendBounce = 1;
        playFriendAudio(p);
        if (spotBox) spawnPetals(spotBox.cx, spotBox.cy - 40, 12);
      }
    }

    function playFinale() {
      clearTimers();
      onStopSpeak();
      revealed = true;
      finalePlayed = true;
      caption = PAGES[pageIdx].sayText;
      // Uncut chromatic recap: each of jj's recordings finishes before the next begins.
      var recapEnd = 20545;
      var recapAt = [0, 2069, 3671, 5463, 7110, 8638, 10240, 11975, 13744, 15429, 17047, 18679];
      for (var k = 0; k < 12; k++) {
        (function (idx) {
          later(recapAt[idx], function () {
            onSolo(idx);
            finalePulses[idx] = 1;
          });
        })(k);
      }
      later(recapEnd + 260, function () {
        onChord([0, 4, 7, 11], { label: "Cmaj7" });
        spawnPetals(W * 0.5, H * 0.42, 32);
      });
      later(recapEnd + 1350, function () {
        onSpeak("end-say", PAGES[pageIdx].sayText);
      });
    }

    function tapProp(idx) {
      var p = PAGES[pageIdx];
      var prop = p.props[idx];
      if (!prop) return;
      propPulses[idx] = 1;
      onStopSpeak();
      onSolo(prop.note);
      later(180, function () {
        onChord([prop.note, (prop.note + 7) % 12], { label: "Prop chime" });
      });
      if (propBoxes[idx]) spawnPetals(propBoxes[idx].cx, propBoxes[idx].cy, 10);
      later(620, function () {
        var textMap = {
          "prop-sun": "Hello, sunny sun!",
          "prop-cloud": "Puff, puff, fluffy cloud!",
          "prop-flower": "Ooh, pretty flower!",
          "prop-bird": "Chirp, chirp!",
          "prop-bee": "Buzz, buzz!",
          "prop-star": "Twinkle, twinkle!"
        };
        onSpeak(prop.key, textMap[prop.key] || "");
      });
    }

    function reset() {
      clearTimers();
      onStopSpeak();
      onCover = true;
      pageIdx = 0;
      revealed = false;
      confetti = [];
      caption = "Tap the book to open Clover’s Peek-a-Boo Meadow!";
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width || window.innerWidth));
      H = Math.max(280, Math.round(rect.height || window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    function drawSpeakerButton(x, y, r) {
      speakBtn = { x: x - r, y: y - r, w: r * 2, h: r * 2 };
      ctx.fillStyle = "rgba(255, 250, 238, 0.92)";
      ctx.strokeStyle = "rgba(168, 124, 78, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Clean vector speaker icon (no emoji!)
      ctx.fillStyle = "#5c3d28";
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 4); ctx.lineTo(x - 4, y - 4); ctx.lineTo(x + 2, y - 9);
      ctx.lineTo(x + 2, y + 9); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x - 9, y + 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#5c3d28"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(x + 3, y, 6, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 3, y, 10, -0.75, 0.75); ctx.stroke();
    }

    function drawCover() {
      // Warm cream linen background
      ctx.fillStyle = "#f6ecd6";
      ctx.fillRect(0, 0, W, H);

      var bw = Math.min(W - 36, 520);
      var bh = Math.min(H - 54, 460);
      var bx = (W - bw) / 2;
      var by = (H - bh) / 2;

      // Book shadow + hardcover board
      ctx.fillStyle = "rgba(82, 52, 24, 0.18)";
      roundRect(ctx, bx + 6, by + 10, bw, bh, 26); ctx.fill();

      var cg = ctx.createLinearGradient(bx, by, bx, by + bh);
      cg.addColorStop(0, "#fff8e8");
      cg.addColorStop(0.55, "#dff2da");
      cg.addColorStop(1, "#98cf7e");
      ctx.fillStyle = cg;
      ctx.strokeStyle = "#c88d47";
      ctx.lineWidth = 5;
      roundRect(ctx, bx, by, bw, bh, 26); ctx.fill(); ctx.stroke();

      // Spine stripe on left
      ctx.fillStyle = "#d98245";
      roundRect(ctx, bx + 2, by + 2, 22, bh - 4, 22); ctx.fill();

      // Title
      ctx.fillStyle = "#5c3418";
      ctx.font = "900 " + (W < 460 ? 26 : 34) + "px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Clover’s Peek-a-Boo", W / 2 + 8, by + bh * 0.20);
      ctx.fillText("Meadow", W / 2 + 8, by + bh * 0.31);

      ctx.fillStyle = "#6e4b2e";
      ctx.font = "700 " + (W < 460 ? 13 : 15) + "px system-ui, -apple-system, sans-serif";
      ctx.fillText("A Talking Picture Book · All 12 Notes", W / 2 + 8, by + bh * 0.41);

      // Three peeking friends on the cover!
      var ar = Math.min(34, bw * 0.085);
      drawAnimal(ctx, ANIMALS[0], W / 2 - ar * 2.3 + 8, by + bh * 0.60, ar, Math.max(0, Math.sin(t * 2.5) * 0.3));
      drawAnimal(ctx, ANIMALS[8], W / 2 + 8, by + bh * 0.57, ar * 1.08, Math.max(0, Math.sin(t * 2.5 + 1) * 0.3));
      drawAnimal(ctx, ANIMALS[4], W / 2 + ar * 2.3 + 8, by + bh * 0.60, ar, Math.max(0, Math.sin(t * 2.5 + 2) * 0.3));

      // Big Open Book button
      var obw = 210, obh = 52;
      var obx = W / 2 - obw / 2 + 8;
      var oby = by + bh * 0.80 - obh / 2;
      coverBtn = { x: bx, y: by, w: bw, h: bh };
      ctx.fillStyle = "#e8843c";
      ctx.strokeStyle = "#fff6e0";
      ctx.lineWidth = 3;
      roundRect(ctx, obx, oby, obw, obh, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffdf7";
      ctx.font = "900 19px system-ui, -apple-system, sans-serif";
      ctx.fillText("Open Book!", obx + obw / 2, oby + obh / 2 + 1);
    }

    function drawBookPage(dt) {
      var p = PAGES[pageIdx];
      var pad = W < 560 ? 12 : 20;
      var capH = W < 560 ? 78 : 74;

      // Warm cream picture-book margin
      ctx.fillStyle = "#f6ecd6";
      ctx.fillRect(0, 0, W, H);

      // Illustrated picture-book window
      var ix = pad;
      var iy = pad;
      var iw = W - pad * 2;
      var ih = H - pad * 2 - capH - 8;

      ctx.save();
      roundRect(ctx, ix, iy, iw, ih, 24);
      ctx.clip();

      // Sky gradient
      var sg = ctx.createLinearGradient(0, iy, 0, iy + ih);
      sg.addColorStop(0, p.sky[0]);
      sg.addColorStop(0.55, p.sky[1]);
      sg.addColorStop(1, p.sky[2]);
      ctx.fillStyle = sg;
      ctx.fillRect(ix, iy, iw, ih);

      // Soft rolling storybook hills
      ctx.fillStyle = p.hillBack;
      ctx.beginPath();
      ctx.moveTo(ix, iy + ih * 0.72);
      ctx.quadraticCurveTo(ix + iw * 0.30, iy + ih * 0.56, ix + iw * 0.62, iy + ih * 0.68);
      ctx.quadraticCurveTo(ix + iw * 0.85, iy + ih * 0.74, ix + iw, iy + ih * 0.62);
      ctx.lineTo(ix + iw, iy + ih); ctx.lineTo(ix, iy + ih); ctx.closePath(); ctx.fill();

      ctx.fillStyle = p.hill;
      ctx.beginPath();
      ctx.moveTo(ix, iy + ih * 0.78);
      ctx.quadraticCurveTo(ix + iw * 0.45, iy + ih * 0.64, ix + iw, iy + ih * 0.78);
      ctx.lineTo(ix + iw, iy + ih); ctx.lineTo(ix, iy + ih); ctx.closePath(); ctx.fill();

      // 3 Explorable Props right inside the illustration!
      propBoxes = [];
      var propScale = clamp(Math.min(iw, ih) / 560, 0.72, 1.12);
      for (var pr = 0; pr < p.props.length; pr++) {
        var prObj = p.props[pr];
        var px = ix + prObj.x * iw;
        var py = iy + prObj.y * ih;
        drawProp(ctx, prObj, px, py, propScale, t, propPulses[pr]);
        propBoxes.push({ idx: pr, cx: px, cy: py, r: 46 * propScale });
      }

      // Main scene: either Finale (all 12 friends) or Peek-a-Boo Hiding Spot!
      friendBoxes = [];
      spotBox = null;
      var sceneScale = clamp(Math.min(iw / 640, ih / 420), 0.70, 1.18);

      if (p.type === "finale") {
        var cols = W < 560 ? 4 : 6;
        var rows = W < 560 ? 3 : 2;
        var cellW = (iw * 0.84) / cols;
        var cellH = (ih * 0.56) / rows;
        var startX = ix + iw * 0.08 + cellW / 2;
        var startY = iy + ih * 0.34 + cellH / 2;
        var ar = Math.min(cellW, cellH) * 0.33;
        for (var k = 0; k < 12; k++) {
          var r = Math.floor(k / cols);
          var c = k % cols;
          var ax = startX + c * cellW;
          var ay = startY + r * cellH;
          drawAnimal(ctx, ANIMALS[k], ax, ay, ar, finalePulses[k] * 0.9);
          friendBoxes.push({ idx: k, cx: ax, cy: ay, r: ar * 1.15 });
        }
        spotBox = { cx: ix + iw / 2, cy: iy + ih * 0.56, r: Math.min(iw, ih) * 0.35 };
      } else {
        var scx = ix + iw * 0.5;
        var scy = iy + ih * 0.59;
        spotBox = { cx: scx, cy: scy, r: 108 * sceneScale };

        // Draw revealed animal(s) popping out!
        if (revealed) {
          revealAnim = Math.min(1, revealAnim + dt * 4.5);
          var popY = (1 - Math.pow(1 - revealAnim, 3)) * 84 * sceneScale;
          if (p.friends.length === 1) {
            var a1 = ANIMALS[p.friends[0]];
            drawAnimal(ctx, a1, scx, scy - popY - 12 * sceneScale, 46 * sceneScale, friendBounce);
            // Gentle floating storybook note badge (note name + scale degree, zero solfège!)
            ctx.fillStyle = "rgba(255, 251, 240, 0.94)";
            ctx.strokeStyle = "#d99b52";
            ctx.lineWidth = 2.4;
            roundRect(ctx, scx - 54, scy - popY - 114 * sceneScale, 108, 30, 15);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#5c3418";
            ctx.font = "900 15px system-ui, -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(a1.name + "  ·  " + a1.deg, scx, scy - popY - 99 * sceneScale);
          } else {
            var span = p.friends.length === 2 ? 96 * sceneScale : 146 * sceneScale;
            for (var fi = 0; fi < p.friends.length; fi++) {
              var af = ANIMALS[p.friends[fi]];
              var fx = scx - span / 2 + (fi / (p.friends.length - 1)) * span;
              drawAnimal(ctx, af, fx, scy - popY - 6 * sceneScale, 38 * sceneScale, friendBounce);
            }
          }
        }

        drawHidingSpot(ctx, p.spot, scx, scy, sceneScale, t, revealed, revealAnim);
      }

      ctx.restore();

      // Picture-book illustration border
      ctx.strokeStyle = "rgba(182, 138, 86, 0.55)";
      ctx.lineWidth = 3;
      roundRect(ctx, ix, iy, iw, ih, 24);
      ctx.stroke();

      // Subtle book-corner page folio (top-right, beside speaker button)
      drawSpeakerButton(ix + iw - 28, iy + 28, 22);
      ctx.fillStyle = "rgba(255, 250, 238, 0.88)";
      ctx.strokeStyle = "rgba(168, 124, 78, 0.55)";
      ctx.lineWidth = 1.8;
      var folio = "Page " + p.num + " / " + PAGES.length;
      ctx.font = "800 13px system-ui, -apple-system, sans-serif";
      var fw = ctx.measureText(folio).width + 22;
      roundRect(ctx, ix + iw - 58 - fw, iy + 12, fw, 32, 16);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5c3d28";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(folio, ix + iw - 58 - fw / 2, iy + 28.5);

      // Big friendly Next Page button (glows brightly after reveal, softly available anytime)
      nextBtn = null;
      restartBtn = null;
      if (pageIdx < PAGES.length - 1) {
        var nbw = revealed ? (W < 500 ? 116 : 136) : 54;
        var nbh = 48;
        var nbx = ix + iw - nbw - 14;
        var nby = iy + ih - nbh - 14;
        nextBtn = { x: nbx, y: nby, w: nbw, h: nbh };
        ctx.fillStyle = revealed ? "#e8843c" : "rgba(255, 250, 238, 0.82)";
        ctx.strokeStyle = revealed ? "#fff8e6" : "rgba(168, 124, 78, 0.55)";
        ctx.lineWidth = 2.6;
        roundRect(ctx, nbx, nby, nbw, nbh, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = revealed ? "#ffffff" : "#6e4b2e";
        ctx.font = "900 16px system-ui, -apple-system, sans-serif";
        ctx.fillText(revealed ? "Next Page ›" : "›", nbx + nbw / 2, nby + nbh / 2 + 0.5);
      } else if (finalePlayed) {
        var rbw = 172, rbh = 48;
        var rbx = ix + iw / 2 - rbw / 2;
        var rby = iy + ih - rbh - 16;
        restartBtn = { x: rbx, y: rby, w: rbw, h: rbh };
        ctx.fillStyle = "#e8843c";
        ctx.strokeStyle = "#fff8e6";
        ctx.lineWidth = 2.8;
        roundRect(ctx, rbx, rby, rbw, rbh, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 17px system-ui, -apple-system, sans-serif";
        ctx.fillText("Read Again!", rbx + rbw / 2, rby + rbh / 2 + 0.5);
      }

      // Warm Storybook Caption Bar directly on the cream page bottom!
      var cy = iy + ih + 8 + capH / 2;
      ctx.fillStyle = "#4d311b";
      ctx.font = "700 " + (W < 500 ? 16 : 20) + "px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Wrap caption cleanly into 1 or 2 lines
      var maxTextW = W - pad * 2 - 16;
      if (ctx.measureText(caption).width <= maxTextW) {
        ctx.fillText(caption, W / 2, cy);
      } else {
        var words = caption.split(" ");
        var line1 = "", line2 = "";
        for (var wi = 0; wi < words.length; wi++) {
          var test = line1 ? line1 + " " + words[wi] : words[wi];
          if (ctx.measureText(test).width <= maxTextW && !line2) line1 = test;
          else line2 = line2 ? line2 + " " + words[wi] : words[wi];
        }
        ctx.fillText(line1, W / 2, cy - 13);
        ctx.fillText(line2, W / 2, cy + 13);
      }
    }

    function drawFrame(dt) {
      t += dt;
      if (friendBounce > 0) friendBounce = Math.max(0, friendBounce - dt * 2.4);
      for (var i = 0; i < propPulses.length; i++) {
        if (propPulses[i] > 0) propPulses[i] = Math.max(0, propPulses[i] - dt * 2.2);
      }
      for (var f = 0; f < 12; f++) {
        if (finalePulses[f] > 0) finalePulses[f] = Math.max(0, finalePulses[f] - dt * 2.0);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      if (onCover) drawCover();
      else drawBookPage(dt);

      // Paper petal confetti
      for (var ci = confetti.length - 1; ci >= 0; ci--) {
        var cf = confetti[ci];
        cf.life -= dt;
        if (cf.life <= 0) { confetti.splice(ci, 1); continue; }
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.vy += 140 * dt;
        ctx.globalAlpha = clamp(cf.life / cf.maxLife, 0, 1);
        ctx.fillStyle = cf.col;
        ctx.beginPath(); ctx.arc(cf.x, cf.y, cf.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      drawFrame(dt);
      rafId = requestAnimationFrame(loop);
    }

    function hitRect(box, x, y) {
      return box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
    }
    function hitCircle(c, x, y) {
      if (!c) return false;
      var dx = x - c.cx, dy = y - c.cy;
      return dx * dx + dy * dy <= c.r * c.r;
    }

    function onPointerDown(e) {
      if (!running) return;
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;

      if (onCover) {
        if (hitRect(coverBtn, x, y) || true) {
          openPage(0);
        }
        return;
      }

      if (hitRect(speakBtn, x, y)) {
        var p = PAGES[pageIdx];
        onStopSpeak();
        onSpeak(revealed ? p.sayKey : p.askKey, revealed ? p.sayText : p.askText);
        return;
      }
      if (hitRect(nextBtn, x, y)) {
        openPage(pageIdx + 1);
        return;
      }
      if (hitRect(restartBtn, x, y)) {
        openPage(0);
        return;
      }

      // Check explorable storybook props!
      for (var pr = 0; pr < propBoxes.length; pr++) {
        if (hitCircle(propBoxes[pr], x, y)) {
          tapProp(pr);
          return;
        }
      }

      // On finale, tapping any individual friend sings that friend's note + chord!
      var curPage = PAGES[pageIdx];
      if (curPage.type === "finale") {
        for (var fi = 0; fi < friendBoxes.length; fi++) {
          if (hitCircle(friendBoxes[fi], x, y)) {
            var a = ANIMALS[fi];
            finalePulses[fi] = 1;
            onStopSpeak();
            onSolo(a.idx);
            later(220, function () { onChord(a.chord, { root: a.idx, label: a.chordName }); });
            spawnPetals(friendBoxes[fi].cx, friendBoxes[fi].cy, 12);
            return;
          }
        }
        playFinale();
        return;
      }

      // Tapping the main hiding spot (or anywhere nearby for a 2-year-old!) triggers Peek-a-Boo!
      if (hitCircle(spotBox, x, y) || !revealed) {
        revealCurrentPage();
      } else {
        revealCurrentPage();
      }
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", resize);

    return {
      start: function () {
        resize();
        running = true;
        lastTs = 0;
        reset();
        later(300, function () {
          if (onCover) onSpeak("cover", "Hello! Welcome to Clover's Peek-a-Boo Meadow! Let's open the book!");
        });
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      },
      stop: function () {
        running = false;
        clearTimers();
        onStopSpeak();
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      },
      openBook: function () { openPage(0); },
      openPage: openPage,
      reveal: revealCurrentPage,
      tapProp: tapProp,
      state: function () {
        return {
          onCover: onCover,
          pageIdx: pageIdx,
          totalPages: PAGES.length,
          revealed: revealed,
          caption: caption
        };
      }
    };
  }

  /* ----- Menu Card Preview ----- */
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

    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#a8dcf7");
    bg.addColorStop(0.65, "#e6f5dc");
    bg.addColorStop(1, "#89c970");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Smiling sun + peeking Fox, Bunny & Owl
    drawProp(ctx, { kind: "sun" }, w * 0.14, h * 0.34, 0.44, 0.3, 0);
    drawAnimal(ctx, ANIMALS[0], w * 0.40, h * 0.56, 17, 0);
    drawAnimal(ctx, ANIMALS[8], w * 0.62, h * 0.54, 17, 0);
    drawAnimal(ctx, ANIMALS[4], w * 0.82, h * 0.56, 17, 0);

    ctx.restore();
  }

  window.MeadowBook = {
    create: create,
    drawPreview: drawPreview,
    VOICE_KEYS: VOICE_KEYS,
    PAGES: PAGES,
    ANIMALS: ANIMALS
  };
})();
