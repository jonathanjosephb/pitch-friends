/* Glow Gang — seven original neon line-art characters, drawn in code (SVG strokes only,
   no filters, no images, no audio). Glow = the same outline stacked at four widths.
   Every moving part is a <g class="a ..."> whose pivot is set with transform-box: fill-box
   in css/glow.css. viewBox 240 x 280, feet on y = 250. */
(function () {
  "use strict";
  var BG = "#0a0620";

  function L(color, shapes, w) {
    w = w || 4;
    return '<g class="nl" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<g stroke="' + color + '" stroke-width="' + (w * 4) + '" opacity=".13">' + shapes + "</g>" +
      '<g stroke="' + color + '" stroke-width="' + (w * 2.2) + '" opacity=".28">' + shapes + "</g>" +
      '<g stroke="' + color + '" stroke-width="' + w + '">' + shapes + "</g>" +
      '<g stroke="#fff" stroke-width="' + (w * 0.32) + '" opacity=".85">' + shapes + "</g></g>";
  }
  function S(shapes) { return '<g fill="' + BG + '" stroke="none">' + shapes + "</g>"; }
  function P(d) { return '<path d="' + d + '"/>'; }
  function C(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  function E(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>'; }
  function R(x, y, w, h, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '"/>'; }

  function eye(cx, cy, r, c) {
    return '<g class="a blink">' + L(c, C(cx, cy, r), 3) +
      '<g class="a pupil"><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.46).toFixed(1) + '" fill="' + c + '"/>' +
      '<circle cx="' + (cx - r * 0.12).toFixed(1) + '" cy="' + (cy - r * 0.15).toFixed(1) + '" r="' + (r * 0.16).toFixed(1) + '" fill="#fff"/></g></g>';
  }
  function mouth(cx, cy, w, c) {
    var h = w * 0.42, x1 = cx - w / 2, x2 = cx + w / 2;
    var open = "M" + x1 + " " + cy + " Q" + cx + " " + (cy + h * 2.1) + " " + x2 + " " + cy + " Z";
    return '<g class="m-smile">' + L(c, P("M" + x1 + " " + cy + " Q" + cx + " " + (cy + h) + " " + x2 + " " + cy), 3.4) + "</g>" +
      '<g class="a m-open"><path d="' + open + '" fill="' + c + '" fill-opacity=".4"/>' + L(c, P(open), 3.4) + "</g>";
  }
  function wrap(cls, color, inner) {
    return '<svg class="gl-svg ' + cls + '" viewBox="0 0 240 280" aria-hidden="true" focusable="false">' +
      '<g class="gl-floor">' + L(color, E(120, 254, 62, 8), 2.4) + "</g>" + inner + "</svg>";
  }
  function line(c, d, w) { return L(c, P(d), w || 4); }

  /* ---------------- 1. Disco: a disco ball that does the disco ---------------- */
  function disco() {
    var c = "#ff2d95", a = "#19e3ff", y = "#ffe14a", i, beams = "", ang, x1, y1, x2, y2;
    for (i = 0; i < 8; i++) {
      ang = (i * 45 + 22.5) * Math.PI / 180;
      x1 = 120 + Math.cos(ang) * 80; y1 = 140 + Math.sin(ang) * 80;
      x2 = 120 + Math.cos(ang) * 108; y2 = 140 + Math.sin(ang) * 108;
      beams += P("M" + x1.toFixed(1) + " " + y1.toFixed(1) + " L" + x2.toFixed(1) + " " + y2.toFixed(1));
    }
    var ball = C(120, 140, 62);
    var grid = E(120, 140, 22, 62) + E(120, 140, 44, 62) +
      P("M67 108 Q120 120 173 108") + P("M58 140 Q120 152 182 140") + P("M67 172 Q120 184 173 172");
    return wrap("disco", c,
      '<g class="a dc-beams">' + L(a, beams, 2.6) + "</g>" +
      '<g class="a dc-all">' +
        '<g class="a dc-leg-l">' + line(c, "M106 198 L98 226 L82 244 M82 244 L66 246") + "</g>" +
        '<g class="a dc-leg-r">' + line(c, "M134 198 L142 226 L158 244 M158 244 L174 246") + "</g>" +
        '<g class="a dc-arm-l">' + line(a, "M62 152 L44 176 L68 190") + "</g>" +
        '<g class="a dc-arm-r">' + line(a, "M178 150 L204 112 L196 80 M196 80 L190 64") + "</g>" +
        S(ball) + L(c, ball) + L(c, grid, 2.2) +
        '<g class="a dc-sp s1">' + L(y, P("M86 98 h12 M92 92 v12"), 2.6) + "</g>" +
        '<g class="a dc-sp s2">' + L(y, P("M144 168 h10 M149 163 v10"), 2.6) + "</g>" +
        '<g class="a dc-sp s3">' + L(y, P("M152 96 h8 M156 92 v8"), 2.4) + "</g>" +
        eye(100, 132, 10, y) + eye(140, 132, 10, y) + mouth(120, 156, 38, y) +
      "</g>");
  }

  /* ---------------- 2. Boomy: the dancing boombox ---------------- */
  function note(x, y, c, cls) {
    return '<g class="a bm-note ' + cls + '">' + L(c, '<circle cx="' + x + '" cy="' + y + '" r="6"/>' + P("M" + (x + 6) + " " + y + " V" + (y - 26) + " q10 2 12 12"), 3) + "</g>";
  }
  function boomy() {
    var c = "#19e3ff", p = "#ff2d95", y = "#ffe14a";
    var body = R(50, 120, 140, 98, 16);
    return wrap("boomy", c,
      note(66, 86, p, "n1") + note(118, 66, y, "n2") + note(170, 90, p, "n3") +
      '<g class="a bm-all">' +
        '<g class="a bm-leg-l">' + line(c, "M96 218 L94 242 L78 246") + "</g>" +
        '<g class="a bm-leg-r">' + line(c, "M144 218 L146 242 L162 246") + "</g>" +
        '<g class="a bm-arm-l">' + line(c, "M50 168 L28 150 L24 126") + "</g>" +
        '<g class="a bm-arm-r">' + line(c, "M190 168 L212 150 L216 126") + "</g>" +
        line(c, "M80 120 Q80 96 120 96 Q160 96 160 120") + line(p, "M170 120 L194 82 M194 82 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0", 3) +
        S(body) + L(c, body) +
        L(y, R(96, 126, 48, 14, 5) + C(108, 133, 3.5) + C(132, 133, 3.5), 2.4) +
        '<g class="a bm-sp l">' + L(p, C(84, 166, 25) + C(84, 166, 14), 3) + "</g>" +
        '<g class="a bm-sp r">' + L(p, C(156, 166, 25) + C(156, 166, 14), 3) + "</g>" +
        '<g class="a pupil"><circle cx="84" cy="166" r="6" fill="' + y + '"/><circle cx="156" cy="166" r="6" fill="' + y + '"/></g>' +
        mouth(120, 202, 30, y) +
      "</g>");
  }

  /* ---------------- 3. Kai: the sunglasses cactus in a pot ---------------- */
  function kai() {
    var c = "#b6ff2e", p = "#ff2d95", o = "#ff8a1f", i, petals = "", ang;
    for (i = 0; i < 6; i++) {
      ang = i * 60 * Math.PI / 180;
      petals += C((120 + Math.cos(ang) * 15).toFixed(1), (62 + Math.sin(ang) * 15).toFixed(1), 8.5);
    }
    var body = R(98, 84, 44, 128, 22);
    var la = "M98 158 L76 158 Q62 158 62 144 L62 114 Q62 102 74 102 Q86 102 86 114 L86 134 Q86 140 92 140 L98 140";
    var ra = "M142 158 L164 158 Q178 158 178 144 L178 114 Q178 102 166 102 Q154 102 154 114 L154 134 Q154 140 148 140 L142 140";
    return wrap("kai", c,
      '<g class="a kai-pot">' + S(P("M88 218 L152 218 L144 250 L96 250 Z") + R(84, 208, 72, 12, 4)) +
        L(o, P("M88 220 L96 250 L144 250 L152 220") + R(84, 208, 72, 12, 4)) +
        L(o, P("M104 232 H136"), 2.4) + "</g>" +
      '<g class="a kai-cactus">' +
        '<g class="a kai-arm-l">' + S(P(la + " Z")) + L(c, P(la)) + "</g>" +
        '<g class="a kai-arm-r">' + S(P(ra + " Z")) + L(c, P(ra)) + "</g>" +
        S(body) + L(c, body) +
        L(c, P("M106 100 l-6 -3 M134 104 l6 -3 M104 182 l-6 2 M136 186 l6 2 M110 202 l-4 4 M130 202 l4 4"), 2.2) +
        '<g class="a kai-flower">' + L(p, petals, 2.8) + L("#ffe14a", C(120, 62, 6), 3) + "</g>" +
        '<g class="a kai-shades">' + S(R(100, 114, 19, 15, 6) + R(121, 114, 19, 15, 6)) +
          L("#fff", R(100, 114, 19, 15, 6) + R(121, 114, 19, 15, 6) + P("M119 120 h2"), 3) +
          L(p, P("M104 118 l6 -2 M126 118 l6 -2"), 2) + "</g>" +
        mouth(120, 150, 26, p) +
      "</g>");
  }

  /* ---------------- 4. Orbit: the little planet with a ring and a moon ---------------- */
  function orbit() {
    var c = "#9d5cff", y = "#ffe14a", a = "#19e3ff";
    var planet = C(120, 140, 52);
    var ringBack = '<g transform="rotate(-16 120 140)">' + L(y, '<ellipse class="or-dash" cx="120" cy="140" rx="94" ry="22" stroke-dasharray="14 9"/>', 3) + "</g>";
    var ringFront = '<g transform="rotate(-16 120 140)">' + L(y, '<path class="or-dash" d="M26 140 A94 22 0 0 0 214 140" stroke-dasharray="14 9"/>', 3) + "</g>";
    return wrap("orbit", c,
      '<g class="a or-body">' +
        '<g class="a or-orbit">' + L(a, '<circle cx="120" cy="140" r="100" stroke-dasharray="3 9"/>', 1.6) +
          S(C(120, 40, 13)) + L(a, C(120, 40, 13) + P("M114 38 h3 M123 38 h3 M115 44 q5 4 10 0"), 2.6) + "</g>" +
        '<g class="a or-leg-l">' + line(c, "M106 190 L102 232 L86 238") + "</g>" +
        '<g class="a or-leg-r">' + line(c, "M134 190 L138 232 L154 238") + "</g>" +
        ringBack + S(planet) + L(c, planet) + L(c, P("M76 108 Q120 118 164 108") + P("M72 174 Q120 188 168 174"), 2.2) +
        ringFront +
        eye(102, 134, 9, y) + eye(138, 134, 9, y) + mouth(120, 156, 30, y) +
      "</g>");
  }

  /* ---------------- 5. Pina: the hula pineapple ---------------- */
  function leaf(angDeg, len) {
    var a = angDeg * Math.PI / 180, px = -Math.sin(a), py = Math.cos(a);
    var tx = 120 + Math.cos(a) * len, ty = 108 + Math.sin(a) * len;
    var mx = 120 + Math.cos(a) * len * 0.5, my = 108 + Math.sin(a) * len * 0.5;
    return P("M" + (120 + px * 8).toFixed(1) + " " + (108 + py * 8).toFixed(1) + " L" + (mx + px * 9).toFixed(1) + " " + (my + py * 9).toFixed(1) +
      " L" + tx.toFixed(1) + " " + ty.toFixed(1) + " L" + (mx - px * 9).toFixed(1) + " " + (my - py * 9).toFixed(1) + " L" + (120 - px * 8).toFixed(1) + " " + (108 - py * 8).toFixed(1));
  }
  function hatch(cx, cy, rx, ry, gap) {
    var out = "", k, dir, off;
    for (dir = -1; dir <= 1; dir += 2) {
      for (k = -3; k <= 3; k++) {
        off = k * gap;
        var dx = 1, dy = dir; var len = Math.sqrt(2);
        dx /= len; dy /= len;
        var nx = -dy, ny = dx;
        var ox = nx * off, oy = ny * off;
        var A = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        var B = 2 * ((ox * dx) / (rx * rx) + (oy * dy) / (ry * ry));
        var Cc = (ox * ox) / (rx * rx) + (oy * oy) / (ry * ry) - 1;
        var D = B * B - 4 * A * Cc;
        if (D <= 0) continue;
        var t1 = (-B - Math.sqrt(D)) / (2 * A), t2 = (-B + Math.sqrt(D)) / (2 * A);
        out += P("M" + (cx + ox + dx * t1).toFixed(1) + " " + (cy + oy + dy * t1).toFixed(1) + " L" + (cx + ox + dx * t2).toFixed(1) + " " + (cy + oy + dy * t2).toFixed(1));
      }
    }
    return out;
  }
  function pina() {
    var c = "#ff8a1f", g = "#b6ff2e", p = "#ff2d95", i, lei = "", t;
    for (i = 0; i < 7; i++) {
      t = i / 6;
      lei += '<circle cx="' + (84 + 72 * t).toFixed(1) + '" cy="' + (126 + 4 * (1 - Math.pow(2 * t - 1, 2)) * 4.5).toFixed(1) + '" r="5.5" fill="' + (i % 2 ? "#ffe14a" : p) + '" stroke="#fff" stroke-width="1"/>';
    }
    var body = E(120, 168, 50, 62);
    return wrap("pina", c,
      '<g class="a pi-all">' +
        '<g class="a pi-leg-l">' + line(c, "M106 226 L104 248 L90 250") + "</g>" +
        '<g class="a pi-leg-r">' + line(c, "M134 226 L136 248 L150 250") + "</g>" +
        '<g class="a pi-arm-l">' + line(g, "M74 170 Q40 152 52 120 Q55 110 63 106") + "</g>" +
        '<g class="a pi-arm-r">' + line(g, "M166 170 Q200 152 188 120 Q185 110 177 106") + "</g>" +
        '<g class="a pi-leaves">' + S(leaf(-90, 80) + leaf(-118, 66) + leaf(-62, 66) + leaf(-146, 48) + leaf(-34, 48)) +
          L(g, leaf(-90, 80) + leaf(-118, 66) + leaf(-62, 66) + leaf(-146, 48) + leaf(-34, 48), 3.4) + "</g>" +
        S(body) + L(c, body) + L(c, hatch(120, 168, 50, 62, 21), 1.8) +
        '<g class="a pi-skirt">' + L(g, P("M82 216 L90 236 L98 216 L106 238 L114 216 L122 240 L130 216 L138 238 L146 216 L152 236 L158 216"), 3) + "</g>" +
        '<g class="a pi-lei">' + lei + "</g>" +
        S(C(104, 150, 11) + C(136, 150, 11)) + eye(104, 150, 9, "#fff") + eye(136, 150, 9, "#fff") + mouth(120, 172, 30, p) +
      "</g>");
  }

  /* ---------------- 6. Scoop: the rocking ice-cream cone ---------------- */
  function scoop() {
    var c = "#ffe14a", p = "#ff2d95", o = "#ffb02e";
    var cone = "M84 168 L156 168 L120 250 Z";
    var big = C(120, 140, 44), top = C(120, 92, 30);
    return wrap("scoop", c,
      '<g class="a sc-all">' +
        '<g class="a sc-arm-l">' + line(c, "M78 152 Q58 152 54 130") + "</g>" +
        '<g class="a sc-arm-r">' + line(c, "M162 152 Q182 152 186 130") + "</g>" +
        S(P(cone)) + L(o, P(cone)) +
        L(o, P("M92 184 H148 M101 202 H139 M110 220 H130 M108 168 L116 246 M132 168 L124 246"), 2) +
        '<g class="a sc-drip d1">' + L(p, P("M96 176 v12"), 4) + "</g>" +
        '<g class="a sc-drip d2">' + L(p, P("M120 182 v14"), 4) + "</g>" +
        '<g class="a sc-drip d3">' + L(p, P("M144 176 v12"), 4) + "</g>" +
        '<g class="a sc-top">' + S(top) + L(p, top) +
          L("#fff", P("M104 80 q4 -6 10 -8"), 2.4) +
          L(p, C(120, 58, 9) + P("M120 49 Q124 38 136 32"), 3.2) + "</g>" +
        S(big) + L(c, big) +
        L(c, P("M78 160 Q88 176 98 162 Q108 178 120 164 Q132 178 142 162 Q152 176 162 160"), 3) +
        '<g class="a sc-sprk">' + L("#19e3ff", P("M92 120 l5 -4 M142 118 l6 3 M112 112 l1 -7 M128 160 l6 -2"), 3) + "</g>" +
        eye(104, 136, 8.5, c) + eye(136, 136, 8.5, c) + mouth(120, 150, 26, c) +
      "</g>");
  }

  /* ---------------- 7. Tempo: the swinging metronome ---------------- */
  function tempo() {
    var c = "#ff3b5c", y = "#ffe14a", a = "#19e3ff", i, ticks = "", yy, xl, xr;
    for (i = 0; i < 5; i++) {
      yy = 92 + i * 17;
      xl = 98 - (yy - 72) * 0.1236 + 7; xr = 142 + (yy - 72) * 0.1236 - 7;
      ticks += P("M" + xl.toFixed(1) + " " + yy + " h9 M" + xr.toFixed(1) + " " + yy + " h-9");
    }
    var tri = "M76 250 L164 250 L142 72 L98 72 Z";
    return wrap("tempo", c,
      '<g class="a tp-all">' +
        '<g class="a tp-tick l">' + L(a, P("M64 130 Q54 142 64 154 M52 122 Q38 142 52 162"), 3) + "</g>" +
        '<g class="a tp-tick r">' + L(a, P("M176 130 Q186 142 176 154 M188 122 Q202 142 188 162"), 3) + "</g>" +
        '<g class="a tp-key">' + L(y, P("M164 156 H178") + E(186, 146, 7, 11) + E(186, 166, 7, 11), 3) + "</g>" +
        S(P(tri)) + L(c, P(tri)) + L(c, P("M66 250 H174"), 4.4) + L(c, ticks, 2) +
        L(c, R(112, 82, 16, 96, 8), 2.4) +
        '<g class="a tp-pend">' + L(y, P("M120 186 L120 78") + R(106, 104, 28, 22, 5) + C(120, 188, 6), 3.4) + "</g>" +
        '<g class="a tp-eyes">' + S(C(104, 214, 10) + C(136, 214, 10)) + eye(104, 214, 9, "#fff") + eye(136, 214, 9, "#fff") + "</g>" +
        mouth(120, 232, 22, y) +
      "</g>");
  }

  var ORDER = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var PALS = {
    C4: { key: "disco", name: "Disco", does: "does the disco", color: "#ff2d95", draw: disco },
    D4: { key: "boomy", name: "Boomy", does: "boogies", color: "#19e3ff", draw: boomy },
    E4: { key: "kai", name: "Kai", does: "sways and blooms", color: "#b6ff2e", draw: kai },
    F4: { key: "orbit", name: "Orbit", does: "hops with a moon", color: "#9d5cff", draw: orbit },
    G4: { key: "pina", name: "Pina", does: "hula dances", color: "#ff8a1f", draw: pina },
    A4: { key: "scoop", name: "Scoop", does: "rocks and drips", color: "#ffe14a", draw: scoop },
    B4: { key: "tempo", name: "Tempo", does: "swings the beat", color: "#ff3b5c", draw: tempo }
  };
  window.GlowArt = { ORDER: ORDER, PALS: PALS, svg: function (id) { return PALS[id].draw(); } };
})();
