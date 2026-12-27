/* Mode 47: Blue's Perfect Pitch Dance (js/bluesdance.js)
   An auto-progressing full-bleed classic 1950s Disney interactive storybook film
   starring Blue and her dancing animal friends, explaining what perfect pitch is
   across all 12 chromatic notes (C, D♭, D, E♭, E, F, G♭, G, A♭, A, B♭, B) from jj's real C4..B4 recordings, with v9a unclipped narration. */
(function () {
  "use strict";

  const IMG_W = 540;
  const IMG_H = 960;

  const SCENES = [
    {
      id: "s1",
      title: "Baby Bear's Sunlit Glade",
      vid: "video/bluesdance/s1.mp4",
      jpg: "video/bluesdance/s1.jpg",
      focusX: 0.50,
      targetX: 0.62,
      targetY: 0.46,
      noteIdx: 0,
      noteLetter: "C",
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
      title: "Squirrel's Golden Acorn Clearing",
      vid: "video/bluesdance/s2.mp4",
      jpg: "video/bluesdance/s2.jpg",
      focusX: 0.50,
      targetX: 0.62,
      targetY: 0.46,
      noteIdx: 1,
      noteLetter: "D♭",
      introKey: "s2_intro",
      promptKey: "s2_prompt",
      joyKey: "s2_joy",
      glowCore: "rgba(255, 214, 170, 0.36)",
      glowMid: "rgba(232, 150, 78, 0.18)",
      ringCol: "rgba(255, 226, 190, 0.92)",
      ringGlow: "rgba(240, 160, 90, 0.8)",
      sparkleCols: ["#ffe0b8", "#f0a05a", "#fff5c2", "#ffffff"]
    },
    {
      id: "s3",
      title: "Bunny's Wildflower Meadow",
      vid: "video/bluesdance/s3.mp4",
      jpg: "video/bluesdance/s3.jpg",
      focusX: 0.50,
      targetX: 0.64,
      targetY: 0.46,
      noteIdx: 2,
      noteLetter: "D",
      introKey: "s3_intro",
      promptKey: "s3_prompt",
      joyKey: "s3_joy",
      glowCore: "rgba(186, 250, 255, 0.36)",
      glowMid: "rgba(116, 226, 255, 0.18)",
      ringCol: "rgba(214, 252, 255, 0.92)",
      ringGlow: "rgba(110, 232, 255, 0.8)",
      sparkleCols: ["#d6fcff", "#7de8ff", "#fff5c2", "#ffffff"]
    },
    {
      id: "s4",
      title: "Baby Fawn's Birch Grove",
      vid: "video/bluesdance/s4.mp4",
      jpg: "video/bluesdance/s4.jpg",
      focusX: 0.50,
      targetX: 0.62,
      targetY: 0.46,
      noteIdx: 3,
      noteLetter: "E♭",
      introKey: "s4_intro",
      promptKey: "s4_prompt",
      joyKey: "s4_joy",
      glowCore: "rgba(198, 255, 206, 0.36)",
      glowMid: "rgba(120, 220, 140, 0.18)",
      ringCol: "rgba(214, 255, 220, 0.92)",
      ringGlow: "rgba(120, 224, 146, 0.8)",
      sparkleCols: ["#d8ffd8", "#8ce89e", "#fff5c2", "#ffffff"]
    },
    {
      id: "s5",
      title: "Red Fox's Firefly Waltz",
      vid: "video/bluesdance/s5.mp4",
      jpg: "video/bluesdance/s5.jpg",
      focusX: 0.50,
      targetX: 0.62,
      targetY: 0.46,
      noteIdx: 4,
      noteLetter: "E",
      introKey: "s5_intro",
      promptKey: "s5_prompt",
      joyKey: "s5_joy",
      glowCore: "rgba(255, 238, 160, 0.38)",
      glowMid: "rgba(255, 196, 72, 0.2)",
      ringCol: "rgba(255, 240, 175, 0.92)",
      ringGlow: "rgba(255, 194, 66, 0.82)",
      sparkleCols: ["#fff2a6", "#ffbe4f", "#9be7ff", "#ffffff"]
    },
    {
      id: "s6",
      title: "Duckling's Sparkling Pond",
      vid: "video/bluesdance/s6.mp4",
      jpg: "video/bluesdance/s6.jpg",
      focusX: 0.50,
      targetX: 0.64,
      targetY: 0.48,
      noteIdx: 5,
      noteLetter: "F",
      introKey: "s6_intro",
      promptKey: "s6_prompt",
      joyKey: "s6_joy",
      glowCore: "rgba(232, 198, 255, 0.36)",
      glowMid: "rgba(182, 134, 255, 0.2)",
      ringCol: "rgba(242, 220, 255, 0.92)",
      ringGlow: "rgba(196, 146, 255, 0.82)",
      sparkleCols: ["#f0d6ff", "#c792ff", "#ffe99e", "#ffffff"]
    },
    {
      id: "s7",
      title: "Hedgehog's Apple Orchard",
      vid: "video/bluesdance/s7.mp4",
      jpg: "video/bluesdance/s7.jpg",
      focusX: 0.50,
      targetX: 0.64,
      targetY: 0.48,
      noteIdx: 6,
      noteLetter: "G♭",
      introKey: "s7_intro",
      promptKey: "s7_prompt",
      joyKey: "s7_joy",
      glowCore: "rgba(255, 206, 226, 0.36)",
      glowMid: "rgba(255, 140, 186, 0.2)",
      ringCol: "rgba(255, 220, 234, 0.92)",
      ringGlow: "rgba(255, 150, 196, 0.82)",
      sparkleCols: ["#ffd6e8", "#ff9ec8", "#fff5c2", "#ffffff"]
    },
    {
      id: "s8",
      title: "Owl's Twilight Lanterns",
      vid: "video/bluesdance/s8.mp4",
      jpg: "video/bluesdance/s8.jpg",
      focusX: 0.50,
      targetX: 0.64,
      targetY: 0.46,
      noteIdx: 7,
      noteLetter: "G",
      introKey: "s8_intro",
      promptKey: "s8_prompt",
      joyKey: "s8_joy",
      glowCore: "rgba(255, 240, 178, 0.38)",
      glowMid: "rgba(255, 206, 102, 0.2)",
      ringCol: "rgba(255, 246, 198, 0.94)",
      ringGlow: "rgba(255, 212, 108, 0.85)",
      sparkleCols: ["#fff6c2", "#ffd26a", "#b8dcff", "#ffffff"]
    },
    {
      id: "s9",
      title: "Frog's Moonlit Lily-Pad Stream",
      vid: "video/bluesdance/s9.mp4",
      jpg: "video/bluesdance/s9.jpg",
      focusX: 0.50,
      targetX: 0.66,
      targetY: 0.5,
      noteIdx: 8,
      noteLetter: "A♭",
      introKey: "s9_intro",
      promptKey: "s9_prompt",
      joyKey: "s9_joy",
      glowCore: "rgba(186, 220, 255, 0.36)",
      glowMid: "rgba(110, 160, 255, 0.2)",
      ringCol: "rgba(214, 232, 255, 0.92)",
      ringGlow: "rgba(130, 176, 255, 0.82)",
      sparkleCols: ["#d6e8ff", "#8cb4ff", "#fff5c2", "#ffffff"]
    },
    {
      id: "s10",
      title: "Robin's Sunset Rainbow Meadow",
      vid: "video/bluesdance/s10.mp4",
      jpg: "video/bluesdance/s10.jpg",
      focusX: 0.50,
      targetX: 0.66,
      targetY: 0.46,
      noteIdx: 9,
      noteLetter: "A",
      introKey: "s10_intro",
      promptKey: "s10_prompt",
      joyKey: "s10_joy",
      glowCore: "rgba(255, 214, 170, 0.38)",
      glowMid: "rgba(255, 150, 110, 0.2)",
      ringCol: "rgba(255, 226, 196, 0.94)",
      ringGlow: "rgba(255, 160, 110, 0.85)",
      sparkleCols: ["#ffd8b0", "#ff9e78", "#ffe99e", "#ffffff"]
    },
    {
      id: "s11",
      title: "Baby Otter's Misty Brook",
      vid: "video/bluesdance/s11.mp4",
      jpg: "video/bluesdance/s11.jpg",
      focusX: 0.50,
      targetX: 0.66,
      targetY: 0.48,
      noteIdx: 10,
      noteLetter: "B♭",
      introKey: "s11_intro",
      promptKey: "s11_prompt",
      joyKey: "s11_joy",
      glowCore: "rgba(210, 236, 255, 0.36)",
      glowMid: "rgba(140, 190, 230, 0.2)",
      ringCol: "rgba(226, 242, 255, 0.92)",
      ringGlow: "rgba(150, 200, 240, 0.82)",
      sparkleCols: ["#e0f2ff", "#9cccf0", "#ffe8a3", "#ffffff"]
    },
    {
      id: "s12",
      title: "Starlit Perfect Pitch Finale",
      vid: "video/bluesdance/s12.mp4",
      jpg: "video/bluesdance/s12.jpg",
      focusX: 0.50,
      targetX: 0.5,
      targetY: 0.80,
      noteIdx: 11,
      noteLetter: "B",
      isFinale: true,
      introKey: "s12_intro",
      promptKey: "s12_prompt",
      joyKey: "s12_joy",
      glowCore: "rgba(255, 242, 196, 0.4)",
      glowMid: "rgba(255, 190, 232, 0.22)",
      ringCol: "rgba(255, 248, 214, 0.95)",
      ringGlow: "rgba(255, 214, 128, 0.88)",
      sparkleCols: ["#fff3b0", "#ff9ecd", "#8ce8ff", "#b8ff9e", "#ffffff"]
    }
  ];

  const VOICE_KEYS = [
    "s1_intro", "s1_prompt", "s1_joy", "s2_intro", "s2_prompt", "s2_joy", "s3_intro", "s3_prompt", "s3_joy", "s4_intro", "s4_prompt", "s4_joy", "s5_intro", "s5_prompt", "s5_joy", "s6_intro", "s6_prompt", "s6_joy", "s7_intro", "s7_prompt", "s7_joy", "s8_intro", "s8_prompt", "s8_joy", "s9_intro", "s9_prompt", "s9_joy", "s10_intro", "s10_prompt", "s10_joy", "s11_intro", "s11_prompt", "s11_joy", "s12_intro", "s12_prompt", "s12_joy", "nudge", "again"
  ];

  function create(sectionEl, canvasEl, callbacks) {
    const cb = callbacks || {};
    const ctx = canvasEl.getContext("2d");

    // Build DOM inside sectionEl (keeping existing exit button & canvas intact)
    const stage = document.createElement("div");
    stage.className = "bd-stage";

    function makeLayer(cls) {
      const wrap = document.createElement("div");
      wrap.className = "bd-layer " + cls;
      const ambient = document.createElement("img");
      ambient.className = "bd-ambient";
      ambient.alt = "";
      ambient.decoding = "async";
      const poster = document.createElement("img");
      poster.className = "bd-poster";
      poster.alt = "";
      poster.decoding = "async";
      const vid = document.createElement("video");
      vid.className = "bd-video";
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      vid.preload = "auto";
      wrap.appendChild(ambient);
      wrap.appendChild(poster);
      wrap.appendChild(vid);
      return { wrap, ambient, poster, vid };
    }

    const layerA = makeLayer("bd-layer-a");
    const layerB = makeLayer("bd-layer-b");
    const vignette = document.createElement("div");
    vignette.className = "bd-vignette";

    const hotspot = document.createElement("button");
    hotspot.type = "button";
    hotspot.className = "bd-hotspot";
    hotspot.setAttribute("aria-label", "Tap the glowing magic");
    hotspot.innerHTML =
      '<span class="bd-aura-outer"></span>' +
      '<span class="bd-aura-ripple"></span>' +
      '<span class="bd-aura-ring"></span>' +
      '<span class="bd-deg-pill">C</span>';
    const degPill = hotspot.querySelector(".bd-deg-pill");

    const chordRibbon = document.createElement("div");
    chordRibbon.className = "bd-chord-ribbon";
    chordRibbon.setAttribute("aria-live", "polite");

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "bd-dots";
    const dotBtns = SCENES.map((sc, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "bd-dot";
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
    pauseBtn.className = "bd-pause-btn";
    pauseBtn.setAttribute("aria-label", "Pause story");

    const replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.className = "bd-replay-btn";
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
    let seq = 0;            // invalidates pending speech continuations on scene change / stop
    let speechActive = false;
    let speechDone = Promise.resolve();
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
    // v9a: foreground uses object-fit: contain, so map image coords onto the
    // fully visible 4:3 rectangle (letterboxed/pillarboxed over the ambient backdrop).
    // v9b: portrait videos are native 9:16. On upright screens they fill the
    // viewport with object-fit: cover (no top/bottom bars). On landscape they
    // use object-fit: contain over the blurred matching backdrop.
    function projectTarget(sc) {
      const portrait = vh >= vw;
      const scale = portrait
        ? Math.max(vw / IMG_W, vh / IMG_H)
        : Math.min(vw / IMG_W, vh / IMG_H);
      const drawW = IMG_W * scale;
      const drawH = IMG_H * scale;
      const offsetX = (vw - drawW) * 0.5;
      const offsetY = (vh - drawH) * 0.5;
      let sx = offsetX + sc.targetX * drawW;
      let sy = offsetY + sc.targetY * drawH;
      const padX = Math.min(78, vw * 0.20);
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
      hotspot.style.setProperty("--bd-glow-core", sc.glowCore);
      hotspot.style.setProperty("--bd-glow-mid", sc.glowMid);
      hotspot.style.setProperty("--bd-ring-col", sc.ringCol);
      hotspot.style.setProperty("--bd-ring-glow", sc.ringGlow);
      degPill.textContent = sc.noteLetter;
    }

    function updateDots() {
      dotBtns.forEach((d, i) => {
        d.classList.toggle("is-current", i === sceneIdx);
        d.classList.toggle("is-done", i < sceneIdx);
      });
    }

    function loadIntoLayer(layer, sc) {
      layer.ambient.src = sc.jpg;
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

    function speak(key) {
      const my = seq;
      speechActive = true;
      let ret = 0;
      try { ret = cb.onSpeak ? cb.onSpeak(key) : 0; } catch (e) { ret = 0; }
      const p = (ret && typeof ret.then === "function") ? ret : Promise.resolve();
      speechDone = p.then(() => {
        if (my === seq) speechActive = false;
      }, () => {
        if (my === seq) speechActive = false;
      });
      return speechDone;
    }

    function whenSpeechDone() {
      return speechActive ? speechDone : Promise.resolve();
    }

    function alive(my) {
      return running && !paused && my === seq;
    }

    function enterScene(idx) {
      if (!running) return;
      clearTimers();
      seq++;
      speechActive = false;
      speechDone = Promise.resolve();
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
      after(600, () => {
        if (prevLayer !== (activeLayer === 0 ? layerA : layerB)) {
          try { prevLayer.vid.pause(); } catch (e) { /* ignore */ }
        }
      });

      positionHotspot();

      // One clear single note from jj's chromatic recordings (never a chord), right away
      after(150, () => {
        if (paused) return;
        if (cb.onNote) cb.onNote(sc.noteIdx, 0.8);
      });

      // Ana starts the story beat immediately. The follow-up prompt waits for the
      // intro's real ended event + ~1.8s, and only if Blue still hasn't tapped.
      const my = seq;
      after(200, () => {
        if (paused) return;
        speak(sc.introKey).then(() => {
          if (!alive(my)) return;
          after(1800, () => {
            if (!alive(my) || phase !== "waiting") return;
            if (speechActive) return;
            speak(sc.promptKey);
          });
        });
      });

      // Glowing tap target appears ~1s in, so Blue is never locked out during the intro
      after(1000, () => {
        if (paused) return;
        beginWaiting();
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

      // Gentle toddler reminder if she hasn't tapped after ~6.5s
      scheduleNudge();
    }

    function scheduleNudge() {
      const my = seq;
      after(6500, () => {
        if (!alive(my) || phase !== "waiting") return;
        // Never start a nudge while Ana is still speaking.
        if (speechActive) {
          scheduleNudge();
          return;
        }
        const sc = SCENES[sceneIdx];
        const pt = projectTarget(sc);
        spawnBurst(pt.x, pt.y, sc.sparkleCols, 14);
        speak("nudge");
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

      // Show the single note letter
      chordRibbon.textContent = "Note " + sc.noteLetter;
      chordRibbon.classList.add("is-visible");

      // Ring the single note immediately (jj's real recording)
      if (cb.onNote) cb.onNote(sc.noteIdx, 0.88);

      // If Ana is still speaking (intro or prompt), let that sentence finish.
      // Then play the joy clip ~200ms later, and advance only after joy's real ended event.
      const my = seq;
      const gap = speechActive ? 200 : 400;
      whenSpeechDone().then(() => {
        if (!alive(my) || phase !== "payoff") return;
        after(gap, () => {
          if (!alive(my) || phase !== "payoff") return;
          speak(sc.joyKey).then(() => {
            if (!alive(my) || phase !== "payoff") return;
            if (sc.isFinale) {
              // After celebrating A, wait ~350ms, then C D E F G A one-by-one (~550ms), then Watch Again
              after(350, () => {
                if (!alive(my) || phase !== "payoff") return;
                chordRibbon.textContent = "C · D♭ · D · E♭ · E · F · G♭ · G · A♭ · A · B♭ · B";
                for (let i = 0; i < 12; i++) {
                  after(i * 420, () => {
                    spawnBurst(vw * (0.16 + 0.06 * i), vh * 0.36, sc.sparkleCols, 22);
                    if (cb.onNote) cb.onNote(i, 0.82);
                  });
                }
                after(12 * 420 + 450, () => {
                  if (!alive(my)) return;
                  phase = "finale_done";
                  chordRibbon.classList.remove("is-visible");
                  replayBtn.classList.add("is-visible");
                });
              });
            } else {
              after(350, () => {
                if (!alive(my) || phase !== "payoff") return;
                enterScene(sceneIdx + 1);
              });
            }
          });
        });
      });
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
        seq++;
        speechActive = false;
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
      const my = seq;
      speak("again").then(() => {
        if (!running || my !== seq) return;
        after(200, () => {
          if (!running || my !== seq) return;
          enterScene(0);
        });
      });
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
      seq++;
      speechActive = false;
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

  window.BluesDance = {
    create,
    SCENES,
    VOICE_KEYS
  };
})();
