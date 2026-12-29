/* The Midnight Star-Train (41st mode):
   A museum-grade illustrated velvet-night talking peek-a-boo flipbook across all 12 chromatic notes
   (Hardcover + 12 chromatic stops + 4 multi-friend harmony train cars + Starlight Station Finale).
   Bespoke gouache illustrations live in img/startrain/*.webp; warm spoken narration clips
   (edge-tts en-US-AnaNeural) live in audio/startrain/*.m4a|mp3. All musical notes & chords use
   ONLY jj's real C4..B4 chromatic recordings routed through a shared DynamicsCompressorNode. */
(function () {
  "use strict";

  var FRIENDS = [
    { idx: 0,  id: "C4",  name: "C",  deg: "1",  kind: "otter",    label: "Pip the Otter",       color: "#C97D4A", belly: "#F7E2C2", accent: "#E84D4D", chord: [0, 4, 7],     chordName: "C" },
    { idx: 1,  id: "Cs4", name: "D♭", deg: "♭2", kind: "hedgehog", label: "Milo the Hedgehog",   color: "#8B684E", belly: "#F2DEC5", accent: "#42B5A4", chord: [1, 5, 8],     chordName: "D♭" },
    { idx: 2,  id: "D4",  name: "D",  deg: "2",  kind: "bear",     label: "Bibi the Bear Cub",   color: "#B46A3B", belly: "#F3D3AA", accent: "#F5983D", chord: [2, 5, 9],     chordName: "Dm" },
    { idx: 3,  id: "Ds4", name: "E♭", deg: "♭3", kind: "owl",      label: "Lulu the Snowy Owl",  color: "#EDE8DF", belly: "#FFFFFF", accent: "#7E9AE8", chord: [3, 7, 10],    chordName: "E♭" },
    { idx: 4,  id: "E4",  name: "E",  deg: "3",  kind: "fox",      label: "Rosie the Red Fox",   color: "#DF6234", belly: "#FFF0D6", accent: "#F7C948", chord: [4, 7, 11],    chordName: "Em" },
    { idx: 5,  id: "F4",  name: "F",  deg: "4",  kind: "cat",      label: "Ollie the Tabby Cat", color: "#E49646", belly: "#FFF2DC", accent: "#5EC469", chord: [5, 9, 0],     chordName: "F" },
    { idx: 6,  id: "Fs4", name: "G♭", deg: "♭5", kind: "frog",     label: "Toby the Green Frog", color: "#5EB04B", belly: "#DAF4B0", accent: "#58B9D9", chord: [6, 10, 1],    chordName: "G♭" },
    { idx: 7,  id: "G4",  name: "G",  deg: "5",  kind: "duck",     label: "Sunny the Duck",      color: "#F8CA3A", belly: "#FFF4C2", accent: "#3B8CE6", chord: [7, 11, 2],    chordName: "G" },
    { idx: 8,  id: "Gs4", name: "A♭", deg: "♭6", kind: "bunny",    label: "Clover Moon Bunny",   color: "#EAE1EA", belly: "#F8C8D8", accent: "#B97AE8", chord: [8, 0, 3],     chordName: "A♭" },
    { idx: 9,  id: "A4",  name: "A",  deg: "6",  kind: "seal",     label: "Nori the Baby Seal",  color: "#9CB4C8", belly: "#EAF3FA", accent: "#E86CA8", chord: [9, 0, 4],     chordName: "Am" },
    { idx: 10, id: "As4", name: "B♭", deg: "♭7", kind: "panda",    label: "Koko the Baby Panda", color: "#F6F6F6", belly: "#2B2D38", accent: "#F2A65A", chord: [10, 2, 5],    chordName: "B♭" },
    { idx: 11, id: "B4",  name: "B",  deg: "7",  kind: "pup",      label: "Ziggy Firefly Pup",   color: "#D69E55", belly: "#FFF5C4", accent: "#FFE156", chord: [11, 2, 5, 7], chordName: "G7" }
  ];

  var PAGES = [
    {
      num: 1, type: "single", img: "stop01", title: "Stop 1 · Moonlit Station",
      friends: [0], spot: "suitcase",
      askKey: "p1-ask", askText: "Stop 1, Moonlit Station! A shiny brass suitcase is wiggling—who’s inside? Tap!",
      sayKey: "p1-say", sayText: "Peek-a-boo! Pip the Otter found the C star-bell! Listen to C!",
      props: [
        { kind: "lantern", x: 0.16, y: 0.28, key: "prop-lantern", note: 4 },
        { kind: "moon",    x: 0.83, y: 0.22, key: "prop-moon",    note: 7 },
        { kind: "steam",   x: 0.83, y: 0.68, key: "prop-steam",   note: 0 }
      ]
    },
    {
      num: 2, type: "single", img: "stop02", title: "Stop 2 · Whispering Pine Tunnel",
      friends: [1], spot: "log",
      askKey: "p2-ask", askText: "Stop 2, Whispering Pine Tunnel! Who is snoozing inside the mossy hollow log? Tap!",
      sayKey: "p2-say", sayText: "Peek-a-boo! Hello, Milo the Hedgehog! Ding-a-ling, that’s D♭!",
      props: [
        { kind: "firefly", x: 0.18, y: 0.26, key: "prop-firefly", note: 5 },
        { kind: "lantern", x: 0.83, y: 0.30, key: "prop-lantern", note: 8 },
        { kind: "star",    x: 0.17, y: 0.69, key: "prop-star",    note: 1 }
      ]
    },
    {
      num: 3, type: "single", img: "stop03", title: "Stop 3 · Cinnamon Bakery Car",
      friends: [2], spot: "piebasket",
      askKey: "p3-ask", askText: "Stop 3, Cinnamon Bakery Car! A warm pie basket is giggling—what’s under the cloth? Tap!",
      sayKey: "p3-say", sayText: "Peek-a-boo! Sweet Bibi the Bear Cub found the D star-bell! Listen to D!",
      props: [
        { kind: "cocoa",   x: 0.17, y: 0.68, key: "prop-cocoa",   note: 5 },
        { kind: "bell",    x: 0.83, y: 0.26, key: "prop-bell",    note: 9 },
        { kind: "lantern", x: 0.18, y: 0.25, key: "prop-lantern", note: 2 }
      ]
    },
    {
      num: 4, type: "single", img: "stop04", title: "Stop 4 · Silver Cloud Bridge",
      friends: [3], spot: "cloudpillow",
      askKey: "p4-ask", askText: "Stop 4, Silver Cloud Bridge! Look at that fluffy cloud pillow floating there! Tap it!",
      sayKey: "p4-say", sayText: "Peek-a-boo! Hoot-hoot, Lulu the Snowy Owl! That’s E♭!",
      props: [
        { kind: "star",    x: 0.17, y: 0.24, key: "prop-star",    note: 7 },
        { kind: "moon",    x: 0.83, y: 0.23, key: "prop-moon",    note: 10 },
        { kind: "lantern", x: 0.82, y: 0.69, key: "prop-lantern", note: 3 }
      ]
    },
    {
      num: 5, type: "single", img: "stop05", title: "Stop 5 · Starlight Orchard",
      friends: [4], spot: "crate",
      askKey: "p5-ask", askText: "Stop 5, Starlight Orchard! That painted apple crate is shaking—who’s inside? Tap!",
      sayKey: "p5-say", sayText: "Peek-a-boo! Hello, Rosie the Red Fox! Ring-a-ling, that’s E!",
      props: [
        { kind: "lantern", x: 0.17, y: 0.26, key: "prop-lantern", note: 7 },
        { kind: "firefly", x: 0.83, y: 0.28, key: "prop-firefly", note: 11 },
        { kind: "bell",    x: 0.17, y: 0.69, key: "prop-bell",    note: 4 }
      ]
    },
    {
      num: 6, type: "single", img: "stop06", title: "Stop 6 · Cozy Caboose Library",
      friends: [5], spot: "blanket",
      askKey: "p6-ask", askText: "Stop 6, Cozy Caboose Library! Someone is curled up under the velvet blanket! Tap!",
      sayKey: "p6-say", sayText: "Peek-a-boo! Purr-purr, Ollie the Tabby Cat! Listen to F!",
      props: [
        { kind: "lantern", x: 0.17, y: 0.27, key: "prop-lantern", note: 9 },
        { kind: "cocoa",   x: 0.83, y: 0.69, key: "prop-cocoa",   note: 0 },
        { kind: "clock",   x: 0.83, y: 0.26, key: "prop-clock",   note: 5 }
      ]
    },
    {
      num: 7, type: "single", img: "stop07", title: "Stop 7 · Crystal Waterfall Canyon",
      friends: [6], spot: "shellboat",
      askKey: "p7-ask", askText: "Stop 7, Crystal Waterfall Canyon! Look at that shining shell boat! Who’s inside? Tap!",
      sayKey: "p7-say", sayText: "Peek-a-boo! Ribbit, Toby the Green Frog! That’s G♭!",
      props: [
        { kind: "star",    x: 0.18, y: 0.24, key: "prop-star",    note: 10 },
        { kind: "firefly", x: 0.83, y: 0.27, key: "prop-firefly", note: 1 },
        { kind: "moon",    x: 0.82, y: 0.69, key: "prop-moon",    note: 6 }
      ]
    },
    {
      num: 8, type: "single", img: "stop08", title: "Stop 8 · Brass Clocktower Crossing",
      friends: [7], spot: "hat",
      askKey: "p8-ask", askText: "Stop 8, Brass Clocktower Crossing! A striped conductor hat is hopping! Tap the hat!",
      sayKey: "p8-say", sayText: "Peek-a-boo! Quack-quack, Sunny the Duck! Listen to G!",
      props: [
        { kind: "clock",   x: 0.17, y: 0.26, key: "prop-clock",   note: 11 },
        { kind: "bell",    x: 0.83, y: 0.27, key: "prop-bell",    note: 2 },
        { kind: "steam",   x: 0.17, y: 0.69, key: "prop-steam",   note: 7 }
      ]
    },
    {
      num: 9, type: "single", img: "stop09", title: "Stop 9 · Lavender Pillow Meadow",
      friends: [8], spot: "tent",
      askKey: "p9-ask", askText: "Stop 9, Lavender Pillow Meadow! Look at that cozy quilted tent—who’s wiggling inside? Tap!",
      sayKey: "p9-say", sayText: "Peek-a-boo! Hop-hop, Clover the Moon Bunny! That’s A♭!",
      props: [
        { kind: "firefly", x: 0.17, y: 0.27, key: "prop-firefly", note: 0 },
        { kind: "moon",    x: 0.83, y: 0.23, key: "prop-moon",    note: 3 },
        { kind: "star",    x: 0.83, y: 0.69, key: "prop-star",    note: 8 }
      ]
    },
    {
      num: 10, type: "single", img: "stop10", title: "Stop 10 · Floating Lantern Harbor",
      friends: [9], spot: "lighthousebasket",
      askKey: "p10-ask", askText: "Stop 10, Floating Lantern Harbor! Look at that woven lighthouse basket! Tap it!",
      sayKey: "p10-say", sayText: "Peek-a-boo! Splash, Nori the Baby Seal! Listen to A!",
      props: [
        { kind: "lantern", x: 0.17, y: 0.25, key: "prop-lantern", note: 0 },
        { kind: "bell",    x: 0.83, y: 0.27, key: "prop-bell",    note: 4 },
        { kind: "star",    x: 0.17, y: 0.69, key: "prop-star",    note: 9 }
      ]
    },
    {
      num: 11, type: "single", img: "stop11", title: "Stop 11 · Velvet Circus Car",
      friends: [10], spot: "curtain",
      askKey: "p11-ask", askText: "Stop 11, Velvet Circus Car! The starry velvet curtain is rustling—who’s behind it? Tap!",
      sayKey: "p11-say", sayText: "Peek-a-boo! Ta-da, Koko the Baby Panda! That’s B♭!",
      props: [
        { kind: "star",    x: 0.17, y: 0.25, key: "prop-star",    note: 2 },
        { kind: "bell",    x: 0.83, y: 0.25, key: "prop-bell",    note: 5 },
        { kind: "lantern", x: 0.83, y: 0.69, key: "prop-lantern", note: 10 }
      ]
    },
    {
      num: 12, type: "single", img: "stop12", title: "Stop 12 · Glass Observatory Dome",
      friends: [11], spot: "trunk",
      askKey: "p12-ask", askText: "Stop 12, Glass Observatory Dome! Who has our last golden star-bell inside the brass trunk? Tap!",
      sayKey: "p12-say", sayText: "Peek-a-boo! Woof-woof, Ziggy the Firefly Pup! That’s B—we found all 12!",
      props: [
        { kind: "moon",    x: 0.17, y: 0.24, key: "prop-moon",    note: 2 },
        { kind: "star",    x: 0.83, y: 0.24, key: "prop-star",    note: 7 },
        { kind: "clock",   x: 0.17, y: 0.69, key: "prop-clock",   note: 11 }
      ]
    },
    {
      num: 13, type: "harmony", img: "stop03", title: "Harmony Car 1 · Sunny Trio (C Major)",
      friends: [0, 4, 7], chordName: "C Major",
      askKey: "p13-ask", askText: "All aboard the Sunny Trio Car! Three friends are hiding behind the golden windows! Tap to peek!",
      sayKey: "p13-say", sayText: "Peek-a-boo! Pip, Rosie, and Sunny sing a bright C major chord together!",
      props: [
        { kind: "lantern", x: 0.14, y: 0.24, key: "prop-lantern", note: 0 },
        { kind: "star",    x: 0.86, y: 0.24, key: "prop-star",    note: 7 },
        { kind: "bell",    x: 0.86, y: 0.69, key: "prop-bell",    note: 4 }
      ]
    },
    {
      num: 14, type: "harmony", img: "stop06", title: "Harmony Car 2 · Velvet Moon (E♭maj7)",
      friends: [3, 7, 10, 2], chordName: "E♭maj7",
      askKey: "p14-ask", askText: "Next stop, the Velvet Moon Car! Four friends are hiding behind the velvet drapes! Tap to peek!",
      sayKey: "p14-say", sayText: "Peek-a-boo! Listen to that dreamy E♭ major 7th harmony!",
      props: [
        { kind: "moon",    x: 0.14, y: 0.24, key: "prop-moon",    note: 3 },
        { kind: "firefly", x: 0.86, y: 0.24, key: "prop-firefly", note: 10 },
        { kind: "cocoa",   x: 0.14, y: 0.69, key: "prop-cocoa",   note: 7 }
      ]
    },
    {
      num: 15, type: "harmony", img: "stop11", title: "Harmony Car 3 · Starlight Jazz (G7)",
      friends: [7, 11, 2, 5], chordName: "G7",
      askKey: "p15-ask", askText: "Ooh, the Starlight Jazz Car! Four friends are ready to ring the brass bells! Tap the curtain!",
      sayKey: "p15-say", sayText: "Peek-a-boo! What a sparkly G7 jazz chord!",
      props: [
        { kind: "bell",    x: 0.14, y: 0.24, key: "prop-bell",    note: 7 },
        { kind: "star",    x: 0.86, y: 0.24, key: "prop-star",    note: 11 },
        { kind: "steam",   x: 0.86, y: 0.69, key: "prop-steam",   note: 2 }
      ]
    },
    {
      num: 16, type: "harmony", img: "stop12", title: "Harmony Car 4 · Midnight Choir (Fmaj7)",
      friends: [5, 9, 0, 4], chordName: "Fmaj7",
      askKey: "p16-ask", askText: "Almost at Starlight Station! Four friends are giggling in the Midnight Choir Car! Tap to peek!",
      sayKey: "p16-say", sayText: "Peek-a-boo! Listen to that warm F major 7th chord!",
      props: [
        { kind: "star",    x: 0.14, y: 0.24, key: "prop-star",    note: 5 },
        { kind: "moon",    x: 0.86, y: 0.24, key: "prop-moon",    note: 0 },
        { kind: "lantern", x: 0.14, y: 0.69, key: "prop-lantern", note: 9 }
      ]
    },
    {
      num: 17, type: "finale", img: "finale", title: "Starlight Station · Grand Finale",
      friends: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      askKey: "end-ask", askText: "Welcome to Starlight Station! Tap the golden button to ring all 12 star-bells and wake the Moon Lantern!",
      sayKey: "end-say", sayText: "Hooray! The Moon Lantern is glowing! Tap any friend to hear their star-bell sing!",
      props: []
    }
  ];

  var VOICE_KEYS = ["cover", "end-ask", "end-say",
    "prop-lantern", "prop-star", "prop-steam", "prop-bell",
    "prop-moon", "prop-clock", "prop-firefly", "prop-cocoa"];
  for (var vi = 1; vi <= 16; vi++) {
    VOICE_KEYS.push("p" + vi + "-ask");
    VOICE_KEYS.push("p" + vi + "-say");
  }

  var IMG_KEYS = ["cover", "stop01", "stop02", "stop03", "stop04", "stop05", "stop06",
    "stop07", "stop08", "stop09", "stop10", "stop11", "stop12", "finale"];
  var IMGS = {};
  var imgsStarted = false;

  function preloadImages() {
    if (imgsStarted) return;
    imgsStarted = true;
    for (var i = 0; i < IMG_KEYS.length; i++) {
      (function (k) {
        var im = new Image();
        im.decoding = "async";
        im.src = "img/startrain/" + k + ".webp?v=8k";
        IMGS[k] = im;
      })(IMG_KEYS[i]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutBack(t) {
    var c1 = 1.70158, c3 = c1 + 1;
    var x = clamp(t, 0, 1) - 1;
    return 1 + c3 * x * x * x + c1 * x * x;
  }
  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStarShape(ctx, cx, cy, outerR, innerR, pts) {
    pts = pts || 5;
    ctx.beginPath();
    for (var i = 0; i < pts * 2; i++) {
      var r = (i % 2 === 0) ? outerR : innerR;
      var a = (i * Math.PI) / pts - Math.PI / 2;
      var px = cx + Math.cos(a) * r;
      var py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h) {
    if (!img || !img.complete || !img.naturalWidth) {
      var g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, "#141a3d"); g.addColorStop(0.6, "#1f2957"); g.addColorStop(1, "#2a2748");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      return;
    }
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale = Math.max(w / iw, h / ih);
    var dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    var words = text.split(" ");
    var lines = [];
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
        if (maxLines && lines.length >= maxLines - 1) {
          var rest = words.slice(i + 1).join(" ");
          if (rest) cur += " " + rest;
          break;
        }
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* ===== Draw 12 Expressive Storybook Animal Friends ===== */
  function drawFriend(ctx, f, x, y, r, t, bounce, holdingBell) {
    ctx.save();
    var sy = 1 + Math.sin(bounce * Math.PI) * 0.14;
    var sx = 1 - Math.sin(bounce * Math.PI) * 0.08;
    var bob = Math.sin(t * 3.1 + f.idx) * r * 0.04;
    ctx.translate(x, y + bob);
    ctx.scale(sx, sy);

    // Warm lantern halo behind animal
    var halo = ctx.createRadialGradient(0, -r * 0.1, r * 0.15, 0, -r * 0.1, r * 1.45);
    halo.addColorStop(0, "rgba(255, 226, 138, 0.55)");
    halo.addColorStop(0.55, "rgba(255, 206, 102, 0.16)");
    halo.addColorStop(1, "rgba(255, 206, 102, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 1.45, 0, Math.PI * 2); ctx.fill();

    // Soft ground shadow
    ctx.fillStyle = "rgba(10, 12, 30, 0.34)";
    ctx.beginPath(); ctx.ellipse(0, r * 0.92, r * 0.72, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();

    // Ears / wings behind head
    ctx.fillStyle = f.color;
    ctx.strokeStyle = "#3a2518";
    ctx.lineWidth = Math.max(1.8, r * 0.055);
    if (f.kind === "bunny") {
      [-0.36, 0.36].forEach(function (s) {
        ctx.save(); ctx.translate(s * r, -r * 0.78); ctx.rotate(s * 0.25);
        ctx.beginPath(); ctx.ellipse(0, -r * 0.35, r * 0.22, r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = f.belly;
        ctx.beginPath(); ctx.ellipse(0, -r * 0.32, r * 0.11, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = f.color;
        ctx.restore();
      });
    } else if (f.kind === "fox" || f.kind === "cat") {
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.22, -r * 0.72);
        ctx.lineTo(s * r * 0.76, -r * 1.15);
        ctx.lineTo(s * r * 0.78, -r * 0.38);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = f.belly;
        ctx.beginPath();
        ctx.moveTo(s * r * 0.34, -r * 0.68);
        ctx.lineTo(s * r * 0.66, -r * 0.98);
        ctx.lineTo(s * r * 0.66, -r * 0.48);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = f.color;
      });
    } else if (f.kind === "panda") {
      ctx.fillStyle = "#262833";
      [-0.58, 0.58].forEach(function (s) {
        ctx.beginPath(); ctx.arc(s * r, -r * 0.68, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = f.color;
    } else if (f.kind === "bear" || f.kind === "otter" || f.kind === "hedgehog") {
      [-0.56, 0.56].forEach(function (s) {
        ctx.beginPath(); ctx.arc(s * r, -r * 0.66, r * 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = f.belly;
        ctx.beginPath(); ctx.arc(s * r, -r * 0.66, r * 0.12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = f.color;
      });
    } else if (f.kind === "pup") {
      [-0.72, 0.72].forEach(function (s) {
        ctx.save(); ctx.translate(s * r, -r * 0.25); ctx.rotate(s * 0.32);
        ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 0.24, r * 0.44, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#9C652D"; ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = f.color;
    } else if (f.kind === "owl") {
      [-0.55, 0.55].forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.3, -r * 0.75);
        ctx.lineTo(s * r * 0.78, -r * 1.05);
        ctx.lineTo(s * r * 0.68, -r * 0.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
    }

    // Hedgehog quills halo
    if (f.kind === "hedgehog") {
      ctx.fillStyle = "#5B402D";
      for (var q = -4; q <= 4; q++) {
        var qa = -Math.PI / 2 + q * 0.28;
        ctx.beginPath();
        ctx.ellipse(Math.cos(qa) * r * 0.88, Math.sin(qa) * r * 0.72 - r * 0.05, r * 0.26, r * 0.14, qa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = f.color;
    }

    // Cozy rounded body
    ctx.beginPath();
    ctx.ellipse(0, r * 0.32, r * 0.68, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Belly patch
    ctx.fillStyle = f.kind === "panda" ? "#FFFFFF" : f.belly;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.38, r * 0.44, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Little scarf in friend's accent color
    ctx.fillStyle = f.accent;
    rrect(ctx, -r * 0.5, -r * 0.02, r * 1.0, r * 0.2, r * 0.1);
    ctx.fill(); ctx.stroke();

    // Head
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.32, r * 0.66, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Face details
    if (f.kind === "panda") {
      ctx.fillStyle = "#262833";
      [-0.25, 0.25].forEach(function (s) {
        ctx.beginPath(); ctx.ellipse(s * r, -r * 0.34, r * 0.18, r * 0.15, s * 0.25, 0, Math.PI * 2); ctx.fill();
      });
    } else if (f.kind === "frog") {
      ctx.fillStyle = f.color;
      [-0.36, 0.36].forEach(function (s) {
        ctx.beginPath(); ctx.arc(s * r, -r * 0.78, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (f.kind === "owl") {
      ctx.fillStyle = "#FFFDF6";
      [-0.25, 0.25].forEach(function (s) {
        ctx.beginPath(); ctx.arc(s * r, -r * 0.34, r * 0.22, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Muzzle / beak
    if (f.kind === "duck" || f.kind === "owl") {
      ctx.fillStyle = "#F48B29";
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.16, r * 0.22, r * 0.13, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = f.kind === "panda" ? "#FFFFFF" : f.belly;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.16, r * 0.28, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#332016";
      ctx.beginPath(); ctx.ellipse(0, -r * 0.23, r * 0.11, r * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      // Smile
      ctx.strokeStyle = "#332016"; ctx.lineWidth = Math.max(1.5, r * 0.045);
      ctx.beginPath();
      ctx.arc(-r * 0.07, -r * 0.13, r * 0.08, 0.1, Math.PI - 0.1);
      ctx.arc(r * 0.07, -r * 0.13, r * 0.08, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }

    // Sparkling eyes
    var ey = f.kind === "frog" ? -r * 0.78 : -r * 0.36;
    var ex = f.kind === "frog" ? 0.36 : 0.25;
    [-ex, ex].forEach(function (s) {
      ctx.fillStyle = "#1f1512";
      ctx.beginPath(); ctx.arc(s * r, ey, r * 0.095, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(s * r - r * 0.03, ey - r * 0.03, r * 0.035, 0, Math.PI * 2); ctx.fill();
    });

    // Rosy cheeks
    ctx.fillStyle = "rgba(247, 130, 146, 0.45)";
    [-0.4, 0.4].forEach(function (s) {
      ctx.beginPath(); ctx.ellipse(s * r, -r * 0.2, r * 0.12, r * 0.075, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Golden Star-Bell medallion held in front!
    if (holdingBell) {
      var by = r * 0.52;
      var br = r * 0.42;
      var glow = ctx.createRadialGradient(0, by, br * 0.2, 0, by, br * 1.6);
      glow.addColorStop(0, "rgba(255, 232, 130, 0.85)");
      glow.addColorStop(1, "rgba(255, 210, 80, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, by, br * 1.6, 0, Math.PI * 2); ctx.fill();

      var bg = ctx.createLinearGradient(0, by - br, 0, by + br);
      bg.addColorStop(0, "#FFF3B0"); bg.addColorStop(0.5, "#F7C348"); bg.addColorStop(1, "#C9851E");
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#5c360c";
      ctx.lineWidth = Math.max(1.6, r * 0.05);
      ctx.beginPath(); ctx.arc(0, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#3a1e08";
      ctx.font = "900 " + Math.round(br * 0.92) + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(f.name, 0, by - br * 0.12);
      ctx.font = "800 " + Math.round(br * 0.56) + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.fillStyle = "#6b3d0d";
      ctx.fillText(f.deg, 0, by + br * 0.52);
    }
    ctx.restore();
  }

  /* ===== Draw 12 Hand-Crafted Peek-a-Boo Hiding Spots ===== */
  function drawHidingSpot(ctx, spot, x, y, r, openP, t, wiggle) {
    ctx.save();
    var wigAng = openP < 0.05 ? Math.sin(wiggle * Math.PI * 4) * 0.075 * Math.max(0, 1 - wiggle) : 0;
    var breathe = openP < 0.05 ? 1 + Math.sin(t * 3.0) * 0.028 : 1;
    ctx.translate(x, y);
    ctx.rotate(wigAng);
    ctx.scale(breathe, breathe);

    // Warm inviting aura before reveal
    if (openP < 0.95) {
      var a = (1 - openP) * (0.45 + 0.2 * Math.sin(t * 3.2));
      var g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.45);
      g.addColorStop(0, "rgba(255, 224, 130, " + a + ")");
      g.addColorStop(1, "rgba(255, 200, 90, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2); ctx.fill();
    }

    // Ground shadow
    ctx.fillStyle = "rgba(8, 10, 26, 0.42)";
    ctx.beginPath(); ctx.ellipse(0, r * 0.72, r * 0.95, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();

    ctx.lineWidth = Math.max(2.2, r * 0.045);
    ctx.strokeStyle = "#2e1b10";

    var lidLift = openP * r * 0.85;
    var lidRot = -openP * 0.85;

    if (spot === "suitcase" || spot === "trunk") {
      var isTrunk = spot === "trunk";
      ctx.fillStyle = isTrunk ? "#334770" : "#8F4A2B";
      rrect(ctx, -r * 0.92, -r * 0.15, r * 1.84, r * 0.88, r * 0.16);
      ctx.fill(); ctx.stroke();
      // Brass straps
      ctx.fillStyle = "#E6B856";
      ctx.fillRect(-r * 0.56, -r * 0.15, r * 0.18, r * 0.88);
      ctx.fillRect(r * 0.38, -r * 0.15, r * 0.18, r * 0.88);
      // Hinged lid
      ctx.save();
      ctx.translate(-r * 0.9, -r * 0.15);
      ctx.rotate(lidRot * 1.15);
      ctx.fillStyle = isTrunk ? "#425B8C" : "#A85935";
      rrect(ctx, 0, -r * 0.48, r * 1.8, r * 0.52, r * 0.18);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F4CE6A";
      ctx.fillRect(r * 0.34, -r * 0.48, r * 0.18, r * 0.52);
      ctx.fillRect(r * 1.28, -r * 0.48, r * 0.18, r * 0.52);
      // Handle
      ctx.strokeStyle = "#F4CE6A"; ctx.lineWidth = Math.max(3, r * 0.08);
      ctx.beginPath(); ctx.arc(r * 0.9, -r * 0.48, r * 0.24, Math.PI, 0); ctx.stroke();
      ctx.restore();
    } else if (spot === "log") {
      ctx.fillStyle = "#6B442A";
      rrect(ctx, -r * 0.98, -r * 0.42, r * 1.96, r * 1.12, r * 0.42);
      ctx.fill(); ctx.stroke();
      // Moss cap
      ctx.fillStyle = "#4D8B55";
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.42, r * 0.65, r * 0.18, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.36, r * 0.42, r * 0.15, 0.1, 0, Math.PI * 2); ctx.fill();
      // Hollow doorway + swinging bark flap
      ctx.fillStyle = "#21120B";
      ctx.beginPath(); ctx.ellipse(0, r * 0.2, r * 0.48, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(-r * 0.48, r * 0.2);
      ctx.scale(Math.max(0.12, 1 - openP * 0.9), 1);
      ctx.fillStyle = "#865836";
      ctx.beginPath(); ctx.ellipse(r * 0.48, 0, r * 0.48, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F4C95D";
      ctx.beginPath(); ctx.arc(r * 0.78, 0, r * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (spot === "piebasket" || spot === "lighthousebasket") {
      ctx.fillStyle = spot === "piebasket" ? "#C58946" : "#B87E3D";
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.05);
      ctx.lineTo(r * 0.85, -r * 0.05);
      ctx.lineTo(r * 0.66, r * 0.72);
      ctx.lineTo(-r * 0.66, r * 0.72);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Basket weave lines
      ctx.strokeStyle = "rgba(75, 42, 14, 0.45)";
      for (var wy = 0.15; wy < 0.68; wy += 0.2) {
        ctx.beginPath(); ctx.moveTo(-r * 0.75, r * wy); ctx.lineTo(r * 0.75, r * wy); ctx.stroke();
      }
      ctx.strokeStyle = "#2e1b10";
      // Lifting gingham cloth / lid
      ctx.save();
      ctx.translate(0, -r * 0.08 - lidLift * 0.85);
      ctx.rotate(lidRot * 0.5);
      ctx.fillStyle = spot === "piebasket" ? "#D94B4B" : "#3E6B9E";
      rrect(ctx, -r * 0.96, -r * 0.36, r * 1.92, r * 0.44, r * 0.2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFF4D9";
      for (var gx = -0.7; gx <= 0.7; gx += 0.35) {
        ctx.fillRect(r * gx - r * 0.08, -r * 0.32, r * 0.16, r * 0.36);
      }
      ctx.restore();
    } else if (spot === "cloudpillow") {
      var part = openP * r * 0.65;
      [-1, 1].forEach(function (s) {
        ctx.save();
        ctx.translate(s * part, -openP * r * 0.15);
        ctx.fillStyle = "#F5F1FF";
        ctx.beginPath();
        ctx.arc(s * r * 0.32, r * 0.15, r * 0.56, 0, Math.PI * 2);
        ctx.arc(s * r * 0.68, r * 0.32, r * 0.42, 0, Math.PI * 2);
        ctx.arc(0, r * 0.22, r * 0.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });
    } else if (spot === "crate") {
      ctx.fillStyle = "#B66F39";
      rrect(ctx, -r * 0.88, -r * 0.12, r * 1.76, r * 0.86, r * 0.1);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#D48B4B";
      ctx.fillRect(-r * 0.82, r * 0.06, r * 1.64, r * 0.18);
      ctx.fillRect(-r * 0.82, r * 0.38, r * 1.64, r * 0.18);
      // Golden apple emblem
      ctx.fillStyle = "#F5C642";
      ctx.beginPath(); ctx.arc(0, r * 0.3, r * 0.2, 0, Math.PI * 2); ctx.fill();
      // Lid
      ctx.save();
      ctx.translate(-r * 0.88, -r * 0.12);
      ctx.rotate(lidRot * 1.1);
      ctx.fillStyle = "#C97E43";
      rrect(ctx, 0, -r * 0.28, r * 1.76, r * 0.28, r * 0.08);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (spot === "blanket") {
      // Cozy velvet armchair cushion + folding quilt
      ctx.fillStyle = "#6F283B";
      rrect(ctx, -r * 0.95, -r * 0.2, r * 1.9, r * 0.92, r * 0.32);
      ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.translate(0, -openP * r * 0.55);
      ctx.scale(1, Math.max(0.28, 1 - openP * 0.65));
      ctx.fillStyle = "#B53A57";
      rrect(ctx, -r * 0.88, -r * 0.44, r * 1.76, r * 1.05, r * 0.28);
      ctx.fill(); ctx.stroke();
      // Gold quilt stars
      ctx.fillStyle = "#F7D372";
      drawStarShape(ctx, -r * 0.42, 0, r * 0.14, r * 0.06, 5); ctx.fill();
      drawStarShape(ctx, r * 0.42, 0, r * 0.14, r * 0.06, 5); ctx.fill();
      drawStarShape(ctx, 0, r * 0.26, r * 0.14, r * 0.06, 5); ctx.fill();
      ctx.restore();
    } else if (spot === "shellboat") {
      ctx.fillStyle = "#5CC8D4";
      ctx.beginPath();
      ctx.arc(0, r * 0.15, r * 0.88, 0, Math.PI);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.translate(-r * 0.82, r * 0.15);
      ctx.rotate(lidRot * 1.1);
      ctx.fillStyle = "#9EE8F0";
      ctx.beginPath();
      ctx.arc(r * 0.82, 0, r * 0.86, Math.PI, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (spot === "hat") {
      // Striped conductor hat that tips open!
      ctx.save();
      ctx.translate(0, -lidLift * 0.9);
      ctx.rotate(lidRot * 0.65);
      ctx.fillStyle = "#233666";
      ctx.beginPath(); ctx.ellipse(0, r * 0.35, r * 1.05, r * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2E4785";
      rrect(ctx, -r * 0.72, -r * 0.46, r * 1.44, r * 0.82, r * 0.24);
      ctx.fill(); ctx.stroke();
      // Gold band + star badge
      ctx.fillStyle = "#F4C54C";
      ctx.fillRect(-r * 0.72, r * 0.06, r * 1.44, r * 0.2);
      drawStarShape(ctx, 0, -r * 0.14, r * 0.22, r * 0.1, 5);
      ctx.fillStyle = "#FFE580"; ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (spot === "tent" || spot === "curtain") {
      var isTent = spot === "tent";
      var flap = openP * r * 0.72;
      // Dark cozy interior
      ctx.fillStyle = "#1a1330";
      ctx.beginPath();
      if (isTent) {
        ctx.moveTo(0, -r * 0.82); ctx.lineTo(r * 0.96, r * 0.72); ctx.lineTo(-r * 0.96, r * 0.72);
      } else {
        ctx.rect(-r * 0.96, -r * 0.75, r * 1.92, r * 1.48);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Left & right parting flaps / velvet drapes
      [-1, 1].forEach(function (s) {
        ctx.fillStyle = isTent ? (s < 0 ? "#8C65B8" : "#A67CD4") : "#8F1D3A";
        ctx.beginPath();
        if (isTent) {
          ctx.moveTo(0, -r * 0.82);
          ctx.lineTo(s * r * 0.96, r * 0.72);
          ctx.lineTo(s * flap, r * 0.72);
        } else {
          ctx.moveTo(s * r * 0.96, -r * 0.75);
          ctx.lineTo(s * r * 0.96, r * 0.73);
          ctx.lineTo(s * flap, r * 0.73);
          ctx.lineTo(s * flap * 0.4, -r * 0.75);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      // Gold valence rod
      ctx.fillStyle = "#F4C95D";
      if (isTent) {
        drawStarShape(ctx, 0, -r * 0.86, r * 0.2, r * 0.09, 5); ctx.fill(); ctx.stroke();
      } else {
        rrect(ctx, -r * 1.06, -r * 0.84, r * 2.12, r * 0.18, r * 0.09); ctx.fill(); ctx.stroke();
      }
    }

    // Subtle "Tap!" pill badge when closed
    if (openP < 0.05) {
      var py = r * 0.96;
      ctx.fillStyle = "rgba(255, 244, 210, 0.95)";
      ctx.strokeStyle = "#C98B2B";
      ctx.lineWidth = 2;
      rrect(ctx, -r * 0.56, py - r * 0.22, r * 1.12, r * 0.44, r * 0.22);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#4d2b0d";
      ctx.font = "800 " + Math.round(r * 0.28) + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("Tap!", 0, py + 1);
    }

    ctx.restore();
  }

  /* ===== Draw Tappable Illustrated Scene Props ===== */
  function drawProp(ctx, p, x, y, r, t, pop) {
    ctx.save();
    var bob = Math.sin(t * 2.6 + p.x * 10) * r * 0.08;
    var sc = 1 + Math.sin(pop * Math.PI) * 0.28;
    var rot = Math.sin(pop * Math.PI * 3) * 0.18 * (1 - pop);
    ctx.translate(x, y + bob);
    ctx.rotate(rot);
    ctx.scale(sc, sc);

    // Inviting glass-button medallion so toddler clearly sees it's tappable
    var g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.25);
    g.addColorStop(0, pop > 0.01 ? "rgba(255, 232, 130, 0.72)" : "rgba(255, 224, 140, 0.34)");
    g.addColorStop(1, "rgba(255, 210, 100, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "rgba(18, 24, 58, 0.58)";
    ctx.strokeStyle = "rgba(246, 206, 108, 0.78)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = "#2b1c10";
    ctx.lineWidth = 1.8;
    if (p.kind === "lantern") {
      ctx.fillStyle = "#FFDF78";
      rrect(ctx, -r * 0.28, -r * 0.32, r * 0.56, r * 0.64, r * 0.14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#B87A28";
      rrect(ctx, -r * 0.36, -r * 0.44, r * 0.72, r * 0.16, r * 0.06); ctx.fill(); ctx.stroke();
      rrect(ctx, -r * 0.34, r * 0.28, r * 0.68, r * 0.14, r * 0.06); ctx.fill(); ctx.stroke();
    } else if (p.kind === "moon") {
      ctx.fillStyle = "#FFE17A";
      ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0.4, Math.PI * 2 - 0.4);
      ctx.arc(r * 0.22, -r * 0.08, r * 0.38, Math.PI * 2 - 0.55, 0.55, true);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (p.kind === "star") {
      ctx.fillStyle = "#FFE670";
      drawStarShape(ctx, 0, 0, r * 0.54, r * 0.24, 5); ctx.fill(); ctx.stroke();
    } else if (p.kind === "bell") {
      ctx.fillStyle = "#F5C242";
      ctx.beginPath();
      ctx.moveTo(-r * 0.44, r * 0.32);
      ctx.quadraticCurveTo(-r * 0.38, -r * 0.42, 0, -r * 0.45);
      ctx.quadraticCurveTo(r * 0.38, -r * 0.42, r * 0.44, r * 0.32);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#B5781A";
      ctx.beginPath(); ctx.arc(0, r * 0.38, r * 0.13, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === "steam") {
      ctx.fillStyle = "#EEF2FF";
      ctx.beginPath();
      ctx.arc(-r * 0.24, r * 0.08, r * 0.24, 0, Math.PI * 2);
      ctx.arc(r * 0.04, -r * 0.1, r * 0.3, 0, Math.PI * 2);
      ctx.arc(r * 0.3, r * 0.1, r * 0.22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (p.kind === "clock") {
      ctx.fillStyle = "#FFF5D6";
      ctx.strokeStyle = "#D69A32"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.28); ctx.moveTo(0, 0); ctx.lineTo(r * 0.22, r * 0.12); ctx.stroke();
    } else if (p.kind === "firefly") {
      ctx.fillStyle = "rgba(255, 245, 150, 0.9)";
      ctx.beginPath(); ctx.arc(r * 0.16, r * 0.12, r * 0.26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#DDF6FF";
      ctx.beginPath(); ctx.ellipse(-r * 0.1, -r * 0.22, r * 0.26, r * 0.14, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3a2c1c";
      ctx.beginPath(); ctx.arc(-r * 0.18, r * 0.04, r * 0.18, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === "cocoa") {
      ctx.fillStyle = "#D95B5B";
      rrect(ctx, -r * 0.34, -r * 0.18, r * 0.6, r * 0.56, r * 0.12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#D95B5B"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(r * 0.28, r * 0.1, r * 0.18, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = "#FFF5E0"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.12, -r * 0.28); ctx.quadraticCurveTo(-r * 0.2, -r * 0.44, -r * 0.08, -r * 0.54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.28); ctx.quadraticCurveTo(r * 0.02, -r * 0.44, r * 0.14, -r * 0.54); ctx.stroke();
    }
    ctx.restore();
  }

  /* ===== Main Storybook Engine ===== */
  function create(canvas, cbs) {
    preloadImages();
    var ctx = canvas.getContext("2d");
    var W = 800, H = 600, dpr = 1;
    var running = false, rafId = 0, lastTs = 0, t = 0;

    // Book state: 0 = cover, 1..17 = PAGES[0..16]
    var page = 0;
    var revealed = {}; // pageNum -> boolean
    var openAnim = {}; // pageNum -> 0..1
    var bounceAnim = {}; // friendIdx -> 0..1
    var propPop = {}; // "p-i" -> 0..1
    var wiggleT = 0;
    var finaleLit = false;
    var finaleTimers = [];

    // 3D Page-turn flip animation
    var flip = { active: false, from: 0, to: 0, dir: 1, p: 0 };

    // Ambient stardust & burst particles
    var dust = [];
    for (var di = 0; di < 42; di++) {
      dust.push({
        x: Math.random(), y: Math.random(),
        r: 1 + Math.random() * 2.2,
        vy: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2
      });
    }
    var sparks = [];

    // Hitboxes recomputed each frame
    var hits = {
      book: { x: 0, y: 0, w: 0, h: 0 },
      openBtn: null,
      prevBtn: null,
      nextBtn: null,
      speakBtn: null,
      spot: null,
      props: [],
      friends: [],
      ringAllBtn: null,
      restartBtn: null,
      singBtn: null
    };

    var drag = { active: false, x0: 0, y0: 0, moved: false };

    function emitSparks(x, y, count, color) {
      for (var i = 0; i < count; i++) {
        var a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        var sp = 60 + Math.random() * 190;
        sparks.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 45,
          r: 3 + Math.random() * 4.5,
          life: 1,
          color: color || (i % 2 === 0 ? "#FFE47A" : "#FFF6D6")
        });
      }
    }

    function clearFinaleTimers() {
      for (var i = 0; i < finaleTimers.length; i++) clearTimeout(finaleTimers[i]);
      finaleTimers = [];
    }

    function speak(key, text) {
      if (cbs && cbs.onSpeak) cbs.onSpeak(key, text);
    }

    function playSolo(idx) {
      if (cbs && cbs.onSolo) cbs.onSolo(idx);
    }

    function playChord(indices, info) {
      if (cbs && cbs.onChord) cbs.onChord(indices, info);
    }

    function speakCurrentPage() {
      if (page === 0) {
        speak("cover", "All aboard the Midnight Star-Train! Twelve sleepy friends lost their golden star-bells. Tap the book to help find them!");
        return;
      }
      var pg = PAGES[page - 1];
      if (!pg) return;
      if (pg.type === "finale") {
        speak(finaleLit ? pg.sayKey : pg.askKey, finaleLit ? pg.sayText : pg.askText);
      } else if (revealed[page]) {
        speak(pg.sayKey, pg.sayText);
      } else {
        speak(pg.askKey, pg.askText);
      }
    }

    function turnTo(targetPage, instant) {
      targetPage = clamp(targetPage, 0, PAGES.length);
      if (targetPage === page && !flip.active) return;
      clearFinaleTimers();
      if (window.pfRecapStop) window.pfRecapStop();
      if (cbs && cbs.onStopSpeak) cbs.onStopSpeak();
      if (instant) {
        page = targetPage;
        flip.active = false;
        wiggleT = 0;
        speakCurrentPage();
        return;
      }
      flip.active = true;
      flip.from = page;
      flip.to = targetPage;
      flip.dir = targetPage > page ? 1 : -1;
      flip.p = 0;
      page = targetPage;
      wiggleT = 0;
      // Play a gentle musical page-turn chime (C or G)
      playSolo(flip.dir > 0 ? 7 : 0);
      setTimeout(function () {
        if (running && page === targetPage) speakCurrentPage();
      }, 360);
    }

    function revealCurrentSpot() {
      var pg = PAGES[page - 1];
      if (!pg || pg.type === "finale") return;
      var firstTime = !revealed[page];
      revealed[page] = true;
      if (firstTime) openAnim[page] = 0.01;
      for (var i = 0; i < pg.friends.length; i++) {
        bounceAnim[pg.friends[i]] = 0.01;
      }
      var cx = hits.spot ? hits.spot.x : hits.book.x + hits.book.w * 0.5;
      var cy = hits.spot ? hits.spot.y : hits.book.y + hits.book.h * 0.52;
      emitSparks(cx, cy, pg.type === "harmony" ? 36 : 24);

      if (pg.type === "single") {
        var f = FRIENDS[pg.friends[0]];
        playSolo(f.idx);
        setTimeout(function () {
          if (running && page === pg.num) playChord(f.chord, { name: f.chordName, page: pg.num });
        }, 420);
      } else if (pg.type === "harmony") {
        playChord(pg.friends, { name: pg.chordName, page: pg.num });
      }
      speak(pg.sayKey, pg.sayText);
    }

    function triggerFinaleCelebration() {
      clearFinaleTimers();
      finaleLit = true;
      var bx = hits.book.x, by = hits.book.y, bw = hits.book.w, bh = hits.book.h;
      emitSparks(bx + bw * 0.5, by + bh * 0.28, 42, "#FFE373");
      emitSparks(bx + bw * 0.28, by + bh * 0.22, 28, "#FFD180");
      emitSparks(bx + bw * 0.72, by + bh * 0.22, 28, "#AEE4FF");
      // Joyful 4-chord progression using ONLY jj's real C4..B4 recordings!
      var prog = [
        { chord: [0, 4, 7],     name: "C",  ms: 0 },
        { chord: [5, 9, 0],     name: "F",  ms: 680 },
        { chord: [7, 11, 2, 5], name: "G7", ms: 1360 },
        { chord: [0, 4, 7],     name: "C",  ms: 2060 }
      ];
      prog.forEach(function (step) {
        var id = setTimeout(function () {
          if (!running || page !== PAGES.length) return;
          playChord(step.chord, { name: step.name, source: "finale" });
          step.chord.forEach(function (fi) { bounceAnim[fi] = 0.01; });
          emitSparks(bx + bw * (0.25 + Math.random() * 0.5), by + bh * (0.18 + Math.random() * 0.16), 22);
        }, step.ms);
        finaleTimers.push(id);
      });
      var sid = setTimeout(function () {
        if (!(running && page === PAGES.length)) return;
        speak("end-say", PAGES[PAGES.length - 1].sayText);
        // Ending chromatic recap: all 12 of jj's recordings, C4 to B4, in order.
        if (window.pfPlayRecap) {
          var stage = canvas.parentNode || document.body;
          setTimeout(function () {
            if (running && page === PAGES.length) window.pfPlayRecap(stage, function () { return running && page === PAGES.length; }, null, function () {});
          }, 2600);
        }
      }, 2500);
      finaleTimers.push(sid);
    }

    function computeBookRect() {
      var portrait = H > W;
      var padX = portrait ? Math.max(12, W * 0.03) : Math.max(24, W * 0.05);
      var padTop = portrait ? Math.max(58, H * 0.08) : Math.max(22, H * 0.04);
      var padBot = portrait ? Math.max(22, H * 0.035) : Math.max(22, H * 0.04);
      var availW = W - padX * 2;
      var availH = H - padTop - padBot;
      var bw, bh;
      if (portrait) {
        bw = availW;
        bh = Math.min(availH, bw * 1.48);
      } else {
        bh = availH;
        bw = Math.min(availW, bh * 1.38);
      }
      hits.book = {
        x: Math.round((W - bw) / 2),
        y: Math.round(padTop + (availH - bh) / 2),
        w: Math.round(bw),
        h: Math.round(bh)
      };
    }

    function drawBookShell(b) {
      // Soft ambient drop shadow
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      ctx.fillStyle = "#1a2042";
      rrect(ctx, b.x - 8, b.y - 6, b.w + 16, b.h + 14, 22);
      ctx.fill();
      ctx.restore();

      // Hardcover binding rim
      var rim = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
      rim.addColorStop(0, "#2b3366"); rim.addColorStop(0.5, "#1d234a"); rim.addColorStop(1, "#151938");
      ctx.fillStyle = rim;
      ctx.strokeStyle = "#d9ab50";
      ctx.lineWidth = 2.5;
      rrect(ctx, b.x - 6, b.y - 5, b.w + 12, b.h + 10, 20);
      ctx.fill(); ctx.stroke();

      // Stacked parchment page edges on left & right
      if (page > 0) {
        ctx.fillStyle = "#EFE2C4";
        rrect(ctx, b.x - 2, b.y + 4, b.w + 4, b.h - 8, 14);
        ctx.fill();
        ctx.strokeStyle = "rgba(155, 122, 74, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function drawCover(b) {
      ctx.save();
      rrect(ctx, b.x, b.y, b.w, b.h, 16);
      ctx.clip();

      // Velvet midnight cover base
      var g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
      g.addColorStop(0, "#151c44"); g.addColorStop(1, "#0d112b");
      ctx.fillStyle = g;
      ctx.fillRect(b.x, b.y, b.w, b.h);

      // Left stitched spine accent
      var spineW = Math.max(18, b.w * 0.045);
      var sg = ctx.createLinearGradient(b.x, b.y, b.x + spineW, b.y);
      sg.addColorStop(0, "#0b0e24"); sg.addColorStop(0.6, "#252f66"); sg.addColorStop(1, "#121738");
      ctx.fillStyle = sg;
      ctx.fillRect(b.x, b.y, spineW, b.h);

      // Inset framed cover painting
      var pad = Math.min(b.w, b.h) * 0.055;
      var ix = b.x + spineW + pad * 0.6;
      var iw = b.w - spineW - pad * 1.6;
      var ih = b.h * 0.56;
      var iy = b.y + pad * 1.35;

      ctx.save();
      rrect(ctx, ix, iy, iw, ih, 14);
      ctx.clip();
      drawImageCover(ctx, IMGS.cover, ix, iy, iw, ih);
      // Warm bottom fade inside painting
      var fade = ctx.createLinearGradient(ix, iy + ih * 0.65, ix, iy + ih);
      fade.addColorStop(0, "rgba(13, 17, 43, 0)");
      fade.addColorStop(1, "rgba(13, 17, 43, 0.55)");
      ctx.fillStyle = fade;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.restore();

      // Ornate gold-foil frame around painting
      ctx.strokeStyle = "#E8BC5D";
      ctx.lineWidth = 3;
      rrect(ctx, ix, iy, iw, ih, 14); ctx.stroke();

      // Outer gold-foil double border
      ctx.strokeStyle = "rgba(232, 188, 93, 0.55)";
      ctx.lineWidth = 1.6;
      rrect(ctx, b.x + spineW + 8, b.y + 10, b.w - spineW - 18, b.h - 20, 12); ctx.stroke();

      // Title & subtitle
      var cx = ix + iw / 2;
      var titleY = iy + ih + Math.max(26, b.h * 0.075);
      var titleSz = clamp(Math.round(Math.min(b.w * 0.068, b.h * 0.058)), 22, 42);
      ctx.fillStyle = "#FFE59E";
      ctx.font = "900 " + titleSz + "px 'Fredoka','Nunito',Georgia,serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.65)"; ctx.shadowBlur = 10;
      ctx.fillText("The Midnight Star-Train", cx, titleY);
      ctx.shadowBlur = 0;

      var subSz = clamp(Math.round(titleSz * 0.48), 13, 19);
      ctx.fillStyle = "#d9d0ee";
      ctx.font = "700 " + subSz + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.fillText("A Peek-a-Boo Musical Storybook · All 12 Notes", cx, titleY + titleSz * 0.85);

      // 12 tiny glowing star-bell pips
      var pipY = titleY + titleSz * 1.48;
      var pipSpan = Math.min(iw * 0.82, 300);
      for (var i = 0; i < 12; i++) {
        var px = cx - pipSpan / 2 + (pipSpan * i) / 11;
        var pulse = 0.7 + 0.3 * Math.sin(t * 2.5 + i * 0.55);
        ctx.fillStyle = "rgba(255, 224, 120, " + pulse + ")";
        drawStarShape(ctx, px, pipY, 6, 2.8, 5); ctx.fill();
      }

      // Big pulsing Golden "Open the Book ▶" button
      var btnW = clamp(iw * 0.66, 200, 300);
      var btnH = clamp(b.h * 0.095, 48, 62);
      var btnX = cx - btnW / 2;
      var btnY = b.y + b.h - btnH - Math.max(22, b.h * 0.045);
      var bsc = 1 + Math.sin(t * 3.2) * 0.025;
      ctx.save();
      ctx.translate(cx, btnY + btnH / 2);
      ctx.scale(bsc, bsc);
      var bg = ctx.createLinearGradient(0, -btnH / 2, 0, btnH / 2);
      bg.addColorStop(0, "#FFF0A8"); bg.addColorStop(0.5, "#F5BE49"); bg.addColorStop(1, "#C9851E");
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#FFF7D6";
      ctx.lineWidth = 2.4;
      rrect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, btnH / 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3B1E06";
      ctx.font = "900 " + clamp(Math.round(btnH * 0.42), 18, 25) + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.fillText("Open the Book  ▶", 0, 1);
      ctx.restore();

      hits.openBtn = { x: btnX, y: btnY, w: btnW, h: btnH };
      ctx.restore();
    }

    function drawStoryPage(b, pgNum) {
      var pg = PAGES[pgNum - 1];
      if (!pg) return;
      var portrait = b.h > b.w;

      ctx.save();
      rrect(ctx, b.x, b.y, b.w, b.h, 15);
      ctx.clip();

      // Warm parchment page base
      ctx.fillStyle = "#F8EFDA";
      ctx.fillRect(b.x, b.y, b.w, b.h);

      // Layout: Top bar (10%) | Illustrated Scene (68%) | Bottom Story Caption + Nav (22%)
      var topH = clamp(Math.round(b.h * 0.095), 44, 58);
      var botH = clamp(Math.round(b.h * (portrait ? 0.21 : 0.19)), 96, 132);
      var pad = Math.max(10, Math.round(Math.min(b.w, b.h) * 0.022));
      var scX = b.x + pad;
      var scY = b.y + topH;
      var scW = b.w - pad * 2;
      var scH = b.h - topH - botH;

      // Top Header Ribbon (Speaker btn + Stop Title + 12 Star-Bell progress pips)
      var spR = clamp(topH * 0.38, 16, 22);
      var spX = b.x + pad + spR + 2;
      var spY = b.y + topH / 2;
      ctx.fillStyle = "#242D61";
      ctx.strokeStyle = "#D9A84B";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(spX, spY, spR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFE596";
      ctx.font = "900 " + Math.round(spR * 1.05) + "px system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🔊", spX, spY + 1);
      hits.speakBtn = { x: spX, y: spY, r: spR + 10 };

      // Stop title
      var titleMaxW = b.w - spR * 2 - pad * 4 - (portrait ? 0 : 180);
      var titleSz = clamp(Math.round(Math.min(b.w * 0.036, topH * 0.4)), 13, 21);
      ctx.fillStyle = "#3E2614";
      ctx.font = "900 " + titleSz + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.textAlign = portrait ? "left" : "center";
      var tx = portrait ? spX + spR + 12 : b.x + b.w / 2;
      ctx.fillText(pg.title, tx, spY - (portrait ? 7 : 0), titleMaxW);

      // 12 Star-bell progress pips
      var pipCount = 12;
      var pipW = portrait ? Math.min(180, b.w - spX - spR - 26) : 156;
      var pipStartX = portrait ? spX + spR + 14 : b.x + b.w - pad - pipW;
      var pipY = portrait ? spY + 11 : spY;
      for (var pi = 0; pi < pipCount; pi++) {
        var found = !!revealed[pi + 1];
        var ppx = pipStartX + (pipW * pi) / (pipCount - 1);
        ctx.fillStyle = found ? "#E5A527" : "rgba(120, 95, 65, 0.25)";
        drawStarShape(ctx, ppx, pipY, found ? 6.5 : 4.5, found ? 3 : 2, 5);
        ctx.fill();
      }

      // ===== Illustrated Scene Window =====
      ctx.save();
      rrect(ctx, scX, scY, scW, scH, 14);
      ctx.clip();
      drawImageCover(ctx, IMGS[pg.img], scX, scY, scW, scH);

      // Subtle warm vignette for depth & readability of interactive elements
      var vig = ctx.createRadialGradient(scX + scW / 2, scY + scH / 2, scW * 0.2, scX + scW / 2, scY + scH / 2, scW * 0.78);
      vig.addColorStop(0, "rgba(10, 12, 30, 0.04)");
      vig.addColorStop(1, "rgba(8, 10, 26, 0.34)");
      ctx.fillStyle = vig;
      ctx.fillRect(scX, scY, scW, scH);

      // Drifting golden stardust inside scene
      for (var di = 0; di < dust.length; di++) {
        var d = dust[di];
        var dx = scX + ((d.x + Math.sin(t * 0.4 + d.phase) * 0.02 + 1) % 1) * scW;
        var dy = scY + ((d.y - t * d.vy + 10) % 1) * scH;
        var da = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.8 + d.phase));
        ctx.fillStyle = "rgba(255, 232, 150, " + da.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(dx, dy, d.r, 0, Math.PI * 2); ctx.fill();
      }

      // Reset scene hitboxes for active page
      if (pgNum === page) {
        hits.props = [];
        hits.friends = [];
        hits.spot = null;
        hits.ringAllBtn = null;
        hits.restartBtn = null;
        hits.singBtn = null;
      }

      // Draw interactive props (for single & harmony pages)
      var propR = clamp(Math.min(scW, scH) * 0.088, 26, 40);
      for (var i = 0; i < pg.props.length; i++) {
        var pr = pg.props[i];
        var px = scX + pr.x * scW;
        var py = scY + pr.y * scH;
        var pKey = pgNum + "-" + i;
        drawProp(ctx, pr, px, py, propR, t, propPop[pKey] || 0);
        if (pgNum === page) hits.props.push({ x: px, y: py, r: propR * 1.25, prop: pr, idx: i });
      }

      var openP = revealed[pgNum] ? easeOutBack(openAnim[pgNum] || 1) : 0;

      if (pg.type === "single") {
        var spotX = scX + scW * 0.5;
        var spotY = scY + scH * 0.62;
        var spotR = clamp(Math.min(scW, scH) * 0.21, 56, 94);
        var f = FRIENDS[pg.friends[0]];

        // Draw hiding spot behind/around friend
        if (openP > 0.05) {
          drawHidingSpot(ctx, pg.spot, spotX, spotY + spotR * 0.14, spotR, clamp(openP, 0, 1), t, wiggleT);
          var popY = lerp(spotY + spotR * 0.12, spotY - spotR * 0.34, clamp(openP, 0, 1));
          drawFriend(ctx, f, spotX, popY, spotR * 0.72, t, bounceAnim[f.idx] || 0, true);
        } else {
          drawHidingSpot(ctx, pg.spot, spotX, spotY, spotR, 0, t, wiggleT);
        }
        if (pgNum === page) {
          hits.spot = { x: spotX, y: spotY - spotR * 0.1, r: spotR * 1.28 };
        }
      } else if (pg.type === "harmony") {
        // Ornate Arched Train Windows with Velvet Peek-a-Boo Curtains!
        var n = pg.friends.length;
        var winGap = scW * 0.028;
        var totalW = Math.min(scW * 0.74, n * 145);
        var winW = (totalW - winGap * (n - 1)) / n;
        var winH = clamp(scH * 0.52, 130, 220);
        var startX = scX + (scW - totalW) / 2;
        var winY = scY + scH * 0.24;

        for (var wi = 0; wi < n; wi++) {
          var wx = startX + wi * (winW + winGap);
          var fr = FRIENDS[pg.friends[wi]];

          // Golden window frame
          ctx.save();
          ctx.fillStyle = "#141A3B";
          ctx.strokeStyle = "#F0C35B";
          ctx.lineWidth = 3.5;
          rrect(ctx, wx, winY, winW, winH, winW * 0.48);
          ctx.fill(); ctx.stroke();

          ctx.save();
          rrect(ctx, wx + 3, winY + 3, winW - 6, winH - 6, winW * 0.45);
          ctx.clip();

          // Warm golden interior glow when open
          if (openP > 0.05) {
            var ig = ctx.createRadialGradient(wx + winW / 2, winY + winH * 0.55, 10, wx + winW / 2, winY + winH * 0.55, winH * 0.7);
            ig.addColorStop(0, "rgba(255, 225, 130, 0.42)");
            ig.addColorStop(1, "rgba(20, 26, 59, 0.1)");
            ctx.fillStyle = ig;
            ctx.fillRect(wx, winY, winW, winH);

            var frR = Math.min(winW * 0.38, winH * 0.27);
            var fy = lerp(winY + winH * 0.95, winY + winH * 0.54, clamp(openP, 0, 1));
            drawFriend(ctx, fr, wx + winW / 2, fy, frR, t, bounceAnim[fr.idx] || 0, true);
          }

          // Velvet peek-a-boo curtains sliding open
          var cw = (winW / 2) * clamp(1 - openP * 0.85, 0.14, 1);
          ctx.fillStyle = "#8C1E3C";
          ctx.fillRect(wx, winY, cw, winH);
          ctx.fillRect(wx + winW - cw, winY, cw, winH);
          ctx.strokeStyle = "#F2C75C"; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wx + cw, winY); ctx.lineTo(wx + cw, winY + winH);
          ctx.moveTo(wx + winW - cw, winY); ctx.lineTo(wx + winW - cw, winY + winH);
          ctx.stroke();

          ctx.restore();
          ctx.restore();

          if (pgNum === page && revealed[pgNum]) {
            hits.friends.push({ x: wx + winW / 2, y: winY + winH * 0.55, r: Math.max(winW * 0.5, 40), friendIdx: fr.idx });
          }
        }

        // Center pill: "Tap to Peek!" (closed) or "Sing Together! 🎵" (open)
        var cBtnW = clamp(scW * 0.48, 190, 270);
        var cBtnH = clamp(scH * 0.13, 44, 54);
        var cBtnX = scX + scW / 2 - cBtnW / 2;
        var cBtnY = winY + winH + clamp(scH * 0.04, 12, 22);
        var cbg = ctx.createLinearGradient(0, cBtnY, 0, cBtnY + cBtnH);
        cbg.addColorStop(0, "#FFF1B0"); cbg.addColorStop(1, "#E5A32B");
        ctx.fillStyle = cbg;
        ctx.strokeStyle = "#FFF8DB"; ctx.lineWidth = 2;
        rrect(ctx, cBtnX, cBtnY, cBtnW, cBtnH, cBtnH / 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#3E2008";
        ctx.font = "900 " + clamp(Math.round(cBtnH * 0.42), 16, 21) + "px 'Fredoka','Nunito',system-ui,sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(revealed[pgNum] ? "Sing " + pg.chordName + " Together! 🎵" : "Tap to Peek!", scX + scW / 2, cBtnY + cBtnH / 2 + 1);

        if (pgNum === page) {
          hits.spot = { x: scX + scW / 2, y: winY + winH / 2, r: Math.max(totalW * 0.52, 110) };
          if (revealed[pgNum]) hits.singBtn = { x: cBtnX, y: cBtnY, w: cBtnW, h: cBtnH };
        }
      } else if (pg.type === "finale") {
        // Glowing Moon Lantern aura pulse when lit!
        if (finaleLit) {
          var mg = ctx.createRadialGradient(scX + scW * 0.34, scY + scH * 0.25, 16, scX + scW * 0.34, scY + scH * 0.25, scW * 0.48);
          mg.addColorStop(0, "rgba(255, 240, 158, " + (0.42 + 0.14 * Math.sin(t * 4)) + ")");
          mg.addColorStop(1, "rgba(255, 210, 80, 0)");
          ctx.fillStyle = mg;
          ctx.fillRect(scX, scY, scW, scH);
        }

        // All 12 friends arranged in 2 joyful rows along the station platform
        var cols = 6;
        var frR = clamp(Math.min(scW / 14.5, scH / 9.2), 18, 34);
        var row1Y = scY + scH * 0.43;
        var row2Y = scY + scH * 0.67;
        for (var fi = 0; fi < 12; fi++) {
          var row = fi < 6 ? 0 : 1;
          var col = fi % 6;
          var fx = scX + scW * (0.12 + (0.76 * col) / (cols - 1));
          var fy = row === 0 ? row1Y : row2Y;
          drawFriend(ctx, FRIENDS[fi], fx, fy, frR, t, bounceAnim[fi] || 0, true);
          if (pgNum === page) hits.friends.push({ x: fx, y: fy, r: frR * 1.35, friendIdx: fi });
        }

        // Bottom Finale action buttons: "Ring All Star-Bells! ✨" & "Read Again"
        var fBtnH = clamp(scH * 0.125, 42, 52);
        var fBtnY = scY + scH - fBtnH - 10;
        var ringW = clamp(scW * 0.56, 195, 285);
        var ringX = scX + scW / 2 - ringW / 2 - (portrait ? 0 : 62);
        var rg = ctx.createLinearGradient(0, fBtnY, 0, fBtnY + fBtnH);
        rg.addColorStop(0, "#FFF2B2"); rg.addColorStop(1, "#E5A024");
        ctx.fillStyle = rg;
        ctx.strokeStyle = "#FFF8DB"; ctx.lineWidth = 2.2;
        rrect(ctx, ringX, fBtnY, ringW, fBtnH, fBtnH / 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#3E2008";
        ctx.font = "900 " + clamp(Math.round(fBtnH * 0.4), 15, 20) + "px 'Fredoka','Nunito',system-ui,sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("Ring All Star-Bells! ✨", ringX + ringW / 2, fBtnY + fBtnH / 2 + 1);
        if (pgNum === page) hits.ringAllBtn = { x: ringX, y: fBtnY, w: ringW, h: fBtnH };

        if (!portrait) {
          var restW = 114;
          var restX = ringX + ringW + 12;
          ctx.fillStyle = "rgba(22, 29, 68, 0.88)";
          ctx.strokeStyle = "#E8BC5D"; ctx.lineWidth = 2;
          rrect(ctx, restX, fBtnY, restW, fBtnH, fBtnH / 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#FFE6A0";
          ctx.font = "800 15px 'Fredoka','Nunito',system-ui,sans-serif";
          ctx.fillText("↺ Cover", restX + restW / 2, fBtnY + fBtnH / 2 + 1);
          if (pgNum === page) hits.restartBtn = { x: restX, y: fBtnY, w: restW, h: fBtnH };
        }
      }

      // Draw celebratory spark particles
      for (var si = 0; si < sparks.length; si++) {
        var sp = sparks[si];
        ctx.save();
        ctx.globalAlpha = clamp(sp.life, 0, 1);
        ctx.fillStyle = sp.color;
        drawStarShape(ctx, sp.x, sp.y, sp.r * 1.4, sp.r * 0.6, 5);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore(); // end scene clip

      // Gold-foil frame around scene
      ctx.strokeStyle = "#CFA04B";
      ctx.lineWidth = 2.5;
      rrect(ctx, scX, scY, scW, scH, 14); ctx.stroke();

      // ===== Bottom Story Caption + Big Prev / Next Turn Arrows =====
      var navY = b.y + b.h - botH / 2;
      var navR = clamp(botH * 0.34, 24, 34);
      var prevX = b.x + pad + navR + 2;
      var nextX = b.x + b.w - pad - navR - 2;

      // Prev Arrow
      ctx.fillStyle = "#263063";
      ctx.strokeStyle = "#E2B55A";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(prevX, navY, navR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFE7A3";
      ctx.font = "900 " + Math.round(navR * 0.92) + "px system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("◀", prevX - 1, navY + 1);
      if (pgNum === page) hits.prevBtn = { x: prevX, y: navY, r: navR + 10 };

      // Next Arrow (pulses warmly once revealed!)
      var hasNext = pgNum < PAGES.length;
      var nudge = hasNext && revealed[pgNum] ? 1 + Math.sin(t * 4.2) * 0.08 : 1;
      ctx.save();
      ctx.translate(nextX, navY);
      ctx.scale(nudge, nudge);
      ctx.fillStyle = hasNext ? (revealed[pgNum] ? "#F0B63A" : "#263063") : "#263063";
      ctx.strokeStyle = hasNext && revealed[pgNum] ? "#FFF5C8" : "#E2B55A";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, navR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hasNext && revealed[pgNum] ? "#3E2008" : "#FFE7A3";
      ctx.font = "900 " + Math.round(navR * 0.88) + "px system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(hasNext ? "▶" : "↺", hasNext ? 2 : 0, 1);
      ctx.restore();
      if (pgNum === page) hits.nextBtn = { x: nextX, y: navY, r: navR + 10 };

      // Story caption text cleanly wrapped between arrows
      var capW = (nextX - navR - 14) - (prevX + navR + 14);
      var capX = (prevX + nextX) / 2;
      var capText = pg.type === "finale" ? (finaleLit ? pg.sayText : pg.askText) : (revealed[pgNum] ? pg.sayText : pg.askText);
      var capSz = clamp(Math.round(Math.min(capW * 0.042, botH * 0.2)), 13, 19);
      ctx.fillStyle = "#3D2412";
      ctx.font = "800 " + capSz + "px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      var lines = wrapLines(ctx, capText, capW, 3);
      var lh = capSz * 1.24;
      var startLY = navY - ((lines.length - 1) * lh) / 2 - 5;
      for (var li = 0; li < lines.length; li++) {
        ctx.fillText(lines[li], capX, startLY + li * lh);
      }

      // Page indicator tiny pill at very bottom
      ctx.fillStyle = "#8C6842";
      ctx.font = "700 11px 'Fredoka','Nunito',system-ui,sans-serif";
      ctx.fillText("Page " + pgNum + " of " + PAGES.length, capX, b.y + b.h - 10);

      ctx.restore();
    }

    function drawFlipOverlay(b) {
      if (!flip.active) return;
      var p = easeInOutCubic(flip.p);
      // Curled turning leaf sweeping across the book!
      var leafX = flip.dir > 0 ? lerp(b.x + b.w, b.x, p) : lerp(b.x, b.x + b.w, p);
      var curlW = Math.sin(p * Math.PI) * b.w * 0.26;

      ctx.save();
      rrect(ctx, b.x, b.y, b.w, b.h, 15);
      ctx.clip();

      // Cast shadow onto underlying page
      var shG = ctx.createLinearGradient(leafX - curlW * 1.2, b.y, leafX + curlW * 1.2, b.y);
      shG.addColorStop(0, "rgba(0,0,0,0)");
      shG.addColorStop(0.5, "rgba(10, 12, 30, " + (0.48 * Math.sin(p * Math.PI)).toFixed(3) + ")");
      shG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = shG;
      ctx.fillRect(b.x, b.y, b.w, b.h);

      // Curled parchment highlight leaf
      if (curlW > 2) {
        var lg = ctx.createLinearGradient(leafX - curlW / 2, b.y, leafX + curlW / 2, b.y);
        lg.addColorStop(0, "#E7D5AE");
        lg.addColorStop(0.45, "#FFF9EA");
        lg.addColorStop(1, "#D6BF91");
        ctx.fillStyle = lg;
        ctx.fillRect(leafX - curlW / 2, b.y, curlW, b.h);
      }
      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, W, H);

      // Deep midnight velvet table backdrop
      var bg = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H / 2, Math.max(W, H) * 0.78);
      bg.addColorStop(0, "#1d244f");
      bg.addColorStop(0.6, "#111633");
      bg.addColorStop(1, "#090c1f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      computeBookRect();
      drawBookShell(hits.book);

      if (page === 0) drawCover(hits.book);
      else drawStoryPage(hits.book, page);

      drawFlipOverlay(hits.book);
    }

    function update(dt) {
      t += dt;
      wiggleT = (wiggleT + dt * 0.48) % 2.4;

      if (flip.active) {
        flip.p += dt * 2.5;
        if (flip.p >= 1) { flip.p = 1; flip.active = false; }
      }

      for (var k in openAnim) {
        if (openAnim[k] < 1) openAnim[k] = Math.min(1, openAnim[k] + dt * 2.6);
      }
      for (var bk in bounceAnim) {
        if (bounceAnim[bk] > 0) {
          bounceAnim[bk] += dt * 2.4;
          if (bounceAnim[bk] >= 1) bounceAnim[bk] = 0;
        }
      }
      for (var pk in propPop) {
        if (propPop[pk] > 0) {
          propPop[pk] += dt * 2.6;
          if (propPop[pk] >= 1) propPop[pk] = 0;
        }
      }
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 220 * dt;
        s.life -= dt * 1.15;
        if (s.life <= 0) sparks.splice(i, 1);
      }
    }

    function loop(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      update(dt);
      render();
      rafId = requestAnimationFrame(loop);
    }

    function inRect(x, y, r) {
      return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    }
    function inCirc(x, y, c) {
      if (!c) return false;
      var dx = x - c.x, dy = y - c.y;
      return dx * dx + dy * dy <= c.r * c.r;
    }

    function handleTap(x, y) {
      if (flip.active) return;

      if (page === 0) {
        if (inRect(x, y, hits.openBtn) || inRect(x, y, hits.book)) {
          turnTo(1);
        }
        return;
      }

      if (inCirc(x, y, hits.speakBtn)) { speakCurrentPage(); return; }
      if (inCirc(x, y, hits.prevBtn)) { turnTo(page - 1); return; }
      if (inCirc(x, y, hits.nextBtn)) {
        if (page < PAGES.length) turnTo(page + 1);
        else turnTo(0);
        return;
      }

      var pg = PAGES[page - 1];
      if (!pg) return;

      if (pg.type === "finale") {
        if (inRect(x, y, hits.ringAllBtn)) { triggerFinaleCelebration(); return; }
        if (inRect(x, y, hits.restartBtn)) { turnTo(0); return; }
        for (var fi = 0; fi < hits.friends.length; fi++) {
          var hf = hits.friends[fi];
          if (inCirc(x, y, hf)) {
            var fr = FRIENDS[hf.friendIdx];
            bounceAnim[fr.idx] = 0.01;
            emitSparks(hf.x, hf.y, 16);
            playSolo(fr.idx);
            setTimeout(function () {
              if (running && page === PAGES.length) playChord(fr.chord, { name: fr.chordName });
            }, 340);
            return;
          }
        }
        return;
      }

      // Check harmony "Sing Together!" button
      if (pg.type === "harmony" && inRect(x, y, hits.singBtn)) {
        revealCurrentSpot();
        return;
      }

      // Check revealed individual friends on harmony pages
      if (pg.type === "harmony" && revealed[page]) {
        for (var hi = 0; hi < hits.friends.length; hi++) {
          var hfr = hits.friends[hi];
          if (inCirc(x, y, hfr)) {
            bounceAnim[hfr.friendIdx] = 0.01;
            emitSparks(hfr.x, hfr.y, 14);
            playSolo(hfr.friendIdx);
            return;
          }
        }
      }

      // Check interactive props
      for (var pi = 0; pi < hits.props.length; pi++) {
        var hp = hits.props[pi];
        if (inCirc(x, y, hp)) {
          propPop[page + "-" + hp.idx] = 0.01;
          emitSparks(hp.x, hp.y, 14);
          playSolo(hp.prop.note);
          speak(hp.prop.key, "");
          return;
        }
      }

      // Check center peek-a-boo hiding spot
      if (inCirc(x, y, hits.spot)) {
        revealCurrentSpot();
        return;
      }
    }

    function getPos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function onDown(e) {
      if (!running) return;
      var p = getPos(e);
      drag.active = true; drag.x0 = p.x; drag.y0 = p.y; drag.moved = false;
    }
    function onMove(e) {
      if (!drag.active || !running) return;
      var p = getPos(e);
      if (Math.abs(p.x - drag.x0) > 18 || Math.abs(p.y - drag.y0) > 18) drag.moved = true;
    }
    function onUp(e) {
      if (!drag.active || !running) return;
      drag.active = false;
      var p = getPos(e);
      var dx = p.x - drag.x0;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(p.y - drag.y0) * 1.3) {
        if (dx < 0 && page < PAGES.length) turnTo(page + 1);
        else if (dx > 0 && page > 0) turnTo(page - 1);
      } else if (!drag.moved) {
        handleTap(p.x, p.y);
      }
    }

    function onKey(e) {
      if (!running) return;
      if (e.key === "ArrowRight" && page < PAGES.length) turnTo(page + 1);
      else if (e.key === "ArrowLeft" && page > 0) turnTo(page - 1);
      else if (e.key === " " || e.key === "Enter") {
        if (page === 0) turnTo(1);
        else if (page === PAGES.length) triggerFinaleCelebration();
        else revealCurrentSpot();
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render();
    }

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("resize", resize);
    document.addEventListener("keydown", onKey);

    return {
      start: function () {
        preloadImages();
        running = true;
        page = 0;
        revealed = {};
        openAnim = {};
        bounceAnim = {};
        propPop = {};
        finaleLit = false;
        flip.active = false;
        sparks = [];
        lastTs = 0;
        resize();
        rafId = requestAnimationFrame(loop);
        setTimeout(function () { if (running && page === 0) speakCurrentPage(); }, 250);
      },
      stop: function () {
        running = false;
        if (window.pfRecapStop) window.pfRecapStop();
        clearFinaleTimers();
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      },
      resize: resize,
      turnTo: turnTo,
      tapSpot: revealCurrentSpot,
      tapProp: function (idx) {
        var pg = PAGES[page - 1];
        if (!pg || !pg.props[idx]) return;
        propPop[page + "-" + idx] = 0.01;
        playSolo(pg.props[idx].note);
        speak(pg.props[idx].key, "");
      },
      ringAll: triggerFinaleCelebration,
      getState: function () {
        return {
          page: page,
          totalPages: PAGES.length,
          revealedCount: Object.keys(revealed).length,
          revealed: !!revealed[page],
          finaleLit: finaleLit,
          loadedImages: IMG_KEYS.filter(function (k) { return IMGS[k] && IMGS[k].complete && IMGS[k].naturalWidth > 0; }).length
        };
      }
    };
  }

  /* ===== Menu Card Preview Canvas ===== */
  function drawPreview(cv) {
    if (!cv) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = cv.clientWidth || 260, h = cv.clientHeight || 84;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#141b42"); g.addColorStop(1, "#0b0f26");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Twinkling golden stars
    for (var i = 0; i < 18; i++) {
      var sx = (i * 47 + 13) % w;
      var sy = (i * 29 + 7) % (h * 0.65);
      ctx.fillStyle = i % 3 === 0 ? "#FFE482" : "rgba(255,240,190,0.65)";
      ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); ctx.fill();
    }

    // Golden crescent moon
    ctx.fillStyle = "#FFE178";
    ctx.beginPath(); ctx.arc(w * 0.82, h * 0.28, 13, 0.35, Math.PI * 2 - 0.35);
    ctx.arc(w * 0.82 + 6, h * 0.28 - 2, 10.5, Math.PI * 2 - 0.5, 0.5, true);
    ctx.closePath(); ctx.fill();

    // Stone viaduct + glowing Star-Train silhouette
    ctx.fillStyle = "#252f59";
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.fillStyle = "#101530";
    for (var ax = 18; ax < w; ax += 42) {
      ctx.beginPath(); ctx.arc(ax, h * 0.96, 13, Math.PI, 0); ctx.fill();
    }

    // Brass & midnight train cars with glowing windows
    ctx.fillStyle = "#1c2856";
    ctx.strokeStyle = "#E8BA55"; ctx.lineWidth = 1.6;
    for (var c = 0; c < 3; c++) {
      var cx = w * 0.16 + c * 46;
      rrect(ctx, cx, h * 0.46, 38, 20, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFE17D";
      ctx.fillRect(cx + 6, h * 0.51, 8, 8);
      ctx.fillRect(cx + 18, h * 0.51, 8, 8);
      ctx.fillStyle = "#1c2856";
    }
    // Cute locomotive front
    var lx = w * 0.16 + 3 * 46;
    rrect(ctx, lx, h * 0.42, 34, 24, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#F5C44E";
    ctx.fillRect(lx + 24, h * 0.33, 6, 10);
    ctx.beginPath(); ctx.arc(lx + 34, h * 0.53, 4, 0, Math.PI * 2); ctx.fill();
  }

  window.StarTrainBook = {
    create: create,
    drawPreview: drawPreview,
    VOICE_KEYS: VOICE_KEYS,
    IMG_KEYS: IMG_KEYS
  };
})();
