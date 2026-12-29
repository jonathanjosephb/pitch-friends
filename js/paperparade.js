/* Mode 9: Pip's Paper Parade — continuous 3D papercraft Pixar-style interactive movie. */
(function () {
  "use strict";
  const VERSION = "v10b";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#ff6b6b","#ff924c","#ffd147","#f4e04d","#9be564","#45d6a0","#32c8e8","#5b9dff","#8b7cff","#c66cf0","#f56bc1","#ff758f"];
  const CONFETTI = ["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93","#ff924c","#ff6fae"];
  const STARTS = [0.0, 23.4, 35.55, 48.7, 69.433333, 80.291666, 102.149999, 115.299999, 128.949999, 148.683332, 159.333332, 171.983332];
  const TOTAL = 196.0;

  /* Ending recap: chromatic scale C4-B4 from jj's recordings, synced to the appended montage. */
  const RECAP_START = 196.0;
  const RECAP_INTRO_AT = 1.2;
  const RECAP_NOTES_AT = [7.0, 9.083333, 10.708333, 12.5, 14.166667, 15.708333, 17.333333, 19.083333, 20.875, 22.583333, 24.208333, 25.833333];
  const RECAP_END_AT = 27.958333;
  const RECAP_INTRO_TEXT = "Let's hear all our notes! Can you sing them with me?";
  const RECAP_END_TEXT = "Great job, Blue!";
  const SING = {
    "0": "Can you sing C with me, Blue?",
    "3": "Sing it with me, Blue! E flat!",
    "5": "Your turn, Blue! Can you sing F?",
    "8": "Sing A flat with me, Blue!",
    "11": "One more time, Blue! Sing B with us!"
  };
  const VOICE_KEYS = [...NOTES.map((_, i) => "movie" + (i + 1)), ...Object.keys(SING).map(i => "sing" + (Number(i) + 1))];
  VOICE_KEYS.push("recap_intro", "recap_end");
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
      '<div class="pf-recap" hidden aria-live="polite"><div class="pf-recap-kicker">Chromatic scale</div><div class="pf-recap-note"></div><div class="pf-recap-friend"></div></div>' +
      '<div class="pp-controls"><button type="button" class="pp-pause" aria-label="Pause parade">Ⅱ</button><div class="pp-progress" role="progressbar" aria-label="Parade progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="pp-progress-fill"></div></div><button type="button" class="pp-skip" aria-label="Skip to next scene">⏭</button></div>' +
      '<div class="pp-end" hidden><div class="pp-end-title">Hooray, Parade Friends!</div><button type="button" class="pp-replay">▶ Watch Again</button></div>';
    if (!document.getElementById("pf-recap-style")) {
      const st = document.createElement("style"); st.id = "pf-recap-style";
      st.textContent = ".pf-recap{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:6;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;width:92%}" +
        ".pf-recap[hidden]{display:none}" +
        ".pf-recap-kicker{font:800 15px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:rgba(40,20,70,.45);padding:6px 14px;border-radius:999px;text-shadow:0 2px 6px rgba(0,0,0,.5)}" +
        ".pf-recap-note{min-width:132px;height:132px;padding:0 18px;border-radius:999px;display:grid;place-items:center;font:900 76px/1 system-ui,-apple-system,sans-serif;color:#fff;background:var(--pf-recap-color,#ff5d73);border:6px solid rgba(255,255,255,.92);box-shadow:0 10px 34px rgba(0,0,0,.35),0 0 40px var(--pf-recap-color,#ff5d73);text-shadow:0 3px 8px rgba(0,0,0,.35)}" +
        ".pf-recap-friend{font:900 28px/1.15 system-ui,-apple-system,sans-serif;color:#fff;background:rgba(40,20,70,.5);padding:8px 18px;border-radius:22px;text-shadow:0 2px 6px rgba(0,0,0,.55);max-width:100%}" +
        ".pf-recap.pop .pf-recap-note,.pf-recap.pop .pf-recap-friend{animation:pfRecapPop .42s cubic-bezier(.2,1.4,.4,1)}" +
        "@keyframes pfRecapPop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}";
      document.head.appendChild(st);
    }
    root.prepend(stage);
    const q = (s) => stage.querySelector(s);
    const video = q(".pp-video"), poster = q(".pp-poster");
    const canvas = q(".pp-fx"), ctx = canvas.getContext("2d");
    const ambientImg = q(".pp-ambient-img"), ambient = q(".pp-ambient-canvas"), actx = ambient.getContext("2d");
    const pill = q(".pp-pill"), pillNote = q(".pp-pill-note"), pillTitle = q(".pp-pill-title");
    const caption = q(".pp-caption"), recapEl = q(".pf-recap"), recapNoteEl = q(".pf-recap-note"), recapFriendEl = q(".pf-recap-friend"), pauseBtn = q(".pp-pause"), skipBtn = q(".pp-skip");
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
    let recapShown = -1, recapIntro = false, recapDone = false, recapNote = -1;
    const recapNotesDone = new Set();
    let audioQueue = [];
    let generation = 0, chapter = -1, busy = false, pending = -1;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1, dpr = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, log = [], mainVoices = new Set(), tapVoices = [];
    let compressor = null;
    let startedAudio = false;
    // Scripted audio is a timeline on the video clock; polling fires each cue.
    let cueSchedule = null, cueChapter = -1, cueIndex = 0, cueBase = 0;
    let resetting = false, resetAt = 0, gestureUnlocked = false, pauseTimer = 0;
    let lastSyncTime = 0, endedClock = 0, endedVideoTime = 0;

    function audio() {
      const ac = opts.context();
      if (ac && (ac.state === "suspended" || ac.state === "interrupted") && !userPaused) {
        const p = ac.resume(); if (p && p.catch) p.catch(() => {});
      }
      if (ac) compressor = opts.output();
      return ac;
    }

    function fade(v, seconds) {
      if (!v || v.done || v.fadeAt) return;
      const ac = v.ac, t = ac.currentTime;
      v.fadeAt = performance.now();
      v.entry.cut = true;
      try {
        const current = v.gain.gain.value;
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(current, t);
        v.gain.gain.linearRampToValueAtTime(0, t + seconds);
        v.src.stop(t + seconds + .01);
      } catch (e) { v.finish(); }
    }

    function playBuffer(kind, i, buffer, volume, delay = 0) {
      const ac = audio();
      if (!active || !ac || !buffer) return Promise.resolve();
      return new Promise(resolve => {
        const src = ac.createBufferSource();
        const gain = ac.createGain();
        const t = ac.currentTime + delay;
        src.buffer = buffer;
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.linearRampToValueAtTime(volume, t + .015);
        src.connect(gain);
        gain.connect(compressor || ac.destination);
        const entry = { kind, chapter: i, note: NOTES[i], at: video.currentTime || 0, dur: buffer.duration, endAt: null, cut: false, start:performance.now() + delay * 1000, videoStart:(video.currentTime || 0) + delay * (video.playbackRate || 1), duration: buffer.duration, end: null };
        log.push(entry);
        const v = {src, gain, ac, entry, done:false, finish:null, audioStart:t, fadeAt:0}; entry.volume = volume;
        v.finish = () => {
          if (v.done) return;
          v.done = true;
          entry.endAt = video.currentTime || 0;
          entry.end = performance.now();
          mainVoices.delete(v);
          tapVoices = tapVoices.filter(x => x !== v);
          resolve();
        };
        if (kind === "tap") tapVoices.push(v);
        else {
          mainVoices.add(v);
          const target = (kind === "narration" || kind === "singalong" || kind === "recap-intro" || kind === "recap-end") ? .16 : .25;
          tapVoices.forEach(x => {
            if (x.done || x.fadeAt) return;
            const g = x.gain.gain, now = ac.currentTime;
            const current = Math.min(g.value, x.entry.volume);
            if (current > target) {
              g.cancelScheduledValues(now);
              g.setValueAtTime(current, now);
              g.linearRampToValueAtTime(target, now + .04);
              x.entry.volume = target;
            }
          });
        }
        src.onended = v.finish;
        try { src.start(t); } catch (e) { v.finish(); }
      });
    }

    let recapVisuals = [];
    let restartBegan = 0, restartGuard = false;
    function stopAudio() {
      recapVisuals = [];
      [...mainVoices, ...tapVoices].forEach(v => {
        v.src.onended = null;
        try { v.src.stop(); } catch (e) {}
        v.entry.cut = true;
        v.finish();
      });
      mainVoices.clear();
      tapVoices = [];
    }


    const CUE_STARTS = STARTS;
    function chapterAt(t) {
      let i = 0;
      while (i + 1 < STARTS.length && t + .0001 >= STARTS[i + 1]) i++;
      return i;
    }

    let cuePauseStart = -1;
    function clock() {
      if (ended && endedClock) return endedVideoTime + (performance.now() - endedClock) / 1000;
      return video.currentTime || 0;
    }

    function cleanupVoices() {
      const now = performance.now();
      [...mainVoices, ...tapVoices].forEach(v => {
        if (v.done) return;
        // WebKit can deliver audio "ended" events late; the context clock is authoritative.
        const finished = v.ac.currentTime >= v.audioStart + v.entry.duration + .015;
        if (finished || (v.fadeAt && now - v.fadeAt > 120)) {
          if (!finished) {
            v.src.onended = null;
            try { v.src.stop(); } catch (e) {}
          }
          v.finish();
        }
      });
    }

    function mainPlaying() {
      return [...mainVoices].some(v => !v.done && v.ac.currentTime < v.audioStart + v.entry.duration - .005);
    }

    function buildSchedule() {
      return NOTES.map((_, i) => {
        const cues = [];
        let t = i > 0 ? .4 : 0;
        const narrationKey = VOICE_KEYS[i];
        const singKey = (SING[i] ? "sing" + (i + 1) : null);
        function add(kind, buffer, volume, gap, text) {
          if (!buffer) return;
          t += gap;
          cues.push({kind, at:t, duration:buffer.duration, buffer, volume, text});
          t += buffer.duration;
        }
        const n = opts.voice(narrationKey);
        add("narration", n, .92, 0, opts.scenes[i].narration);
        add("note", opts.note(NOTES[i]), .84, 0.25);
        if (singKey) {
          add("singalong", opts.voice(singKey), .92, .3, SING[i]);
          add("note2", opts.note(NOTES[i]), .84, 0.2);
          t += 2.5;
        } else t += 0.25;
        return {cues, end:t};
      });
    }

    function enterCues(i, t) {
      if (!cueSchedule) cueSchedule = buildSchedule();
      cueChapter = i;
      cueIndex = 0;
      const sceneStart = CUE_STARTS[i];
      // After an explicit seek or a delayed previous scene, begin this scene's
      // audio here while preserving every cue.
      cueBase = t - sceneStart > .75 ? t : sceneStart;
      busy = true;
      pending = -1;
    }

    function resetCues() {
      cueChapter = -1; cueIndex = 0; cueBase = 0;
      busy = false; pending = -1;
      audioQueue = [];
    }

    function runCues(t) {
      if (cueChapter < 0 || !cueSchedule) return;
      const scene = cueSchedule[cueChapter];
      const local = t - cueBase;
      scene.cues.forEach((c, k) => {
        if (k < cueIndex && local + .0001 >= c.at + c.duration) {
          if (k === cueIndex - 1) {
            if (c.kind === "narration" || c.kind === "singalong") {
              if (caption.classList.contains("is-visible")) caption.classList.remove("is-visible");
            } else if (pill.classList.contains("is-singing")) pill.classList.remove("is-singing");
          }
        }
      });
      if (cueIndex < scene.cues.length) {
        const c = scene.cues[cueIndex];
        if (local + .0001 >= c.at && !mainPlaying()) {
          cueIndex++;
          if (c.kind === "narration" || c.kind === "singalong") {
            caption.textContent = c.text;
            caption.classList.remove("is-visible");
            if (c.kind === "singalong") caption.classList.add("is-visible");
            else { caption.classList.add("is-visible"); }
            pill.classList.remove("is-singing");
          } else {
            caption.classList.remove("is-visible");
            pill.classList.add("is-singing");
          }
          playBuffer(c.kind, cueChapter, c.buffer, c.volume);
          if (c.kind === "note2") cuePauseStart = video.currentTime || 0;
        }
      }
      busy = cueIndex < scene.cues.length || local + .0001 < scene.end || mainPlaying();
      if (!busy && SING[cueChapter] && cuePauseStart >= 0) {
        log.push({kind:"singpause", chapter:cueChapter, note:NOTES[cueChapter], at:cuePauseStart + (opts.note(NOTES[cueChapter]) ? opts.note(NOTES[cueChapter]).duration : 0), endAt:video.currentTime || 0, dur:2.5, cut:false});
        cuePauseStart = -1;
      }
    }



    function recapPop() {
      recapEl.classList.remove("pop");
      void recapEl.offsetWidth;
      recapEl.classList.add("pop");
    }
    function recapShow(kind, i) {
      recapEl.hidden = false;
      if (kind === "intro") {
        recapNoteEl.textContent = "\u266a";
        recapFriendEl.textContent = RECAP_INTRO_TEXT;
        recapEl.style.setProperty("--pf-recap-color", COLORS[0]);
      } else if (kind === "note") {
        recapNoteEl.textContent = LABELS[i];
        recapFriendEl.textContent = titles[i] || "";
        recapEl.style.setProperty("--pf-recap-color", COLORS[i]);
        pillNote.textContent = LABELS[i];
        pillTitle.textContent = titles[i] || "";
        pill.style.setProperty("--pp-color", COLORS[i]);
        recapNote = i;
      } else {
        recapNoteEl.textContent = "\u266a";
        recapFriendEl.textContent = RECAP_END_TEXT;
        recapEl.style.setProperty("--pf-recap-color", COLORS[11]);
      }
      recapPop();
    }
    function recapHide() {
      recapEl.hidden = true;
      recapEl.classList.remove("pop");
    }
    function recapDelay(target) {
      const ac = audio();
      if (!ac) return 0;
      let at = ac.currentTime + Math.max(0, target) / (video.playbackRate || 1);
      mainVoices.forEach(v => {
        if (!v.done) at = Math.max(at, v.audioStart + v.entry.duration);
      });
      return Math.max(0, at - ac.currentTime);
    }

    function scheduleRecapVisual(delay, fn) {
      if (delay <= .001) fn();
      else {
        const ac = audio();
        recapVisuals.push({at:ac.currentTime + delay, ac, fn});
      }
    }

    function updateRecap(t) {
      if (!active || !startedAudio) return;
      if (t < RECAP_START - 0.05) {
        if (recapShown !== -1 || recapIntro || recapDone) { recapShown = -1; recapIntro = false; recapDone = false; recapNote = -1; recapNotesDone.clear(); recapVisuals = []; recapHide(); }
        return;
      }
      if (video.playbackRate !== 1) video.playbackRate = 1;
      const rel = t - RECAP_START;
      // Schedule slightly ahead on the audio clock, using the video clock as
      // the reference, so a delayed animation frame cannot delay the sound.
      const lookahead = video.paused && !ended ? 0 : .35;

      function apply() {
        const due = recapVisuals.filter(x => x.ac.currentTime + .005 >= x.at);
        if (due.length) {
          recapVisuals = recapVisuals.filter(x => x.ac.currentTime + .005 < x.at);
          due.forEach(x => x.fn());
        }
      }
      apply();

      if (!recapIntro) {
        if (rel + lookahead + .0001 >= RECAP_INTRO_AT) {
          recapIntro = true;
          const delay = recapDelay(RECAP_INTRO_AT - rel);
          playBuffer("recap-intro", 0, opts.voice("recap_intro"), .92, delay);
          scheduleRecapVisual(delay, () => {
            recapShow("intro", 0);
            caption.classList.remove("is-visible");
          });
        }
        return;
      }
      for (let k = 0; k < 12; k++) {
        if (!recapNotesDone.has(k)) {
          if (rel + lookahead + .0001 >= RECAP_NOTES_AT[k]) {
            recapNotesDone.add(k);
            const delay = recapDelay(RECAP_NOTES_AT[k] - rel);
            playBuffer("recap-note", k, opts.note(NOTES[k]), .84, delay);
            scheduleRecapVisual(delay, () => {
              recapShown = k;
              recapShow("note", k);
              pill.classList.add("is-singing");
              burst(width * (.2 + .6 * (k / 11)), height * .72, k, EFFECTS[k % EFFECTS.length]);
            });
          }
          return;
        }
      }
      if (!recapDone && rel + lookahead + .0001 >= RECAP_END_AT) {
        recapDone = true;
        const delay = recapDelay(RECAP_END_AT - rel);
        playBuffer("recap-end", 11, opts.voice("recap_end"), .92, delay);
        scheduleRecapVisual(delay, () => {
          recapShow("end", 11);
          pill.classList.remove("is-singing");
        });
      }
    }

    function showEnd() {
      if (!active || !ended) return;
      if (!recapDone || mainPlaying()) return;
      if (recapVisuals.length) {
        const due = recapVisuals; recapVisuals = [];
        due.forEach(x => x.fn());
      }
      end.hidden = false;
      caption.classList.remove("is-visible");
      pauseBtn.textContent = "▶";
      pauseBtn.setAttribute("aria-label", "Watch parade again");
    }

    function sync() {
      if (!active) return;
      cleanupVoices();
      let t = video.currentTime || 0;
      if (resetting) {
        if (video.seeking) return;
        if (t > 1.5 || video.ended) {
          // WebKit can jump back to the previous position after rewinding.
          if (performance.now() - resetAt > 200) {
            resetAt = performance.now();
            try { video.currentTime = 0; } catch (e) {}
            tryPlay(false);
          }
          return;
        }
        if (video.paused || t <= 0) return;
        resetting = false;
      }
      if (video.seeking) return;

      // WebKit may also restore the old position just after the restart begins.
      if (restartGuard) {
        const since = (performance.now() - restartBegan) / 1000;
        if (since > 1.2) restartGuard = false;
        else if (t > since + 1.5) {
          stopAudio(); resetCues();
          chapter = 0; startedAudio = false; lastSyncTime = 0;
          resetting = true; resetAt = performance.now();
          try { video.currentTime = 0; } catch (e) {}
          tryPlay(false);
          return;
        }
      }

      // An explicit backward seek restarts the destination scene's timeline.
      if (startedAudio && !ended && t < lastSyncTime - .5) {
        stopAudio();
        resetCues();
        chapter = -1;
      }
      lastSyncTime = t;
      const i = chapterAt(t);
      if (i !== chapter) {
        chapter = i;
        pillNote.textContent = LABELS[i];
        pillTitle.textContent = titles[i];
        pill.style.setProperty("--pp-color", COLORS[i]);
      }
      if (!userPaused) {
        if (!startedAudio && !video.paused && (video.readyState >= 2) && t > 0) {
          startedAudio = true;
          enterCues(i, t);
        }
        const now = clock();
        if (startedAudio) {
          if (cueChapter !== i) {
            // Preserve any audio still finishing in the previous scene.
            const previous = cueChapter >= 0 && cueSchedule ? cueSchedule[cueChapter] : null;
            const unfinished = previous && (cueIndex < previous.cues.length || mainPlaying());
            if (unfinished && i === cueChapter + 1) {
              // Shift only if needed; keep running the previous scene's cues.
              runCues(now);
              pending = i;
            } else {
              if (cueChapter >= 0 && (unfinished || i !== cueChapter + 1)) {
                stopAudio();
              }
              if (t >= RECAP_START - .05 && i === 11 && cueChapter < 0) {
                cueChapter = i;
                cueSchedule = cueSchedule || buildSchedule();
                cueIndex = cueSchedule[i].cues.length;
                cueBase = now - 1000;
                busy = false;
              } else enterCues(i, t);
            }
          }
          if (cueChapter === i) runCues(now);
          if (t >= RECAP_START - .05 && cueChapter === i && (!cueSchedule || cueIndex >= cueSchedule[i].cues.length) && !mainPlaying()) {
            busy = false;
          }
          if (cueChapter === i || t < RECAP_START - .05) updateRecap(now);
          if (t >= RECAP_START - .05 && recapShown >= 0 && !mainPlaying()) pill.classList.remove("is-singing");
        }
      }
      if (ended) showEnd();
      const d = Number.isFinite(video.duration) ? video.duration : TOTAL;
      const pct = Math.max(0, Math.min(100, t / d * 100));
      fill.style.transform = "scaleX(" + (pct / 100) + ")";
      progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    }

    function reveal() {
      if (active && !resetting && !video.seeking && video.readyState >= 2 && !video.paused && video.currentTime > 0) {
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
    ["playing","timeupdate","seeked"].forEach(ev => video.addEventListener(ev, () => { reveal(); sync(); }));
    video.addEventListener("pause", () => {
      clearTimeout(pauseTimer);
      pauseTimer = 0;
      if (active && !userPaused && !ended && !video.ended) {
        const gen = generation;
        pauseTimer = setTimeout(() => {
          pauseTimer = 0;
          if (active && gen === generation) tryPlay(false);
        }, 80);
      }
    });
    video.addEventListener("ended", () => {
      if (!active || resetting) return;
      // Ignore a stale ended event from before a restart.
      if (video.currentTime < RECAP_START) return;
      ended = true;
      endedClock = performance.now();
      endedVideoTime = video.currentTime || 0;
      fill.style.transform = "scaleX(1)";
      progress.setAttribute("aria-valuenow", "100");
      sync();
      showEnd();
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
      if (rings.length > 8) rings.splice(0, rings.length - 8);
      if (badges.length > 3) badges.splice(0, badges.length - 3);
      const limit = 120 - rings.length - badges.length;
      if (particles.length > limit) particles.splice(0, particles.length - limit);
    }

    function draw(now) {
      if (!active) return;
      raf = 0;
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
      let i = chapterAt(video.currentTime || 0);
      // During the ending recap, a tap plays the recap note now showing.
      if ((video.currentTime || 0) >= RECAP_START && recapNote >= 0) i = recapNote;
      const type = EFFECTS[taps % EFFECTS.length];
      taps++;
      burst(x - r.left, y - r.top, i, type);
      tryPlay(false);
      if (userPaused) return;
      tapVoices.forEach(v => { if (!v.done) fade(v, .025); });
      let speaking = false, scripted = false;
      mainVoices.forEach(v => {
        if (v.done) return;
        scripted = true;
        if (v.entry.kind === "narration" || v.entry.kind === "singalong" || v.entry.kind === "recap-intro" || v.entry.kind === "recap-end") speaking = true;
      });
      const volume = speaking ? .20 : scripted ? .30 : .46;
      playBuffer("tap", i, opts.note(NOTES[i]), volume);
    }
    function unlockGesture() {
      const ac = audio();
      if (!ac) return;
      try {
        const src = ac.createBufferSource();
        const g = ac.createGain();
        src.buffer = ac.createBuffer(1, 1, ac.sampleRate || 22050);
        g.gain.value = 0;
        src.connect(g); g.connect(compressor);
        src.onended = () => { try { src.disconnect(); g.disconnect(); } catch (e) {} };
        src.start(0);
        gestureUnlocked = ac.state === "running";
      } catch (e) {}
    }
    root.addEventListener("pointerdown", e => {
      if (!active || userPaused) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const ac = opts.context();
      if (!gestureUnlocked || !ac || ac.state !== "running") unlockGesture();
    }, true);
    root.addEventListener("touchend", () => {
      if (!active || userPaused) return;
      const ac = opts.context();
      if (!gestureUnlocked || !ac || ac.state !== "running") {
        unlockGesture();
        gestureUnlocked = true;
      }
      tryPlay(false);
    }, {passive:true});

    root.addEventListener("pointerdown", e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("button")) { return; }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      // Taps and clicks never skip: every tap plays the current note and shows a fun reaction.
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
        // The visible skip button on the last scene goes to the ending recap instead of ending the movie.
        if ((video.currentTime || 0) < RECAP_START - 0.05) {
          generation++; restartGuard = false; stopAudio(); resetCues(); busy = false; pending = -1; audioQueue = []; startedAudio = true;
          caption.classList.remove("is-visible"); pill.classList.remove("is-singing");
          video.currentTime = RECAP_START + 0.02;
          if (!userPaused) tryPlay(true);
          return;
        }
        return; // during the recap, keep playing it
        generation++; restartGuard = false; stopAudio(); resetCues(); busy = false; pending = -1; audioQueue = [];
        video.pause(); ended = true;
        fill.style.transform = "scaleX(1)"; progress.setAttribute("aria-valuenow", "100");
        pill.classList.remove("is-singing"); showEnd(); return;
      }
      generation++;
      restartGuard = false; stopAudio(); resetCues();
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
      recapShown = -1; recapIntro = false; recapDone = false; recapNote = -1; recapNotesDone.clear(); recapHide();
      generation++;
      clearTimeout(pauseTimer); pauseTimer = 0;
      cancelAnimationFrame(raf); clearInterval(poll);
      raf = 0; poll = 0;
      stopAudio();
      resetCues();
      cueSchedule = null;
      stopAudio();
      active = true; userPaused = false; ended = false;
      busy = false; pending = -1; audioQueue = []; startedAudio = false;
      taps = 0; log = [];       end.hidden = true;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      pauseBtn.textContent = "Ⅱ";
      pauseBtn.setAttribute("aria-label", "Pause parade");
      stage.classList.remove("is-paused");
      resetCues();
      resetting = true; resetAt = performance.now();
      restartBegan = performance.now(); restartGuard = true;
      lastSyncTime = 0; endedClock = 0; endedVideoTime = 0;
      video.playbackRate = 1;
      video.autoplay = true;
      video.classList.remove("is-video-ready");
      stage.classList.remove("is-video-ready");
      audio();
      resize(); resetVisuals();
      if (!video.getAttribute("src")) {
        poster.src = posterUrl; video.poster = posterUrl; ambientImg.src = posterUrl;
        video.src = videoUrl;
        video.load();
      } else {
        try { video.pause(); video.currentTime = 0; } catch (e) {}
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
      }, 30);
    }

    function stop() {
      clearTimeout(pauseTimer); pauseTimer = 0;
      cancelAnimationFrame(raf); clearInterval(poll);
      raf = 0; poll = 0;
      active = false; generation++;
      stopAudio();
      busy = false; pending = -1; audioQueue = [];
      video.pause();
      cancelAnimationFrame(raf); clearInterval(poll);
      const ac = opts.context();
      if (userPaused && ac) ac.resume().catch(() => {});
      userPaused = false;
      resetCues();
      startedAudio = false; resetting = false; restartGuard = false;
      endedClock = 0;
      video.autoplay = false;
      video.removeAttribute("autoplay");
      caption.textContent = "";
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      recapHide();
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
          activeVoices: [...mainVoices, ...tapVoices].filter(v => !v.done).length,
          activeTaps: tapVoices.filter(v => !v.done && !v.fadeAt).length,
          effects: particles.length + rings.length + badges.length,
          timers: (raf ? 1 : 0) + (poll ? 1 : 0) + (pauseTimer ? 1 : 0),
          resetting, cueIndex,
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
