/* Pip's Paper Parade — 20-page expansion art (Pages 8–27).
   Extends window.MovieArt with 20+ new cut-paper animal puppets, harmony ensembles,
   20 diverse diorama sets with tappable secondary props, and chromatic/harmony train cars.
   Flat paper cut-outs with hard offset shadows and brass split pins — no blur or SVG filters. */
(function () {
  "use strict";
  if (!window.MovieArt) return;

  var SH = "rgba(64,34,14,0.30)";
  function cut(shape, fill, dx, dy) {
    dx = dx == null ? 2.2 : dx; dy = dy == null ? 2.8 : dy;
    return '<g fill="' + SH + '" transform="translate(' + dx + " " + dy + ')">' + shape + '</g><g fill="' + fill + '">' + shape + "</g>";
  }
  function C(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function E(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>'; }
  function P(d) { return '<path d="' + d + '"/>'; }
  function R(x, y, w, h, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '"/>'; }
  function pin(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="#a8761f"/><circle cx="' + (x - 0.5) + '" cy="' + (y - 0.5) + '" r="1" fill="#f6dc8c"/>'; }
  function eyes(x1, x2, y, r, col) {
    r = r || 2.5;
    var s = '<g class="mv-eyes">';
    [x1, x2].forEach(function (x) {
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (col || "#2a1d16") + '"/><circle cx="' + (x + r * 0.3) + '" cy="' + (y - r * 0.35) + '" r="' + (r * 0.36) + '" fill="#fff"/>';
    });
    return s + "</g>";
  }
  function cheeks(x1, x2, y, r) { r = r || 3; return '<g fill="#ef8f7c" opacity=".8">' + C(x1, y, r) + C(x2, y, r) + "</g>"; }
  function smile(x, y, w, col) { return '<path d="M' + (x - w) + " " + y + " Q" + x + " " + (y + w * 0.9) + " " + (x + w) + " " + y + '" fill="none" stroke="' + (col || "#2a1d16") + '" stroke-width="1.8" stroke-linecap="round"/>'; }
  function star5(cx, cy, R1, r1) {
    var d = "";
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r1 : R1;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  function wrap(name, inner, vb) {
    return '<svg class="mv-svg mvh-' + name + '" viewBox="' + (vb || "0 0 100 100") + '" aria-hidden="true">' + inner + "</svg>";
  }
  function setWrap(cls, inner) {
    return '<svg class="mv-setsvg ' + cls + '" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + inner + "</svg>";
  }

  /* ---------- 20 New Puppets & Harmony Ensembles ---------- */
  var EXTRA_HERO = {};

  /* Page 8: Octopus (Cs4 / Db) */
  EXTRA_HERO.octopus = function () {
    return wrap("octopus",
      '<g class="mv-arm-l">' +
      cut(P("M34 62 Q16 68 12 82 Q15 88 22 83 Q26 74 38 70 Z"), "#9a5bb0") +
      cut(P("M38 68 Q22 82 26 94 Q32 95 34 86 Q36 78 44 74 Z"), "#864a9c") +
      '</g><g class="mv-arm-r">' +
      cut(P("M66 62 Q84 68 88 82 Q85 88 78 83 Q74 74 62 70 Z"), "#9a5bb0") +
      cut(P("M62 68 Q78 82 74 94 Q68 95 66 86 Q64 78 56 74 Z"), "#864a9c") +
      "</g>" +
      cut(P("M45 72 Q44 88 47 95 Q50 96 52 88 L54 72 Z M54 72 Q58 88 55 95 Q52 96 50 88 L48 72 Z"), "#b172c7") +
      '<g class="mv-head">' +
      cut(E(50, 44, 24, 25), "#a864bf") +
      '<g fill="#d7a8e8" opacity=".65">' + C(36, 30, 3.5) + C(64, 32, 3) + C(50, 24, 2.5) + "</g>" +
      eyes(42, 58, 45, 3) + cheeks(34, 66, 52) + smile(50, 53, 4.5) +
      "</g>" + pin(42, 66) + pin(58, 66));
  };

  /* Page 9: Red Panda (Ds4 / Eb) */
  EXTRA_HERO.redpanda = function () {
    return wrap("redpanda",
      '<g class="mv-wing">' +
      cut(P("M62 74 Q88 68 92 80 Q90 92 66 88 Z"), "#c9532b") +
      '<path d="M74 73 L72 88 M82 74 L80 88" stroke="#f6e3c5" stroke-width="3.5" stroke-linecap="round"/>' +
      "</g>" +
      cut(E(48, 74, 17, 17), "#c9532b") +
      cut(E(48, 78, 10, 10), "#4a2c20", 1, 1) +
      '<g class="mv-head">' +
      cut(P("M29 30 L34 15 L44 26 Z M67 30 L62 15 L52 26 Z"), "#c9532b") +
      '<path d="M32 27 L35 19 L41 25 Z M64 27 L61 19 L55 25 Z" fill="#fff4e4"/>' +
      cut(E(48, 40, 21, 17), "#d95d30") +
      cut(E(48, 46, 13, 8.5), "#fff4e4", 1, 1) +
      '<path d="M36 42 Q38 49 34 52 M60 42 Q58 49 62 52" stroke="#6b341e" stroke-width="2.5" stroke-linecap="round" fill="none"/>' +
      C(48, 44, 3) +
      eyes(40, 56, 37, 2.5) + cheeks(34, 62, 44, 2.5) + smile(48, 48, 3.2) +
      "</g>" + pin(48, 62));
  };

  /* Page 10: Harmony Trio — Flamingo, Toucan & Parrot (C Major) */
  EXTRA_HERO.trio_birds = function () {
    return wrap("trio_birds",
      /* Flamingo left */
      '<g class="mv-arm-l">' +
      cut(R(26, 66, 3, 28, 1), "#e87898") + cut(R(34, 66, 3, 28, 1), "#e87898") +
      cut(E(30, 56, 14, 11), "#f48aa8") +
      cut(P("M24 52 Q20 30 30 24 Q36 22 36 29 Q30 34 30 50 Z"), "#f48aa8") +
      cut(P("M34 25 Q42 25 43 32 Q38 30 34 29 Z"), "#2a1d16", 1, 1) +
      C(31, 26, 1.8) + "</g>" +
      /* Toucan center */
      '<g class="mv-head">' +
      cut(E(74, 64, 15, 19), "#2c2b33") +
      cut(E(74, 58, 9, 11), "#f7d44c", 1, 1) +
      cut(P("M83 45 Q106 44 106 54 Q96 58 83 56 Z"), "#f28729", 1, 1.5) +
      '<path d="M98 46 Q106 47 106 54 L98 55 Z" fill="#d94238"/>' +
      eyes(71, 79, 50, 2.2) + "</g>" +
      /* Parrot right */
      '<g class="mv-arm-r">' +
      cut(E(122, 64, 14, 18), "#4fa858") +
      cut(E(122, 42, 12, 12), "#e04c41") +
      cut(P("M112 42 Q105 44 108 51 Q113 48 114 45 Z"), "#f2c230", 1, 1) +
      cut(E(128, 66, 7, 13), "#3f82c4", 1, 1) +
      C(119, 40, 2) + "</g>" +
      pin(30, 58) + pin(74, 68) + pin(122, 66),
      "0 0 150 100");
  };

  /* Page 11: Narwhal (Fs4 / Gb) */
  EXTRA_HERO.narwhal = function () {
    return wrap("narwhal",
      '<g class="mv-head">' +
      cut(P("M68 42 L97 22 L72 49 Z"), "#f5dc8e", 1, 1.5) +
      '<path d="M74 39 L79 44 M81 33 L85 38 M88 28 L91 32" stroke="#c99c3c" stroke-width="1.5"/>' +
      cut(P("M18 60 Q14 36 46 36 Q74 36 78 54 Q80 72 52 74 Q26 74 18 60 Z"), "#6aa6cf") +
      cut(P("M24 64 Q48 76 74 62 Q66 74 44 74 Q28 74 24 64 Z"), "#e6f3fa", 0, 1) +
      cut(P("M18 58 Q6 46 4 54 Q12 60 6 68 Q12 72 20 62 Z"), "#5792bc") +
      '<g fill="#d6eefc" opacity=".7">' + C(36, 46, 3) + C(48, 43, 2.5) + C(58, 47, 2.8) + "</g>" +
      eyes(54, 66, 54, 2.4) + cheeks(49, 71, 59, 2.5) + smile(60, 61, 3.5) +
      "</g>" + pin(44, 58));
  };

  /* Page 12: Chameleon (Gs4 / Ab) */
  EXTRA_HERO.chameleon = function () {
    return wrap("chameleon",
      '<g class="mv-wing">' +
      cut(P("M22 68 Q8 66 8 78 Q10 88 20 86 Q26 84 24 78 Q22 74 17 77"), "#4fb06d") +
      "</g>" +
      cut(P("M22 66 Q26 40 54 40 Q76 40 82 58 Q80 76 52 76 Q30 76 22 66 Z"), "#5dc278") +
      '<path d="M40 43 L38 72 M52 41 L50 74 M64 44 L62 72" stroke="#f2c230" stroke-width="4" stroke-linecap="round" opacity=".7"/>' +
      '<g class="mv-head">' +
      cut(P("M64 42 Q76 24 84 36 Q88 54 78 62 Q66 64 64 42 Z"), "#4fb06d") +
      cut(C(76, 48, 7), "#f7e06e", 1, 1) +
      C(77, 48, 3.2) + '<circle cx="78" cy="46.5" r="1.2" fill="#fff"/>' +
      smile(81, 56, 3.5) + "</g>" +
      cut(R(34, 72, 6, 14, 3) + R(60, 72, 6, 14, 3), "#3f9658") + pin(52, 58));
  };

  /* Page 13: Harmony Trio — Sea Otter, Penguin & Seal (A Minor) */
  EXTRA_HERO.trio_arctic = function () {
    return wrap("trio_arctic",
      /* Otter left */
      '<g class="mv-arm-l">' +
      cut(E(28, 68, 15, 18), "#8f5e3b") +
      cut(E(28, 44, 14, 12), "#a67149") +
      cut(E(28, 47, 9, 6), "#eed7bd", 0.8, 0.8) +
      eyes(23, 33, 42, 2) + C(28, 46, 2) + "</g>" +
      /* Penguin center */
      '<g class="mv-head">' +
      cut(E(75, 64, 17, 22), "#2d3444") +
      cut(E(75, 68, 11, 15), "#fffaf0", 0.8, 1) +
      cut(P("M70 50 L80 50 L75 57 Z"), "#f08a24", 0.8, 1) +
      eyes(69, 81, 46, 2.2) + cheeks(65, 85, 51, 2.2) + "</g>" +
      /* Seal right */
      '<g class="mv-arm-r">' +
      cut(P("M104 76 Q106 50 124 46 Q138 46 140 66 Q142 82 120 84 Q106 84 104 76 Z"), "#9fb4c4") +
      cut(E(124, 58, 9, 6), "#e5eff5", 0.8, 0.8) +
      eyes(118, 130, 52, 2.1) + C(124, 56, 2.2) + "</g>" +
      pin(28, 66) + pin(75, 68) + pin(122, 70),
      "0 0 150 100");
  };

  /* Page 14: Capybara (As4 / Bb) */
  EXTRA_HERO.capybara = function () {
    return wrap("capybara",
      cut(R(30, 78, 8, 14, 3) + R(60, 78, 8, 14, 3), "#7d5336") +
      cut(E(48, 68, 26, 18), "#9e6b47") +
      '<g class="mv-head">' +
      cut(C(58, 30, 5) + C(74, 32, 5), "#8a5b3a") +
      cut(R(48, 30, 36, 26, 11), "#ad7852") +
      /* cute little orange yuzu on head! */
      cut(C(64, 24, 6.5), "#f29422", 1, 1) +
      cut(E(67, 18, 4, 2), "#5ca353", 0.5, 0.5) +
      '<path d="M56 41 H62 M70 41 H76" stroke="#2a1d16" stroke-width="2.2" stroke-linecap="round"/>' +
      C(78, 46, 2.5) + cheeks(54, 76, 48, 2.5) + smile(72, 50, 3.5) +
      "</g>" + pin(48, 66));
  };

  /* Page 15: Hedgehog (C4) */
  EXTRA_HERO.hedgehog = function () {
    return wrap("hedgehog",
      '<g class="mv-head">' +
      cut(P("M20 74 L14 58 L24 54 L20 38 L34 38 L38 24 L50 30 L60 22 L68 34 L82 32 L78 48 L88 56 L78 74 Z"), "#78533a") +
      cut(E(52, 66, 26, 20), "#e8cfb2") +
      eyes(42, 62, 60, 2.6) + cheeks(35, 69, 66, 2.8) +
      C(52, 67, 3.5) + smile(52, 71, 3.5) +
      "</g>" +
      cut(E(36, 86, 6, 4) + E(68, 86, 6, 4), "#9e7254") + pin(52, 50));
  };

  /* Page 16: Harmony Quartet — Peacock, Swan, Robin & Bluebird (F Maj7) */
  EXTRA_HERO.quartet_birds = function () {
    return wrap("quartet_birds",
      /* Peacock fan + body */
      '<g class="mv-arm-l">' +
      cut(P("M10 64 Q12 24 34 22 Q56 24 58 64 Z"), "#2f9482") +
      '<g fill="#f2c230">' + C(22, 38, 3.5) + C(34, 30, 3.8) + C(46, 38, 3.5) + "</g>" +
      '<g fill="#2b4f8c">' + C(22, 38, 1.8) + C(34, 30, 2) + C(46, 38, 1.8) + "</g>" +
      cut(E(34, 66, 12, 16), "#23699e") + cut(C(34, 46, 8), "#23699e") +
      eyes(31, 37, 45, 1.6) + "</g>" +
      /* Swan */
      '<g class="mv-head">' +
      cut(E(74, 72, 16, 11), "#fffaf0") +
      cut(P("M68 68 Q62 42 74 36 Q82 36 80 44 Q74 46 74 66 Z"), "#fffaf0") +
      cut(P("M79 40 L87 42 L80 46 Z"), "#f08a24", 0.6, 0.8) +
      C(76, 40, 1.7) + "</g>" +
      /* Robin */
      '<g class="mv-wing">' +
      cut(E(112, 66, 13, 15), "#6e5648") +
      cut(E(112, 70, 9, 9), "#e0583c", 0.6, 0.8) +
      cut(P("M109 56 L115 56 L112 61 Z"), "#f2c230", 0.5, 0.5) +
      eyes(108, 116, 54, 1.8) + "</g>" +
      /* Bluebird */
      '<g class="mv-arm-r">' +
      cut(E(146, 62, 12, 14), "#4a96d9") +
      cut(E(146, 66, 8, 8), "#f5d7b0", 0.6, 0.8) +
      eyes(142, 150, 52, 1.8) + "</g>" +
      pin(34, 68) + pin(74, 72) + pin(112, 68) + pin(146, 64),
      "0 0 170 100");
  };

  /* Page 17: Alpaca (D4) */
  EXTRA_HERO.alpaca = function () {
    return wrap("alpaca",
      cut(R(34, 72, 7, 22, 3) + R(58, 72, 7, 22, 3), "#d9c2a3") +
      cut(E(50, 68, 22, 14) + C(36, 64, 9) + C(50, 60, 10) + C(64, 64, 9), "#f7ebd9") +
      '<g class="mv-head">' +
      cut(R(42, 28, 16, 34, 8), "#f7ebd9") +
      cut(E(43, 20, 4, 10) + E(57, 20, 4, 10), "#f0dec4") +
      cut(C(50, 32, 13) + C(42, 26, 5) + C(50, 24, 6) + C(58, 26, 5), "#fff6e8") +
      eyes(45, 55, 33, 2.2) + cheeks(40, 60, 38, 2.5) + smile(50, 38, 3) +
      "</g>" +
      cut(P("M40 52 H60 L58 58 H42 Z"), "#d9534f", 1, 1) + pin(50, 55));
  };

  /* Page 18: Sloth (E4) */
  EXTRA_HERO.sloth = function () {
    return wrap("sloth",
      cut(R(10, 22, 80, 9, 4), "#8c5c38") +
      '<g class="mv-arm-l">' + cut(P("M26 26 Q22 52 38 60 Q44 56 36 26 Z"), "#9e7c64") + "</g>" +
      '<g class="mv-arm-r">' + cut(P("M74 26 Q78 52 62 60 Q56 56 64 26 Z"), "#9e7c64") + "</g>" +
      cut(E(50, 66, 20, 17), "#b08e74") +
      '<g class="mv-head">' +
      cut(E(50, 52, 18, 15), "#b08e74") +
      cut(E(50, 54, 13, 10), "#f2e1cb", 0.8, 1) +
      cut(E(42, 52, 5.5, 4) + E(58, 52, 5.5, 4), "#6e513e", 0.5, 0.5) +
      eyes(42, 58, 52, 2.1) + C(50, 56, 2.5) + smile(50, 59, 3.5) +
      "</g>" + pin(36, 48) + pin(64, 48));
  };

  /* Page 19: Harmony Trio — Koala, Kangaroo & Wombat (Eb Major) */
  EXTRA_HERO.trio_oz = function () {
    return wrap("trio_oz",
      /* Koala left */
      '<g class="mv-arm-l">' +
      cut(C(16, 40, 8) + C(40, 40, 8), "#9ca6ad") +
      cut(E(28, 68, 14, 16), "#9ca6ad") +
      cut(C(28, 44, 13), "#adb6bd") +
      cut(E(28, 48, 3.5, 5), "#3b3a3e", 0.6, 0.8) +
      eyes(22, 34, 43, 2) + "</g>" +
      /* Kangaroo center */
      '<g class="mv-head">' +
      cut(E(70, 22, 4.5, 12) + E(82, 22, 4.5, 12), "#d18445") +
      cut(E(76, 66, 16, 20), "#d18445") +
      cut(E(76, 72, 10, 12), "#f2d6b3", 0.6, 0.8) +
      cut(E(76, 42, 13, 12), "#db8f4f") +
      eyes(71, 81, 41, 2.1) + smile(76, 47, 3) + "</g>" +
      /* Wombat right */
      '<g class="mv-arm-r">' +
      cut(E(124, 68, 18, 16), "#8a684e") +
      cut(C(114, 46, 5) + C(134, 46, 5), "#7a5b43") +
      cut(E(124, 54, 14, 12), "#99755a") +
      eyes(119, 129, 52, 2) + C(124, 57, 3) + "</g>" +
      pin(28, 64) + pin(76, 66) + pin(124, 68),
      "0 0 150 100");
  };

  /* Page 20: Snowy Owl (F4) */
  EXTRA_HERO.snowyowl = function () {
    return wrap("snowyowl",
      cut(E(50, 62, 24, 28), "#fffaf2") +
      '<g fill="#c9d4de">' + R(36, 58, 7, 3, 1.5) + R(54, 62, 7, 3, 1.5) + R(42, 70, 8, 3, 1.5) + R(56, 74, 7, 3, 1.5) + "</g>" +
      '<g class="mv-arm-l">' + cut(P("M28 54 Q14 66 20 82 Q30 78 34 64 Z"), "#e8eff5") + pin(30, 58) + "</g>" +
      '<g class="mv-arm-r">' + cut(P("M72 54 Q86 66 80 82 Q70 78 66 64 Z"), "#e8eff5") + pin(70, 58) + "</g>" +
      '<g class="mv-head">' +
      cut(C(50, 38, 19), "#fffaf2") +
      cut(C(42, 38, 7) + C(58, 38, 7), "#f7d44c", 0.6, 0.8) +
      eyes(42, 58, 38, 3.2) +
      cut(P("M46 44 L54 44 L50 51 Z"), "#3b3a3e", 0.8, 1) +
      "</g>");
  };

  /* Page 21: Pangolin (G4) */
  EXTRA_HERO.pangolin = function () {
    return wrap("pangolin",
      '<g class="mv-head">' +
      cut(P("M14 70 Q16 32 54 32 Q80 34 86 64 Q82 78 52 78 Q24 78 14 70 Z"), "#b87a4b") +
      '<g fill="#945b32" opacity=".75">' +
      P("M30 44 L38 36 L46 44 Z M46 42 L54 34 L62 42 Z M34 56 L42 48 L50 56 Z M50 56 L58 48 L66 56 Z M42 68 L50 60 L58 68 Z") +
      "</g>" +
      cut(P("M74 52 Q92 54 94 64 Q86 72 72 68 Z"), "#e5c29f", 1, 1) +
      eyes(76, 84, 59, 2.2) + cheeks(74, 86, 64, 2) + smile(82, 65, 3) +
      "</g>" +
      cut(R(34, 76, 7, 12, 3) + R(58, 76, 7, 12, 3), "#8a5630") + pin(50, 56));
  };

  /* Page 22: Harmony Quartet — Elephant, Giraffe, Zebra & Lion (G7) */
  EXTRA_HERO.quartet_savanna = function () {
    return wrap("quartet_savanna",
      /* Elephant */
      '<g class="mv-arm-l">' +
      cut(C(14, 54, 11) + C(40, 54, 11), "#8d9ba8") +
      cut(E(27, 66, 15, 16), "#9aa8b5") +
      cut(C(27, 50, 12), "#a7b5c2") +
      cut(P("M24 54 Q22 72 34 72 Q36 68 30 66 Q28 60 30 54 Z"), "#9aa8b5", 0.8, 1) +
      eyes(23, 31, 48, 1.7) + "</g>" +
      /* Giraffe */
      '<g class="mv-head">' +
      cut(R(64, 24, 12, 48, 6), "#f2c249") +
      cut(E(70, 72, 13, 12), "#f2c249") +
      cut(C(70, 24, 9), "#f5cd5b") +
      '<g fill="#b56530">' + C(68, 42, 2.5) + C(73, 52, 2.8) + C(67, 62, 2.5) + "</g>" +
      eyes(67, 73, 23, 1.6) + "</g>" +
      /* Zebra */
      '<g class="mv-wing">' +
      cut(E(110, 66, 14, 16), "#fffaf0") +
      cut(C(110, 46, 11), "#fffaf0") +
      '<path d="M100 58 H120 M99 66 H121 M102 74 H118" stroke="#2a1d16" stroke-width="2.6" stroke-linecap="round"/>' +
      eyes(106, 114, 44, 1.7) + "</g>" +
      /* Lion */
      '<g class="mv-arm-r">' +
      cut(C(148, 48, 16), "#c96228") +
      cut(E(148, 72, 13, 14), "#f0b438") +
      cut(C(148, 48, 11), "#f2be49") +
      eyes(144, 152, 46, 1.8) + C(148, 50, 2) + "</g>" +
      pin(27, 66) + pin(70, 68) + pin(110, 66) + pin(148, 70),
      "0 0 170 100");
  };

  /* Page 23: Fox (A4) */
  EXTRA_HERO.fox = function () {
    return wrap("fox",
      '<g class="mv-wing">' +
      cut(P("M62 72 Q90 62 94 78 Q88 92 64 86 Z"), "#e0662b") +
      cut(P("M82 68 Q94 72 92 82 Q84 86 78 82 Z"), "#fffaf0", 0.5, 0.5) +
      "</g>" +
      cut(E(46, 74, 16, 16), "#e0662b") +
      cut(E(46, 76, 9, 11), "#fffaf0", 0.8, 1) +
      '<g class="mv-head">' +
      cut(P("M28 32 L32 12 L44 26 Z M64 32 L60 12 L48 26 Z"), "#e0662b") +
      '<path d="M31 27 L33 17 L40 25 Z M61 27 L59 17 L52 25 Z" fill="#3a2622"/>' +
      cut(P("M24 42 Q26 24 46 24 Q66 24 68 42 Q64 56 46 58 Q28 56 24 42 Z"), "#e87035") +
      cut(P("M26 44 Q34 56 46 58 Q58 56 66 44 Q56 48 46 44 Q36 48 26 44 Z"), "#fffaf0", 0.6, 0.8) +
      eyes(38, 54, 40, 2.4) + C(46, 52, 2.8) + cheeks(32, 60, 47, 2.5) +
      "</g>" + pin(46, 62));
  };

  /* Page 24: Harmony Trio — Turtle, Frog & Dragonfly (D Minor) */
  EXTRA_HERO.trio_pond = function () {
    return wrap("trio_pond",
      /* Turtle left */
      '<g class="mv-arm-l">' +
      cut(P("M10 74 Q12 46 32 46 Q52 46 54 74 Z"), "#538c52") +
      cut(C(54, 62, 9), "#7eb868") +
      eyes(52, 58, 60, 1.8) + "</g>" +
      /* Frog center */
      '<g class="mv-head">' +
      cut(C(68, 42, 6.5) + C(86, 42, 6.5), "#65b84b") +
      cut(E(77, 62, 18, 16), "#65b84b") +
      cut(E(77, 68, 12, 9), "#dff5b5", 0.6, 0.8) +
      eyes(68, 86, 42, 2.4) + smile(77, 58, 6) + "</g>" +
      /* Dragonfly right */
      '<g class="mv-arm-r">' +
      cut(E(114, 44, 15, 6) + E(138, 44, 15, 6) + E(116, 56, 12, 5) + E(136, 56, 12, 5), "#9ee0f5", 0.8, 1) +
      cut(R(123, 34, 6, 42, 3), "#3b7ec2") +
      cut(C(126, 34, 6), "#4a96d9") +
      eyes(123, 129, 33, 1.6) + "</g>" +
      pin(32, 64) + pin(77, 66) + pin(126, 50),
      "0 0 155 100");
  };

  /* Page 25: Monarch Butterfly (B4) */
  EXTRA_HERO.monarch = function () {
    return wrap("monarch",
      '<g class="mv-arm-l">' +
      cut(P("M46 48 Q12 18 10 46 Q12 64 46 58 Z"), "#f07c22") +
      cut(P("M46 56 Q18 66 22 84 Q36 86 48 64 Z"), "#f29c2b") +
      '<path d="M16 42 Q26 44 38 48 M20 54 Q30 54 40 54" stroke="#2a1d16" stroke-width="2.2" fill="none"/>' +
      '<g fill="#fff">' + C(16, 36, 2) + C(14, 46, 2) + C(25, 76, 1.8) + "</g></g>" +
      '<g class="mv-arm-r">' +
      cut(P("M54 48 Q88 18 90 46 Q88 64 54 58 Z"), "#f07c22") +
      cut(P("M54 56 Q82 66 78 84 Q64 86 52 64 Z"), "#f29c2b") +
      '<path d="M84 42 Q74 44 62 48 M80 54 Q70 54 60 54" stroke="#2a1d16" stroke-width="2.2" fill="none"/>' +
      '<g fill="#fff">' + C(84, 36, 2) + C(86, 46, 2) + C(75, 76, 1.8) + "</g></g>" +
      cut(E(50, 56, 6, 22), "#2a1d16") +
      cut(C(50, 34, 8), "#3a2622") +
      '<path d="M46 26 Q42 16 38 16 M54 26 Q58 16 62 16" stroke="#2a1d16" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      eyes(47, 53, 34, 1.8, "#fff") + pin(50, 52));
  };

  /* Page 26: Harmony Trio — Firefly, Moth & Cricket (Db Major) */
  EXTRA_HERO.trio_night = function () {
    return wrap("trio_night",
      /* Firefly left */
      '<g class="mv-arm-l">' +
      cut(E(22, 46, 11, 6) + E(38, 46, 11, 6), "#d8f0ff", 0.6, 0.8) +
      cut(E(30, 66, 10, 11), "#ffe869", 0.6, 0.8) +
      cut(C(30, 46, 9), "#3d3348") +
      eyes(27, 33, 45, 1.8, "#fff") + "</g>" +
      /* Luna Moth center */
      '<g class="mv-head">' +
      cut(P("M75 50 Q46 24 48 52 Q52 72 75 62 Z M75 50 Q104 24 102 52 Q98 72 75 62 Z"), "#9de0b5") +
      cut(E(75, 56, 6, 16), "#f5ebd6") +
      eyes(72, 78, 46, 1.8) + "</g>" +
      /* Cricket right */
      '<g class="mv-arm-r">' +
      cut(E(124, 66, 14, 12), "#5da354") +
      cut(C(124, 48, 9), "#6db863") +
      '<path d="M120 40 Q114 26 108 26 M128 40 Q134 26 140 26" stroke="#3f7339" stroke-width="1.8" fill="none"/>' +
      eyes(121, 127, 47, 1.8) + "</g>" +
      pin(30, 56) + pin(75, 56) + pin(124, 62),
      "0 0 155 100");
  };

  /* Page 27: Grand Harmony Quartet — Humpback, Dolphin, Seahorse & Starfish (Bb Maj7) */
  EXTRA_HERO.quartet_sea = function () {
    return wrap("quartet_sea",
      /* Humpback */
      '<g class="mv-arm-l">' +
      cut(P("M8 66 Q10 42 36 42 Q56 42 58 64 Q44 74 22 72 Z"), "#3b659e") +
      cut(P("M14 68 Q34 76 54 64 Q44 74 22 74 Z"), "#dcebf7", 0.5, 0.5) +
      eyes(40, 48, 56, 1.8) + "</g>" +
      /* Dolphin */
      '<g class="mv-head">' +
      cut(P("M64 62 Q68 38 92 44 Q102 48 106 54 Q96 66 76 68 Z"), "#6aaad9") +
      eyes(86, 93, 51, 1.8) + "</g>" +
      /* Seahorse */
      '<g class="mv-wing">' +
      cut(P("M122 32 Q132 32 132 44 Q130 56 124 64 Q120 74 128 78 Q122 84 116 76 Q114 64 120 54 Q116 44 122 32 Z"), "#f2a23a") +
      C(126, 40, 1.8) + "</g>" +
      /* Starfish */
      '<g class="mv-arm-r">' +
      cut(P(star5(152, 60, 18, 8.5)), "#ef6a5b") +
      eyes(148, 156, 58, 1.8) + smile(152, 63, 3) + "</g>" +
      pin(34, 60) + pin(84, 56) + pin(124, 56) + pin(152, 60),
      "0 0 175 100");
  };

  /* ---------- 20 Diverse Cut-Paper Sets (each with a tappable .mv-prop!) ---------- */
  var EXTRA_SET = {};

  function propGroup(inner, title) {
    return '<g class="mv-prop" data-prop="1" role="button" aria-label="' + (title || "Chime") + '">' + inner + "</g>";
  }

  /* 8: Giant Seashell (Coral Reef) */
  EXTRA_SET.shell = function () {
    return {
      back: setWrap("mvs-shell",
        cut(P("M42 294 Q50 220 74 206 Q86 238 82 294 Z"), "#e8786d", 3, 4) +
        cut(P("M310 294 Q322 214 348 212 Q358 248 344 294 Z"), "#5fb89c", 3, 4) +
        cut(P("M94 252 Q100 104 200 94 Q300 104 306 252 Z"), "#f5c2d1", 4, 5) +
        propGroup(cut(C(74, 150, 14) + C(94, 122, 10) + C(328, 144, 13), "#fffaf0", 2, 2.5), "Sea bubbles")),
      front: setWrap("mvs-shell-f",
        cut(P("M82 292 Q90 206 200 198 Q310 206 318 292 Z"), "#f09db5", 4, 5) +
        '<path d="M135 288 L158 206 M200 288 V200 M265 288 L242 206" stroke="#d97592" stroke-width="3" opacity=".6"/>')
    };
  };

  /* 9: Misty Bamboo Grove */
  EXTRA_SET.bamboo = function () {
    return {
      back: setWrap("mvs-bamboo",
        cut(R(68, 40, 18, 256, 6) + R(112, 60, 16, 236, 6) + R(286, 48, 18, 248, 6) + R(326, 72, 16, 224, 6), "#76ab63", 4, 4) +
        propGroup(cut(E(94, 108, 28, 10) + E(312, 118, 28, 10), "#97cc7a", 2, 3), "Bamboo leaves")),
      front: setWrap("mvs-bamboo-f",
        cut(P("M78 296 Q84 202 152 192 Q200 174 252 194 Q320 204 326 296 Z"), "#598f4a", 4, 5))
    };
  };

  /* 10: Tropical Banana Leaf */
  EXTRA_SET.bananaleaf = function () {
    return {
      back: setWrap("mvs-banana",
        cut(P("M34 294 Q42 150 130 106 Q160 180 120 294 Z"), "#3e8c4c", 4, 4) +
        cut(P("M366 294 Q358 150 270 106 Q240 180 280 294 Z"), "#3e8c4c", 4, 4) +
        propGroup(cut(C(74, 168, 15) + C(326, 168, 15), "#f26b5e", 2, 3) + C(74, 168, 5) + C(326, 168, 5), "Tropical blossoms")),
      front: setWrap("mvs-banana-f",
        cut(P("M72 296 Q98 188 200 176 Q302 188 328 296 Z"), "#59ab5e", 4, 5))
    };
  };

  /* 11: Glowing Iceberg (Arctic) */
  EXTRA_SET.iceberg = function () {
    return {
      back: setWrap("mvs-iceberg",
        cut(P("M56 292 L134 114 L214 156 L276 92 L352 292 Z"), "#d4eefc", 4, 5) +
        propGroup(cut(P(star5(92, 92, 16, 7)) + P(star5(326, 84, 14, 6)), "#fff1b8", 2, 2), "Aurora stars")),
      front: setWrap("mvs-iceberg-f",
        cut(P("M24 296 Q90 250 160 270 Q230 248 300 270 Q346 254 384 296 Z"), "#5ea3cf", 3, 4))
    };
  };

  /* 12: Sunlit Desert Cactus */
  EXTRA_SET.cactus = function () {
    return {
      back: setWrap("mvs-cactus",
        cut(R(178, 92, 44, 200, 22), "#58995a", 4, 5) +
        cut(P("M178 190 H136 Q120 190 120 170 V138 Q120 124 134 124 Q148 124 148 138 V164 H178 Z"), "#58995a", 4, 5) +
        cut(P("M222 176 H264 Q280 176 280 156 V128 Q280 114 266 114 Q252 114 252 128 V150 H222 Z"), "#58995a", 4, 5) +
        propGroup(cut(C(200, 88, 13) + C(134, 120, 10) + C(266, 110, 10), "#f26a8d", 2, 2), "Cactus blooms")),
      front: setWrap("mvs-cactus-f",
        cut(P("M116 296 L132 222 H268 L284 296 Z"), "#cf7344", 4, 5))
    };
  };

  /* 13: Cozy Snowdrift */
  EXTRA_SET.snowdrift = function () {
    return {
      back: setWrap("mvs-snowdrift",
        cut(P("M44 294 L82 162 L120 294 Z M290 294 L328 154 L366 294 Z"), "#4a736e", 4, 4) +
        propGroup(cut(C(82, 152, 11) + C(328, 144, 11), "#fffaf0", 2, 2), "Snowflakes")),
      front: setWrap("mvs-snowdrift-f",
        cut(P("M52 296 Q106 186 200 186 Q294 186 348 296 Z"), "#eef7fc", 4, 5))
    };
  };

  /* 14: Giant Lotus Lily Pad */
  EXTRA_SET.lilypad = function () {
    return {
      back: setWrap("mvs-lily",
        cut(E(200, 258, 166, 36), "#6bb2c4", 3, 4) +
        propGroup(cut(P("M72 222 Q86 180 102 222 Q118 186 122 228 Q94 236 72 222 Z"), "#f79bb6", 2, 3), "Lotus blossom")),
      front: setWrap("mvs-lily-f",
        cut(P("M76 286 Q100 198 200 194 Q300 198 324 286 Z"), "#69ab5a", 4, 5))
    };
  };

  /* 15: Striped Umbrella (Rainy Puddle Garden) */
  EXTRA_SET.umbrella = function () {
    return {
      back: setWrap("mvs-umb",
        cut(R(196, 130, 8, 166, 4), "#7a5338", 3, 3) +
        propGroup(cut(E(86, 130, 8, 13) + E(314, 146, 8, 13) + E(112, 172, 7, 11), "#89c9f0", 2, 2), "Raindrops")),
      front: setWrap("mvs-umb-f",
        cut(P("M70 210 Q96 106 200 106 Q304 106 330 210 Q288 194 244 210 Q200 194 156 210 Q112 194 70 210 Z"), "#e0584c", 4, 5) +
        '<path d="M156 210 Q176 112 200 106 Q224 112 244 210 Z" fill="#fff3d6"/>')
    };
  };

  /* 16: Glowing Paper Lantern */
  EXTRA_SET.lantern = function () {
    return {
      back: setWrap("mvs-lantern",
        '<path d="M20 74 Q200 112 380 74" fill="none" stroke="#6e4a32" stroke-width="4"/>' +
        propGroup(cut(E(84, 112, 20, 26) + E(316, 112, 20, 26), "#f7c84d", 2, 3), "Mini lanterns")),
      front: setWrap("mvs-lantern-f",
        cut(E(200, 200, 108, 76), "#f28444", 4, 5) +
        cut(R(164, 120, 72, 14, 5) + R(164, 270, 72, 14, 5), "#a8442a", 2, 3))
    };
  };

  /* 17: Sunlit Canyon Arch */
  EXTRA_SET.canyon = function () {
    return {
      back: setWrap("mvs-canyon",
        cut(P("M36 296 Q44 100 200 94 Q356 100 364 296 H292 Q284 166 200 164 Q116 166 108 296 Z"), "#cf7344", 5, 5) +
        propGroup(cut(C(200, 124, 16), "#f7d45c", 2, 2), "Canyon sun")),
      front: setWrap("mvs-canyon-f",
        cut(P("M76 296 Q128 214 200 226 Q272 214 324 296 Z"), "#b55d35", 4, 5))
    };
  };

  /* 18: Hanging Vine Curtain */
  EXTRA_SET.vines = function () {
    return {
      back: setWrap("mvs-vines",
        cut(R(34, 40, 332, 22, 10), "#7d5133", 4, 4) +
        propGroup(cut(C(84, 120, 14) + C(316, 128, 14), "#f2c230", 2, 3), "Jungle fruit")),
      front: setWrap("mvs-vines-f",
        cut(P("M72 56 Q84 164 68 264 Q112 246 118 56 Z M282 56 Q288 246 332 264 Q316 164 328 56 Z"), "#4b9652", 4, 5))
    };
  };

  /* 19: Hollow Log (Eucalyptus Woods) */
  EXTRA_SET.hollowlog = function () {
    return {
      back: setWrap("mvs-log",
        cut(E(86, 152, 42, 34) + E(314, 146, 44, 36), "#6da384", 4, 4) +
        propGroup(cut(C(86, 152, 10) + C(314, 146, 10), "#fff3d6", 2, 2), "Gum blossoms")),
      front: setWrap("mvs-log-f",
        cut(R(72, 194, 256, 98, 42), "#8f5e3b", 4, 5) +
        cut(E(200, 242, 56, 36), "#4a2c1c", 2, 2))
    };
  };

  /* 20: Frosted Pine Tree */
  EXTRA_SET.snowpine = function () {
    return {
      back: setWrap("mvs-pine",
        cut(R(184, 232, 32, 64, 6), "#7d5133", 4, 4) +
        propGroup(cut(P(star5(200, 62, 18, 8)), "#ffe270", 2, 2), "Tree star")),
      front: setWrap("mvs-pine-f",
        cut(P("M76 254 L200 132 L324 254 Z M98 188 L200 84 L302 188 Z"), "#3e7a62", 4, 5) +
        '<path d="M138 148 Q200 164 262 148 L200 84 Z" fill="#eef7fc"/>')
    };
  };

  /* 21: Red Toadstool */
  EXTRA_SET.toadstool = function () {
    return {
      back: setWrap("mvs-toad",
        cut(R(164, 180, 72, 114, 18), "#f5e6cc", 4, 5) +
        propGroup(cut(C(84, 238, 16) + C(316, 238, 16), "#f2c230", 2, 2), "Meadow daisies")),
      front: setWrap("mvs-toad-f",
        cut(P("M64 216 Q88 94 200 94 Q312 94 336 216 Z"), "#d94e45", 4, 5) +
        '<g fill="#fffaf0">' + C(138, 152, 14) + C(200, 128, 16) + C(262, 154, 14) + "</g>")
    };
  };

  /* 22: Golden Treasure Chest */
  EXTRA_SET.chest = function () {
    return {
      back: setWrap("mvs-chest",
        cut(P("M82 192 Q90 124 200 124 Q310 124 318 192 Z"), "#a86434", 4, 5) +
        propGroup(cut(C(112, 112, 12) + C(288, 112, 12), "#f5cd42", 2, 2), "Gold coins")),
      front: setWrap("mvs-chest-f",
        cut(R(82, 192, 236, 102, 12), "#8c4f26", 4, 5) +
        cut(R(180, 182, 40, 32, 6), "#f2c230", 2, 3))
    };
  };

  /* 23: Mossy Stone Bridge */
  EXTRA_SET.bridge = function () {
    return {
      back: setWrap("mvs-bridge",
        cut(E(200, 276, 176, 24), "#65a5bd", 2, 3) +
        propGroup(cut(C(82, 156, 14) + C(318, 156, 14), "#86bf6b", 2, 3), "Moss tufts")),
      front: setWrap("mvs-bridge-f",
        cut(P("M42 294 Q50 166 200 164 Q350 166 358 294 H284 Q276 218 200 218 Q124 218 116 294 Z"), "#9e9c96", 4, 5))
    };
  };

  /* 24: Sunflower Patch */
  EXTRA_SET.sunflower = function () {
    return {
      back: setWrap("mvs-sunf",
        cut(R(194, 160, 12, 134, 6), "#55944a", 3, 3) +
        propGroup(cut(C(88, 186, 22) + C(312, 186, 22), "#f2c230", 2, 3) + C(88, 186, 10) + C(312, 186, 10), "Little sunflowers")),
      front: setWrap("mvs-sunf-f",
        cut(C(200, 188, 66), "#f5c736", 4, 5) +
        cut(C(200, 188, 34), "#6b442a", 2, 2))
    };
  };

  /* 25: Puffy Rainbow Cloud */
  EXTRA_SET.rainbowcloud = function () {
    return {
      back: setWrap("mvs-rcloud",
        '<path d="M56 266 A144 144 0 0 1 344 266" fill="none" stroke="#e86a5e" stroke-width="14"/>' +
        '<path d="M72 266 A128 128 0 0 1 328 266" fill="none" stroke="#f2c230" stroke-width="14"/>' +
        '<path d="M88 266 A112 112 0 0 1 312 266" fill="none" stroke="#62b578" stroke-width="14"/>' +
        '<path d="M104 266 A96 96 0 0 1 296 266" fill="none" stroke="#5ba3db" stroke-width="14"/>' +
        propGroup(cut(P(star5(92, 108, 15, 7)) + P(star5(308, 108, 15, 7)), "#fff1b8", 2, 2), "Cloud stars")),
      front: setWrap("mvs-rcloud-f",
        cut(C(126, 242, 46) + C(200, 224, 58) + C(274, 242, 46) + R(112, 236, 176, 56, 26), "#fffaf0", 4, 5))
    };
  };

  /* 26: Glowing Firefly Jar */
  EXTRA_SET.fireflyjar = function () {
    return {
      back: setWrap("mvs-jar",
        cut(R(148, 86, 104, 22, 8), "#a8763c", 3, 4) +
        propGroup(cut(C(84, 140, 10) + C(316, 132, 10) + C(332, 176, 8), "#ffe869", 1, 2), "Fireflies")),
      front: setWrap("mvs-jar-f",
        cut(R(116, 112, 168, 178, 36), "rgba(214,240,255,0.72)", 4, 5) +
        '<g fill="#ffe869">' + C(168, 176, 8) + C(230, 198, 7) + C(196, 234, 9) + "</g>")
    };
  };

  /* 27: Velvet Theater Curtain (Grand Choir) */
  EXTRA_SET.curtain = function () {
    return {
      back: setWrap("mvs-curt",
        cut(R(54, 72, 292, 220, 14), "#2b2547", 4, 5) +
        propGroup(cut(P(star5(112, 114, 14, 6)) + P(star5(200, 98, 16, 7)) + P(star5(288, 114, 14, 6)), "#ffe270", 2, 2), "Stage stars")),
      front: setWrap("mvs-curt-f",
        cut(P("M48 70 H164 Q146 186 116 292 H48 Z M352 70 H236 Q254 186 284 292 H352 Z"), "#b8322c", 4, 5) +
        cut(R(44, 62, 312, 22, 8), "#f2c230", 3, 4))
    };
  };

  /* Chromatic & Harmony car colors */
  var EXTRA_CAR_COL = {
    Cs4: "#1AA8A1", Ds4: "#7CB342", Fs4: "#E07A2F", Gs4: "#3D9B4A", As4: "#8D72B8",
    CHORD: "#e8a82e"
  };

  var origHero = window.MovieArt.hero;
  var origSet = window.MovieArt.set;
  var origCar = window.MovieArt.car;

  Object.keys(EXTRA_CAR_COL).forEach(function (k) {
    if (!window.MovieArt.CAR_COL[k]) window.MovieArt.CAR_COL[k] = EXTRA_CAR_COL[k];
  });

  window.MovieArt.hero = function (name) {
    if (EXTRA_HERO[name]) return EXTRA_HERO[name]();
    return origHero(name);
  };

  window.MovieArt.set = function (name) {
    if (EXTRA_SET[name]) return EXTRA_SET[name]();
    return origSet(name);
  };

  window.MovieArt.car = function (id, isHarmony) {
    if (isHarmony) {
      return '<svg class="mv-carsvg mv-chordcar" viewBox="0 0 110 74" aria-hidden="true">' +
        cut(R(8, 22, 94, 34, 8), "#f0b438", 2.5, 3) +
        cut(R(14, 28, 82, 10, 4), "#fff3d6", 1, 1) +
        '<path d="' + star5(55, 45, 7, 3.2) + '" fill="#b8322c"/>' +
        '<g class="mv-wheel" style="transform-origin:28px 58px">' + cut(C(28, 58, 10), "#3a2622", 1.5, 2) + C(28, 58, 4) + "</g>" +
        '<g class="mv-wheel" style="transform-origin:82px 58px">' + cut(C(82, 58, 10), "#3a2622", 1.5, 2) + C(82, 58, 4) + "</g>" +
        "</svg>";
    }
    if (window.MovieArt.CAR_COL[id] && !{ C4:1, D4:1, E4:1, F4:1, G4:1, A4:1, B4:1 }[id]) {
      var col = window.MovieArt.CAR_COL[id];
      return '<svg class="mv-carsvg" viewBox="0 0 100 74" aria-hidden="true">' +
        cut(R(8, 24, 84, 32, 7), col, 2.5, 3) +
        cut(R(14, 30, 72, 8, 3), "rgba(255,250,240,0.45)", 1, 1) +
        '<g class="mv-wheel" style="transform-origin:26px 58px">' + cut(C(26, 58, 10), "#3a2622", 1.5, 2) + C(26, 58, 4) + "</g>" +
        '<g class="mv-wheel" style="transform-origin:74px 58px">' + cut(C(74, 58, 10), "#3a2622", 1.5, 2) + C(74, 58, 4) + "</g>" +
        "</svg>";
    }
    return origCar(id);
  };
})();
