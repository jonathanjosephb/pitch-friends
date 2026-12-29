/* Mode 46: Luna's Singing Forest — one continuous interactive animated episode. */
(function () {
  "use strict";
  const VERSION = "v10b";
  const NOTES = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  const LABELS = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
  const COLORS = ["#ff5d73","#ff8a4c","#ffb52e","#f5d742","#a6df55","#45d6a0","#32c8e8","#5b9dff","#8b7cff","#c66cf0","#f56bc1","#ff6f91"];
  const RAINBOW = ["#ff4f70","#ff9d32","#ffe45c","#69e58c","#43d5ff","#7c83ff","#e66cff"];
  const SCENES = [{"title":"The Waking Glade","start":0.0,"lead":0,"narration":"Tap anywhere for forest magic!","voice":"s1_intro","sing":"s1_sing","singText":"Can you sing it with me, Blue?"},{"title":"The Butterfly Bluebells","start":19.25,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"db_intro"},{"title":"The Singing Brook","start":29.833333,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"s2_intro","sing":"s2_sing","singText":"Sing it, Blue! Sing along with the singing brook!"},{"title":"The Willow Pond","start":48.75,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"eb_intro"},{"title":"The Golden Acorn Bell","start":59.708333,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"s3_intro"},{"title":"The Moonflower Hollow","start":69.125,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"s4_intro","sing":"s4_sing","singText":"Your turn to sing, Blue!"},{"title":"The Dandelion Meadow","start":85.625,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"gb_intro"},{"title":"The Starlight Bridge","start":96.958333,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"s5_intro"},{"title":"The Firefly Ferns","start":108.625,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"ab_intro"},{"title":"The Rainbow Music Tree","start":119.833333,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"s6_intro","sing":"s6_sing","singText":"Everybody sing! Can you sing it with me?"},{"title":"The Swirling Leaves","start":136.541667,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"bb_intro"},{"title":"The Moonlit Goodbye","start":147.291667,"lead":0.4,"narration":"Tap anywhere for forest magic!","voice":"b_intro","sing":"b_sing","singText":"Under the moon, Blue! Can you sing with me?"}];
  const TOTAL = 166.125;

  /* Ending recap: chromatic scale C4-B4 from jj's recordings, synced to the appended montage. */
  const RECAP_START = 166.16666666666666;
  const RECAP_INTRO_AT = 1.2;
  const RECAP_NOTES_AT = [7.0, 9.083333, 10.708333, 12.5, 14.166667, 15.708333, 17.333333, 19.083333, 20.875, 22.583333, 24.208333, 25.833333];
  const RECAP_END_AT = 27.958333;
  const RECAP_INTRO_TEXT = "Let's hear all our notes! Can you sing them with me?";
  const RECAP_END_TEXT = "Great job, Blue!";
  const VOICE_KEYS = SCENES.map(s => s.voice).concat(SCENES.filter(s => s.sing).map(s => s.sing));
  VOICE_KEYS.push("recap_intro", "recap_end");
  const QUIET_MS = 2800;
  const EFFECTS = ["singingforest"];
  const SHAPES = ["firefly", "leaf", "spark", "firefly", "star", "leaf"];
  const THEME_COLORS = ["#fff3a0", "#ffc93c", "#b8f56b", "#ffe066", "#fff8d6"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function create(root, legacyCanvas, opts) {
    if (!opts) { opts = legacyCanvas; }
    const posterUrl = "video/singingforest/poster.jpg?v=" + VERSION;
    const videoUrl = "video/singingforest/episode.mp4?v=" + VERSION;
    const stage = document.createElement("div");
    stage.className = "sf-stage";
    stage.innerHTML =
      '<div class="sf-ambient" aria-hidden="true"><img class="sf-ambient-img" alt=""><canvas class="sf-ambient-canvas" width="96" height="170"></canvas></div>' +
      '<div class="sf-film"><img class="sf-poster" alt="" draggable="false"><video class="sf-video" autoplay muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video><div class="sf-flash"></div></div>' +
      '<canvas class="sf-fx" aria-hidden="true"></canvas>' +
      '<div class="sf-pill" aria-live="off"><span class="sf-pill-note">C</span><span class="sf-pill-title">Luna\'s Singing Forest</span></div>' +
      '<div class="sf-caption" aria-live="polite"></div>' +
      '<div class="pf-recap" hidden aria-live="polite"><div class="pf-recap-kicker">Chromatic scale</div><div class="pf-recap-note"></div><div class="pf-recap-friend"></div></div>' +
      '<div class="sf-controls"><button type="button" class="sf-pause" aria-label="Pause episode">Ⅱ</button><div class="sf-progress" role="progressbar" aria-label="Episode progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="sf-progress-fill"></div></div><button type="button" class="sf-skip" aria-label="Skip to next scene">⏭</button></div>' +
      '<div class="sf-end" hidden><div class="sf-end-title">The End</div><button type="button" class="sf-replay">▶ Watch Again</button></div>';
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
    const video = q(".sf-video"), poster = q(".sf-poster");
    const canvas = q(".sf-fx"), ctx = canvas.getContext("2d");
    const ambientImg = q(".sf-ambient-img"), ambient = q(".sf-ambient-canvas"), actx = ambient.getContext("2d");
    const pill = q(".sf-pill"), pillNote = q(".sf-pill-note"), pillTitle = q(".sf-pill-title");
    const caption = q(".sf-caption"), recapEl = q(".pf-recap"), recapNoteEl = q(".pf-recap-note"), recapFriendEl = q(".pf-recap-friend"), pauseBtn = q(".sf-pause"), skipBtn = q(".sf-skip");
    const progress = q(".sf-progress"), fill = q(".sf-progress-fill");
    const end = q(".sf-end"), replay = q(".sf-replay"), flash = q(".sf-flash");
    const titles = SCENES.map(s => s.title);

    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "auto";
    ["autoplay","muted","playsinline","webkit-playsinline"].forEach(a => video.setAttribute(a, ""));
    video.setAttribute("aria-label", "Luna's Singing Forest animated episode");

    let active = false, userPaused = false, ended = false;
    let recapShown = -1, recapIntro = false, recapDone = false, recapNote = -1;
    const recapNotesDone = new Set();
    let generation = 0, chapter = -1, busy = false, pending = -1;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1, dpr = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, log = [], mainVoices = new Set(), tapVoices = [];
    let compressor = null, limiter = null, busCtx = null;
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
      if (ac && busCtx !== ac) {
        compressor = ac.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 12;
        compressor.ratio.value = 6;
        compressor.attack.value = .003;
        compressor.release.value = .25;
        limiter = ac.createDynamicsCompressor();
        limiter.threshold.value = -3;
        limiter.knee.value = 0;
        limiter.ratio.value = 20;
        limiter.attack.value = .001;
        limiter.release.value = .15;
        compressor.connect(limiter);
        limiter.connect(opts.output());
        busCtx = ac;
      }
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
        gain.gain.linearRampToValueAtTime(volume, t + .012);
        src.connect(gain);
        gain.connect(compressor);
        const entry = {kind, chapter:i, note:LABELS[i], id:NOTES[i], start:performance.now() + delay * 1000, videoStart:(video.currentTime || 0) + delay * (video.playbackRate || 1), duration:buffer.duration, end:null, cut:false};
        log.push(entry);
        if (log.length > 300) log.shift();
        const v = {src, gain, ac, entry, done:false, finish:null, audioStart:t, fadeAt:0}; entry.volume = volume;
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
        src.onended = v.finish;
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
        src.start(t);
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


    const CUE_STARTS = SCENES.map(s => s.start);
    function chapterAt(t) {
      let i=0;
      while(i+1<SCENES.length && t+.0001>=SCENES[i+1].start) i++;
      return i;
    }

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
        let t = SCENES[i].lead || 0;
        const narrationKey = SCENES[i].voice;
        const singKey = SCENES[i].sing;
        function add(kind, buffer, volume, gap, text) {
          if (!buffer) return;
          t += gap;
          cues.push({kind, at:t, duration:buffer.duration, buffer, volume, text});
          t += buffer.duration;
        }
        const n = opts.voice(narrationKey);
        add("narration", n, .92, 0, SCENES[i].narration);
        add("note", opts.note(NOTES[i]), .82, 0.15);
        if (singKey) {
          add("singalong", opts.voice(singKey), .92, .3, SCENES[i].singText);
          add("singalong-note", opts.note(NOTES[i]), .82, 0.15);
          t += 2.8;
        } else t += 0;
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
            else { if (cueChapter === 0) caption.classList.add("is-visible"); }
            pill.classList.remove("is-singing");
          } else {
            caption.classList.remove("is-visible");
            pill.classList.add("is-singing");
          }
          playBuffer(c.kind, cueChapter, c.buffer, c.volume);

        }
      }
      busy = cueIndex < scene.cues.length || local + .0001 < scene.end || mainPlaying();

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
        pill.style.setProperty("--sf-color", COLORS[i]);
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
      video.playbackRate=1;
      end.hidden = false;
      caption.classList.remove("is-visible");
      pauseBtn.textContent = "▶";
      pauseBtn.setAttribute("aria-label", "Watch episode again");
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
        pill.style.setProperty("--sf-color", COLORS[i]);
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
/* PART2 */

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
    function heartPath(c, r) {
      c.beginPath();
      c.moveTo(0, r * .85);
      c.bezierCurveTo(-r * 1.5, -r * .1, -r * .65, -r * 1.25, 0, -r * .45);
      c.bezierCurveTo(r * .65, -r * 1.25, r * 1.5, -r * .1, 0, r * .85);
      c.closePath();
    }

    function burst(x, y, i, type) {
      const scale = Math.max(.85, Math.min(1.25, Math.min(width, 600) / 390));
      rings.push({x, y, age:0, life:.75, color:COLORS[i], max:125 * scale});
      rings.push({x, y, age:-.08, life:.85, color:"#fff4bd", max:82 * scale});
      badges.push({x:Math.max(38, Math.min(width - 38, x)), y:Math.max(85, Math.min(height - 100, y)), age:0, life:1.25, label:LABELS[i], color:COLORS[i], tilt:rand(-.18,.18)});
      const count = 42;
      for (let j = 0; j < count; j++) {
        const a = (j / count) * Math.PI * 2 + rand(-.12,.12);
        const speed = rand(100, 350) * scale;
        const shape = SHAPES[j % SHAPES.length];
        const color = THEME_COLORS[(j + taps) % THEME_COLORS.length];
        let vx = Math.cos(a) * speed, vy = Math.sin(a) * speed;
        let gravity = 180, size = rand(5, 10) * scale, life = rand(.9, 1.65);
        if (shape === "confetti") {
          size=rand(4,8)*scale; vy=-Math.abs(vy)*.85-100; gravity=480;
        } else if (shape === "firefly" || shape === "page" || shape === "book") {
          size=rand(7,12)*scale; vx*=.65; vy=vy*.65-85; gravity=-45;
        } else if (shape === "leaf") {
          size=rand(7,12)*scale; gravity=150;
        } else if (shape === "aurora" || shape === "ribbon") {
          size=rand(8,14)*scale; vx*=.55; vy=vy*.55-45; gravity=-20;
        } else if (shape === "crystal" || shape === "musical" || shape === "note") {
          size=rand(7,12)*scale;
        } else if (shape === "stardust") {
          size=rand(3,7)*scale; gravity=-15;
        }
        particles.push({x,y,vx,vy,gravity,size,color,shape,age:0,life,rot:rand(0,6.28),vr:rand(-4,4),phase:rand(0,6.28)});
      }
      const fr = flash.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      flash.style.setProperty("--fx", (x + rr.left - fr.left) + "px");
      flash.style.setProperty("--fy", (y + rr.top - fr.top) + "px");
      flash.style.setProperty("--sf-color", COLORS[i]);
      if (flash.getAnimations) flash.getAnimations().forEach(a => a.cancel());
      if (flash.animate) flash.animate([{opacity:.85},{opacity:0}], {duration:450,easing:"ease-out"});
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
        ctx.globalAlpha = (1 - k) * .9;
        ctx.strokeStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 1 + 9 * (1 - k);
        ctx.beginPath(); ctx.arc(r.x, r.y, 8 + r.max * e, 0, Math.PI * 2); ctx.stroke();
        if (k < .3) {
          const g = ctx.createRadialGradient(r.x,r.y,0,r.x,r.y,65);
          g.addColorStop(0,"rgba(255,255,255,.85)");
          g.addColorStop(.35,"rgba(255,240,180,.4)");
          g.addColorStop(1,"rgba(255,240,180,0)");
          ctx.fillStyle = g; ctx.fillRect(r.x-65,r.y-65,130,130);
        }
        ctx.restore();
      }

      for (const p of particles) {
        const drag = Math.pow(p.shape === "confetti" ? .12 : .08, dt);
        p.vx *= drag; p.vy = p.vy * drag + p.gravity * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const k = p.age / p.life;
        ctx.save();
        ctx.globalAlpha = k < .65 ? 1 : Math.max(0, (1-k)/.35);
        ctx.translate(p.x,p.y);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.shape === "confetti" ? 3 : 12;
        if (p.shape === "spark") {
          ctx.rotate(Math.atan2(p.vy,p.vx));
          ctx.strokeStyle = p.color; ctx.lineCap = "round"; ctx.lineWidth = Math.max(2,p.size*.55);
          ctx.beginPath(); ctx.moveTo(-p.size*1.8,0); ctx.lineTo(p.size*.5,0); ctx.stroke();
          ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(0,0,p.size*.25,0,Math.PI*2); ctx.fill();
        } else if (p.shape === "star") {
          ctx.rotate(p.rot);
          starPath(ctx,0,0,p.size*(.85+.15*Math.sin(p.age*18+p.phase)),5,.45);
          ctx.fill(); ctx.shadowBlur=0; ctx.strokeStyle="rgba(255,255,255,.85)"; ctx.lineWidth=1; ctx.stroke();
        } else if (p.shape === "bubble") {
          const pop = k > .88;
          const r = p.size * (pop ? 1 + (k-.88)*5 : 1);
          const g = ctx.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);
          g.addColorStop(0,"rgba(255,255,255,.8)");
          g.addColorStop(.25,"rgba(180,240,255,.12)");
          g.addColorStop(.75,"rgba(220,150,255,.18)");
          g.addColorStop(1,"rgba(120,230,255,.8)");
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
          ctx.strokeStyle="rgba(255,255,255,.9)"; ctx.lineWidth=1.5; ctx.stroke();
          ctx.fillStyle="#fff"; ctx.beginPath(); ctx.ellipse(-r*.35,-r*.4,r*.23,r*.13,-.6,0,Math.PI*2); ctx.fill();
        } else if (p.shape === "confetti") {
          ctx.rotate(p.rot); ctx.scale(1,Math.cos(p.age*12+p.phase));
          ctx.fillRect(-p.size,-p.size*.45,p.size*2,p.size*.9);
        } else if (p.shape === "firefly") {
          const g=ctx.createRadialGradient(0,0,0,0,0,p.size*1.8);
          g.addColorStop(0,"rgba(255,255,225,1)"); g.addColorStop(.25,p.color); g.addColorStop(1,"rgba(180,255,100,0)");
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,p.size*1.8,0,Math.PI*2); ctx.fill();
          ctx.fillStyle="rgba(255,255,240,.65)";
          const flap=Math.abs(Math.sin(p.age*25+p.phase));
          ctx.beginPath(); ctx.ellipse(-p.size*.45,-p.size*.4,p.size*.55,p.size*(.2+.3*flap),-.5,0,Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(p.size*.45,-p.size*.4,p.size*.55,p.size*(.2+.3*flap),.5,0,Math.PI*2); ctx.fill();
        } else if (p.shape === "leaf") {
          ctx.rotate(p.rot); ctx.scale(1,.65+.35*Math.cos(p.age*5+p.phase));
          ctx.fillStyle=p.color==="#b8f56b" ? "#e8b83e" : "#ffc83d";
          ctx.beginPath(); ctx.moveTo(0,-p.size*1.4);
          ctx.quadraticCurveTo(p.size*1.5,-p.size*.2,0,p.size*1.4);
          ctx.quadraticCurveTo(-p.size*1.5,-p.size*.2,0,-p.size*1.4); ctx.fill();
          ctx.shadowBlur=0; ctx.strokeStyle="rgba(255,249,211,.9)"; ctx.lineWidth=1.2;
          ctx.beginPath(); ctx.moveTo(0,-p.size); ctx.lineTo(0,p.size*1.7); ctx.stroke();
        } else if (p.shape === "musical") {
          ctx.rotate(Math.sin(p.age*5+p.phase)*.3);
          starPath(ctx,0,0,p.size*1.45,5,.5); ctx.fill();
          ctx.shadowBlur=0; ctx.strokeStyle="#fff"; ctx.lineWidth=1.2; ctx.stroke();
          ctx.fillStyle="#44236d"; ctx.font="900 "+Math.round(p.size*1.5)+"px sans-serif";
          ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("♪",0,1);
        } else if (p.shape === "ribbon" || p.shape === "aurora") {
          ctx.rotate(Math.sin(p.age*3+p.phase)*.65 + (p.phase-3.14)*.35);
          const len=p.size*(p.shape==="aurora"?4.2:3.2);
          ctx.lineCap="round";
          ctx.beginPath();
          for(let z=0;z<=16;z++) {
            const u=z/16;
            const xx=(u-.5)*len;
            const yy=Math.sin(u*Math.PI*2+p.age*6+p.phase)*p.size*.65;
            if(z===0) ctx.moveTo(xx,yy); else ctx.lineTo(xx,yy);
          }
          if(p.shape==="aurora") {
            const grad=ctx.createLinearGradient(-len/2,0,len/2,0);
            grad.addColorStop(0,"rgba(98,255,208,0)"); grad.addColorStop(.3,"#62ffd0");
            grad.addColorStop(.65,"#70bfff"); grad.addColorStop(1,"rgba(190,140,255,0)");
            ctx.strokeStyle=grad; ctx.lineWidth=p.size*1.25; ctx.stroke();
            ctx.strokeStyle="rgba(255,255,255,.65)"; ctx.lineWidth=1.5; ctx.stroke();
          } else {
            ctx.strokeStyle=p.color; ctx.lineWidth=Math.max(3,p.size*.55); ctx.stroke();
          }
        } else if (p.shape === "crystal") {
          ctx.rotate(p.rot*.25);
          ctx.strokeStyle=p.color; ctx.lineWidth=2.2; ctx.lineCap="round";
          ctx.beginPath();
          for(let z=0;z<6;z++) {
            const a=z*Math.PI/3, ca=Math.cos(a), sa=Math.sin(a), r=p.size*1.35;
            ctx.moveTo(0,0); ctx.lineTo(ca*r,sa*r);
            ctx.moveTo(ca*r*.55,sa*r*.55);
            ctx.lineTo(Math.cos(a+.65)*r*.8,Math.sin(a+.65)*r*.8);
            ctx.moveTo(ca*r*.55,sa*r*.55);
            ctx.lineTo(Math.cos(a-.65)*r*.8,Math.sin(a-.65)*r*.8);
          }
          ctx.stroke();
        } else if (p.shape === "stardust") {
          ctx.globalAlpha*=.55+.45*Math.sin(p.age*20+p.phase)**2;
          ctx.rotate(p.rot); starPath(ctx,0,0,p.size,4,.28); ctx.fill();
        } else if (p.shape === "page") {
          ctx.rotate(Math.sin(p.age*4+p.phase)*.55);
          ctx.scale(.55+.45*Math.abs(Math.cos(p.age*5+p.phase)),1);
          const r=p.size;
          ctx.fillStyle="#fff4cc"; ctx.strokeStyle="#ffc94d"; ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.moveTo(-r*.8,-r*1.15); ctx.lineTo(r*.4,-r*1.15);
          ctx.lineTo(r*.85,-r*.65); ctx.lineTo(r*.85,r*1.15);
          ctx.quadraticCurveTo(0,r*.9,-r*.8,r*1.15); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.shadowBlur=0; ctx.strokeStyle="#c99b43"; ctx.lineWidth=1;
          ctx.beginPath();
          for(let z=-1;z<=1;z++){ctx.moveTo(-r*.45,z*r*.45);ctx.lineTo(r*.5,z*r*.45);}
          ctx.stroke();
        } else if (p.shape === "book") {
          ctx.rotate(Math.sin(p.age*4+p.phase)*.3);
          const r=p.size*1.2;
          ctx.fillStyle="#ffd45c"; ctx.strokeStyle="#fff8dc"; ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.moveTo(0,-r*.55);
          ctx.quadraticCurveTo(-r*.7,-r*1.1,-r*1.35,-r*.7); ctx.lineTo(-r*1.35,r*.8);
          ctx.quadraticCurveTo(-r*.6,r*.45,0,r);
          ctx.quadraticCurveTo(r*.6,r*.45,r*1.35,r*.8); ctx.lineTo(r*1.35,-r*.7);
          ctx.quadraticCurveTo(r*.7,-r*1.1,0,-r*.55); ctx.lineTo(0,r); ctx.fill(); ctx.stroke();
        } else if (p.shape === "heart") {
          ctx.rotate(Math.sin(p.age*5+p.phase)*.25);
          heartPath(ctx,p.size); ctx.fill();
          ctx.shadowBlur=0; ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=1.3; ctx.stroke();
        } else if (p.shape === "note") {
          ctx.rotate(Math.sin(p.age*4+p.phase)*.2);
          ctx.font = "900 " + Math.round(p.size*2.2) + "px sans-serif";
          ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("♪",0,0);
        }
        ctx.restore();
      }

      for (const b of badges) {
        const k=b.age/b.life;
        let s;
        if (b.age < .16) s = .3 + (b.age/.16)*1.0;
        else if (b.age < .3) s = 1.3 - ((b.age-.16)/.14)*.3;
        else s=1;
        const y=b.y-20-k*65;
        ctx.save();
        ctx.globalAlpha=k>.7 ? Math.max(0,(1-k)/.3) : 1;
        ctx.translate(b.x,y); ctx.rotate(b.tilt); ctx.scale(s,s);
        const r=b.label.length>1 ? 31 : 28;
        ctx.shadowColor="rgba(255,245,190,.95)"; ctx.shadowBlur=22;
        const g=ctx.createRadialGradient(-8,-10,2,0,0,r+4);
        g.addColorStop(0,"#ffffff"); g.addColorStop(.18,b.color); g.addColorStop(1,b.color);
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=5; ctx.shadowColor="rgba(40,20,70,.5)";
        ctx.lineWidth=3; ctx.strokeStyle="#fffbe8"; ctx.stroke();
        ctx.font="900 30px Nunito, Quicksand, Avenir Next, sans-serif";
        ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.lineJoin="round"; ctx.lineWidth=5; ctx.strokeStyle="rgba(55,30,90,.85)";
        ctx.strokeText(b.label,0,2); ctx.fillStyle="#fff"; ctx.fillText(b.label,0,2);
        ctx.restore();
      }

      if (window.innerWidth > window.innerHeight && now-lastAmbient>120 && video.readyState>=2) {
        lastAmbient=now;
        try { actx.drawImage(video,0,0,ambient.width,ambient.height); ambient.style.opacity="1"; } catch(e) {}
      }
      sync();
      raf=requestAnimationFrame(draw);
    }

    function tap(x,y) {
      if (!active) return;
      const r=root.getBoundingClientRect();
      let i = chapterAt(video.currentTime || 0);
      // During the ending recap, a tap plays the recap note now showing.
      if ((video.currentTime || 0) >= RECAP_START && recapNote >= 0) i = recapNote;
      const type=EFFECTS[taps % EFFECTS.length];
      taps++;
      burst(x-r.left,y-r.top,i,type);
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
      tap(e.clientX,e.clientY);
    });
    root.addEventListener("contextmenu",e=>e.preventDefault());

    function setPaused(p) {
      if (!active || ended) return;
      userPaused=p;
      const ac=opts.context();
      if(p) {
        video.pause();
        if(ac && ac.state==="running") ac.suspend().catch(()=>{});
      } else {
        if(ac) ac.resume().catch(()=>{});
        tryPlay(true);
      }
      pauseBtn.textContent=p ? "▶" : "Ⅱ";
      pauseBtn.setAttribute("aria-label",p ? "Play episode" : "Pause episode");
      stage.classList.toggle("is-paused",p);
    }

    function skip() {
      if(!active || ended) return;
      const i=chapterAt(video.currentTime||0);
      if(i>=SCENES.length-1) return;
      generation++;
      video.playbackRate=1;
      restartGuard = false; stopAudio(); resetCues();
      busy=false; pending=-1; startedAudio=false;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      chapter=-1;
      video.currentTime=SCENES[i+1].start+.02;
      if(!userPaused) tryPlay(true);
    }

    function resetVisuals() {
      flash.getAnimations && flash.getAnimations().forEach(a => a.cancel());
      particles=[]; rings=[]; badges=[];
      ctx.clearRect(0,0,width,height);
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
      video.playbackRate=1;
      stopAudio();
      active=true; userPaused=false; ended=false;
      busy=false; pending=-1; startedAudio=false;
      taps=0; log=[];
      end.hidden=true;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      pauseBtn.textContent="Ⅱ";
      pauseBtn.setAttribute("aria-label","Pause episode");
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
      if(!video.getAttribute("src")) {
        poster.src=posterUrl; video.poster=posterUrl; ambientImg.src=posterUrl;
        video.src=videoUrl;
        video.load();
      } else {
        video.classList.remove("is-video-ready");
        stage.classList.remove("is-video-ready");
        try { video.pause(); video.currentTime = 0; } catch (e) {}
      }
      chapter=0;
      pillNote.textContent=LABELS[0]; pillTitle.textContent=titles[0];
      pill.style.setProperty("--sf-color",COLORS[0]);
      tryPlay(true);
      cancelAnimationFrame(raf); clearInterval(poll);
      lastFrame=0; raf = requestAnimationFrame(draw);
      poll = setInterval(()=>{
        if(!active) return;
        if(!userPaused && !ended && video.paused) tryPlay(false);
        reveal(); sync();
      }, 30);
    }

    function stop() {
      clearTimeout(pauseTimer); pauseTimer = 0;
      cancelAnimationFrame(raf); clearInterval(poll);
      raf = 0; poll = 0;
      video.playbackRate=1;
      active=false; generation++;
      stopAudio();
      busy=false; pending=-1;
      video.pause();
      cancelAnimationFrame(raf); clearInterval(poll);
      const ac=opts.context();
      if(userPaused && ac) ac.resume().catch(()=>{});
      userPaused=false;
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
      end.hidden=true;
    }

    pauseBtn.addEventListener("click",e=>{
      e.stopPropagation();
      if(ended) start(); else setPaused(!userPaused);
    });
    skipBtn.addEventListener("click",e=>{e.stopPropagation();skip();});
    replay.addEventListener("click",e=>{e.stopPropagation();start();});
    document.addEventListener("visibilitychange",()=>{
      if(active && !document.hidden) tryPlay(false);
    });
    window.addEventListener("resize",()=>{if(active) resize();});

    return {
      start,stop,resize,skip,
      onKey(key) {
        if(key===" ") setPaused(!userPaused);
        else if(key==="ArrowRight") skip();
      },
      state() {
        return {activeVoices: [...mainVoices, ...tapVoices].filter(v => !v.done).length,
          activeTaps: tapVoices.filter(v => !v.done && !v.fadeAt).length,
          effects: particles.length + rings.length + badges.length,
          timers: (raf ? 1 : 0) + (poll ? 1 : 0) + (pauseTimer ? 1 : 0),
          resetting, cueIndex, active,userPaused,ended,chapter,note:LABELS[chapterAt(video.currentTime||0)],time:video.currentTime,duration:video.duration,paused:video.paused,ready:video.classList.contains("is-video-ready"),taps,particles:particles.length,shapes:[...new Set(particles.map(p=>p.shape))],busy,pending,log:log.map(x=>({...x}))};
      }
    };
  }
  window.SingingForest={create,VOICE_KEYS,NOTES,SCENES};
})();
