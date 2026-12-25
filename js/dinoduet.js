/* ===== Mode 44: Baby Dino Duet — Pixar 3D Looping Video Duet & Triad Harmony =====
   - 7 HUGE seamless-looping Pixar 3D video baby dinosaurs across C4..B4 (scale degrees 1..7)
   - Side-by-side Dual-Hero Video Duet Stage:
       * Tap Left Dino -> Left Dino sings its real jj note, sends a rainbow arc across the
         jungle bridge, and Right Dino answers in real-time HARMONY!
       * Tap Right Dino (or Sing Together!) -> Both dinos sing their harmony interval together
         immediately with live scale-degree interval display (1..7, NEVER solfege).
       * Big Left/Right arrows (or swipe) under each dino swap either dino independently to
         discover all 21 harmonic intervals.
       * Big "3-Dino Triad!" button pops in a 3rd HUGE baby dino video for 6 lush triads
         (C Major 1-3-5, F Major 4-6-1, G Major 5-7-2, A Minor 6-1-3, D Minor 2-4-6, E Minor 3-5-7).
       * Big "Dino Parade!" button plays/stops an automated 4-chord harmony parade (C -> F -> G -> C).
   - Audio: ONLY jj's real C4..B4 recordings via DynamicsCompressorNode; no synthesized notes,
     no audible drum beat. Spoken lines use Clover's Peek-a-Boo Meadow voice (en-US-AnaNeural).
*/
(function () {
  "use strict";

  var VOICE_KEYS = [
    "welcome",
    "d0", "d1", "d2", "d3", "d4", "d5", "d6",
    "h_unison", "h_2nd", "h_3rd", "h_4th", "h_5th", "h_6th", "h_7th",
    "h_triad", "h_parade"
  ];

  var DINOS = [
    { idx: 0, id: "C4", name: "C", deg: "1", short: "Rexy",    kind: "T-Rex",          color: "#F59E0B", voice: "d0", video: "video/dinoduet/d0.mp4", poster: "video/dinoduet/d0.jpg", line: "Rexy roars on C!" },
    { idx: 1, id: "D4", name: "D", deg: "2", short: "Trixie",  kind: "Triceratops",    color: "#EA580C", voice: "d1", video: "video/dinoduet/d1.mp4", poster: "video/dinoduet/d1.jpg", line: "Trixie stomps on D!" },
    { idx: 2, id: "E4", name: "E", deg: "3", short: "Bronto",  kind: "Brontosaurus",   color: "#10B981", voice: "d2", video: "video/dinoduet/d2.mp4", poster: "video/dinoduet/d2.jpg", line: "Bronto stretches on E!" },
    { idx: 3, id: "F4", name: "F", deg: "4", short: "Steggie", kind: "Stegosaurus",    color: "#EC4899", voice: "d3", video: "video/dinoduet/d3.mp4", poster: "video/dinoduet/d3.jpg", line: "Steggie wiggles on F!" },
    { idx: 4, id: "G4", name: "G", deg: "5", short: "Pterry",  kind: "Pterodactyl",    color: "#0EA5E9", voice: "d4", video: "video/dinoduet/d4.mp4", poster: "video/dinoduet/d4.jpg", line: "Pterry swoops on G!" },
    { idx: 5, id: "A4", name: "A", deg: "6", short: "Anky",    kind: "Ankylosaurus",   color: "#65A30D", voice: "d5", video: "video/dinoduet/d5.mp4", poster: "video/dinoduet/d5.jpg", line: "Anky wags on A!" },
    { idx: 6, id: "B4", name: "B", deg: "7", short: "Para",    kind: "Parasaurolophus",color: "#8B5CF6", voice: "d6", video: "video/dinoduet/d6.mp4", poster: "video/dinoduet/d6.jpg", line: "Para sings on B!" }
  ];

  var TRIADS = [
    { name: "C Major Triad", degs: "1 – 3 – 5", indices: [0, 2, 4] },
    { name: "F Major Triad", degs: "4 – 6 – 1", indices: [3, 5, 0] },
    { name: "G Major Triad", degs: "5 – 7 – 2", indices: [4, 6, 1] },
    { name: "A Minor Triad", degs: "6 – 1 – 3", indices: [5, 0, 2] },
    { name: "D Minor Triad", degs: "2 – 4 – 6", indices: [1, 3, 5] },
    { name: "E Minor Triad", degs: "3 – 5 – 7", indices: [2, 4, 6] }
  ];

  var PARADE_STEPS = [0, 1, 2, 0]; // C Major -> F Major -> G Major -> C Major

  function describeInterval(a, b) {
    var dA = DINOS[a];
    var dB = DINOS[b];
    var diff = Math.abs(a - b);
    var labels = [
      { title: "Twin Unison",  voice: "h_unison", text: "Twin dinos singing together!" },
      { title: "Crunchy 2nd",  voice: "h_2nd",    text: "Crunchy dino second!" },
      { title: "Sweet 3rd",    voice: "h_3rd",    text: "Sweet third harmony!" },
      { title: "Open 4th",     voice: "h_4th",    text: "Big open fourth!" },
      { title: "Super 5th",    voice: "h_5th",    text: "Super fifth harmony!" },
      { title: "Sunny 6th",    voice: "h_6th",    text: "Sunny sixth harmony!" },
      { title: "Sparkly 7th",  voice: "h_7th",    text: "Sparkly seventh harmony!" }
    ];
    var info = labels[diff] || labels[2];
    return {
      title: dA.name + " + " + dB.name + " · " + info.title,
      degs: dA.deg + " & " + dB.deg,
      voice: info.voice,
      text: info.text
    };
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function makeVideo(dino) {
    var v = document.createElement("video");
    v.className = "dd-hero-video";
    v.src = dino.video;
    v.poster = dino.poster;
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    v.autoplay = true;
    v.preload = "auto";
    v.setAttribute("muted", "");
    v.setAttribute("loop", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("autoplay", "");
    return v;
  }

  function kickVideo(v) {
    if (!v) return;
    v.muted = true;
    try {
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) { /* ignore */ }
  }

  function create(canvas, callbacks) {
    var cb = callbacks || {};
    var screen = canvas.parentElement;
    var ctx = canvas.getContext("2d");

    var leftIdx = 0;  // C (1) - Rexy
    var rightIdx = 2; // E (3) - Bronto
    var midIdx = 4;   // G (5) - Pterry (shown in Triad mode)
    var triadMode = false;
    var triadCursor = 0;
    var paradeTimer = 0;
    var paradeStep = 0;
    var echoTimer = 0;
    var destroyed = false;
    var rafId = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0;

    var particles = [];
    var fireflies = [];
    for (var f = 0; f < 22; f++) {
      fireflies.push({
        x: Math.random(),
        y: Math.random(),
        r: 2 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.00025,
        vy: -0.0001 - Math.random() * 0.00025,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Build DOM
    var root = el("div", "dd-root");
    var header = el("div", "dd-header");
    var harmonyPill = el("button", "dd-harmony-pill");
    harmonyPill.type = "button";
    var pillText = el("span", "dd-harmony-text");
    var pillDeg = el("span", "dd-harmony-deg");
    harmonyPill.appendChild(pillText);
    harmonyPill.appendChild(pillDeg);
    header.appendChild(harmonyPill);
    root.appendChild(header);

    var stage = el("div", "dd-stage");
    var bridge = el("div", "dd-bridge");
    stage.appendChild(bridge);

    function buildSlot(slotName, initialIdx, withArrows) {
      var wrap = el("div", "dd-slot dd-slot-" + slotName);
      var dino = DINOS[initialIdx];
      var btn = el("button", "dd-hero-btn");
      btn.type = "button";
      btn.style.setProperty("--dino-color", dino.color);

      var vid = makeVideo(dino);
      var badge = el("span", "dd-note-badge", dino.name + " · " + dino.deg);
      var nameTag = el("span", "dd-name-tag", dino.short);
      btn.appendChild(vid);
      btn.appendChild(badge);
      btn.appendChild(nameTag);
      wrap.appendChild(btn);

      var prevBtn = null, nextBtn = null;
      if (withArrows) {
        var arrows = el("div", "dd-arrows");
        prevBtn = el("button", "dd-arrow-btn", "◀");
        prevBtn.type = "button";
        prevBtn.setAttribute("aria-label", "Previous dinosaur");
        nextBtn = el("button", "dd-arrow-btn", "▶");
        nextBtn.type = "button";
        nextBtn.setAttribute("aria-label", "Next dinosaur");
        arrows.appendChild(prevBtn);
        arrows.appendChild(nextBtn);
        wrap.appendChild(arrows);
      }

      return {
        wrap: wrap,
        btn: btn,
        vid: vid,
        badge: badge,
        nameTag: nameTag,
        prevBtn: prevBtn,
        nextBtn: nextBtn
      };
    }

    var slotLeft = buildSlot("left", leftIdx, true);
    var slotMid = buildSlot("mid", midIdx, false);
    var slotRight = buildSlot("right", rightIdx, true);
    stage.appendChild(slotLeft.wrap);
    stage.appendChild(slotMid.wrap);
    stage.appendChild(slotRight.wrap);
    root.appendChild(stage);

    // Bottom Dock
    var dock = el("div", "dd-dock");
    var btnSing = el("button", "dd-action-btn dd-btn-sing", "🎵 Sing Together!");
    btnSing.type = "button";
    var btnTriad = el("button", "dd-action-btn dd-btn-triad", "🥚 3-Dino Triad!");
    btnTriad.type = "button";
    var btnParade = el("button", "dd-action-btn dd-btn-parade", "🌈 Dino Parade!");
    btnParade.type = "button";
    dock.appendChild(btnSing);
    dock.appendChild(btnTriad);
    dock.appendChild(btnParade);
    root.appendChild(dock);

    screen.appendChild(root);

    function setSlotDino(slot, idx) {
      var d = DINOS[idx];
      slot.btn.style.setProperty("--dino-color", d.color);
      slot.badge.textContent = d.name + " · " + d.deg;
      slot.nameTag.textContent = d.short;
      if (slot.vid.getAttribute("data-src") !== d.video) {
        slot.vid.setAttribute("data-src", d.video);
        slot.vid.poster = d.poster;
        slot.vid.src = d.video;
        slot.vid.load();
      }
      kickVideo(slot.vid);
    }

    function updateBanner() {
      if (triadMode) {
        var tr = TRIADS[triadCursor];
        pillText.textContent = tr.name;
        pillDeg.textContent = tr.degs;
        btnTriad.textContent = "🥚 Next Triad!";
        btnTriad.classList.add("dd-active");
        stage.classList.add("dd-triad");
      } else {
        var info = describeInterval(leftIdx, rightIdx);
        pillText.textContent = info.title;
        pillDeg.textContent = info.degs;
        btnTriad.textContent = "🥚 3-Dino Triad!";
        btnTriad.classList.remove("dd-active");
        stage.classList.remove("dd-triad");
      }
    }

    function pulseSlot(slot, ms) {
      slot.btn.classList.remove("dd-singing");
      void slot.btn.offsetWidth;
      slot.btn.classList.add("dd-singing");
      setTimeout(function () {
        if (!destroyed) slot.btn.classList.remove("dd-singing");
      }, ms || 520);
    }

    function pulseBridge() {
      bridge.classList.add("dd-glow");
      harmonyPill.classList.add("dd-pulse");
      setTimeout(function () {
        if (!destroyed) {
          bridge.classList.remove("dd-glow");
          harmonyPill.classList.remove("dd-pulse");
        }
      }, 600);
    }

    function spawnBurstFromEl(targetEl, color, count) {
      if (!targetEl) return;
      var r = targetEl.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var glyphs = ["♪", "♫", "★", "✦", "♥"];
      for (var i = 0; i < (count || 16); i++) {
        var ang = (Math.PI * 2 * i) / (count || 16) + (Math.random() - 0.5) * 0.4;
        var spd = 2.4 + Math.random() * 4.5;
        particles.push({
          x: cx + (Math.random() - 0.5) * r.width * 0.4,
          y: cy + (Math.random() - 0.5) * r.height * 0.3,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.6,
          size: 16 + Math.random() * 14,
          color: i % 3 === 0 ? "#FFF7B2" : color,
          glyph: glyphs[i % glyphs.length],
          alpha: 1,
          life: 0,
          maxLife: 40 + Math.random() * 24
        });
      }
    }

    function stopParade() {
      if (paradeTimer) {
        clearTimeout(paradeTimer);
        paradeTimer = 0;
      }
      btnParade.textContent = "🌈 Dino Parade!";
      btnParade.classList.remove("dd-playing");
    }

    function clearEcho() {
      if (echoTimer) {
        clearTimeout(echoTimer);
        echoTimer = 0;
      }
    }

    function playHarmonyNow(speakCheer) {
      clearEcho();
      pulseBridge();
      if (triadMode) {
        var tr = TRIADS[triadCursor];
        pulseSlot(slotLeft, 680);
        pulseSlot(slotMid, 680);
        pulseSlot(slotRight, 680);
        spawnBurstFromEl(slotLeft.btn, DINOS[tr.indices[0]].color, 12);
        spawnBurstFromEl(slotMid.btn, DINOS[tr.indices[1]].color, 12);
        spawnBurstFromEl(slotRight.btn, DINOS[tr.indices[2]].color, 12);
        if (cb.onChord) cb.onChord(tr.indices);
        if (speakCheer && cb.onSpeak) cb.onSpeak("h_triad", "Three dinos! Super triad harmony!");
      } else {
        pulseSlot(slotLeft, 640);
        pulseSlot(slotRight, 640);
        spawnBurstFromEl(slotLeft.btn, DINOS[leftIdx].color, 14);
        spawnBurstFromEl(slotRight.btn, DINOS[rightIdx].color, 14);
        if (cb.onChord) cb.onChord([leftIdx, rightIdx]);
        if (speakCheer && cb.onSpeak) {
          var info = describeInterval(leftIdx, rightIdx);
          cb.onSpeak(info.voice, info.text);
        }
      }
    }

    // Left Dino tap: Call-and-Response -> Left sings, then Harmony Buddy joins in!
    function tapLeftDino() {
      stopParade();
      clearEcho();
      kickVideo(slotLeft.vid);
      kickVideo(slotRight.vid);
      var leadIdx = triadMode ? TRIADS[triadCursor].indices[0] : leftIdx;
      pulseSlot(slotLeft, 500);
      spawnBurstFromEl(slotLeft.btn, DINOS[leadIdx].color, 14);
      if (cb.onSolo) cb.onSolo(leadIdx);
      echoTimer = setTimeout(function () {
        if (destroyed) return;
        playHarmonyNow(false);
      }, 300);
    }

    // Right Dino tap: Instant full Harmony Duet / Triad!
    function tapRightDino() {
      stopParade();
      kickVideo(slotLeft.vid);
      kickVideo(slotRight.vid);
      if (triadMode) kickVideo(slotMid.vid);
      playHarmonyNow(true);
    }

    // Mid Dino tap (Triad mode): Instant full 3-Dino Triad!
    function tapMidDino() {
      stopParade();
      kickVideo(slotLeft.vid);
      kickVideo(slotMid.vid);
      kickVideo(slotRight.vid);
      playHarmonyNow(true);
    }

    function swapSide(side, delta) {
      stopParade();
      clearEcho();
      if (triadMode) {
        triadMode = false;
      }
      if (side === "left") {
        leftIdx = (leftIdx + delta + DINOS.length) % DINOS.length;
        setSlotDino(slotLeft, leftIdx);
        pulseSlot(slotLeft, 520);
        spawnBurstFromEl(slotLeft.btn, DINOS[leftIdx].color, 12);
        if (cb.onSolo) cb.onSolo(leftIdx);
        if (cb.onSpeak) cb.onSpeak(DINOS[leftIdx].voice, DINOS[leftIdx].line);
      } else {
        rightIdx = (rightIdx + delta + DINOS.length) % DINOS.length;
        setSlotDino(slotRight, rightIdx);
        pulseSlot(slotRight, 520);
        spawnBurstFromEl(slotRight.btn, DINOS[rightIdx].color, 12);
        if (cb.onSolo) cb.onSolo(rightIdx);
        if (cb.onSpeak) cb.onSpeak(DINOS[rightIdx].voice, DINOS[rightIdx].line);
      }
      updateBanner();
    }

    function applyTriad(idx, speakIt) {
      triadMode = true;
      triadCursor = (idx + TRIADS.length) % TRIADS.length;
      var tr = TRIADS[triadCursor];
      leftIdx = tr.indices[0];
      midIdx = tr.indices[1];
      rightIdx = tr.indices[2];
      setSlotDino(slotLeft, leftIdx);
      setSlotDino(slotMid, midIdx);
      setSlotDino(slotRight, rightIdx);
      updateBanner();
      playHarmonyNow(speakIt);
    }

    function toggleOrNextTriad() {
      stopParade();
      if (!triadMode) {
        applyTriad(0, true);
      } else {
        applyTriad(triadCursor + 1, false);
      }
    }

    function toggleParade() {
      if (paradeTimer) {
        stopParade();
        if (cb.onStopAll) cb.onStopAll();
        return;
      }
      clearEcho();
      paradeStep = 0;
      btnParade.textContent = "⏹ Stop Parade";
      btnParade.classList.add("dd-playing");
      if (cb.onSpeak) cb.onSpeak("h_parade", "Dino harmony parade! Listen to the chords!");
      function nextStep() {
        if (destroyed) return;
        if (paradeStep >= PARADE_STEPS.length) {
          stopParade();
          return;
        }
        applyTriad(PARADE_STEPS[paradeStep], false);
        paradeStep++;
        paradeTimer = setTimeout(nextStep, 1750);
      }
      paradeTimer = setTimeout(nextStep, 450);
    }

    // Swipe support on hero videos
    function addSwipe(targetEl, onTap, onPrev, onNext) {
      var sx = 0, sy = 0, active = false;
      targetEl.addEventListener("pointerdown", function (e) {
        sx = e.clientX; sy = e.clientY; active = true;
      });
      targetEl.addEventListener("pointerup", function (e) {
        if (!active) return;
        active = false;
        var dx = e.clientX - sx;
        var dy = e.clientY - sy;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx > 0) onPrev();
          else onNext();
        } else {
          onTap();
        }
      });
      targetEl.addEventListener("pointercancel", function () { active = false; });
    }

    addSwipe(slotLeft.btn, tapLeftDino, function () { swapSide("left", -1); }, function () { swapSide("left", 1); });
    addSwipe(slotRight.btn, tapRightDino, function () { swapSide("right", -1); }, function () { swapSide("right", 1); });
    slotMid.btn.addEventListener("click", tapMidDino);

    slotLeft.prevBtn.addEventListener("click", function () { swapSide("left", -1); });
    slotLeft.nextBtn.addEventListener("click", function () { swapSide("left", 1); });
    slotRight.prevBtn.addEventListener("click", function () { swapSide("right", -1); });
    slotRight.nextBtn.addEventListener("click", function () { swapSide("right", 1); });

    harmonyPill.addEventListener("click", function () { stopParade(); playHarmonyNow(true); });
    btnSing.addEventListener("click", function () { stopParade(); playHarmonyNow(true); });
    btnTriad.addEventListener("click", toggleOrNextTriad);
    btnParade.addEventListener("click", toggleParade);

    // Canvas animation loop (golden jungle pollen + celebration musical bursts)
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function tick(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, W, H);

      // Gentle golden jungle pollen motes
      for (var i = 0; i < fireflies.length; i++) {
        var f = fireflies[i];
        f.x += f.vx;
        f.y += f.vy;
        if (f.y < -0.05) { f.y = 1.05; f.x = Math.random(); }
        if (f.x < -0.05) f.x = 1.05;
        if (f.x > 1.05) f.x = -0.05;
        var a = 0.28 + 0.35 * (0.5 + 0.5 * Math.sin(now * 0.002 + f.phase));
        ctx.fillStyle = "rgba(255, 244, 176, " + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(f.x * W, f.y * H, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Celebratory floating musical notes & hearts
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.life++;
        if (pt.life >= pt.maxLife) {
          particles.splice(p, 1);
          continue;
        }
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.04;
        pt.alpha = 1 - pt.life / pt.maxLife;
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.font = "900 " + Math.round(pt.size) + "px ui-rounded, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = pt.color;
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 6;
        ctx.fillText(pt.glyph, pt.x, pt.y);
        ctx.restore();
      }
    }
    rafId = requestAnimationFrame(tick);

    // Initialize
    setSlotDino(slotLeft, leftIdx);
    setSlotDino(slotRight, rightIdx);
    updateBanner();

    if (cb.onSpeak) {
      setTimeout(function () {
        if (!destroyed) cb.onSpeak("welcome", "Welcome to Baby Dino Duet! Tap a baby dinosaur to hear them sing in harmony!");
      }, 250);
    }

    return {
      tapLeft: tapLeftDino,
      tapRight: tapRightDino,
      singTogether: function () { stopParade(); playHarmonyNow(true); },
      toggleTriad: toggleOrNextTriad,
      toggleParade: toggleParade,
      swapLeft: function (d) { swapSide("left", d || 1); },
      swapRight: function (d) { swapSide("right", d || 1); },
      destroy: function () {
        destroyed = true;
        stopParade();
        clearEcho();
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        [slotLeft.vid, slotMid.vid, slotRight.vid].forEach(function (v) {
          try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {}
        });
        if (root.parentElement) root.parentElement.removeChild(root);
      }
    };
  }

  // Menu card preview canvas
  function drawPreview(canvas) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || 280));
    var h = Math.max(96, Math.round(rect.height || 112));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1f6a4a");
    bg.addColorStop(1, "#123824");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Golden sunbeam glow
    var sun = ctx.createRadialGradient(w * 0.5, 0, 6, w * 0.5, h * 0.35, w * 0.55);
    sun.addColorStop(0, "rgba(255, 236, 150, 0.45)");
    sun.addColorStop(1, "rgba(255, 236, 150, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Rainbow harmony bridge
    ctx.strokeStyle = "#FFE57F";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.52);
    ctx.quadraticCurveTo(w * 0.5, h * 0.14, w * 0.72, h * 0.52);
    ctx.stroke();

    // Two dino poster circles
    var r = Math.min(h * 0.39, 42);
    var specs = [
      { cx: w * 0.26, cy: h * 0.52, color: "#F59E0B", src: "video/dinoduet/d0.jpg", label: "C·1" },
      { cx: w * 0.74, cy: h * 0.52, color: "#10B981", src: "video/dinoduet/d2.jpg", label: "E·3" }
    ];

    function drawCircle(s, img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(s.cx, s.cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (img) {
        ctx.drawImage(img, s.cx - r, s.cy - r, r * 2, r * 2);
      } else {
        ctx.fillStyle = s.color;
        ctx.fillRect(s.cx - r, s.cy - r, r * 2, r * 2);
      }
      ctx.restore();
      ctx.strokeStyle = "#FFF7CC";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(s.cx, s.cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    specs.forEach(function (s) {
      drawCircle(s, null);
      var img = new Image();
      img.onload = function () { drawCircle(s, img); };
      img.src = s.src;
    });

    // Center harmony note badge
    ctx.fillStyle = "#FFF8DC";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.34, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1f5a38";
    ctx.font = "900 16px ui-rounded, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♫", w * 0.5, h * 0.35);
  }

  window.BabyDinoDuet = {
    VOICE_KEYS: VOICE_KEYS,
    DINOS: DINOS,
    TRIADS: TRIADS,
    create: create,
    drawPreview: drawPreview
  };
})();
