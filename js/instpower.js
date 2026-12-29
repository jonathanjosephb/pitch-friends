/* Mode 54: Blue's Instrument Superpower — one continuous interactive animated movie
   showing that every chromatic note (C4–B4) stays the exact same pitch across jj's recordings
   and 10 real sampled instruments (FluidR3_GM), with sing-along prompts and tap reactions. */
(function () {
  "use strict";
  const VERSION = "v9z";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#ff6b81","#ff9452","#ffbf3c","#f7de59","#a6e259","#49dba4","#38cef0","#61a3ff","#9282ff","#cc74f5","#f774c6","#ff7799"];
  const STARTS = [0, 31.791667, 53.5, 74.291667, 103.791667, 123.375, 153.666667, 174.958333, 194.375, 222.958333, 241.166667, 262.25];
  const TOTAL = 299.042;
  const INST_META = {
    orig:      { name: "Original",  icon: "🎵" },
    piano:     { name: "Piano",     icon: "🎹" },
    violin:    { name: "Violin",    icon: "🎻" },
    flute:     { name: "Flute",     icon: "🪈" },
    trumpet:   { name: "Trumpet",   icon: "🎺" },
    xylophone: { name: "Xylophone", icon: "🎼" },
    guitar:    { name: "Guitar",    icon: "🎸" },
    cello:     { name: "Cello",     icon: "🎻" },
    clarinet:  { name: "Clarinet",  icon: "🎷" },
    harp:      { name: "Harp",      icon: "🪕" },
    marimba:   { name: "Marimba",   icon: "🥁" }
  };
  const LINEUP = [
    ["piano", "violin", "flute"],
    ["violin", "harp", "clarinet"],
    ["flute", "guitar", "xylophone"],
    ["trumpet", "piano", "cello"],
    ["xylophone", "flute", "guitar"],
    ["guitar", "violin", "marimba"],
    ["cello", "harp", "piano"],
    ["clarinet", "trumpet", "xylophone"],
    ["harp", "flute", "cello"],
    ["marimba", "violin", "trumpet"],
    ["trumpet", "clarinet", "guitar"],
    ["piano", "violin", "flute", "harp"]
  ];
  const INST_KEYS = [];
  NOTES.forEach((n, i) => { LINEUP[i].forEach(inst => INST_KEYS.push(inst + "_" + n)); });
  const SING = {
    "0": "Can you sing C with me, Blue?",
    "3": "Sing it with me, Blue!",
    "5": "Your turn to sing, Blue!",
    "8": "Sing A flat with me, Blue!",
    "11": "One more time, Blue! Sing it with me!"
  };
  const VOICE_KEYS = [...NOTES.map((_, i) => "movie" + (i + 1)), ...Object.keys(SING).map(i => "sing" + (Number(i) + 1))];
  const EFFECTS = ["notes", "ripples", "stars", "sparkles"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function create(root, opts) {
    const posterUrl = "video/instpower/poster.jpg?v=" + VERSION;
    const videoUrl = "video/instpower/episode.mp4?v=" + VERSION;
    const stage = document.createElement("div");
    stage.className = "ip-stage";
    stage.innerHTML =
      '<div class="ip-ambient" aria-hidden="true"><img class="ip-ambient-img" alt=""><canvas class="ip-ambient-canvas" width="96" height="170"></canvas></div>' +
      '<div class="ip-film"><img class="ip-poster" alt="" draggable="false"><video class="ip-video" autoplay muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video><div class="ip-flash"></div></div>' +
      '<canvas class="ip-fx" aria-hidden="true"></canvas>' +
      '<div class="ip-pill" aria-live="off"><span class="ip-pill-note">C</span><span class="ip-pill-title">Piano &amp; Friends</span></div>' +
      '<div class="ip-strip" aria-live="off"></div>' +
      '<div class="ip-caption" aria-live="polite"></div>' +
      '<div class="ip-controls"><button type="button" class="ip-pause" aria-label="Pause episode">Ⅱ</button><div class="ip-progress" role="progressbar" aria-label="Episode progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="ip-progress-fill"></div></div><button type="button" class="ip-skip" aria-label="Skip to next scene">⏭</button></div>' +
      '<div class="ip-end" hidden><div class="ip-end-title">Superpower Orchestra! The End</div><button type="button" class="ip-replay">▶ Watch Again</button></div>';
    root.prepend(stage);
    const q = (s) => stage.querySelector(s);
    const video = q(".ip-video"), poster = q(".ip-poster");
    const canvas = q(".ip-fx"), ctx = canvas.getContext("2d");
    const ambientImg = q(".ip-ambient-img"), ambient = q(".ip-ambient-canvas"), actx = ambient.getContext("2d");
    const pill = q(".ip-pill"), pillNote = q(".ip-pill-note"), pillTitle = q(".ip-pill-title");
    const strip = q(".ip-strip");
    const caption = q(".ip-caption"), pauseBtn = q(".ip-pause"), skipBtn = q(".ip-skip");
    const progress = q(".ip-progress"), fill = q(".ip-progress-fill");
    const end = q(".ip-end"), replay = q(".ip-replay");
    const titles = opts.scenes.map(s => s.title);

    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "auto";
    ["autoplay","muted","playsinline","webkit-playsinline"].forEach(a => video.setAttribute(a, ""));
    video.setAttribute("aria-label", "Blue's Instrument Superpower animated movie");

    let active = false, userPaused = false, ended = false;
    let audioQueue = [];
    let generation = 0, chapter = -1, busy = false, pending = -1;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1, dpr = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, log = [], mainVoices = new Set(), tapVoices = [];
    let compressor = null;
    let startedAudio = false;
    let chipMap = {};

    function renderStrip(i) {
      strip.innerHTML = "";
      chipMap = {};
      const keys = ["orig", ...LINEUP[i]];
      keys.forEach(k => {
        const meta = INST_META[k] || { name: k, icon: "🎵" };
        const el = document.createElement("span");
        el.className = "ip-chip";
        el.textContent = meta.icon + " " + meta.name;
        el.style.setProperty("--ip-color", COLORS[i]);
        strip.appendChild(el);
        chipMap[k] = el;
      });
    }

    function highlightChip(key, on) {
      if (key === "*") {
        Object.values(chipMap).forEach(el => el.classList.remove("is-playing"));
        return;
      }
      const el = chipMap[key];
      if (el) el.classList.toggle("is-playing", !!on);
    }

    function audio() {
      const ac = opts.context();
      if (ac && (ac.state === "suspended" || ac.state === "interrupted") && !userPaused) {
        const p = ac.resume(); if (p && p.catch) p.catch(() => {});
      }
      if (ac) compressor = opts.output();
      return ac;
    }

    function playBuffer(kind, i, buffer, volume, instName) {
      const ac = audio();
      if (!active || !ac || !buffer) return Promise.resolve();
      return new Promise(resolve => {
        const src = ac.createBufferSource();
        const gain = ac.createGain();
        const t = ac.currentTime;
        src.buffer = buffer;
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.linearRampToValueAtTime(volume, t + .012);
        src.connect(gain);
        gain.connect(compressor);
        const entry = {
          kind, chapter: i, note: LABELS[i], id: NOTES[i],
          instrument: instName || null,
          start: performance.now(), videoStart: video.currentTime,
          duration: buffer.duration, end: null, cut: false
        };
        log.push(entry);
        if (log.length > 400) log.shift();
        const v = { src, gain, ac, entry, done: false, finish: null };
        v.finish = () => {
          if (v.done) return;
          v.done = true;
          entry.end = performance.now();
          entry.videoEnd = video.currentTime;
          mainVoices.delete(v);
          tapVoices = tapVoices.filter(x => x !== v);
          try { src.disconnect(); gain.disconnect(); } catch (e) {}
          resolve();
        };
        if (kind === "tap") tapVoices.push(v); else mainVoices.add(v);
        src.onended = v.finish;
        try { src.start(t); } catch (e) { v.finish(); }
      });
    }

    function stopAudio() {
      [...mainVoices, ...tapVoices].forEach(v => {
        v.src.onended = null;
        try { v.src.stop(); } catch (e) {}
        v.entry.cut = true;
        v.finish();
      });
      mainVoices.clear();
      tapVoices = [];
      highlightChip("*", false);
    }

    function wait(ms, gen) {
      return new Promise(resolve => {
        let remaining = ms, prev = performance.now();
        function tick() {
          if (!active || gen !== generation) { resolve(false); return; }
          const now = performance.now();
          if (!userPaused && (!video.paused || ended)) remaining -= now - prev;
          prev = now;
          if (remaining <= 0) resolve(true);
          else setTimeout(tick, Math.min(40, Math.max(10, remaining)));
        }
        setTimeout(tick, Math.min(40, ms));
      });
    }

    function chapterAt(t) {
      let i = 0;
      while (i + 1 < STARTS.length && t + .0001 >= STARTS[i + 1]) i++;
      return i;
    }

    async function runChapter(i) {
      const gen = generation;
      busy = true;
      pending = -1;
      try {
        if (i > 0 && !await wait(500, gen)) return;
        const speaking = playBuffer("narration", i, opts.voice(VOICE_KEYS[i]), .92, "ana");
        caption.textContent = opts.scenes[i].narration;
        caption.classList.add("is-visible");
        await speaking;
        if (!active || gen !== generation) return;
        caption.classList.remove("is-visible");
        if (!await wait(250, gen)) return;

        // 1. Anchor note: jj's own recording first
        pill.classList.add("is-singing");
        highlightChip("orig", true);
        await playBuffer("note", i, opts.note(NOTES[i]), .84, "original");
        highlightChip("orig", false);
        if (!active || gen !== generation) return;

        // 2. Supplementary real instruments playing the exact same pitch
        for (const inst of LINEUP[i]) {
          if (!await wait(220, gen)) return;
          const key = inst + "_" + NOTES[i];
          highlightChip(inst, true);
          await playBuffer("instrument", i, opts.inst(key), .84, inst);
          highlightChip(inst, false);
          if (!active || gen !== generation) return;
        }

        // Optional unison on the B4 finale: jj's B4 + Harp together!
        if (i === 11) {
          if (!await wait(250, gen)) return;
          highlightChip("orig", true);
          highlightChip("harp", true);
          await Promise.all([
            playBuffer("unison", i, opts.note(NOTES[i]), .68, "original+harp"),
            playBuffer("unison_inst", i, opts.inst("harp_" + NOTES[i]), .68, "harp")
          ]);
          highlightChip("orig", false);
          highlightChip("harp", false);
          if (!active || gen !== generation) return;
        }

        pill.classList.remove("is-singing");

        // 3. Sing-along prompt (zero "La"/"Laaa") + jj's note replay + 2.8 s quiet room
        if (SING[i]) {
          if (!await wait(300, gen)) return;
          const prompt = playBuffer("singalong", i, opts.voice("sing" + (i + 1)), .92, "ana");
          caption.textContent = SING[i];
          caption.classList.add("is-visible");
          await prompt;
          if (!active || gen !== generation) return;
          caption.classList.remove("is-visible");
          if (!await wait(300, gen)) return;
          pill.classList.add("is-singing");
          highlightChip("orig", true);
          await playBuffer("note2", i, opts.note(NOTES[i]), .84, "original");
          highlightChip("orig", false);
          pill.classList.remove("is-singing");
          if (!active || gen !== generation) return;
          if (!await wait(2800, gen)) return;
        } else {
          if (!await wait(250, gen)) return;
        }
      } finally {
        if (gen === generation) {
          busy = false;
          if (active) {
            if (audioQueue.length) {
              const next = audioQueue.shift();
              pending = audioQueue.length ? audioQueue[audioQueue.length - 1] : -1;
              runChapter(next);
            } else if (ended) showEnd();
          }
        }
      }
    }

    function showEnd() {
      if (!active || !ended) return;
      end.hidden = false;
      caption.classList.remove("is-visible");
      pauseBtn.textContent = "▶";
      pauseBtn.setAttribute("aria-label", "Watch episode again");
    }

    function sync() {
      if (!active) return;
      const t = video.currentTime || 0;
      const i = chapterAt(t);
      if (i !== chapter) {
        chapter = i;
        pillNote.textContent = LABELS[i];
        pillTitle.textContent = titles[i];
        pill.style.setProperty("--ip-color", COLORS[i]);
        renderStrip(i);
        if (startedAudio) {
          if (busy) { audioQueue.push(i); pending = i; }
          else runChapter(i);
        }
      }
      if (!startedAudio && !video.paused && video.readyState >= 2 && t > 0) {
        startedAudio = true;
        runChapter(i);
      }
      const d = video.duration || TOTAL;
      const pct = Math.max(0, Math.min(100, t / d * 100));
      fill.style.transform = "scaleX(" + (pct / 100) + ")";
      progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    }

    function reveal() {
      if (active && video.readyState >= 2 && !video.paused && video.currentTime > 0) {
        video.classList.add("is-video-ready");
        stage.classList.add("is-video-ready");
      }
    }

    function tryPlay(force) {
      if (!active || userPaused || ended || video.ended) return;
      video.muted = true;
      video.defaultMuted = true;
      if (!video.paused && !force) return;
      const now = performance.now();
      if (!force && now - lastPlay < 350) return;
      lastPlay = now;
      try {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
    }

    ["loadedmetadata","loadeddata","canplay","canplaythrough"].forEach(ev => {
      video.addEventListener(ev, () => { tryPlay(false); reveal(); });
    });
    ["playing","timeupdate"].forEach(ev => video.addEventListener(ev, () => { reveal(); sync(); }));
    video.addEventListener("pause", () => {
      if (active && !userPaused && !ended && !video.ended) setTimeout(() => tryPlay(false), 80);
    });
    video.addEventListener("ended", () => {
      if (!active) return;
      ended = true;
      fill.style.transform = "scaleX(1)";
      progress.setAttribute("aria-valuenow", "100");
      if (!busy && pending < 0) showEnd();
    });

    function resize() {
      const r = root.getBoundingClientRect();
      width = Math.max(1, r.width || window.innerWidth);
      height = Math.max(1, r.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function starPath(c, x, y, r, points, inner) {
      c.beginPath();
      for (let j = 0; j < points * 2; j++) {
        const a = -Math.PI / 2 + j * Math.PI / points;
        const rr = j % 2 ? r * inner : r;
        c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      c.closePath();
    }

    function burst(x, y, i, badgeText) {
      const scale = Math.max(.85, Math.min(1.25, Math.min(width, 600) / 390));
      rings.push({ x, y, age: 0, life: .82, color: COLORS[i], max: 145 * scale });
      rings.push({ x, y, age: -.1, life: .86, color: "#ffe36e", max: 110 * scale });
      const bx = Math.max(46, Math.min(width - 46, x)), by = Math.max(96, Math.min(height - 104, y));
      badges.push({ x: bx, y: by, age: 0, life: 1.35, label: badgeText || LABELS[i], color: COLORS[i], tilt: rand(-.14, .14), vx: 0 });
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2 + rand(-.12, .12);
        const speed = rand(100, 360) * scale;
        const shape = ["star", "note", "spark", "twinkle"][j % 4];
        const color = pick([COLORS[i], "#ffd84d", "#fff3a6", "#f58cff", "#8deaff"]);
        particles.push({
          x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
          gravity: 165, size: rand(5, 11) * scale, age: 0, life: rand(.75, 1.4),
          color, shape, rot: rand(0, Math.PI * 2), vrot: rand(-4, 4)
        });
      }
    }

    function draw(now) {
      if (!active) return;
      const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : .016;
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);

      rings = rings.filter(r => (r.age += dt) < r.life);
      for (const r of rings) {
        if (r.age < 0) continue;
        const k = r.age / r.life;
        ctx.save();
        ctx.globalAlpha = (1 - k) * .85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(2, (1 - k) * 7);
        ctx.beginPath();
        ctx.arc(r.x, r.y, 14 + r.max * Math.pow(k, .65), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      particles = particles.filter(p => (p.age += dt) < p.life);
      for (const p of particles) {
        const k = p.age / p.life;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        ctx.save();
        ctx.globalAlpha = k > .65 ? Math.max(0, (1 - k) / .35) : 1;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "star") {
          starPath(ctx, 0, 0, p.size, 5, .45);
          ctx.fill();
        } else if (p.shape === "note") {
          ctx.font = "900 " + Math.round(p.size * 2.1) + "px Nunito, sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("♪", 0, 0);
        } else {
          ctx.beginPath(); ctx.arc(0, 0, p.size * .55, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      badges = badges.filter(b => (b.age += dt) < b.life);
      for (const b of badges) {
        const k = b.age / b.life;
        let s = b.age < .16 ? .3 + (b.age / .16) * 1.0 : (b.age < .3 ? 1.3 - ((b.age - .16) / .14) * .3 : 1);
        const y = b.y - 20 - k * 65;
        ctx.save();
        ctx.globalAlpha = k > .7 ? Math.max(0, (1 - k) / .3) : 1;
        ctx.translate(Math.max(44, Math.min(width - 44, b.x)), y);
        ctx.rotate(b.tilt);
        ctx.scale(s, s);
        ctx.shadowColor = "rgba(255,245,190,.95)"; ctx.shadowBlur = 18;
        ctx.font = "900 24px Nunito, Quicksand, Avenir Next, sans-serif";
        const tw = ctx.measureText(b.label).width;
        const pw = Math.max(64, tw + 26), ph = 46;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 23);
        ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = "#fffbe8"; ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#241133";
        ctx.fillText(b.label, 0, 1);
        ctx.restore();
      }

      if (window.innerWidth > window.innerHeight && now - lastAmbient > 120 && video.readyState >= 2) {
        lastAmbient = now;
        try { actx.drawImage(video, 0, 0, ambient.width, ambient.height); ambient.style.opacity = "1"; } catch (e) {}
      }
      sync();
      raf = requestAnimationFrame(draw);
    }

    function tap(x, y) {
      if (!active) return;
      const r = root.getBoundingClientRect();
      const i = chapterAt(video.currentTime || 0);
      const choices = ["orig", ...LINEUP[i]];
      const choice = pick(choices);
      const meta = INST_META[choice] || { name: choice, icon: "🎵" };
      taps++;
      burst(x - r.left, y - r.top, i, meta.icon + " " + LABELS[i]);
      tryPlay(false);
      if (userPaused) return;
      const live = tapVoices.filter(v => !v.done);
      const narrating = [...mainVoices].some(v => v.entry.kind === "narration");
      const vol = (narrating ? .26 : .48) / Math.sqrt(1 + live.length * .5);
      const buf = choice === "orig" ? opts.note(NOTES[i]) : opts.inst(choice + "_" + NOTES[i]);
      highlightChip(choice, true);
      playBuffer("tap", i, buf, vol, choice === "orig" ? "original" : choice).then(() => {
        if (![...mainVoices].some(v => !v.done && v.entry.instrument === (choice === "orig" ? "original" : choice))) {
          highlightChip(choice, false);
        }
      });
    }

    let lastTap = null;
    root.addEventListener("pointerdown", e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("button")) { lastTap = null; return; }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      const now = performance.now();
      const isDouble = lastTap && now - lastTap.time <= 340 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) <= 65;
      if (isDouble && !ended) {
        lastTap = null;
        skip();
        const r = root.getBoundingClientRect();
        taps++;
        burst(e.clientX - r.left, e.clientY - r.top, chapterAt(video.currentTime || 0), "⏭ " + LABELS[chapterAt(video.currentTime || 0)]);
        return;
      }
      lastTap = { time: now, x: e.clientX, y: e.clientY };
      tap(e.clientX, e.clientY);
    });
    root.addEventListener("contextmenu", e => e.preventDefault());

    function setPaused(p) {
      if (!active || ended) return;
      userPaused = p;
      const ac = opts.context();
      if (p) {
        video.pause();
        if (ac && ac.state === "running") ac.suspend().catch(() => {});
      } else {
        if (ac) ac.resume().catch(() => {});
        tryPlay(true);
      }
      pauseBtn.textContent = p ? "▶" : "Ⅱ";
      pauseBtn.setAttribute("aria-label", p ? "Play episode" : "Pause episode");
      stage.classList.toggle("is-paused", p);
    }

    function skip() {
      if (!active || ended) return;
      const i = chapterAt(video.currentTime || 0);
      if (i >= 11) {
        generation++; stopAudio(); busy = false; pending = -1; audioQueue = [];
        video.pause(); ended = true;
        fill.style.transform = "scaleX(1)"; progress.setAttribute("aria-valuenow", "100");
        pill.classList.remove("is-singing"); showEnd(); return;
      }
      generation++;
      stopAudio();
      busy = false; pending = -1; audioQueue = []; startedAudio = false;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      chapter = -1;
      video.currentTime = STARTS[i + 1] + .02;
      if (!userPaused) tryPlay(true);
    }

    function resetVisuals() {
      particles = []; rings = []; badges = [];
      ctx.clearRect(0, 0, width, height);
    }

    function start() {
      generation++;
      stopAudio();
      active = true; userPaused = false; ended = false;
      busy = false; pending = -1; audioQueue = []; startedAudio = false;
      taps = 0; log = []; lastTap = null;
      end.hidden = true;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      pauseBtn.textContent = "Ⅱ";
      pauseBtn.setAttribute("aria-label", "Pause episode");
      stage.classList.remove("is-paused");
      audio();
      resize(); resetVisuals();
      if (!video.getAttribute("src")) {
        poster.src = posterUrl; video.poster = posterUrl; ambientImg.src = posterUrl;
        video.src = videoUrl;
        video.load();
      } else {
        try { video.currentTime = 0; } catch (e) {}
      }
      chapter = 0;
      pillNote.textContent = LABELS[0]; pillTitle.textContent = titles[0];
      pill.style.setProperty("--ip-color", COLORS[0]);
      renderStrip(0);
      tryPlay(true);
      cancelAnimationFrame(raf); clearInterval(poll);
      lastFrame = 0; raf = requestAnimationFrame(draw);
      poll = setInterval(() => {
        if (!active) return;
        if (!userPaused && !ended && video.paused) tryPlay(false);
        reveal(); sync();
      }, 250);
    }

    function stop() {
      active = false; generation++;
      stopAudio();
      busy = false; pending = -1; audioQueue = [];
      video.pause();
      cancelAnimationFrame(raf); clearInterval(poll);
      const ac = opts.context();
      if (userPaused && ac) ac.resume().catch(() => {});
      userPaused = false;
      resetVisuals();
      end.hidden = true;
    }

    pauseBtn.addEventListener("click", e => {
      e.stopPropagation();
      if (ended) start(); else setPaused(!userPaused);
    });
    skipBtn.addEventListener("click", e => { e.stopPropagation(); skip(); });
    replay.addEventListener("click", e => { e.stopPropagation(); start(); });
    document.addEventListener("visibilitychange", () => {
      if (active && !document.hidden) tryPlay(false);
    });
    window.addEventListener("resize", () => { if (active) resize(); });

    return {
      start, stop, resize, skip,
      onKey(key) {
        if (key === " ") setPaused(!userPaused);
        else if (key === "ArrowRight") skip();
      },
      state() {
        return {
          active, userPaused, ended, chapter,
          note: LABELS[chapterAt(video.currentTime || 0)],
          time: video.currentTime, duration: video.duration,
          paused: video.paused, ready: video.classList.contains("is-video-ready"),
          taps, particles: particles.length, busy, pending,
          log: log.map(x => ({ ...x }))
        };
      }
    };
  }
  window.InstrumentSuperpower = { create, VOICE_KEYS, NOTES, INST_KEYS, LINEUP, STARTS };
})();
