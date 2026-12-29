/* Mode 9: Pip's Paper Parade — continuous 3D papercraft Pixar-style interactive movie. */
(function () {
  "use strict";
  const VERSION = "v9x";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#ff6b6b","#ff924c","#ffd147","#f4e04d","#9be564","#45d6a0","#32c8e8","#5b9dff","#8b7cff","#c66cf0","#f56bc1","#ff758f"];
  const CONFETTI = ["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93","#ff924c","#ff6fae"];
  const STARTS = [0.0, 23.4, 35.55, 48.7, 69.433333, 80.291666, 102.149999, 115.299999, 128.949999, 148.683332, 159.333332, 171.983332];
  const TOTAL = 196.0;
  const SING = {
    "0": "Can you sing C with me, Blue?",
    "3": "Sing it with me, Blue! E flat!",
    "5": "Your turn, Blue! Can you sing F?",
    "8": "Sing A flat with me, Blue!",
    "11": "One more time, Blue! Sing B with us!"
  };
  const VOICE_KEYS = [...NOTES.map((_, i) => "movie" + (i + 1)), ...Object.keys(SING).map(i => "sing" + (Number(i) + 1))];
  const EFFECTS = ["confetti","origami","notes","petals"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function create(root, opts) {
    const posterUrl = "video/paperparade/poster.jpg?v=" + VERSION;
    const videoUrl = "video/paperparade/episode.mp4?v=" + VERSION;
    const stage = document.createElement("div");
    stage.className = "pp-stage";
    stage.innerHTML =
      '<div class="pp-ambient" aria-hidden="true"><img class="pp-ambient-img" alt=""><canvas class="pp-ambient-canvas" width="96" height="170"></canvas></div>' +
      '<div class="pp-film"><img class="pp-poster" alt="" draggable="false"><video class="pp-video" autoplay muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video><div class="pp-flash"></div></div>' +
      '<canvas class="pp-fx" aria-hidden="true"></canvas>' +
      '<div class="pp-pill" aria-live="off"><span class="pp-pill-note">C</span><span class="pp-pill-title">Bear\'s Cozy Cave</span></div>' +
      '<div class="pp-caption" aria-live="polite"></div>' +
      '<div class="pp-controls"><button type="button" class="pp-pause" aria-label="Pause parade">Ⅱ</button><div class="pp-progress" role="progressbar" aria-label="Parade progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="pp-progress-fill"></div></div><button type="button" class="pp-skip" aria-label="Skip to next scene">⏭</button></div>' +
      '<div class="pp-end" hidden><div class="pp-end-title">Hooray, Parade Friends!</div><button type="button" class="pp-replay">▶ Watch Again</button></div>';
    root.prepend(stage);
    const q = (s) => stage.querySelector(s);
    const video = q(".pp-video"), poster = q(".pp-poster");
    const canvas = q(".pp-fx"), ctx = canvas.getContext("2d");
    const ambientImg = q(".pp-ambient-img"), ambient = q(".pp-ambient-canvas"), actx = ambient.getContext("2d");
    const pill = q(".pp-pill"), pillNote = q(".pp-pill-note"), pillTitle = q(".pp-pill-title");
    const caption = q(".pp-caption"), pauseBtn = q(".pp-pause"), skipBtn = q(".pp-skip");
    const progress = q(".pp-progress"), fill = q(".pp-progress-fill");
    const end = q(".pp-end"), replay = q(".pp-replay");
    const titles = opts.scenes.map(s => s.title);

    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "auto";
    ["autoplay","muted","playsinline","webkit-playsinline"].forEach(a => video.setAttribute(a, ""));
    video.setAttribute("aria-label", "Pip's Paper Parade animated movie");

    let active = false, userPaused = false, ended = false;
    let audioQueue = [];
    let generation = 0, chapter = -1, busy = false, pending = -1;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1, dpr = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, log = [], mainVoices = new Set(), tapVoices = [];
    let compressor = null;
    let startedAudio = false;

    function audio() {
      const ac = opts.context();
      if (ac && (ac.state === "suspended" || ac.state === "interrupted") && !userPaused) {
        const p = ac.resume(); if (p && p.catch) p.catch(() => {});
      }
      if (ac) compressor = opts.output();
      return ac;
    }

    function fade(v, seconds) {
      if (!v || v.done) return;
      const ac = v.ac, t = ac.currentTime;
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + seconds);
        v.entry.cut = true;
        v.src.stop(t + seconds + .01);
      } catch (e) { /* already stopped */ }
    }

    function playBuffer(kind, i, buffer, volume) {
      const ac = audio();
      if (!active || !ac || !buffer) return Promise.resolve();
      return new Promise(resolve => {
        const src = ac.createBufferSource();
        const gain = ac.createGain();
        const t = ac.currentTime;
        src.buffer = buffer;
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.linearRampToValueAtTime(volume, t + .015);
        src.connect(gain);
        gain.connect(compressor || ac.destination);
        const entry = { kind, chapter: i, note: NOTES[i], at: video.currentTime || 0, dur: buffer.duration, endAt: null, cut: false };
        log.push(entry);
        const voice = { src, gain, ac, entry, done: false, finish: null };
        voice.finish = () => {
          if (voice.done) return;
          voice.done = true;
          entry.endAt = video.currentTime || 0;
          mainVoices.delete(voice);
          tapVoices = tapVoices.filter(v => v !== voice);
          resolve();
        };
        if (kind === "tap") {
          tapVoices.push(voice);
          if (tapVoices.length > 4) fade(tapVoices.shift(), .06);
        } else {
          mainVoices.add(voice);
        }
        src.onended = voice.finish;
        try { src.start(t); } catch (e) { voice.finish(); }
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
        if (i > 0 && !await wait(400, gen)) return;
        const speaking = playBuffer("narration", i, opts.voice("movie" + (i + 1)), .92);
        caption.textContent = opts.scenes[i].narration;
        caption.classList.add("is-visible");
        await speaking;
        if (!active || gen !== generation) return;
        caption.classList.remove("is-visible");
        if (!await wait(250, gen)) return;
        while (active && gen === generation && tapVoices.some(v => !v.done && v.entry.chapter !== i)) {
          if (!await wait(40, gen)) return;
        }
        if (!active || gen !== generation) return;
        pill.classList.add("is-singing");
        await playBuffer("note", i, opts.note(NOTES[i]), .84);
        if (!active || gen !== generation) return;
        pill.classList.remove("is-singing");
        if (SING[i]) {
          // Sing-along prompt: invite Blue to sing, play the note again, then leave 2.5s quiet room.
          if (!await wait(300, gen)) return;
          const prompt = playBuffer("singalong", i, opts.voice("sing" + (i + 1)), .92);
          caption.textContent = SING[i];
          caption.classList.add("is-visible");
          await prompt;
          if (!active || gen !== generation) return;
          caption.classList.remove("is-visible");
          if (!await wait(200, gen)) return;
          pill.classList.add("is-singing");
          await playBuffer("note2", i, opts.note(NOTES[i]), .84);
          if (!active || gen !== generation) return;
          pill.classList.remove("is-singing");
          const pauseStart = video.currentTime || 0;
          if (!await wait(2500, gen)) return;
          log.push({ kind: "singpause", chapter: i, note: NOTES[i], at: pauseStart, endAt: video.currentTime || 0, dur: 2.5, cut: false });
        } else if (!await wait(250, gen)) return;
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
      pauseBtn.setAttribute("aria-label", "Watch parade again");
    }

    function sync() {
      if (!active) return;
      const t = video.currentTime || 0;
      const i = chapterAt(t);
      if (i !== chapter) {
        chapter = i;
        pillNote.textContent = LABELS[i];
        pillTitle.textContent = titles[i];
        pill.style.setProperty("--pp-color", COLORS[i]);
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
      } catch (e) { /* retry on next event */ }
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

    function burst(x, y, i, type) {
      const scale = Math.max(.85, Math.min(1.25, Math.min(width, 600) / 390));
      rings.push({ x, y, age: 0, life: .75, color: COLORS[i], max: 135 * scale });
      rings.push({ x, y, age: -.1, life: .82, color: "#ffe36e", max: 105 * scale });
      const bx = Math.max(38, Math.min(width - 38, x)), by = Math.max(85, Math.min(height - 100, y));
      badges.push({ x: bx, y: by, age: 0, life: 1.25, label: LABELS[i], color: COLORS[i], tilt: rand(-.16, .16), vx: 0 });
      for (let j = 0; j < 48; j++) {
        const a = (j / 48) * Math.PI * 2 + rand(-.14, .14);
        const speed = rand(110, 380) * scale;
        let shape = ["confetti","star","note","petal"][j % 4];
        let color = pick(CONFETTI);
        let vx = Math.cos(a) * speed, vy = Math.sin(a) * speed - 60;
        let gravity = 210, size = rand(5, 11) * scale, life = rand(.85, 1.55);
        if (type === "confetti") {
          shape = j % 4 === 0 ? "star" : "confetti";
          gravity = 190;
        } else if (type === "origami") {
          shape = j % 3 === 0 ? "note" : "star";
          color = pick(["#ffd84d","#fff3a6","#ff924c","#ff6fae","#6ce6a5"]);
          vy = -Math.abs(vy) * .75 - 70; gravity = 60;
        } else if (type === "notes") {
          shape = j % 2 === 0 ? "note" : "confetti";
          vy = -Math.abs(vy) * .6 - 90; gravity = 40;
        } else if (type === "petals") {
          shape = j % 3 === 0 ? "star" : "petal";
          color = pick(["#ff85a1","#ffd166","#a8e6cf","#cdb4db","#ffafcc"]);
          gravity = 95;
        }
        particles.push({ x, y, vx, vy, gravity, size, color, shape, age: 0, life, rot: rand(0, 6.28), vr: rand(-6, 6), phase: rand(0, 6.28) });
      }
      if (particles.length > 260) particles = particles.slice(-260);
    }

    function draw(now) {
      if (!active) return;
      const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : 1 / 60;
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);
      rings = rings.filter(r => (r.age += dt) < r.life);
      particles = particles.filter(p => (p.age += dt) < p.life);
      badges = badges.filter(b => (b.age += dt) < b.life);

      for (const r of rings) {
        if (r.age < 0) continue;
        const k = r.age / r.life, e = 1 - Math.pow(1 - k, 3);
        ctx.save();
        ctx.globalAlpha = (1 - k) * .88;
        ctx.strokeStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 1.5 + 8 * (1 - k);
        ctx.beginPath(); ctx.arc(r.x, r.y, 8 + r.max * e, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      for (const p of particles) {
        const drag = Math.pow(p.shape === "confetti" ? .14 : .1, dt);
        p.vx *= drag; p.vy = p.vy * drag + p.gravity * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const k = p.age / p.life;
        ctx.save();
        ctx.globalAlpha = k < .65 ? 1 : Math.max(0, (1 - k) / .35);
        ctx.translate(p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.shadowColor = "rgba(40,20,10,.32)";
        ctx.shadowBlur = 4;
        if (p.shape === "confetti") {
          ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.age * 11 + p.phase));
          ctx.fillRect(-p.size, -p.size * .5, p.size * 2, p.size);
        } else if (p.shape === "star") {
          ctx.rotate(p.rot);
          starPath(ctx, 0, 0, p.size * (.85 + .15 * Math.sin(p.age * 14 + p.phase)), 5, .46);
          ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1; ctx.stroke();
        } else if (p.shape === "petal") {
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.15, p.size * .55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "note") {
          ctx.fillStyle = "#ffd84d"; ctx.shadowColor = "#ffb800"; ctx.shadowBlur = 10;
          ctx.rotate(Math.sin(p.age * 4 + p.phase) * .2);
          ctx.font = "900 " + Math.round(p.size * 2.2) + "px sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("♪", 0, 0);
        }
        ctx.restore();
      }

      for (const b of badges) {
        const k = b.age / b.life;
        let s = b.age < .16 ? .3 + (b.age / .16) * 1.0 : (b.age < .3 ? 1.3 - ((b.age - .16) / .14) * .3 : 1);
        const y = b.y - 20 - k * 65;
        ctx.save();
        ctx.globalAlpha = k > .7 ? Math.max(0, (1 - k) / .3) : 1;
        ctx.translate(Math.max(32, Math.min(width - 32, b.x + (b.vx || 0) * k)), y); ctx.rotate(b.tilt); ctx.scale(s, s);
        const r = b.label.length > 1 ? 31 : 28;
        ctx.shadowColor = "rgba(255,245,190,.95)"; ctx.shadowBlur = 20;
        const g = ctx.createRadialGradient(-8, -10, 2, 0, 0, r + 4);
        g.addColorStop(0, "#ffffff"); g.addColorStop(.18, b.color); g.addColorStop(1, b.color);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 5; ctx.shadowColor = "rgba(40,20,10,.5)";
        ctx.lineWidth = 3; ctx.strokeStyle = "#fffbe8"; ctx.stroke();
        ctx.font = "900 30px Nunito, Quicksand, Avenir Next, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(55,30,15,.85)";
        ctx.strokeText(b.label, 0, 2); ctx.fillStyle = "#fff"; ctx.fillText(b.label, 0, 2);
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
      const type = EFFECTS[taps % EFFECTS.length];
      taps++;
      burst(x - r.left, y - r.top, i, type);
      tryPlay(false);
      if (userPaused) return;
      const live = tapVoices.filter(v => !v.done);
      const narrating = [...mainVoices].some(v => v.entry.kind === "narration" || v.entry.kind === "singalong");
      playBuffer("tap", i, opts.note(NOTES[i]), (narrating ? .26 : .46) / Math.sqrt(1 + live.length * .5));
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
        burst(e.clientX - r.left, e.clientY - r.top, chapterAt(video.currentTime || 0), "origami");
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
      pauseBtn.setAttribute("aria-label", p ? "Play parade" : "Pause parade");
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
      pauseBtn.setAttribute("aria-label", "Pause parade");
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
      pill.style.setProperty("--pp-color", COLORS[0]);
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
      tapCenter() {
        const r = root.getBoundingClientRect();
        tap(r.left + r.width / 2, r.top + r.height / 2);
      },
      onKey(key) {
        if (key === " ") setPaused(!userPaused);
        else if (key === "ArrowRight") skip();
      },
      state() {
        return {
          active, userPaused, ended, chapter,
          note: LABELS[chapterAt(video.currentTime || 0)],
          time: video.currentTime, duration: video.duration,
          paused: video.paused, readyState: video.readyState,
          ready: video.classList.contains("is-video-ready"),
          taps, particles: particles.length,
          shapes: [...new Set(particles.map(p => p.shape))],
          busy, pending, log: log.map(x => ({ ...x }))
        };
      }
    };
  }
  window.PaperParade = { create, VOICE_KEYS, NOTES, STARTS, SING };
})();
