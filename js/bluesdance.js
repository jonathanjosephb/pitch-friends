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
      vid: "video/bluesdance/s1.mp4?v=v9k",
      jpg: "video/bluesdance/s1.jpg?v=v9k",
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
      vid: "video/bluesdance/s2.mp4?v=v9k",
      jpg: "video/bluesdance/s2.jpg?v=v9k",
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
      vid: "video/bluesdance/s3.mp4?v=v9k",
      jpg: "video/bluesdance/s3.jpg?v=v9k",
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
      vid: "video/bluesdance/s4.mp4?v=v9k",
      jpg: "video/bluesdance/s4.jpg?v=v9k",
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
      vid: "video/bluesdance/s5.mp4?v=v9k",
      jpg: "video/bluesdance/s5.jpg?v=v9k",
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
      vid: "video/bluesdance/s6.mp4?v=v9k",
      jpg: "video/bluesdance/s6.jpg?v=v9k",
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
      vid: "video/bluesdance/s7.mp4?v=v9k",
      jpg: "video/bluesdance/s7.jpg?v=v9k",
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
      vid: "video/bluesdance/s8.mp4?v=v9k",
      jpg: "video/bluesdance/s8.jpg?v=v9k",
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
      vid: "video/bluesdance/s9.mp4?v=v9k",
      jpg: "video/bluesdance/s9.jpg?v=v9k",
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
      vid: "video/bluesdance/s10.mp4?v=v9k",
      jpg: "video/bluesdance/s10.jpg?v=v9k",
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
      vid: "video/bluesdance/s11.mp4?v=v9k",
      jpg: "video/bluesdance/s11.jpg?v=v9k",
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
      vid: "video/bluesdance/s12.mp4?v=v9k",
      jpg: "video/bluesdance/s12.jpg?v=v9k",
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
        if (i === sceneIdx && (phase === "loading" || phase === "intro")) return;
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

    let loadCounter = 0;
    let displayedLayer = null;
    let fading = null;
    let visualToken = 0;
    let fadeTimer = 0;
    let preloadTimer = 0;
    let speechKey = null;
    let interruptedSpeech = null;
    let storyStarted = false;
    let notePlayed = false;
    let introStarted = false;
    let introDone = false;
    let promptDone = false;
    let joyDone = false;
    let finaleIndex = -1;
    let revealedAt = 0;

    function otherLayer(layer) {
      return layer === layerA ? layerB : layerA;
    }

    function hideLayer(layer) {
      layer.wrap.style.transition = "none";
      layer.wrap.classList.remove("is-active", "is-below");
      layer.wrap.style.zIndex = "0";
      if (layer.vid) {
        try { layer.vid.pause(); } catch (e) { /* ignore */ }
      }
    }

    function releaseLayer(layer) {
      layer.loadToken = ++loadCounter;
      if (layer.cleanup) {
        layer.cleanup();
        layer.cleanup = null;
      }
      if (layer.vid) {
        const v = layer.vid;
        v.classList.remove("is-video-ready");
        try {
          v.pause();
          v.removeAttribute("src");
          v.load();
        } catch (e) { /* ignore */ }
      }
      layer.wrap.replaceChildren();
      layer.vid = null;
      layer.poster = null;
      layer.ambient = null;
      layer.sceneIdx = -1;
      layer.decoded = false;
      layer.videoReady = false;
      layer.consumed = false;
      layer.ready = Promise.resolve(false);
      delete layer.wrap.dataset.scene;
    }

    function decodeImage(img) {
      return new Promise((resolve) => {
        let done = false;
        let timer = 0;
        const finish = (ok) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          img.removeEventListener("load", onLoad);
          img.removeEventListener("error", onError);
          resolve(ok);
        };
        const loaded = () => img.complete && img.naturalWidth > 0;
        const onLoad = () => {
          if (!loaded()) { finish(false); return; }
          if (typeof img.decode === "function") {
            img.decode().then(() => finish(true), () => finish(loaded()));
          } else finish(true);
        };
        const onError = () => finish(false);
        img.addEventListener("load", onLoad);
        img.addEventListener("error", onError);
        timer = setTimeout(() => finish(loaded()), 8000);
        if (typeof img.decode === "function") {
          img.decode().then(() => finish(true), () => {
            if (loaded()) finish(true);
            else if (img.complete) finish(false);
          });
        } else if (img.complete) {
          finish(loaded());
        }
      });
    }

    function prepareLayer(layer, idx) {
      if (layer.sceneIdx === idx && !layer.consumed && layer.vid) return layer.ready;
      hideLayer(layer);
      releaseLayer(layer);

      const sc = SCENES[idx];
      const token = layer.loadToken;
      layer.sceneIdx = idx;
      layer.wrap.dataset.scene = sc.id;

      // Fresh elements cannot retain a previous scene's compositor frame on Safari.
      const ambient = document.createElement("img");
      ambient.className = "bd-ambient";
      ambient.alt = "";
      ambient.decoding = "sync";
      const poster = document.createElement("img");
      poster.className = "bd-poster";
      poster.alt = "";
      poster.decoding = "sync";
      const vid = document.createElement("video");
      vid.className = "bd-video";
      vid.muted = true;
      vid.defaultMuted = true;
      vid.loop = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.controls = false;
      vid.disablePictureInPicture = true;
      vid.setAttribute("muted", "");
      vid.setAttribute("loop", "");
      vid.setAttribute("autoplay", "");
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      vid.preload = "auto";
      vid.dataset.sceneId = sc.id;

      layer.ambient = ambient;
      layer.poster = poster;
      layer.vid = vid;
      ambient.src = sc.jpg;
      poster.src = sc.jpg;
      layer.wrap.appendChild(ambient);
      layer.wrap.appendChild(poster);
      layer.wrap.appendChild(vid);

      const expectedVideo = new URL(sc.vid, document.baseURI).href;
      let frameId = null;
      let poll = 0;
      let fallbackRaf = 0;
      let lastPlayTry = 0;
      let disposed = false;
      const current = () => !disposed && running && layer.loadToken === token && layer.vid === vid;
      const isWanted = () => current() && !paused &&
        (layer === displayedLayer || (fading && (fading.next === layer || fading.prev === layer)));
      const hasFrame = () => current() && vid.currentSrc === expectedVideo &&
        vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0;

      function markReady() {
        if (!hasFrame()) return false;
        layer.videoReady = true;
        vid.dataset.frameScene = sc.id;
        vid.classList.add("is-video-ready");
        clearInterval(poll);
        poll = 0;
        return true;
      }

      function onFrame() {
        frameId = null;
        if (!current() || layer.videoReady) return;
        if (!markReady()) frameId = vid.requestVideoFrameCallback(onFrame);
      }

      function onCanPlay() {
        if (isWanted() && vid.paused) playLayer(layer);
      }

      function onPlayingOrTime() {
        if (!current() || layer.videoReady) return;
        if (hasFrame() && (!vid.paused || vid.currentTime > 0)) {
          if (vid.currentTime > 0 || vid.readyState >= 3) markReady();
        }
      }

      vid.addEventListener("loadeddata", onCanPlay);
      vid.addEventListener("canplay", onCanPlay);
      vid.addEventListener("playing", onPlayingOrTime);
      vid.addEventListener("timeupdate", onPlayingOrTime);

      const supportsFrames = typeof vid.requestVideoFrameCallback === "function";
      vid.src = sc.vid;
      vid.load();
      if (supportsFrames) frameId = vid.requestVideoFrameCallback(onFrame);

      poll = setInterval(() => {
        if (!current()) { clearInterval(poll); poll = 0; return; }
        if (layer.videoReady) { clearInterval(poll); poll = 0; return; }
        if (isWanted() && vid.paused && !vid.error && vid.readyState >= 1) {
          const now = performance.now();
          if (now - lastPlayTry >= 450) {
            lastPlayTry = now;
            playLayer(layer);
          }
        }
        if (!hasFrame() || vid.paused || vid.currentTime <= 0) return;
        if (fallbackRaf) return;
        fallbackRaf = requestAnimationFrame(() => {
          fallbackRaf = requestAnimationFrame(() => {
            fallbackRaf = 0;
            if (current()) markReady();
          });
        });
      }, 150);

      layer.cleanup = () => {
        disposed = true;
        clearInterval(poll);
        vid.removeEventListener("loadeddata", onCanPlay);
        vid.removeEventListener("canplay", onCanPlay);
        vid.removeEventListener("playing", onPlayingOrTime);
        vid.removeEventListener("timeupdate", onPlayingOrTime);
        if (fallbackRaf) cancelAnimationFrame(fallbackRaf);
        if (frameId !== null && typeof vid.cancelVideoFrameCallback === "function") {
          vid.cancelVideoFrameCallback(frameId);
        }
      };

      const posterReady = decodeImage(poster);
      const ambientReady = decodeImage(ambient);
      layer.ready = Promise.all([
        posterReady,
        vw > vh ? ambientReady : Promise.resolve(true)
      ]).then(async ([posterOk]) => {
        if (!current()) return false;
        if (posterOk) {
          layer.decoded = true;
          return true;
        }
        // If the still image fails, wait for a real video frame instead.
        return new Promise((resolve) => {
          const started = performance.now();
          const check = () => {
            if (!current()) { resolve(false); return; }
            if (layer.videoReady || hasFrame()) {
              markReady();
              resolve(layer.videoReady);
              return;
            }
            if (performance.now() - started > 8000) { resolve(false); return; }
            if (!paused && !vid.error && vid.paused) {
              const p = vid.play();
              if (p && p.catch) p.catch(() => {});
            }
            setTimeout(check, 100);
          };
          check();
        });
      });
      return layer.ready;
    }

    function playLayer(layer) {
      if (!running || paused || !layer || !layer.vid) return;
      const vid = layer.vid;
      const token = layer.loadToken;
      try {
        const p = vid.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            const wanted = running && !paused &&
              (layer === displayedLayer || (fading && fading.prev === layer));
            if (layer.loadToken === token && !wanted) {
              try { vid.pause(); } catch (e) { /* ignore */ }
            }
          }).catch(() => {});
        }
      } catch (e) { /* poster remains visible */ }
    }

    function completeFade() {
      clearTimeout(fadeTimer);
      fadeTimer = 0;
      if (!fading) return;
      const { prev, next } = fading;
      fading = null;
      next.wrap.style.transition = "none";
      next.wrap.classList.remove("is-below");
      next.wrap.classList.add("is-active");
      next.wrap.style.zIndex = "2";
      if (prev && prev !== next) hideLayer(prev);
    }

    function preloadFollowing() {
      clearTimeout(preloadTimer);
      preloadTimer = 0;
      if (!running || fading || !displayedLayer) return;
      if (displayedLayer.sceneIdx !== sceneIdx) return;
      const next = otherLayer(displayedLayer);
      prepareLayer(next, (sceneIdx + 1) % SCENES.length);
    }

    function showScene(idx) {
      clearTimeout(preloadTimer);
      preloadTimer = 0;
      completeFade();
      const myVisual = ++visualToken;
      const prev = displayedLayer;
      const next = prev ? otherLayer(prev) : layerA;
      const ready = prepareLayer(next, idx);
      const token = next.loadToken;

      ready.then((ok) => {
        if (!running || myVisual !== visualToken || next.loadToken !== token) return;
        if (!ok) {
          // Keep the previous scene on screen if the new media could not load.
          // Still allow the story to continue rather than trapping the child.
          startStory();
          return;
        }
        next.consumed = true;
        next.wrap.style.transition = "none";
        next.wrap.classList.remove("is-active", "is-below");
        next.wrap.style.zIndex = "2";
        if (prev) {
          prev.wrap.style.transition = "none";
          prev.wrap.classList.remove("is-active");
          prev.wrap.classList.add("is-below");
          prev.wrap.style.zIndex = "1";
        }
        // Commit the transparent starting state before enabling the fade.
        void next.wrap.offsetWidth;
        next.wrap.style.transition = "";
        next.wrap.classList.add("is-active");
        displayedLayer = next;
        activeLayer = next === layerA ? 0 : 1;
        fading = { prev, next, started: performance.now() };
        revealedAt = performance.now();
        playLayer(next);

        const finish = () => {
          if (!running || myVisual !== visualToken || !fading) return;
          const opacity = parseFloat(getComputedStyle(next.wrap).opacity);
          if (opacity < 0.999 && performance.now() - fading.started < 1500) {
            fadeTimer = setTimeout(finish, 50);
            return;
          }
          completeFade();
          preloadTimer = setTimeout(() => {
            preloadTimer = 0;
            if (running && myVisual === visualToken) preloadFollowing();
          }, 100);
        };
        fadeTimer = setTimeout(finish, 550);
        startStory();
      });
    }

    function speak(key) {
      const my = seq;
      speechActive = true;
      speechKey = key;
      let ret = 0;
      try { ret = cb.onSpeak ? cb.onSpeak(key) : 0; } catch (e) { ret = 0; }
      const p = (ret && typeof ret.then === "function") ? ret : Promise.resolve();
      speechDone = p.then(() => {
        if (my === seq && speechKey === key) {
          speechActive = false;
          speechKey = null;
        }
      }, () => {
        if (my === seq && speechKey === key) {
          speechActive = false;
          speechKey = null;
        }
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
      if (!running || !SCENES[idx]) return;
      clearTimers();
      seq++;
      speechActive = false;
      speechKey = null;
      interruptedSpeech = null;
      speechDone = Promise.resolve();
      if (cb.onStop) cb.onStop();

      sceneIdx = idx;
      phase = "loading";
      storyStarted = false;
      notePlayed = false;
      introStarted = false;
      introDone = false;
      promptDone = false;
      joyDone = false;
      finaleIndex = -1;
      updateDots();
      hotspot.classList.remove("is-visible");
      hotspot.classList.add("is-reset");
      chordRibbon.classList.remove("is-visible");
      replayBtn.classList.remove("is-visible");
      bursts.length = 0;
      showScene(idx);
    }

    function playSceneNote() {
      if (notePlayed) return;
      notePlayed = true;
      if (cb.onNote) cb.onNote(SCENES[sceneIdx].noteIdx, 0.8);
    }

    function schedulePrompt() {
      const my = seq;
      after(1800, () => {
        if (!alive(my) || promptDone) return;
        if (phase !== "intro" && phase !== "waiting") return;
        if (phase === "intro" || speechActive) {
          schedulePrompt();
          return;
        }
        promptDone = true;
        speak(SCENES[sceneIdx].promptKey);
      });
    }

    function playIntro() {
      const my = seq;
      introStarted = true;
      speak(SCENES[sceneIdx].introKey).then(() => {
        if (!alive(my)) return;
        introDone = true;
        schedulePrompt();
      });
    }

    function startStory() {
      if (!running || storyStarted) return;
      if (paused) {
        phase = "intro";
        return;
      }
      storyStarted = true;
      phase = "intro";
      const my = seq;
      after(150, () => {
        if (alive(my)) playSceneNote();
      });
      after(200, () => {
        if (alive(my)) playIntro();
      });
      after(1000, () => {
        if (alive(my) && phase === "intro") beginWaiting();
      });
    }

    function beginWaiting() {
      if (!running || paused || phase === "payoff" || phase === "finale_done" ||
          phase === "replaying" || phase === "loading" || phase === "waiting") return;
      phase = "waiting";
      const sc = SCENES[sceneIdx];
      positionHotspot();
      hotspot.classList.remove("is-reset");
      hotspot.classList.add("is-visible");

      const pt = projectTarget(sc);
      spawnBurst(pt.x, pt.y, sc.sparkleCols, 16);
      scheduleNudge();
    }

    function scheduleNudge() {
      const my = seq;
      after(6500, () => {
        if (!alive(my) || phase !== "waiting") return;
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

    function playFinaleNote() {
      const my = seq;
      if (!alive(my) || phase !== "payoff") return;
      const sc = SCENES[sceneIdx];
      if (finaleIndex < 12) {
        const i = finaleIndex++;
        spawnBurst(vw * (0.16 + 0.06 * i), vh * 0.36, sc.sparkleCols, 22);
        let ret = null;
        try { ret = cb.onNote ? cb.onNote(i, 0.82) : null; } catch (e) { ret = null; }
        const done = (ret && typeof ret.then === "function") ? ret : Promise.resolve();
        done.then(() => {
          if (!alive(my) || phase !== "payoff") return;
          after(200, playFinaleNote);
        });
      } else {
        after(450, () => {
          if (!alive(my)) return;
          phase = "finale_done";
          chordRibbon.classList.remove("is-visible");
          replayBtn.classList.add("is-visible");
        });
      }
    }

    function afterJoy() {
      const my = seq;
      const sc = SCENES[sceneIdx];
      after(350, () => {
        if (!alive(my) || phase !== "payoff") return;
        if (sc.isFinale) {
          chordRibbon.textContent = "C · D♭ · D · E♭ · E · F · G♭ · G · A♭ · A · B♭ · B";
          finaleIndex = 0;
          playFinaleNote();
        } else {
          enterScene(sceneIdx + 1);
        }
      });
    }

    function playJoy() {
      const my = seq;
      if (!alive(my) || phase !== "payoff") return;
      speak(SCENES[sceneIdx].joyKey).then(() => {
        if (!alive(my) || phase !== "payoff") return;
        joyDone = true;
        afterJoy();
      });
    }

    function continuePayoff(gap) {
      const my = seq;
      whenSpeechDone().then(() => {
        if (!alive(my) || phase !== "payoff") return;
        after(gap, () => {
          if (alive(my) && phase === "payoff") playJoy();
        });
      });
    }

    function triggerPayoff() {
      if (!running || paused || phase !== "waiting") return;
      if (performance.now() - revealedAt < 550) return;
      clearTimers();
      phase = "payoff";

      const sc = SCENES[sceneIdx];
      hotspot.classList.remove("is-visible");

      const pt = projectTarget(sc);
      spawnBurst(pt.x, pt.y, sc.sparkleCols, sc.isFinale ? 72 : 48);

      chordRibbon.textContent = "Note " + sc.noteLetter;
      chordRibbon.classList.add("is-visible");

      if (cb.onNote) cb.onNote(sc.noteIdx, 0.88);
      continuePayoff(speechActive ? 200 : 400);
    }

    function isPrimaryPointer(e) {
      return e.isPrimary !== false && (e.button === undefined || e.button === 0);
    }

    hotspot.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (displayedLayer && displayedLayer.vid && displayedLayer.vid.paused && !paused) playLayer(displayedLayer);
      if (isPrimaryPointer(e) && phase === "waiting") triggerPayoff();
    });

    hotspot.addEventListener("click", (e) => {
      e.stopPropagation();
      // Assistive technology can activate a button without a pointer event.
      if (e.detail === 0 && phase === "waiting") triggerPayoff();
    });

    stage.addEventListener("pointerdown", (e) => {
      if (!running || paused || !isPrimaryPointer(e)) return;
      if (displayedLayer && displayedLayer.vid && displayedLayer.vid.paused) playLayer(displayedLayer);
      if (phase === "waiting") {
        triggerPayoff();
      } else if (phase === "intro") {
        const sc = SCENES[sceneIdx];
        if (sc) {
          const pt = projectTarget(sc);
          spawnBurst(pt.x, pt.y, sc.sparkleCols, 10);
        }
      }
    });

    function startReplaySpeech() {
      const my = seq;
      speak("again").then(() => {
        if (!alive(my) || phase !== "replaying") return;
        after(200, () => {
          if (alive(my) && phase === "replaying") enterScene(0);
        });
      });
    }

    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!running) return;
      paused = !paused;
      updatePauseIcon();
      if (paused) {
        interruptedSpeech = speechActive ? speechKey : null;
        clearTimers();
        seq++;
        speechActive = false;
        speechKey = null;
        speechDone = Promise.resolve();
        if (cb.onStop) cb.onStop();
        [layerA, layerB].forEach((layer) => {
          if (layer.vid) {
            try { layer.vid.pause(); } catch (err) { /* ignore */ }
          }
        });
        hotspot.classList.remove("is-visible");
        replayBtn.classList.remove("is-visible");
      } else {
        if (displayedLayer) playLayer(displayedLayer);
        if (fading && fading.prev) playLayer(fading.prev);
        const interrupted = interruptedSpeech;
        interruptedSpeech = null;
        const sc = SCENES[sceneIdx];

        if (phase === "loading") return;
        if (!storyStarted) {
          startStory();
          return;
        }
        if (phase === "intro" || phase === "waiting") {
          if (phase === "intro") {
            beginWaiting();
          } else {
            hotspot.classList.add("is-visible");
            scheduleNudge();
          }
          if (!notePlayed && !introStarted) playSceneNote();
          if (!introStarted || interrupted === sc.introKey) {
            playIntro();
          } else if (interrupted) {
            speak(interrupted);
          } else if (introDone && !promptDone) {
            schedulePrompt();
          }
        } else if (phase === "payoff") {
          if (finaleIndex >= 0) {
            playFinaleNote();
          } else if (joyDone) {
            afterJoy();
          } else if (interrupted && interrupted !== sc.joyKey) {
            speak(interrupted);
            continuePayoff(200);
          } else {
            playJoy();
          }
        } else if (phase === "replaying") {
          startReplaySpeech();
        } else if (phase === "finale_done") {
          replayBtn.classList.add("is-visible");
        }
      }
    });

    function requestReplay() {
      if (!running || paused || phase !== "finale_done") return;
      clearTimers();
      seq++;
      phase = "replaying";
      replayBtn.classList.remove("is-visible");
      hotspot.classList.remove("is-visible");
      startReplaySpeech();
    }

    replayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      requestReplay();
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

    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;
    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      if (w === lastW && h === lastH && d === lastDpr) return;
      lastW = w;
      lastH = h;
      lastDpr = d;
      vw = w;
      vh = h;
      dpr = d;
      canvasEl.width = Math.round(vw * dpr);
      canvasEl.height = Math.round(vh * dpr);
      canvasEl.style.width = vw + "px";
      canvasEl.style.height = vh + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      positionHotspot();
    }

    function start() {
      if (running) stop();
      running = true;
      paused = false;
      updatePauseIcon();
      resize();
      initFireflies();
      bursts.length = 0;
      ctx.clearRect(0, 0, vw, vh);
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
      enterScene(0);
    }

    function stop() {
      running = false;
      paused = false;
      phase = "idle";
      seq++;
      visualToken++;
      speechActive = false;
      speechKey = null;
      interruptedSpeech = null;
      clearTimers();
      clearTimeout(fadeTimer);
      clearTimeout(preloadTimer);
      fadeTimer = 0;
      preloadTimer = 0;
      fading = null;
      displayedLayer = null;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      hotspot.classList.remove("is-visible");
      chordRibbon.classList.remove("is-visible");
      replayBtn.classList.remove("is-visible");
      [layerA, layerB].forEach((layer) => {
        hideLayer(layer);
        releaseLayer(layer);
      });
      bursts.length = 0;
      ctx.clearRect(0, 0, vw, vh);
      updatePauseIcon();
    }

    function onKey(key) {
      if (!running) return;
      if (key === " " || key === "Enter") {
        if (paused) return;
        if (phase === "waiting") triggerPayoff();
        else if (phase === "finale_done") requestReplay();
      } else if (key === "ArrowRight" && sceneIdx < SCENES.length - 1) {
        paused = false;
        updatePauseIcon();
        enterScene(sceneIdx + 1);
      } else if (key === "ArrowLeft" && sceneIdx > 0) {
        paused = false;
        updatePauseIcon();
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
