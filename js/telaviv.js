/* Mode 56: Blue's Tel Aviv Adventure — one continuous interactive animated movie
   following Blue on a sunny family trip to Tel Aviv, teaching 16 simple Hebrew words with
   native Hebrew voice (he-IL-HilaNeural) + Ana (en-US-AnaNeural), covering all 12 chromatic
   single notes (C4–B4) from jj's recordings + pitch-verified acoustic instruments
   (FluidR3_GM samples), with 5 sing-along prompts, tap-anywhere reactions, and a chromatic recap. */
(function () {
  "use strict";
  const VERSION = "v10f";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#2ec4b6","#ff9f1c","#f4a261","#e76f51","#2a9d8f","#e63946","#4ea8de","#f9c74f","#9b5de5","#00bbf9","#f3722c","#6c63ff"];
  const STARTS = [0,21.083333,37,54,72.916667,87,107.916667,123.041667,135.833333,156.333333,170.166667,189.708333,212];
  const TOTAL = 233.375;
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
  const LINEUP = [["flute"],["harp"],["guitar"],["cello"],["guitar"],["guitar"],["harp"],["clarinet"],["harp"],["marimba"],["guitar"],["harp"]];
  const INST_KEYS = [];
  NOTES.forEach((n, i) => { LINEUP[i].forEach(inst => INST_KEYS.push(inst + "_" + n)); });
  const SING = {"0":"Can you sing C with me, Blue?","3":"Sing E flat with me, Blue!","5":"Your turn to sing, Blue!","8":"Can you sing A flat with me, Blue?","11":"One more time, Blue! Sing it with me!"};
  const HEBREW_CARDS = [{"title":"Shalom, Tel Aviv!","heTranslit":"shalom","heScript":"שָׁלוֹם","heMeaning":"hello","captionA":"Welcome to sunny Tel Aviv, Blue! In Hebrew, we say","captionB":"Shalom means hello! Listen to our first note: C!"},{"title":"Beach & Matkot","heTranslit":"yam · chol","heScript":"יָם · חוֹל","heMeaning":"sea · sand","captionA":"Golden beach time! Tap, tap go the wooden paddles by the","captionB":"Yam is sea, and chol is sand! Hear a warm D flat."},{"title":"Carmel Market","heTranslit":"tapuz · rimon","heScript":"תַּפּוּז · רִמּוֹן","heMeaning":"orange · pomegranate","captionA":"Look at the bright fruit at the market! In Hebrew we say","captionB":"Tapuz is orange, and rimon is pomegranate! Here comes a bright note: D!"},{"title":"Old Jaffa Port","heTranslit":"sirah","heScript":"סִירָה","heMeaning":"boat","captionA":"We are at Old Jaffa by the stone clock tower and bobbing","captionB":"Sirah means boat! Hear the harbor hum E flat!"},{"title":"Seaside Bike Ride","heTranslit":"ofanayim","heScript":"אוֹפַנַּיִם","heMeaning":"bike","captionA":"Ring, ring! Cruising the breezy boardwalk on","captionB":"Ofanayim means bike! Listen to a cheerful note: E!"},{"title":"Fresh Fruit Stand","heTranslit":"avatiach","heScript":"אֲבַטִּיחַ","heMeaning":"watermelon","captionA":"Yum, fresh juicy fruit with no sugar! In Hebrew we say","captionB":"Avatiach means watermelon! Listen to the sunny note F!"},{"title":"Yarkon Park Ducks","heTranslit":"barvaz","heScript":"בַּרְוָז","heMeaning":"duck","captionA":"Quack, quack in green Yarkon Park! Wave to the friendly","captionB":"Barvaz means duck! Drift along to a gentle G flat."},{"title":"White City Boulevard","heTranslit":"shemesh","heScript":"שֶׁמֶשׁ","heMeaning":"sun","captionA":"Curvy white balconies shine under the warm","captionB":"Shemesh means sun! Here shines a bright note: G!"},{"title":"Sunny Tel Aviv Cat","heTranslit":"chatul","heScript":"חָתוּל","heMeaning":"cat","captionA":"Purr, purr! Stretching on a warm stone step is a cozy","captionB":"Chatul means cat! Hear a soft, glowing A flat!"},{"title":"Splashing in Waves","heTranslit":"mayim","heScript":"מַיִם","heMeaning":"water","captionA":"Splash, splash! Little toes kick in the sparkling","captionB":"Mayim means water! Hear a happy note: A!"},{"title":"Family Shabbat Dinner","heTranslit":"aba · ima · todah","heScript":"אַבָּא · אִמָּא · תּוֹדָה","heMeaning":"dad · mom · thank you","captionA":"Warm challah, hummus, veggies, and glowing candles! We say","captionB":"Aba is dad, ima is mom, and todah is thank you! Hear a rich B flat!"},{"title":"Laila Tov, Tel Aviv","heTranslit":"laila tov","heScript":"לַיְלָה טוֹב","heMeaning":"good night","captionA":"Stars twinkle over the sea. Time to whisper","captionB":"Laila tov means good night! Our final note shines bright: B!"}];
  const VOICE_KEYS = [
    "recap", "recap_end", "recap_he",
    ...NOTES.map((_, i) => "movie" + (i + 1) + "a"),
    ...NOTES.map((_, i) => "he" + (i + 1)),
    ...NOTES.map((_, i) => "movie" + (i + 1) + "b"),
    ...Object.keys(SING).map(i => "sing" + (Number(i) + 1))
  ];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // [kind, offset within scene, full duration, audible duration, audio key]
  const CUES = [[["narration_a",0.25,5.4,5.4,"movie1a"],["hebrew",5.79,0.744,0.744,"he1"],["narration_b",6.714,4.968,4.968,"movie1b"],["orig",11.842,1.944,1.35,"C4"],["inst",13.372,1.698,1.3,"flute_C4"],["singalong",14.872,2.256,2.256,"sing1"],["sing_orig",17.268,1.944,1.4,"C4"]],[["narration_a",0.35,5.184,5.184,"movie2a"],["hebrew",5.674,1.56,1.56,"he2"],["narration_b",7.414,5.064,5.064,"movie2b"],["orig",12.638,1.488,1.35,"Cs4"],["inst",14.168,1.698,1.3,"harp_Cs4"]],[["narration_a",0.35,4.608,4.608,"movie3a"],["hebrew",5.098,1.68,1.68,"he3"],["narration_b",6.958,6.6,6.6,"movie3b"],["orig",13.718,1.68,1.35,"D4"],["inst",15.248,1.698,1.3,"guitar_D4"]],[["narration_a",0.35,3.96,3.96,"movie4a"],["hebrew",4.45,0.648,0.648,"he4"],["narration_b",5.278,4.224,4.224,"movie4b"],["orig",9.662,1.512,1.35,"Ds4"],["inst",11.192,1.698,1.3,"cello_Ds4"],["singalong",12.692,2.28,2.28,"sing4"],["sing_orig",15.112,1.512,1.4,"Ds4"]],[["narration_a",0.35,4.2,4.2,"movie5a"],["hebrew",4.69,0.84,0.84,"he5"],["narration_b",5.71,4.92,4.92,"movie5b"],["orig",10.79,1.416,1.35,"E4"],["inst",12.32,1.698,1.3,"guitar_E4"]],[["narration_a",0.35,5.4,5.4,"movie6a"],["hebrew",5.89,0.96,0.96,"he6"],["narration_b",7.03,4.776,4.776,"movie6b"],["orig",11.966,1.488,1.35,"F4"],["inst",13.496,1.698,1.3,"guitar_F4"],["singalong",14.996,1.992,1.992,"sing6"],["sing_orig",17.128,1.488,1.4,"F4"]],[["narration_a",0.35,5.256,5.256,"movie7a"],["hebrew",5.746,0.888,0.888,"he7"],["narration_b",6.814,4.872,4.872,"movie7b"],["orig",11.846,1.608,1.35,"Fs4"],["inst",13.376,1.698,1.3,"harp_Fs4"]],[["narration_a",0.35,2.976,2.976,"movie8a"],["hebrew",3.466,0.84,0.84,"he8"],["narration_b",4.486,4.848,4.848,"movie8b"],["orig",9.494,1.656,1.35,"G4"],["inst",11.024,1.698,1.3,"clarinet_G4"]],[["narration_a",0.35,5.088,5.088,"movie9a"],["hebrew",5.578,0.744,0.744,"he9"],["narration_b",6.502,4.512,4.512,"movie9b"],["orig",11.174,1.56,1.35,"Gs4"],["inst",12.704,1.698,1.3,"harp_Gs4"],["singalong",14.204,2.352,2.352,"sing9"],["sing_orig",16.696,1.56,1.4,"Gs4"]],[["narration_a",0.35,4.848,4.848,"movie10a"],["hebrew",5.338,0.696,0.696,"he10"],["narration_b",6.214,4.176,4.176,"movie10b"],["orig",10.55,1.488,1.35,"A4"],["inst",12.08,1.698,1.3,"marimba_A4"]],[["narration_a",0.35,6.288,6.288,"movie11a"],["hebrew",6.778,2.208,2.208,"he11"],["narration_b",9.166,6.936,6.936,"movie11b"],["orig",16.262,1.512,1.35,"As4"],["inst",17.792,1.698,1.3,"guitar_As4"]],[["narration_a",0.35,4.152,4.152,"movie12a"],["hebrew",4.642,0.912,0.912,"he12"],["narration_b",5.734,5.496,5.496,"movie12b"],["orig",11.39,1.752,1.35,"B4"],["inst",12.92,1.698,1.3,"harp_B4"],["singalong",14.42,3.912,3.912,"sing12"],["sing_orig",18.472,1.752,1.4,"B4"]],[["recap_intro",0.35,4.104,4.104,"recap"],["recap_note",4.704,1.944,0.95,"C4"],["recap_note",5.704,1.488,0.95,"Cs4"],["recap_note",6.704,1.68,0.95,"D4"],["recap_note",7.704,1.512,0.95,"Ds4"],["recap_note",8.704,1.416,0.95,"E4"],["recap_note",9.704,1.488,0.95,"F4"],["recap_note",10.704,1.608,0.95,"Fs4"],["recap_note",11.704,1.656,0.95,"G4"],["recap_note",12.704,1.56,0.95,"Gs4"],["recap_note",13.704,1.488,0.95,"A4"],["recap_note",14.704,1.512,0.95,"As4"],["recap_note",15.704,1.752,0.95,"B4"],["recap_outro",17.154,1.656,1.656,"recap_end"],["recap_he",18.99,1.704,1.704,"recap_he"]]];

  function create(root, opts) {
    const posterUrl = "video/telaviv/poster.jpg?v=" + VERSION;
    const videoUrl = "video/telaviv/episode.mp4?v=" + VERSION;

    const stage = document.createElement("div");
    stage.className = "tlv-stage";
    stage.innerHTML =
      '<div class="tlv-ambient" aria-hidden="true">' +
        '<img class="tlv-ambient-img" src="' + posterUrl + '" alt="">' +
        '<canvas class="tlv-ambient-canvas" width="96" height="170"></canvas>' +
      '</div>' +
      '<div class="tlv-film">' +
        '<img class="tlv-poster" src="' + posterUrl + '" alt="">' +
        '<video class="tlv-video" autoplay muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video>' +
      '</div>' +
      '<canvas class="tlv-fx" aria-hidden="true"></canvas>' +
      '<div class="tlv-pill" aria-hidden="true">' +
        '<span class="tlv-pill-note"></span>' +
        '<span class="tlv-pill-title"></span>' +
      '</div>' +
      '<div class="tlv-strip" aria-hidden="true"></div>' +
      '<div class="tlv-hebrew" aria-live="polite">' +
        '<span class="tlv-he-translit"></span>' +
        '<span class="tlv-he-script" dir="rtl" lang="he"></span>' +
        '<span class="tlv-he-meaning"></span>' +
      '</div>' +
      '<div class="tlv-caption" aria-hidden="true"></div>' +
      '<div class="tlv-recap-pop" hidden aria-hidden="true"></div>' +
      '<div class="tlv-end" hidden>' +
        '<div class="tlv-end-title">Shalom &amp; Laila Tov, Blue!</div>' +
        '<div class="tlv-end-he" dir="rtl" lang="he">שָׁלוֹם וְלַיְלָה טוֹב</div>' +
        '<div class="tlv-end-hint">Tap anywhere to play again</div>' +
      '</div>';
    root.insertBefore(stage, root.firstChild);

    const video = stage.querySelector(".tlv-video");
    const ambient = stage.querySelector(".tlv-ambient-canvas");
    const actx = ambient.getContext("2d");
    const fx = stage.querySelector(".tlv-fx");
    const ctx = fx.getContext("2d");
    const pill = stage.querySelector(".tlv-pill");
    const pillNote = stage.querySelector(".tlv-pill-note");
    const pillTitle = stage.querySelector(".tlv-pill-title");
    const strip = stage.querySelector(".tlv-strip");
    const heBox = stage.querySelector(".tlv-hebrew");
    const heTranslit = stage.querySelector(".tlv-he-translit");
    const heScript = stage.querySelector(".tlv-he-script");
    const heMeaning = stage.querySelector(".tlv-he-meaning");
    const caption = stage.querySelector(".tlv-caption");
    const recapEl = stage.querySelector(".tlv-recap-pop");
    const end = stage.querySelector(".tlv-end");

    // Set required iOS/WebKit playback properties BEFORE assigning src
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "auto";
    ["autoplay","muted","playsinline","webkit-playsinline"].forEach(a => video.setAttribute(a, ""));
    video.setAttribute("aria-label", "Blue's Tel Aviv Adventure animated movie");

    let active = false, ended = false, videoEnded = false;
    let generation = 0, chapter = 0, cueIndex = 0, recapIndex = 0;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, rotation = 0, log = [], compressor = null;
    const voices = new Set();
    let resetAt = 0, lastVideoTime = -1, lastVideoMove = 0;
    let resetting = false, hiddenPause = false, stallPause = false, stallSince = 0;
    let lastMain = null, endedAt = 0;
    let chipMap = {};

    function currentRecapIndex() {
      if (chapter !== 12) return chapter;
      const local = Math.max(0, (video.currentTime || 0) - STARTS[12]);
      let idx = 0;
      for (let k = 1; k <= 12; k++) {
        if (local >= CUES[12][k][1] - 0.05) idx = k - 1;
      }
      return Math.max(0, Math.min(11, idx));
    }

    function renderStrip(i) {
      if (i === 12) i = currentRecapIndex();
      strip.innerHTML = "";
      chipMap = {};
      ["orig", ...LINEUP[i]].forEach(k => {
        const meta = INST_META[k] || { name: k, icon: "🎵" };
        const el = document.createElement("span");
        el.className = "tlv-chip";
        el.textContent = meta.icon + " " + meta.name;
        el.style.setProperty("--tlv-color", COLORS[i]);
        strip.appendChild(el);
        chipMap[k] = el;
      });
    }

    function renderHebrew(i) {
      if (i >= 12) {
        heBox.hidden = true;
        return;
      }
      const card = HEBREW_CARDS[i];
      heBox.hidden = false;
      heTranslit.textContent = card.heTranslit;
      heScript.textContent = card.heScript;
      heMeaning.textContent = card.heMeaning;
      heBox.style.setProperty("--tlv-color", COLORS[i]);
    }

    function refreshHighlights() {
      const playing = new Set();
      let speaking = false, singing = false, heSpeaking = false;
      voices.forEach(v => {
        if (v.done || v.fading) return;
        const e = v.entry;
        if (e.chip) playing.add(e.chip);
        if (e.kind !== "tap") {
          if (e.kind === "hebrew" || e.kind === "recap_he") {
            heSpeaking = true;
            speaking = true;
          } else if (e.kind === "narration_a" || e.kind === "narration_b" || e.kind === "singalong" || e.kind === "recap_intro" || e.kind === "recap_outro") {
            speaking = true;
          } else {
            singing = true;
          }
        }
      });
      Object.keys(chipMap).forEach(k => {
        const el = chipMap[k];
        if (el.classList.contains("is-playing") !== playing.has(k)) el.classList.toggle("is-playing", playing.has(k));
      });
      pill.classList.toggle("is-singing", singing);
      heBox.classList.toggle("is-speaking", heSpeaking);
      caption.classList.toggle("is-visible", speaking && !!caption.textContent);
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

    function playBuffer(kind, i, buffer, volume, chip, keyName) {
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
      const instrument =
        kind === "hebrew" || kind === "recap_he" ? "hila-hebrew" :
        kind === "narration_a" || kind === "narration_b" || kind === "singalong" || kind === "recap_intro" || kind === "recap_outro" ? "ana" :
        chip === "orig" ? "original" : (chip || "original");
      const noteIdx = i === 12 ? currentRecapIndex() : i;
      const entry = {
        kind, key: keyName || null, chapter: i, note: LABELS[noteIdx], id: NOTES[noteIdx],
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
        g.cancelScheduledValues(t);
        g.setValueAtTime(Math.max(.0001, g.value), t);
        g.exponentialRampToValueAtTime(.0001, t + .045);
        v.src.stop(t + .055);
      } catch (e) { v.finish(); }
    }

    function stopTaps(hard) {
      [...voices].forEach(v => { if (v.entry.kind === "tap") fade(v, hard); });
    }

    function stopAudio() {
      [...voices].forEach(v => fade(v, true));
      lastMain = null;
      refreshHighlights();
    }

    function pendingMain() {
      for (const v of voices) {
        if (!v.done && !v.fading && v.entry.kind !== "tap") return true;
      }
      return false;
    }

    function chapterAt(t) {
      for (let i = STARTS.length - 1; i >= 0; i--) {
        if (t >= STARTS[i] - .02) return i;
      }
      return 0;
    }

    function enterChapter(i) {
      chapter = i;
      cueIndex = 0;
      rotation = 0;
      lastMain = null;
      if (i < 12) {
        pillNote.textContent = LABELS[i];
        pillNote.style.background = COLORS[i];
        pillTitle.textContent = HEBREW_CARDS[i].title;
        pill.style.setProperty("--tlv-color", COLORS[i]);
        renderStrip(i);
        renderHebrew(i);
        recapEl.hidden = true;
      } else {
        recapIndex = 0;
        pillNote.textContent = "C–B";
        pillNote.style.background = "#f9c74f";
        pillTitle.textContent = "All 12 Notes Recap!";
        pill.style.setProperty("--tlv-color", "#f9c74f");
        renderStrip(0);
        renderHebrew(12);
      }
    }

    function starPath(c, x, y, r, pts, inner) {
      c.beginPath();
      for (let i = 0; i < pts * 2; i++) {
        const a = (i * Math.PI) / pts - Math.PI / 2;
        const rad = i % 2 ? r * inner : r;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath();
    }

    function burst(x, y, i, label) {
      const col = COLORS[i % 12];
      rings.push({ x, y, color: col, age: 0, life: .65, max: Math.min(width, height) * .18 });
      const palette = [col, "#fff8d9", "#2ec4b6", "#f9c74f", "#ff9f1c"];
      const shapes = ["star", "note", "bubble", "bubble"];
      for (let k = 0; k < 14; k++) {
        const a = rand(0, Math.PI * 2), sp = rand(70, 230);
        particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(20, 75),
          gravity: rand(120, 260), size: rand(6, 13), color: pick(palette),
          shape: pick(shapes), rot: rand(0, Math.PI * 2), vrot: rand(-4, 4),
          age: 0, life: rand(.55, 1.05)
        });
      }
      if (label) {
        badges.push({ x, y, label, color: col, tilt: rand(-.08, .08), age: 0, life: 1.05 });
      }
    }

    function fireCue(i, c) {
      const [kind, , , , key] = c;
      let v = null;
      if (kind === "narration_a") {
        caption.textContent = HEBREW_CARDS[i].captionA;
        v = playBuffer("narration_a", i, opts.voice(key), .92, null, key);
      } else if (kind === "hebrew") {
        caption.textContent = HEBREW_CARDS[i].heTranslit + " · " + HEBREW_CARDS[i].heScript;
        v = playBuffer("hebrew", i, opts.voice(key), .96, null, key);
      } else if (kind === "narration_b") {
        caption.textContent = HEBREW_CARDS[i].captionB;
        v = playBuffer("narration_b", i, opts.voice(key), .92, null, key);
      } else if (kind === "orig" || kind === "sing_orig") {
        v = playBuffer(kind, i, opts.note(key), .86, "orig", key);
        burst(width * .5, height * .46, i, "🎵 " + LABELS[i]);
      } else if (kind === "inst") {
        const instName = LINEUP[i][0];
        const meta = INST_META[instName] || { name: instName, icon: "🎵" };
        v = playBuffer("inst", i, opts.inst(key), .82, instName, key);
        burst(width * .5, height * .46, i, meta.icon + " " + meta.name + " · " + LABELS[i]);
      } else if (kind === "singalong") {
        caption.textContent = SING[String(i)] || "Can you sing it with me, Blue?";
        v = playBuffer("singalong", i, opts.voice(key), .94, null, key);
      } else if (kind === "recap_intro") {
        caption.textContent = "Let's hear all our notes! Can you sing them with me?";
        v = playBuffer("recap_intro", 12, opts.voice(key), .92, null, key);
      } else if (kind === "recap_note") {
        const nIdx = NOTES.indexOf(key);
        recapIndex = nIdx >= 0 ? nIdx : 0;
        pillNote.textContent = LABELS[recapIndex];
        pillNote.style.background = COLORS[recapIndex];
        pillTitle.textContent = HEBREW_CARDS[recapIndex].title;
        renderStrip(recapIndex);
        recapEl.textContent = LABELS[recapIndex];
        recapEl.style.background = COLORS[recapIndex];
        recapEl.hidden = false;
        recapEl.classList.remove("pop");
        void recapEl.offsetWidth;
        recapEl.classList.add("pop");
        v = playBuffer("recap_note", 12, opts.note(key), .88, "orig", key);
        if (v) { v.entry.note = LABELS[recapIndex]; v.entry.id = NOTES[recapIndex]; }
        burst(width * .5, height * .48, recapIndex, LABELS[recapIndex]);
      } else if (kind === "recap_outro") {
        recapEl.hidden = true;
        caption.textContent = "Great job, Blue!";
        v = playBuffer("recap_outro", 12, opts.voice(key), .94, null, key);
      } else if (kind === "recap_he") {
        caption.textContent = "Laila tov, Blue! · לַיְלָה טוֹב, בּלוּ!";
        v = playBuffer("recap_he", 12, opts.voice(key), .96, null, key);
      }
      if (v) lastMain = { v, cue: c };
      refreshHighlights();
    }

    function showEnd() {
      if (ended || !active) return;
      if (cueIndex < CUES[12].length || pendingMain()) return;
      ended = true;
      endedAt = performance.now();
      end.hidden = false;
      recapEl.hidden = true;
      heBox.hidden = true;
      caption.textContent = "";
      caption.classList.remove("is-visible");
    }

    function sync() {
      if (!active || hiddenPause || ended) return;
      const t = video.currentTime || 0;
      if (resetting) {
        if (!video.seeking && t < 1.2 && (!video.paused || performance.now() - resetAt > 1200)) {
          resetting = false;
          lastVideoTime = t;
          lastVideoMove = performance.now();
        } else return;
      }
      const now = performance.now();
      if (Math.abs(t - lastVideoTime) > .005) {
        lastVideoTime = t;
        lastVideoMove = now;
        if (stallPause) { stallPause = false; holdAudio(); }
      } else if (!videoEnded && !video.paused && now - lastVideoMove > 900) {
        if (!stallPause) { stallPause = true; stallSince = now; holdAudio(); }
        return;
      }
      if (!videoEnded) {
        const cur = chapterAt(t);
        if (cur > chapter) enterChapter(cur);
      }
      const list = CUES[chapter] || [];
      const local = videoEnded ? 9999 : Math.max(0, t - STARTS[chapter]);
      while (cueIndex < list.length) {
        const c = list[cueIndex];
        if (local < c[1]) break;
        if (lastMain && !lastMain.v.done && !lastMain.v.fading) {
          const p = lastMain;
          const played = elapsed(p.v);
          const isSpeech = k => k === "narration_a" || k === "hebrew" || k === "narration_b" || k === "singalong" || k === "recap_intro" || k === "recap_outro" || k === "recap_he";
          const speech = isSpeech(p.cue[0]) || isSpeech(c[0]);
          const limit = speech ? p.v.entry.duration : Math.min(p.v.entry.duration, p.cue[3] + .04);
          if (played < limit && !(p.cue[0] === "recap_note" && c[0] === "recap_note")) break;
        }
        cueIndex++;
        fireCue(chapter, c);
        break;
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
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      fx.width = Math.round(width * dpr);
      fx.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      if (!active) return;
      const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : .016;
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);

      rings = rings.filter(r => (r.age += dt) < r.life);
      for (const r of rings) {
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
          ctx.strokeStyle = "rgba(255,255,255,.75)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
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
        ctx.fillStyle = "#162436";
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
          const k = v.entry.kind;
          if (k === "narration_a" || k === "hebrew" || k === "narration_b" || k === "singalong" || k === "recap_intro" || k === "recap_outro" || k === "recap_he") speaking = true;
        }
      });
      const vol = speaking ? .20 : busyMain ? .30 : .48;
      const buf = choice === "orig" ? opts.note(NOTES[i]) : opts.inst(choice + "_" + NOTES[i]);
      const tapVoice = playBuffer("tap", chapter, buf, vol, choice, choice === "orig" ? NOTES[i] : (choice + "_" + NOTES[i]));
      if (tapVoice) {
        tapVoice.entry.note = LABELS[i];
        tapVoice.entry.id = NOTES[i];
      }
      refreshHighlights();
    }

    root.addEventListener("pointerdown", e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("#telaviv-exit, button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      const ac = opts.context();
      if (!ac || ac.state !== "running") unlock();
      tap(e.clientX, e.clientY);
    });
    ["touchend","pointerup"].forEach(type => root.addEventListener(type, e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("#telaviv-exit")) return;
      const ac = opts.context();
      if (ac && ac.state !== "running") unlock();
      tryPlay(false);
    }, { passive: true }));
    ["pointerdown","mousedown","mouseup","click","dblclick","touchstart","touchend"].forEach(type => {
      root.addEventListener(type, e => {
        if (!active) return;
        if (e.target.closest && e.target.closest("#telaviv-exit")) return;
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
      video.classList.remove("is-video-ready");
      stage.classList.remove("is-video-ready");
      video.autoplay = true;
      resetting = true;
      resetAt = performance.now();
      lastVideoTime = -1;
      lastVideoMove = resetAt;
      if (!video.getAttribute("src")) {
        video.src = videoUrl;
        video.load();
      } else {
        try { video.currentTime = 0; } catch (e) {}
      }
      tryPlay(true);
      lastFrame = 0;
      raf = requestAnimationFrame(draw);
      poll = setInterval(() => { if (active) { tryPlay(false); reveal(); sync(); } }, 250);
    }

    function stop() {
      generation++;
      active = false; ended = false; videoEnded = false;
      clearTimers();
      stopAudio();
      try { video.pause(); } catch (e) {}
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
          hebrew: chapter < 12 ? HEBREW_CARDS[chapter] : null,
          recapIndex, recapLabel: recapEl.hidden ? null : recapEl.textContent,
          time: video.currentTime, duration: video.duration,
          paused: video.paused, ready: video.classList.contains("is-video-ready"),
          taps, rotation, particles: particles.length, rings: rings.length,
          badges: badges.map(b => b.label), lastTap: log.filter(x => x.kind === "tap").slice(-1)[0] || null,
          activeVoices: [...voices].filter(v => !v.done).length,
          activeTaps: [...voices].filter(v => !v.done && !v.fading && v.entry.kind === "tap").length,
          timers: (raf ? 1 : 0) + (poll ? 1 : 0),
          cueIndex, busy: cueIndex < (CUES[chapter] ? CUES[chapter].length : 0) || pendingMain(),
          audioState: opts.context() ? opts.context().state : null,
          log: log.map(x => ({ ...x }))
        };
      }
    };
  }
  window.TelAviv = { create, VOICE_KEYS, NOTES, INST_KEYS, LINEUP, STARTS, CUES, TOTAL, HEBREW_CARDS };
})();
