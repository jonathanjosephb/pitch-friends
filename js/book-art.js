/* Cloverhill Tales: seven original storybook elephants and their scenery, drawn in code.
   Look: flat gouache colours on cream paper, soft muted pastels, thin brown-black ink lines
   with a hand-drawn wobble (seeded jitter + smooth curves, no filters), and a slight
   print misregistration (colour sits a hair off the outline). Original characters only.
   viewBox 240 x 280, feet on y = 250. Moving parts are <g class="a ..."> pivoted with
   transform-box: fill-box in css/book.css. */
(function () {
  "use strict";
  var INK = "#3a3138";
  var CREAM = "#f6ecd5", WHITE = "#fbf6e8", PINK = "#e5a8a6", ROSE = "#d98d8a", RED = "#c1584c", ROOF = "#c8674b",
      YELLOW = "#efc766", STRAW = "#e8cc82", SAGE = "#a9c18f", SKY = "#a8cde0", NAVY = "#5f7a9c", BROWN = "#b98b5e", TAN = "#c9a06c";
  var seed = 1;

  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }
  function f(n) { return (Math.round(n * 10) / 10); }
  function dens(pts, closed) {
    var out = [], n = pts.length, i, last = closed ? n : n - 1;
    for (i = 0; i < last; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      out.push(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  function jit(pts, j) { return pts.map(function (p) { return [p[0] + rnd() * j * 2, p[1] + rnd() * j * 2]; }); }
  function cr(pts, closed) {
    var n = pts.length, d = "M" + f(pts[0][0]) + " " + f(pts[0][1]), i, cnt = closed ? n : n - 1;
    function at(k) { return closed ? pts[(k + n) % n] : pts[Math.max(0, Math.min(n - 1, k))]; }
    for (i = 0; i < cnt; i++) {
      var p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += "C" + f(p1[0] + (p2[0] - p0[0]) / 6) + " " + f(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        f(p2[0] - (p3[0] - p1[0]) / 6) + " " + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + f(p2[0]) + " " + f(p2[1]);
    }
    return d + (closed ? "Z" : "");
  }
  function path(pts, closed, j) { return cr(jit(dens(pts, closed), j), closed); }

  /* filled + inked shape (fill sits slightly off the line, like a misregistered print) */
  function sh(pts, fill, o) {
    o = o || {};
    var j = o.j == null ? 1.1 : o.j;
    var s = '<path d="' + path(pts, true, j) + '" fill="' + fill + '" transform="translate(1.5 1.2)"/>';
    if (!o.noink) s += '<path d="' + path(pts, true, j) + '" fill="none" stroke="' + INK + '" stroke-width="' + (o.w || 2.3) + '" stroke-linejoin="round" stroke-linecap="round"/>';
    return s;
  }
  function ln(pts, w, color) {
    return '<path d="' + path(pts, false, 0.8) + '" fill="none" stroke="' + (color || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function ov(cx, cy, rx, ry, n) {
    var pts = [], i, a;
    n = n || 10;
    for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return pts;
  }
  function ci(cx, cy, r, n) { return ov(cx, cy, r, r, n); }
  function cap(x1, y1, x2, y2, w) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= L; dy /= L;
    var px = -dy * w / 2, py = dx * w / 2, ex = dx * w / 2, ey = dy * w / 2;
    return [[x1 - ex, y1 - ey], [x1 + px, y1 + py], [x2 + px, y2 + py], [x2 + ex, y2 + ey], [x2 - px, y2 - py], [x1 - px, y1 - py]];
  }
  function mir(pts) { return pts.map(function (p) { return [240 - p[0], p[1]]; }); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function scallop(cx, cy, rx, ry, n) {
    var pts = [], i, a, k;
    for (i = 0; i < n * 2; i++) {
      a = i / (n * 2) * Math.PI * 2; k = i % 2 ? 0.9 : 1.04;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return pts;
  }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; }
  function paper(c, x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }

  /* ---------- the elephant, shared build ---------- */
  var EARL = [[90, 72], [70, 56], [46, 64], [36, 92], [44, 122], [66, 132], [88, 116]];
  var EARL_IN = [[84, 80], [68, 68], [52, 76], [46, 94], [52, 114], [68, 120], [82, 108]];
  var TORSO = [[92, 134], [148, 134], [166, 164], [170, 200], [156, 226], [120, 232], [84, 226], [70, 200], [74, 164]];
  var TRUNK_DOWN = [[108, 94], [132, 94], [137, 120], [135, 148], [142, 168], [132, 182], [116, 178], [109, 160], [109, 132]];
  var EDGE = [[134, 30], [164, 46], [200, 50], [224, 36]]; /* torso half-width by y */
  function halfW(y) {
    var i;
    for (i = 0; i < EDGE.length - 1; i++) {
      if (y <= EDGE[i + 1][0]) return lerp(EDGE[i][1], EDGE[i + 1][1], (y - EDGE[i][0]) / (EDGE[i + 1][0] - EDGE[i][0]));
    }
    return EDGE[EDGE.length - 1][1];
  }
  function stripes(y0, y1, step, color, w) {
    var s = "", y;
    for (y = y0; y <= y1; y += step) {
      var h = halfW(y) - 5;
      s += '<path d="M' + f(120 - h) + " " + y + " Q120 " + (y + 2) + " " + f(120 + h) + " " + y + '" stroke="' + color + '" stroke-width="' + (w || 4) + '" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }

  function eyes() {
    function e(x) {
      return '<g class="a blink">' + dot(x, 88, 3.3, INK) + dot(x - 1, 87, 1, "#fff") + "</g>";
    }
    return e(105) + e(135) +
      ln([[97, 79], [104, 76.5], [111, 78]], 1.6) + ln([[129, 78], [136, 76.5], [143, 79]], 1.6) +
      '<ellipse cx="92" cy="103" rx="8" ry="5" fill="#e9a3a3" opacity=".55"/><ellipse cx="148" cy="103" rx="8" ry="5" fill="#e9a3a3" opacity=".55"/>';
  }

  /* o: skin, inner, torsoFill, legFill, shoe, torsoCostume, arms, back, front, hat, trunk (pts), trunkExtra, trunkClass, bodyClass */
  function elephant(o) {
    var skin = o.skin, inner = o.inner;
    var legs =
      '<g class="a e-legL">' + sh(cap(100, 222, 98, 244, 24), o.legFill || skin) + "</g>" +
      '<g class="a e-legR">' + sh(cap(140, 222, 142, 244, 24), o.legFill || skin) + "</g>" +
      '<g class="a e-footL">' + sh(ov(93, 247, 19, 8, 9), o.shoe || "#8a6a58") + "</g>" +
      '<g class="a e-footR">' + sh(ov(147, 247, 19, 8, 9), o.shoe || "#8a6a58") + "</g>";
    var ears =
      '<g class="a e-earL">' + sh(EARL, skin) + sh(EARL_IN, inner, { w: 1.3 }) + "</g>" +
      '<g class="a e-earR">' + sh(mir(EARL), skin) + sh(mir(EARL_IN), inner, { w: 1.3 }) + "</g>";
    var head = sh(ov(120, 92, 45, 43, 12), skin) +
      '<ellipse cx="108" cy="72" rx="14" ry="6" fill="#fff" opacity=".22" transform="rotate(-18 108 72)"/>';
    var trunkPts = o.trunk || TRUNK_DOWN;
    var trunk = '<g class="a e-trunk ' + (o.trunkClass || "") + '">' + sh(trunkPts, skin) +
      (o.trunk ? "" : ln([[112, 112], [131, 114]], 1.5) + ln([[111, 127], [133, 129]], 1.5) + ln([[112, 142], [133, 144]], 1.5)) +
      (o.trunkExtra || "") + "</g>";
    return '<g class="a e-all ' + (o.bodyClass || "") + '">' + (o.back || "") + legs +
      sh(TORSO, o.torsoFill || skin) + (o.torsoCostume || "") + (o.arms || "") + ears + head + eyes() + trunk + (o.hat || "") + (o.front || "") + "</g>";
  }

  function arm(side, sx, sy, hx, hy, skin, sleeve, cls, handExtra) {
    var mx = lerp(sx, hx, 0.45), my = lerp(sy, hy, 0.45);
    return '<g class="a e-arm-' + side + " " + (cls || "") + '">' + sh(cap(sx, sy, hx, hy, 15), skin) +
      (sleeve ? sh(cap(sx, sy, mx, my, 19), sleeve) : "") + sh(ci(hx, hy, 9, 8), skin) + (handExtra || "") + "</g>";
  }
  function wrap(cls, inner) {
    return '<svg class="bk-svg ' + cls + '" viewBox="0 0 240 280" aria-hidden="true" focusable="false">' +
      '<ellipse class="bk-shadow" cx="120" cy="254" rx="66" ry="7" fill="#6b5a4a" opacity=".22"/>' + inner + "</svg>";
  }

  /* ---------------- 1. Clementine the Baker (juggles buns) ---------------- */
  function clementine() {
    seed = 11;
    var skin = "#cdb3b6", inner = "#eac3c5";
    var apron = sh([[96, 150], [144, 150], [158, 186], [162, 224], [120, 231], [78, 224], [82, 186]], WHITE) +
      sh([[104, 196], [136, 196], [136, 216], [104, 216]], CREAM, { w: 1.8 }) +
      ln([[100, 150], [106, 137]], 2) + ln([[140, 150], [134, 137]], 2) +
      sh([[112, 172], [120, 168], [128, 172], [120, 178]], PINK, { w: 1.6 }) + ln([[104, 206], [136, 206]], 1.2, "#d9c9a7");
    var buns = "";
    ["b1", "b2", "b3"].forEach(function (c) {
      buns += '<g class="a bk-bun ' + c + '">' + sh(ci(70, 160, 9.5, 8), "#d09a5c", { w: 1.9 }) + '<path d="M65 157 q3 -4 7 -3" stroke="#f2cf9a" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>';
    });
    var hat = sh([[92, 58], [148, 58], [146, 46], [94, 46]], WHITE, { w: 2 }) +
      sh(ci(100, 36, 16, 8), WHITE) + sh(ci(140, 36, 16, 8), WHITE) + sh(ci(120, 27, 19, 9), WHITE) +
      sh([[92, 58], [148, 58], [146, 46], [94, 46]], WHITE, { w: 2 }) + ln([[112, 48], [111, 57]], 1.2) + ln([[128, 48], [129, 57]], 1.2);
    return wrap("clem", elephant({
      skin: skin, inner: inner, torsoFill: PINK, legFill: "#e2dcc6", shoe: "#8f6a5b", torsoCostume: apron, hat: hat,
      arms: arm("l", 86, 152, 70, 168, skin, PINK, "ck-arm-l") + arm("r", 154, 152, 170, 168, skin, PINK, "ck-arm-r"),
      front: buns
    }));
  }

  /* ---------------- 2. Captain Odo the Sailor (sprays water) ---------------- */
  function odo() {
    seed = 23;
    var skin = "#a9bccb", inner = "#e3b9b9";
    var collar = sh([[96, 134], [144, 134], [152, 148], [120, 176], [88, 148]], NAVY, { w: 2 }) +
      ln([[100, 142], [120, 166], [140, 142]], 1.6, CREAM) + sh([[110, 162], [130, 162], [120, 180]], RED, { w: 1.6 });
    var costume = stripes(150, 224, 14, NAVY, 4.5) + collar;
    var trunkUp = [[108, 98], [131, 96], [148, 82], [156, 60], [150, 40], [138, 36], [134, 52], [128, 70], [112, 84]];
    var drops = "";
    var spec = [[-46, 40, -70], [-22, 70, -34], [4, 90, 0], [26, 72, 40], [48, 44, 74], [16, 60, 22]];
    spec.forEach(function (d, i) {
      drops += '<g class="a od-drop d' + i + '" style="--dx:' + d[0] + "px;--dy:" + d[1] + "px;--dx2:" + d[2] + 'px">' +
        sh([[143, 28], [148, 36], [143, 42], [138, 36]], "#8fc4e0", { w: 1.5, j: 0.4 }) + "</g>";
    });
    var hat = '<g transform="rotate(-6 120 52)">' + sh([[84, 58], [156, 58], [152, 66], [88, 66]], NAVY, { w: 2 }) +
      sh([[88, 58], [92, 44], [120, 36], [148, 44], [152, 58]], WHITE) + sh([[84, 58], [156, 58], [152, 66], [88, 66]], NAVY, { w: 2 }) +
      sh(ci(120, 33, 5, 7), RED, { w: 1.6 }) + "</g>";
    return wrap("odo", elephant({
      skin: skin, inner: inner, torsoFill: CREAM, legFill: NAVY, shoe: "#7b5c4c", torsoCostume: costume, hat: hat,
      trunk: trunkUp, trunkClass: "od-trunk", trunkExtra: drops,
      arms: arm("l", 86, 152, 72, 188, skin, NAVY, "od-arm-l") + arm("r", 154, 152, 172, 120, skin, NAVY, "od-arm-r")
    }));
  }

  /* ---------------- 3. Tilly the Gardener (waters the flowers) ---------------- */
  function tilly() {
    seed = 37;
    var skin = "#b4c1b0", inner = "#e9bfc0";
    var overalls = sh([[96, 150], [144, 150], [158, 186], [162, 224], [120, 231], [78, 224], [82, 186]], "#87a5c0") +
      sh([[104, 188], [136, 188], [136, 208], [104, 208]], "#9db8cf", { w: 1.7 }) +
      ln([[98, 150], [104, 134]], 3, "#87a5c0") + ln([[142, 150], [136, 134]], 3, "#87a5c0") +
      dot(100, 152, 2.6, YELLOW) + dot(140, 152, 2.6, YELLOW);
    var trunkR = [[110, 98], [130, 98], [150, 112], [166, 126], [162, 140], [148, 136], [130, 124], [112, 116]];
    var can = '<g class="a tl-can">' + sh([[160, 124], [196, 120], [200, 150], [164, 154]], "#d98f72", { w: 2 }) +
      ln([[198, 126], [216, 112]], 5, "#d98f72") + ln([[198, 126], [216, 112]], 1.6) +
      ln([[166, 122], [180, 108], [196, 120]], 2.2) + "</g>";
    var drops = "";
    [0, 1, 2, 3].forEach(function (i) {
      drops += '<g class="a tl-drop d' + i + '">' + sh([[218, 118], [222, 124], [218, 129], [214, 124]], "#8fc4e0", { w: 1.4, j: 0.3 }) + "</g>";
    });
    function flower(x, y, c, cls) {
      var p = "", i;
      for (i = 0; i < 5; i++) {
        var a = i / 5 * Math.PI * 2;
        p += sh(ci(x + Math.cos(a) * 7, y - 14 + Math.sin(a) * 7, 5, 7), c, { w: 1.3, j: 0.3 });
      }
      return '<g class="a tl-fl ' + cls + '">' + ln([[x, y], [x + 1, y - 14]], 2.4, "#6f8f5c") + p + sh(ci(x, y - 14, 4, 7), YELLOW, { w: 1.2, j: 0.3 }) + "</g>";
    }
    var hat = sh(ov(120, 58, 66, 13, 12), STRAW, { w: 2.2 }) +
      sh([[92, 58], [95, 38], [120, 31], [145, 38], [148, 58]], STRAW) + ln([[93, 52], [120, 56], [147, 52]], 5, PINK) +
      sh(ci(144, 48, 6, 8), "#f3e6b8", { w: 1.4 });
    return wrap("tilly", elephant({
      skin: skin, inner: inner, torsoFill: "#f3d9d2", legFill: "#87a5c0", shoe: "#8f6a5b", torsoCostume: overalls, hat: hat,
      trunk: trunkR, trunkClass: "tl-trunk", trunkExtra: can,
      arms: arm("l", 86, 152, 70, 184, skin, "#f3d9d2", "tl-arm-l") + arm("r", 154, 152, 168, 188, skin, "#f3d9d2", "tl-arm-r"),
      front: drops + flower(196, 248, PINK, "f1") + flower(214, 248, YELLOW, "f2") + flower(230, 246, "#f2f0e6", "f3")
    }));
  }

  /* ---------------- 4. Barnaby the Drummer (marches and drums) ---------------- */
  function barnaby() {
    seed = 41;
    var skin = "#c2b8aa", inner = "#e6bfbd";
    var jacket = ln([[92, 146], [148, 146]], 2.4, "#f0dca8") + ln([[88, 160], [152, 160]], 2.4, "#f0dca8") +
      dot(120, 176, 2.4, "#f0dca8") + dot(120, 188, 2.4, "#f0dca8") + dot(120, 200, 2.4, "#f0dca8");
    var drum = '<g class="a bd-drum">' + sh([[80, 172], [160, 172], [163, 214], [77, 214]], "#f8f0dc", { w: 2.2 }) +
      sh([[80, 172], [160, 172], [160, 181], [80, 181]], RED, { w: 1.8 }) + sh([[78, 205], [162, 205], [163, 214], [77, 214]], RED, { w: 1.8 }) +
      ln([[88, 181], [100, 205], [112, 181], [124, 205], [136, 181], [148, 205], [156, 181]], 1.3, "#c1584c") + "</g>";
    function stickArm(side, sx, hx) {
      var dir = side === "l" ? -1 : 1;
      return '<g class="a e-arm-' + side + " bd-arm-" + side + '">' + sh(cap(sx, 152, hx, 172, 15), skin) + sh(cap(sx, 152, lerp(sx, hx, 0.5), 160, 19), "#b85c52") +
        sh(ci(hx, 172, 9, 8), skin) + ln([[hx, 172], [hx + dir * 10, 150]], 3.4, "#f3e2b8") + ln([[hx, 172], [hx + dir * 10, 150]], 1.3) + dot(hx + dir * 10, 148, 4.6, "#f3e2b8") + "</g>";
    }
    var hat = '<g class="a bd-plume">' + sh(ci(120, 14, 7, 8), PINK, { w: 1.8 }) + "</g>" +
      sh([[94, 62], [146, 62], [141, 24], [99, 24]], "#b85c52") + sh([[94, 62], [146, 62], [145, 52], [95, 52]], "#f0dca8", { w: 1.8 }) +
      sh(ov(120, 24, 21, 5, 8), "#f0dca8", { w: 1.8 }) + sh(ci(120, 42, 6, 7), YELLOW, { w: 1.5 });
    return wrap("barn", elephant({
      skin: skin, inner: inner, torsoFill: "#b85c52", legFill: "#efe5cf", shoe: "#5d4a44", torsoCostume: jacket, hat: hat,
      arms: stickArm("l", 86, 92) + stickArm("r", 154, 148), front: drum
    }));
  }

  /* ---------------- 5. Marguerite the Painter (paints a little picture) ---------------- */
  function marguerite() {
    seed = 53;
    var skin = "#aeb7cb", inner = "#e8bcc0";
    var smock = sh([[96, 150], [144, 150], [160, 190], [164, 226], [120, 232], [76, 226], [80, 190]], CREAM) +
      dot(98, 196, 5, PINK) + dot(104, 210, 4, SKY) + dot(138, 192, 4.5, YELLOW) + dot(130, 214, 3.5, SAGE) +
      sh([[104, 180], [136, 180], [136, 200], [104, 200]], "#efe2c3", { w: 1.6 }) + ln([[100, 150], [106, 136]], 2) + ln([[140, 150], [134, 136]], 2);
    var palette = '<g class="a pt-palette">' + sh([[34, 170], [56, 160], [80, 166], [78, 186], [56, 192], [38, 184]], "#ecd9b2", { w: 2 }) +
      dot(48, 172, 3.4, RED) + dot(60, 168, 3.4, SKY) + dot(70, 176, 3.4, YELLOW) + dot(58, 182, 3.4, SAGE) + "</g>";
    var trunkR = [[110, 98], [130, 98], [150, 112], [170, 130], [166, 144], [150, 138], [130, 124], [112, 116]];
    var brush = ln([[166, 138], [186, 124]], 3.4, "#a8794c") + ln([[166, 138], [186, 124]], 1.2) + sh([[184, 122], [192, 118], [190, 128]], RED, { w: 1.3, j: 0.3 });
    var canvas = '<g>' + ln([[190, 200], [180, 250]], 2.6) + ln([[226, 198], [234, 250]], 2.6) + ln([[208, 200], [208, 232]], 2.2) +
      sh([[176, 126], [234, 124], [236, 198], [178, 202]], "#f8f1de", { w: 2.4 }) +
      '<g class="a pt-m m1">' + sh([[182, 132], [228, 130], [229, 150], [183, 152]], SKY, { noink: true }) + "</g>" +
      '<g class="a pt-m m2">' + sh(ci(216, 142, 7, 8), YELLOW, { noink: true }) + "</g>" +
      '<g class="a pt-m m3">' + sh([[183, 176], [196, 160], [214, 164], [229, 174], [229, 194], [184, 196]], SAGE, { noink: true }) + "</g>" +
      '<g class="a pt-m m4">' + sh(ci(200, 178, 5, 7), PINK, { noink: true }) + "</g></g>";
    var beret = '<g transform="rotate(-12 116 50)">' + sh(ov(114, 50, 38, 14, 10), "#bd5f55", { w: 2.2 }) + sh(ci(114, 36, 3.6, 6), "#bd5f55", { w: 1.6 }) + "</g>";
    return wrap("marg", elephant({
      skin: skin, inner: inner, torsoFill: CREAM, legFill: "#8fa4bd", shoe: "#7b5c4c", torsoCostume: smock, hat: beret,
      trunk: trunkR, trunkClass: "pt-trunk", trunkExtra: brush,
      arms: arm("l", 86, 152, 70, 176, skin, "#8fa4bd", "pt-arm-l") + arm("r", 154, 152, 160, 190, skin, "#8fa4bd", "pt-arm-r"),
      front: palette + canvas
    }));
  }

  /* ---------------- 6. Percival the Postman (walks and sends letters flying) ---------------- */
  function envelope(x, y, cls) {
    return '<g class="a pm-let ' + cls + '">' + sh([[x - 11, y - 7], [x + 11, y - 7], [x + 11, y + 7], [x - 11, y + 7]], WHITE, { w: 1.6, j: 0.4 }) +
      ln([[x - 11, y - 7], [x, y + 1], [x + 11, y - 7]], 1.3) + sh([[x + 5, y + 1], [x + 10, y + 1], [x + 10, y + 6], [x + 5, y + 6]], PINK, { noink: true }) + "</g>";
  }
  function percival() {
    seed = 67;
    var skin = "#b8b4c8", inner = "#e8bcc4";
    var coat = dot(120, 160, 2.6, YELLOW) + dot(120, 176, 2.6, YELLOW) + dot(120, 192, 2.6, YELLOW) + dot(120, 208, 2.6, YELLOW) +
      sh([[96, 134], [144, 134], [138, 152], [120, 146], [102, 152]], "#5f7ba3", { w: 1.8 });
    var satchel = ln([[150, 140], [72, 190]], 7, TAN) + ln([[150, 140], [72, 190]], 1.2) +
      sh([[64, 180], [112, 180], [114, 216], [62, 216]], TAN, { w: 2.2 }) + sh([[64, 180], [112, 180], [110, 194], [66, 194]], "#b58a54", { w: 1.8 }) + dot(88, 194, 2.6, YELLOW);
    var cap2 = '<g transform="rotate(-5 120 52)">' + sh([[98, 62], [152, 58], [162, 66], [102, 72]], "#46607f", { w: 1.8 }) +
      sh([[88, 60], [90, 42], [120, 34], [150, 42], [152, 60]], "#6f8db0") + sh([[88, 60], [152, 60], [150, 52], [90, 52]], "#46607f", { w: 1.6 }) +
      sh(ci(120, 46, 6.5, 8), YELLOW, { w: 1.5 }) + "</g>";
    var lets = envelope(94, 178, "l1") + envelope(100, 178, "l2") + envelope(106, 178, "l3");
    var raisedLetter = '<g class="a pm-hold">' + sh([[170, 100], [196, 100], [196, 120], [170, 120]], WHITE, { w: 1.7, j: 0.4 }) +
      ln([[170, 100], [183, 112], [196, 100]], 1.3) + "</g>";
    return wrap("perc", elephant({
      skin: skin, inner: inner, torsoFill: "#6f8db0", legFill: "#4f6584", shoe: "#5d4a44", torsoCostume: coat, hat: cap2, bodyClass: "pm-walk",
      back: lets,
      arms: arm("l", 86, 152, 76, 190, skin, "#6f8db0", "pm-arm-l") + arm("r", 154, 152, 176, 124, skin, "#6f8db0", "pm-arm-r", raisedLetter),
      front: satchel
    }));
  }

  /* ---------------- 7. Delphine the Dancer (pirouettes) ---------------- */
  function delphine() {
    seed = 79;
    var skin = "#d3beb0", inner = "#eec1c2";
    var tutuBack = sh(scallop(120, 212, 70, 18, 9), "#e9b2b8", { w: 2 });
    var tutu = '<g class="a dn-tutu">' + tutuBack + sh(scallop(120, 206, 60, 15, 8), "#f3ccd0", { w: 2 }) + "</g>";
    var bodice = sh([[96, 134], [144, 134], [152, 170], [120, 190], [88, 170]], "#e5a0a8", { w: 2 }) + ln([[100, 142], [120, 166], [140, 142]], 1.5, "#f6dede");
    function ballet(side, sx, mx, my, hx, hy) {
      return '<g class="a e-arm-' + side + " dn-arm-" + side + '">' + sh(cap(sx, 152, mx, my, 14), skin) + sh(cap(mx, my, hx, hy, 13), skin) + sh(ci(hx, hy, 8, 8), skin) + "</g>";
    }
    var bow = '<g class="a dn-bow">' + sh([[120, 56], [96, 40], [94, 62]], YELLOW, { w: 1.8 }) + sh([[120, 56], [144, 40], [146, 62]], YELLOW, { w: 1.8 }) + sh(ci(120, 56, 6, 7), "#f2d98d", { w: 1.8 }) + "</g>" +
      sh(ci(106, 54, 6, 8), PINK, { w: 1.4 });
    return wrap("delph", elephant({
      skin: skin, inner: inner, torsoFill: "#e5a0a8", legFill: "#efc9cc", shoe: "#e59aa4", torsoCostume: bodice, hat: bow, bodyClass: "dn-all",
      arms: ballet("l", 86, 58, 140, 38, 116) + ballet("r", 154, 182, 140, 202, 116),
      front: tutu
    }));
  }

  /* ---------- scenery: sized to the stage, regenerated on resize ---------- */
  function palm(x, y, s) {
    seed = Math.floor(x * 7) + 90;
    var fr = "", i, ang = [-150, -115, -78, -40, -8];
    var trunk = sh(cap(x, y, x + 6 * s, y - 52 * s, 7 * s), "#b99a72", { w: 1.6 });
    for (i = 0; i < ang.length; i++) {
      var a = ang[i] * Math.PI / 180, tx = x + 6 * s + Math.cos(a) * 34 * s, ty = y - 52 * s + Math.sin(a) * 26 * s;
      var nx = -Math.sin(a) * 6 * s, ny = Math.cos(a) * 6 * s;
      fr += sh([[x + 6 * s, y - 52 * s], [(x + 6 * s + tx) / 2 + nx, (y - 52 * s + ty) / 2 + ny + 4 * s], [tx, ty], [(x + 6 * s + tx) / 2 - nx, (y - 52 * s + ty) / 2 - ny + 4 * s]], i % 2 ? "#8fae7c" : "#9fba86", { w: 1.6, j: 0.5 });
    }
    return trunk + fr;
  }
  function house(x, y, s, wall, roof, tower) {
    seed = Math.floor(x * 3) + 5;
    var w = 30 * s, h = 22 * s;
    var out = sh([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], wall, { w: 1.6, j: 0.5 });
    out += sh([[x - 3 * s, y - h], [x + w / 2, y - h - 16 * s], [x + w + 3 * s, y - h]], roof, { w: 1.6, j: 0.5 });
    out += sh([[x + 5 * s, y - h + 5 * s], [x + 12 * s, y - h + 5 * s], [x + 12 * s, y - h + 12 * s], [x + 5 * s, y - h + 12 * s]], "#a8cde0", { w: 1.2, j: 0.3 });
    out += sh([[x + 18 * s, y], [x + 25 * s, y], [x + 25 * s, y - 11 * s], [x + 18 * s, y - 11 * s]], "#b98b5e", { w: 1.2, j: 0.3 });
    if (tower) out += sh([[x + w, y - h + 2 * s], [x + w + 12 * s, y - h + 2 * s], [x + w + 12 * s, y - h - 26 * s], [x + w, y - h - 26 * s]], wall, { w: 1.5, j: 0.4 }) +
      sh([[x + w - 2 * s, y - h - 26 * s], [x + w + 6 * s, y - h - 40 * s], [x + w + 14 * s, y - h - 26 * s]], roof, { w: 1.5, j: 0.4 });
    return out;
  }
  function hillPts(W, base, amp, ph, n) {
    var pts = [[-20, base + amp * 4]], i;
    for (i = 0; i <= n; i++) pts.push([-20 + (W + 40) * i / n, base - Math.sin(i / n * Math.PI * 2 * 0.9 + ph) * amp - amp]);
    pts.push([W + 20, base + amp * 4]);
    return pts;
  }
  function scene(W, H) {
    var u = Math.min(W, H) / 400, hz = H * 0.68, out = "", i;
    seed = 3;
    /* sun */
    out += sh(ci(W * 0.82, H * 0.13, 24 * u + 8, 12), "#f4d77f", { w: 1.8 });
    /* far hill with the little town */
    out += sh(hillPts(W, hz - 70 * u, 14 * u, 0.6, 7), "#c3d3a8", { w: 1.8, j: 1.4 });
    var hx = W * 0.06, k = 0;
    var cols = ["#f3e3c3", "#f1d8c4", "#efe6cf"], roofs = [ROOF, "#bf5f4c", "#d3795d"];
    while (hx < W - 40 * u && k < 7) {
      out += house(hx, hz - 74 * u + (k % 2) * 7 * u, 1 * u * (0.9 + (k % 3) * 0.1), cols[k % 3], roofs[k % 3], k === 3);
      hx += 56 * u + (k % 2) * 6 * u; k++;
    }
    /* mid hill with palms */
    out += sh(hillPts(W, hz - 22 * u, 16 * u, 2.2, 7), "#a9c48f", { w: 1.8, j: 1.4 });
    out += palm(W * 0.12, hz - 26 * u, 0.9 * u) + palm(W * 0.9, hz - 30 * u, 1.05 * u) + palm(W * 0.78, hz - 22 * u, 0.7 * u);
    /* tea table, left on the grass */
    var tx = W * 0.08, ty = hz + 26 * u;
    out += ln([[tx + 16 * u, ty], [tx + 16 * u, ty + 30 * u]], 3 * u + 1) + ln([[tx + 6 * u, ty + 30 * u], [tx + 26 * u, ty + 30 * u]], 2.5) +
      sh(scallop(tx + 16 * u, ty, 24 * u, 6 * u, 7), PINK, { w: 1.6, j: 0.5 }) +
      sh([[tx + 10 * u, ty - 2], [tx + 22 * u, ty - 2], [tx + 20 * u, ty - 14 * u], [tx + 12 * u, ty - 14 * u]], WHITE, { w: 1.4, j: 0.3 }) +
      ln([[tx + 22 * u, ty - 9 * u], [tx + 28 * u, ty - 12 * u]], 1.8) + sh(ci(tx + 2 * u, ty - 5 * u, 4 * u, 7), WHITE, { w: 1.3, j: 0.3 });
    /* grass */
    out += sh([[-20, hz], [W * 0.25, hz - 5 * u], [W * 0.55, hz + 2 * u], [W * 0.8, hz - 4 * u], [W + 20, hz], [W + 20, H + 20], [-20, H + 20]], "#9fbb86", { w: 2.2, j: 1.6 });
    for (i = 0; i < 26; i++) {
      var fx = (i * 83 % 100) / 100 * W, fy = hz + 14 * u + ((i * 37) % 100) / 100 * (H - hz - 20 * u);
      out += dot(f(fx), f(fy), 2.6 * u + 0.6, ["#f3e9d6", PINK, YELLOW, "#c9b2d6"][i % 4]);
      if (i % 3 === 0) out += ln([[fx - 3 * u, fy + 6 * u], [fx, fy + 1], [fx + 3 * u, fy + 6 * u]], 1.3, "#6f8f5c");
    }
    return '<svg class="bk-scene-svg" viewBox="0 0 ' + f(W) + " " + f(H) + '" aria-hidden="true">' + out + "</svg>";
  }
  function cloud() {
    seed = 8;
    return '<svg viewBox="0 0 120 50" aria-hidden="true">' + sh([[8, 38], [14, 24], [30, 20], [40, 8], [62, 6], [76, 16], [96, 16], [110, 28], [108, 40], [60, 44]], WHITE, { w: 1.8, j: 0.8 }) + "</svg>";
  }
  function balloon() {
    seed = 9;
    return '<svg viewBox="0 0 70 100" aria-hidden="true">' +
      ln([[22, 74], [28, 88]], 1.4) + ln([[48, 74], [42, 88]], 1.4) +
      sh([[35, 4], [14, 14], [6, 34], [14, 56], [26, 72], [44, 72], [56, 56], [64, 34], [56, 14]], CREAM, { w: 1.8, j: 0.5 }) +
      sh([[35, 4], [26, 8], [22, 34], [28, 72], [35, 72], [34, 34]], PINK, { w: 1.4, j: 0.3 }) +
      sh([[35, 4], [44, 8], [48, 34], [42, 72], [35, 72], [36, 34]], SKY, { w: 1.4, j: 0.3 }) +
      sh([[26, 86], [44, 86], [44, 98], [26, 98]], "#b98b5e", { w: 1.8, j: 0.4 }) + "</svg>";
  }
  function cover(id) { /* tiny static version for the menu card */
    return ORDER_SVG(id);
  }
  function ORDER_SVG(id) { return PALS[id].draw(); }

  var ORDER = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var PALS = {
    C4: { key: "clem", name: "Clementine", does: "juggles buns", color: "#e5a8a6", draw: clementine },
    D4: { key: "odo", name: "Captain Odo", does: "sprays the fountain", color: "#a8cde0", draw: odo },
    E4: { key: "tilly", name: "Tilly", does: "waters the flowers", color: "#b9d1a0", draw: tilly },
    F4: { key: "barn", name: "Barnaby", does: "marches and drums", color: "#e8c06a", draw: barnaby },
    G4: { key: "marg", name: "Marguerite", does: "paints a picture", color: "#c3b4d8", draw: marguerite },
    A4: { key: "perc", name: "Percival", does: "delivers letters", color: "#9fb4d4", draw: percival },
    B4: { key: "delph", name: "Delphine", does: "pirouettes", color: "#efbac0", draw: delphine }
  };
  window.BookArt = { ORDER: ORDER, PALS: PALS, svg: cover, scene: scene, cloud: cloud, balloon: balloon };
})();
