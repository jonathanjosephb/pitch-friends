/* ===== Mode 43: Bubble Bath Band — Pixar 3D Video Choir & Bathtime Songs =====
   - 7 HUGE seamless-looping Pixar 3D video bath friends (C4..B4 = scale degrees 1..7)
   - Mode A (Bath Choir): Live Multi-Video Harmony Builder! Tap any friend's huge soap bubble
     to splash & join the glowing choir (up to 3 friends sing in real-time harmony from jj's
     real C4..B4 recordings, with live scale-degree chord/interval display), or tap
     "Harmony Splash!" to cycle 6 lush curated harmony chords.
   - Mode B (Sing-Along Songs): 4 brand-new public-domain songs (Looby Loo, Pease Porridge Hot,
     Oats, Peas, Beans and Barley Grow, Polly Put the Kettle On) with FULL melody + harmony
     chords from jj's real C4..B4 recordings, silent tempo scheduling (no audible drum beat),
     and a clear Play / Stop button.
   - Scale-degree numbers ONLY (1..7), NEVER solfege.
   - Spoken narration uses Clover's Peek-a-Boo Meadow voice (en-US-AnaNeural).
*/
(function () {
  "use strict";

  var VOICE_KEYS = [
    "welcome", "finale",
    "b0", "b1", "b2", "b3", "b4", "b5", "b6",
    "c_cmaj", "c_fmaj", "c_gmaj", "c_amin", "c_dmin", "c_cmaj7",
    "s_looby", "s_pease", "s_oats", "s_polly"
  ];

  var FRIENDS = [
    { idx: 0, id: "C4", name: "C", deg: "1", short: "Sunny",   animal: "Duckling", color: "#F59E0B", voice: "b0", video: "video/bathband/b0.mp4", poster: "video/bathband/b0.jpg", line: "Sunny the duckling splashes on C!" },
    { idx: 1, id: "D4", name: "D", deg: "2", short: "Splash",  animal: "Otter",    color: "#EA580C", voice: "b1", video: "video/bathband/b1.mp4", poster: "video/bathband/b1.jpg", line: "Splash the otter claps on D!" },
    { idx: 2, id: "E4", name: "E", deg: "3", short: "Shelly",  animal: "Turtle",   color: "#10B981", voice: "b2", video: "video/bathband/b2.mp4", poster: "video/bathband/b2.jpg", line: "Shelly the turtle bobs on E!" },
    { idx: 3, id: "F4", name: "F", deg: "4", short: "Bubbles", animal: "Hippo",    color: "#EC4899", voice: "b3", video: "video/bathband/b3.mp4", poster: "video/bathband/b3.jpg", line: "Bubbles the hippo blows a bubble on F!" },
    { idx: 4, id: "G4", name: "G", deg: "5", short: "Wally",   animal: "Whale",    color: "#0EA5E9", voice: "b4", video: "video/bathband/b4.mp4", poster: "video/bathband/b4.jpg", line: "Wally the whale spouts on G!" },
    { idx: 5, id: "A4", name: "A", deg: "6", short: "Hoppy",   animal: "Frog",     color: "#65A30D", voice: "b5", video: "video/bathband/b5.mp4", poster: "video/bathband/b5.jpg", line: "Hoppy the frog bounces on A!" },
    { idx: 6, id: "B4", name: "B", deg: "7", short: "Lulu",    animal: "Seal",     color: "#8B5CF6", voice: "b6", video: "video/bathband/b6.mp4", poster: "video/bathband/b6.jpg", line: "Lulu the seal plays on B!" }
  ];

  // 6 curated harmony chords (natural notes 0..6 = C4..B4, scale-degree numbers ONLY)
  var CURATED_CHORDS = [
    { id: "cmaj",  name: "C Major",  degrees: "1 · 3 · 5",     notes: [0, 2, 4],    voice: "c_cmaj",  line: "C major! Splish splash together!" },
    { id: "fmaj",  name: "F Major",  degrees: "4 · 6 · 1",     notes: [3, 5, 0],    voice: "c_fmaj",  line: "F major! Big bubble harmony!" },
    { id: "gmaj",  name: "G Major",  degrees: "5 · 7 · 2",     notes: [4, 6, 1],    voice: "c_gmaj",  line: "G major! Happy tub choir!" },
    { id: "amin",  name: "A Minor",  degrees: "6 · 1 · 3",     notes: [5, 0, 2],    voice: "c_amin",  line: "A minor! Cozy warm harmony!" },
    { id: "dmin",  name: "D Minor",  degrees: "2 · 4 · 6",     notes: [1, 3, 5],    voice: "c_dmin",  line: "D minor! Gently floating together!" },
    { id: "cmaj7", name: "C Maj7",   degrees: "1 · 3 · 5 · 7", notes: [0, 2, 4, 6], voice: "c_cmaj7", line: "C major seven! Shimmering rainbow bubbles!" }
  ];

  // Harmony lookup for songs (natural indices 0..6 = C..B)
  var CHORD_MAP = {
    C:  { name: "C Major", degrees: "1 · 3 · 5", notes: [0, 2, 4] },
    Dm: { name: "D Minor", degrees: "2 · 4 · 6", notes: [1, 3, 5] },
    Em: { name: "E Minor", degrees: "3 · 5 · 7", notes: [2, 4, 6] },
    F:  { name: "F Major", degrees: "4 · 6 · 1", notes: [3, 5, 0] },
    G:  { name: "G Major", degrees: "5 · 7 · 2", notes: [4, 6, 1] },
    Am: { name: "A Minor", degrees: "6 · 1 · 3", notes: [5, 0, 2] }
  };

  // 4 brand-new public-domain toddler songs (all natural C4..B4, full melody + harmony chords!)
  // Each step: { n: noteIdx (0..6 = C..B), ch: chordKey, b: beats }
  var SONGS = [
    {
      id: "looby",
      title: "Looby Loo",
      bpm: 112,
      voice: "s_looby",
      steps: [
        // Here we go Looby Loo (G G G A G E)
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 2, ch: "C", b: 2 },
        // Here we go Looby Light (G G G A G)
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 5, ch: "F", b: 1 }, { n: 4, ch: "G", b: 2 },
        // Here we go Looby Loo (G G G A G E)
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 2, ch: "C", b: 2 },
        // All on a Saturday night! (D E F E D C)
        { n: 1, ch: "G", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 3, ch: "F", b: 1 },
        { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 1 }, { n: 0, ch: "C", b: 2.5 }
      ]
    },
    {
      id: "pease",
      title: "Pease Porridge Hot",
      bpm: 108,
      voice: "s_pease",
      steps: [
        // Pease porridge hot, pease porridge cold (C C G G | A A G)
        { n: 0, ch: "C", b: 1 }, { n: 0, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 5, ch: "F", b: 1 }, { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 2 },
        // Pease porridge in the pot, nine days old (F F E E | D D C)
        { n: 3, ch: "F", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 2, ch: "C", b: 1 },
        { n: 1, ch: "G", b: 1 }, { n: 1, ch: "G", b: 1 }, { n: 0, ch: "C", b: 2 },
        // Some like it hot, some like it cold (G G F F | E E D)
        { n: 4, ch: "G", b: 1 }, { n: 4, ch: "G", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 3, ch: "F", b: 1 },
        { n: 2, ch: "C", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 2 },
        // Some like it in the pot, nine days old! (C C G G A A G | F E D C)
        { n: 0, ch: "C", b: 1 }, { n: 0, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 3, ch: "F", b: 1 },
        { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 1 }, { n: 0, ch: "C", b: 2.5 }
      ]
    },
    {
      id: "oats",
      title: "Oats, Peas, Beans",
      bpm: 112,
      voice: "s_oats",
      steps: [
        // Oats, peas, beans and barley grow (C E G G G A G)
        { n: 0, ch: "C", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 2 },
        // Oats, peas, beans and barley grow (F E D E F G E)
        { n: 3, ch: "Dm", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 1 },
        { n: 2, ch: "C", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 4, ch: "G", b: 1 }, { n: 2, ch: "C", b: 2 },
        // Do you or I or anyone know (C E G G G A G)
        { n: 0, ch: "C", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 2 },
        // How oats, peas, beans and barley grow! (F E D G C)
        { n: 3, ch: "F", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 1 },
        { n: 4, ch: "G", b: 1 }, { n: 0, ch: "C", b: 2.5 }
      ]
    },
    {
      id: "polly",
      title: "Polly Put the Kettle On",
      bpm: 114,
      voice: "s_polly",
      steps: [
        // Polly put the kettle on (G G A G F E D)
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 5, ch: "F", b: 1 },
        { n: 4, ch: "C", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 2 },
        // Polly put the kettle on (G G A G F E D)
        { n: 4, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 5, ch: "F", b: 1 },
        { n: 4, ch: "C", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 1, ch: "G", b: 2 },
        // Polly put the kettle on (C E G A G F E)
        { n: 0, ch: "C", b: 1 }, { n: 2, ch: "C", b: 1 }, { n: 4, ch: "C", b: 1 },
        { n: 5, ch: "F", b: 1 }, { n: 4, ch: "C", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 2, ch: "C", b: 2 },
        // We'll all have tea! (D F E D C)
        { n: 1, ch: "Dm", b: 1 }, { n: 3, ch: "F", b: 1 }, { n: 2, ch: "C", b: 1 },
        { n: 1, ch: "G", b: 1 }, { n: 0, ch: "C", b: 2.5 }
      ]
    }
  ];

  // Identify live harmony label (using scale-degree numbers ONLY!)
  function describeHarmony(activeArr) {
    if (!activeArr || !activeArr.length) return { label: "Tap any friend to splash!", deg: "" };
    if (activeArr.length === 1) {
      var f = FRIENDS[activeArr[0]];
      return { label: f.short + " the " + f.animal + " · " + f.name, deg: f.deg };
    }
    var uniq = [];
    for (var i = 0; i < activeArr.length; i++) {
      if (uniq.indexOf(activeArr[i]) < 0) uniq.push(activeArr[i]);
    }
    uniq.sort(function (a, b) { return a - b; });
    var key = uniq.join(",");
    var known = {
      "0,2,4":   { label: "C Major Harmony", deg: "1 · 3 · 5" },
      "1,3,5":   { label: "D Minor Harmony", deg: "2 · 4 · 6" },
      "2,4,6":   { label: "E Minor Harmony", deg: "3 · 5 · 7" },
      "0,3,5":   { label: "F Major Harmony", deg: "4 · 6 · 1" },
      "1,4,6":   { label: "G Major Harmony", deg: "5 · 7 · 2" },
      "0,2,5":   { label: "A Minor Harmony", deg: "6 · 1 · 3" },
      "0,2,4,6": { label: "C Maj7 Harmony",  deg: "1 · 3 · 5 · 7" },
      "0,2":     { label: "Sunny 3rd",       deg: "1 · 3" },
      "0,4":     { label: "Open 5th",        deg: "1 · 5" },
      "2,4":     { label: "Sweet 3rd",       deg: "3 · 5" },
      "3,5":     { label: "Warm 3rd",        deg: "4 · 6" },
      "4,6":     { label: "Bright 3rd",      deg: "5 · 7" },
      "0,3":     { label: "Floating 4th",    deg: "1 · 4" },
      "1,4":     { label: "Sparkly 4th",     deg: "2 · 5" },
      "2,5":     { label: "Cozy 4th",        deg: "3 · 6" }
    };
    if (known[key]) return known[key];
    var degs = uniq.map(function (idx) { return FRIENDS[idx].deg; }).join(" · ");
    return { label: "Bath Choir Harmony!", deg: degs };
  }

  function makeVideoEl(friend) {
    var v = document.createElement("video");
    v.className = "bb-video";
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.preload = "auto";
    v.poster = friend.poster;
    v.setAttribute("muted", "");
    v.setAttribute("loop", "");
    v.setAttribute("autoplay", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("preload", "auto");
    v.src = friend.video;
    return v;
  }

  function safePlay(v) {
    if (!v) return;
    v.muted = true;
    try {
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) { /* autoplay race */ }
  }

  function create(canvas, opts) {
    opts = opts || {};
    var onSolo = opts.onSolo || function () {};
    var onChord = opts.onChord || function () {};
    var onSpeak = opts.onSpeak || function () {};
    var onStopAll = opts.onStopAll || function () {};

    var host = canvas.parentElement;
    var existing = host.querySelector(".bb-root");
    if (existing) existing.remove();

    // Build DOM
    var root = document.createElement("div");
    root.className = "bb-root";

    var header = document.createElement("div");
    header.className = "bb-header";

    var banner = document.createElement("div");
    banner.className = "bb-banner";
    banner.innerHTML = '<span class="bb-banner-text">Tap a friend to splash &amp; sing!</span><span class="bb-banner-deg" style="display:none"></span>';
    var bannerText = banner.querySelector(".bb-banner-text");
    var bannerDeg = banner.querySelector(".bb-banner-deg");

    var songStrip = document.createElement("div");
    songStrip.className = "bb-song-strip";
    songStrip.innerHTML =
      '<div class="bb-song-switcher">' +
      '  <button type="button" class="bb-arrow bb-prev" aria-label="Previous song">&#8249;</button>' +
      '  <div class="bb-song-title">Looby Loo</div>' +
      '  <button type="button" class="bb-arrow bb-next" aria-label="Next song">&#8250;</button>' +
      '</div>' +
      '<div class="bb-dots"></div>';
    var songTitleEl = songStrip.querySelector(".bb-song-title");
    var songDotsEl = songStrip.querySelector(".bb-dots");
    var prevBtn = songStrip.querySelector(".bb-prev");
    var nextBtn = songStrip.querySelector(".bb-next");

    header.appendChild(banner);
    header.appendChild(songStrip);

    // Stage with 2 rows: top 4 (C, D, E, F) + bottom 3 (G, A, B)
    var stage = document.createElement("div");
    stage.className = "bb-stage";
    var rowTop = document.createElement("div");
    rowTop.className = "bb-row bb-row-top";
    var rowBot = document.createElement("div");
    rowBot.className = "bb-row bb-row-bot";

    var friendEls = [];
    var videoEls = [];

    FRIENDS.forEach(function (f, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bb-friend";
      btn.style.setProperty("--bb-color", f.color);
      btn.setAttribute("aria-label", f.short + " the " + f.animal + ", note " + f.name + ", scale degree " + f.deg);

      var star = document.createElement("span");
      star.className = "bb-target-star";
      star.textContent = "★ Tap!";

      var frame = document.createElement("div");
      frame.className = "bb-bubble-frame";
      var vid = makeVideoEl(f);
      frame.appendChild(vid);

      var badge = document.createElement("span");
      badge.className = "bb-badge";
      badge.innerHTML = f.name + ' <span class="bb-badge-deg">' + f.deg + '</span>';

      btn.appendChild(star);
      btn.appendChild(frame);
      btn.appendChild(badge);

      (i < 4 ? rowTop : rowBot).appendChild(btn);
      friendEls.push(btn);
      videoEls.push(vid);
    });

    stage.appendChild(rowTop);
    stage.appendChild(rowBot);

    // Bottom ultra-simple controls
    var controls = document.createElement("div");
    controls.className = "bb-controls";

    var harmonyBtn = document.createElement("button");
    harmonyBtn.type = "button";
    harmonyBtn.className = "bb-btn bb-btn-harmony";
    harmonyBtn.innerHTML = "🫧 Harmony Splash!";

    var playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "bb-btn bb-btn-play";
    playBtn.innerHTML = "▶ Play";

    var modeBtn = document.createElement("button");
    modeBtn.type = "button";
    modeBtn.className = "bb-btn bb-btn-mode";
    modeBtn.innerHTML = "🎵 Sing-Along";

    controls.appendChild(harmonyBtn);
    controls.appendChild(playBtn);
    controls.appendChild(modeBtn);

    root.appendChild(header);
    root.appendChild(stage);
    root.appendChild(controls);
    host.insertBefore(root, canvas);

    // State
    var alive = true;
    var mode = "choir"; // "choir" | "songs"
    var activeChoir = []; // up to 3 natural indices in Choir mode
    var curatedIdx = 0;
    var songIdx = 0;
    var stepIdx = 0;
    var autoPlaying = false;
    var autoTimer = null;
    var chordGlowTimer = null;

    // Lightweight 60fps floating soap-bubble + splash-particle canvas
    var ctx = canvas.getContext("2d");
    var W = 1, H = 1, dpr = 1;
    var ambientBubbles = [];
    var particles = [];
    var rafId = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth || window.innerWidth;
      H = host.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!ambientBubbles.length) {
        for (var i = 0; i < 18; i++) {
          ambientBubbles.push({
            x: Math.random() * W,
            y: Math.random() * H,
            r: 8 + Math.random() * 20,
            vy: 14 + Math.random() * 26,
            phase: Math.random() * Math.PI * 2,
            hue: 175 + Math.random() * 140
          });
        }
      }
    }
    resize();
    window.addEventListener("resize", resize);

    function spawnSplash(el, color, count) {
      if (!el) return;
      var rect = el.getBoundingClientRect();
      var cx = rect.left + rect.width * 0.5;
      var cy = rect.top + rect.height * 0.5;
      var n = count || 18;
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
        var spd = 90 + Math.random() * 190;
        particles.push({
          x: cx + Math.cos(ang) * (rect.width * 0.32),
          y: cy + Math.sin(ang) * (rect.height * 0.32),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          r: 5 + Math.random() * 11,
          life: 1,
          decay: 1.2 + Math.random() * 0.7,
          color: i % 3 === 0 ? "#ffffff" : (i % 3 === 1 ? "#fde047" : color),
          isBubble: i % 2 === 0
        });
      }
    }

    function setBanner(text, deg) {
      bannerText.textContent = text;
      if (deg) {
        bannerDeg.textContent = deg;
        bannerDeg.style.display = "inline-flex";
      } else {
        bannerDeg.style.display = "none";
      }
      banner.classList.remove("bb-pop");
      void banner.offsetWidth;
      banner.classList.add("bb-pop");
    }

    function pulseFriend(idx) {
      var el = friendEls[idx];
      if (!el) return;
      el.classList.remove("bb-splash");
      void el.offsetWidth;
      el.classList.add("bb-splash");
      safePlay(videoEls[idx]);
    }

    function syncVisuals() {
      friendEls.forEach(function (el, i) {
        el.classList.remove("is-lit", "is-target", "is-chord-glow");
        if (mode === "choir") {
          if (activeChoir.indexOf(i) >= 0) el.classList.add("is-lit");
        } else {
          var song = SONGS[songIdx];
          if (stepIdx < song.steps.length && song.steps[stepIdx].n === i) {
            el.classList.add("is-target");
          }
        }
      });
    }

    function renderSongDots() {
      var song = SONGS[songIdx];
      songTitleEl.textContent = song.title;
      songDotsEl.innerHTML = "";
      for (var i = 0; i < song.steps.length; i++) {
        var d = document.createElement("span");
        d.className = "bb-dot" + (i < stepIdx ? " done" : (i === stepIdx ? " now" : ""));
        songDotsEl.appendChild(d);
      }
    }

    function stopAutoPlay() {
      autoPlaying = false;
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
      playBtn.classList.remove("is-playing");
      playBtn.innerHTML = "▶ Play";
    }

    function playSongStep(advanceAuto) {
      var song = SONGS[songIdx];
      if (stepIdx >= song.steps.length) stepIdx = 0;
      var st = song.steps[stepIdx];
      var f = FRIENDS[st.n];
      var ch = CHORD_MAP[st.ch] || CHORD_MAP.C;

      // Play jj's real melody note + full harmony chord together!
      onSolo(st.n);
      onChord(ch.notes);

      // Visual splash on melody friend + gentle halo on chord friends
      pulseFriend(st.n);
      spawnSplash(friendEls[st.n], f.color, 16);

      if (chordGlowTimer) clearTimeout(chordGlowTimer);
      friendEls.forEach(function (el, i) {
        el.classList.toggle("is-chord-glow", i !== st.n && ch.notes.indexOf(i) >= 0);
      });
      chordGlowTimer = setTimeout(function () {
        friendEls.forEach(function (el) { el.classList.remove("is-chord-glow"); });
      }, 420);

      setBanner(f.short + " (" + f.name + ") · " + ch.name, ch.degrees);

      stepIdx++;
      if (stepIdx >= song.steps.length) {
        // Finished song — joyful bubble finale!
        renderSongDots();
        stopAutoPlay();
        FRIENDS.forEach(function (fr, idx) {
          setTimeout(function () {
            if (!alive) return;
            spawnSplash(friendEls[idx], fr.color, 12);
          }, idx * 55);
        });
        setBanner("Hurrah! " + song.title + "!", "1 · 3 · 5");
        onSpeak("finale", "Hurrah! What a splashy song!");
        setTimeout(function () {
          if (!alive || mode !== "songs") return;
          stepIdx = 0;
          renderSongDots();
          syncVisuals();
        }, 1600);
        return;
      }

      renderSongDots();
      syncVisuals();

      if (advanceAuto && autoPlaying) {
        var ms = Math.round((60000 / song.bpm) * st.b);
        autoTimer = setTimeout(function () {
          if (alive && autoPlaying && mode === "songs") playSongStep(true);
        }, ms);
      }
    }

    function handleFriendTap(idx) {
      // Ensure all videos are playing on first user gesture (iOS Safari)
      videoEls.forEach(safePlay);

      if (mode === "songs") {
        stopAutoPlay();
        var song = SONGS[songIdx];
        var target = song.steps[stepIdx];
        if (target && idx === target.n) {
          playSongStep(false);
        } else {
          // Toddler-friendly: tapping ANY friend still sings their note & advances if they're close,
          // or plays that friend joyfully so there's never a "wrong" tap!
          var f = FRIENDS[idx];
          onSolo(idx);
          pulseFriend(idx);
          spawnSplash(friendEls[idx], f.color, 14);
          setBanner(f.short + " sings " + f.name + "!", f.deg);
        }
        return;
      }

      // Choir Mode: Live Multi-Video Harmony Builder!
      var pos = activeChoir.indexOf(idx);
      if (pos >= 0) {
        // Already lit -> pulse and re-sing! If 3+ lit, toggle gently out only on repeat solo tap
        if (activeChoir.length > 1) {
          activeChoir.splice(pos, 1);
          activeChoir.push(idx);
        }
      } else {
        activeChoir.push(idx);
        if (activeChoir.length > 3) activeChoir.shift();
      }

      var friend = FRIENDS[idx];
      pulseFriend(idx);
      spawnSplash(friendEls[idx], friend.color, 20);
      syncVisuals();

      if (activeChoir.length === 1) {
        onSolo(idx);
        onSpeak(friend.voice, friend.line);
      } else {
        // Play ALL lit friends together in lush real jj harmony!
        onSolo(idx);
        onChord(activeChoir.slice());
      }
      var info = describeHarmony(activeChoir);
      setBanner(info.label, info.deg);
    }

    function triggerHarmonySplash() {
      videoEls.forEach(safePlay);
      var ch = CURATED_CHORDS[curatedIdx % CURATED_CHORDS.length];
      curatedIdx = (curatedIdx + 1) % CURATED_CHORDS.length;

      activeChoir = ch.notes.slice();
      syncVisuals();
      onChord(ch.notes);
      ch.notes.forEach(function (nIdx) {
        pulseFriend(nIdx);
        spawnSplash(friendEls[nIdx], FRIENDS[nIdx].color, 18);
      });
      setBanner(ch.name + " Harmony!", ch.degrees);
      onSpeak(ch.voice, ch.line);
    }

    function switchMode(nextMode) {
      stopAutoPlay();
      onStopAll();
      mode = nextMode;
      root.classList.toggle("is-songs", mode === "songs");
      if (mode === "songs") {
        modeBtn.innerHTML = "🫧 Bath Choir";
        stepIdx = 0;
        renderSongDots();
        syncVisuals();
        var s = SONGS[songIdx];
        setBanner("Tap ★ or press Play!", "1 · 3 · 5");
        onSpeak(s.voice, s.title);
      } else {
        modeBtn.innerHTML = "🎵 Sing-Along";
        activeChoir = [0, 2, 4];
        syncVisuals();
        setBanner("Tap friends to build harmony!", "1 · 3 · 5");
      }
    }

    function selectSong(delta) {
      stopAutoPlay();
      onStopAll();
      songIdx = (songIdx + delta + SONGS.length) % SONGS.length;
      stepIdx = 0;
      renderSongDots();
      syncVisuals();
      var s = SONGS[songIdx];
      setBanner(s.title, "1 · 3 · 5");
      onSpeak(s.voice, s.title);
    }

    // Event wiring
    friendEls.forEach(function (btn, i) {
      btn.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        handleFriendTap(i);
      });
    });

    harmonyBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      triggerHarmonySplash();
    });

    modeBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      switchMode(mode === "choir" ? "songs" : "choir");
    });

    playBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      videoEls.forEach(safePlay);
      if (autoPlaying) {
        stopAutoPlay();
        onStopAll();
      } else {
        autoPlaying = true;
        playBtn.classList.add("is-playing");
        playBtn.innerHTML = "■ Stop";
        if (stepIdx >= SONGS[songIdx].steps.length) stepIdx = 0;
        playSongStep(true);
      }
    });

    prevBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      selectSong(-1);
    });

    nextBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      selectSong(1);
    });

    // 60fps ambient soap-bubbles & splash-particle loop
    var lastT = performance.now();
    function tick(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      ctx.clearRect(0, 0, W, H);

      // Ambient drifting iridescent bubbles
      for (var i = 0; i < ambientBubbles.length; i++) {
        var b = ambientBubbles[i];
        b.y -= b.vy * dt;
        b.phase += dt * 1.6;
        var bx = b.x + Math.sin(b.phase) * 14;
        if (b.y < -b.r * 2) {
          b.y = H + b.r * 2;
          b.x = Math.random() * W;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "hsla(" + b.hue + ", 90%, 88%, 0.55)";
        ctx.stroke();
        // Tiny specular dot
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.72)";
        ctx.fill();
        ctx.restore();
      }

      // Splash burst particles
      for (var j = particles.length - 1; j >= 0; j--) {
        var p = particles[j];
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          particles.splice(j, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 190 * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.6 + 0.4 * p.life), 0, Math.PI * 2);
        if (p.isBubble) {
          ctx.fillStyle = "rgba(255,255,255,0.32)";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = p.color;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    }

    // Start playing videos + welcome line
    videoEls.forEach(safePlay);
    syncVisuals();
    rafId = requestAnimationFrame(tick);
    setTimeout(function () {
      if (alive) onSpeak("welcome", "Welcome to Bubble Bath Band! Tap a friend to splash and sing together!");
    }, 280);

    return {
      tapFriend: function (idx) { if (idx >= 0 && idx < FRIENDS.length) handleFriendTap(idx); },
      harmonySplash: triggerHarmonySplash,
      toggleMode: function () { switchMode(mode === "choir" ? "songs" : "choir"); },
      togglePlay: function () {
        if (mode !== "songs") switchMode("songs");
        if (autoPlaying) { stopAutoPlay(); onStopAll(); }
        else { autoPlaying = true; playBtn.classList.add("is-playing"); playBtn.innerHTML = "■ Stop"; playSongStep(true); }
      },
      destroy: function () {
        alive = false;
        stopAutoPlay();
        if (chordGlowTimer) clearTimeout(chordGlowTimer);
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        videoEls.forEach(function (v) {
          try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {}
        });
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  // Menu card preview: 3 glossy Pixar soap-bubble portraits on sunlit turquoise water
  function drawPreview(canvas) {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 240;
    var h = canvas.clientHeight || 88;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#cbf3f8");
    bg.addColorStop(0.55, "#56cfe1");
    bg.addColorStop(1, "#0f7c9b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle floating soap bubbles
    var specks = [[0.12, 0.25, 7], [0.88, 0.22, 8], [0.5, 0.14, 5], [0.3, 0.85, 6], [0.72, 0.82, 7]];
    specks.forEach(function (s) {
      ctx.beginPath();
      ctx.arc(w * s[0], h * s[1], s[2], 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    var spots = [
      { idx: 0, cx: w * 0.24, cy: h * 0.52, r: Math.min(h * 0.38, w * 0.14) },
      { idx: 3, cx: w * 0.50, cy: h * 0.48, r: Math.min(h * 0.43, w * 0.16) },
      { idx: 4, cx: w * 0.76, cy: h * 0.52, r: Math.min(h * 0.38, w * 0.14) }
    ];

    spots.forEach(function (sp) {
      var fr = FRIENDS[sp.idx];
      var img = new Image();
      img.onload = function () {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sp.cx, sp.cy, sp.r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, sp.cx - sp.r, sp.cy - sp.r, sp.r * 2, sp.r * 2);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(sp.cx, sp.cy, sp.r, 0, Math.PI * 2);
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        // Specular gloss
        ctx.beginPath();
        ctx.arc(sp.cx - sp.r * 0.34, sp.cy - sp.r * 0.36, sp.r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.fill();
      };
      img.src = fr.poster;
    });
  }

  window.BubbleBathBand = {
    VOICE_KEYS: VOICE_KEYS,
    FRIENDS: FRIENDS,
    SONGS: SONGS,
    create: create,
    drawPreview: drawPreview
  };
})();
