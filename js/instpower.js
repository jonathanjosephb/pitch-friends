/* Mode 54: Blue's Instrument Superpower — one continuous interactive animated movie
   showing that every chromatic note (C4–B4) stays the exact same pitch across jj's recordings
   and 10 real sampled instruments (FluidR3_GM), with sing-along prompts and tap reactions. */
(function () {
  "use strict";
  const VERSION = "v10a";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#ff6b81","#ff9452","#ffbf3c","#f7de59","#a6e259","#49dba4","#38cef0","#61a3ff","#9282ff","#cc74f5","#f774c6","#ff7799"];
  const STARTS = [0, 25.916667, 44.0, 60.791667, 83.958333, 99.041667, 122.708333, 140.166667, 156.541667, 179.5, 193.458333, 210.708333];
  const TOTAL = 259.541666;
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
  const VOICE_KEYS = ["recap","recap_end", ...NOTES.map((_, i) => "movie" + (i + 1)), ...Object.keys(SING).map(i => "sing" + (Number(i) + 1))];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // [kind, offset within scene, full duration, audible duration, audio key]
  const CUES = [
    [["narration",0.05,11.52,11.37,"movie1"],["note",11.69,1.9093,1.59,"C4"],["instrument",13.46,1.6718,1.57,"piano_C4"],["instrument",15.21,1.6718,1.65,"violin_C4"],["instrument",17.04,1.6718,1.64,"flute_C4"],["singalong",18.88,2.304,2.15,"sing1"],["note2",21.304,1.9093,1.59,"C4"]],
    [["narration",0.2,10.8373,10.68,"movie2"],["note",11.1573,1.4507,1.15,"Cs4"],["instrument",12.4873,1.6718,1.64,"violin_Cs4"],["instrument",14.3073,1.6718,1.51,"harp_Cs4"],["instrument",15.9973,1.6718,1.64,"clarinet_Cs4"]],
    [["narration",0.2,9.472,9.33,"movie3"],["note",9.792,1.633,1.35,"D4"],["instrument",11.322,1.6718,1.64,"flute_D4"],["instrument",13.142,1.6718,1.38,"guitar_D4"],["instrument",14.702,1.6718,0.3,"xylophone_D4"]],
    [["narration",0.2,9.856,9.71,"movie4"],["note",10.176,1.4933,1.23,"Ds4"],["instrument",11.586,1.6718,1.63,"trumpet_Ds4"],["instrument",13.396,1.6718,1.54,"piano_Ds4"],["instrument",15.116,1.6718,1.64,"cello_Ds4"],["singalong",16.956,1.8773,1.72,"sing4"],["note2",18.9533,1.4933,1.23,"Ds4"]],
    [["narration",0.2,9.2587,9.13,"movie5"],["note",9.5787,1.376,0.98,"E4"],["instrument",10.7387,1.6718,0.27,"xylophone_E4"],["instrument",11.1887,1.6718,1.64,"flute_E4"],["instrument",13.0087,1.6718,1.43,"guitar_E4"]],
    [["narration",0.2,10.624,10.47,"movie6"],["note",10.944,1.4507,1.11,"F4"],["instrument",12.234,1.6718,1.44,"guitar_F4"],["instrument",13.854,1.6718,1.64,"violin_F4"],["instrument",15.674,1.6718,0.49,"marimba_F4"],["singalong",17.3458,2.048,1.89,"sing6"],["note2",19.5138,1.4507,1.11,"F4"]],
    [["narration",0.2,10.112,9.96,"movie7"],["note",10.432,1.5787,1.27,"Fs4"],["instrument",11.882,1.6718,1.64,"cello_Fs4"],["instrument",13.702,1.6718,1.47,"harp_Fs4"],["instrument",15.352,1.6718,1.5,"piano_Fs4"]],
    [["narration",0.2,8.832,8.7,"movie8"],["note",9.152,1.6107,1.31,"G4"],["instrument",10.642,1.6718,1.64,"clarinet_G4"],["instrument",12.462,1.6718,1.64,"trumpet_G4"],["instrument",14.282,1.6718,0.24,"xylophone_G4"]],
    [["narration",0.2,9.2587,9.09,"movie9"],["note",9.5787,1.5253,1.27,"Gs4"],["instrument",11.0287,1.6718,1.48,"harp_Gs4"],["instrument",12.6887,1.6718,1.64,"flute_Gs4"],["instrument",14.5087,1.6718,1.64,"cello_Gs4"],["singalong",16.3487,2.2613,2.1,"sing9"],["note2",18.73,1.5253,1.27,"Gs4"]],
    [["narration",0.2,7.7653,7.61,"movie10"],["note",8.0853,1.4613,1.1,"A4"],["instrument",9.3653,1.6718,0.49,"marimba_A4"],["instrument",10.0353,1.6718,1.64,"violin_A4"],["instrument",11.8553,1.6718,1.64,"trumpet_A4"]],
    [["narration",0.2,9.856,9.71,"movie11"],["note",10.176,1.472,1.17,"As4"],["instrument",11.526,1.6718,1.64,"trumpet_As4"],["instrument",13.346,1.6718,1.64,"clarinet_As4"],["instrument",15.166,1.6718,1.5,"guitar_As4"]],
    [["narration",0.2,10.9653,10.83,"movie12"],["note",11.2853,1.7067,1.41,"B4"],["instrument",12.8753,1.6718,1.53,"piano_B4"],["instrument",14.5853,1.6718,1.65,"violin_B4"],["instrument",16.4153,1.6718,1.64,"flute_B4"],["instrument",18.2353,1.6718,1.42,"harp_B4"],["unison",19.8353,1.7067,1.42,"B4"],["singalong",21.542,3.2853,3.16,"sing12"],["note2",24.9473,1.7067,1.41,"B4"]]
  ];

  STARTS.push(240.083333);
  CUES.push([["narration",0.25,3.5413,3.5413,"recap"],["recap_note",4.166666666666667,1.9093,0.85,"C4"],["recap_note",5.166666666666667,1.4507,0.85,"Cs4"],["recap_note",6.166666666666667,1.633,0.85,"D4"],["recap_note",7.166666666666667,1.4933,0.85,"Ds4"],["recap_note",8.166666666666666,1.376,0.85,"E4"],["recap_note",9.166666666666666,1.4507,0.85,"F4"],["recap_note",10.166666666666666,1.5787,0.85,"Fs4"],["recap_note",11.166666666666666,1.6107,0.85,"G4"],["recap_note",12.166666666666666,1.5253,0.85,"Gs4"],["recap_note",13.166666666666666,1.4613,0.85,"A4"],["recap_note",14.166666666666666,1.472,0.85,"As4"],["recap_note",15.166666666666666,1.7067,0.85,"B4"],["narration",17.083333333333332,1.7067,1.7067,"recap_end"]]);
  const RECAP_TEXT = {"recap": "Let's hear all our notes! Can you sing them with me?", "recap_end": "Great job, Blue!"};

  function create(root, opts) {
    const posterUrl = "video/instpower/poster.jpg?v=" + VERSION;
    const videoUrl = "video/instpower/episode.mp4?v=" + VERSION;
    const stage = document.createElement("div");
    stage.className = "ip-stage";
    stage.innerHTML =
      '<div class="ip-ambient" aria-hidden="true"><img class="ip-ambient-img" alt=""><canvas class="ip-ambient-canvas" width="96" height="170"></canvas></div>' +
      '<div class="ip-film"><img class="ip-poster" alt="" draggable="false"><video class="ip-video" autoplay muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video></div>' +
      '<canvas class="ip-fx" aria-hidden="true"></canvas>' +
      '<div class="ip-pill" aria-live="off"><span class="ip-pill-note">C</span><span class="ip-pill-title">Piano &amp; Friends</span></div>' +
      '<div class="ip-strip" aria-live="off"></div>' +
      '<div class="ip-recap" aria-live="off" hidden></div>' +
      '<div class="ip-caption" aria-live="polite"></div>' +
      '<div class="ip-end" hidden><div class="ip-end-title">Superpower Orchestra! The End</div><div class="ip-end-hint">Tap anywhere to watch again</div></div>';
    root.prepend(stage);
    const q = (s) => stage.querySelector(s);
    const video = q(".ip-video"), poster = q(".ip-poster");
    const canvas = q(".ip-fx"), ctx = canvas.getContext("2d");
    const ambientImg = q(".ip-ambient-img"), ambient = q(".ip-ambient-canvas"), actx = ambient.getContext("2d");
    const pill = q(".ip-pill"), pillNote = q(".ip-pill-note"), pillTitle = q(".ip-pill-title");
    const strip = q(".ip-strip"), caption = q(".ip-caption"), end = q(".ip-end"), recapEl = q(".ip-recap");
    let recapIndex = -1;
    function currentRecapIndex() {
      const local = (video.currentTime || 0) - STARTS[12];
      let n = 0;
      for (let j = 1; j <= 12; j++) if (local + .0001 >= CUES[12][j][1]) n = j - 1;
      return n;
    }
    const titles = opts.scenes.map(s => s.title);

    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "auto";
    ["autoplay","muted","playsinline","webkit-playsinline"].forEach(a => video.setAttribute(a, ""));
    video.setAttribute("aria-label", "Blue's Instrument Superpower animated movie");

    let active = false, ended = false, videoEnded = false;
    let generation = 0, chapter = 0, cueIndex = 0;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, rotation = 0, log = [], compressor = null;
    const voices = new Set();
    let resetAt = 0, lastVideoTime = -1, lastVideoMove = 0;
    let resetting = false, hiddenPause = false, stallPause = false, stallSince = 0;
    let lastMain = null, endedAt = 0;
    let chipMap = {};

    function renderStrip(i) {
      if (i === 12) i = currentRecapIndex();
      strip.innerHTML = "";
      chipMap = {};
      ["orig", ...LINEUP[i]].forEach(k => {
        const meta = INST_META[k] || { name: k, icon: "🎵" };
        const el = document.createElement("span");
        el.className = "ip-chip";
        el.textContent = meta.icon + " " + meta.name;
        el.style.setProperty("--ip-color", COLORS[i]);
        strip.appendChild(el);
        chipMap[k] = el;
      });
    }

    function refreshHighlights() {
      const playing = new Set();
      let speaking = false, singing = false;
      voices.forEach(v => {
        if (v.done || v.fading) return;
        const e = v.entry;
        if (e.chip) playing.add(e.chip);
        if (e.kind !== "tap") {
          if (e.kind === "narration" || e.kind === "singalong") speaking = true;
          else singing = true;
        }
      });
      Object.keys(chipMap).forEach(k => {
        const el = chipMap[k];
        if (el.classList.contains("is-playing") !== playing.has(k)) el.classList.toggle("is-playing", playing.has(k));
      });
      pill.classList.toggle("is-singing", singing);
      caption.classList.toggle("is-visible", speaking);
    }

    function audio() {
      const ac = opts.context();
      if (ac && (ac.state === "suspended" || ac.state === "interrupted") && !hiddenPause && !stallPause) {
        try { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      }
      if (ac) compressor = opts.output();
      return ac;
    }

    function unlock() {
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
      } catch (e) {}
    }

    function playBuffer(kind, i, buffer, volume, chip) {
      const ac = audio();
      if (!active || !ac || !buffer) return null;
      const src = ac.createBufferSource();
      const gain = ac.createGain();
      const t = ac.currentTime;
      src.buffer = buffer;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.linearRampToValueAtTime(volume, t + .012);
      src.connect(gain);
      gain.connect(compressor);
      const instrument = kind === "narration" || kind === "singalong" ? "ana" :
        kind === "unison" ? "original+harp" : chip === "orig" ? "original" : chip;
      const entry = {
        kind, chapter: i, note: LABELS[i === 12 ? 0 : i], id: NOTES[i === 12 ? 0 : i],
        instrument, chip: chip || null, volume,
        start: performance.now(), videoStart: video.currentTime,
        duration: buffer.duration, end: null, cut: false
      };
      log.push(entry);
      if (log.length > 600) log.splice(0, log.length - 600);
      const v = { buffer, src, gain, ac, entry, done: false, fading: false, audioStart: t, offset: 0, paused: false, finish: null };
      v.finish = () => {
        if (v.done) return;
        v.done = true;
        entry.end = performance.now();
        entry.videoEnd = video.currentTime;
        voices.delete(v);
        try { src.disconnect(); gain.disconnect(); } catch (e) {}
        refreshHighlights();
      };
      voices.add(v);
      src.onended = v.finish;
      try { src.start(t); } catch (e) { entry.cut = true; v.finish(); }
      return v;
    }

    function elapsed(v) {
      return v.offset + (v.paused ? 0 : Math.max(0, v.ac.currentTime - v.audioStart));
    }

    // Pause individual sounds without suspending the shared AudioContext,
    // which WebKit may refuse to resume outside a user gesture.
    function pauseVoices() {
      [...voices].forEach(v => {
        if (v.done || v.paused) return;
        if (v.fading || v.entry.kind === "tap") { fade(v, true); return; }
        v.offset = Math.min(v.entry.duration, elapsed(v));
        v.paused = true;
        v.src.onended = null;
        try { v.src.stop(); } catch (e) {}
        try { v.src.disconnect(); } catch (e) {}
      });
    }

    function resumeVoices() {
      [...voices].forEach(v => {
        if (v.done || !v.paused) return;
        if (v.offset >= v.entry.duration - .005) { v.finish(); return; }
        try {
          const src = v.ac.createBufferSource();
          // Keep the original buffer for resumed playback.
          src.buffer = v.buffer;
          src.connect(v.gain);
          v.src = src;
          src.onended = v.finish;
          v.audioStart = v.ac.currentTime;
          v.paused = false;
          src.start(v.audioStart, v.offset);
        } catch (e) { v.entry.cut = true; v.finish(); }
      });
    }

    function holdAudio() {
      if (hiddenPause || stallPause) pauseVoices();
      else resumeVoices();
    }

    function fade(v, hard) {
      if (!v || v.done) return;
      if (hard) {
        v.entry.cut = true;
        v.src.onended = null;
        try { v.src.stop(); } catch (e) {}
        v.finish();
        return;
      }
      if (v.fading) return;
      v.fading = true;
      v.fadeAt = performance.now();
      v.entry.cut = true;
      const g = v.gain.gain, t = v.ac.currentTime;
      try {
        const current = g.value;
        g.cancelScheduledValues(t);
        g.setValueAtTime(current, t);
        g.linearRampToValueAtTime(0, t + .025);
        v.src.stop(t + .03);
      } catch (e) { v.finish(); }
    }

    function stopTaps(hard) {
      [...voices].forEach(v => { if (v.entry.kind === "tap") fade(v, hard); });
    }

    function stopAudio() {
      [...voices].forEach(v => fade(v, true));
      voices.clear();
      lastMain = null;
      refreshHighlights();
    }

    function chapterAt(t) {
      let i = 0;
      while (i + 1 < STARTS.length && t + .0001 >= STARTS[i + 1]) i++;
      return i;
    }

    function enterChapter(i) {
      stopAudio();
      chapter = i;
      cueIndex = 0;
      rotation = 0;
      badges = [];
      recapIndex = -1;
      recapEl.hidden = true;
      pillNote.textContent = i === 12 ? "♪" : LABELS[i];
      pillTitle.textContent = i === 12 ? "All Our Notes" : titles[i];
      pill.style.setProperty("--ip-color", COLORS[i === 12 ? 0 : i]);
      caption.textContent = "";
      caption.classList.remove("is-visible");
      renderStrip(i);
    }

    function fireCue(i, c) {
      let v = null;
      const n = c[0] === "recap_note" ? c[4] : NOTES[i];
      let buffer, chip = null, volume = .84;
      if (c[0] === "recap_note") {
        const ni = NOTES.indexOf(n);
        if (recapIndex !== ni) rotation = 0;
        recapIndex = ni;
        renderStrip(ni);
        chip = "orig";
        buffer = opts.note(n);
        volume = .78;
        pillNote.textContent = LABELS[ni];
        pill.style.setProperty("--ip-color", COLORS[ni]);
        recapEl.textContent = LABELS[ni];
        recapEl.style.setProperty("--ip-color", COLORS[ni]);
        recapEl.hidden = false;
        recapEl.classList.remove("is-pop");
        void recapEl.offsetWidth;
        recapEl.classList.add("is-pop");
      } else if (c[0] === "narration" || c[0] === "singalong") {
        buffer = opts.voice(c[4]); chip = null; volume = .92;
        caption.textContent = RECAP_TEXT[c[4]] || (c[0] === "narration" ? opts.scenes[i].narration : SING[i]);
        if (i === 12 && c[4] === "recap_end") {
          recapEl.hidden = true;
          pillNote.textContent = "♪";
        }
      } else if (c[0] === "instrument") {
        chip = c[4].split("_")[0];
        buffer = opts.inst(c[4]);
      } else {
        chip = "orig";
        buffer = opts.note(n);
        if (c[0] === "unison") volume = .68;
      }
      // A new scripted cue gently lowers any tap still sounding.
      [...voices].forEach(x => {
        if (x.entry.kind === "tap" && !x.done && !x.fading) {
          const t = x.ac.currentTime, g = x.gain.gain;
          const target = (c[0] === "narration" || c[0] === "singalong") ? .16 : .25;
          if (g.value > target) {
            const cur = g.value;
            g.cancelScheduledValues(t);
            g.setValueAtTime(cur, t);
            g.linearRampToValueAtTime(target, t + .04);
          }
        }
      });
      v = playBuffer(c[0], i, buffer, volume, chip);
      if (v && c[0] === "recap_note") {
        v.entry.note = LABELS[NOTES.indexOf(n)];
        v.entry.id = n;
      }
      if (c[0] === "unison") playBuffer("unison_inst", i, opts.inst("harp_" + n), .68, "harp");
      lastMain = v ? { v, cue: c } : null;
      refreshHighlights();
    }

    function pendingMain() {
      return [...voices].some(v => !v.done && v.entry.kind !== "tap");
    }

    function showEnd() {
      if (!active || !videoEnded) return;
      if (pendingMain() || cueIndex < CUES[CUES.length - 1].length) return;
      if (!ended) {
        ended = true;
        endedAt = performance.now();
        stopTaps(true);
      }
      end.hidden = false;
      caption.classList.remove("is-visible");
    }

    function sync() {
      if (!active || hiddenPause) return;
      [...voices].forEach(v => {
        if (!v.done && v.fading && performance.now() - v.fadeAt > 100) {
          v.src.onended = null;
          try { v.src.stop(); } catch (e) {}
          v.finish();
        }
      });
      const t = video.currentTime || 0;
      if (resetting) {
        if (video.seeking) return;
        if (t > 1.0) {
          // WebKit can jump back to the previous position after rewinding.
          // Rewind again before revealing the video or starting any audio.
          if (performance.now() - resetAt > 200) {
            resetAt = performance.now();
            try { video.currentTime = 0; } catch (e) {}
            tryPlay(false);
          }
          return;
        }
        // Wait until the restarted video has actually begun playing.
        if (video.paused || t <= 0) return;
        resetting = false;
      }
      const i = chapterAt(t);
      if (i !== chapter) enterChapter(i);

      // WebKit can keep advancing the video with readyState === 2.
      // Only treat the video as stalled when its playback clock actually stops.
      if (!videoEnded && !ended) {
        const now = performance.now();
        if (t !== lastVideoTime) {
          lastVideoTime = t;
          lastVideoMove = now;
          if (stallPause) {
            stallPause = false;
            holdAudio();
          }
        } else if (!video.paused && !stallPause && pendingMain() && now - lastVideoMove > 600) {
          stallPause = true;
          holdAudio();
        }
      }

      if (!stallPause && (videoEnded || (!video.paused && video.readyState >= 2 && t > 0))) {
        const cues = CUES[i];
        while (cueIndex < cues.length) {
          const c = cues[cueIndex];
          if (t - STARTS[i] + .0001 < c[1] && !videoEnded) break;
          if (lastMain && !lastMain.v.done) {
            const p = lastMain;
            const played = elapsed(p.v);
            const speech = p.cue[0] === "narration" || p.cue[0] === "singalong" || c[0] === "narration" || c[0] === "singalong";
            const limit = speech ? p.v.entry.duration : Math.min(p.v.entry.duration, p.cue[3] + .04);
            // If the next cue was scheduled before the previous buffer finishes,
            // only the quiet decay may overlap. Never overlap spoken words.
            if (played < limit && !(p.cue[0] === "recap_note" && c[0] === "recap_note")) break;
          }
          cueIndex++;
          fireCue(i, c);
          break;
        }
      }
      if (videoEnded) showEnd();
    }

    function reveal() {
      if (!active || resetting || video.seeking) return;
      if (video.readyState >= 2 && !video.paused && video.currentTime > 0) {
        video.classList.add("is-video-ready");
        stage.classList.add("is-video-ready");
      }
    }

    function tryPlay(force) {
      if (!active || hiddenPause || ended || videoEnded || video.ended) return;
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
    ["playing","timeupdate","seeked"].forEach(ev => video.addEventListener(ev, () => { reveal(); sync(); }));
    video.addEventListener("ended", () => {
      if (!active || resetting) return;
      videoEnded = true;
      if (stallPause) { stallPause = false; holdAudio(); }
      sync();
      showEnd();
    });

    function resize() {
      const r = root.getBoundingClientRect();
      width = Math.max(1, r.width || window.innerWidth);
      height = Math.max(1, r.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      const by = y < 245 ? Math.min(height - 190, Math.max(250, y + 85)) : Math.max(245, Math.min(height - 190, y - 35));
      badges = [{ x, y: by, age: 0, life: 1.1, label: badgeText || LABELS[i], color: COLORS[i], tilt: rand(-.08, .08), vx: 0 }];
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2 + rand(-.12, .12);
        const speed = rand(100, 360) * scale;
        const shape = ["star", "note", "spark", "twinkle"][j % 4];
        const color = pick([COLORS[i], "#ffd84d", "#fff3a6", "#f58cff", "#8deaff"]);
        particles.push({
          x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
          gravity: 165, size: rand(5, 11) * scale, age: 0, life: rand(.75, 1.4),
          color, shape, rot: rand(0, Math.PI * 2), vrot: rand(-4, 4)
        });
      }
      if (particles.length > 120) particles.splice(0, particles.length - 120);
      if (rings.length > 10) rings.splice(0, rings.length - 10);
    }

    function draw(now) {
      if (!active) return;
      const dt = lastFrame ? Math.max(0, Math.min(.25, (now - lastFrame) / 1000)) : .016;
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
        ctx.font = "900 24px Nunito, Quicksand, Avenir Next, sans-serif";
        const tw = ctx.measureText(b.label).width;
        const pw = Math.max(64, tw + 26), ph = 46;
        ctx.translate(Math.max(pw / 2 + 10, Math.min(width - pw / 2 - 10, b.x)), y);
        ctx.rotate(b.tilt);
        ctx.scale(s, s);
        ctx.shadowColor = "rgba(255,245,190,.95)"; ctx.shadowBlur = 18;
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
      audio();
      if (ended) {
        if (performance.now() - endedAt >= 350) start();
        return;
      }
      if (videoEnded) return;
      if (!resetting) {
        const current = chapterAt(video.currentTime || 0);
        if (current !== chapter) enterChapter(current);
      }
      const r = root.getBoundingClientRect();
      const i = chapter === 12 ? currentRecapIndex() : chapter;
      if (chapter === 12 && recapIndex !== i && (video.currentTime - STARTS[12]) >= CUES[12][1][1]) {
        recapIndex = i;
        rotation = 0;
        renderStrip(i);
      }
      const choices = ["orig", ...LINEUP[i]];
      const choice = choices[rotation % choices.length];
      rotation++;
      const meta = INST_META[choice] || { name: choice, icon: "🎵" };
      taps++;
      burst(x - r.left, y - r.top, i, meta.icon + " " + meta.name + " · " + LABELS[i]);
      tryPlay(false);

      stopTaps(false);
      let speaking = false, busyMain = false;
      voices.forEach(v => {
        if (!v.done && !v.fading && v.entry.kind !== "tap") {
          busyMain = true;
          if (v.entry.kind === "narration" || v.entry.kind === "singalong") speaking = true;
        }
      });
      const vol = speaking ? .20 : busyMain ? .30 : .48;
      const buf = choice === "orig" ? opts.note(NOTES[i]) : opts.inst(choice + "_" + NOTES[i]);
      const tapVoice = playBuffer("tap", chapter, buf, vol, choice);
      if (tapVoice) {
        tapVoice.entry.note = LABELS[i];
        tapVoice.entry.id = NOTES[i];
      }
      refreshHighlights();
    }

    root.addEventListener("pointerdown", e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("#instpower-exit, button, .ip-controls")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      const ac = opts.context();
      if (!ac || ac.state !== "running") unlock();
      tap(e.clientX, e.clientY);
    });
    ["touchend","pointerup"].forEach(type => root.addEventListener(type, e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("#instpower-exit")) return;
      const ac = opts.context();
      if (ac && ac.state !== "running") unlock();
      tryPlay(false);
    }, { passive: true }));
    // Keep Mode 54 gestures inside this mode so no other movie handler can
    // interpret repeated taps as navigation.
    ["pointerdown","mousedown","mouseup","click","dblclick","touchstart","touchend"].forEach(type => {
      root.addEventListener(type, e => {
        if (!active) return;
        if (e.target.closest && e.target.closest("#instpower-exit")) return;
        e.stopPropagation();
      });
    });
    root.addEventListener("contextmenu", e => { if (active) e.preventDefault(); });
    root.addEventListener("dblclick", e => { if (active) e.preventDefault(); });

    function resetVisuals() {
      particles = []; rings = []; badges = [];
      ctx.clearRect(0, 0, width, height);
    }

    function clearTimers() {
      cancelAnimationFrame(raf);
      clearInterval(poll);
      raf = 0; poll = 0;
    }

    function start() {
      generation++;
      clearTimers();
      stopAudio();
      active = true; ended = false; videoEnded = false;
      hiddenPause = false; stallPause = false; stallSince = 0;
      taps = 0; log = []; rotation = 0;
      end.hidden = true;
      recapEl.hidden = true;
      audio();
      resize(); resetVisuals();
      enterChapter(0);
      // Cover the previous final frame until the beginning is really playing.
      video.classList.remove("is-video-ready");
      stage.classList.remove("is-video-ready");
      video.autoplay = true;
      resetting = true;
      lastVideoTime = -1; lastVideoMove = performance.now();
      resetAt = performance.now();
      if (!video.getAttribute("src")) {
        poster.src = posterUrl; video.poster = posterUrl; ambientImg.src = posterUrl;
        video.src = videoUrl;
        video.load();
      } else {
        try { video.pause(); video.currentTime = 0; } catch (e) {}
      }
      tryPlay(true);
      lastFrame = 0; raf = requestAnimationFrame(draw);
      // Polling keeps cues on time even when animation frames are throttled.
      poll = setInterval(() => {
        if (!active) return;
        if (!hiddenPause && !ended && !videoEnded && video.paused) tryPlay(false);
        reveal(); sync();
      }, 50);
    }

    function stop() {
      active = false; generation++;
      clearTimers();
      stopAudio();
      video.autoplay = false;
      video.removeAttribute("autoplay");
      video.pause();
      if (hiddenPause || stallPause) {
        hiddenPause = false; stallPause = false;
        const ac = opts.context();
        if (ac) ac.resume().catch(() => {});
      }
      hiddenPause = false; stallPause = false; stallSince = 0;
      resetting = false; rotation = 0;
      resetVisuals();
      end.hidden = true;
      recapEl.hidden = true;
      caption.textContent = "";
      caption.classList.remove("is-visible");
    }

    document.addEventListener("visibilitychange", () => {
      if (!active) return;
      if (document.hidden) {
        if (ended) return;
        hiddenPause = true;
        video.pause();
        holdAudio();
      } else {
        hiddenPause = false;
        lastFrame = 0;
        audio();
        holdAudio();
        tryPlay(true);
        sync();
      }
    });
    window.addEventListener("resize", () => { if (active) resize(); });

    return {
      start, stop, resize,
      onKey(key) {},
      state() {
        return {
          active, userPaused: hiddenPause, ended, chapter,
          note: LABELS[chapter === 12 ? currentRecapIndex() : chapter],
          recapIndex, recapLabel: recapEl.hidden ? null : recapEl.textContent,
          time: video.currentTime, duration: video.duration,
          paused: video.paused, ready: video.classList.contains("is-video-ready"),
          taps, rotation, particles: particles.length, rings: rings.length,
          badges: badges.map(b => b.label), lastTap: log.filter(x => x.kind === "tap").slice(-1)[0] || null,
          activeVoices: [...voices].filter(v => !v.done).length,
          activeTaps: [...voices].filter(v => !v.done && !v.fading && v.entry.kind === "tap").length,
          timers: (raf ? 1 : 0) + (poll ? 1 : 0),
          cueIndex, busy: cueIndex < CUES[chapter].length || pendingMain(), pending: -1,
          audioState: opts.context() ? opts.context().state : null,
          log: log.map(x => ({ ...x }))
        };
      }
    };
  }
  window.InstrumentSuperpower = { create, VOICE_KEYS, NOTES, INST_KEYS, LINEUP, STARTS, CUES, TOTAL };
})();
