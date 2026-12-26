/* Mode 45: Peek-a-Boo Toybox (js/toybox.js)
   A sunlit Pixar 3D nursery surprise-box harmony theater starring 7 seamless-looping
   Pixar 3D plush toy friends across C4..B4 (scale degrees 1..7).
   - Pop-Up Chords: 3 giant wobbling surprise boxes! Tap any box to flip open its lid
     and pop out a huge Pixar 3D friend singing jj's real recording (1 -> 2 -> 3 live harmony
     with scale-degree labels 1..7, never solfege), Pop All!, Next Surprise!, or Mix Friends!
   - Toybox Songs: 4 brand-new public-domain songs (A-Tisket A-Tasket, Ring Around the Rosie,
     Oranges and Lemons, Fais Dodo) with full melody + harmony chords from jj's real recordings,
     silent tempo scheduling (no audible drum beat), tap-to-step or big Play/Stop auto-play. */
(function () {
  "use strict";

  const FRIENDS = [
    { idx: 0, note: "C", deg: 1, name: "Bumble",  title: "Bumble the Bee",      col: "#ff6b6b", dark: "#d63b3b", bg: "#fff0f0", vid: "video/toybox/t0.mp4", jpg: "video/toybox/t0.jpg", say: "t0" },
    { idx: 1, note: "D", deg: 2, name: "Pippin",  title: "Pippin the Hedgehog", col: "#ff922b", dark: "#d96608", bg: "#fff4e6", vid: "video/toybox/t1.mp4", jpg: "video/toybox/t1.jpg", say: "t1" },
    { idx: 2, note: "E", deg: 3, name: "Momo",    title: "Momo the Red Panda",  col: "#fcc419", dark: "#d69800", bg: "#fff9db", vid: "video/toybox/t2.mp4", jpg: "video/toybox/t2.jpg", say: "t2" },
    { idx: 3, note: "F", deg: 4, name: "Noodle",  title: "Noodle the Giraffe",  col: "#40c057", dark: "#238b37", bg: "#ebfbee", vid: "video/toybox/t3.mp4", jpg: "video/toybox/t3.jpg", say: "t3" },
    { idx: 4, note: "G", deg: 5, name: "Mochi",   title: "Mochi the Bunny",     col: "#339af0", dark: "#1864ab", bg: "#e7f5ff", vid: "video/toybox/t4.mp4", jpg: "video/toybox/t4.jpg", say: "t4" },
    { idx: 5, note: "A", deg: 6, name: "Pebble",  title: "Pebble the Koala",    col: "#9775fa", dark: "#6741d9", bg: "#f3f0ff", vid: "video/toybox/t5.mp4", jpg: "video/toybox/t5.jpg", say: "t5" },
    { idx: 6, note: "B", deg: 7, name: "Spark",   title: "Spark the Dragon",    col: "#f06595", dark: "#c2255c", bg: "#fff0f6", vid: "video/toybox/t6.mp4", jpg: "video/toybox/t6.jpg", say: "t6" }
  ];

  const TRIOS = [
    { id: "cmaj", name: "C Major",  degText: "1 · 3 · 5", notes: [0, 2, 4], say: "c_cmaj" },
    { id: "fmaj", name: "F Major",  degText: "4 · 6 · 1", notes: [3, 5, 0], say: "c_fmaj" },
    { id: "gmaj", name: "G Major",  degText: "5 · 7 · 2", notes: [4, 6, 1], say: "c_gmaj" },
    { id: "amin", name: "A Minor",  degText: "6 · 1 · 3", notes: [5, 0, 2], say: "c_amin" },
    { id: "dmin", name: "D Minor",  degText: "2 · 4 · 6", notes: [1, 3, 5], say: "c_dmin" },
    { id: "emin", name: "E Minor",  degText: "3 · 5 · 7", notes: [2, 4, 6], say: "c_emin" }
  ];

  const CHORDS = {
    C:  { name: "C Major", degText: "1·3·5", notes: [0, 2, 4] },
    F:  { name: "F Major", degText: "4·6·1", notes: [3, 5, 0] },
    G:  { name: "G Major", degText: "5·7·2", notes: [4, 6, 1] },
    Am: { name: "A Minor", degText: "6·1·3", notes: [5, 0, 2] },
    Dm: { name: "D Minor", degText: "2·4·6", notes: [1, 3, 5] },
    Em: { name: "E Minor", degText: "3·5·7", notes: [2, 4, 6] }
  };

  /* 4 Brand-New Public-Domain Songs (all natural C4..B4, zero octave folding,
     every step has melody d (0..6), chord key ch, and duration b in eighth-note beats). */
  const SONGS = [
    {
      id: "tisket",
      label: "🧺 A-Tisket",
      title: "A-Tisket, A-Tasket",
      say: "s_tisket",
      bpm: 118,
      steps: [
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 2, ch: "C",  b: 1 },
        { d: 5, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 2, ch: "C",  b: 1 },
        { d: 5, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 2, ch: "C",  b: 1 },
        { d: 4, ch: "C",  b: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 2, h: 1 },
        { d: 1, ch: "G",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 1 }, { d: 3, ch: "Dm", b: 1, h: 1 },
        { d: 2, ch: "C",  b: 1, h: 1 }, { d: 1, ch: "G",  b: 1 }, { d: 0, ch: "C",  b: 3, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 2 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 2 },
        { d: 3, ch: "Dm", b: 2, h: 1 }, { d: 3, ch: "Dm", b: 1 }, { d: 1, ch: "G",  b: 1, h: 1 },
        { d: 4, ch: "G",  b: 1 }, { d: 3, ch: "G",  b: 1 }, { d: 1, ch: "G",  b: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "rosie",
      label: "🌹 Ring Around",
      title: "Ring Around the Rosie",
      say: "s_rosie",
      bpm: 114,
      steps: [
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 5, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 3, h: 1 }, { d: 2, ch: "C",  b: 2 },
        { d: 2, ch: "C",  b: 1 }, { d: 3, ch: "F",  b: 1 }, { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 },
        { d: 2, ch: "C",  b: 2 }, { d: 5, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 3, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "G",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 3 },
        { d: 4, ch: "G",  b: 2, h: 1 }, { d: 4, ch: "G",  b: 2 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "oranges",
      label: "🍊 Oranges",
      title: "Oranges and Lemons",
      say: "s_oranges",
      bpm: 120,
      steps: [
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 4, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 3, h: 1 },
        { d: 1, ch: "G",  b: 1, h: 1 }, { d: 2, ch: "G",  b: 1 }, { d: 3, ch: "Dm", b: 1, h: 1 }, { d: 1, ch: "G",  b: 1 }, { d: 4, ch: "G",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 3, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 4, ch: "C",  b: 2 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 3, h: 1 },
        { d: 1, ch: "Dm", b: 1, h: 1 }, { d: 2, ch: "Dm", b: 1 }, { d: 3, ch: "Dm", b: 1 }, { d: 1, ch: "G",  b: 1, h: 1 }, { d: 4, ch: "G",  b: 2 }, { d: 2, ch: "C",  b: 1 }, { d: 0, ch: "C",  b: 3, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 5, ch: "F",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 2, ch: "C",  b: 3, h: 1 },
        { d: 1, ch: "G",  b: 1, h: 1 }, { d: 2, ch: "G",  b: 1 }, { d: 3, ch: "Dm", b: 1, h: 1 }, { d: 1, ch: "G",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    },
    {
      id: "faisdodo",
      label: "🌙 Fais Dodo",
      title: "Fais Dodo",
      say: "s_faisdodo",
      bpm: 96,
      steps: [
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 1, ch: "Dm", b: 2, h: 1 }, { d: 2, ch: "Dm", b: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 1, ch: "G",  b: 3, h: 1 },
        { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 2, h: 1 }, { d: 0, ch: "C",  b: 4, h: 1 },
        { d: 4, ch: "C",  b: 2, h: 1 }, { d: 4, ch: "C",  b: 1 }, { d: 3, ch: "F",  b: 2, h: 1 }, { d: 2, ch: "C",  b: 1 }, { d: 1, ch: "G",  b: 3, h: 1 },
        { d: 3, ch: "F",  b: 2, h: 1 }, { d: 3, ch: "F",  b: 1 }, { d: 2, ch: "C",  b: 2, h: 1 }, { d: 1, ch: "G",  b: 1 }, { d: 0, ch: "C",  b: 4, h: 1 }
      ]
    }
  ];

  const VOICE_KEYS = [
    "welcome", "t0", "t1", "t2", "t3", "t4", "t5", "t6",
    "c_cmaj", "c_fmaj", "c_gmaj", "c_amin", "c_dmin", "c_emin", "c_cmaj7",
    "pop_all", "s_tisket", "s_rosie", "s_oranges", "s_faisdodo", "song_done"
  ];

  const INTERVAL_NAMES = {
    0: "Twin Unison",
    1: "Bouncy 2nd",
    2: "Sweet 3rd",
    3: "Open 4th",
    4: "Super 5th",
    5: "Sunny 6th",
    6: "Sparkly 7th"
  };

  function describeSet(indices) {
    const uniq = Array.from(new Set(indices));
    if (uniq.length === 0) return { text: "🎁 Tap a Magic Toybox!", say: null };
    if (uniq.length === 1) {
      const f = FRIENDS[uniq[0]];
      return { text: f.note + " · " + f.deg + " — " + f.title, say: f.say };
    }
    if (uniq.length === 2) {
      const a = FRIENDS[uniq[0]], b = FRIENDS[uniq[1]];
      const diff = Math.abs(uniq[1] - uniq[0]);
      const iname = INTERVAL_NAMES[diff] || "Harmony";
      return { text: a.note + " + " + b.note + " (" + a.deg + " · " + b.deg + ") — " + iname + "!", say: null };
    }
    const sortedKey = uniq.slice().sort((x, y) => x - y).join(",");
    for (let i = 0; i < TRIOS.length; i++) {
      const tk = TRIOS[i].notes.slice().sort((x, y) => x - y).join(",");
      if (tk === sortedKey) {
        return { text: "✨ " + TRIOS[i].name + " · " + TRIOS[i].degText, say: TRIOS[i].say };
      }
    }
    const degs = uniq.map((i) => FRIENDS[i].deg).join(" · ");
    const names = uniq.map((i) => FRIENDS[i].note).join(" + ");
    return { text: "✨ Toybox Chord: " + names + " (" + degs + ")", say: "pop_all" };
  }

  function create(sectionEl, canvasEl, opts) {
    const cb = opts || {};
    let mode = "popup"; // "popup" | "songs"
    let trioIdx = 0;
    let slotFriends = TRIOS[0].notes.slice();
    let slotOpen = [false, false, false];
    let songIdx = 0;
    let songStep = 0;
    let songPlaying = false;
    let songTimer = null;
    let running = false;
    let rafId = 0;
    let particles = [];
    let motes = [];
    let melodySlot = -1;

    // Build DOM
    const root = document.createElement("div");
    root.className = "tb-root";
    root.innerHTML =
      '<div class="tb-header"><div class="tb-banner" id="tb-banner">🎁 Tap a Magic Toybox!</div></div>' +
      '<div class="tb-stage" id="tb-stage"></div>' +
      '<div class="tb-dock">' +
        '<div class="tb-row">' +
          '<button type="button" class="tb-btn tb-mode-btn active" id="tb-mode-popup">🎁 Pop-Up Chords</button>' +
          '<button type="button" class="tb-btn tb-mode-btn" id="tb-mode-songs">🎵 Toybox Songs</button>' +
        '</div>' +
        '<div class="tb-row" id="tb-popup-controls">' +
          '<button type="button" class="tb-btn tb-btn-pop" id="tb-pop-all">🎉 Pop All!</button>' +
          '<button type="button" class="tb-btn tb-btn-next" id="tb-next-trio">✨ Next Surprise!</button>' +
          '<button type="button" class="tb-btn tb-btn-mix" id="tb-mix">🔀 Mix Friends</button>' +
        '</div>' +
        '<div class="tb-row" id="tb-song-controls" hidden></div>' +
      '</div>';
    sectionEl.appendChild(root);

    const bannerEl = root.querySelector("#tb-banner");
    const stageEl = root.querySelector("#tb-stage");
    const btnModePopup = root.querySelector("#tb-mode-popup");
    const btnModeSongs = root.querySelector("#tb-mode-songs");
    const popupCtrl = root.querySelector("#tb-popup-controls");
    const songCtrl = root.querySelector("#tb-song-controls");
    const btnPopAll = root.querySelector("#tb-pop-all");
    const btnNextTrio = root.querySelector("#tb-next-trio");
    const btnMix = root.querySelector("#tb-mix");

    // Song controls
    const songButtons = [];
    SONGS.forEach((s, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tb-btn tb-song-btn" + (idx === 0 ? " active" : "");
      b.textContent = s.label;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        selectSong(idx, true);
      });
      songCtrl.appendChild(b);
      songButtons.push(b);
    });
    const btnPlaySong = document.createElement("button");
    btnPlaySong.type = "button";
    btnPlaySong.className = "tb-btn tb-btn-play";
    btnPlaySong.textContent = "▶ Play Song";
    btnPlaySong.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSongPlay();
    });
    songCtrl.appendChild(btnPlaySong);

    // 3 Giant Surprise Box Elements
    const boxes = [];
    for (let s = 0; s < 3; s++) {
      const box = document.createElement("button");
      box.type = "button";
      box.className = "tb-box closed";
      box.innerHTML =
        '<div class="tb-portal">' +
          '<video class="tb-video" muted playsinline autoplay loop preload="auto"></video>' +
          '<div class="tb-tag"><span class="tb-tag-deg"></span><span class="tb-tag-name"></span></div>' +
        '</div>' +
        '<div class="tb-lid-wrap">' +
          '<div class="tb-closed-badge"><span class="tb-closed-num"></span><span class="tb-closed-note"></span></div>' +
          '<span class="tb-closed-hint">Tap to Pop!</span>' +
        '</div>';
      const vid = box.querySelector("video");
      vid.setAttribute("webkit-playsinline", "");
      vid.muted = true;
      box.addEventListener("click", (e) => {
        e.stopPropagation();
        onBoxTap(s);
      });
      stageEl.appendChild(box);
      boxes.push({
        el: box,
        vid: vid,
        tagDeg: box.querySelector(".tb-tag-deg"),
        tagName: box.querySelector(".tb-tag-name"),
        closedNum: box.querySelector(".tb-closed-num"),
        closedNote: box.querySelector(".tb-closed-note"),
        lastVid: ""
      });
    }

    function setBanner(txt) {
      bannerEl.textContent = txt;
      bannerEl.classList.remove("pop");
      void bannerEl.offsetWidth;
      bannerEl.classList.add("pop");
    }

    function syncVideo(slot, friendIdx) {
      const b = boxes[slot];
      const f = FRIENDS[friendIdx];
      b.el.style.setProperty("--tb-col", f.col);
      b.el.style.setProperty("--tb-dark", f.dark);
      b.el.style.setProperty("--tb-bg", f.bg);
      b.tagDeg.textContent = String(f.deg);
      b.tagName.textContent = f.note + " · " + f.name;
      b.closedNum.textContent = String(f.deg);
      b.closedNote.textContent = f.note;
      b.el.setAttribute("aria-label", f.title + ", note " + f.note + ", degree " + f.deg);
      if (b.lastVid !== f.vid) {
        b.lastVid = f.vid;
        b.vid.poster = f.jpg;
        b.vid.src = f.vid;
        b.vid.load();
      }
      if (running) {
        const p = b.vid.play();
        if (p && p.catch) p.catch(() => {});
      }
    }

    function renderSlots() {
      for (let s = 0; s < 3; s++) {
        syncVideo(s, slotFriends[s]);
        boxes[s].el.classList.toggle("open", slotOpen[s]);
        boxes[s].el.classList.toggle("closed", !slotOpen[s]);
        boxes[s].el.classList.toggle("melody-glow", mode === "songs" && s === melodySlot);
      }
    }

    function bounceSlot(s) {
      const el = boxes[s].el;
      el.classList.remove("bounce");
      void el.offsetWidth;
      el.classList.add("bounce");
    }

    function burstAtSlot(s, count) {
      const rect = boxes[s].el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.42;
      const f = FRIENDS[slotFriends[s]];
      const cols = [f.col, "#ffd43b", "#ffffff", "#ff922b", "#63e6be"];
      const n = count || 22;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
        const spd = 2.6 + Math.random() * 5.8;
        particles.push({
          x: cx + (Math.random() - 0.5) * 30,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.6,
          r: 5 + Math.random() * 7,
          col: cols[i % cols.length],
          shape: i % 3 === 0 ? "star" : (i % 3 === 1 ? "note" : "dot"),
          life: 1,
          decay: 0.016 + Math.random() * 0.012,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.18
        });
      }
    }

    function onBoxTap(slot) {
      if (mode === "songs") {
        if (songPlaying) stopSong();
        playSongStep(songStep);
        songStep = (songStep + 1) % SONGS[songIdx].steps.length;
        return;
      }

      const wasOpen = slotOpen[slot];
      slotOpen[slot] = true;
      renderSlots();
      bounceSlot(slot);
      burstAtSlot(slot, wasOpen ? 16 : 28);

      const openIndices = [];
      for (let i = 0; i < 3; i++) {
        if (slotOpen[i]) openIndices.push(slotFriends[i]);
      }

      if (wasOpen) {
        // Already open: sing this friend solo + cheerful sparkle
        const f = FRIENDS[slotFriends[slot]];
        if (cb.onSolo) cb.onSolo(f.idx);
        setBanner(f.note + " · " + f.deg + " — " + f.title);
        return;
      }

      const desc = describeSet(openIndices);
      setBanner(desc.text);
      if (openIndices.length === 1) {
        if (cb.onSolo) cb.onSolo(openIndices[0]);
        if (desc.say && cb.onSpeak) cb.onSpeak(desc.say);
      } else {
        if (cb.onChord) cb.onChord(openIndices);
        if (openIndices.length === 3) {
          burstAtSlot(0, 18); burstAtSlot(1, 18); burstAtSlot(2, 18);
          if (desc.say && cb.onSpeak) cb.onSpeak(desc.say);
        }
      }
    }

    function popAll() {
      if (mode !== "popup") setMode("popup");
      slotOpen = [true, true, true];
      renderSlots();
      for (let s = 0; s < 3; s++) {
        bounceSlot(s);
        burstAtSlot(s, 22);
      }
      const desc = describeSet(slotFriends);
      setBanner(desc.text);
      if (cb.onChord) cb.onChord(slotFriends.slice());
      if (desc.say && cb.onSpeak) cb.onSpeak(desc.say);
    }

    function nextSurprise() {
      if (mode !== "popup") setMode("popup");
      trioIdx = (trioIdx + 1) % TRIOS.length;
      slotFriends = TRIOS[trioIdx].notes.slice();
      slotOpen = [false, false, false];
      melodySlot = -1;
      renderSlots();
      setBanner("🎁 New Surprise! Tap to Pop (" + TRIOS[trioIdx].degText + ")");
      if (cb.onStop) cb.onStop();
    }

    function mixFriends() {
      if (mode !== "popup") setMode("popup");
      const pool = [0, 1, 2, 3, 4, 5, 6];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      slotFriends = pool.slice(0, 3).sort((a, b) => a - b);
      slotOpen = [false, false, false];
      melodySlot = -1;
      renderSlots();
      setBanner("🔀 Mixed Toyboxes! Tap to Pop!");
      if (cb.onStop) cb.onStop();
    }

    /* ---------- Toybox Songs (Melody + Chords, Play/Stop, Silent Clock) ---------- */
    function stopSong() {
      songPlaying = false;
      if (songTimer) { clearTimeout(songTimer); songTimer = null; }
      btnPlaySong.textContent = "▶ Play Song";
      btnPlaySong.classList.remove("playing");
      melodySlot = -1;
      renderSlots();
      if (cb.onStop) cb.onStop();
    }

    function selectSong(idx, announce) {
      stopSong();
      songIdx = idx;
      songStep = 0;
      songButtons.forEach((b, i) => b.classList.toggle("active", i === idx));
      const song = SONGS[songIdx];
      const firstChord = CHORDS[song.steps[0].ch] || CHORDS.C;
      slotFriends = firstChord.notes.slice();
      slotOpen = [true, true, true];
      melodySlot = -1;
      renderSlots();
      setBanner("🎵 " + song.title + " — Tap Play or tap a Toybox!");
      if (announce && cb.onSpeak) cb.onSpeak(song.say);
    }

    function playSongStep(stepIdx) {
      const song = SONGS[songIdx];
      const st = song.steps[stepIdx];
      const ch = CHORDS[st.ch] || CHORDS.C;
      const notes = ch.notes.slice();
      let mSlot = notes.indexOf(st.d);
      if (mSlot < 0) {
        // Melody note is a passing tone: showcase it in the center box while chord rings underneath
        notes[1] = st.d;
        mSlot = 1;
      }
      slotFriends = notes;
      slotOpen = [true, true, true];
      melodySlot = mSlot;
      renderSlots();
      bounceSlot(mSlot);
      burstAtSlot(mSlot, st.h ? 18 : 10);

      const mf = FRIENDS[st.d];
      setBanner("🎵 " + song.title + " · " + mf.note + " (" + mf.deg + ") · " + ch.name + " (" + ch.degText + ")");
      if (cb.onSongStep) {
        cb.onSongStep(st.d, st.h ? ch.notes : null);
      } else if (cb.onSolo) {
        cb.onSolo(st.d);
      }
    }

    function scheduleNextSongStep() {
      if (!songPlaying || !running) return;
      const song = SONGS[songIdx];
      if (songStep >= song.steps.length) {
        songStep = 0;
        stopSong();
        setBanner("🌟 Yay! " + song.title + "!");
        burstAtSlot(0, 22); burstAtSlot(1, 22); burstAtSlot(2, 22);
        if (cb.onSpeak) cb.onSpeak("song_done");
        return;
      }
      const st = song.steps[songStep];
      playSongStep(songStep);
      songStep++;
      const eighthMs = (60000 / song.bpm) / 2;
      songTimer = setTimeout(scheduleNextSongStep, Math.max(160, Math.round(st.b * eighthMs)));
    }

    function toggleSongPlay() {
      if (songPlaying) {
        stopSong();
      } else {
        songPlaying = true;
        btnPlaySong.textContent = "⏹ Stop";
        btnPlaySong.classList.add("playing");
        if (songStep >= SONGS[songIdx].steps.length) songStep = 0;
        scheduleNextSongStep();
      }
    }

    function setMode(nextMode) {
      if (mode === nextMode) return;
      stopSong();
      mode = nextMode;
      btnModePopup.classList.toggle("active", mode === "popup");
      btnModeSongs.classList.toggle("active", mode === "songs");
      popupCtrl.hidden = (mode !== "popup");
      songCtrl.hidden = (mode !== "songs");
      if (mode === "songs") {
        selectSong(songIdx, true);
      } else {
        slotFriends = TRIOS[trioIdx].notes.slice();
        slotOpen = [false, false, false];
        melodySlot = -1;
        renderSlots();
        setBanner("🎁 Tap a Magic Toybox!");
      }
    }

    btnModePopup.addEventListener("click", () => setMode("popup"));
    btnModeSongs.addEventListener("click", () => setMode("songs"));
    btnPopAll.addEventListener("click", popAll);
    btnNextTrio.addEventListener("click", nextSurprise);
    btnMix.addEventListener("click", mixFriends);

    /* ---------- Sunlit Nursery Particle Canvas ---------- */
    const ctx = canvasEl.getContext("2d");
    let cw = 0, ch = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = sectionEl.clientWidth || window.innerWidth;
      ch = sectionEl.clientHeight || window.innerHeight;
      canvasEl.width = Math.round(cw * dpr);
      canvasEl.height = Math.round(ch * dpr);
      if (motes.length === 0) {
        for (let i = 0; i < 24; i++) {
          motes.push({
            x: Math.random() * cw,
            y: Math.random() * ch,
            r: 2 + Math.random() * 3.5,
            vx: (Math.random() - 0.5) * 0.28,
            vy: -0.15 - Math.random() * 0.35,
            a: 0.22 + Math.random() * 0.38
          });
        }
      }
    }

    function drawStar(c, x, y, r, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (Math.PI * i) / 5 - Math.PI / 2;
        if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath();
      c.fill();
      c.restore();
    }

    function tick() {
      if (!running) return;
      rafId = requestAnimationFrame(tick);
      if (!ctx || !cw || !ch) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // Gentle floating golden sun-motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx; m.y += m.vy;
        if (m.y < -10) { m.y = ch + 10; m.x = Math.random() * cw; }
        if (m.x < -10) m.x = cw + 10;
        if (m.x > cw + 10) m.x = -10;
        ctx.fillStyle = "rgba(255, 240, 190, " + m.a + ")";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pop-out confetti & musical star bursts
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.rot += p.vr;
        p.life -= p.decay;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.col;
        if (p.shape === "star") {
          drawStar(ctx, p.x, p.y, p.r * 1.35, p.rot);
        } else if (p.shape === "note") {
          ctx.font = "900 " + Math.round(p.r * 2.4) + "px sans-serif";
          ctx.fillText("♪", p.x, p.y);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function start() {
      running = true;
      resize();
      mode = "popup";
      btnModePopup.classList.add("active");
      btnModeSongs.classList.remove("active");
      popupCtrl.hidden = false;
      songCtrl.hidden = true;
      trioIdx = 0;
      slotFriends = TRIOS[0].notes.slice();
      slotOpen = [false, false, false];
      melodySlot = -1;
      renderSlots();
      setBanner("🎁 Tap a Magic Toybox!");
      if (cb.onSpeak) cb.onSpeak("welcome");
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      stopSong();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      boxes.forEach((b) => { try { b.vid.pause(); } catch (e) {} });
    }

    function onKey(k) {
      if (k === "1") onBoxTap(0);
      else if (k === "2") onBoxTap(1);
      else if (k === "3") onBoxTap(2);
      else if (k === " ") {
        if (mode === "songs") toggleSongPlay();
        else popAll();
      }
    }

    return { start, stop, resize, onKey, popAll, nextSurprise };
  }

  /* Menu Preview Canvas: 3 colorful magic gift boxes with ribbon bows & sparkles */
  function drawPreview(canvas) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 260;
    const h = canvas.clientHeight || 76;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#fff7e6");
    g.addColorStop(1, "#ffd8b8");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    const cols = ["#ff6b6b", "#fcc419", "#339af0"];
    const degs = ["1", "3", "5"];
    const bw = Math.min(54, (w - 44) / 3);
    const gap = 14;
    const startX = (w - (bw * 3 + gap * 2)) / 2;
    for (let i = 0; i < 3; i++) {
      const x = startX + i * (bw + gap);
      const y = (h - bw) / 2 + 2;
      c.fillStyle = cols[i];
      c.beginPath();
      c.roundRect(x, y, bw, bw, 12);
      c.fill();
      c.fillStyle = "rgba(255, 248, 210, 0.8)";
      c.fillRect(x + bw * 0.43, y, bw * 0.14, bw);
      c.fillRect(x, y + bw * 0.43, bw, bw * 0.14);
      c.fillStyle = "#fffdf8";
      c.beginPath();
      c.arc(x + bw / 2, y + bw / 2, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#5b3719";
      c.font = "900 13px sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(degs[i], x + bw / 2, y + bw / 2 + 0.5);
    }
  }

  window.PeekABooToybox = { create, drawPreview, VOICE_KEYS, FRIENDS, SONGS, TRIOS };
})();
