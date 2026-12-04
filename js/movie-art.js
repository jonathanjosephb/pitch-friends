/* Pip's Paper Parade: cut-paper puppet theater art.
   Every piece is a flat paper cut-out with a hard offset shadow under it (no blur, no filters),
   puppets are jointed with little brass split pins, and scenes are layered like a shadow-box
   diorama. Animated groups never carry a transform attribute (CSS transforms would replace it),
   so mirrored or rotated parts wrap an inner group instead. */
(function () {
  "use strict";
  var SH = "rgba(64,34,14,0.30)";
  function cut(shape, fill, dx, dy) {
    dx = dx == null ? 2.2 : dx; dy = dy == null ? 2.8 : dy;
    return '<g fill="' + SH + '" transform="translate(' + dx + " " + dy + ')">' + shape + '</g><g fill="' + fill + '">' + shape + "</g>";
  }
  function C(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function E(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>'; }
  function P(d) { return '<path d="' + d + '"/>'; }
  function R(x, y, w, h, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '"/>'; }
  function pin(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.3" fill="#a8761f"/><circle cx="' + (x - 0.5) + '" cy="' + (y - 0.5) + '" r="1.1" fill="#f6dc8c"/>'; }
  function eyes(x1, x2, y, r, col) {
    r = r || 2.6;
    var s = '<g class="mv-eyes">';
    [x1, x2].forEach(function (x) {
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (col || "#2a1d16") + '"/><circle cx="' + (x + r * 0.3) + '" cy="' + (y - r * 0.35) + '" r="' + (r * 0.36) + '" fill="#fff"/>';
    });
    return s + "</g>";
  }
  function cheeks(x1, x2, y) { return '<g fill="#ef8f7c" opacity=".8">' + C(x1, y, 3.2) + C(x2, y, 3.2) + "</g>"; }
  function smile(x, y, w, col) { return '<path d="M' + (x - w) + " " + y + " Q" + x + " " + (y + w * 0.9) + " " + (x + w) + " " + y + '" fill="none" stroke="' + (col || "#2a1d16") + '" stroke-width="1.8" stroke-linecap="round"/>'; }
  function mirror(inner) { return '<g transform="matrix(-1 0 0 1 100 0)">' + inner + "</g>"; }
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

  /* ---------- puppets ---------- */
  var HERO = {};
  HERO.pip = function () {
    return wrap("pip",
      cut(P("M34 66 Q36 56 50 56 Q64 56 66 66 L70 96 H30 Z"), "#f2b233") + pin(50, 72) + pin(50, 84) +
      '<g class="mv-arm-l">' + cut(P("M37 61 Q28 72 30 85 Q34 88 37 83 Q37 72 42 66 Z"), "#e09a1f") + pin(39, 64) + "</g>" +
      '<g class="mv-arm-r">' + cut(P("M61 62 Q72 56 76 45 Q80 42 81 47 Q79 60 66 68 Z"), "#e09a1f") + cut(C(79, 43, 3.8), "#f6cfae", 1, 1) + pin(63, 64) + "</g>" +
      '<g class="mv-head">' + cut(P("M28 42 Q28 15 50 15 Q72 15 72 42 Q72 59 50 61 Q28 59 28 42 Z"), "#f2b233") +
      cut(C(50, 14, 4.5), "#d9534f", 1, 1.2) +
      cut(C(50, 42, 15), "#f6cfae", 1, 1.3) +
      '<path d="M35 37 Q39 26 50 27 Q61 26 65 37 Q58 31 52 34 Q46 30 35 37 Z" fill="#5a3a2a"/>' +
      eyes(44.5, 55.5, 42, 2.3) + smile(50, 48, 3.2) + cheeks(40, 60, 47) + "</g>" +
      cut(P("M37 56 H63 Q65 60 61 62.5 H39 Q35 60 37 56 Z"), "#d9534f", 1, 1.2));
  };
  HERO.bear = function () {
    return wrap("bear",
      cut(E(39, 92, 8, 5) + E(61, 92, 8, 5), "#8f4a28") +
      cut(E(50, 72, 19, 19), "#b5653a") + cut(E(50, 76, 11, 12), "#ecc196", 1, 1.4) +
      '<g class="mv-arm-l">' + cut(P("M36 60 Q24 66 25 78 Q27 84 32 80 Q33 70 41 66 Z"), "#9e5530") + pin(37, 63) + "</g>" +
      '<g class="mv-arm-r">' + cut(P("M64 60 Q76 66 75 78 Q73 84 68 80 Q67 70 59 66 Z"), "#9e5530") + pin(63, 63) + "</g>" +
      '<g class="mv-head">' + cut(C(33, 22, 7.5) + C(67, 22, 7.5), "#b5653a") + '<g fill="#e79a86">' + C(33, 22, 3.6) + C(67, 22, 3.6) + "</g>" +
      cut(C(50, 38, 20), "#c2703f") + cut(E(50, 46, 9.5, 7), "#ecc196", 1, 1.2) +
      '<ellipse cx="50" cy="42.5" rx="3.8" ry="2.7" fill="#2a1d16"/>' +
      '<path d="M46.5 48 Q50 51.5 53.5 48" fill="none" stroke="#2a1d16" stroke-width="1.7" stroke-linecap="round"/>' +
      eyes(42.5, 57.5, 34) + cheeks(36, 64, 43) + "</g>");
  };
  HERO.duck = function () {
    return wrap("duck",
      cut(P("M40 90 l-7 5 h13 Z M60 90 l-7 5 h13 Z"), "#e8743b") +
      cut(P("M22 70 Q22 54 42 54 L62 56 Q80 56 86 44 Q92 62 82 75 Q72 89 48 89 Q24 89 22 70 Z"), "#f2c230") +
      '<g class="mv-wing">' + cut(P("M46 64 Q62 57 75 66 Q67 81 51 77 Q44 72 46 64 Z"), "#dca01b") + pin(51, 67) + "</g>" +
      '<g class="mv-head">' + cut(P("M37 26 q-1 -8 5 -10 q-2 5 1 8 Z"), "#f2c230") +
      cut(C(38, 40, 15.5), "#f5cd3e") +
      cut(P("M30 45 Q38 54 46 45 Q38 48.5 30 45 Z"), "#e8743b", 1, 1.2) +
      eyes(33, 43, 37, 2.4) + cheeks(28, 48, 44) + "</g>");
  };
  HERO.owl = function () {
    var sc = "";
    [[40, 64], [44, 72], [40, 80]].forEach(function (p, i) {
      sc += '<path d="M' + (p[0] - (i === 1 ? 4 : 0)) + " " + p[1] + " q3 4 6 0 q3 4 6 0 q3 4 6 0" + (i === 1 ? " q3 4 6 0" : "") + '" fill="none" stroke="#c49a5f" stroke-width="1.6" stroke-linecap="round"/>';
    });
    return wrap("owl",
      cut(E(43, 93, 5, 2.6) + E(57, 93, 5, 2.6), "#e8743b") +
      cut(P("M30 38 L27 17 L43 31 Z M70 38 L73 17 L57 31 Z"), "#7c4f33") +
      cut(E(50, 62, 24, 30), "#8a5a3c") + cut(E(50, 71, 15, 18), "#ead19c", 1, 1.3) + sc +
      '<g class="mv-wing-l">' + cut(P("M27 50 Q15 66 23 85 Q32 81 34 62 Z"), "#6c442d") + pin(30, 54) + "</g>" +
      '<g class="mv-wing-r">' + mirror(cut(P("M27 50 Q15 66 23 85 Q32 81 34 62 Z"), "#6c442d") + pin(30, 54)) + "</g>" +
      '<g class="mv-head">' + cut(C(40, 45, 12) + C(60, 45, 12), "#f3dfb4", 1, 1.3) +
      '<g fill="#fffaf0">' + C(40, 45, 7.6) + C(60, 45, 7.6) + "</g>" +
      '<g class="mv-blink">' + eyes(40, 60, 45.5, 4.2) + "</g>" +
      cut(P("M46.5 53 L53.5 53 L50 60 Z"), "#e8743b", 0.8, 1) + "</g>");
  };
  HERO.butterfly = function () {
    var wing = cut(P("M48 50 Q20 16 11 35 Q7 53 46 56 Z"), "#3aa59a") + cut(P("M47 58 Q21 61 22 79 Q32 90 48 64 Z"), "#ef8a6b") +
      '<g fill="#fbf3e1">' + C(25, 37, 4.2) + C(34, 46, 2.4) + C(30, 73, 3) + "</g>";
    return wrap("butterfly",
      '<g class="mv-wing-l">' + wing + "</g>" +
      '<g class="mv-wing-r">' + mirror(wing) + "</g>" +
      cut(E(50, 62, 4.6, 21), "#3a2a3f") +
      '<g class="mv-head"><path d="M47 30 Q42 18 37 15 M53 30 Q58 18 63 15" fill="none" stroke="#3a2a3f" stroke-width="2" stroke-linecap="round"/>' +
      cut(C(37, 15, 3) + C(63, 15, 3), "#ef8a6b", 0.8, 1) +
      cut(C(50, 37, 9.5), "#4a3650") + eyes(46, 54, 36, 2.4, "#fff3dc") + smile(50, 41, 2.6, "#fff3dc") + "</g>");
  };
  HERO.mouse = function () {
    return wrap("mouse",
      '<path d="M64 84 Q86 88 85 72 Q84 62 92 59" fill="none" stroke="' + SH + '" stroke-width="3.4" stroke-linecap="round" transform="translate(2 2.6)"/>' +
      '<path d="M64 84 Q86 88 85 72 Q84 62 92 59" fill="none" stroke="#d99a9a" stroke-width="3.4" stroke-linecap="round"/>' +
      cut(E(41, 93, 7, 4) + E(59, 93, 7, 4), "#e7a8a8") +
      cut(E(50, 75, 15.5, 16.5), "#9aa3ad") +
      cut(P("M36.5 71 H63.5 V84 Q50 95 36.5 84 Z"), "#3f6fb0", 1, 1.2) + pin(42, 72.5) + pin(58, 72.5) +
      '<g class="mv-arm-l">' + cut(P("M37 63 Q27 70 29 81 Q33 83 36 79 Q36 72 41 67 Z"), "#8a939d") + pin(38.5, 65.5) + "</g>" +
      '<g class="mv-arm-r">' + mirror(cut(P("M37 63 Q27 70 29 81 Q33 83 36 79 Q36 72 41 67 Z"), "#8a939d") + pin(38.5, 65.5)) + "</g>" +
      '<g class="mv-head">' + cut(C(29, 26, 12.5) + C(71, 26, 12.5), "#9aa3ad") + '<g fill="#f0b3b3">' + C(29, 26, 7.2) + C(71, 26, 7.2) + "</g>" +
      cut(P("M32 44 Q32 26 50 26 Q68 26 68 44 Q66 59 50 61 Q34 59 32 44 Z"), "#aab3bc") +
      eyes(43, 57, 41) + cut(C(50, 50, 2.9), "#e78b8b", 0.6, 0.8) +
      '<path d="M44 51 L33 49 M44 53 L34 55 M56 51 L67 49 M56 53 L66 55" stroke="#5d646c" stroke-width="1" stroke-linecap="round"/>' +
      smile(50, 54, 2.4) + cheeks(38, 62, 49) + "</g>");
  };
  HERO.whale = function () {
    return wrap("whale",
      '<g class="mv-spout">' + cut(P("M40 31 Q33 19 26 15 Q35 16 40 24 Q45 16 54 15 Q47 19 40 31 Z") + C(27, 10, 2.5) + C(53, 9, 2.2) + C(40, 8, 2.6), "#8fd0e6", 1, 1.2) + "</g>" +
      '<g class="mv-tail">' + cut(P("M80 58 Q90 45 97 36 Q96 50 91 55 Q99 59 99 68 Q90 63 81 65 Z"), "#285079") + "</g>" +
      cut(P("M8 62 Q8 35 41 33 Q73 31 84 52 Q90 66 78 75 Q60 85 34 83 Q10 81 8 62 Z"), "#2f5d8a") +
      cut(P("M16 70 Q40 84 74 72 Q61 83 36 82 Q19 80 16 70 Z"), "#e8dcc0", 1, 1.2) +
      '<path d="M30 76 L31 81 M40 77 L40.5 82 M50 77 L50 81.5 M60 75 L59.5 80" stroke="#c9b993" stroke-width="1.4" stroke-linecap="round"/>' +
      '<g class="mv-fin">' + cut(P("M46 66 Q58 66 62 78 Q52 78 46 66 Z"), "#244a72") + pin(48, 67) + "</g>" +
      eyes(27, 41, 52, 2.8) + smile(34, 59, 4.5) + cheeks(21, 47, 58));
  };
  HERO.star = function () {
    return wrap("star",
      '<g class="mv-twinkle"><g fill="#fff4c2">' + P(star5(14, 18, 6, 2.4)) + P(star5(88, 22, 5, 2)) + P(star5(86, 82, 4.5, 1.8)) + "</g></g>" +
      '<g class="mv-body">' + cut(P(star5(50, 55, 38, 17)), "#f4c542") + '<g fill="#f9da6d">' + P(star5(48.5, 53.5, 27, 12)) + "</g>" +
      eyes(43, 57, 52) + smile(50, 59, 4) + cheeks(37, 63, 58) + "</g>");
  };

  /* ---------- scene sets (viewBox 0 0 200 150, ground at the bottom edge) ---------- */
  var SET = {};
  function setSvg(name, inner, cls) { return '<svg class="mv-setsvg ' + (cls || "") +  " mvs-" + name + '" viewBox="0 0 200 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + inner + "</svg>"; }
  function noteGlyph(x, y, s, fill) {
    return '<g fill="' + fill + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + (4 * s) + '" ry="' + (3 * s) + '" transform="rotate(-20 ' + x + " " + y + ')"/><rect x="' + (x + 3 * s) + '" y="' + (y - 14 * s) + '" width="' + (1.6 * s) + '" height="' + (14 * s) + '"/><path d="M' + (x + 4.6 * s) + " " + (y - 14 * s) + " q" + (6 * s) + " " + (2 * s) + " " + (5 * s) + " " + (8 * s) + " q" + (-1 * s) + " " + (-4 * s) + " " + (-5 * s) + " " + (-4 * s) + 'Z"/></g>';
  }
  SET.home = function () {
    var notes = "";
    var cols = ["#d9534f", "#e8743b", "#f2c230", "#5fa35a", "#3f6fb0", "#5b4fa8", "#9a5bb0"];
    for (var i = 0; i < 7; i++) notes += '<g class="mv-flynote" style="--i:' + i + '">' + noteGlyph(112 + i * 2, 60, 1.1, cols[i]) + "</g>";
    return {
      back: setSvg("home",
        cut(P("M150 150 V104 M150 108 L182 100 L186 108 L182 116 L150 116 Z"), "#a77a4f") +
        '<text x="168" y="111.5" font-size="8" font-weight="800" text-anchor="middle" fill="#fff6e0" font-family="system-ui,sans-serif">GO!</text>' +
        cut(R(58, 104, 76, 46, 4), "#8a5a9e") + cut(R(58, 104, 76, 8, 3), "#d8b24a", 1, 1) +
        cut(P("M58 104 L66 70 L140 74 L134 104 Z"), "#7a4b8e") + cut(P("M64 100 L70 76 L134 79 L130 100 Z"), "#f2dcae", 1, 1) +
        '<g fill="#d8b24a">' + C(96, 128, 5) + "</g>" + pin(96, 128) +
        cut(P("M14 150 Q18 120 30 116 Q42 120 44 150 Z"), "#6f9e58") + notes)
    };
  };
  SET.cave = function () {
    return {
      back: setSvg("cave",
        cut(P("M8 150 Q12 72 66 48 Q108 30 150 54 Q192 82 194 150 Z"), "#8c8f99") +
        cut(P("M30 150 Q36 98 72 78 Q104 64 140 80 Q172 100 176 150 Z"), "#a5a8b1", 1.5, 2) +
        cut(P("M64 40 Q80 30 98 36 Q86 42 64 40 Z M124 40 Q144 44 156 60 Q140 54 124 40 Z"), "#6f9e58", 1, 1.4) +
        cut(P("M62 150 Q62 96 100 90 Q138 96 138 150 Z"), "#2b2530", 1.5, 2) +
        '<g class="mv-peek"><g fill="#f6d65a">' + E(89, 119, 4.2, 3.2) + E(111, 119, 4.2, 3.2) + "</g></g>")
    };
  };
  SET.pond = function () {
    var reeds = function (x, h) { return cut(P("M" + x + " 150 Q" + (x - 2) + " " + (150 - h / 2) + " " + (x + 1) + " " + (150 - h) + " L" + (x + 3) + " " + (150 - h) + " Q" + (x + 1) + " " + (150 - h / 2) + " " + (x + 4) + " 150 Z"), "#5f8f4a") + cut(R(x - 1, 150 - h - 12, 6, 14, 3), "#8a5a3c", 1, 1); };
    return {
      back: setSvg("pond",
        cut(E(100, 132, 94, 20), "#3d84a8", 2, 3) + cut(E(100, 130, 84, 15), "#5aa3c4", 1, 1.2) +
        '<g class="mv-ripple" fill="none" stroke="#bfe3ef" stroke-width="1.6"><ellipse cx="100" cy="130" rx="22" ry="4.5"/><ellipse cx="100" cy="130" rx="38" ry="7.5" opacity=".6"/></g>' +
        '<g class="mv-peek" fill="#d8f1f8">' + C(96, 120, 2.6) + C(104, 112, 2) + C(99, 104, 1.6) + "</g>" +
        reeds(16, 48) + reeds(26, 36) + reeds(176, 52) + reeds(186, 38) +
        cut(E(56, 128, 10, 3) + E(150, 134, 12, 3.4), "#77b06d", 0.8, 1)),
      front: setSvg("pondf", '<path d="M10 134 Q100 160 190 134 L190 150 L10 150 Z" fill="#3d84a8"/><path d="M38 136 Q100 150 162 136" fill="none" stroke="#bfe3ef" stroke-width="1.6" stroke-linecap="round"/>', "mv-front")
    };
  };
  SET.tree = function () {
    return {
      back: setSvg("tree",
        cut(P("M84 150 Q90 112 86 72 H118 Q112 112 122 150 Z"), "#7a5238") +
        cut(P("M110 88 Q130 80 146 84 Q132 90 116 96 Z"), "#7a5238", 1, 1.2) +
        '<g class="mv-canopy">' + cut(C(66, 54, 34) + C(134, 54, 34) + C(100, 32, 38) + C(100, 66, 30), "#5f9b5a", 2.5, 3.2) +
        '<g fill="#77b06d">' + C(80, 36, 16) + C(122, 44, 14) + C(58, 60, 12) + "</g>" +
        '<g fill="#e05a4f">' + C(70, 70, 4) + C(132, 66, 4) + C(108, 24, 4) + C(146, 44, 3.6) + "</g></g>" +
        cut(E(102, 104, 10, 13), "#2b1f1a", 1, 1.2) +
        '<g class="mv-peek"><g fill="#f6d65a">' + C(98, 101, 2.6) + C(106, 101, 2.6) + "</g></g>")
    };
  };
  SET.flower = function () {
    var pets = "";
    for (var i = 0; i < 6; i++) pets += '<g transform="rotate(' + (i * 60) + ' 100 46)"><g class="mv-pet">' + cut(P("M100 46 Q88 30 100 10 Q112 30 100 46 Z"), i % 2 ? "#ef8a6b" : "#f4a6b8", 1, 1.2) + "</g></g>";
    var small = function (x, y, c) { return cut(P("M" + x + " 150 V" + y), "none") + '<path d="M' + x + " 150 V" + y + '" stroke="#5f8f4a" stroke-width="2.4"/>' + cut(C(x - 4, y, 4) + C(x + 4, y, 4) + C(x, y - 4, 4) + C(x, y + 4, 4), c, 0.8, 1) + '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="#f2c230"/>'; };
    return {
      back: setSvg("flower",
        '<path d="M100 150 Q96 100 100 50" fill="none" stroke="' + SH + '" stroke-width="6" transform="translate(2 2.6)"/><path d="M100 150 Q96 100 100 50" fill="none" stroke="#5f8f4a" stroke-width="6"/>' +
        cut(P("M98 118 Q74 100 62 108 Q76 124 98 122 Z M100 100 Q126 82 140 92 Q124 108 100 104 Z"), "#6fa85a") +
        small(30, 120, "#f4a6b8") + small(48, 132, "#9ec6e6") + small(160, 124, "#f2c230") + small(176, 134, "#f4a6b8") +
        '<g class="mv-petals">' + pets + "</g>" +
        '<g class="mv-bud">' + cut(P("M100 52 Q82 36 100 8 Q118 36 100 52 Z"), "#f4a6b8") + '<path d="M100 50 Q93 34 100 14" fill="none" stroke="#e07f98" stroke-width="1.6"/>' + "</g>" +
        cut(C(100, 46, 7), "#f2c230", 1, 1.2))
    };
  };
  SET.house = function () {
    return {
      back: setSvg("house",
        cut(R(142, 22, 14, 30), "#8a5a3c") +
        cut(R(40, 78, 120, 72), "#ead7b4") +
        cut(P("M28 84 L100 30 L172 84 Z"), "#c8463d") + '<path d="M44 76 L100 36 L156 76" fill="none" stroke="#a83a33" stroke-width="2"/>' +
        cut(R(52, 94, 24, 22, 2), "#5b3a2e", 1, 1) + '<rect x="55" y="97" width="18" height="16" rx="1" fill="#f6d67a"/><path d="M64 97 V113 M55 105 H73" stroke="#5b3a2e" stroke-width="2"/>' +
        cut(R(124, 94, 24, 22, 2), "#5b3a2e", 1, 1) + '<rect x="127" y="97" width="18" height="16" rx="1" fill="#f6d67a"/><path d="M136 97 V113 M127 105 H145" stroke="#5b3a2e" stroke-width="2"/>' +
        cut(R(84, 100, 32, 50, 3), "#3a2622", 1, 1.2) +
        '<g class="mv-door">' + cut(R(84, 100, 32, 50, 3), "#6f88b8", 1, 1) + '<path d="M90 106 H110 V122 H90 Z M90 128 H110 V144 H90 Z" fill="none" stroke="#56709f" stroke-width="1.6"/>' + pin(110, 126) + "</g>" +
        cut(E(26, 140, 16, 12) + E(176, 140, 16, 12), "#5f9b5a"))
    };
  };
  SET.sea = function () {
    function waves(y, amp, col, cls, sh) {
      var d = "M-20 150 V" + y;
      for (var x = -20; x < 220; x += 24) d += " q6 " + (-amp) + " 12 0 q6 " + amp + " 12 0";
      return '<g class="' + cls + '">' + (sh ? cut(P(d + " V150 Z"), col, 0, -3) : '<path d="' + d + ' V150 Z" fill="' + col + '"/>') + "</g>";
    }
    return {
      back: setSvg("sea",
        cut(P("M-10 150 V96 Q100 84 210 96 V150 Z"), "#2f6f9a", 0, -3) +
        cut(P("M150 92 L180 92 L174 100 L156 100 Z"), "#ead7b4", 1, 1) + '<path d="M165 92 V70 L180 88 Z" fill="#f6efe0"/><path d="M165 92 V70" stroke="#5b3a2e" stroke-width="1.5"/>' +
        waves(108, 6, "#3f8db5", "mv-wave-a", true) +
        '<g class="mv-peek" fill="#d8f1f8">' + C(96, 112, 2.4) + C(104, 106, 1.8) + "</g>"),
      front: setSvg("seaf", waves(122, 7, "#5aa3c4", "mv-wave-b", true) + waves(136, 6, "#7fbfd8", "mv-wave-c", true), "mv-front")
    };
  };
  SET.sky = function () {
    return {
      back: setSvg("sky",
        '<g class="mv-dimstar">' + cut(P(star5(100, 28, 16, 7)), "#c9c3a8", 1.2, 1.6) + "</g>" +
        cut(P("M-10 150 Q40 108 100 112 Q160 108 210 150 Z"), "#2c3d6b") +
        cut(P("M40 128 L52 118 L64 128 V150 H40 Z"), "#3d4f80", 1, 1.2) + '<rect x="48" y="132" width="8" height="8" fill="#f6d67a"/>' +
        cut(P("M150 150 V120 M150 122 Q140 110 150 100 Q160 110 150 122"), "#22305a"))
    };
  };
  SET.moon = function () {
    var bunt = "";
    var cols = ["#d9534f", "#e8743b", "#f2c230", "#5fa35a", "#3f6fb0", "#5b4fa8", "#9a5bb0"];
    for (var i = 0; i < 7; i++) bunt += cut(P("M" + (32 + i * 20) + " 20 h16 l-8 13 Z"), cols[i], 0.8, 1.2);
    return {
      back: setSvg("moon",
        '<path d="M20 20 Q100 34 180 20" fill="none" stroke="#e9dcc0" stroke-width="1.4"/>' + bunt +
        '<g class="mv-moonface">' + cut(C(100, 70, 32), "#f6e3a1", 2.5, 3) + '<g fill="#ecd283">' + C(86, 58, 6) + C(116, 86, 4.5) + C(118, 56, 3.5) + "</g>" +
        eyes(90, 110, 70, 3) + smile(100, 80, 6) + cheeks(84, 116, 78) + "</g>" +
        cut(P("M-10 150 Q50 120 100 124 Q150 120 210 150 Z"), "#2c3d6b"))
    };
  };

  /* ---------- train: Pip's engine and one paper car per friend ---------- */
  function wheel(x, y, r) { return '<g class="mv-wheel">' + cut(C(x, y, r), "#3a2a2a", 1, 1.2) + '<rect x="' + (x - 1.2) + '" y="' + (y - r + 1.5) + '" width="2.4" height="' + (r - 1.5) + '" fill="#e9dcc0"/>' + pin(x, y) + "</g>"; }
  function engine() {
    return '<svg class="mv-enginesvg" viewBox="0 0 140 100" aria-hidden="true">' +
      '<g class="mv-chim">' + cut(P("M98 56 V30 H92 V24 H116 V30 H110 V56 Z"), "#3a2a2a") + "</g>" +
      cut(R(44, 52, 82, 32, 10), "#c8463d") + cut(R(56, 52, 8, 32), "#d8b24a", 0.6, 0.8) + cut(R(100, 52, 8, 32), "#d8b24a", 0.6, 0.8) +
      cut(C(126, 68, 6), "#f6d67a", 0.8, 1) +
      cut(P("M4 34 H60 V40 H4 Z"), "#5b3a2e") + cut(P("M8 40 H56 V84 H8 Z M14 46 V62 H50 V46 Z"), "#d07a3c") +
      cut(P("M126 84 L138 92 H120 Z"), "#5b3a2e") +
      wheel(26, 88, 10) + wheel(70, 88, 11) + wheel(106, 88, 11) + "</svg>";
  }
  var CAR_COL = { C4: "#d9534f", D4: "#e8743b", E4: "#e6b422", F4: "#5fa35a", G4: "#3f6fb0", A4: "#5b4fa8", B4: "#9a5bb0" };
  function car(id) {
    return '<svg class="mv-carsvg" viewBox="0 0 100 64" aria-hidden="true">' +
      cut(R(-4, 40, 12, 4) , "#5b3a2e", 0.6, 0.8) +
      cut(P("M6 16 H94 L88 48 H12 Z"), CAR_COL[id] || "#d9a05b") +
      '<path d="M8 24 H92" stroke="#fff3dc" stroke-width="3" stroke-dasharray="6 5"/>' +
      wheel(28, 52, 9) + wheel(72, 52, 9) + "</svg>";
  }

  var ORDER = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var PALS = {
    C4: { hero: "bear", set: "cave", name: "Bear" },
    D4: { hero: "duck", set: "pond", name: "Duck" },
    E4: { hero: "owl", set: "tree", name: "Owl" },
    F4: { hero: "butterfly", set: "flower", name: "Butterfly" },
    G4: { hero: "mouse", set: "house", name: "Mouse" },
    A4: { hero: "whale", set: "sea", name: "Whale" },
    B4: { hero: "star", set: "sky", name: "Star" }
  };

  /* far hills, ground and foreground, built to the stage size (px units) */
  function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function hillPath(w, h, base, amp, step, rnd) {
    var d = "M0 " + h + " V" + base;
    for (var x = 0; x < w; x += step) {
      var a = amp * (0.55 + rnd() * 0.6);
      d += " Q" + (x + step / 2).toFixed(0) + " " + (base - a * 2).toFixed(0) + " " + (x + step).toFixed(0) + " " + base;
    }
    return d + " V" + h + " Z";
  }
  function far(w, h) {
    var rnd = seeded(7), s = "";
    var cloud = function (x, y, k) { return '<g class="mv-cloud" style="--d:' + (6 + rnd() * 5).toFixed(1) + 's">' + cut(C(x, y, 14 * k) + C(x + 16 * k, y - 8 * k, 18 * k) + C(x + 34 * k, y, 14 * k) + R(x - 2 * k, y - 4 * k, 40 * k, 16 * k, 8 * k), "#fffaf0", 3, 4) + "</g>"; };
    for (var x = 60; x < w; x += 240 + rnd() * 200) s += cloud(x, h * (0.18 + rnd() * 0.14), Math.max(0.8, h / 700));
    s += cut(P(hillPath(w, h, h * 0.62, h * 0.07, h * 0.5, rnd)), "#b9d3a0", 4, 5);
    var trees = "";
    for (var t = 30; t < w; t += 90 + rnd() * 160) {
      var b = h * 0.66, th = h * (0.06 + rnd() * 0.04);
      trees += cut(R(t - 2, b - th, 4, th, 1), "#8a6a4c", 2, 2) + cut(C(t, b - th, th * 0.55), rnd() > 0.5 ? "#7fae6f" : "#94bd78", 2, 2.5);
    }
    s += trees + cut(P(hillPath(w, h, h * 0.72, h * 0.05, h * 0.38, rnd)), "#9cc48a", 4, 5);
    return '<svg class="mv-farsvg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + s + "</svg>";
  }
  function ground(w, h, top) {
    var rnd = seeded(11);
    var d = "M0 " + h + " V" + top;
    for (var x = 0; x < w; x += 46) d += " q11.5 " + (-(6 + rnd() * 6)).toFixed(1) + " 23 0 q11.5 " + (-(4 + rnd() * 6)).toFixed(1) + " 23 0";
    d += " V" + h + " Z";
    var d2 = "M0 " + h + " V" + (top + h * 0.12);
    for (var x2 = 0; x2 < w; x2 += 70) d2 += " q17.5 -9 35 0 q17.5 -6 35 0";
    d2 += " V" + h + " Z";
    var specks = "";
    for (var k = 0; k < w / 60; k++) {
      var sx = rnd() * w, sy = top + h * 0.05 + rnd() * (h - top) * 0.5;
      specks += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + (2 + rnd() * 2).toFixed(1) + '" fill="' + ["#f4a6b8", "#fff3dc", "#f2c230"][k % 3] + '"/>';
    }
    return '<svg class="mv-groundsvg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' +
      cut(P(d), "#86b36a", 0, -4) + cut(P(d2), "#a3c77f", 0, -4) + specks + "</svg>";
  }
  function near(w, h) {
    var rnd = seeded(23), s = "";
    for (var x = 40; x < w; x += 120 + rnd() * 220) {
      var k = h * (0.5 + rnd() * 0.5), kind = rnd();
      if (kind < 0.55) s += cut(P("M" + x + " " + h + " Q" + (x - k * 0.3) + " " + (h - k * 0.6) + " " + (x - k * 0.5) + " " + (h - k) + " Q" + (x - k * 0.05) + " " + (h - k * 0.55) + " " + x + " " + (h - k * 0.9) + " Q" + (x + k * 0.1) + " " + (h - k * 0.5) + " " + (x + k * 0.5) + " " + (h - k * 0.95) + " Q" + (x + k * 0.3) + " " + (h - k * 0.5) + " " + (x + k * 0.35) + " " + h + " Z"), rnd() > 0.5 ? "#4f7f3f" : "#5f8f4a", 2, 2);
      else if (kind < 0.8) s += cut(R(x - k * 0.07, h - k * 0.5, k * 0.14, k * 0.5, 2), "#f3e6cc", 2, 2) + cut(P("M" + (x - k * 0.32) + " " + (h - k * 0.45) + " Q" + x + " " + (h - k * 1.05) + " " + (x + k * 0.32) + " " + (h - k * 0.45) + " Z"), "#d9534f", 2, 2) + '<g fill="#fff">' + C(x - k * 0.1, h - k * 0.62, k * 0.05) + C(x + k * 0.12, h - k * 0.55, k * 0.04) + "</g>";
      else s += cut(E(x, h - k * 0.18, k * 0.45, k * 0.22), "#8c8f99", 2, 2);
    }
    return '<svg class="mv-nearsvg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + s + "</svg>";
  }
  function nightStars(w, h) {
    var rnd = seeded(5), s = "";
    for (var i = 0; i < 26; i++) s += '<path class="mv-tw" style="--d:' + (1.6 + rnd() * 2.4).toFixed(1) + 's" d="' + star5(rnd() * w, rnd() * h * 0.5, 3 + rnd() * 3, 1.3 + rnd()) + '" fill="#fff1b8"/>';
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + s + "</svg>";
  }

  window.MovieArt = {
    ORDER: ORDER, PALS: PALS, CAR_COL: CAR_COL,
    hero: function (name) { return HERO[name](); },
    set: function (name) { return SET[name](); },
    engine: engine, car: car, far: far, ground: ground, near: near, nightStars: nightStars
  };
})();
