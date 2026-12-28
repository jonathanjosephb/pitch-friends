/* Mode 49: Blue's Enchanted Library (js/enchantedlibrary.js)
   Full-bleed Pixar/Disney interactive storybook starring Blue and her dancing
   friends across 12 chromatic single notes from jj's real C4..B4 recordings. */
(function () {
  "use strict";

  const IMG_W = 540;
  const IMG_H = 960;

  const SCENES = [
    {
        "id": "s1",
        "title": "Ollie's Golden Story Hall",
        "vid": "video/enchantedlibrary/s1.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s1.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 0,
        "noteLetter": "C",
        "introKey": "s1_intro",
        "promptKey": "s1_prompt",
        "joyKey": "s1_joy",
        "glowCore": "rgba(255, 220, 120, 0.38)",
        "glowMid": "rgba(255, 220, 120, 0.20)",
        "ringCol": "rgba(255, 220, 120, 0.95)",
        "ringGlow": "rgba(255, 220, 120, 0.84)",
        "sparkleCols": [
            "#ffdc78",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s2",
        "title": "Pip's Turquoise Page River",
        "vid": "video/enchantedlibrary/s2.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s2.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 1,
        "noteLetter": "D♭",
        "introKey": "s2_intro",
        "promptKey": "s2_prompt",
        "joyKey": "s2_joy",
        "glowCore": "rgba(90, 235, 225, 0.38)",
        "glowMid": "rgba(90, 235, 225, 0.20)",
        "ringCol": "rgba(90, 235, 225, 0.95)",
        "ringGlow": "rgba(90, 235, 225, 0.84)",
        "sparkleCols": [
            "#5aebe1",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s3",
        "title": "Mimi's Strawberry Storybook",
        "vid": "video/enchantedlibrary/s3.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s3.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 2,
        "noteLetter": "D",
        "introKey": "s3_intro",
        "promptKey": "s3_prompt",
        "joyKey": "s3_joy",
        "glowCore": "rgba(255, 160, 210, 0.38)",
        "glowMid": "rgba(255, 160, 210, 0.20)",
        "ringCol": "rgba(255, 160, 210, 0.95)",
        "ringGlow": "rgba(255, 160, 210, 0.84)",
        "sparkleCols": [
            "#ffa0d2",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s4",
        "title": "Bruno's Lavender Reading Nook",
        "vid": "video/enchantedlibrary/s4.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s4.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 3,
        "noteLetter": "E♭",
        "introKey": "s4_intro",
        "promptKey": "s4_prompt",
        "joyKey": "s4_joy",
        "glowCore": "rgba(205, 165, 255, 0.38)",
        "glowMid": "rgba(205, 165, 255, 0.20)",
        "ringCol": "rgba(205, 165, 255, 0.95)",
        "ringGlow": "rgba(205, 165, 255, 0.84)",
        "sparkleCols": [
            "#cda5ff",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s5",
        "title": "Sunny's Orange Atlas Room",
        "vid": "video/enchantedlibrary/s5.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s5.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 4,
        "noteLetter": "E",
        "introKey": "s5_intro",
        "promptKey": "s5_prompt",
        "joyKey": "s5_joy",
        "glowCore": "rgba(255, 180, 90, 0.38)",
        "glowMid": "rgba(255, 180, 90, 0.20)",
        "ringCol": "rgba(255, 180, 90, 0.95)",
        "ringGlow": "rgba(255, 180, 90, 0.84)",
        "sparkleCols": [
            "#ffb45a",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s6",
        "title": "Fern's Emerald Book Garden",
        "vid": "video/enchantedlibrary/s6.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s6.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 5,
        "noteLetter": "F",
        "introKey": "s6_intro",
        "promptKey": "s6_prompt",
        "joyKey": "s6_joy",
        "glowCore": "rgba(140, 240, 140, 0.38)",
        "glowMid": "rgba(140, 240, 140, 0.20)",
        "ringCol": "rgba(140, 240, 140, 0.95)",
        "ringGlow": "rgba(140, 240, 140, 0.84)",
        "sparkleCols": [
            "#8cf08c",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s7",
        "title": "Coco's Crimson Puppet Theatre",
        "vid": "video/enchantedlibrary/s7.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s7.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 6,
        "noteLetter": "G♭",
        "introKey": "s7_intro",
        "promptKey": "s7_prompt",
        "joyKey": "s7_joy",
        "glowCore": "rgba(255, 130, 120, 0.38)",
        "glowMid": "rgba(255, 130, 120, 0.20)",
        "ringCol": "rgba(255, 130, 120, 0.95)",
        "ringGlow": "rgba(255, 130, 120, 0.84)",
        "sparkleCols": [
            "#ff8278",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s8",
        "title": "Lulu's Sapphire Staircase",
        "vid": "video/enchantedlibrary/s8.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s8.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 7,
        "noteLetter": "G",
        "introKey": "s8_intro",
        "promptKey": "s8_prompt",
        "joyKey": "s8_joy",
        "glowCore": "rgba(120, 180, 255, 0.38)",
        "glowMid": "rgba(120, 180, 255, 0.20)",
        "ringCol": "rgba(120, 180, 255, 0.95)",
        "ringGlow": "rgba(120, 180, 255, 0.84)",
        "sparkleCols": [
            "#78b4ff",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s9",
        "title": "Momo's Peach Tea Story",
        "vid": "video/enchantedlibrary/s9.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s9.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 8,
        "noteLetter": "A♭",
        "introKey": "s9_intro",
        "promptKey": "s9_prompt",
        "joyKey": "s9_joy",
        "glowCore": "rgba(255, 195, 155, 0.38)",
        "glowMid": "rgba(255, 195, 155, 0.20)",
        "ringCol": "rgba(255, 195, 155, 0.95)",
        "ringGlow": "rgba(255, 195, 155, 0.84)",
        "sparkleCols": [
            "#ffc39b",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s10",
        "title": "Ziggy's Silver Moon Books",
        "vid": "video/enchantedlibrary/s10.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s10.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.18,
        "noteIdx": 9,
        "noteLetter": "A",
        "introKey": "s10_intro",
        "promptKey": "s10_prompt",
        "joyKey": "s10_joy",
        "glowCore": "rgba(220, 230, 255, 0.38)",
        "glowMid": "rgba(220, 230, 255, 0.20)",
        "ringCol": "rgba(220, 230, 255, 0.95)",
        "ringGlow": "rgba(220, 230, 255, 0.84)",
        "sparkleCols": [
            "#dce6ff",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s11",
        "title": "Tilly's Lemon Sunbeam Loft",
        "vid": "video/enchantedlibrary/s11.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s11.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 10,
        "noteLetter": "B♭",
        "introKey": "s11_intro",
        "promptKey": "s11_prompt",
        "joyKey": "s11_joy",
        "glowCore": "rgba(255, 240, 120, 0.38)",
        "glowMid": "rgba(255, 240, 120, 0.20)",
        "ringCol": "rgba(255, 240, 120, 0.95)",
        "ringGlow": "rgba(255, 240, 120, 0.84)",
        "sparkleCols": [
            "#fff078",
            "#fff5c2",
            "#ffffff"
        ]
    },
    {
        "id": "s12",
        "title": "The Great Enchanted Library Dance",
        "vid": "video/enchantedlibrary/s12.mp4?v=v9k",
        "jpg": "video/enchantedlibrary/s12.jpg?v=v9k",
        "focusX": 0.5,
        "targetX": 0.5,
        "targetY": 0.17,
        "noteIdx": 11,
        "noteLetter": "B",
        "introKey": "s12_intro",
        "promptKey": "s12_prompt",
        "joyKey": "s12_joy",
        "glowCore": "rgba(255, 225, 180, 0.38)",
        "glowMid": "rgba(255, 225, 180, 0.20)",
        "ringCol": "rgba(255, 225, 180, 0.95)",
        "ringGlow": "rgba(255, 225, 180, 0.84)",
        "sparkleCols": [
            "#ffe1b4",
            "#fff5c2",
            "#ffffff"
        ],
        "isFinale": true
    }
];

  const VOICE_KEYS = [
    "s1_intro", "s1_prompt", "s1_joy", "s2_intro", "s2_prompt", "s2_joy", "s3_intro", "s3_prompt", "s3_joy", "s4_intro", "s4_prompt", "s4_joy", "s5_intro", "s5_prompt", "s5_joy", "s6_intro", "s6_prompt", "s6_joy", "s7_intro", "s7_prompt", "s7_joy", "s8_intro", "s8_prompt", "s8_joy", "s9_intro", "s9_prompt", "s9_joy", "s10_intro", "s10_prompt", "s10_joy", "s11_intro", "s11_prompt", "s11_joy", "s12_intro", "s12_prompt", "s12_joy", "nudge", "again", "finale"
  ];

  function create(sectionEl, canvasEl, callbacks) {
    const cb = callbacks || {};
    const ctx = canvasEl.getContext("2d");

    // Build DOM inside sectionEl (keeping existing exit button & canvas intact)
    const stage = document.createElement("div");
    stage.className = "el-stage";

    function makeLayer(cls) {
      const wrap = document.createElement("div");
      wrap.className = "el-layer " + cls;
      const ambient = document.createElement("img");
      ambient.className = "el-ambient";
      ambient.alt = "";
      ambient.decoding = "async";
      const poster = document.createElement("img");
      poster.className = "el-poster";
      poster.alt = "";
      poster.decoding = "async";
      const vid = document.createElement("video");
      vid.className = "el-video";
      vid.muted = true;
      vid.defaultMuted = true;
      vid.autoplay = true;
      vid.setAttribute("muted", "");
      vid.setAttribute("autoplay", "");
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

    const layerA = makeLayer("el-layer-a");
    const layerB = makeLayer("el-layer-b");
    const vignette = document.createElement("div");
    vignette.className = "el-vignette";

    const hotspot = document.createElement("button");
    hotspot.type = "button";
    hotspot.className = "el-hotspot";
    hotspot.setAttribute("aria-label", "Tap the glowing magic");
    hotspot.innerHTML =
      '<span class="el-aura-outer"></span>' +
      '<span class="el-aura-ripple"></span>' +
      '<span class="el-aura-ring"></span>' +
      '<span class="el-deg-pill">C</span>';
    const degPill = hotspot.querySelector(".el-deg-pill");

    const chordRibbon = document.createElement("div");
    chordRibbon.className = "el-chord-ribbon";
    chordRibbon.setAttribute("aria-live", "polite");

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "el-dots";
    const dotBtns = SCENES.map((sc, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "el-dot";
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
    pauseBtn.className = "el-pause-btn";
    pauseBtn.setAttribute("aria-label", "Pause story");

    const replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.className = "el-replay-btn";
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
    let runToken = 0;            // invalidates pending speech continuations on scene change / stop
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
      hotspot.style.setProperty("--el-glow-core", sc.glowCore);
      hotspot.style.setProperty("--el-glow-mid", sc.glowMid);
      hotspot.style.setProperty("--el-ring-col", sc.ringCol);
      hotspot.style.setProperty("--el-ring-glow", sc.ringGlow);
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
      ambient.className = "el-ambient";
      ambient.alt = "";
      ambient.decoding = "sync";
      const poster = document.createElement("img");
      poster.className = "el-poster";
      poster.alt = "";
      poster.decoding = "sync";
      const vid = document.createElement("video");
      vid.className = "el-video";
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
      const my = runToken;
      speechActive = true;
      speechKey = key;
      let ret = 0;
      try { ret = cb.onSpeak ? cb.onSpeak(key) : 0; } catch (e) { ret = 0; }
      const p = (ret && typeof ret.then === "function") ? ret : Promise.resolve();
      speechDone = p.then(() => {
        if (my === runToken && speechKey === key) {
          speechActive = false;
          speechKey = null;
        }
      }, () => {
        if (my === runToken && speechKey === key) {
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
      return running && !paused && my === runToken;
    }

    function enterScene(idx) {
      if (!running || !SCENES[idx]) return;
      clearTimers();
      runToken++;
      speechActive = false;
      speechKey = null;
      interruptedSpeech = null;
      speechDone = Promise.resolve();
      noteDone = Promise.resolve();
      noteActive = false;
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

    let noteDone = Promise.resolve();
    let noteActive = false;

    function playNote(idx, vol) {
      const my = runToken;
      noteActive = true;
      let ret = null;
      try { ret = cb.onNote ? cb.onNote(idx, vol) : null; } catch (e) { ret = null; }
      const p = (ret && typeof ret.then === "function") ? ret : Promise.resolve();
      noteDone = p.then(() => {
        if (my === runToken && noteDone === wrapped) noteActive = false;
      }, () => {
        if (my === runToken && noteDone === wrapped) noteActive = false;
      });
      const wrapped = noteDone;
      return wrapped;
    }

    function playSceneNote() {
      if (notePlayed) return noteDone;
      notePlayed = true;
      return playNote(SCENES[sceneIdx].noteIdx, 0.8);
    }

    function schedulePrompt() {
      const my = runToken;
      after(1400, () => {
        if (!alive(my) || promptDone || phase !== "waiting") return;
        if (speechActive || noteActive) {
          schedulePrompt();
          return;
        }
        promptDone = true;
        speak(SCENES[sceneIdx].promptKey);
      });
    }

    function playIntro() {
      const my = runToken;
      introStarted = true;
      speak(SCENES[sceneIdx].introKey).then(() => {
        if (!alive(my) || phase !== "intro") return;
        introDone = true;
        after(120, () => {
          if (!alive(my) || phase !== "intro") return;
          playSceneNote().then(() => {
            if (alive(my) && phase === "intro") beginWaiting();
          });
        });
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
      const my = runToken;
      after(200, () => {
        if (alive(my) && phase === "intro") playIntro();
      });
    }

    function beginWaiting() {
      if (!running || paused || phase === "payoff" || phase === "finale" || phase === "finale_done" ||
          phase === "replaying" || phase === "loading" || phase === "waiting") return;
      phase = "waiting";
      const sc = SCENES[sceneIdx];
      positionHotspot();
      hotspot.classList.remove("is-reset");
      hotspot.classList.add("is-visible");

      const pt = projectTarget(sc);
      spawnBurst(pt.x, pt.y, sc.sparkleCols, 16);
      schedulePrompt();
      scheduleNudge();
    }

    function scheduleNudge() {
      const my = runToken;
      after(6500, () => {
        if (!alive(my) || phase !== "waiting") return;
        if (speechActive || noteActive) {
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
      const my = runToken;
      if (!alive(my) || phase !== "finale") return;
      const sc = SCENES[sceneIdx];
      if (finaleIndex < 12) {
        const i = finaleIndex++;
        spawnBurst(vw * (0.16 + 0.06 * i), vh * 0.36, sc.sparkleCols, 22);
        chordRibbon.textContent = SCENES.map((s, j) => j === i ? "[" + s.noteLetter + "]" : s.noteLetter).join(" · ");
        playNote(i, 0.82).then(() => {
          if (!alive(my) || phase !== "finale") return;
          after(200, playFinaleNote);
        });
      } else {
        after(450, () => {
          if (!alive(my)) return;
          finishFinale();
        });
      }
    }

    function finishFinale() {
      phase = "finale_done";
      hotspot.classList.remove("is-visible");
      chordRibbon.classList.remove("is-visible");
      replayBtn.classList.add("is-visible");
    }

    function startFinale() {
      phase = "finale";
      hotspot.classList.remove("is-visible");
      chordRibbon.textContent = "C · D♭ · D · E♭ · E · F · G♭ · G · A♭ · A · B♭ · B";
      chordRibbon.classList.add("is-visible");
      finaleIndex = 0;
      playFinaleNote();
    }

    function afterJoy() {
      const my = runToken;
      const sc = SCENES[sceneIdx];
      after(350, () => {
        if (!alive(my) || phase !== "payoff") return;
        if (sc.isFinale) {
          speak("finale").then(() => {
            if (!alive(my) || phase !== "payoff") return;
            after(200, () => {
              if (alive(my) && phase === "payoff") startFinale();
            });
          });
        } else {
          enterScene(sceneIdx + 1);
        }
      });
    }

    function playJoy() {
      const my = runToken;
      if (!alive(my) || phase !== "payoff") return;
      speak(SCENES[sceneIdx].joyKey).then(() => {
        if (!alive(my) || phase !== "payoff") return;
        joyDone = true;
        afterJoy();
      });
    }

    function continuePayoff(gap) {
      const my = runToken;
      Promise.all([whenSpeechDone(), noteDone]).then(() => {
        if (!alive(my) || phase !== "payoff") return;
        after(gap, () => {
          if (alive(my) && phase === "payoff") playJoy();
        });
      });
    }

    function triggerPayoff() {
      if (!running || paused || phase !== "waiting") return;
      clearTimers();
      phase = "payoff";
      // Cancel any unfinished prompt so the tapped note is heard on its own.
      runToken++;
      speechActive = false;
      speechKey = null;
      speechDone = Promise.resolve();
      if (cb.onStop) cb.onStop();

      const sc = SCENES[sceneIdx];
      hotspot.classList.remove("is-visible");

      const pt = projectTarget(sc);
      spawnBurst(pt.x, pt.y, sc.sparkleCols, sc.isFinale ? 72 : 48);

      chordRibbon.textContent = "Note " + sc.noteLetter;
      chordRibbon.classList.add("is-visible");

      playNote(sc.noteIdx, 0.88);
      continuePayoff(200);
    }

    function isPrimaryPointer(e) {
      return e.isPrimary !== false && (e.button === undefined || e.button === 0);
    }

    function cancelStory() {
      clearTimers();
      runToken++;
      speechActive = false;
      speechKey = null;
      interruptedSpeech = null;
      speechDone = Promise.resolve();
      noteDone = Promise.resolve();
      noteActive = false;
      if (cb.onStop) cb.onStop();
    }

    function showSkipCue(x, y) {
      sectionEl.querySelectorAll(".el-skip-cue").forEach((el) => el.remove());
      const cue = document.createElement("div");
      cue.className = "el-skip-cue";
      cue.setAttribute("aria-hidden", "true");
      cue.textContent = "»";
      const rect = sectionEl.getBoundingClientRect();
      cue.style.left = (x - rect.left) + "px";
      cue.style.top = (y - rect.top) + "px";
      sectionEl.appendChild(cue);
      setTimeout(() => cue.remove(), 750);
      spawnBurst(x, y, SCENES[sceneIdx].sparkleCols, 18);
    }

    function skipAhead(x, y) {
      if (!running) return;
      if (sceneIdx < SCENES.length - 1) {
        paused = false;
        updatePauseIcon();
        enterScene(sceneIdx + 1);
      } else {
        if (phase === "finale_done" || phase === "replaying") return;
        paused = false;
        updatePauseIcon();
        const wasFinale = phase === "finale";
        cancelStory();
        storyStarted = true;
        if (displayedLayer) playLayer(displayedLayer);
        if (wasFinale) finishFinale();
        else startFinale();
      }
      showSkipCue(x, y);
    }

    let lastTap = null;
    let lastPointerSkip = -Infinity;

    function ignoredControl(e) {
      const t = e.target;
      return !!(t && t.closest && t.closest(
        ".cards-exit, .enchantedlibrary-exit, .el-pause-btn, .el-replay-btn, .el-dots"
      ));
    }

    function resetTaps() {
      lastTap = null;
    }

    // Capture on the section sees both stage taps and hotspot taps before bubbling.
    sectionEl.addEventListener("pointerdown", (e) => {
      if (!running) return;
      if (ignoredControl(e) || !isPrimaryPointer(e)) {
        resetTaps();
        return;
      }
      if (displayedLayer && displayedLayer.vid && displayedLayer.vid.paused && !paused) playLayer(displayedLayer);
      const now = performance.now();
      if (lastTap && now - lastTap.time <= 340 &&
          Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) <= 48) {
        resetTaps();
        lastPointerSkip = now;
        e.preventDefault();
        e.stopImmediatePropagation();
        skipAhead(e.clientX, e.clientY);
        return;
      }
      lastTap = { time: now, x: e.clientX, y: e.clientY };
    }, true);

    sectionEl.addEventListener("dblclick", (e) => {
      if (!running || ignoredControl(e)) return;
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now - lastPointerSkip < 1000) return;
      // Native fallback only when the pointer pair has not already handled the gesture.
      if (!lastTap && now - lastPointerSkip >= 1000 && e.detail === 0) return;
      if (lastTap && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) <= 48 &&
          now - lastTap.time <= 700) {
        resetTaps();
        lastPointerSkip = now;
        skipAhead(e.clientX, e.clientY);
      }
    });

    sectionEl.addEventListener("pointercancel", resetTaps, true);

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
      const my = runToken;
      speak("again").then(() => {
        if (!alive(my) || phase !== "replaying") return;
        after(200, () => {
          if (alive(my) && phase === "replaying") enterScene(0);
        });
      });
    }

    let finaleInterrupted = false;
    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!running) return;
      paused = !paused;
      updatePauseIcon();
      if (paused) {
        interruptedSpeech = speechActive ? speechKey : null;
        finaleInterrupted = phase === "finale" && noteActive;
        clearTimers();
        runToken++;
        speechActive = false;
        speechKey = null;
        speechDone = Promise.resolve();
        noteDone = Promise.resolve();
        noteActive = false;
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
        interruptedSpeech = null;

        if (phase === "loading") return;
        if (!storyStarted) {
          startStory();
          return;
        }
        if (phase === "intro") {
          notePlayed = false;
          playIntro();
        } else if (phase === "waiting") {
          hotspot.classList.add("is-visible");
          if (!promptDone) schedulePrompt();
          scheduleNudge();
        } else if (phase === "payoff") {
          if (joyDone) afterJoy();
          else playJoy();
        } else if (phase === "finale") {
          if (finaleIndex > 0 && finaleIndex <= 12 && finaleInterrupted) finaleIndex--;
          playFinaleNote();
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
      runToken++;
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
      resetTaps();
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
      resetTaps();
      sectionEl.querySelectorAll(".el-skip-cue").forEach((el) => el.remove());
      paused = false;
      phase = "idle";
      runToken++;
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
      getState: () => ({ sceneIdx, phase, paused, finaleIndex, speechActive, noteActive, sceneId: SCENES[sceneIdx] && SCENES[sceneIdx].id })
    };
  }

  window.EnchantedLibrary = {
    create,
    SCENES,
    VOICE_KEYS
  };
})();
