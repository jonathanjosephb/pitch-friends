/* Wiggle Pals — seven original characters drawn entirely in code (SVG).
   Every part that moves has a class; the keyframes live in css/pals.css.
   viewBox is 240 x 280, feet on y = 252. No images, no audio. */
(function () {
  "use strict";
  var INK = "#2a1a3d";

  function eye(cx, cy, r, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    return '<g class="blink" style="transform-origin:' + cx + "px " + cy + 'px">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      '<g class="pupil"><circle cx="' + (cx + dx) + '" cy="' + (cy + dy) + '" r="' + (r * 0.52).toFixed(1) + '" fill="' + INK + '"/>' +
      '<circle cx="' + (cx + dx + r * 0.2).toFixed(1) + '" cy="' + (cy + dy - r * 0.22).toFixed(1) + '" r="' + (r * 0.18).toFixed(1) + '" fill="#fff"/></g></g>';
  }

  function mouth(cx, cy, w, dark) {
    var h = w * 0.55;
    return '<path class="m-smile" d="M' + (cx - w / 2) + " " + cy + " Q" + cx + " " + (cy + h) + " " + (cx + w / 2) + " " + cy +
      '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="m-open"><path d="M' + (cx - w / 2) + " " + (cy - 2) + " Q" + cx + " " + (cy + h * 2.2) + " " + (cx + w / 2) + " " + (cy - 2) +
      ' Z" fill="' + (dark || "#7a1f3a") + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + h * 1.3) + '" rx="' + (w * 0.22) + '" ry="' + (h * 0.38) + '" fill="#ff8fb0"/></g>';
  }

  function cheeks(x1, x2, y, r) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#ff6f9c" opacity=".45"/>' +
      '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#ff6f9c" opacity=".45"/>';
  }

  /* Draw shapes once fat in ink and once in colour so only the outer edge keeps an outline. */
  function outlined(shapes, color) {
    return '<g fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round">' + shapes + "</g>" +
      '<g fill="' + color + '">' + shapes + "</g>";
  }

  function shadow(cls) {
    return '<ellipse class="' + (cls || "shadow") + '" cx="120" cy="255" rx="64" ry="9" fill="rgba(20,10,40,.22)"/>';
  }

  function wrap(cls, inner) {
    return '<svg class="pal-svg ' + cls + '" viewBox="0 0 240 280" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }

  /* ---------------- 1. Zorp: the green one-eyed jumper ---------------- */
  function zorp() {
    var G = "#3fcf6a";
    return wrap("zorp", shadow("shadow zj-shadow") +
      '<g class="zj">' +
        '<rect x="88" y="218" width="22" height="32" rx="9" fill="#2fae58" stroke="' + INK + '" stroke-width="5"/>' +
        '<rect x="132" y="218" width="22" height="32" rx="9" fill="#2fae58" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="96" cy="250" rx="22" ry="9" fill="#ff9f1c" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="146" cy="250" rx="22" ry="9" fill="#ff9f1c" stroke="' + INK + '" stroke-width="5"/>' +
        '<g class="z-arm-l" style="transform-origin:64px 158px">' +
          '<path d="M64 158 Q40 170 30 198" fill="none" stroke="' + INK + '" stroke-width="26" stroke-linecap="round"/>' +
          '<path d="M64 158 Q40 170 30 198" fill="none" stroke="' + G + '" stroke-width="16" stroke-linecap="round"/>' +
          '<circle cx="29" cy="201" r="13" fill="' + G + '" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<g class="z-arm-r" style="transform-origin:176px 158px">' +
          '<path d="M176 158 Q200 170 210 198" fill="none" stroke="' + INK + '" stroke-width="26" stroke-linecap="round"/>' +
          '<path d="M176 158 Q200 170 210 198" fill="none" stroke="' + G + '" stroke-width="16" stroke-linecap="round"/>' +
          '<circle cx="211" cy="201" r="13" fill="' + G + '" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<path d="M78 114 L62 62 L106 98 Z" fill="#ffd23f" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M162 114 L178 62 L134 98 Z" fill="#ffd23f" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<ellipse cx="120" cy="165" rx="72" ry="74" fill="' + G + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="120" cy="192" rx="44" ry="38" fill="#a6f5bb" opacity=".65"/>' +
        '<circle cx="80" cy="208" r="8" fill="#2fae58"/><circle cx="162" cy="214" r="6" fill="#2fae58"/><circle cx="156" cy="126" r="5" fill="#2fae58"/>' +
        eye(120, 146, 31, 0, 2) +
        mouth(120, 190, 58) + cheeks(76, 164, 186, 10) +
      "</g>");
  }

  /* ---------------- 2. Bolt: the dancing robot ---------------- */
  function bolt() {
    var M = "#9aa7c7";
    return wrap("bolt", shadow() +
      '<g class="b-all">' +
        '<g class="b-leg-l" style="transform-origin:96px 222px"><rect x="84" y="214" width="24" height="30" rx="8" fill="' + M + '" stroke="' + INK + '" stroke-width="5"/><rect x="72" y="238" width="46" height="16" rx="8" fill="#ff6b5e" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<g class="b-leg-r" style="transform-origin:144px 222px"><rect x="132" y="214" width="24" height="30" rx="8" fill="' + M + '" stroke="' + INK + '" stroke-width="5"/><rect x="122" y="238" width="46" height="16" rx="8" fill="#ff6b5e" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<g class="b-arm-l" style="transform-origin:72px 162px">' +
          '<path d="M72 162 L38 198" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M72 162 L38 198" stroke="' + M + '" stroke-width="12" stroke-linecap="round"/>' +
          '<circle cx="34" cy="203" r="14" fill="#ff6b5e" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<g class="b-arm-r" style="transform-origin:168px 162px">' +
          '<path d="M168 162 L202 198" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M168 162 L202 198" stroke="' + M + '" stroke-width="12" stroke-linecap="round"/>' +
          '<circle cx="206" cy="203" r="14" fill="#ff6b5e" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<rect x="70" y="142" width="100" height="82" rx="22" fill="#3ea0ff" stroke="' + INK + '" stroke-width="5"/>' +
        '<rect x="92" y="162" width="56" height="38" rx="10" fill="#d4ecff" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle class="b-light l1" cx="106" cy="181" r="7" fill="#ff4d6d"/><circle class="b-light l2" cx="120" cy="181" r="7" fill="#ffd23f"/><circle class="b-light l3" cx="134" cy="181" r="7" fill="#5be37d"/>' +
        '<rect x="108" y="128" width="24" height="18" fill="' + M + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<g class="b-head" style="transform-origin:120px 130px">' +
          '<line x1="120" y1="62" x2="120" y2="38" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
          '<circle class="b-ball" cx="120" cy="30" r="11" fill="#ff4d6d" stroke="' + INK + '" stroke-width="4"/>' +
          '<circle cx="73" cy="98" r="9" fill="' + M + '" stroke="' + INK + '" stroke-width="4"/><circle cx="167" cy="98" r="9" fill="' + M + '" stroke="' + INK + '" stroke-width="4"/>' +
          '<rect x="78" y="62" width="84" height="70" rx="22" fill="#d9e1f2" stroke="' + INK + '" stroke-width="5"/>' +
          '<rect x="89" y="73" width="62" height="48" rx="14" fill="#14233f"/>' +
          '<g class="blink" style="transform-origin:106px 93px"><circle cx="106" cy="93" r="9" fill="#5ff3ff"/></g>' +
          '<g class="blink" style="transform-origin:134px 93px"><circle cx="134" cy="93" r="9" fill="#5ff3ff"/></g>' +
          '<path class="m-smile" d="M104 108 Q120 120 136 108" fill="none" stroke="#5ff3ff" stroke-width="5" stroke-linecap="round"/>' +
          '<g class="m-open"><path d="M102 106 Q120 130 138 106 Z" fill="#5ff3ff"/></g>' +
        "</g>" +
      "</g>");
  }

  /* ---------------- 3. Boo: the peekaboo ghost ---------------- */
  function boo() {
    var C = "#c9b8ff";
    var frills = '<circle class="boo-fr f1" cx="82" cy="216" r="21"/><circle class="boo-fr f2" cx="120" cy="220" r="21"/><circle class="boo-fr f3" cx="158" cy="216" r="21"/>';
    var body = '<path d="M62 150 C62 86 90 52 120 52 C150 52 178 86 178 150 L178 216 L62 216 Z"/>' + frills;
    return wrap("boo", shadow("shadow boo-shadow") +
      '<g class="boo-float"><g class="boo-sway" style="transform-origin:120px 150px">' +
        '<circle cx="120" cy="140" r="104" fill="rgba(255,255,255,.25)" class="boo-halo"/>' +
        outlined(body, C) +
        '<ellipse cx="96" cy="86" rx="14" ry="8" fill="#fff" opacity=".5" transform="rotate(-30 96 86)"/>' +
        '<g class="boo-eyes">' +
          '<g class="blink" style="transform-origin:100px 126px"><ellipse cx="100" cy="126" rx="12" ry="17" fill="' + INK + '"/><circle cx="104" cy="119" r="4.5" fill="#fff"/></g>' +
          '<g class="blink" style="transform-origin:140px 126px"><ellipse cx="140" cy="126" rx="12" ry="17" fill="' + INK + '"/><circle cx="144" cy="119" r="4.5" fill="#fff"/></g>' +
        "</g>" +
        mouth(120, 162, 34, "#5b2a7a") + cheeks(80, 160, 156, 11) +
        '<g class="boo-hand-l"><circle cx="56" cy="172" r="17" fill="' + C + '" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<g class="boo-hand-r"><circle cx="184" cy="172" r="17" fill="' + C + '" stroke="' + INK + '" stroke-width="5"/></g>' +
      "</g></g>");
  }

  /* ---------------- 4. Twirl: the spinning star ---------------- */
  function star(cx, cy, R, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 ? r : R;
      pts.push((cx + Math.cos(a) * rad).toFixed(1) + "," + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return pts.join(" ");
  }
  function twirl() {
    var pts = star(120, 150, 100, 52);
    return wrap("twirl", shadow("shadow tw-shadow") +
      '<g class="tw-hop"><g class="tw-cart" style="transform-origin:120px 150px"><g class="tw-spin" style="transform-origin:120px 150px">' +
        '<ellipse cx="62" cy="240" rx="23" ry="11" fill="#ff4d6d" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="178" cy="240" rx="23" ry="11" fill="#ff4d6d" stroke="' + INK + '" stroke-width="5"/>' +
        '<polygon points="' + pts + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="12" stroke-linejoin="round"/>' +
        '<polygon points="' + pts + '" fill="#ffd23f" stroke="#ffd23f" stroke-width="8" stroke-linejoin="round"/>' +
        '<polygon points="' + star(120, 150, 70, 38) + '" fill="#ffe97a" stroke="#ffe97a" stroke-width="8" stroke-linejoin="round"/>' +
        '<circle class="tw-hand-l" cx="20" cy="112" r="14" fill="#fff" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle class="tw-hand-r" cx="220" cy="112" r="14" fill="#fff" stroke="' + INK + '" stroke-width="5"/>' +
        eye(97, 146, 12, 0, 1) + eye(143, 146, 12, 0, 1) +
        mouth(120, 172, 34) + cheeks(78, 162, 170, 10) +
      "</g></g></g>" +
      '<g class="tw-orbit" style="transform-origin:120px 150px"><path d="M120 6 L124 18 L136 22 L124 26 L120 38 L116 26 L104 22 L116 18Z" fill="#fff"/>' +
      '<path d="M120 262 L123 270 L131 273 L123 276 L120 284 L117 276 L109 273 L117 270Z" fill="#fff" opacity=".0"/></g>');
  }

  /* ---------------- 5. Drummy: the drumming fuzzball ---------------- */
  function drummy() {
    var P = "#9b6bff";
    function arm(side) {
      var l = side === "l";
      var sx = l ? 64 : 176, hx = l ? 82 : 158, tx = l ? 104 : 136;
      return '<g class="dr-arm-' + side + '" style="transform-origin:' + sx + 'px 164px">' +
        '<path d="M' + sx + " 164 L" + hx + ' 204" stroke="' + INK + '" stroke-width="24" stroke-linecap="round"/>' +
        '<path d="M' + sx + " 164 L" + hx + ' 204" stroke="' + P + '" stroke-width="14" stroke-linecap="round"/>' +
        '<line x1="' + hx + '" y1="204" x2="' + tx + '" y2="168" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/>' +
        '<line x1="' + hx + '" y1="204" x2="' + tx + '" y2="168" stroke="#ffe3a3" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="' + tx + '" cy="166" r="8" fill="#ff4d6d" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="' + hx + '" cy="204" r="12" fill="' + P + '" stroke="' + INK + '" stroke-width="5"/></g>';
    }
    return wrap("drummy", shadow() +
      '<g class="dr-bounce">' +
        '<g class="dr-head" style="transform-origin:120px 200px">' +
          '<path d="M82 78 L72 34 L100 62 L120 24 L140 62 L168 34 L158 78 Z" fill="#6a3de0" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
          '<circle cx="120" cy="142" r="72" fill="' + P + '" stroke="' + INK + '" stroke-width="5"/>' +
          '<circle cx="60" cy="100" r="18" fill="' + P + '" stroke="' + INK + '" stroke-width="5"/><circle cx="180" cy="100" r="18" fill="' + P + '" stroke="' + INK + '" stroke-width="5"/>' +
          eye(96, 124, 19, 0, 2) + eye(144, 124, 19, 0, 2) +
          mouth(120, 158, 48) + cheeks(72, 168, 160, 10) +
        "</g>" +
        '<g class="dr-drum" style="transform-origin:120px 252px">' +
          '<path d="M48 220 L48 240 Q120 266 192 240 L192 220 Z" fill="#ff4d6d" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M60 228 L78 248 L96 230 L114 252 L132 230 L150 250 L168 228 L182 240" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<ellipse cx="120" cy="220" rx="72" ry="17" fill="#ffeab0" stroke="' + INK + '" stroke-width="5"/>' +
          '<ellipse class="dr-ripple" cx="120" cy="220" rx="40" ry="9" fill="none" stroke="#ff4d6d" stroke-width="4"/>' +
        "</g>" +
        arm("l") + arm("r") +
      "</g>");
  }

  /* ---------------- 6. Cloudy: the rainbow cloud ---------------- */
  function cloudy() {
    var cols = ["#ff4d6d", "#ff9f1c", "#ffd23f", "#5be37d", "#3ec9ff", "#8a6bff"];
    var arcs = "";
    for (var i = 0; i < cols.length; i++) {
      var r = 118 - i * 11;
      arcs += '<path class="cl-arc a' + i + '" d="M' + (120 - r) + " 176 A" + r + " " + r + " 0 0 1 " + (120 + r) + ' 176" pathLength="100" fill="none" stroke="' + cols[i] + '" stroke-width="12"/>';
    }
    var drops = "";
    var dx = [58, 90, 120, 150, 182, 74, 166];
    for (var j = 0; j < dx.length; j++) {
      drops += '<g transform="translate(' + dx[j] + ' 178)"><path class="cl-drop d' + j + '" d="M0 -10 Q9 3 0 10 Q-9 3 0 -10Z" fill="' + cols[(j + 4) % 6] + '" stroke="' + INK + '" stroke-width="2.5"/></g>';
    }
    var cloud = '<circle cx="80" cy="126" r="38"/><circle cx="122" cy="98" r="50"/><circle cx="166" cy="126" r="38"/><rect x="56" y="122" width="132" height="46" rx="23"/>';
    return wrap("cloudy", shadow("shadow cl-shadow") +
      '<g class="cl-rainbow">' + arcs + "</g>" +
      '<ellipse class="cl-puddle" cx="120" cy="254" rx="40" ry="7" fill="none" stroke="#3ec9ff" stroke-width="3"/>' +
      '<g class="cl-drops">' + drops + "</g>" +
      '<g class="cl-float"><g class="cl-puff" style="transform-origin:120px 150px">' +
        '<g class="cl-arm-l" style="transform-origin:78px 140px"><circle cx="44" cy="152" r="16" fill="#f1faff" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<g class="cl-arm-r" style="transform-origin:166px 140px"><circle cx="200" cy="152" r="16" fill="#f1faff" stroke="' + INK + '" stroke-width="5"/></g>' +
        outlined(cloud, "#f1faff") +
        '<ellipse cx="100" cy="82" rx="16" ry="8" fill="#fff" transform="rotate(-25 100 82)"/>' +
        eye(100, 124, 13, 0, 1) + eye(144, 124, 13, 0, 1) +
        mouth(122, 148, 38) + cheeks(80, 164, 146, 10) +
      "</g></g>");
  }

  /* ---------------- 7. Rory: the rocket ---------------- */
  function rory() {
    var body = "M120 22 C165 55 172 130 160 224 L80 224 C68 130 75 55 120 22Z";
    return wrap("rory", '<g class="rk-puffs"><circle class="rk-puff p1" cx="84" cy="248" r="18"/><circle class="rk-puff p2" cx="120" cy="246" r="24"/><circle class="rk-puff p3" cx="158" cy="248" r="18"/></g>' +
      shadow("shadow rk-shadow") +
      '<g class="rk-all">' +
        '<g class="rk-flame" style="transform-origin:120px 224px"><g class="rk-flick" style="transform-origin:120px 224px">' +
          '<path d="M96 222 Q120 290 144 222Z" fill="#ff7a1a" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M108 222 Q120 262 132 222Z" fill="#ffe14a"/></g></g>' +
        '<path d="M86 160 Q36 182 38 238 L90 214 Z" fill="#ff4d6d" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M154 160 Q204 182 202 238 L150 214 Z" fill="#ff4d6d" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="' + body + '" fill="#f5f7ff" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M120 24 C138 38 150 58 156 84 L84 84 C90 58 102 38 120 24Z" fill="#ff4d6d"/>' +
        '<path d="M78 192 L162 192 L160 208 L80 208Z" fill="#ff4d6d"/>' +
        '<path d="' + body + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<circle cx="120" cy="124" r="40" fill="#ffd23f" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="120" cy="124" r="32" fill="#8fdcff" stroke="' + INK + '" stroke-width="4"/>' +
        eye(108, 119, 9, 0, 1) + eye(132, 119, 9, 0, 1) +
        '<path class="m-smile" d="M108 136 Q120 146 132 136" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<g class="m-open"><path d="M107 134 Q120 154 133 134Z" fill="#7a1f3a" stroke="' + INK + '" stroke-width="3"/></g>' +
        '<path d="M100 104 Q108 98 118 100" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>' +
      "</g>");
  }

  var ORDER = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  var PALS = {
    C4: { key: "zorp", name: "Zorp", does: "jumps", color: "#2fb85e", draw: zorp },
    D4: { key: "bolt", name: "Bolt", does: "dances", color: "#2f8fe8", draw: bolt },
    E4: { key: "boo", name: "Boo", does: "plays peekaboo", color: "#8d6ee0", draw: boo },
    F4: { key: "twirl", name: "Twirl", does: "twirls", color: "#f0a41a", draw: twirl },
    G4: { key: "drummy", name: "Drummy", does: "drums", color: "#e0457b", draw: drummy },
    A4: { key: "cloudy", name: "Cloudy", does: "makes rainbows", color: "#35a9e8", draw: cloudy },
    B4: { key: "rory", name: "Rory", does: "blasts off", color: "#e8553f", draw: rory }
  };

  window.PalsArt = { ORDER: ORDER, PALS: PALS, svg: function (id) { return PALS[id].draw(); } };
})();
