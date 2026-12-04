/* Kira Kira Crew: seven original chibi anime heroes, drawn in code.
   Look: clean bold ink outlines, flat cel shading (one hard shadow tone + one highlight),
   huge sparkly eyes, spiky hair with a shine band. No filters or blurs (cheap on iPhone).
   viewBox 240 x 280, feet on y = 248. Moving parts are <g class="a ..."> pivoted with
   transform-box: fill-box in css/anime.css. */
(function () {
  "use strict";
  var INK = "#1d1030";
  var SKIN = "#ffe4d2", SKIN_SH = "#f7bfa8";
  function f(n) { return Math.round(n * 10) / 10; }
  /* straight-edged polygon (spiky hair, flames) */
  function poly(pts) { return "M" + pts.map(function (p) { return f(p[0]) + " " + f(p[1]); }).join("L") + "Z"; }
  /* smooth closed curve (faces, clothes) */
  function smooth(pts) {
    var n = pts.length, d = "M" + f(pts[0][0]) + " " + f(pts[0][1]), i;
    for (i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += "C" + f(p1[0] + (p2[0] - p0[0]) / 6) + " " + f(p1[1] + (p2[1] - p0[1]) / 6) + " " + f(p2[0] - (p3[0] - p1[0]) / 6) + " " + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + f(p2[0]) + " " + f(p2[1]);
    }
    return d + "Z";
  }
  function sh(d, fill, w) { return '<path d="' + d + '" fill="' + fill + '"' + (w === 0 ? "" : ' stroke="' + INK + '" stroke-width="' + (w || 3.2) + '" stroke-linejoin="round"') + "/>"; }
  function tone(d, fill, op) { return '<path d="' + d + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : "") + "/>"; }
  function ln(d, w, c, extra) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + "/>"; }
  function ell(cx, cy, rx, ry, fill, w) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (w === 0 ? "" : ' stroke="' + INK + '" stroke-width="' + (w || 3) + '"') + "/>"; }
  function cap(x1, y1, x2, y2, w) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= L; dy /= L;
    var px = -dy * w / 2, py = dx * w / 2, ex = dx * w / 2, ey = dy * w / 2;
    return smooth([[x1 - ex, y1 - ey], [x1 + px, y1 + py], [x2 + px, y2 + py], [x2 + ex, y2 + ey], [x2 - px, y2 - py], [x1 - px, y1 - py]]);
  }
  function star(cx, cy, r, r2, n) {
    var pts = [], i, k = n || 5;
    for (i = 0; i < k * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / k, rr = i % 2 ? r2 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return poly(pts);
  }
  function sparkle(cx, cy, r) { /* 4-point anime glint */
    var q = r * 0.22;
    return "M" + cx + " " + (cy - r) + "Q" + (cx + q) + " " + (cy - q) + " " + (cx + r) + " " + cy + "Q" + (cx + q) + " " + (cy + q) + " " + cx + " " + (cy + r) +
      "Q" + (cx - q) + " " + (cy + q) + " " + (cx - r) + " " + cy + "Q" + (cx - q) + " " + (cy - q) + " " + cx + " " + (cy - r) + "Z";
  }
  function heart(cx, cy, s) {
    return "M" + cx + " " + (cy + s) + "C" + (cx - s * 1.6) + " " + (cy - s * 0.2) + " " + (cx - s * 0.8) + " " + (cy - s * 1.4) + " " + cx + " " + (cy - s * 0.5) +
      "C" + (cx + s * 0.8) + " " + (cy - s * 1.4) + " " + (cx + s * 1.6) + " " + (cy - s * 0.2) + " " + cx + " " + (cy + s) + "Z";
  }
  function mirror(pts) { return pts.map(function (p) { return [240 - p[0], p[1]]; }); }

  /* ---------- face ---------- */
  var FACE = [[66, 96], [70, 64], [92, 42], [120, 36], [148, 42], [170, 64], [174, 96], [166, 124], [146, 144], [120, 152], [94, 144], [74, 124]];
  function eye(cx, cy, iris, dark, side) {
    var o = side < 0 ? -1 : 1;
    var lash = "M" + (cx - 17 * o) + " " + (cy - 7) + "Q" + (cx - 4 * o) + " " + (cy - 25) + " " + (cx + 16 * o) + " " + (cy - 12) + "L" + (cx + 21 * o) + " " + (cy - 16);
    return '<g class="a an-eye">' +
      ell(cx, cy, 15, 18.5, "#fff", 2.2) +
      ell(cx, cy + 2, 11.5, 15.5, iris, 0) +
      tone("M" + (cx - 11.5) + " " + (cy - 2) + "A11.5 15.5 0 0 1 " + (cx + 11.5) + " " + (cy - 2) + "Z", dark) +
      ell(cx, cy + 3, 5.5, 8.5, INK, 0) +
      ell(cx - 4 * o, cy - 6, 4.6, 5.6, "#fff", 0) + ell(cx + 5 * o, cy + 8, 2.3, 2.3, "#fff", 0) +
      tone("M" + (cx - 9) + " " + (cy + 10) + "Q" + cx + " " + (cy + 17) + " " + (cx + 9) + " " + (cy + 10) + "Q" + cx + " " + (cy + 14) + " " + (cx - 9) + " " + (cy + 10) + "Z", "#fff", 0.55) +
      ln(lash, 4.6) + ln("M" + (cx - 9) + " " + (cy + 19) + "L" + (cx + 7) + " " + (cy + 18), 1.8) +
      "</g>" +
      '<g class="a an-stareye">' + tone(star(cx, cy + 2, 15, 7), "#ffd23f") + '<path d="' + star(cx, cy + 2, 15, 7) + '" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' + tone(sparkle(cx - 3, cy - 3, 5), "#fff") + "</g>";
  }
  function face(o) {
    var out = sh(smooth(FACE), SKIN) +
      tone(smooth([[72, 86], [96, 70], [120, 74], [144, 70], [168, 86], [168, 70], [120, 54], [72, 70]]), SKIN_SH) +
      eye(97, 106, o.iris, o.irisDark, -1) + eye(143, 106, o.iris, o.irisDark, 1) +
      ln("M86 84 Q96 79 106 83", 2.6, o.brow || INK) + ln("M134 83 Q144 79 154 84", 2.6, o.brow || INK) +
      ln("M78 124 l5 -6 M85 125 l5 -6 M92 126 l5 -6", 2, "#ff7aa2") + ln("M143 126 l5 -6 M150 125 l5 -6 M157 124 l5 -6", 2, "#ff7aa2") +
      '<g class="an-smile">' + ln("M111 131 Q116 136 120 131 Q124 136 129 131", 2.4) + "</g>" +
      '<g class="a an-mouth">' + sh("M110 129 Q120 127 130 129 Q129 142 120 143 Q111 142 110 129Z", "#b3264a", 2.2) + tone("M114 138 Q120 134 126 138 Q120 143 114 138Z", "#ff8fa8") + "</g>";
    return out;
  }
  function shine(d) { return ln(d, 5, "#fff", ' opacity=".55" stroke-dasharray="10 5 3 5"'); }

  /* ---------- body ---------- */
  function body(o) {
    var legs = '<g class="a an-legL">' + sh(cap(108, 222, 106, 240, 15), o.leg || SKIN) + sh(smooth([[92, 244], [104, 236], [118, 240], [118, 250], [94, 251]]), o.shoe) + "</g>" +
      '<g class="a an-legR">' + sh(cap(132, 222, 134, 240, 15), o.leg || SKIN) + sh(smooth([[122, 240], [136, 236], [148, 244], [146, 251], [122, 250]]), o.shoe) + "</g>";
    var torso = sh(smooth([[100, 156], [140, 156], [152, 186], [156, 226], [120, 232], [84, 226], [88, 186]]), o.top) +
      tone(smooth([[134, 160], [146, 186], [150, 224], [136, 228], [140, 190]]), o.topDark) + (o.topExtra || "");
    function arm(side, hx, hy, cls, extra) {
      var sx = side === "l" ? 98 : 142;
      return '<g class="a an-arm-' + side + " " + (cls || "") + '">' + sh(cap(sx, 166, hx, hy, 15), o.sleeve || o.top) + sh(smooth([[hx - 8, hy], [hx, hy - 8], [hx + 8, hy], [hx, hy + 8]]), SKIN, 2.6) + (extra || "") + "</g>";
    }
    return { legs: legs, torso: torso, armL: arm("l", o.lx || 78, o.ly || 196, o.lcls, o.lextra), armR: arm("r", o.rx || 162, o.ry || 196, o.rcls, o.rextra) };
  }
  function wrap(key, color, inner) {
    return '<svg class="an-svg ' + key + '" viewBox="0 0 240 280" aria-hidden="true" focusable="false">' +
      '<ellipse class="an-shadow" cx="120" cy="252" rx="58" ry="8" fill="' + INK + '" opacity=".35"/>' +
      '<g class="a an-all">' + inner + "</g></svg>";
  }
  function build(o) {
    var b = body(o);
    return wrap(o.key, o.color,
      (o.back || "") + b.legs + b.torso + (o.neck || "") + b.armL + b.armR +
      '<g class="a an-head">' + (o.hairBack || "") + face(o) + (o.hairFront || "") + (o.hat || "") + "</g>" + (o.front || ""));
  }

  /* 1. Hibana (C): twin-tails, star wand */
  function hibana() {
    var hair = "#e8344e", hairSh = "#b01d3a";
    var tailL = [[78, 60], [52, 70], [32, 104], [30, 146], [40, 178], [50, 150], [56, 118], [70, 92]];
    var back = '<g class="a hb-tailL">' + sh(smooth(tailL), hair) + tone(smooth([[60, 90], [44, 120], [42, 160], [50, 140], [58, 110]]), hairSh) + "</g>" +
      '<g class="a hb-tailR">' + sh(smooth(mirror(tailL)), hair) + tone(smooth(mirror([[60, 90], [44, 120], [42, 160], [50, 140], [58, 110]])), hairSh) + "</g>";
    var bangs = [[64, 104], [64, 66], [84, 42], [120, 32], [156, 42], [176, 66], [176, 104], [166, 84], [158, 96], [148, 70], [136, 90], [124, 64], [112, 90], [100, 68], [88, 94], [78, 80], [72, 104]];
    var front = sh(poly(bangs), hair) + tone(poly([[148, 70], [156, 42], [176, 66], [176, 104], [166, 84], [158, 96]]), hairSh) + shine("M84 52 Q120 34 156 52") +
      sh(star(70, 60, 9, 4), "#ffd23f", 2.2) + sh(star(170, 60, 9, 4), "#ffd23f", 2.2);
    var wand = '<g class="a hb-wand">' + ln("M162 196 L186 150", 5, INK) + ln("M162 196 L186 150", 2.6, "#ffe9a8") + sh(star(188, 144, 16, 7), "#ffd23f", 2.6) + tone(sparkle(183, 139, 4), "#fff") +
      '<g class="a hb-glint">' + tone(sparkle(206, 128, 7), "#fff") + tone(sparkle(170, 124, 5), "#ffe066") + "</g></g>";
    var top = tone(star(120, 196, 10, 4.5), "#fff");
    return build({ key: "hib", iris: "#ff4f78", irisDark: "#9e1438", top: "#ff4466", topDark: "#c8203f", topExtra: top, sleeve: "#ff4466", shoe: "#ffffff",
      leg: "#ffe4d2", back: back, hairFront: front, rx: 162, ry: 196, rcls: "hb-arm", rextra: wand, lx: 80, ly: 188 });
  }
  /* 2. Kazeo (D): spiky hair, headband, punches */
  function kazeo() {
    var hair = "#ff8a1f", hairSh = "#d05a00";
    var spikes = [[58, 108], [52, 70], [36, 56], [70, 48], [74, 24], [102, 36], [118, 8], [134, 34], [166, 22], [164, 48], [198, 52], [178, 72], [182, 108], [168, 86], [158, 98], [148, 74], [136, 94], [122, 70], [108, 94], [96, 72], [84, 98], [74, 82], [68, 104]];
    var front = sh(poly(spikes), hair) + tone(poly([[148, 74], [164, 48], [198, 52], [178, 72], [182, 108], [168, 86], [158, 98]]), hairSh) + shine("M80 50 Q120 30 160 50") +
      sh(smooth([[66, 82], [120, 70], [174, 82], [174, 92], [120, 80], [66, 92]]), "#d62839", 2.6) + sh("M112 74 L128 74 L128 86 L112 86Z", "#e6e6f0", 2);
    var tails = '<g class="a kz-band">' + sh(poly([[172, 84], [212, 70], [206, 84], [222, 92], [176, 92]]), "#d62839", 2.6) + "</g>";
    var fistL = sh(smooth([[66, 190], [78, 182], [90, 190], [84, 202], [70, 202]]), SKIN, 2.6);
    var scarf = sh(smooth([[96, 152], [144, 152], [148, 166], [120, 172], [92, 166]]), "#2f80ff", 2.6);
    return build({ key: "kaz", iris: "#ff9d2e", irisDark: "#a84b00", top: "#2b2f6b", topDark: "#171a45", sleeve: "#ff8a1f", shoe: "#d62839", leg: "#2b2f6b",
      back: tails, hairFront: front, neck: scarf, lx: 78, ly: 192, rx: 166, ry: 176, lcls: "kz-punchL", rcls: "kz-punchR", lextra: fistL });
  }
  /* 3. Nekomi (E): cat ears + tail + bell */
  function nekomi() {
    var hair = "#ffcf33", hairSh = "#e0a100";
    var ears = '<g class="a nk-earL">' + sh(poly([[70, 62], [74, 18], [104, 46]]), hair) + tone(poly([[78, 52], [79, 30], [96, 47]]), "#ff9ab8") + "</g>" +
      '<g class="a nk-earR">' + sh(poly([[170, 62], [166, 18], [136, 46]]), hair) + tone(poly([[162, 52], [161, 30], [144, 47]]), "#ff9ab8") + "</g>";
    var backHair = sh(smooth([[62, 100], [60, 60], [120, 34], [180, 60], [178, 100], [182, 140], [160, 146], [80, 146], [58, 140]]), hair) + tone(smooth([[160, 100], [178, 100], [182, 140], [162, 144]]), hairSh);
    var bangs = [[66, 100], [68, 64], [92, 42], [120, 36], [148, 42], [172, 64], [174, 100], [164, 80], [154, 92], [144, 70], [132, 88], [120, 66], [108, 88], [96, 70], [86, 92], [76, 80]];
    var front = sh(poly(bangs), hair) + tone(poly([[144, 70], [148, 42], [172, 64], [174, 100], [164, 80], [154, 92]]), hairSh) + shine("M86 52 Q120 36 154 52");
    var tail = '<g class="a nk-tail">' + sh("M150 214 C186 214 196 176 186 150 C182 140 196 132 202 146 C214 180 198 228 150 228Z", hair) + "</g>";
    var bell = sh(smooth([[100, 154], [140, 154], [140, 162], [100, 162]]), "#ff4f9a", 2.4) + '<g class="a nk-bell">' + ell(120, 168, 7, 7, "#ffd23f", 2.4) + ln("M116 170 L124 170", 1.6) + "</g>";
    var pawL = sh(smooth([[78, 150], [90, 144], [98, 152], [90, 162], [78, 160]]), "#fff", 2.6);
    return build({ key: "nek", iris: "#38c172", irisDark: "#146b3a", top: "#fff2a8", topDark: "#f2cf52", sleeve: "#fff2a8", shoe: "#ff4f9a", leg: "#ffe4d2",
      back: tail, hairBack: ears + backHair, hairFront: front, neck: bell, lx: 86, ly: 152, lcls: "nk-paw", lextra: pawL, rx: 160, ry: 198 });
  }
  /* 4. Haruba (F): leaf sprite, orbiting leaves */
  function haruba() {
    var hair = "#33c46b", hairSh = "#168a44";
    var sprout = '<g class="a hr-sprout">' + ln("M120 34 L120 14", 3.4) + sh("M120 16 C104 2 90 10 92 18 C100 24 112 22 120 16Z", "#7ee36b", 2.4) + sh("M120 14 C136 -2 152 6 150 14 C142 22 128 20 120 14Z", "#7ee36b", 2.4) + "</g>";
    var bangs = [[64, 104], [62, 62], [88, 38], [120, 32], [152, 38], [178, 62], [176, 104], [168, 78], [158, 92], [150, 64], [138, 88], [126, 60], [114, 88], [102, 62], [90, 92], [80, 72], [72, 100]];
    var front = sh(poly(bangs), hair) + tone(poly([[150, 64], [152, 38], [178, 62], [176, 104], [168, 78], [158, 92]]), hairSh) + shine("M84 50 Q120 32 156 50");
    function leaf(x, y, r) { return '<g transform="rotate(' + r + " " + x + " " + y + ')">' + sh("M" + (x - 12) + " " + y + " Q" + x + " " + (y - 12) + " " + (x + 12) + " " + y + " Q" + x + " " + (y + 12) + " " + (x - 12) + " " + y + "Z", "#7ee36b", 2.2) + ln("M" + (x - 10) + " " + y + " L" + (x + 10) + " " + y, 1.4) + "</g>"; }
    var orbit = '<g class="a hr-orbit">' + '<circle cx="120" cy="150" r="104" fill="none" stroke="none"/>' + leaf(20, 150, 30) + leaf(206, 98, -40) + leaf(176, 238, 60) + leaf(64, 64, -20) + "</g>";
    var cape = sh(smooth([[96, 156], [144, 156], [170, 214], [120, 222], [70, 214]]), "#2aa35a", 3) + tone(smooth([[134, 160], [166, 212], [146, 216], [138, 180]]), "#167a3e");
    return build({ key: "har", iris: "#26b35a", irisDark: "#0b5c2b", top: "#e8ffd9", topDark: "#b6e6a0", sleeve: "#e8ffd9", shoe: "#8a5a2b", leg: "#ffe4d2",
      back: orbit + cape, hairFront: front, hat: sprout, lx: 76, ly: 190, rx: 164, ry: 190 });
  }
  /* 5. Tatsumi (G): dragon hoodie, wings */
  function tatsumi() {
    var hood = "#2f8dff", hoodSh = "#1559c4";
    var wing = [[96, 172], [52, 120], [16, 128], [30, 150], [14, 168], [40, 176], [34, 198], [70, 192]];
    var wings = '<g class="a tz-wingL">' + sh(poly(wing), "#7cc0ff") + tone(poly([[96, 172], [52, 120], [40, 150], [70, 192]]), "#4f9de8") + "</g>" +
      '<g class="a tz-wingR">' + sh(poly(mirror(wing)), "#7cc0ff") + tone(poly(mirror([[96, 172], [52, 120], [40, 150], [70, 192]])), "#4f9de8") + "</g>";
    var tail = '<g class="a tz-tail">' + sh("M146 220 C176 226 196 214 206 196 L222 204 L212 184 C200 206 178 236 146 234Z", hood) + "</g>";
    var hoodBack = sh(smooth([[54, 110], [56, 56], [120, 22], [184, 56], [186, 110], [176, 150], [64, 150]]), hood) + tone(smooth([[160, 60], [184, 56], [186, 110], [176, 148], [164, 120]]), hoodSh);
    var horns = sh(poly([[74, 44], [62, 10], [92, 34]]), "#fff6c8", 2.6) + sh(poly([[166, 44], [178, 10], [148, 34]]), "#fff6c8", 2.6);
    var hairFront = sh(poly([[70, 98], [72, 64], [96, 50], [120, 46], [144, 50], [168, 64], [170, 98], [158, 78], [146, 90], [134, 70], [120, 86], [106, 70], [94, 90], [82, 78]]), "#3b2b5a") + shine("M92 58 Q120 46 148 58");
    var hoodRim = ln("M62 104 Q64 46 120 38 Q176 46 178 104", 7, hood) + ln("M58 104 Q60 40 120 32 Q180 40 182 104", 2.6) +
      sh(poly([[96, 40], [102, 50], [108, 40]]), "#fff", 2) + sh(poly([[132, 40], [138, 50], [144, 40]]), "#fff", 2);
    return build({ key: "tat", iris: "#2fa8ff", irisDark: "#0b4f9c", top: hood, topDark: hoodSh, topExtra: sh(smooth([[106, 180], [134, 180], [138, 214], [102, 214]]), "#fff6c8", 2.4), sleeve: hood, shoe: "#fff6c8", leg: hood,
      back: wings + tail, hairBack: hoodBack + horns, hairFront: hairFront + hoodRim, lx: 76, ly: 186, rx: 164, ry: 186 });
  }
  /* 6. Utako (A): idol, side ponytail, mic, hearts */
  function utako() {
    var hair = "#b79cff", hairSh = "#7f5fe0";
    var pony = '<g class="a ut-pony">' + sh(smooth([[164, 56], [196, 50], [214, 86], [212, 140], [196, 182], [200, 136], [190, 96], [172, 78]]), hair) + tone(smooth([[198, 90], [206, 120], [200, 160], [196, 120]]), hairSh) + "</g>";
    var backHair = sh(smooth([[62, 100], [62, 58], [120, 32], [178, 58], [178, 100], [172, 150], [68, 150]]), hair);
    var bangs = [[64, 102], [66, 62], [92, 40], [120, 34], [148, 40], [174, 62], [176, 102], [164, 76], [156, 90], [142, 64], [130, 86], [118, 60], [106, 86], [94, 64], [84, 92], [74, 78]];
    var front = sh(poly(bangs), hair) + tone(poly([[142, 64], [148, 40], [174, 62], [176, 102], [164, 76], [156, 90]]), hairSh) + shine("M86 50 Q120 34 154 50") +
      '<g class="a ut-bow">' + sh("M164 44 L186 30 L190 56Z", "#ff4f9a", 2.6) + sh("M164 44 L150 22 L142 48Z", "#ff4f9a", 2.6) + ell(164, 44, 6, 6, "#ff8fc4", 2.4) + "</g>";
    var mic = '<g class="a ut-mic">' + ln("M162 200 L168 168", 6, INK) + ln("M162 200 L168 168", 3, "#c9c9de") + ell(169, 160, 10, 10, "#4a4a6a", 2.6) + tone(sparkle(165, 156, 3.5), "#fff") + "</g>";
    var notes = '<g class="a ut-hearts">' + sh(heart(196, 120, 9), "#ff4f9a", 2.2) + sh(heart(40, 140, 7), "#ffd23f", 2.2) + ln("M206 160 L206 140 L216 136", 3) + ell(202, 161, 5, 4, INK, 0) + "</g>";
    var skirt = sh(smooth([[86, 200], [154, 200], [172, 230], [120, 236], [68, 230]]), "#ff4f9a", 3) + ln("M90 214 L150 214", 2, "#fff");
    return build({ key: "uta", iris: "#9b6bff", irisDark: "#4b1fa8", top: "#ffffff", topDark: "#e2d6ff", topExtra: skirt, sleeve: "#ffffff", shoe: "#ff4f9a", leg: "#ffe4d2",
      back: pony + notes, hairBack: backHair, hairFront: front, rx: 164, ry: 198, rcls: "ut-arm", rextra: mic, lx: 74, ly: 168, lcls: "ut-wave" });
  }
  /* 7. Kirabo (B): robot kid, visor, antenna, jet boots */
  function kirabo() {
    var helm = sh(smooth([[58, 104], [60, 52], [120, 26], [180, 52], [182, 104], [176, 150], [64, 150]]), "#d9d4ff") + tone(smooth([[156, 54], [180, 52], [182, 104], [176, 148], [160, 120]]), "#a79fe6");
    var antenna = '<g class="a kb-ant">' + ln("M120 28 L120 8", 3.4) + "</g>" + '<g class="a kb-bulb">' + ell(120, 6, 7, 7, "#ff4fd8", 2.6) + tone(sparkle(118, 4, 3), "#fff") + "</g>";
    var brim = sh(smooth([[64, 86], [92, 72], [120, 68], [148, 72], [176, 86], [176, 64], [150, 44], [120, 36], [90, 44], [64, 64]]), "#d9d4ff") +
      tone(smooth([[150, 50], [176, 66], [176, 84], [156, 74]]), "#a79fe6") + sh(smooth([[96, 56], [144, 56], [146, 66], [94, 66]]), "#3a1f7a", 2.4) +
      tone(smooth([[100, 58], [116, 58], [112, 63], [99, 63]]), "#7cf2ff") + ell(80, 72, 3, 3, "#8418c4", 0) + ell(160, 72, 3, 3, "#8418c4", 0) + shine("M84 50 Q120 32 156 50");
    var earL = sh(smooth([[54, 92], [64, 86], [64, 124], [54, 118]]), "#c03cff", 2.6), earR = sh(smooth(mirror([[54, 92], [64, 86], [64, 124], [54, 118]])), "#c03cff", 2.6);
    var flames = '<g class="a kb-flameL">' + sh(poly([[96, 252], [104, 272], [112, 252]]), "#ffd23f", 2) + tone(poly([[100, 252], [104, 264], [108, 252]]), "#ff5a1f") + "</g>" +
      '<g class="a kb-flameR">' + sh(poly([[128, 252], [136, 272], [144, 252]]), "#ffd23f", 2) + tone(poly([[132, 252], [136, 264], [140, 252]]), "#ff5a1f") + "</g>";
    var chest = sh(smooth([[108, 180], [132, 180], [132, 200], [108, 200]]), "#3a1f7a", 2.2) + '<g class="a kb-core">' + tone(star(120, 190, 7, 3), "#ff4fd8") + "</g>";
    return build({ key: "kir", iris: "#ff4fd8", irisDark: "#8a0f78", top: "#c03cff", topDark: "#8418c4", topExtra: chest, sleeve: "#d9d4ff", shoe: "#8418c4", leg: "#d9d4ff",
      back: flames, hairBack: helm + earL + earR + antenna, hairFront: brim, lx: 74, ly: 186, rx: 166, ry: 186 });
  }

  var ORDER = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var PALS = {
    C4: { key: "hib", name: "Hibana", color: "#ff3b5c", draw: hibana },
    D4: { key: "kaz", name: "Kazeo", color: "#ff8a1f", draw: kazeo },
    E4: { key: "nek", name: "Nekomi", color: "#ffd23f", draw: nekomi },
    F4: { key: "har", name: "Haruba", color: "#33d17a", draw: haruba },
    G4: { key: "tat", name: "Tatsumi", color: "#2fa8ff", draw: tatsumi },
    A4: { key: "uta", name: "Utako", color: "#9b6bff", draw: utako },
    B4: { key: "kir", name: "Kirabo", color: "#e040fb", draw: kirabo }
  };
  window.AnimeArt = { ORDER: ORDER, PALS: PALS, svg: function (id) { return PALS[id].draw(); } };
})();
