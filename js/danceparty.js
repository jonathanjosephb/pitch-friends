/* ===== Mode 42: Disco Paws Dance Party — Full-Stage Toddler Dance UI =====
   Ultra-simple, joyful toddler layout:
   - Giant full-bleed stage with ONE huge articulated hero dancer (or 3 big harmony dancers
     in Dance Together mode) powered by js/danceparty-art.js at 60fps high-DPI.
   - Tap anywhere on the stage/animal to play jj's real chromatic recordings & trigger
     each animal's signature dance flourish + singing face + musical sparkle burst.
   - Big friendly < and > arrows (plus touch swipe left/right) to cycle all 12 chromatic animals
     or 8 harmony trios.
   - One big "Dance Together" toggle button at bottom center.
   - Scale-degree numbers ONLY (1, ♭2, 2, ♭3, 3, 4, ♭5, 5, ♭6, 6, ♭7, 7) — never solfege.
*/
(function () {
  "use strict";

  var TAU = Math.PI * 2;

  var VOICE_KEYS = [
    "welcome", "party",
    "d00", "d01", "d02", "d03", "d04", "d05", "d06", "d07", "d08", "d09", "d10", "d11",
    "t0", "t1", "t2", "t3", "t4", "t5"
  ];

  function getArt() {
    return window.DiscoPawsArt;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function create(canvas, opts) {
    opts = opts || {};
    var onSolo = opts.onSolo || function () {};
    var onChord = opts.onChord || function () {};
    var onSpeak = opts.onSpeak || function () {};

    var ctx = canvas.getContext("2d");
    var running = false;
    var rafId = 0;
    var lastTs = 0;
    var elapsed = 0;

    var w = 800, h = 600, dpr = 1;

    // Core ultra-simple state
    var together = false;   // false = Solo Hero, true = 3-Dancer Harmony Trio
    var dancerIdx = 0;      // 0..11 chromatic animals
    var trioIdx = 0;        // 0..7 harmony trios

    // Animation timers
    var flourish = 0;       // 0..1 decays over ~1.45s
    var sing = 0;           // 0..1 decays over ~1.1s
    var stageEnergy = 0;    // 0..1 ambient glow boost on tap
    var slideOffset = 0;    // smooth entrance slide (-1..1 -> 0)
    var btnPress = { prev: 0, next: 0, together: 0 };
    var lastVoiceAt = 0;

    // Particles (musical notes, stars, confetti)
    var particles = [];

    // Cached layout & last rendered hero bounding box (for hit testing & verification)
    var layout = {
      prevBtn: { x: 48, y: 300, r: 32 },
      nextBtn: { x: 752, y: 300, r: 32 },
      togetherBtn: { x: 300, y: 530, w: 200, h: 54 },
      heroBounds: []
    };

    // Swipe tracking
    var pointerDown = null;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      w = Math.max(320, rect.width || window.innerWidth || 800);
      h = Math.max(320, rect.height || window.innerHeight || 600);
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      computeLayout();
    }

    function computeLayout() {
      var isMobile = w < 560;
      var arrowR = isMobile ? 27 : 34;
      var arrowPad = isMobile ? 36 : 54;
      var arrowY = h * 0.50;

      layout.prevBtn = { x: arrowPad, y: arrowY, r: arrowR };
      layout.nextBtn = { x: w - arrowPad, y: arrowY, r: arrowR };

      var btnW = isMobile ? Math.min(256, w - 48) : 276;
      var btnH = isMobile ? 54 : 58;
      layout.togetherBtn = {
        x: (w - btnW) * 0.5,
        y: h - btnH - (isMobile ? 24 : 26),
        w: btnW,
        h: btnH
      };
    }

    function speakSafe(key, text, force) {
      var now = performance.now();
      if (!force && now - lastVoiceAt < 1200) return;
      lastVoiceAt = now;
      onSpeak(key, text);
    }

    function spawnBurst(cx, cy, color, accent, count) {
      var glyphs = ["♪", "♫", "★", "✦"];
      var n = count || 18;
      for (var i = 0; i < n; i++) {
        var ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        var spd = 110 + Math.random() * 220;
        var roll = Math.random();
        particles.push({
          x: cx + (Math.random() - 0.5) * 70,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          rot: (Math.random() - 0.5) * 0.6,
          vrot: (Math.random() - 0.5) * 4.5,
          size: roll < 0.42 ? (22 + Math.random() * 14) : (7 + Math.random() * 7),
          kind: roll < 0.42 ? "note" : (roll < 0.78 ? "star" : "dot"),
          glyph: glyphs[i % glyphs.length],
          color: i % 3 === 0 ? "#FFE88A" : (i % 3 === 1 ? color : accent),
          life: 0.95 + Math.random() * 0.55,
          maxLife: 1.5
        });
      }
      if (particles.length > 90) particles.splice(0, particles.length - 90);
    }

    function triggerDance(withVoice) {
      var Art = getArt();
      if (!Art) return;
      flourish = 1.0;
      sing = 1.0;
      stageEnergy = 1.0;

      if (!together) {
        var d = Art.DANCERS[dancerIdx];
        onSolo(d.idx);
        spawnBurst(w * 0.5, h * 0.48, d.color, d.accent, 22);
        if (withVoice) speakSafe(d.voice, d.line, false);
      } else {
        var tr = Art.TRIOS[trioIdx];
        onChord(tr.notes);
        for (var i = 0; i < tr.notes.length; i++) {
          var td = Art.DANCERS[tr.notes[i]];
          var px = w * (0.24 + i * 0.26);
          spawnBurst(px, h * 0.5, td.color, td.accent, 11);
        }
        if (withVoice) speakSafe(tr.voice, tr.line, false);
      }
    }

    function stepSelection(dir) {
      var Art = getArt();
      if (!Art) return;
      if (!together) {
        dancerIdx = (dancerIdx + dir + Art.DANCERS.length) % Art.DANCERS.length;
      } else {
        trioIdx = (trioIdx + dir + Art.TRIOS.length) % Art.TRIOS.length;
      }
      slideOffset = dir > 0 ? 1 : -1;
      triggerDance(true);
    }

    function setTogether(flag) {
      var Art = getArt();
      if (!Art) return;
      together = !!flag;
      slideOffset = 0;
      if (together) {
        // Pick a trio that includes the current dancer if possible!
        for (var i = 0; i < Art.TRIOS.length; i++) {
          if (Art.TRIOS[i].notes.indexOf(dancerIdx) >= 0) {
            trioIdx = i;
            break;
          }
        }
      }
      triggerDance(true);
    }

    // ===== Drawing Helpers =====
    function drawTopBar(Art) {
      var isMobile = w < 560;
      var accent = together ? Art.TRIOS[trioIdx].color : Art.DANCERS[dancerIdx].color;
      var mainText = together
        ? (Art.TRIOS[trioIdx].name + "  •  " + Art.TRIOS[trioIdx].degrees)
        : (Art.DANCERS[dancerIdx].short + "  •  " + Art.DANCERS[dancerIdx].name + " (" + Art.DANCERS[dancerIdx].deg + ")");

      ctx.save();
      var fontSize = isMobile ? 17 : 21;
      ctx.font = "800 " + fontSize + "px system-ui, -apple-system, sans-serif";
      var tw = ctx.measureText(mainText).width;
      var pillW = Math.min(w - (isMobile ? 132 : 200), Math.max(isMobile ? 185 : 240, tw + 44));
      var pillH = isMobile ? 42 : 48;
      var pillX = (w - pillW) * 0.5;
      var pillY = isMobile ? 16 : 18;

      // Subtle pill shadow & warm glow
      ctx.fillStyle = "rgba(18, 8, 44, 0.82)";
      ctx.strokeStyle = Art.hexToRgba(accent, 0.85);
      ctx.lineWidth = 2.5;
      roundRect(ctx, pillX, pillY, pillW, pillH, pillH * 0.5);
      ctx.fill();
      ctx.stroke();

      // Crisp label text
      ctx.fillStyle = "#FFF8E7";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(mainText, w * 0.5, pillY + pillH * 0.5 + 1);

      // Subtle subtitle below pill (animal dance move or "Tap to Dance!")
      var sub = together
        ? "Harmony Trio  •  Tap to Dance!"
        : (Art.DANCERS[dancerIdx].title);
      ctx.font = "600 " + (isMobile ? 12.5 : 14.5) + "px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = "rgba(255, 240, 210, 0.78)";
      ctx.fillText(sub, w * 0.5, pillY + pillH + (isMobile ? 16 : 18));
      ctx.restore();
    }

    function drawArrowButton(btn, dir, pressAmt, accent) {
      var Art = getArt();
      ctx.save();
      var sc = 1 - pressAmt * 0.12;
      ctx.translate(btn.x, btn.y);
      ctx.scale(sc, sc);

      // Soft outer halo
      var g = ctx.createRadialGradient(0, 0, btn.r * 0.2, 0, 0, btn.r * 1.45);
      g.addColorStop(0, Art.hexToRgba(accent, 0.34));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, btn.r * 1.45, 0, TAU); ctx.fill();

      // Tactile button circle
      ctx.fillStyle = "rgba(30, 14, 68, 0.86)";
      ctx.strokeStyle = "rgba(255, 232, 138, 0.88)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, btn.r, 0, TAU); ctx.fill(); ctx.stroke();

      // Friendly rounded chevron
      ctx.strokeStyle = "#FFF8E7";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      var sz = btn.r * 0.34;
      ctx.beginPath();
      if (dir < 0) {
        ctx.moveTo(sz * 0.55, -sz);
        ctx.lineTo(-sz * 0.65, 0);
        ctx.lineTo(sz * 0.55, sz);
      } else {
        ctx.moveTo(-sz * 0.55, -sz);
        ctx.lineTo(sz * 0.65, 0);
        ctx.lineTo(-sz * 0.55, sz);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawTogetherButton(Art) {
      var b = layout.togetherBtn;
      var sc = 1 - btnPress.together * 0.08;
      var cx = b.x + b.w * 0.5;
      var cy = b.y + b.h * 0.5;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);

      var grad = ctx.createLinearGradient(-b.w * 0.5, -b.h * 0.5, b.w * 0.5, b.h * 0.5);
      if (!together) {
        grad.addColorStop(0, "#FF5DA2");
        grad.addColorStop(0.55, "#B85CFF");
        grad.addColorStop(1, "#6366F1");
      } else {
        grad.addColorStop(0, "#0EA5E9");
        grad.addColorStop(0.55, "#6366F1");
        grad.addColorStop(1, "#A855F7");
      }

      // Warm button glow
      ctx.shadowColor = together ? "rgba(56, 189, 248, 0.5)" : "rgba(255, 93, 162, 0.55)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = grad;
      roundRect(ctx, -b.w * 0.5, -b.h * 0.5, b.w, b.h, b.h * 0.5);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crisp golden rim
      ctx.strokeStyle = "rgba(255, 244, 196, 0.9)";
      ctx.lineWidth = 2.6;
      roundRect(ctx, -b.w * 0.5, -b.h * 0.5, b.w, b.h, b.h * 0.5);
      ctx.stroke();

      // Top gloss highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      roundRect(ctx, -b.w * 0.44, -b.h * 0.42, b.w * 0.88, b.h * 0.36, b.h * 0.2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 " + (w < 560 ? 18 : 20) + "px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(together ? "★  Solo Dancer" : "✨  Dance Together", 0, 1);
      ctx.restore();
    }

    function render(dt) {
      var Art = getArt();
      if (!Art) return;

      elapsed += dt;
      flourish = Math.max(0, flourish - dt * 0.68);
      sing = Math.max(0, sing - dt * 0.9);
      stageEnergy = Math.max(0, stageEnergy - dt * 1.1);
      slideOffset *= Math.pow(0.0008, dt);
      if (Math.abs(slideOffset) < 0.003) slideOffset = 0;

      btnPress.prev = Math.max(0, btnPress.prev - dt * 5);
      btnPress.next = Math.max(0, btnPress.next - dt * 5);
      btnPress.together = Math.max(0, btnPress.together - dt * 5);

      // Update particles
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        p.rot += p.vrot * dt;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      var accent = together ? Art.TRIOS[trioIdx].color : Art.DANCERS[dancerIdx].bgGlow;
      Art.drawStage(ctx, w, h, elapsed, accent, stageEnergy);

      // Draw Hero Dancer (Solo) OR 3 Large Dancers (Dance Together)
      var isMobile = w < 560;
      var slidePx = slideOffset * Math.min(w * 0.34, 240);
      layout.heroBounds = [];

      if (!together) {
        var dancer = Art.DANCERS[dancerIdx];
        var feetY = h * (isMobile ? 0.795 : 0.835);
        // HUGE full-stage hero scale: fills ~60-66% of stage height with clean top-pill clearance!
        var maxH = h * (isMobile ? 0.60 : 0.59);
        var maxW = (w - (isMobile ? 84 : 220)) * 0.96;
        var scale = Math.min(maxH / 235, maxW / 145);
        scale = clamp(scale, 0.95, 2.75);

        var b = Art.drawDancer(ctx, dancer, w * 0.5 + slidePx, feetY, scale, elapsed, flourish, sing);
        layout.heroBounds.push(b);
      } else {
        var trio = Art.TRIOS[trioIdx];
        // 3 big dancers side-by-side filling the stage together with clean separation!
        var maxH3 = h * (isMobile ? 0.46 : 0.49);
        var maxW3 = (w - (isMobile ? 88 : 200)) / 3.1;
        var scale3 = Math.min(maxH3 / 235, maxW3 / 122);
        scale3 = clamp(scale3, 0.72, 1.82);

        var spreadX = isMobile ? w * 0.285 : Math.min(w * 0.285, 345);
        // Draw left & right first, center slightly forward for nice stage depth
        var order = [
          { slot: 0, dx: -spreadX, dy: h * (isMobile ? 0.765 : 0.79), sc: scale3 * 0.94, phase: 0.22 },
          { slot: 2, dx:  spreadX, dy: h * (isMobile ? 0.765 : 0.79), sc: scale3 * 0.94, phase: 0.44 },
          { slot: 1, dx:  0,       dy: h * (isMobile ? 0.815 : 0.835), sc: scale3 * 1.04, phase: 0.0 }
        ];
        for (var k = 0; k < order.length; k++) {
          var o = order[k];
          var td = Art.DANCERS[trio.notes[o.slot]];
          var tb = Art.drawDancer(ctx, td, w * 0.5 + o.dx + slidePx, o.dy, o.sc, elapsed + o.phase, flourish, sing);
          layout.heroBounds.push(tb);
        }
      }

      // Musical notes & sparkle particles on top of dancers
      Art.drawParticles(ctx, particles);

      // Ultra-simple UI controls
      drawTopBar(Art);
      drawArrowButton(layout.prevBtn, -1, btnPress.prev, accent);
      drawArrowButton(layout.nextBtn, 1, btnPress.next, accent);
      drawTogetherButton(Art);

      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      render(dt);
      rafId = requestAnimationFrame(loop);
    }

    // ===== Pointer & Touch Swipe Handling =====
    function canvasPos(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function hitCircle(pt, c) {
      return Math.hypot(pt.x - c.x, pt.y - c.y) <= c.r + 12;
    }

    function hitRect(pt, r) {
      return pt.x >= r.x - 6 && pt.x <= r.x + r.w + 6 && pt.y >= r.y - 6 && pt.y <= r.y + r.h + 6;
    }

    function onPointerDown(e) {
      if (!running) return;
      var pt = canvasPos(e);
      pointerDown = { x: pt.x, y: pt.y, id: e.pointerId, t: performance.now() };
      if (hitCircle(pt, layout.prevBtn)) btnPress.prev = 1;
      else if (hitCircle(pt, layout.nextBtn)) btnPress.next = 1;
      else if (hitRect(pt, layout.togetherBtn)) btnPress.together = 1;
    }

    function onPointerUp(e) {
      if (!running || !pointerDown) return;
      var pt = canvasPos(e);
      var dx = pt.x - pointerDown.x;
      var dy = pt.y - pointerDown.y;
      var down = pointerDown;
      pointerDown = null;

      // Horizontal swipe switches animal / harmony trio!
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepSelection(dx < 0 ? 1 : -1);
        return;
      }

      // Check simple buttons first
      if (hitCircle(down, layout.prevBtn) && hitCircle(pt, layout.prevBtn)) {
        stepSelection(-1);
        return;
      }
      if (hitCircle(down, layout.nextBtn) && hitCircle(pt, layout.nextBtn)) {
        stepSelection(1);
        return;
      }
      if (hitRect(down, layout.togetherBtn) && hitRect(pt, layout.togetherBtn)) {
        setTogether(!together);
        return;
      }

      // Anywhere else on the giant stage = Tap to Dance!
      triggerDance(true);
    }

    function onKeyDown(e) {
      if (!running) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); stepSelection(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepSelection(1); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); triggerDance(true); }
      else if (e.key === "t" || e.key === "T") { e.preventDefault(); setTogether(!together); }
    }

    function start() {
      if (running) return;
      running = true;
      lastTs = 0;
      particles = [];
      flourish = 0.65;
      sing = 0.55;
      stageEnergy = 0.7;
      resize();
      window.addEventListener("resize", resize);
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("keydown", onKeyDown);

      // Warm welcome + play current hero's note gently
      var Art = getArt();
      if (Art) {
        if (!together) onSolo(Art.DANCERS[dancerIdx].idx);
        else onChord(Art.TRIOS[trioIdx].notes);
      }
      speakSafe("welcome", "Welcome to Disco Paws Dance Party! Tap to dance!", true);
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (!running) return;
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      pointerDown = null;
    }

    return {
      start: start,
      stop: stop,
      selectDancer: function (idx) {
        var Art = getArt();
        if (!Art) return;
        together = false;
        dancerIdx = ((idx % Art.DANCERS.length) + Art.DANCERS.length) % Art.DANCERS.length;
        slideOffset = 0;
        triggerDance(false);
      },
      selectTrio: function (idx) {
        var Art = getArt();
        if (!Art) return;
        together = true;
        trioIdx = ((idx % Art.TRIOS.length) + Art.TRIOS.length) % Art.TRIOS.length;
        slideOffset = 0;
        triggerDance(false);
      },
      setTogether: setTogether,
      triggerTap: function () { triggerDance(false); },
      getState: function () {
        var Art = getArt();
        return {
          running: running,
          together: together,
          dancerIdx: dancerIdx,
          trioIdx: trioIdx,
          dancer: Art ? Art.DANCERS[dancerIdx] : null,
          trio: Art ? Art.TRIOS[trioIdx] : null,
          viewport: { w: w, h: h },
          heroBounds: layout.heroBounds.slice()
        };
      }
    };
  }

  // ===== Menu Card Preview Thumbnail =====
  function drawPreview(canvas) {
    var Art = getArt();
    if (!canvas || !Art) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(180, rect.width || 240);
    var h = Math.max(64, rect.height || 84);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    Art.drawStage(ctx, w, h, 1.4, "#FF6B9D", 0.55);
    var cast = [0, 4, 7]; // Pippa Bunny, Inky Octopus, Jazzy Cat
    var sc = Math.min((h * 0.72) / 235, (w * 0.28) / 130);
    for (var i = 0; i < cast.length; i++) {
      var px = w * (0.22 + i * 0.28);
      var py = h * (i === 1 ? 0.92 : 0.86);
      Art.drawDancer(ctx, Art.DANCERS[cast[i]], px, py, sc * (i === 1 ? 1.08 : 0.94), 1.6 + i * 0.8, i === 1 ? 0.55 : 0.25, i === 1 ? 0.6 : 0.2);
    }
    ctx.restore();
  }

  window.DiscoPawsDance = {
    create: create,
    drawPreview: drawPreview,
    VOICE_KEYS: VOICE_KEYS,
    get DANCERS() { return getArt() ? getArt().DANCERS : []; },
    get TRIOS() { return getArt() ? getArt().TRIOS : []; }
  };
})();
