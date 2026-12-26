/* Mode 46: Luna's Singing Forest (js/singingforest.js)
   An auto-progressing full-bleed classic Disney interactive storybook film for Blue.
   - 6 cohesive hand-painted Disney animated scenes (768x576 seamless loops with instant .jpg posters)
     that crossfade smoothly with zero black flash and zero boxed-in video frames.
   - Flows automatically like a movie: gentle musical motif + Ana narrates -> luminous diegetic
     storybook glow blooms over the magical object -> waits patiently for Blue's tap ->
     immediate joyous chromatic chord + melody payoff (jj's real C4..B4 recordings via
     DynamicsCompressorNode) + stardust burst + Ana's reaction -> auto-progresses to next scene!
   - Scale-degree labels only (1, 3, 5, 7 — never solfege). No background drum beat. */
(function () {
  "use strict";

  const IMG_W = 768;
  const IMG_H = 576;

  const SCENES = [
    {
      id: "s1",
      title: "The Waking Glade",
      vid: "video/singingforest/s1.mp4",
      jpg: "video/singingforest/s1.jpg",
      focusX: 0.52,
      // Coordinates of the glowing magical object inside the 4:3 image (0..1)
      targetX: 0.60,
      targetY: 0.27,
      chordName: "C Major",
      degText: "1 · 3 · 5",
      chord: [0, 2, 4],           // C4, E4, G4
      melody: [0, 2, 4, 2, 4],    // C-E-G-E-G
      introKey: "s1_intro",
      promptKey: "s1_prompt",
      joyKey: "s1_joy",
      glowCore: "rgba(255, 244, 178, 0.36)",
      glowMid: "rgba(255, 210, 92, 0.18)",
      ringCol: "rgba(255, 244, 186, 0.92)",
      ringGlow: "rgba(255, 208, 86, 0.8)",
      sparkleCols: ["#fff5b8", "#ffd166", "#ffe8a3", "#ffffff"]
    },
    {
      id: "s2",
      title: "The Singing Brook",
      vid: "video/singingforest/s2.mp4",
      jpg: "video/singingforest/s2.jpg",
      focusX: 0.52,
      targetX: 0.62,
      targetY: 0.64,
      chordName: "F Major",
      degText: "4 · 6 · 1",
      chord: [3, 5, 0],           // F4, A4, C4
      melody: [3, 5, 0, 5, 3],    // F-A-C-A-F
      introKey: "s2_intro",
      promptKey: "s2_prompt",
      joyKey: "s2_joy",
      glowCore: "rgba(186, 250, 255, 0.36)",
      glowMid: "rgba(116, 226, 255, 0.18)",
      ringCol: "rgba(214, 252, 255, 0.92)",
      ringGlow: "rgba(110, 232, 255, 0.8)",
      sparkleCols: ["#d6fcff", "#7de8ff", "#fff5c2", "#ffffff"]
    },
    {
      id: "s3",
      title: "The Golden Acorn Bell",
      vid: "video/singingforest/s3.mp4",
      jpg: "video/singingforest/s3.jpg",
      focusX: 0.52,
      targetX: 0.60,
      targetY: 0.30,
      chordName: "G Major",
      degText: "5 · 7 · 2",
      chord: [4, 6, 1],           // G4, B4, D4
      melody: [4, 6, 1, 6, 4],    // G-B-D-B-G
      introKey: "s3_intro",
      promptKey: "s3_prompt",
      joyKey: "s3_joy",
      glowCore: "rgba(255, 238, 160, 0.38)",
      glowMid: "rgba(255, 196, 72, 0.2)",
      ringCol: "rgba(255, 240, 175, 0.92)",
      ringGlow: "rgba(255, 194, 66, 0.82)",
      sparkleCols: ["#fff2a6", "#ffbe4f", "#9be7ff", "#ffffff"]
    },
    {
      id: "s4",
      title: "The Moonflower Hollow",
      vid: "video/singingforest/s4.mp4",
      jpg: "video/singingforest/s4.jpg",
      focusX: 0.55,
      targetX: 0.67,
      targetY: 0.58,
      chordName: "A Minor",
      degText: "6 · 1 · 3",
      chord: [5, 0, 2],           // A4, C4, E4
      melody: [5, 0, 2, 0, 5],    // A-C-E-C-A
      introKey: "s4_intro",
      promptKey: "s4_prompt",
      joyKey: "s4_joy",
      glowCore: "rgba(232, 198, 255, 0.36)",
      glowMid: "rgba(182, 134, 255, 0.2)",
      ringCol: "rgba(242, 220, 255, 0.92)",
      ringGlow: "rgba(196, 146, 255, 0.82)",
      sparkleCols: ["#f0d6ff", "#c792ff", "#ffe99e", "#ffffff"]
    },
    {
      id: "s5",
      title: "The Starlight Bridge",
      vid: "video/singingforest/s5.mp4",
      jpg: "video/singingforest/s5.jpg",
      focusX: 0.52,
      targetX: 0.61,
      targetY: 0.28,
      chordName: "D Minor",
      degText: "2 · 4 · 6",
      chord: [1, 3, 5],           // D4, F4, A4
      melody: [1, 3, 5, 3, 1],    // D-F-A-F-D
      introKey: "s5_intro",
      promptKey: "s5_prompt",
      joyKey: "s5_joy",
      glowCore: "rgba(255, 240, 178, 0.38)",
      glowMid: "rgba(255, 206, 102, 0.2)",
      ringCol: "rgba(255, 246, 198, 0.94)",
      ringGlow: "rgba(255, 212, 108, 0.85)",
      sparkleCols: ["#fff6c2", "#ffd26a", "#b8dcff", "#ffffff"]
    },
    {
      id: "s6",
      title: "The Rainbow Music Tree",
      vid: "video/singingforest/s6.mp4",
      jpg: "video/singingforest/s6.jpg",
      focusX: 0.50,
      targetX: 0.52,
      targetY: 0.34,
      chordName: "C Major 7",
      degText: "1 · 3 · 5 · 7",
      chord: [0, 2, 4, 6],        // C4, E4, G4, B4
      melody: [0, 2, 4, 6, 4, 2, 0],
      isFinale: true,
      introKey: "s6_intro",
      promptKey: "s6_prompt",
      joyKey: "s6_joy",
      glowCore: "rgba(255, 242, 196, 0.4)",
      glowMid: "rgba(255, 190, 232, 0.22)",
      ringCol: "rgba(255, 248, 214, 0.95)",
      ringGlow: "rgba(255, 214, 128, 0.88)",
      sparkleCols: ["#fff3b0", "#ff9ecd", "#8ce8ff", "#b8ff9e", "#ffffff"]
    }
  ];

  const VOICE_KEYS = [
    "s1_intro", "s1_prompt", "s1_joy",
    "s2_intro", "s2_prompt", "s2_joy",
    "s3_intro", "s3_prompt", "s3_joy",
    "s4_intro", "s4_prompt", "s4_joy",
    "s5_intro", "s5_prompt", "s5_joy",
    "s6_intro", "s6_prompt", "s6_joy",
    "nudge", "again"
  ];

  function create(sectionEl, canvasEl, callbacks) {
    const cb = callbacks || {};
    const ctx = canvasEl.getContext("2d");

    // Build DOM inside sectionEl (keeping existing exit button & canvas intact)
    const stage = document.createElement("div");
    stage.className = "sf-stage";

    function makeLayer(cls) {
      const wrap = document.createElement("div");
      wrap.className = "sf-layer " + cls;
      const poster = document.createElement("img");
      poster.className = "sf-poster";
      poster.alt = "";
      poster.decoding = "async";
      const vid = document.createElement("video");
      vid.className = "sf-video";
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      vid.preload = "auto";
      wrap.appendChild(poster);
      wrap.appendChild(vid);
      return { wrap, poster, vid };
    }

    const layerA = makeLayer("sf-layer-a");
    const layerB = makeLayer("sf-layer-b");
    const vignette = document.createElement("div");
    vignette.className = "sf-vignette";

    const hotspot = document.createElement("button");
    hotspot.type = "button";
    hotspot.className = "sf-hotspot";
    hotspot.setAttribute("aria-label", "Tap the glowing magic");
    hotspot.innerHTML =
      '<span class="sf-aura-outer"></span>' +
      '<span class="sf-aura-ripple"></span>' +
      '<span class="sf-aura-ring"></span>' +
      '<span class="sf-deg-pill">1 · 3 · 5</span>';
    const degPill = hotspot.querySelector(".sf-deg-pill");

    const chordRibbon = document.createElement("div");
    chordRibbon.className = "sf-chord-ribbon";
    chordRibbon.setAttribute("aria-live", "polite");

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "sf-dots";
    const dotBtns = SCENES.map((sc, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "sf-dot";
      d.setAttribute("aria-label", "Scene " + (i + 1) + ": " + sc.title);
      d.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!running) return;
        paused = false;
        updatePauseIcon();
        enterScene(i);
      });
      dotsWrap.appendChild(d);
      return d;
    });

    const pauseBtn = document.createElement("button");
    pauseBtn.type = "button";
    pauseBtn.className = "sf-pause-btn";
    pauseBtn.setAttribute("aria-label", "Pause story");

    const replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.className = "sf-replay-btn";
    replayBtn.textContent = "✨ Watch Again";

    stage.appendChild(layerA.wrap);
    stage.appendChild(layerB.wrap);
    stage.appendChild(vignette);
    stage.appendChild(hotspot);
    stage.appendChild(chordRibbon);
    stage.appendChild(dotsWrap);
    stage.appendChild(pauseBtn);
    stage.appendChild(replayBtn);

    // Insert stage behind canvasEl so canvas stardust renders cleanly above videos
    sectionEl.insertBefore(stage, canvasEl);
    // Keep interactive overlays above canvasEl
    stage.style.zIndex = "1";
    canvasEl.style.zIndex = "4";
    hotspot.style.zIndex = "6";
    chordRibbon.style.zIndex = "7";
    dotsWrap.style.zIndex = "8";
    pauseBtn.style.zIndex = "8";
    replayBtn.style.zIndex = "8";
    // Move interactive controls directly under sectionEl so they stack above canvasEl
    sectionEl.appendChild(hotspot);
    sectionEl.appendChild(chordRibbon);
    sectionEl.appendChild(dotsWrap);
    sectionEl.appendChild(pauseBtn);
    sectionEl.appendChild(replayBtn);

    let running = false;
    let paused = false;
    let sceneIdx = 0;
    let phase = "idle"; // intro | waiting | payoff | finale_done
    let activeLayer = 0; // 0 = A, 1 = B
    let timers = [];
    let rafId = 0;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Ambient fireflies + burst sparkles
    const fireflies = [];
    const bursts = [];

    function initFireflies() {
      fireflies.length = 0;
      for (let i = 0; i < 28; i++) {
        fireflies.push({
          x: Math.random() * vw,
          y: Math.random() * vh,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.15 - Math.random() * 0.3,
          r: 1.8 + Math.random() * 3.0,
          ph: Math.random() * Math.PI * 2,
          sp: 0.018 + Math.random() * 0.024
        });
      }
    }

    function spawnBurst(cx, cy, colors, count) {
      const n = count || 42;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
        const spd = 2.2 + Math.random() * 6.4;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          r: 2.5 + Math.random() * 5.2,
          life: 1,
          decay: 0.011 + Math.random() * 0.012,
          col: colors[i % colors.length],
          star: i % 3 === 0
        });
      }
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function after(ms, fn) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (!running) return;
        fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function updatePauseIcon() {
      pauseBtn.setAttribute("aria-label", paused ? "Resume story" : "Pause story");
      pauseBtn.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
    }
    updatePauseIcon();

    // Project an image-space (imgX, imgY) coordinate onto screen pixels matching object-fit: cover + object-position
    function projectTarget(sc) {
      const scale = Math.max(vw / IMG_W, vh / IMG_H);
      const drawW = IMG_W * scale;
      const drawH = IMG_H * scale;
      const offsetX = (vw - drawW) * (sc.focusX || 0.5);
      const offsetY = (vh - drawH) * 0.5;
      let sx = offsetX + sc.targetX * drawW;
      let sy = offsetY + sc.targetY * drawH;
      // Keep comfortably inside safe viewport edges on narrow phones
      const padX = Math.min(82, vw * 0.22);
      const padTop = 86;
      const padBot = 104;
      sx = Math.max(padX, Math.min(vw - padX, sx));
      sy = Math.max(padTop, Math.min(vh - padBot, sy));
      return { x: sx, y: sy };
    }

    function positionHotspot() {
      const sc = SCENES[sceneIdx];
      if (!sc) return;
      const pt = projectTarget(sc);
      hotspot.style.left = pt.x + "px";
      hotspot.style.top = pt.y + "px";
      hotspot.style.setProperty("--sf-glow-core", sc.glowCore);
      hotspot.style.setProperty("--sf-glow-mid", sc.glowMid);
      hotspot.style.setProperty("--sf-ring-col", sc.ringCol);
      hotspot.style.setProperty("--sf-ring-glow", sc.ringGlow);
      degPill.textContent = sc.degText;
    }

    function updateDots() {
      dotBtns.forEach((d, i) => {
        d.classList.toggle("is-current", i === sceneIdx);
        d.classList.toggle("is-done", i < sceneIdx);
      });
    }

    function loadIntoLayer(layer, sc) {
      const objPos = Math.round((sc.focusX || 0.5) * 100) + "% 50%";
      layer.poster.style.objectPosition = objPos;
      layer.vid.style.objectPosition = objPos;
      layer.poster.src = sc.jpg;
      if (layer.vid.dataset.sceneId !== sc.id) {
        layer.vid.dataset.sceneId = sc.id;
        layer.vid.src = sc.vid;
        layer.vid.load();
      }
      layer.vid.currentTime = 0;
      const p = layer.vid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }

    function enterScene(idx) {
      if (!running) return;
      clearTimers();
      if (cb.onStop) cb.onStop();

      sceneIdx = idx;
      phase = "intro";
      const sc = SCENES[sceneIdx];
      updateDots();
      hotspot.classList.remove("is-visible");
      chordRibbon.classList.remove("is-visible");
      replayBtn.classList.remove("is-visible");

      // Crossfade to the next video layer seamlessly
      const nextIdx = activeLayer === 0 ? 1 : 0;
      const nextLayer = nextIdx === 0 ? layerA : layerB;
      const prevLayer = activeLayer === 0 ? layerA : layerB;

      loadIntoLayer(nextLayer, sc);
      nextLayer.wrap.classList.add("is-active");
      prevLayer.wrap.classList.remove("is-active");
      activeLayer = nextIdx;

      // Pause previous video after crossfade completes to save battery/CPU
      after(1050, () => {
        if (prevLayer !== (activeLayer === 0 ? layerA : layerB)) {
          try { prevLayer.vid.pause(); } catch (e) { /* ignore */ }
        }
      });

      positionHotspot();

      // Gentle welcoming arpeggio from jj's chromatic recordings
      after(350, () => {
        if (paused) return;
        if (cb.onArpeggio) cb.onArpeggio(sc.chord, 220, 0.56);
      });

      // Ana narrates the story beat
      after(650, () => {
        if (paused) return;
        const durMs = cb.onSpeak ? cb.onSpeak(sc.introKey) : 0;
        const waitMs = Math.max(2400, (durMs || 2600) + 380);
        after(waitMs, () => {
          if (paused) return;
          beginWaiting();
        });
      });
    }

    function beginWaiting() {
      if (!running || phase === "payoff" || phase === "finale_done") return;
      phase = "waiting";
      const sc = SCENES[sceneIdx];
      positionHotspot();
      hotspot.classList.add("is-visible");

      const pt = projectTarget(sc);
      spawnBurst(pt.x, pt.y, sc.sparkleCols, 16);

      if (cb.onSpeak) cb.onSpeak(sc.promptKey);

      // Gentle toddler reminder if she hasn't tapped after 11s
      scheduleNudge();
    }

    function scheduleNudge() {
      after(11000, () => {
        if (!running || paused || phase !== "waiting") return;
        const sc = SCENES[sceneIdx];
        const pt = projectTarget(sc);
        spawnBurst(pt.x, pt.y, sc.sparkleCols, 14);
        if (cb.onSpeak) cb.onSpeak("nudge");
        scheduleNudge();
      });
    }

    function triggerPayoff() {
      if (!running || phase !== "waiting") return;
      clearTimers();
      phase = "payoff";
      paused = false;
      updatePauseIcon();

      const sc = SCENES[sceneIdx];
      hotspot.classList.remove("is-visible");

      const pt = projectTarget(sc);
      spawnBurst(pt.x, pt.y, sc.sparkleCols, sc.isFinale ? 72 : 48);

      // Show gentle golden harmony ribbon
      chordRibbon.textContent = sc.chordName + "  ·  " + sc.degText;
      chordRibbon.classList.add("is-visible");

      if (sc.isFinale) {
        // Grand 4-chord finale progression using jj's real C4..B4 recordings!
        if (cb.onChord) cb.onChord([0, 2, 4]);
        after(650, () => {
          spawnBurst(vw * 0.35, vh * 0.38, sc.sparkleCols, 32);
          if (cb.onChord) cb.onChord([3, 5, 0]);
        });
        after(1300, () => {
          spawnBurst(vw * 0.65, vh * 0.36, sc.sparkleCols, 32);
          if (cb.onChord) cb.onChord([4, 6, 1]);
        });
        after(1950, () => {
          spawnBurst(vw * 0.5, vh * 0.34, sc.sparkleCols, 64);
          if (cb.onChord) cb.onChord(sc.chord);
          if (cb.onMelody) cb.onMelody([0, 2, 4, 6], 180, 0.72);
        });
        after(2550, () => {
          const durMs = cb.onSpeak ? cb.onSpeak(sc.joyKey) : 0;
          const finishMs = Math.max(2600, (durMs || 2800) + 600);
          after(finishMs, () => {
            phase = "finale_done";
            chordRibbon.classList.remove("is-visible");
            replayBtn.classList.add("is-visible");
          });
        });
      } else {
        // Lush chord + playful rising melodic phrase from jj's recordings
        if (cb.onChord) cb.onChord(sc.chord);
        after(420, () => {
          if (cb.onMelody) cb.onMelody(sc.melody, 210, 0.74);
        });
        after(1150, () => {
          const durMs = cb.onSpeak ? cb.onSpeak(sc.joyKey) : 0;
          const nextMs = Math.max(2100, (durMs || 2200) + 550);
          after(nextMs, () => {
            if (!paused && running) enterScene(sceneIdx + 1);
          });
        });
      }
    }

    // Event wiring: tapping the glowing hotspot OR anywhere on the storybook stage during waiting triggers payoff
    hotspot.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (phase === "waiting") triggerPayoff();
    });

    stage.addEventListener("pointerdown", () => {
      if (!running) return;
      if (phase === "waiting") {
        triggerPayoff();
      } else if (phase === "intro") {
        // Gentle sparkle where Blue touched even while watching the intro
        const sc = SCENES[sceneIdx];
        if (sc) {
          const pt = projectTarget(sc);
          spawnBurst(pt.x, pt.y, sc.sparkleCols, 10);
        }
      }
    });

    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!running) return;
      paused = !paused;
      updatePauseIcon();
      const curLayer = activeLayer === 0 ? layerA : layerB;
      if (paused) {
        clearTimers();
        if (cb.onStop) cb.onStop();
        try { curLayer.vid.pause(); } catch (err) { /* ignore */ }
      } else {
        const p = curLayer.vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        if (phase === "intro") {
          beginWaiting();
        } else if (phase === "waiting") {
          scheduleNudge();
        } else if (phase === "payoff" && sceneIdx < SCENES.length - 1) {
          enterScene(sceneIdx + 1);
        }
      }
    });

    replayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!running) return;
      replayBtn.classList.remove("is-visible");
      if (cb.onSpeak) cb.onSpeak("again");
      after(900, () => enterScene(0));
    });

    function drawStar(x, y, r, alpha, col) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.translate(x, y);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.45, Math.sin(a + Math.PI / 4) * r * 0.45);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, vw, vh);

      // Gentle floating Disney fireflies
      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        f.x += f.vx;
        f.y += f.vy;
        f.ph += f.sp;
        if (f.y < -12) { f.y = vh + 12; f.x = Math.random() * vw; }
        if (f.x < -12) f.x = vw + 12;
        if (f.x > vw + 12) f.x = -12;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(f.ph));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.2);
        g.addColorStop(0, "rgba(255, 248, 200, " + a.toFixed(3) + ")");
        g.addColorStop(1, "rgba(255, 224, 120, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Payoff bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.055;
        p.life -= p.decay;
        if (p.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        if (p.star) {
          drawStar(p.x, p.y, p.r * p.life, p.life, p.col);
        } else {
          ctx.save();
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.col;
          ctx.shadowColor = p.col;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    function resize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(vw * dpr);
      canvasEl.height = Math.round(vh * dpr);
      canvasEl.style.width = vw + "px";
      canvasEl.style.height = vh + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      positionHotspot();
    }

    function start() {
      running = true;
      paused = false;
      updatePauseIcon();
      resize();
      initFireflies();
      bursts.length = 0;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
      enterScene(0);
    }

    function stop() {
      running = false;
      paused = false;
      phase = "idle";
      clearTimers();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      hotspot.classList.remove("is-visible");
      chordRibbon.classList.remove("is-visible");
      replayBtn.classList.remove("is-visible");
      try { layerA.vid.pause(); } catch (e) { /* ignore */ }
      try { layerB.vid.pause(); } catch (e) { /* ignore */ }
    }

    function onKey(key) {
      if (!running) return;
      if (key === " " || key === "Enter") {
        if (phase === "waiting") triggerPayoff();
        else if (phase === "finale_done") enterScene(0);
      } else if (key === "ArrowRight" && sceneIdx < SCENES.length - 1) {
        enterScene(sceneIdx + 1);
      } else if (key === "ArrowLeft" && sceneIdx > 0) {
        enterScene(sceneIdx - 1);
      }
    }

    return {
      start,
      stop,
      resize,
      onKey,
      getState: () => ({ sceneIdx, phase, paused, sceneId: SCENES[sceneIdx] && SCENES[sceneIdx].id })
    };
  }

  window.SingingForest = {
    create,
    SCENES,
    VOICE_KEYS
  };
})();
