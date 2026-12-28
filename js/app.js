/* Pitch Friends — one kids' game, Web Audio, localStorage only. */
(function () {
  "use strict";

  const NOTES = [
    { id: "C4",  name: "C",  color: "#E23B2F", image: "friends/C.png" },
    { id: "Cs4", name: "D♭", color: "#1AA8A1", image: "friends/Db.png" },
    { id: "D4",  name: "D",  color: "#F08A1F", image: "friends/D.png" },
    { id: "Ds4", name: "E♭", color: "#7CB342", image: "friends/Eb.png" },
    { id: "E4",  name: "E",  color: "#4DA6E8", image: "friends/E.png" },
    { id: "F4",  name: "F",  color: "#F06AA8", image: "friends/F.png" },
    { id: "Fs4", name: "G♭", color: "#E07A2F", image: "friends/Gb.png" },
    { id: "G4",  name: "G",  color: "#F0A01A", image: "friends/G.png" },
    { id: "Gs4", name: "A♭", color: "#3D9B4A", image: "friends/Ab.png" },
    { id: "A4",  name: "A",  color: "#E23B2F", image: "friends/A.png" },
    { id: "As4", name: "B♭", color: "#9AA0A8", image: "friends/Bb.png" },
    { id: "B4",  name: "B",  color: "#8A5A32", image: "friends/B.png" }
  ];

  const NOTE_BY_ID = Object.fromEntries(NOTES.map((n) => [n.id, n]));
  const MODE_NOTES = {
    naturals: ["C4", "D4", "E4", "F4", "G4", "A4", "B4"],
    chromatic: ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"]
  };
  const DEFAULT_PLAYABLE = MODE_NOTES.naturals;
  let PLAYABLE = DEFAULT_PLAYABLE.slice();

  const STORE_KEY = "pitchFriends.v6";
  const APP_VERSION = "v9m";
  const STREAK_SHOW = 3;
  const HIGHLIGHT_MIN_MS = 1200;
  const HIGHLIGHT_HOLD_MS = 300;
  const CORRECT_HOLD_MS = 1000;
  const NEXT_NOTE_GAP_MS = 100;

  function normalizeMode(mode) {
    return mode === "chromatic" ? "chromatic" : "naturals";
  }

  function defaultState() {
    return { stars: 0, streak: 0, mode: "naturals" };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          stars: Number(parsed.stars) || 0,
          streak: Number(parsed.streak) || 0,
          mode: normalizeMode(parsed.mode)
        };
      }
    } catch (e) { /* ignore */ }
    return defaultState();
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function applyMode(mode) {
    state.mode = normalizeMode(mode);
    PLAYABLE = MODE_NOTES[state.mode].slice();
  }

  let state = loadState();
  applyMode(state.mode);
  let unlocked = false;
  let audioCtx = null;
  let masterGain = null;
  let buffers = {};
  let currentVoice = null;
  let targetId = null;
  let findBusy = false;
  let testMode = false;
  let currentScreen = "start";
  let configReady = false;
  let actionToken = 0;
  let highlightTimer = 0;
  let roundTimer = 0;


  const $ = (id) => document.getElementById(id);
  const screens = {
    start: $("screen-start"),
    play: $("screen-play"),
    cards: $("screen-cards"),
    party: $("screen-party"),
    pals: $("screen-pals"),
    glow: $("screen-glow"),
    book: $("screen-book"),
    anime: $("screen-anime"),
    movie: $("screen-movie"),
    pixel: $("screen-pixel"),
    songs: $("screen-songs"),
    paint: $("screen-paint"),
    donkey: $("screen-donkey"),
    glass: $("screen-glass"),
    sundae: $("screen-sundae"),
    comets: $("screen-comets"),
    jazz: $("screen-jazz"),
    twins: $("screen-twins"),
    stars: $("screen-stars"),
    lily: $("screen-lily"),
    jbox: $("screen-jbox"),
    planet: $("screen-planet"),
    firefly: $("screen-firefly"),
    marbles: $("screen-marbles"),
    swing: $("screen-swing"),
    ink: $("screen-ink"),
    dominoes: $("screen-dominoes"),
    coaster: $("screen-coaster"),
    coral: $("screen-coral"),
    choochoo: $("screen-choochoo"),
    kitefest: $("screen-kitefest"),
    nutcracker: $("screen-nutcracker"),
    claytower: $("screen-claytower"),
    swanlake: $("screen-swanlake"),
    rosewindow: $("screen-rosewindow"),
    echocavern: $("screen-echocavern"),
    lanternvoyage: $("screen-lanternvoyage"),
    meadowbook: $("screen-meadowbook"),
    tinkergears: $("screen-tinkergears"),
    snowglobe: $("screen-snowglobe"),
    startrain: $("screen-startrain"),
    danceparty: $("screen-danceparty"),
    bathband: $("screen-bathband"),
    dinoduet: $("screen-dinoduet"),
    toybox: $("screen-toybox"),
    singingforest: $("screen-singingforest"),
    bluesdance: $("screen-bluesdance"),
    auroraharmony: $("screen-auroraharmony"),
    enchantedlibrary: $("screen-enchantedlibrary"),
    cloudballoon: $("screen-cloudballoon"),
    magicalbakery: $("screen-magicalbakery")
  };

  function later(ms, fn) {
    const t = testMode ? 0 : ms;
    if (t <= 0) { fn(); return 0; }
    return setTimeout(fn, t);
  }

  function showScreen(name) {
    if (name === "unlock") name = "play";
    currentScreen = name;
    if (name === "start" && beat.isOn()) { beatModeActive = false; beat.stop(true); }
    if (beat.setSilent) beat.setSilent(SONG_BEAT_SCREENS.indexOf(name) >= 0);
    Object.keys(screens).forEach((k) => {
      screens[k].classList.toggle("active", k === name);
    });
    try {
      if (!testMode) history.replaceState(null, "", "#" + name);
    } catch (e) { /* ignore */ }
  }


  /* ---------- SVG friends ---------- */
  function svgWrap(color, inner) {
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;
  }
  function eyes(cx, cy, spread, r) {
    return `<circle cx="${cx - spread}" cy="${cy}" r="${r}" fill="#3b2a28"/>
            <circle cx="${cx + spread}" cy="${cy}" r="${r}" fill="#3b2a28"/>
            <circle cx="${cx - spread - 1.2}" cy="${cy - 1.4}" r="${r * 0.28}" fill="#fff"/>
            <circle cx="${cx + spread - 1.2}" cy="${cy - 1.4}" r="${r * 0.28}" fill="#fff"/>`;
  }
  function smile(cx, cy, w, h) {
    return `<path d="M${cx - w} ${cy} Q ${cx} ${cy + h} ${cx + w} ${cy}" fill="none" stroke="#3b2a28" stroke-width="3.2" stroke-linecap="round"/>`;
  }

  const FACES = {
    sun(c) {
      const rays = Array.from({ length: 8 }, (_, i) => {
        const a = (-90 + i * 45) * Math.PI / 180;
        const x1 = 60 + Math.cos(a) * 38;
        const y1 = 60 + Math.sin(a) * 38;
        const x2 = 60 + Math.cos(a) * 54;
        const y2 = 60 + Math.sin(a) * 54;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      }).join("");
      return svgWrap(c, `${rays}<circle cx="60" cy="60" r="30" fill="${c}"/>${eyes(60, 55, 10, 4)}${smile(60, 68, 11, 10)}`);
    },
    crystal(c) {
      return svgWrap(c, `<polygon points="60,12 104,60 60,108 16,60" fill="${c}"/>${eyes(60, 54, 10, 4)}${smile(60, 68, 10, 9)}`);
    },
    fox(c) {
      return svgWrap(c, `<polygon points="60,16 108,100 12,100" fill="${c}"/>
        <polygon points="28,38 40,8 50,42" fill="${c}"/>
        <polygon points="92,38 80,8 70,42" fill="${c}"/>
        ${eyes(60, 62, 11, 4)}${smile(60, 76, 10, 8)}`);
    },
    star(c) {
      const pts = [];
      for (let i = 0; i < 5; i++) {
        const a = (-90 + i * 72) * Math.PI / 180;
        const b = (-90 + 36 + i * 72) * Math.PI / 180;
        pts.push(`${60 + Math.cos(a) * 52},${60 + Math.sin(a) * 52}`);
        pts.push(`${60 + Math.cos(b) * 22},${60 + Math.sin(b) * 22}`);
      }
      return svgWrap(c, `<polygon points="${pts.join(" ")}" fill="${c}"/>${eyes(60, 56, 9, 3.6)}${smile(60, 70, 9, 8)}`);
    },
    chick(c) {
      return svgWrap(c, `<circle cx="60" cy="64" r="34" fill="${c}"/>
        <circle cx="88" cy="36" r="10" fill="${c}"/>
        <polygon points="94,62 118,68 94,76" fill="#f08a1f"/>
        ${eyes(56, 60, 10, 4)}${smile(56, 74, 9, 8)}`);
    },
    leaf(c) {
      return svgWrap(c, `<path d="M60 14 C 96 28, 108 70, 60 108 C 12 70, 24 28, 60 14 Z" fill="${c}"/>
        <path d="M60 24 L60 96" stroke="#2a5a28" stroke-width="3" fill="none" opacity="0.35"/>
        ${eyes(60, 54, 10, 4)}${smile(60, 70, 10, 9)}`);
    },
    tree(c) {
      return svgWrap(c, `<rect x="52" y="78" width="16" height="26" rx="3" fill="#8a5a32"/>
        <circle cx="60" cy="52" r="36" fill="${c}"/>
        ${eyes(60, 50, 11, 4)}${smile(60, 64, 10, 9)}`);
    },
    fish(c) {
      return svgWrap(c, `<ellipse cx="56" cy="60" rx="38" ry="28" fill="${c}"/>
        <polygon points="90,60 116,38 116,82" fill="${c}"/>
        ${eyes(48, 56, 0, 4.2)}
        <circle cx="46.6" cy="54.6" r="1.2" fill="#fff"/>
        ${smile(48, 68, 9, 8)}`);
    },
    bird(c) {
      return svgWrap(c, `<ellipse cx="60" cy="64" rx="32" ry="26" fill="${c}"/>
        <ellipse cx="28" cy="64" rx="18" ry="10" fill="${c}" transform="rotate(-20 28 64)"/>
        <ellipse cx="92" cy="64" rx="18" ry="10" fill="${c}" transform="rotate(20 92 64)"/>
        <polygon points="60,70 60,80 80,75" fill="#f0b400"/>
        ${eyes(60, 56, 9, 3.8)}`);
    },
    flower(c) {
      const petals = Array.from({ length: 5 }, (_, i) => {
        const a = (-90 + i * 72) * Math.PI / 180;
        const x = 60 + Math.cos(a) * 28;
        const y = 60 + Math.sin(a) * 28;
        return `<circle cx="${x}" cy="${y}" r="18" fill="${c}"/>`;
      }).join("");
      return svgWrap(c, `${petals}<circle cx="60" cy="60" r="20" fill="#ffe28a"/>${eyes(60, 58, 7, 3.2)}${smile(60, 68, 7, 6)}`);
    },
    butterfly(c) {
      return svgWrap(c, `<ellipse cx="34" cy="44" rx="24" ry="28" fill="${c}"/>
        <ellipse cx="86" cy="44" rx="24" ry="28" fill="${c}"/>
        <ellipse cx="36" cy="84" rx="18" ry="20" fill="${c}" opacity="0.9"/>
        <ellipse cx="84" cy="84" rx="18" ry="20" fill="${c}" opacity="0.9"/>
        <rect x="56" y="30" width="8" height="64" rx="4" fill="#3b2a28"/>
        ${eyes(60, 48, 0, 3.4)}
        <circle cx="58.8" cy="46.8" r="1" fill="#fff"/>`);
    },
    berry(c) {
      return svgWrap(c, `<path d="M60 20 C 28 20, 16 52, 24 78 C 32 104, 52 112, 60 112 C 68 112, 88 104, 96 78 C 104 52, 92 20, 60 20 Z" fill="${c}"/>
        <path d="M60 20 C 52 8, 40 10, 36 16 C 50 16, 56 22, 60 30 C 64 22, 70 16, 84 16 C 80 10, 68 8, 60 20 Z" fill="#3d8f4a"/>
        ${eyes(60, 62, 11, 4)}${smile(60, 76, 10, 9)}`);
    }
  };

  function faceSvg(note) {
    const fn = FACES[note.face] || FACES.sun;
    return fn(note.color);
  }

  /* ---------- Audio ---------- */
  function ensureContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error("Web Audio is not available");
    if (!audioCtx) {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1;
      masterGain.connect(audioCtx.destination);
    }
    return audioCtx;
  }

  async function unlockAudio() {
    const ctx = ensureContext();
    if (ctx.state === "suspended") await ctx.resume();
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(g);
    g.connect(ctx.destination);
    src.start(0);
    unlocked = true;
  }

  async function decodeFromUrls(urls) {
    let lastErr;
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("HTTP " + res.status + " " + url);
        const arr = await res.arrayBuffer();
        const ctx = ensureContext();
        const copy = arr.slice(0);
        const decoded = await new Promise((resolve, reject) => {
          const p = ctx.decodeAudioData(copy, resolve, reject);
          if (p && p.then) p.then(resolve, reject);
        });
        return decoded;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("Could not decode");
  }

  async function loadConfig() {
    if (configReady) return;
    try {
      const [notesRes, stagesRes] = await Promise.all([
        fetch("audio/notes.json"),
        fetch("audio/stages.json")
      ]);
      if (notesRes.ok) {
        const list = await notesRes.json();
        (Array.isArray(list) ? list : []).forEach((n) => {
          if (!n || !n.id) return;
          const prev = NOTE_BY_ID[n.id] || {};
          NOTE_BY_ID[n.id] = {
            id: n.id,
            name: n.name || n.display || prev.name || n.id,
            color: n.color || prev.color || "#888888",
            face: n.face || prev.face || "sun",
            image: prev.image || n.image
          };
        });
      }
      if (stagesRes.ok) {
        const data = await stagesRes.json();
        const fromPlayable = Array.isArray(data.playable) ? data.playable : [];
        const fromStage = data.stages && data.stages[0] && Array.isArray(data.stages[0].notes)
          ? data.stages[0].notes : [];
        const next = (fromPlayable.length ? fromPlayable : fromStage).filter((id) => NOTE_BY_ID[id]);
        if (next.length) PLAYABLE = next.slice();
      }
    } catch (e) { /* keep built-in notes */ }
    applyMode(state.mode);
    configReady = true;
  }

  async function loadAllAudio() {
    await loadConfig();
    const jobs = PLAYABLE.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls([
        "audio/" + id + ".m4a",
        "audio/" + id + ".mp3"
      ]);
    });
    await Promise.all(jobs);
  }

  function cancelRoundTimers() {
    if (highlightTimer) { clearTimeout(highlightTimer); highlightTimer = 0; }
    if (roundTimer) { clearTimeout(roundTimer); roundTimer = 0; }
  }

  function beginAction() {
    actionToken += 1;
    cancelRoundTimers();
    return actionToken;
  }

  function isCurrent(token) {
    return token === actionToken;
  }

  function schedule(token, ms, fn) {
    const delay = Math.max(0, ms);
    const id = setTimeout(() => {
      if (roundTimer === id) roundTimer = 0;
      if (!isCurrent(token)) return;
      fn();
    }, delay);
    roundTimer = id;
    return id;
  }

  function noteDurationMs(id) {
    const buf = buffers[id];
    const ms = buf && buf.duration ? Math.round(buf.duration * 1000) : 0;
    return Math.max(HIGHLIGHT_MIN_MS, ms);
  }

  function highlightMs(id) {
    return noteDurationMs(id) + HIGHLIGHT_HOLD_MS;
  }

  function stopSound() {
    if (!currentVoice || !audioCtx) { currentVoice = null; return; }
    const { src, gain } = currentVoice;
    currentVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }

  function playNote(id, opts) {
    opts = opts || {};
    if (PLAYABLE.indexOf(id) < 0) return 0;
    const buf = buffers[id];
    if (!buf || !audioCtx) return 0;
    const token = (opts.token != null) ? opts.token : beginAction();
    stopSound();
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const gain = audioCtx.createGain();
    gain.gain.value = 1;
    src.connect(gain);
    gain.connect(masterGain);
    currentVoice = { src, gain, id, token };
    src.onended = () => {
      if (currentVoice && currentVoice.src === src) currentVoice = null;
      /* Highlight is owned by the action token / highlightTimer, not onended. */
    };
    src.start(0);
    beat.duck(buf.duration * 920);
    markPlaying(id, { celebrate: !!opts.celebrate });
    const lit = highlightMs(id);
    if (!opts.keepUntilNext) {
      highlightTimer = setTimeout(() => {
        highlightTimer = 0;
        if (!isCurrent(token)) return;
        clearPlaying();
      }, lit);
    }
    return lit;
  }

  /* ---------- Board / HUD ---------- */
  function unlockedIds() {
    return new Set(PLAYABLE);
  }

  function friendArt(n) {
    if (n && n.image) {
      return `<img src="${n.image}" alt="" width="512" height="512" draggable="false">`;
    }
    return faceSvg(n || NOTES[0]);
  }

  function friendButton(n) {
    return `<button type="button" class="friend" data-note="${n.id}" aria-label="${n.name}" style="--friend:${n.color}">
        <div class="art">${friendArt(n)}</div>
        <div class="label">${n.name}</div>
        <div class="sparks" aria-hidden="true"></div>
      </button>`;
  }

  function renderBoard() {
    const board = $("board");
    const ids = PLAYABLE.slice();
    const byId = (id) => friendButton(NOTE_BY_ID[id]);
    const order = (ids.length === 7)
      ? DEFAULT_PLAYABLE.filter((id) => ids.indexOf(id) >= 0)
      : ids;
    board.innerHTML = order.map(byId).join("");
    board.setAttribute("data-count", String(order.length));
    board.setAttribute("data-mode", state.mode === "chromatic" ? "chromatic" : "naturals");
    board.querySelectorAll(".friend").forEach((btn) => {
      btn.addEventListener("click", () => onTap(btn.dataset.note));
    });
    updateHud();
  }

  function friendEl(id) {
    return document.querySelector('.friend[data-note="' + id + '"]');
  }

  function clearPlaying() {
    document.querySelectorAll(".friend.playing, .friend.yes").forEach((el) => {
      el.classList.remove("playing", "yes");
    });
  }

  function markPlaying(id, opts) {
    opts = opts || {};
    document.querySelectorAll(".friend.playing, .friend.yes").forEach((el) => {
      if (el.dataset.note !== id) el.classList.remove("playing", "yes");
    });
    const el = friendEl(id);
    if (!el) return;
    if (!el.classList.contains("playing")) el.classList.add("playing");
    if (opts.celebrate) {
      if (!el.classList.contains("yes")) el.classList.add("yes");
      const sparks = el.querySelector(".sparks");
      if (sparks && !sparks.childElementCount) {
        for (let i = 0; i < 8; i++) {
          const s = document.createElement("span");
          const ang = (i / 8) * Math.PI * 2;
          s.style.setProperty("--dx", Math.cos(ang) * 46 + "px");
          s.style.setProperty("--dy", Math.sin(ang) * 46 + "px");
          s.style.left = "50%";
          s.style.top = "40%";
          s.style.background = (NOTE_BY_ID[id] || {}).color || "#f0b400";
          sparks.appendChild(s);
        }
      }
    } else if (el.classList.contains("yes")) {
      el.classList.remove("yes");
    }
  }

  function updateHud() {
    $("star-count").textContent = String(state.stars);
    const dots = $("streak-dots").querySelectorAll("i");
    dots.forEach((el, i) => el.classList.toggle("on", i < Math.min(state.streak, STREAK_SHOW)));
    $("streak-dots").setAttribute("aria-valuenow", String(state.streak));
    $("streak-dots").setAttribute("aria-label", "Streak " + state.streak);
  }

  function popScore() {
    const box = $("score-box");
    box.classList.remove("pop");
    void box.offsetWidth;
    box.classList.add("pop");
    later(500, () => box.classList.remove("pop"));
  }

  function fillStartStats() {
    const el = $("start-stats");
    if (state.stars > 0) {
      el.hidden = false;
      el.textContent = state.stars + (state.stars === 1 ? " star" : " stars");
    } else {
      el.hidden = true;
    }
  }

  /* ---------- Game ---------- */
  function pickTarget() {
    const pool = PLAYABLE.slice();
    if (!pool.length) return null;
    const candidates = pool.length > 1 ? pool.filter((id) => id !== targetId) : pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function nextFind() {
    const token = beginAction();
    targetId = pickTarget();
    findBusy = true;
    schedule(token, NEXT_NOTE_GAP_MS, () => {
      if (targetId && currentScreen === "play") {
        playNote(targetId, { token: token });
      }
      findBusy = false;
    });
  }

  function onTap(id) {
    if (!unlocked) return;
    if (currentScreen !== "play") return;
    if (findBusy || !targetId) return;
    if (PLAYABLE.indexOf(id) < 0) return;
    if (id === targetId) {
      findBusy = true;
      state.stars += 1;
      state.streak += 1;
      saveState();
      updateHud();
      popScore();
      /* Switch right away: sparkle the right friend and go straight to the next note
         (no replay of the answer, so nothing has to wait for it to finish). */
      stopSound();
      const done = friendEl(id);
      if (done) {
        done.classList.remove("got");
        void done.offsetWidth;
        done.classList.add("got");
        setTimeout(() => done.classList.remove("got"), 650);
      }
      nextFind();
    } else {
      state.streak = 0;
      saveState();
      updateHud();
      const token = beginAction();
      playNote(targetId, { token: token });
    }
  }

  async function startGame(mode) {
    if (mode) applyMode(mode);
    saveState();
    updatePicker();
    const cards = document.querySelectorAll(".mode-card");
    cards.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      cards.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    cards.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    renderBoard();
    updateHud();
    startBeat(BEAT_QUIZ);
    showScreen("play");
    nextFind();
  }

  /* ---------- Events ---------- */
  document.querySelectorAll(".mode-card[data-mode]").forEach((el) => {
    el.addEventListener("click", () => startGame(el.getAttribute("data-mode")));
  });
  $("btn-replay").addEventListener("click", () => {
    if (findBusy) return;
    if (targetId && currentScreen === "play") playNote(targetId);
  });
  $("btn-modes").addEventListener("click", () => {
    leaveBeat(false);
    beginAction();
    stopSound();
    clearPlaying();
    findBusy = false;
    targetId = null;
    updatePicker();
    fillStartStats();
    showScreen("start");
  });

  /* ---------- Friend cards: one full-screen animated card at a time ----------
     Separate from the quiz modes. Never touches state.mode, stars or streak.
     Order: the seven natural notes in a shuffled bag (each friend once per
     round, never the same friend twice in a row).
     Each card pops in, plays its note on its own, and repeats the note every
     CARD_CYCLE_MS while it waits (audio was unlocked by the menu tap). Tap =
     note + huge celebration, then the next friend. Only jj's own note
     recordings are ever played; there is no generated or spoken audio. */
  const CARD_IDS = MODE_NOTES.naturals.slice();
  const CARD_HOLD_MS = 1500;
  const CARD_LEAVE_MS = 260;
  const CARD_FIRST_SAY_MS = 420;
  const CARD_NOTE_AFTER_SAY_MS = 800;
  const CARD_CYCLE_MS = 3400;
  const EXIT_HOLD_MS = 600;
  const RAINBOW = ["#ff4d6d", "#ff9f1c", "#ffd23f", "#5be37d", "#3ec9ff", "#8a6bff", "#ff6fd8"];
  const CHEERS = ["Yay!", "Wow!", "Yes!", "Hooray!", "Great!", "Woo-hoo!"];
  let cardBag = [];
  let cardLast = null;
  let cardEl = null;
  let cardTimers = [];
  let cardLoopTimers = [];
  let cardsRunning = false;

  function cardLater(ms, fn) {
    const t = testMode ? Math.min(ms, 30) : ms;
    const id = setTimeout(() => {
      cardTimers = cardTimers.filter((x) => x !== id);
      fn();
    }, t);
    cardTimers.push(id);
    return id;
  }

  function loopLater(ms, fn) {
    const id = setTimeout(() => {
      cardLoopTimers = cardLoopTimers.filter((x) => x !== id);
      fn();
    }, ms);
    cardLoopTimers.push(id);
    return id;
  }

  function clearLoopTimers() {
    cardLoopTimers.forEach(clearTimeout);
    cardLoopTimers = [];
  }

  function clearCardTimers() {
    cardTimers.forEach(clearTimeout);
    cardTimers = [];
    clearLoopTimers();
  }

  function resumeCtx() {
    try {
      if (audioCtx && audioCtx.state !== "running") {
        const p = audioCtx.resume();
        if (p && p.catch) p.catch(() => {});
      }
    } catch (e) { /* ignore */ }
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function nextCardId() {
    if (!cardBag.length) {
      cardBag = CARD_IDS.slice();
      for (let i = cardBag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        const tmp = cardBag[i]; cardBag[i] = cardBag[k]; cardBag[k] = tmp;
      }
      if (cardBag[cardBag.length - 1] === cardLast && cardBag.length > 1) {
        const tmp = cardBag[0]; cardBag[0] = cardBag[cardBag.length - 1]; cardBag[cardBag.length - 1] = tmp;
      }
    }
    const id = cardBag.pop();
    cardLast = id;
    return id;
  }

  function playCardNote(id, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return;
    stopSound();
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol == null ? 1 : vol;
      src.connect(gain);
      gain.connect(masterGain);
      currentVoice = { src, gain, id, token: actionToken };
      src.onended = () => { if (currentVoice && currentVoice.src === src) currentVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 920);
    } catch (e) { /* ignore */ }
  }

  /* ---------- v7y: warm chords under song melodies (jj: every mode that has songs has both melody and chords) ----------
     Only jj's own recordings (audio/C4..B4, naturals) are used. Chord tones are started at the same audio-clock moment as
     the melody note (sample-synced) and kept soft so the melody sings clearly on top. Each song mode keeps its own small
     chord-voice bucket so a new chord (or a stop) fades only that mode's chord voices. */
  const SONG_CHORDS = {
    C: ["C4", "E4", "G4"], F: ["F4", "A4", "C4"], G: ["G4", "B4", "D4"], G7: ["G4", "B4", "D4", "F4"],
    C7: ["C4", "E4", "G4", "As4"], Dm: ["D4", "F4", "A4"], Am: ["A4", "C4", "E4"], Em: ["E4", "G4", "B4"]
  };
  const chordBuckets = {};
  function chordFade(v, t, quick) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + (quick ? 0.04 : 0.07));
      v.src.stop(t + (quick ? 0.06 : 0.09));
    } catch (e) { /* already stopped */ }
  }
  function stopChordVoices(bucket, quick) {
    const list = chordBuckets[bucket] || [];
    if (audioCtx) { const t = audioCtx.currentTime; list.forEach((v) => chordFade(v, t, quick)); }
    chordBuckets[bucket] = [];
  }
  /* one chord-tone recording at an exact time; hold (s) = how long it rings before fading out */
  function chordToneAt(bucket, id, when, vol, hold, out, roll) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      const t0 = when + (roll || 0);
      let stopAt = 0;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
      if (hold && hold > 0) {
        const end = t0 + Math.max(0.25, hold);
        gain.gain.setValueAtTime(vol, Math.max(t0 + 0.02, end - 0.12));
        gain.gain.linearRampToValueAtTime(0, end);
        stopAt = end + 0.03;
      }
      src.connect(gain);
      gain.connect(out || masterGain);
      const v = { src, gain, id, t: t0, chord: true };
      src.onended = () => { chordBuckets[bucket] = (chordBuckets[bucket] || []).filter((x) => x !== v); };
      src.start(t0);
      if (stopAt) src.stop(stopAt);
      (chordBuckets[bucket] = chordBuckets[bucket] || []).push(v);
      return v;
    } catch (e) { return null; }
  }
  /* play a named chord at "when"; the bucket's previous chord fades out right there */
  function playSongChord(bucket, name, when, vol, hold, out) {
    const tones = SONG_CHORDS[name];
    if (!tones || !audioCtx) return [];
    when = Math.max(when, audioCtx.currentTime);
    (chordBuckets[bucket] || []).forEach((v) => chordFade(v, when, true));
    chordBuckets[bucket] = [];
    const norm = Math.sqrt(3 / tones.length);
    return tones.map((id, i) => chordToneAt(bucket, id, when, vol * norm, hold, out, i * 0.012)).filter(Boolean);
  }
  /* chord name in force at beat b of a [[startBeat, name], ...] list */
  function chordAtBeat(chords, b) {
    if (!chords || !chords.length) return null;
    let name = chords[0][1];
    for (let i = 0; i < chords.length; i++) { if (chords[i][0] <= b + 1e-6) name = chords[i][1]; else break; }
    return name;
  }
  /* make sure the chord-tone recordings (incl. B flat) are decoded */
  async function ensureChordNotes() {
    await Promise.all(["C4", "D4", "E4", "F4", "G4", "A4", "As4", "B4"].map(async (id) => {
      if (buffers[id]) return;
      try { buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]); } catch (e) { /* chord tone missing: melody still plays */ }
    }));
  }

  /* One rhythmic beat: pump the friend and letter, send out rainbow shock rings. */
  function cardBeat(card) {
    card.classList.remove("beat");
    void card.offsetWidth;
    card.classList.add("beat");
    const waves = card.querySelector(".solo-waves");
    if (!waves) return;
    const w = document.createElement("i");
    w.style.setProperty("--wc", RAINBOW[Math.floor(Math.random() * RAINBOW.length)]);
    waves.appendChild(w);
    setTimeout(() => { if (w.parentNode) w.parentNode.removeChild(w); }, 1300);
  }

  function sayAndPlay(card, id) {
    if (!cardsRunning || cardEl !== card || card.classList.contains("tapped")) return;
    resumeCtx();
    card.classList.add("talking");
    loopLater(CARD_NOTE_AFTER_SAY_MS, () => {
      if (cardEl !== card || card.classList.contains("tapped")) return;
      card.classList.remove("talking");
      playCardNote(id, 1);
      cardBeat(card);
    });
    if (!testMode) loopLater(CARD_CYCLE_MS, () => sayAndPlay(card, id));
  }

  function makeFloaters(card) {
    const layer = card.querySelector(".solo-floaters");
    const kinds = ["bub", "bub", "star", "star", "dia", "ring", "heart"];
    let html = "";
    for (let i = 0; i < 26; i++) {
      const k = kinds[i % kinds.length];
      const sz = Math.round(rand(14, 56));
      html += '<i class="fl ' + k + '" style="left:' + rand(2, 96).toFixed(1) + '%;--sz:' + sz + 'px;--dur:' + rand(5, 10).toFixed(1) +
        's;--del:-' + rand(0, 9).toFixed(1) + 's;--sw:' + Math.round(rand(-70, 70)) + 'px;--fc:' + RAINBOW[i % RAINBOW.length] + '"></i>';
    }
    for (let i = 0; i < 12; i++) {
      const ang = rand(0, Math.PI * 2);
      const r = rand(22, 46);
      html += '<i class="tw" style="left:' + (50 + Math.cos(ang) * r * 0.85).toFixed(1) + '%;top:' + (44 + Math.sin(ang) * r * 0.8).toFixed(1) +
        '%;--sz:' + Math.round(rand(14, 34)) + 'px;--dur:' + rand(0.9, 1.7).toFixed(2) + 's;--del:-' + rand(0, 1.6).toFixed(2) + 's"></i>';
    }
    layer.innerHTML = html;
  }

  function cardBurst(card, color) {
    const layer = card.querySelector(".solo-burst");
    if (!layer) return;
    const palette = [color].concat(RAINBOW).concat(["#ffffff", "#ffffff"]);
    const shapes = ["", "", "sq", "rb", "st"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 64; i++) {
      const s = document.createElement("span");
      const ang = (i / 64) * Math.PI * 2 + rand(-0.2, 0.2);
      const dist = rand(120, 330);
      s.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(0) + "px");
      s.style.setProperty("--dy", (Math.sin(ang) * dist * 0.9 - 50).toFixed(0) + "px");
      s.style.setProperty("--rot", Math.round(rand(-720, 720)) + "deg");
      s.style.setProperty("--s", rand(0.7, 1.6).toFixed(2));
      s.style.setProperty("--d", rand(0.9, 1.5).toFixed(2) + "s");
      s.style.background = palette[i % palette.length];
      const shape = shapes[i % shapes.length];
      if (shape) s.className = shape;
      frag.appendChild(s);
    }
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("span");
      const ang = (i / 10) * Math.PI * 2 + rand(-0.15, 0.15);
      const dist = rand(150, 300);
      s.className = "bigstar";
      s.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(0) + "px");
      s.style.setProperty("--dy", (Math.sin(ang) * dist * 0.9 - 40).toFixed(0) + "px");
      s.style.setProperty("--rot", Math.round(rand(-360, 360)) + "deg");
      s.style.setProperty("--sz", Math.round(rand(40, 84)) + "px");
      s.style.background = i % 2 ? "#ffd23f" : "#ffffff";
      frag.appendChild(s);
    }
    layer.appendChild(frag);
    const cheer = card.querySelector(".solo-yay");
    if (cheer) cheer.textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    const waves = card.querySelector(".solo-waves");
    if (waves) {
      for (let i = 0; i < 3; i++) {
        const w = document.createElement("i");
        w.className = "big";
        w.style.setProperty("--wc", RAINBOW[(i * 2 + Math.floor(rand(0, 7))) % RAINBOW.length]);
        w.style.animationDelay = (i * 0.12) + "s";
        waves.appendChild(w);
      }
    }
  }

  function showCard(firstDelay) {
    if (!cardsRunning) return;
    clearLoopTimers();
    const id = nextCardId();
    const n = NOTE_BY_ID[id];
    const stage = $("cards-stage");
    Array.prototype.slice.call(stage.children).forEach((el) => { if (!el.classList.contains("leaving")) stage.removeChild(el); });
    const card = document.createElement("button");
    card.type = "button";
    card.className = "solo-card entering";
    card.dataset.note = id;
    card.setAttribute("aria-label", n.name + ". Tap me!");
    card.style.setProperty("--c", n.color);
    card.innerHTML =
      '<span class="solo-bg" aria-hidden="true">' +
        '<span class="solo-hue h1"></span><span class="solo-hue h2"></span>' +
        '<span class="solo-rays"></span><span class="solo-rays r2"></span>' +
        '<span class="solo-floaters"></span>' +
      '</span>' +
      '<span class="solo-content">' +
        '<span class="solo-art">' +
          '<span class="solo-glow" aria-hidden="true"></span>' +
          '<span class="solo-ringwrap" aria-hidden="true"><span class="solo-rainring"></span></span>' +
          '<span class="solo-dance"><span class="solo-spin">' + friendArt(n) + '</span></span>' +
          '<span class="solo-waves" aria-hidden="true"></span>' +
          '<span class="solo-burst" aria-hidden="true"></span>' +
        '</span>' +
        '<span class="solo-label" data-t="' + n.name + '"><span class="t">' + n.name + '</span></span>' +
        '<span class="solo-yay" aria-hidden="true"></span>' +
      '</span>' +
      '<span class="solo-flash" aria-hidden="true"></span>';
    makeFloaters(card);
    stage.insertBefore(card, stage.firstChild);
    cardEl = card;
    cardLater(900, () => { if (cardEl === card) card.classList.remove("entering"); });
    card.addEventListener("click", () => onCardTap(card, id));
    /* Say the letter and ring the note before anyone touches anything. */
    loopLater(firstDelay || CARD_FIRST_SAY_MS, () => sayAndPlay(card, id));
  }

  function onCardTap(card, id) {
    if (!cardsRunning || cardEl !== card || card.classList.contains("tapped") || card.classList.contains("leaving")) return;
    if (!unlocked) return;
    resumeCtx();
    clearLoopTimers();
    card.classList.remove("entering", "talking", "beat");
    void card.offsetWidth;
    card.classList.add("tapped");
    playCardNote(id, 0.9);
    cardBurst(card, (NOTE_BY_ID[id] || {}).color || "#f0b400");
    try { if (navigator.vibrate) navigator.vibrate([25, 30, 40]); } catch (e) { /* ignore */ }
    /* Switch right away: the tapped card bursts and flies off on top while the next card is
       already underneath; its note keeps ringing, and the next card sings once it has finished. */
    card.classList.add("leaving");
    setTimeout(() => { if (card.parentNode) card.parentNode.removeChild(card); }, 520);
    const buf = buffers[id];
    const ringMs = buf && buf.duration ? Math.round(buf.duration * 1000) : 1500;
    showCard(Math.max(CARD_FIRST_SAY_MS, ringMs - CARD_NOTE_AFTER_SAY_MS + 60));
  }

  async function startCards() {
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    CARD_IDS.forEach((id) => { const n = NOTE_BY_ID[id]; if (n && n.image) { const im = new Image(); im.src = n.image; } });
    clearCardTimers();
    cardsRunning = true;
    cardBag = [];
    cardLast = null;
    startBeat(BEAT_PLAY);
    showScreen("cards");
    showCard();
  }

  function exitCards() {
    if (!cardsRunning) return;
    cardsRunning = false;
    leaveBeat(false);
    clearCardTimers();
    stopSound();
    cardEl = null;
    $("cards-stage").innerHTML = "";
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireCards() {
    $("mode-cards").addEventListener("click", () => startCards());
    const btn = $("cards-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitCards(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && currentScreen === "cards") exitCards();
    });
  })();

  /* ---------- Pop the Friends: a floating party, tap anywhere to pop ----------
     Fourth mode. Three giant friends drift around the screen. A tap ANYWHERE
     pops the nearest friend (so there are no misses): it plays
     jj's own note recording, bursts into confetti, and a new
     friend floats in. Five pops fill the star meter and set off a party burst.
     If nobody taps, a hand points at a friend and its note plays
     (hint after PARTY_HINT_MS; the friend pops itself after PARTY_AUTO_MS). */
  const PARTY_COUNT = 3;
  const PARTY_HINT_MS = 4000;
  const PARTY_HINT_REPEAT_MS = 4200;
  const PARTY_AUTO_MS = 11000;
  const PARTY_METER = 5;
  let partyRunning = false;
  let partyFriends = [];
  let partyRaf = 0;
  let partyLast = 0;
  let partyW = 0;
  let partyH = 0;
  let partyMeter = 0;
  let partyIdleTimer = 0;
  let partyHintTimer = 0;
  let partyHintFriend = null;
  let partyIdleSince = 0;
  let partyPops = 0;
  const partyTimers = [];

  function partyLater(ms, fn) {
    const id = setTimeout(() => {
      const k = partyTimers.indexOf(id);
      if (k >= 0) partyTimers.splice(k, 1);
      fn();
    }, testMode ? Math.min(ms, 30) : ms);
    partyTimers.push(id);
    return id;
  }

  function partySize() {
    const m = Math.min(partyW, partyH);
    return Math.max(140, Math.min(m * 0.46, 300));
  }

  function partyBounds(size) {
    const cs = getComputedStyle(document.documentElement);
    const safeT = parseFloat(cs.getPropertyValue("--safe-t")) || 0;
    const top = 78;
    return {
      minX: 8,
      maxX: Math.max(8, partyW - size - 8),
      minY: top + safeT * 0,
      maxY: Math.max(top, partyH - size - 10)
    };
  }

  function partyMeasure() {
    const st = $("party-stage");
    partyW = st.clientWidth || window.innerWidth;
    partyH = st.clientHeight || window.innerHeight;
  }

  function partyLiveIds() {
    return partyFriends.filter((f) => !f.dead).map((f) => f.id);
  }

  function partyPickId() {
    const live = partyLiveIds();
    const pool = CARD_IDS.filter((id) => live.indexOf(id) < 0);
    const lastPopped = partyPickId.last;
    const pool2 = pool.filter((id) => id !== lastPopped);
    const use = pool2.length ? pool2 : pool;
    return use[Math.floor(Math.random() * use.length)];
  }

  function partySpawn(atEdge) {
    if (!partyRunning) return;
    const id = partyPickId();
    const n = NOTE_BY_ID[id];
    const size = partySize();
    const b = partyBounds(size);
    let x = 0, y = 0;
    for (let tries = 0; tries < 20; tries++) {
      x = rand(b.minX, b.maxX);
      y = rand(b.minY, b.maxY);
      const clear = partyFriends.every((f) => f.dead || Math.hypot(f.x - x, f.y - y) > size * 0.9);
      if (clear) break;
    }
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.4 : 1;
    const sp = rand(55, 95) * (size / 200) * calm;
    const ang = rand(0, Math.PI * 2);
    const el = document.createElement("div");
    el.className = "pf entering";
    el.style.width = size + "px";
    el.style.height = size + "px";
    el.style.setProperty("--sz", size + "px");
    el.style.setProperty("--c", n.color);
    el.style.setProperty("--wd", rand(-1.2, 0).toFixed(2) + "s");
    el.innerHTML =
      '<span class="pf-glow"></span><span class="pf-ring"></span>' +
      '<span class="pf-bob"><span class="pf-spin">' + friendArt(n) + '</span></span>' +
      '<span class="pf-badge">' + n.name + '</span>';
    $("party-friends").appendChild(el);
    const f = { id: id, el: el, x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, size: size, dead: false, born: performance.now() };
    partyFriends.push(f);
    el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    partyLater(650, () => el.classList.remove("entering"));
  }

  function partyFrame(ts) {
    if (!partyRunning) return;
    partyRaf = requestAnimationFrame(partyFrame);
    const dt = Math.min(0.05, (ts - (partyLast || ts)) / 1000);
    partyLast = ts;
    const live = partyFriends.filter((f) => !f.dead);
    live.forEach((f) => {
      const b = partyBounds(f.size);
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < b.minX) { f.x = b.minX; f.vx = Math.abs(f.vx); }
      if (f.x > b.maxX) { f.x = b.maxX; f.vx = -Math.abs(f.vx); }
      if (f.y < b.minY) { f.y = b.minY; f.vy = Math.abs(f.vy); }
      if (f.y > b.maxY) { f.y = b.maxY; f.vy = -Math.abs(f.vy); }
    });
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i], c = live[j];
        const dx = c.x - a.x, dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const min = a.size * 0.82;
        if (d < min) {
          const nx = dx / d, ny = dy / d;
          const push = (min - d) / 2;
          a.x -= nx * push; a.y -= ny * push;
          c.x += nx * push; c.y += ny * push;
          const va = a.vx * nx + a.vy * ny, vc = c.vx * nx + c.vy * ny;
          a.vx += (vc - va) * nx; a.vy += (vc - va) * ny;
          c.vx += (va - vc) * nx; c.vy += (va - vc) * ny;
        }
      }
    }
    live.forEach((f) => {
      f.el.style.transform = "translate3d(" + f.x.toFixed(1) + "px," + f.y.toFixed(1) + "px,0)";
    });
    if (partyHintFriend && !partyHintFriend.dead) {
      const h = $("party-hand");
      h.style.transform = "translate3d(" + (partyHintFriend.x + partyHintFriend.size * 0.5).toFixed(1) + "px," + (partyHintFriend.y + partyHintFriend.size * 0.45).toFixed(1) + "px,0)";
    }
  }

  function partyNearest(px, py) {
    let best = null, bd = Infinity;
    partyFriends.forEach((f) => {
      if (f.dead) return;
      const d = Math.hypot(f.x + f.size / 2 - px, f.y + f.size / 2 - py);
      if (d < bd) { bd = d; best = f; }
    });
    return best;
  }

  function partyFx(x, y, color, big) {
    const fx = $("party-fx");
    const w = document.createElement("div");
    w.className = "pfx";
    w.style.left = x + "px";
    w.style.top = y + "px";
    w.innerHTML = '<div class="solo-waves"></div><div class="solo-burst"></div>';
    fx.appendChild(w);
    cardBurst(w, color);
    if (big) {
      for (let i = 0; i < 3; i++) cardBurst(w, RAINBOW[(i * 2) % RAINBOW.length]);
    }
    setTimeout(() => { if (w.parentNode) w.parentNode.removeChild(w); }, 2000);
  }

  function partyWord(x, y, text) {
    const el = document.createElement("div");
    el.className = "pf-word";
    el.textContent = text;
    el.style.left = x + "px";
    el.style.top = y + "px";
    $("party-fx").appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  }

  function partyClearHint() {
    partyHintFriend = null;
    $("party-hand").classList.remove("on");
    partyFriends.forEach((f) => f.el.classList.remove("hint"));
    if (partyHintTimer) { clearTimeout(partyHintTimer); partyHintTimer = 0; }
  }

  function partyRearm() {
    if (partyIdleTimer) { clearTimeout(partyIdleTimer); partyIdleTimer = 0; }
    partyClearHint();
    partyIdleSince = Date.now();
    if (testMode) return;
    partyIdleTimer = setTimeout(partyHint, PARTY_HINT_MS);
  }

  /* Idle help: a hand points at a friend while its letter and note play. */
  function partyHint() {
    if (!partyRunning) return;
    const live = partyFriends.filter((f) => !f.dead);
    if (!live.length) return;
    if (Date.now() - partyIdleSince >= PARTY_AUTO_MS && partyHintFriend && !partyHintFriend.dead) {
      partyPop(partyHintFriend, true);
      return;
    }
    const f = partyHintFriend && !partyHintFriend.dead ? partyHintFriend : live[Math.floor(Math.random() * live.length)];
    partyHintFriend = f;
    partyFriends.forEach((o) => o.el.classList.toggle("hint", o === f));
    $("party-hand").classList.add("on");
    resumeCtx();
    playCardNote(f.id, 0.9);
    partyIdleTimer = setTimeout(partyHint, PARTY_HINT_REPEAT_MS);
  }

  function partyMeterRender() {
    const dots = $("party-meter").children;
    for (let i = 0; i < dots.length; i++) dots[i].classList.toggle("on", i < partyMeter);
  }

  function partyPop(f, auto) {
    if (!partyRunning || f.dead) return;
    f.dead = true;
    partyPops += 1;
    partyPopLast = f.id;
    partyPickId.last = f.id;
    resumeCtx();
    const cx = f.x + f.size / 2, cy = f.y + f.size / 2;
    f.el.classList.remove("entering", "hint");
    f.el.classList.add("popped");
    playCardNote(f.id, 0.9);
    partyFx(cx, cy, (NOTE_BY_ID[f.id] || {}).color || "#f0b400", false);
    partyWord(cx, cy - f.size * 0.35, CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { /* ignore */ }
    partyMeter += 1;
    const party = partyMeter >= PARTY_METER;
    if (party) {
      partyMeter = 0;
      partyLater(120, partyParty);
    }
    partyMeterRender();
    partyRearm();
    setTimeout(() => {
      if (f.el.parentNode) f.el.parentNode.removeChild(f.el);
      const k = partyFriends.indexOf(f);
      if (k >= 0) partyFriends.splice(k, 1);
    }, 520);
    partySpawn(); /* a new friend floats in straight away */
  }

  /* Every fifth pop: full-screen party. */
  function partyParty() {
    if (!partyRunning) return;
    const st = $("screen-party");
    st.classList.remove("partytime");
    void st.offsetWidth;
    st.classList.add("partytime");
    const live = partyFriends.filter((f) => !f.dead);
    live.forEach((f) => { f.el.classList.remove("cheer"); void f.el.offsetWidth; f.el.classList.add("cheer"); });
    for (let i = 0; i < 6; i++) {
      partyFx(rand(partyW * 0.1, partyW * 0.9), rand(partyH * 0.15, partyH * 0.85), RAINBOW[i % RAINBOW.length], false);
    }
    const w = $("party-banner");
    w.textContent = "PARTY!";
    w.classList.remove("on"); void w.offsetWidth; w.classList.add("on");
    try { if (navigator.vibrate) navigator.vibrate([40, 40, 40, 40, 80]); } catch (e) { /* ignore */ }
    setTimeout(() => st.classList.remove("partytime"), 1600);
  }

  function partyPointer(x, y) {
    if (!partyRunning) return;
    const rip = document.createElement("i");
    rip.className = "pf-ripple";
    rip.style.left = x + "px";
    rip.style.top = y + "px";
    $("party-fx").appendChild(rip);
    setTimeout(() => { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 700);
    const f = partyNearest(x, y);
    if (f) partyPop(f, false);
    else partyRearm();
  }

  let partyPopLast = null;

  async function startParty() {
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    CARD_IDS.forEach((id) => { const n = NOTE_BY_ID[id]; if (n && n.image) { const im = new Image(); im.src = n.image; } });
    clearCardTimers();
    partyStop(true);
    startBeat(BEAT_PLAY);
    showScreen("party");
    partyMeasure();
    partyRunning = true;
    partyFriends = [];
    partyMeter = 0;
    partyPops = 0;
    partyPickId.last = null;
    $("party-friends").innerHTML = "";
    $("party-fx").innerHTML = "";
    if (!$("party-bg").dataset.ready) {
      $("party-bg").dataset.ready = "1";
      makeFloaters($("party-bg"));
    }
    partyMeterRender();
    for (let i = 0; i < PARTY_COUNT; i++) partyLater(i * 260, () => partySpawn());
    partyLast = 0;
    partyRaf = requestAnimationFrame(partyFrame);
    partyRearm();
  }

  function partyStop(silent) {
    partyRunning = false;
    if (partyRaf) { cancelAnimationFrame(partyRaf); partyRaf = 0; }
    partyTimers.splice(0).forEach(clearTimeout);
    if (partyIdleTimer) { clearTimeout(partyIdleTimer); partyIdleTimer = 0; }
    if (partyHintTimer) { clearTimeout(partyHintTimer); partyHintTimer = 0; }
    partyHintFriend = null;
    if (!silent) {
      stopSound();
        $("party-friends").innerHTML = "";
      $("party-fx").innerHTML = "";
      partyFriends = [];
      $("party-hand").classList.remove("on");
    }
  }

  function exitParty() {
    if (!partyRunning) return;
    leaveBeat(false);
    partyStop(false);
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireParty() {
    $("mode-party").addEventListener("click", () => startParty());
    const stage = $("screen-party");
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#party-exit")) return;
      e.preventDefault();
      const r = $("party-stage").getBoundingClientRect();
      partyPointer(e.clientX - r.left, e.clientY - r.top);
    });
    window.addEventListener("resize", () => {
      if (!partyRunning) return;
      partyMeasure();
      partyFriends.forEach((f) => {
        const b = partyBounds(f.size);
        f.x = Math.min(Math.max(f.x, b.minX), b.maxX);
        f.y = Math.min(Math.max(f.y, b.minY), b.maxY);
      });
    });
    const btn = $("party-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitParty(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "party") return;
      if (e.key === "Escape") exitParty();
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn) {
        e.preventDefault();
        const f = partyNearest(partyW / 2, partyH / 2);
        if (f) partyPop(f, false);
      }
    });
  })();

  /* ---------- Wiggle Pals: seven brand-new characters that really move ----------
     Fifth mode. Never touches state.mode, stars or streak. One big pal at a
     time runs onto the stage and does its thing (Zorp jumps, Bolt dances, Boo
     plays peekaboo, Twirl spins, Drummy drums, Cloudy makes rainbows, Rory
     blasts off). Each pal is one of jj's seven note recordings (C D E F G A B):
     the note rings on its own as the pal arrives and repeats every
     PAL_CYCLE_MS until someone taps. A tap ANYWHERE on the screen sets off the
     pal's big move, plays the note again and throws confetti, then the next pal
     runs on. After all seven there is a finale: the whole gang on stage plays
     the scale C D E F G A B. Only jj's own recordings ever play; no generated
     or spoken audio. All art is drawn in code (js/pals-art.js). */
  const PAL_CYCLE_MS = 3400;
  const PAL_FIRST_NOTE_MS = 380;
  const PAL_HOLD_MS = 2400;
  const PAL_RETAP_HOLD_MS = 1700;
  const PAL_LEAVE_MS = 520;
  const PAL_HEAD = ["Yay!", "Wow!", "Yes!", "Hooray!", "Woo-hoo!", "Wheee!"];
  let palsRunning = false;
  let palBag = [];
  let palLast = null;
  let palEl = null;
  let palId = null;
  let palSide = 0;
  let palCount = 0;
  let palFinaleOn = false;
  let palTimers = [];
  let palLoop = [];
  let palLeaveTimer = 0;
  let palLog = [];

  function palArt() { return window.PalsArt || null; }

  function palLater(ms, fn) {
    const id = setTimeout(() => { palTimers = palTimers.filter((x) => x !== id); fn(); }, ms);
    palTimers.push(id);
    return id;
  }

  function palLoopLater(ms, fn) {
    const id = setTimeout(() => { palLoop = palLoop.filter((x) => x !== id); fn(); }, ms);
    palLoop.push(id);
    return id;
  }

  function palClearLoop() { palLoop.forEach(clearTimeout); palLoop = []; }

  function palClearAll() {
    palClearLoop();
    palTimers.forEach(clearTimeout);
    palTimers = [];
    if (palLeaveTimer) { clearTimeout(palLeaveTimer); palLeaveTimer = 0; }
  }

  function palNextId() {
    const art = palArt();
    if (!palBag.length) {
      palBag = art.ORDER.slice();
      for (let i = palBag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        const t = palBag[i]; palBag[i] = palBag[k]; palBag[k] = t;
      }
      if (palBag[palBag.length - 1] === palLast && palBag.length > 1) {
        const t = palBag[0]; palBag[0] = palBag[palBag.length - 1]; palBag[palBag.length - 1] = t;
      }
    }
    const id = palBag.pop();
    palLast = id;
    return id;
  }

  function palNoteMs(id) {
    const b = buffers[id];
    return b && b.duration ? Math.round(b.duration * 1000) : 1500;
  }

  function palPlay(id, vol) {
    palLog.push(id);
    playCardNote(id, vol);
  }

  function palCenter(el) {
    const st = $("pals-stage").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height * 0.52, w: r.width };
  }

  function palRing(x, y, color, size, delay) {
    const fx = $("pals-fx");
    const d = document.createElement("div");
    d.className = "ring";
    d.style.width = d.style.height = size + "px";
    d.style.left = (x - size / 2) + "px";
    d.style.top = (y - size / 2) + "px";
    d.style.borderColor = color;
    fx.appendChild(d);
    const done = () => { if (d.parentNode) d.parentNode.removeChild(d); };
    if (d.animate) {
      const a = d.animate([{ transform: "scale(0.3)", opacity: 0.95 }, { transform: "scale(1.7)", opacity: 0 }],
        { duration: 900, delay: delay || 0, easing: "cubic-bezier(.1,.6,.3,1)", fill: "both" });
      a.onfinish = done;
    } else setTimeout(done, 900);
  }

  function palBurst(x, y, count, spread) {
    const fx = $("pals-fx");
    const palette = RAINBOW.concat(["#ffffff", "#ffd23f"]);
    const shapes = ["", "", "sq", "st"];
    const frag = document.createDocumentFragment();
    const items = [];
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "p " + shapes[i % shapes.length];
      s.style.background = palette[i % palette.length];
      s.style.left = (x - 9) + "px";
      s.style.top = (y - 9) + "px";
      frag.appendChild(s);
      const ang = (i / count) * Math.PI * 2 + rand(-0.25, 0.25);
      const dist = rand(0.45, 1) * spread;
      items.push({ el: s, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * 0.9 - spread * 0.15, rot: rand(-540, 540), sc: rand(0.8, 1.8), dur: rand(800, 1400) });
    }
    fx.appendChild(frag);
    items.forEach((it) => {
      const done = () => { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); };
      if (it.el.animate) {
        const a = it.el.animate([
          { transform: "translate(0,0) scale(0.2) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + it.dx * 0.8 + "px," + it.dy * 0.8 + "px) scale(" + it.sc + ") rotate(" + it.rot * 0.7 + "deg)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + it.dx + "px," + (it.dy + spread * 0.35) + "px) scale(" + it.sc * 0.7 + ") rotate(" + it.rot + "deg)", opacity: 0 }
        ], { duration: it.dur, easing: "cubic-bezier(.15,.7,.3,1)", fill: "both" });
        a.onfinish = done;
      } else setTimeout(done, it.dur);
    });
  }

  function palYay(text, top) {
    const y = $("pals-yay");
    y.classList.toggle("top", !!top);
    y.textContent = text || PAL_HEAD[Math.floor(Math.random() * PAL_HEAD.length)];
    y.classList.remove("go");
    void y.offsetWidth;
    y.classList.add("go");
  }

  function palFlash() {
    const s = $("screen-pals");
    s.classList.remove("flash");
    void s.offsetWidth;
    s.classList.add("flash");
  }

  function palBeat(el, id, color) {
    el.classList.remove("beat");
    void el.offsetWidth;
    el.classList.add("beat");
    const c = palCenter(el);
    palRing(c.x, c.y, color || "#fff", c.w * 0.9, 0);
    palRing(c.x, c.y, "rgba(255,255,255,.85)", c.w * 0.9, 140);
    const b = $("pals-badge");
    b.classList.remove("ping");
    void b.offsetWidth;
    b.classList.add("ping");
  }

  function palSing(el, id) {
    el.classList.add("sing");
    palLoopLater(palNoteMs(id) * 0.9, () => { if (el) el.classList.remove("sing"); });
  }

  /* The pal says its note on its own, again and again, before anyone touches the screen. */
  function palSay(el, id) {
    if (!palsRunning || palEl !== el || el.classList.contains("tapped") || el.classList.contains("leaving")) return;
    resumeCtx();
    palPlay(id, 1);
    palSing(el, id);
    palBeat(el, id, palColor(id));
    palLoopLater(PAL_CYCLE_MS, () => palSay(el, id));
  }

  function palColor(id) {
    const art = palArt();
    return art && art.PALS[id] ? art.PALS[id].color : "#fff";
  }

  function palGhost() {
    const actor = $("pals-actor");
    const old = actor.firstChild;
    if (!old) return;
    const g = document.createElement("div");
    g.className = "pals-actor ghost";
    g.setAttribute("aria-hidden", "true");
    g.appendChild(old);
    actor.parentNode.insertBefore(g, actor.nextSibling);
    setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 560);
  }

  function palShow(firstDelay) {
    if (!palsRunning) return;
    const art = palArt();
    if (palCount >= art.ORDER.length) { palFinale(); return; }
    palClearLoop();
    const id = palNextId();
    const def = art.PALS[id];
    palId = id;
    palCount += 1;
    $("pals-stage").style.setProperty("--c", def.color);
    const actor = $("pals-actor");
    const side = (palSide++ % 2) ? "r" : "l";
    actor.dataset.side = side;
    actor.className = "pals-actor in-" + side;
    actor.innerHTML = '<div class="pal" data-note="' + id + '" data-pal="' + def.key + '"><div class="pal-beat">' + art.svg(id) + "</div></div>";
    const el = actor.firstChild;
    palEl = el;
    const badge = $("pals-badge");
    badge.textContent = (NOTE_BY_ID[id] || {}).name || "";
    badge.classList.remove("off");
    palLoopLater(firstDelay || PAL_FIRST_NOTE_MS, () => palSay(el, id));
  }

  function palTap(x, y) {
    if (!palsRunning) return;
    resumeCtx();
    if (palFinaleOn) {
      palBurst(x, y, 14, 150);
      palRing(x, y, "#fff", 120, 0);
      return;
    }
    const el = palEl;
    if (!el || el.classList.contains("leaving")) return;
    const id = palId;
    const color = palColor(id);
    const first = !el.classList.contains("tapped");
    palClearLoop();
    el.classList.remove("sing");
    el.classList.add("tapped");
    void el.offsetWidth;
    palPlay(id, 0.95);
    palSing(el, id);
    const c = palCenter(el);
    palBurst(c.x, c.y, first ? 56 : 28, first ? c.w * 0.95 : c.w * 0.7);
    palBeat(el, id, color);
    if (first) { palYay(); palFlash(); }
    try { if (navigator.vibrate) navigator.vibrate([25, 30, 40]); } catch (e) { /* ignore */ }
    /* Switch right away: the tapped pal flies off as a ghost while its note keeps ringing;
       the next pal is on stage at once and sings after that note has finished. */
    palGhost();
    palShow(Math.max(PAL_FIRST_NOTE_MS, Math.round(palNoteMs(id) * 0.95)));
  }

  /* After all seven: the whole gang on stage plays the scale, one pal at a time. */
  function palFinale() {
    const art = palArt();
    palClearLoop();
    palEl = null;
    palId = null;
    palFinaleOn = true;
    $("pals-actor").className = "pals-actor";
    $("pals-actor").innerHTML = "";
    $("pals-badge").classList.add("off");
    $("pals-stage").style.setProperty("--c", "#ff7a2f");
    const fin = $("pals-finale");
    fin.innerHTML = art.ORDER.map((id) => '<div class="pal" data-note="' + id + '"><div class="pal-beat">' + art.svg(id) + "</div></div>").join("");
    const kids = Array.prototype.slice.call(fin.children);
    palYay("Pal party!", true);
    palFlash();
    let t = 1300;
    art.ORDER.forEach((id, i) => {
      const kid = kids[i];
      palLater(t, () => {
        kids.forEach((k) => k.classList.remove("spot", "tapped", "sing"));
        resumeCtx();
        kid.classList.add("spot", "tapped");
        palPlay(id, 1);
        kid.classList.add("sing");
        const c = palCenter(kid);
        palBurst(c.x, c.y, 26, c.w * 1.2);
        palRing(c.x, c.y, palColor(id), c.w * 1.1, 0);
      });
      t += Math.min(1700, Math.max(1000, Math.round(palNoteMs(id) * 0.92)));
    });
    palLater(t + 300, () => {
      kids.forEach((k) => k.classList.remove("spot", "sing"));
      kids.forEach((k) => k.classList.add("tapped"));
      palYay("Hooray!", true);
      palFlash();
      const st = $("pals-stage").getBoundingClientRect();
      palBurst(st.width / 2, st.height * 0.55, 80, Math.min(st.width, st.height) * 0.6);
    });
    palLater(t + 3200, () => {
      fin.innerHTML = "";
      palFinaleOn = false;
      palCount = 0;
      palBag = [];
      palShow();
    });
  }

  async function startPals() {
    if (!palArt()) { console.error("Wiggle Pals art missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    palClearAll();
    palLog = [];
    palsRunning = true;
    palFinaleOn = false;
    palBag = [];
    palLast = null;
    palCount = 0;
    palSide = 0;
    $("pals-fx").innerHTML = "";
    $("pals-finale").innerHTML = "";
    if (!$("pals-bg").dataset.ready) {
      $("pals-bg").dataset.ready = "1";
      makeFloaters($("pals-bg"));
    }
    startBeat(BEAT_PLAY);
    showScreen("pals");
    palShow();
  }

  function exitPals() {
    if (!palsRunning) return;
    leaveBeat(false);
    guardMenuClicks();
    palsRunning = false;
    palFinaleOn = false;
    palClearAll();
    stopSound();
    palEl = null;
    palId = null;
    $("pals-actor").className = "pals-actor";
    $("pals-actor").innerHTML = "";
    $("pals-finale").innerHTML = "";
    $("pals-fx").innerHTML = "";
    $("pals-yay").classList.remove("go");
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wirePals() {
    $("mode-pals").addEventListener("click", () => startPals());
    $("screen-pals").addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#pals-exit")) return;
      e.preventDefault();
      const r = $("pals-stage").getBoundingClientRect();
      palTap(e.clientX - r.left, e.clientY - r.top);
    });
    const btn = $("pals-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitPals(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "pals") return;
      if (e.key === "Escape") exitPals();
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn) {
        e.preventDefault();
        const r = $("pals-stage").getBoundingClientRect();
        palTap(r.width / 2, r.height / 2);
      }
    });
  })();

  /* ---------- Shared drum beat (js/beat.js) ----------
     One quiet synthesized groove for every mode. It starts from the same menu tap that
     unlocks audio, never stops or restarts between rounds, ducks under every note
     (playNote and playCardNote are the only pitch paths), and is cut when leaving a mode,
     when the screen returns to the menu, and when the page is hidden. The quiz modes get
     a lower level so it never competes with ear-training. Users can switch it off with the
     small toggle on the menu (remembered in localStorage, default on). */
  const BEAT_KEY = "pitchFriends.beat";
  const BEAT_PLAY = { level: 0.24, duck: 0.1 };
  const BEAT_QUIZ = { level: 0.16, duck: 0.05 };
  let beatOpts = BEAT_PLAY;
  let beatModeActive = false;
  const beat = window.PFBeat ? window.PFBeat.create({
    ctx: () => audioCtx,
    resume: resumeCtx,
    onChange: (on) => {
      const st = $("glow-stage");
      if (!st) return;
      st.classList.remove("beating");
      if (on && glRunning) { void st.offsetWidth; st.classList.add("beating"); }
    }
  }) : {
    start: () => false, stop: () => {}, duck: () => {}, setEnabled: () => {}, render: () => Promise.resolve(null),
    isOn: () => false, isEnabled: () => false, state: () => ({ on: false, enabled: false })
  };
  try { beat.setEnabled(localStorage.getItem(BEAT_KEY) !== "off"); } catch (e) { /* ignore */ }

  /* v7x (jj: take out the omnipresent beat, later narrowed to song modes only): modes that include
     songs play with no audible background beat; the silent tempo clock still runs for timing.
     Song modes: 11 Music Box Songs, 17 Little Jazz Club, 19 Star Weavers, 20 Lily Pad Loop (its lotus
     "surprise tunes" are Twinkle, Mary Had a Little Lamb, Ode to Joy...), 21 Jazz Music Box,
     29 Coral Chorus, 30 Choo-Choo Chords, 31 Kite Harmony Festival, 32 Nutcracker Ballet Stage. */
  const SONG_BEAT_SCREENS = ["songs", "jazz", "stars", "lily", "jbox", "coral", "choochoo", "kitefest", "nutcracker", "swanlake", "rosewindow", "echocavern", "lanternvoyage", "meadowbook", "tinkergears", "snowglobe", "startrain", "danceparty", "bathband", "dinoduet", "toybox", "singingforest", "bluesdance", "auroraharmony", "enchantedlibrary", "cloudballoon", "magicalbakery"];
  function applyBeatSilence() {
    if (beat.setSilent) beat.setSilent(SONG_BEAT_SCREENS.indexOf(currentScreen) >= 0);
  }

  function startBeat(opts) {
    applyBeatSilence();
    beatOpts = opts || BEAT_PLAY;
    beatModeActive = true;
    beat.start(beatOpts);
  }

  function leaveBeat(immediate) {
    beatModeActive = false;
    beat.stop(!!immediate);
  }

  function renderBeatToggle() {
    const b = $("beat-toggle");
    if (!b) return;
    const on = beat.isEnabled();
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.textContent = on ? "♪ Beat on" : "♪ Beat off";
    b.classList.toggle("off", !on);
  }

  (function wireBeatToggle() {
    const b = $("beat-toggle");
    if (!b) return;
    b.addEventListener("click", () => {
      beat.setEnabled(!beat.isEnabled());
      try { localStorage.setItem(BEAT_KEY, beat.isEnabled() ? "on" : "off"); } catch (e) { /* ignore */ }
      renderBeatToggle();
    });
    renderBeatToggle();
  })();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (beat.isOn()) beat.stop(true);
    } else if (beatModeActive && currentScreen !== "start") {
      resumeCtx();
      beat.start(beatOpts);
    }
  });
  window.addEventListener("pagehide", () => { if (beat.isOn()) beat.stop(true); });

  function noteStats(id) {
    const b = buffers[id];
    if (!b) return null;
    const d = b.getChannelData(0);
    let peak = 0, sum = 0;
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += d[i] * d[i]; }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4) };
  }

  /* ---------- Glow Gang: neon line-art pals (same mode type as Wiggle Pals) ----------
     Sixth mode. Seven new neon characters, one per natural note, one at a time:
     Disco (C), Boomy (D), Kai (E), Orbit (F), Pina (G), Scoop (A), Tempo (B).
     The note rings on its own as each pal powers on and repeats every GL_CYCLE_MS until
     a tap anywhere sets off the pal's big move + neon fireworks. After all seven, the
     whole gang plays the scale C D E F G A B. Only jj's own recordings are pitches. */
  const GL_CYCLE_MS = 3400;
  const GL_FIRST_NOTE_MS = 420;
  const GL_HOLD_MS = 2400;
  const GL_RETAP_HOLD_MS = 1700;
  const GL_LEAVE_MS = 440;
  const GL_WORDS = ["ZAP!", "WOW!", "YES!", "BOOM!", "GLOW!", "COOL!"];
  const NEON = ["#ff2d95", "#19e3ff", "#b6ff2e", "#9d5cff", "#ff8a1f", "#ffe14a", "#ff3b5c"];
  let glRunning = false;
  let glBag = [];
  let glLast = null;
  let glEl = null;
  let glId = null;
  let glCount = 0;
  let glFinaleOn = false;
  let glTimers = [];
  let glLoop = [];
  let glLeaveTimer = 0;
  let glLog = [];

  function glArt() { return window.GlowArt || null; }
  function glLater(ms, fn) {
    const id = setTimeout(() => { glTimers = glTimers.filter((x) => x !== id); fn(); }, ms);
    glTimers.push(id);
    return id;
  }
  function glLoopLater(ms, fn) {
    const id = setTimeout(() => { glLoop = glLoop.filter((x) => x !== id); fn(); }, ms);
    glLoop.push(id);
    return id;
  }
  function glClearLoop() { glLoop.forEach(clearTimeout); glLoop = []; }
  function glClearAll() {
    glClearLoop();
    glTimers.forEach(clearTimeout);
    glTimers = [];
    if (glLeaveTimer) { clearTimeout(glLeaveTimer); glLeaveTimer = 0; }
  }
  function glColor(id) { const a = glArt(); return a && a.PALS[id] ? a.PALS[id].color : "#fff"; }
  function glNoteMs(id) { const b = buffers[id]; return b && b.duration ? Math.round(b.duration * 1000) : 1500; }

  function glNextId() {
    const art = glArt();
    if (!glBag.length) {
      glBag = art.ORDER.slice();
      for (let i = glBag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        const t = glBag[i]; glBag[i] = glBag[k]; glBag[k] = t;
      }
      if (glBag[glBag.length - 1] === glLast && glBag.length > 1) {
        const t = glBag[0]; glBag[0] = glBag[glBag.length - 1]; glBag[glBag.length - 1] = t;
      }
    }
    const id = glBag.pop();
    glLast = id;
    return id;
  }

  /* Play the real recording first (no delay), then lower the beat under it. */
  function glPlay(id, vol) {
    glLog.push(id);
    playCardNote(id, vol);
  }

  function glCenter(el) {
    const st = $("glow-stage").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height * 0.5, w: r.width };
  }

  function glRing(x, y, color, size, delay) {
    const d = document.createElement("div");
    d.className = "ring";
    d.style.setProperty("--pc", color);
    d.style.width = d.style.height = size + "px";
    d.style.left = (x - size / 2) + "px";
    d.style.top = (y - size / 2) + "px";
    $("glow-fx").appendChild(d);
    const done = () => { if (d.parentNode) d.parentNode.removeChild(d); };
    if (d.animate) {
      const a = d.animate([{ transform: "scale(0.25)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }],
        { duration: 900, delay: delay || 0, easing: "cubic-bezier(.1,.6,.3,1)", fill: "both" });
      a.onfinish = done;
    } else setTimeout(done, 900);
  }

  function glBurst(x, y, count, spread) {
    const kinds = ["r", "", "x", "r", "x"];
    const frag = document.createDocumentFragment();
    const items = [];
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "p " + kinds[i % kinds.length];
      s.style.setProperty("--pc", NEON[i % NEON.length]);
      const sz = Math.round(rand(10, 28));
      s.style.setProperty("--s", sz + "px");
      s.style.left = (x - sz / 2) + "px";
      s.style.top = (y - sz / 2) + "px";
      frag.appendChild(s);
      const ang = (i / count) * Math.PI * 2 + rand(-0.25, 0.25);
      const dist = rand(0.45, 1) * spread;
      items.push({ el: s, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * 0.9 - spread * 0.15, rot: rand(-400, 400), sc: rand(0.8, 1.6), dur: rand(800, 1400) });
    }
    $("glow-fx").appendChild(frag);
    items.forEach((it) => {
      const done = () => { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); };
      if (it.el.animate) {
        const a = it.el.animate([
          { transform: "translate(0,0) scale(0.2) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + it.dx * 0.8 + "px," + it.dy * 0.8 + "px) scale(" + it.sc + ") rotate(" + it.rot * 0.7 + "deg)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + it.dx + "px," + (it.dy + spread * 0.3) + "px) scale(" + it.sc * 0.6 + ") rotate(" + it.rot + "deg)", opacity: 0 }
        ], { duration: it.dur, easing: "cubic-bezier(.15,.7,.3,1)", fill: "both" });
        a.onfinish = done;
      } else setTimeout(done, it.dur);
    });
  }

  function glYay(text, top) {
    const y = $("glow-yay");
    y.classList.toggle("top", !!top);
    y.textContent = text || GL_WORDS[Math.floor(Math.random() * GL_WORDS.length)];
    y.classList.remove("go");
    void y.offsetWidth;
    y.classList.add("go");
  }

  function glFlash() {
    const s = $("screen-glow");
    s.classList.remove("flash");
    void s.offsetWidth;
    s.classList.add("flash");
  }

  function glBeat(el, id) {
    el.classList.remove("beat");
    void el.offsetWidth;
    el.classList.add("beat");
    const c = glCenter(el);
    glRing(c.x, c.y, glColor(id), c.w * 0.9, 0);
    glRing(c.x, c.y, "#ffffff", c.w * 0.9, 140);
    const b = $("glow-badge");
    b.classList.remove("ping");
    void b.offsetWidth;
    b.classList.add("ping");
  }

  function glSing(el, id) {
    el.classList.add("sing");
    glLoopLater(glNoteMs(id) * 0.9, () => { if (el) el.classList.remove("sing"); });
  }

  function glSay(el, id) {
    if (!glRunning || glEl !== el || el.classList.contains("tapped") || el.classList.contains("leaving")) return;
    resumeCtx();
    glPlay(id, 1);
    glSing(el, id);
    glBeat(el, id);
    glLoopLater(GL_CYCLE_MS, () => glSay(el, id));
  }

  function glGhost() {
    const actor = $("glow-actor");
    const old = actor.firstChild;
    if (!old) return;
    const g = document.createElement("div");
    g.className = "glow-actor ghost";
    g.setAttribute("aria-hidden", "true");
    g.appendChild(old);
    actor.parentNode.insertBefore(g, actor.nextSibling);
    setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 560);
  }

  function glShow(firstDelay) {
    if (!glRunning) return;
    const art = glArt();
    if (glCount >= art.ORDER.length) { glFinale(); return; }
    glClearLoop();
    const id = glNextId();
    const def = art.PALS[id];
    glId = id;
    glCount += 1;
    $("glow-stage").style.setProperty("--c", def.color);
    const actor = $("glow-actor");
    actor.className = "glow-actor in";
    actor.innerHTML = '<div class="gpal" data-note="' + id + '" data-pal="' + def.key + '"><div class="gpal-beat">' + art.svg(id) + "</div></div>";
    const el = actor.firstChild;
    glEl = el;
    const badge = $("glow-badge");
    badge.textContent = (NOTE_BY_ID[id] || {}).name || "";
    badge.classList.remove("off");
    glLoopLater(firstDelay || GL_FIRST_NOTE_MS, () => glSay(el, id));
  }

  function glTap(x, y) {
    if (!glRunning) return;
    resumeCtx();
    if (glFinaleOn) {
      glBurst(x, y, 14, 150);
      glRing(x, y, "#19e3ff", 120, 0);
      return;
    }
    const el = glEl;
    if (!el || el.classList.contains("leaving")) return;
    const id = glId;
    const first = !el.classList.contains("tapped");
    glClearLoop();
    el.classList.remove("sing");
    el.classList.add("tapped");
    void el.offsetWidth;
    glPlay(id, 0.95);
    glSing(el, id);
    const c = glCenter(el);
    glBurst(c.x, c.y, first ? 56 : 28, first ? c.w * 0.95 : c.w * 0.7);
    glBeat(el, id);
    if (first) { glYay(); glFlash(); }
    try { if (navigator.vibrate) navigator.vibrate([25, 30, 40]); } catch (e) { /* ignore */ }
    /* Switch right away: the tapped pal flies off as a ghost while its note keeps ringing;
       the next pal is on stage at once and sings after that note has finished. */
    glGhost();
    glShow(Math.max(GL_FIRST_NOTE_MS, Math.round(glNoteMs(id) * 0.95)));
  }

  function glFinale() {
    const art = glArt();
    glClearLoop();
    glEl = null;
    glId = null;
    glFinaleOn = true;
    $("glow-actor").className = "glow-actor";
    $("glow-actor").innerHTML = "";
    $("glow-badge").classList.add("off");
    $("glow-stage").style.setProperty("--c", "#19e3ff");
    const fin = $("glow-finale");
    fin.innerHTML = art.ORDER.map((id) => '<div class="gpal" data-note="' + id + '"><div class="gpal-beat">' + art.svg(id) + "</div></div>").join("");
    const kids = Array.prototype.slice.call(fin.children);
    glYay("ENCORE!", true);
    glFlash();
    let t = 1300;
    art.ORDER.forEach((id, i) => {
      const kid = kids[i];
      glLater(t, () => {
        kids.forEach((k) => k.classList.remove("spot", "tapped", "sing"));
        resumeCtx();
        kid.classList.add("spot", "tapped");
        glPlay(id, 1);
        kid.classList.add("sing");
        const c = glCenter(kid);
        glBurst(c.x, c.y, 26, c.w * 1.2);
        glRing(c.x, c.y, glColor(id), c.w * 1.1, 0);
      });
      t += Math.min(1700, Math.max(1000, Math.round(glNoteMs(id) * 0.92)));
    });
    glLater(t + 300, () => {
      kids.forEach((k) => { k.classList.remove("spot", "sing"); k.classList.add("tapped"); });
      glYay("BRAVO!", true);
      glFlash();
      const st = $("glow-stage").getBoundingClientRect();
      glBurst(st.width / 2, st.height * 0.55, 80, Math.min(st.width, st.height) * 0.6);
    });
    glLater(t + 3200, () => {
      fin.innerHTML = "";
      glFinaleOn = false;
      glCount = 0;
      glBag = [];
      glShow();
    });
  }

  function glStars() {
    function field(n) {
      let s = [];
      for (let i = 0; i < n; i++) s.push((Math.random() * 100).toFixed(1) + "vw " + (Math.random() * 62).toFixed(1) + "vh 0 0 currentColor");
      return s.join(",");
    }
    $("glow-stars-a").style.boxShadow = field(36);
    $("glow-stars-a").style.color = "#fff";
    $("glow-stars-b").style.boxShadow = field(18);
    $("glow-stars-b").style.color = "#bfe9ff";
  }

  async function startGlow() {
    if (!glArt()) { console.error("Glow Gang art missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    glClearAll();
    glLog = [];
    glRunning = true;
    glFinaleOn = false;
    glBag = [];
    glLast = null;
    glCount = 0;
    $("glow-fx").innerHTML = "";
    $("glow-finale").innerHTML = "";
    if (!$("glow-stage").dataset.ready) { $("glow-stage").dataset.ready = "1"; glStars(); }
    startBeat(BEAT_PLAY);
    showScreen("glow");
    glShow();
  }

  /* After a hold-to-exit the finger is often still down; don't let its release hit a menu card. */
  function guardMenuClicks() {
    const sc = screens.start;
    sc.style.pointerEvents = "none";
    setTimeout(() => { sc.style.pointerEvents = ""; }, 450);
  }

  function exitGlow() {
    if (!glRunning) return;
    guardMenuClicks();
    glRunning = false;
    glFinaleOn = false;
    glClearAll();
    leaveBeat(false);
    stopSound();
    glEl = null;
    glId = null;
    $("glow-actor").className = "glow-actor";
    $("glow-actor").innerHTML = "";
    $("glow-finale").innerHTML = "";
    $("glow-fx").innerHTML = "";
    $("glow-yay").classList.remove("go");
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireGlow() {
    $("mode-glow").addEventListener("click", () => startGlow());
    $("screen-glow").addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#glow-exit")) return;
      e.preventDefault();
      const r = $("glow-stage").getBoundingClientRect();
      glTap(e.clientX - r.left, e.clientY - r.top);
    });
    const btn = $("glow-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitGlow(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "glow") return;
      if (e.key === "Escape") exitGlow();
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn) {
        e.preventDefault();
        const r = $("glow-stage").getBoundingClientRect();
        glTap(r.width / 2, r.height / 2);
      }
    });
  })();

  /* ---------- Cloverhill Tales: storybook elephants (same mode type as Wiggle Pals) ----------
     Seventh mode. Seven original picture-book elephants, one per natural note, one at a time:
     Clementine the baker (C), Captain Odo the sailor (D), Tilly the gardener (E),
     Barnaby the drummer (F), Marguerite the painter (G), Percival the postman (A),
     Delphine the dancer (B). The note rings on its own as each elephant walks in and repeats
     every BK_CYCLE_MS until a tap anywhere sets off a big move + a confetti of petals and stars.
     After all seven, they line up and play the scale C D E F G A B. Only jj's recordings are pitches. */
  const BK_CYCLE_MS = 3400;
  const BK_FIRST_NOTE_MS = 420;
  const BK_HOLD_MS = 2400;
  const BK_RETAP_HOLD_MS = 1700;
  const BK_LEAVE_MS = 440;
  const BK_WORDS = ["Yay!", "Hooray!", "Bravo!", "Well done!", "Wonderful!", "Hurrah!"];

  /* Child cheers (Cloverhill Tales only). Every word the ribbon shows is said aloud by a short
     clip in audio/cheers/<name>.m4a (+ .mp3 fallback). They are TTS made to sound like a child;
     to use real recordings, replace those files with the same names. They play on their own
     voice (never cutting a note), a moment after the note starts, well under the notes. */
  const CHEER_FILES = { "Yay!": "yay", "Hooray!": "hooray", "Bravo!": "bravo", "Well done!": "well-done", "Wonderful!": "wonderful", "Hurrah!": "hurrah", "All together!": "all-together", "The End!": "the-end" };
  const CHEER_GAIN = 0.5;
  const CHEER_DELAY_MS = 180;
  const cheerBufs = {};
  let cheerLoading = null;
  let cheerVoice = null;
  let cheerTimer = 0;
  let cheerLog = [];
  function loadCheers() {
    if (cheerLoading) return cheerLoading;
    cheerLoading = Promise.all(Object.keys(CHEER_FILES).map(async (w) => {
      const f = CHEER_FILES[w];
      try { cheerBufs[f] = await decodeFromUrls(["audio/cheers/" + f + ".m4a", "audio/cheers/" + f + ".mp3"]); } catch (e) { /* the ribbon still shows */ }
    }));
    return cheerLoading;
  }
  function stopCheer() {
    if (cheerTimer) { clearTimeout(cheerTimer); cheerTimer = 0; }
    if (cheerVoice) { try { cheerVoice.stop(); } catch (e) { /* ignore */ } cheerVoice = null; }
  }
  function sayCheer(word) {
    const f = CHEER_FILES[word];
    if (!f || !audioCtx) return;
    stopCheer();
    cheerTimer = setTimeout(() => {
      cheerTimer = 0;
      const buf = cheerBufs[f];
      if (!buf || !bkRunning) return;
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const g = audioCtx.createGain();
        g.gain.value = CHEER_GAIN;
        src.connect(g);
        g.connect(masterGain);
        src.onended = () => { if (cheerVoice === src) cheerVoice = null; };
        src.start(0);
        cheerVoice = src;
        cheerLog.push(f);
      } catch (e) { /* ignore */ }
    }, CHEER_DELAY_MS);
  }
  const PASTEL = ["#e5a8a6", "#efc766", "#a9c18f", "#a8cde0", "#f3d9d2", "#c9b2d6", "#f6ecd5"];
  let bkRunning = false;
  let bkBag = [];
  let bkLast = null;
  let bkEl = null;
  let bkId = null;
  let bkCount = 0;
  let bkFinaleOn = false;
  let bkTimers = [];
  let bkLoop = [];
  let bkLeaveTimer = 0;
  let bkLog = [];

  function bkArt() { return window.BookArt || null; }
  function bkLater(ms, fn) {
    const id = setTimeout(() => { bkTimers = bkTimers.filter((x) => x !== id); fn(); }, ms);
    bkTimers.push(id);
    return id;
  }
  function bkLoopLater(ms, fn) {
    const id = setTimeout(() => { bkLoop = bkLoop.filter((x) => x !== id); fn(); }, ms);
    bkLoop.push(id);
    return id;
  }
  function bkClearLoop() { bkLoop.forEach(clearTimeout); bkLoop = []; }
  function bkClearAll() {
    bkClearLoop();
    bkTimers.forEach(clearTimeout);
    bkTimers = [];
    if (bkLeaveTimer) { clearTimeout(bkLeaveTimer); bkLeaveTimer = 0; }
  }
  function bkColor(id) { const a = bkArt(); return a && a.PALS[id] ? a.PALS[id].color : "#fff"; }
  function bkNoteMs(id) { const b = buffers[id]; return b && b.duration ? Math.round(b.duration * 1000) : 1500; }

  function bkNextId() {
    const art = bkArt();
    if (!bkBag.length) {
      bkBag = art.ORDER.slice();
      for (let i = bkBag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        const t = bkBag[i]; bkBag[i] = bkBag[k]; bkBag[k] = t;
      }
      if (bkBag[bkBag.length - 1] === bkLast && bkBag.length > 1) {
        const t = bkBag[0]; bkBag[0] = bkBag[bkBag.length - 1]; bkBag[bkBag.length - 1] = t;
      }
    }
    const id = bkBag.pop();
    bkLast = id;
    return id;
  }

  /* Play the real recording first (no delay), then lower the beat under it. */
  function bkPlay(id, vol) {
    bkLog.push(id);
    playCardNote(id, vol);
  }

  function bkCenter(el) {
    const st = $("book-stage").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height * 0.5, w: r.width };
  }

  function bkRing(x, y, color, size, delay) {
    const d = document.createElement("div");
    d.className = "ring";
    d.style.setProperty("--pc", color);
    d.style.width = d.style.height = size + "px";
    d.style.left = (x - size / 2) + "px";
    d.style.top = (y - size / 2) + "px";
    $("book-fx").appendChild(d);
    const done = () => { if (d.parentNode) d.parentNode.removeChild(d); };
    if (d.animate) {
      const a = d.animate([{ transform: "scale(0.25)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }],
        { duration: 900, delay: delay || 0, easing: "cubic-bezier(.1,.6,.3,1)", fill: "both" });
      a.onfinish = done;
    } else setTimeout(done, 900);
  }

  function bkBurst(x, y, count, spread) {
    const kinds = ["r", "s", "l", "h", "r", "s", "l"];
    const frag = document.createDocumentFragment();
    const items = [];
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "p " + kinds[i % kinds.length];
      s.style.setProperty("--pc", PASTEL[i % PASTEL.length]);
      const sz = Math.round(rand(10, 28));
      s.style.setProperty("--s", sz + "px");
      s.style.left = (x - sz / 2) + "px";
      s.style.top = (y - sz / 2) + "px";
      frag.appendChild(s);
      const ang = (i / count) * Math.PI * 2 + rand(-0.25, 0.25);
      const dist = rand(0.45, 1) * spread;
      items.push({ el: s, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * 0.9 - spread * 0.15, rot: rand(-400, 400), sc: rand(0.8, 1.6), dur: rand(800, 1400) });
    }
    $("book-fx").appendChild(frag);
    items.forEach((it) => {
      const done = () => { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); };
      if (it.el.animate) {
        const a = it.el.animate([
          { transform: "translate(0,0) scale(0.2) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + it.dx * 0.8 + "px," + it.dy * 0.8 + "px) scale(" + it.sc + ") rotate(" + it.rot * 0.7 + "deg)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + it.dx + "px," + (it.dy + spread * 0.3) + "px) scale(" + it.sc * 0.6 + ") rotate(" + it.rot + "deg)", opacity: 0 }
        ], { duration: it.dur, easing: "cubic-bezier(.15,.7,.3,1)", fill: "both" });
        a.onfinish = done;
      } else setTimeout(done, it.dur);
    });
  }

  function bkYay(text, top) {
    const y = $("book-yay");
    y.classList.toggle("top", !!top);
    y.textContent = text || BK_WORDS[Math.floor(Math.random() * BK_WORDS.length)];
    y.classList.remove("go");
    void y.offsetWidth;
    y.classList.add("go");
    sayCheer(y.textContent);
  }

  function bkFlash() {
    const s = $("screen-book");
    s.classList.remove("flash");
    void s.offsetWidth;
    s.classList.add("flash");
  }

  function bkBeat(el, id) {
    el.classList.remove("beat");
    void el.offsetWidth;
    el.classList.add("beat");
    const c = bkCenter(el);
    bkRing(c.x, c.y, bkColor(id), c.w * 0.9, 0);
    bkRing(c.x, c.y, "#f6ecd5", c.w * 0.9, 140);
    const b = $("book-badge");
    b.classList.remove("ping");
    void b.offsetWidth;
    b.classList.add("ping");
  }

  function bkSing(el, id) {
    el.classList.add("sing");
    bkLoopLater(bkNoteMs(id) * 0.9, () => { if (el) el.classList.remove("sing"); });
  }

  function bkSay(el, id) {
    if (!bkRunning || bkEl !== el || el.classList.contains("tapped") || el.classList.contains("leaving")) return;
    resumeCtx();
    bkPlay(id, 1);
    bkSing(el, id);
    bkBeat(el, id);
    bkLoopLater(BK_CYCLE_MS, () => bkSay(el, id));
  }

  function bkGhost() {
    const actor = $("book-actor");
    const old = actor.firstChild;
    if (!old) return;
    const g = document.createElement("div");
    g.className = "book-actor ghost";
    g.setAttribute("aria-hidden", "true");
    g.appendChild(old);
    actor.parentNode.insertBefore(g, actor.nextSibling);
    setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 560);
  }

  function bkShow(firstDelay) {
    if (!bkRunning) return;
    const art = bkArt();
    if (bkCount >= art.ORDER.length) { bkFinale(); return; }
    bkClearLoop();
    const id = bkNextId();
    const def = art.PALS[id];
    bkId = id;
    bkCount += 1;
    $("book-stage").style.setProperty("--c", def.color);
    const actor = $("book-actor");
    actor.className = "book-actor in" + (bkCount % 2 ? "" : " r");
    actor.innerHTML = '<div class="bpal" data-note="' + id + '" data-pal="' + def.key + '"><div class="bpal-beat">' + art.svg(id) + "</div></div>";
    const el = actor.firstChild;
    bkEl = el;
    const badge = $("book-badge");
    badge.textContent = (NOTE_BY_ID[id] || {}).name || "";
    badge.classList.remove("off");
    bkLoopLater(firstDelay || BK_FIRST_NOTE_MS, () => bkSay(el, id));
  }

  function bkTap(x, y) {
    if (!bkRunning) return;
    resumeCtx();
    if (bkFinaleOn) {
      bkBurst(x, y, 14, 150);
      bkRing(x, y, "#efc766", 120, 0);
      return;
    }
    const el = bkEl;
    if (!el || el.classList.contains("leaving")) return;
    const id = bkId;
    const first = !el.classList.contains("tapped");
    bkClearLoop();
    el.classList.remove("sing");
    el.classList.add("tapped");
    void el.offsetWidth;
    bkPlay(id, 0.95);
    bkSing(el, id);
    const c = bkCenter(el);
    bkBurst(c.x, c.y, first ? 56 : 28, first ? c.w * 0.95 : c.w * 0.7);
    bkBeat(el, id);
    if (first) { bkYay(); bkFlash(); }
    try { if (navigator.vibrate) navigator.vibrate([25, 30, 40]); } catch (e) { /* ignore */ }
    /* Switch right away: the tapped pal flies off as a ghost while its note keeps ringing;
       the next pal is on stage at once and sings after that note has finished. */
    bkGhost();
    bkShow(Math.max(BK_FIRST_NOTE_MS, Math.round(bkNoteMs(id) * 0.95)));
  }

  function bkFinale() {
    const art = bkArt();
    bkClearLoop();
    bkEl = null;
    bkId = null;
    bkFinaleOn = true;
    $("book-actor").className = "book-actor";
    $("book-actor").innerHTML = "";
    $("book-badge").classList.add("off");
    $("book-stage").style.setProperty("--c", "#a8cde0");
    const fin = $("book-finale");
    fin.innerHTML = art.ORDER.map((id) => '<div class="bpal" data-note="' + id + '"><div class="bpal-beat">' + art.svg(id) + "</div></div>").join("");
    const kids = Array.prototype.slice.call(fin.children);
    bkYay("All together!", true);
    bkFlash();
    let t = 1300;
    art.ORDER.forEach((id, i) => {
      const kid = kids[i];
      bkLater(t, () => {
        kids.forEach((k) => k.classList.remove("spot", "tapped", "sing"));
        resumeCtx();
        kid.classList.add("spot", "tapped");
        bkPlay(id, 1);
        kid.classList.add("sing");
        const c = bkCenter(kid);
        bkBurst(c.x, c.y, 26, c.w * 1.2);
        bkRing(c.x, c.y, bkColor(id), c.w * 1.1, 0);
      });
      t += Math.min(1700, Math.max(1000, Math.round(bkNoteMs(id) * 0.92)));
    });
    bkLater(t + 300, () => {
      kids.forEach((k) => { k.classList.remove("spot", "sing"); k.classList.add("tapped"); });
      bkYay("The End!", true);
      bkFlash();
      const st = $("book-stage").getBoundingClientRect();
      bkBurst(st.width / 2, st.height * 0.55, 80, Math.min(st.width, st.height) * 0.6);
    });
    bkLater(t + 3200, () => {
      fin.innerHTML = "";
      bkFinaleOn = false;
      bkCount = 0;
      bkBag = [];
      bkShow();
    });
  }

  function bkScene() {
    const st = $("book-stage").getBoundingClientRect();
    const art = bkArt();
    if (!art || st.width < 10) return;
    if (!$("book-balloon").firstChild) {
      $("book-balloon").innerHTML = art.balloon();
      $("book-cloud-a").innerHTML = art.cloud();
      $("book-cloud-b").innerHTML = art.cloud();
    }
    $("book-scene").innerHTML = art.scene(Math.round(st.width), Math.round(st.height));
  }

  async function startBook() {
    if (!bkArt()) { console.error("Cloverhill Tales art missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadCheers()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    bkClearAll();
    bkLog = [];
    cheerLog = [];
    bkRunning = true;
    bkFinaleOn = false;
    bkBag = [];
    bkLast = null;
    bkCount = 0;
    $("book-fx").innerHTML = "";
    $("book-finale").innerHTML = "";
    startBeat(BEAT_PLAY);
    showScreen("book");
    bkScene();
    bkShow();
  }

  function exitBook() {
    if (!bkRunning) return;
    guardMenuClicks();
    bkRunning = false;
    bkFinaleOn = false;
    bkClearAll();
    leaveBeat(false);
    stopCheer();
    stopSound();
    bkEl = null;
    bkId = null;
    $("book-actor").className = "book-actor";
    $("book-actor").innerHTML = "";
    $("book-finale").innerHTML = "";
    $("book-fx").innerHTML = "";
    $("book-yay").classList.remove("go");
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireBook() {
    window.addEventListener("resize", () => { if (bkRunning) bkScene(); });
    window.addEventListener("orientationchange", () => { setTimeout(() => { if (bkRunning) bkScene(); }, 250); });
    $("mode-book").addEventListener("click", () => startBook());
    $("screen-book").addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#book-exit")) return;
      e.preventDefault();
      const r = $("book-stage").getBoundingClientRect();
      bkTap(e.clientX - r.left, e.clientY - r.top);
    });
    const btn = $("book-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitBook(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "book") return;
      if (e.key === "Escape") exitBook();
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn) {
        e.preventDefault();
        const r = $("book-stage").getBoundingClientRect();
        bkTap(r.width / 2, r.height / 2);
      }
    });
  })();


  /* ---------- Kira Kira Crew: anime heroes (same mode type as Glow Gang / Wiggle Pals) ----------
     Eighth mode. Seven original chibi anime heroes, one per natural note, one at a time:
     Hibana (C), Kazeo (D), Nekomi (E), Haruba (F), Tatsumi (G), Utako (A), Kirabo (B).
     Each hero zooms in on speed lines and sings its note every AN_CYCLE_MS until a tap anywhere:
     impact frame + screen shake + transformation flash + sparkle burst, and the next hero is
     on stage at once. After all seven they line up and play C D E F G A B.
     Only jj's recordings are pitches; no voices. */
  const AN_CYCLE_MS = 3400;
  const AN_FIRST_NOTE_MS = 420;
  const AN_HOLD_MS = 2400;
  const AN_RETAP_HOLD_MS = 1700;
  const AN_LEAVE_MS = 440;
  const AN_WORDS = ["SUGOI!", "YATTA!", "KIRA!", "WOW!", "AMAZING!", "YAY!"];
  const AN_COLORS = ["#ff3b5c", "#ffd23f", "#2fa8ff", "#ff4fd8", "#33d17a", "#ffffff", "#9b6bff", "#ff8a1f"];

  let anRunning = false;
  let anBag = [];
  let anLast = null;
  let anEl = null;
  let anId = null;
  let anCount = 0;
  let anFinaleOn = false;
  let anTimers = [];
  let anLoop = [];
  let anLeaveTimer = 0;
  let anLog = [];

  function anArt() { return window.AnimeArt || null; }
  function anLater(ms, fn) {
    const id = setTimeout(() => { anTimers = anTimers.filter((x) => x !== id); fn(); }, ms);
    anTimers.push(id);
    return id;
  }
  function anLoopLater(ms, fn) {
    const id = setTimeout(() => { anLoop = anLoop.filter((x) => x !== id); fn(); }, ms);
    anLoop.push(id);
    return id;
  }
  function anClearLoop() { anLoop.forEach(clearTimeout); anLoop = []; }
  function anClearAll() {
    anClearLoop();
    anTimers.forEach(clearTimeout);
    anTimers = [];
    if (anLeaveTimer) { clearTimeout(anLeaveTimer); anLeaveTimer = 0; }
  }
  function anColor(id) { const a = anArt(); return a && a.PALS[id] ? a.PALS[id].color : "#fff"; }
  function anNoteMs(id) { const b = buffers[id]; return b && b.duration ? Math.round(b.duration * 1000) : 1500; }

  function anNextId() {
    const art = anArt();
    if (!anBag.length) {
      anBag = art.ORDER.slice();
      for (let i = anBag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        const t = anBag[i]; anBag[i] = anBag[k]; anBag[k] = t;
      }
      if (anBag[anBag.length - 1] === anLast && anBag.length > 1) {
        const t = anBag[0]; anBag[0] = anBag[anBag.length - 1]; anBag[anBag.length - 1] = t;
      }
    }
    const id = anBag.pop();
    anLast = id;
    return id;
  }

  /* Play the real recording first (no delay), then lower the beat under it. */
  function anPlay(id, vol) {
    anLog.push(id);
    playCardNote(id, vol);
  }

  function anCenter(el) {
    const st = $("anime-stage").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height * 0.5, w: r.width };
  }

  function anRing(x, y, color, size, delay) {
    const d = document.createElement("div");
    d.className = "ring";
    d.style.setProperty("--pc", color);
    d.style.width = d.style.height = size + "px";
    d.style.left = (x - size / 2) + "px";
    d.style.top = (y - size / 2) + "px";
    $("anime-fx").appendChild(d);
    const done = () => { if (d.parentNode) d.parentNode.removeChild(d); };
    if (d.animate) {
      const a = d.animate([{ transform: "scale(0.25)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }],
        { duration: 900, delay: delay || 0, easing: "cubic-bezier(.1,.6,.3,1)", fill: "both" });
      a.onfinish = done;
    } else setTimeout(done, 900);
  }

  function anBurst(x, y, count, spread) {
    const kinds = ["s", "st", "r", "h", "s", "l", "st"];
    const frag = document.createDocumentFragment();
    const items = [];
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "p " + kinds[i % kinds.length];
      s.style.setProperty("--pc", AN_COLORS[i % AN_COLORS.length]);
      const sz = Math.round(rand(10, 28));
      s.style.setProperty("--s", sz + "px");
      s.style.left = (x - sz / 2) + "px";
      s.style.top = (y - sz / 2) + "px";
      frag.appendChild(s);
      const ang = (i / count) * Math.PI * 2 + rand(-0.25, 0.25);
      const dist = rand(0.45, 1) * spread;
      items.push({ el: s, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * 0.9 - spread * 0.15, rot: rand(-400, 400), sc: rand(0.8, 1.6), dur: rand(800, 1400) });
    }
    $("anime-fx").appendChild(frag);
    items.forEach((it) => {
      const done = () => { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); };
      if (it.el.animate) {
        const a = it.el.animate([
          { transform: "translate(0,0) scale(0.2) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + it.dx * 0.8 + "px," + it.dy * 0.8 + "px) scale(" + it.sc + ") rotate(" + it.rot * 0.7 + "deg)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + it.dx + "px," + (it.dy + spread * 0.3) + "px) scale(" + it.sc * 0.6 + ") rotate(" + it.rot + "deg)", opacity: 0 }
        ], { duration: it.dur, easing: "cubic-bezier(.15,.7,.3,1)", fill: "both" });
        a.onfinish = done;
      } else setTimeout(done, it.dur);
    });
  }

  function anYay(text, top) {
    const y = $("anime-yay");
    y.classList.toggle("top", !!top);
    y.textContent = text || AN_WORDS[Math.floor(Math.random() * AN_WORDS.length)];
    y.classList.remove("go");
    void y.offsetWidth;
    y.classList.add("go");
  }

  function anFlash() {
    const s = $("screen-anime");
    s.classList.remove("flash");
    void s.offsetWidth;
    s.classList.add("flash");
  }

  /* Impact frame: a split-second black/white speed-line frame, then a short screen shake. */
  function anImpact() {
    const st = $("anime-stage");
    const im = $("anime-impact");
    im.classList.remove("go");
    st.classList.remove("shake");
    void st.offsetWidth;
    im.classList.add("go");
    st.classList.add("shake");
  }

  function anBeat(el, id) {
    el.classList.remove("beat");
    void el.offsetWidth;
    el.classList.add("beat");
    const c = anCenter(el);
    anRing(c.x, c.y, anColor(id), c.w * 0.9, 0);
    anRing(c.x, c.y, "#ffffff", c.w * 0.9, 140);
    const b = $("anime-badge");
    b.classList.remove("ping");
    void b.offsetWidth;
    b.classList.add("ping");
  }

  function anSing(el, id) {
    el.classList.add("sing");
    anLoopLater(anNoteMs(id) * 0.9, () => { if (el) el.classList.remove("sing"); });
  }

  function anSay(el, id) {
    if (!anRunning || anEl !== el || el.classList.contains("tapped") || el.classList.contains("leaving")) return;
    resumeCtx();
    anPlay(id, 1);
    anSing(el, id);
    anBeat(el, id);
    anLoopLater(AN_CYCLE_MS, () => anSay(el, id));
  }

  function anGhost() {
    const actor = $("anime-actor");
    const old = actor.firstChild;
    if (!old) return;
    const g = document.createElement("div");
    g.className = "anime-actor ghost";
    g.setAttribute("aria-hidden", "true");
    g.appendChild(old);
    actor.parentNode.insertBefore(g, actor.nextSibling);
    setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 560);
  }

  function anShow(firstDelay) {
    if (!anRunning) return;
    const art = anArt();
    if (anCount >= art.ORDER.length) { anFinale(); return; }
    anClearLoop();
    const id = anNextId();
    const def = art.PALS[id];
    anId = id;
    anCount += 1;
    $("anime-stage").style.setProperty("--c", def.color);
    const actor = $("anime-actor");
    actor.className = "anime-actor in" + (anCount % 2 ? "" : " r");
    actor.innerHTML = '<div class="apal" data-note="' + id + '" data-pal="' + def.key + '"><div class="apal-beat">' + art.svg(id) + "</div></div>";
    const el = actor.firstChild;
    anEl = el;
    const badge = $("anime-badge");
    badge.textContent = (NOTE_BY_ID[id] || {}).name || "";
    badge.classList.remove("off");
    anLoopLater(firstDelay || AN_FIRST_NOTE_MS, () => anSay(el, id));
  }

  function anTap(x, y) {
    if (!anRunning) return;
    resumeCtx();
    if (anFinaleOn) {
      anBurst(x, y, 14, 150);
      anRing(x, y, "#ffd23f", 120, 0);
      return;
    }
    const el = anEl;
    if (!el || el.classList.contains("leaving")) return;
    const id = anId;
    const first = !el.classList.contains("tapped");
    anClearLoop();
    el.classList.remove("sing");
    el.classList.add("tapped");
    void el.offsetWidth;
    anPlay(id, 0.95);
    anSing(el, id);
    const c = anCenter(el);
    anBurst(c.x, c.y, first ? 56 : 28, first ? c.w * 0.95 : c.w * 0.7);
    anBeat(el, id);
    if (first) { anYay(); anFlash(); anImpact(); }
    try { if (navigator.vibrate) navigator.vibrate([25, 30, 40]); } catch (e) { /* ignore */ }
    /* Switch right away: the tapped pal flies off as a ghost while its note keeps ringing;
       the next pal is on stage at once and sings after that note has finished. */
    anGhost();
    anShow(Math.max(AN_FIRST_NOTE_MS, Math.round(anNoteMs(id) * 0.95)));
  }

  function anFinale() {
    const art = anArt();
    anClearLoop();
    anEl = null;
    anId = null;
    anFinaleOn = true;
    $("anime-actor").className = "anime-actor";
    $("anime-actor").innerHTML = "";
    $("anime-badge").classList.add("off");
    $("anime-stage").style.setProperty("--c", "#ff4fd8");
    const fin = $("anime-finale");
    fin.innerHTML = art.ORDER.map((id) => '<div class="apal" data-note="' + id + '"><div class="apal-beat">' + art.svg(id) + "</div></div>").join("");
    const kids = Array.prototype.slice.call(fin.children);
    anYay("KIRA KIRA!", true);
    anFlash();
    let t = 1300;
    art.ORDER.forEach((id, i) => {
      const kid = kids[i];
      anLater(t, () => {
        kids.forEach((k) => k.classList.remove("spot", "tapped", "sing"));
        resumeCtx();
        kid.classList.add("spot", "tapped");
        anPlay(id, 1);
        kid.classList.add("sing");
        const c = anCenter(kid);
        anBurst(c.x, c.y, 26, c.w * 1.2);
        anRing(c.x, c.y, anColor(id), c.w * 1.1, 0);
      });
      t += Math.min(1700, Math.max(1000, Math.round(anNoteMs(id) * 0.92)));
    });
    anLater(t + 300, () => {
      kids.forEach((k) => { k.classList.remove("spot", "sing"); k.classList.add("tapped"); });
      anYay("BRAVO!", true);
      anFlash();
      const st = $("anime-stage").getBoundingClientRect();
      anBurst(st.width / 2, st.height * 0.55, 80, Math.min(st.width, st.height) * 0.6);
    });
    anLater(t + 3200, () => {
      fin.innerHTML = "";
      anFinaleOn = false;
      anCount = 0;
      anBag = [];
      anShow();
    });
  }

  function anScene() {
    const st = $("anime-stage");
    if (st.dataset.ready) return;
    st.dataset.ready = "1";
    function field(n, h) {
      const out = [];
      for (let i = 0; i < n; i++) out.push((Math.random() * 100).toFixed(1) + "vw " + (Math.random() * h).toFixed(1) + "vh 0 0 currentColor");
      return out.join(",");
    }
    $("anime-stars-a").style.boxShadow = field(40, 60);
    $("anime-stars-b").style.boxShadow = field(20, 55);
    let petals = "";
    for (let i = 0; i < 14; i++) {
      petals += '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;--d:" + (5 + Math.random() * 5).toFixed(1) + "s;--dl:-" + (Math.random() * 9).toFixed(1) +
        "s;--sw:" + Math.round(rand(-60, 60)) + "px;--s:" + (0.7 + Math.random() * 0.7).toFixed(2) + '"></i>';
    }
    $("anime-petals").innerHTML = petals;
  }

  async function startAnime() {
    if (!anArt()) { console.error("Kira Kira Crew art missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    anClearAll();
    anLog = [];
    anRunning = true;
    anFinaleOn = false;
    anBag = [];
    anLast = null;
    anCount = 0;
    $("anime-fx").innerHTML = "";
    $("anime-finale").innerHTML = "";
    startBeat(BEAT_PLAY);
    showScreen("anime");
    anScene();
    anShow();
  }

  function exitAnime() {
    if (!anRunning) return;
    guardMenuClicks();
    anRunning = false;
    anFinaleOn = false;
    anClearAll();
    leaveBeat(false);
    stopSound();
    anEl = null;
    anId = null;
    $("anime-actor").className = "anime-actor";
    $("anime-actor").innerHTML = "";
    $("anime-finale").innerHTML = "";
    $("anime-fx").innerHTML = "";
    $("anime-yay").classList.remove("go");
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireAnime() {
    $("mode-anime").addEventListener("click", () => startAnime());
    $("screen-anime").addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#anime-exit")) return;
      e.preventDefault();
      const r = $("anime-stage").getBoundingClientRect();
      anTap(e.clientX - r.left, e.clientY - r.top);
    });
    const btn = $("anime-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitAnime(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "anime") return;
      if (e.key === "Escape") exitAnime();
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn) {
        e.preventDefault();
        const r = $("anime-stage").getBoundingClientRect();
        anTap(r.width / 2, r.height / 2);
      }
    });
  })();



  /* ---------- Pip's Paper Parade: an interactive cut-paper puppet movie ----------
     Ninth mode (expanded to 27 interactive pages + opening + finale = 29 panels).
     Keeps all 7 original pages intact, plus 20 brand-new animal & harmony pages covering
     all 12 chromatic notes (jj's real C4..B4 recordings through a shared DynamicsCompressorNode),
     8 multi-animal chord/harmony ensemble pages, tappable secondary props, compact 27-page
     navigation, and Clover's Peek-a-Boo Meadow voice (en-US-AnaNeural) with speechSynthesis fallback. */
  const MV_SCENES = [
    /* Original 7 pages (kept 100% intact) */
    { id: "C4",  hero: "bear",      set: "cave",   ask: "c-ask",   say: "c-bear",      sky: "day",      hx: "31%", hb: "0%",  hw: "38%", chord: ["C4", "E4", "G4"],             chordLabel: "C Major · C–E–G (1–3–5)" },
    { id: "D4",  hero: "duck",      set: "pond",   ask: "d-ask",   say: "d-duck",      sky: "day",      hx: "33%", hb: "4%",  hw: "34%", chord: ["D4", "F4", "A4"],             chordLabel: "D Minor · D–F–A (1–♭3–5)" },
    { id: "E4",  hero: "owl",       set: "tree",   ask: "e-ask",   say: "e-owl",       sky: "day",      hx: "38%", hb: "22%", hw: "25%", chord: ["E4", "G4", "B4"],             chordLabel: "E Minor · E–G–B (1–♭3–5)" },
    { id: "F4",  hero: "butterfly", set: "flower", ask: "f-ask",   say: "f-butterfly", sky: "gold",     hx: "33%", hb: "58%", hw: "34%", chord: ["F4", "A4", "C4"],             chordLabel: "F Major · F–A–C (1–3–5)" },
    { id: "G4",  hero: "mouse",     set: "house",   ask: "g-ask",   say: "g-mouse",     sky: "gold",     hx: "36%", hb: "0%",  hw: "28%", chord: ["G4", "B4", "D4"],             chordLabel: "G Major · G–B–D (1–3–5)" },
    { id: "A4",  hero: "whale",     set: "sea",    ask: "a-ask",   say: "a-whale",     sky: "dusk",     hx: "20%", hb: "6%",  hw: "58%", chord: ["A4", "C4", "E4"],             chordLabel: "A Minor · A–C–E (1–♭3–5)" },
    { id: "B4",  hero: "star",      set: "sky",    ask: "b-ask",   say: "b-star",      sky: "night",    hx: "33%", hb: "58%", hw: "34%", chord: ["G4", "B4", "D4", "F4"],       chordLabel: "G7 · G–B–D–F (1–3–5–♭7)" },

    /* 20 Brand-New Pages (Pages 8–27): all 12 chromatic notes, 30+ new animals, 8 harmony ensembles */
    { id: "Cs4", hero: "octopus",         set: "shell",        ask: "p08-ask", say: "p08-say", sky: "coral",    hx: "31%", hb: "16%", hw: "38%", chord: ["Cs4", "F4", "Gs4"],           chordLabel: "D♭ Major · D♭–F–A♭ (1–3–5)" },
    { id: "Ds4", hero: "redpanda",        set: "bamboo",       ask: "p09-ask", say: "p09-say", sky: "bamboo",   hx: "32%", hb: "14%", hw: "36%", chord: ["Ds4", "G4", "As4"],           chordLabel: "E♭ Major · E♭–G–B♭ (1–3–5)" },
    { id: "C4",  hero: "trio_birds",      set: "bananaleaf",   ask: "p10-ask", say: "p10-say", sky: "tropics",  hx: "18%", hb: "18%", hw: "64%", chord: ["C4", "E4", "G4"],             chordLabel: "C Major · C–E–G (1–3–5)",      isHarmony: true },
    { id: "Fs4", hero: "narwhal",         set: "iceberg",      ask: "p11-ask", say: "p11-say", sky: "arctic",   hx: "27%", hb: "12%", hw: "46%", chord: ["Fs4", "As4", "Cs4"],          chordLabel: "G♭ Major · G♭–B♭–D♭ (1–3–5)" },
    { id: "Gs4", hero: "chameleon",       set: "cactus",       ask: "p12-ask", say: "p12-say", sky: "desert",   hx: "31%", hb: "24%", hw: "38%", chord: ["Gs4", "C4", "Ds4"],           chordLabel: "A♭ Major · A♭–C–E♭ (1–3–5)" },
    { id: "A4",  hero: "trio_arctic",     set: "snowdrift",    ask: "p13-ask", say: "p13-say", sky: "arctic",   hx: "18%", hb: "16%", hw: "64%", chord: ["A4", "C4", "E4"],             chordLabel: "A Minor · A–C–E (1–♭3–5)",     isHarmony: true },
    { id: "As4", hero: "capybara",        set: "lilypad",      ask: "p14-ask", say: "p14-say", sky: "day",      hx: "30%", hb: "14%", hw: "40%", chord: ["As4", "D4", "F4"],            chordLabel: "B♭ Major · B♭–D–F (1–3–5)" },
    { id: "C4",  hero: "hedgehog",        set: "umbrella",     ask: "p15-ask", say: "p15-say", sky: "rain",     hx: "32%", hb: "6%",  hw: "36%", chord: ["C4", "E4", "G4"],             chordLabel: "C Major · C–E–G (1–3–5)" },
    { id: "F4",  hero: "quartet_birds",   set: "lantern",      ask: "p16-ask", say: "p16-say", sky: "gold",     hx: "14%", hb: "22%", hw: "72%", chord: ["F4", "A4", "C4", "E4"],       chordLabel: "F Maj7 · F–A–C–E (1–3–5–7)",   isHarmony: true },
    { id: "D4",  hero: "alpaca",          set: "canyon",       ask: "p17-ask", say: "p17-say", sky: "desert",   hx: "32%", hb: "10%", hw: "36%", chord: ["D4", "F4", "A4"],             chordLabel: "D Minor · D–F–A (1–♭3–5)" },
    { id: "E4",  hero: "sloth",           set: "vines",        ask: "p18-ask", say: "p18-say", sky: "tropics",  hx: "31%", hb: "34%", hw: "38%", chord: ["E4", "G4", "B4"],             chordLabel: "E Minor · E–G–B (1–♭3–5)" },
    { id: "Ds4", hero: "trio_oz",         set: "hollowlog",    ask: "p19-ask", say: "p19-say", sky: "bamboo",   hx: "18%", hb: "16%", hw: "64%", chord: ["Ds4", "G4", "As4"],           chordLabel: "E♭ Major · E♭–G–B♭ (1–3–5)",   isHarmony: true },
    { id: "F4",  hero: "snowyowl",        set: "snowpine",     ask: "p20-ask", say: "p20-say", sky: "arctic",   hx: "32%", hb: "26%", hw: "36%", chord: ["F4", "A4", "C4"],             chordLabel: "F Major · F–A–C (1–3–5)" },
    { id: "G4",  hero: "pangolin",        set: "toadstool",    ask: "p21-ask", say: "p21-say", sky: "gold",     hx: "30%", hb: "8%",  hw: "40%", chord: ["G4", "B4", "D4"],             chordLabel: "G Major · G–B–D (1–3–5)" },
    { id: "G4",  hero: "quartet_savanna", set: "chest",        ask: "p22-ask", say: "p22-say", sky: "dusk",     hx: "14%", hb: "22%", hw: "72%", chord: ["G4", "B4", "D4", "F4"],       chordLabel: "G7 · G–B–D–F (1–3–5–♭7)",      isHarmony: true },
    { id: "A4",  hero: "fox",             set: "bridge",       ask: "p23-ask", say: "p23-say", sky: "dusk",     hx: "32%", hb: "12%", hw: "36%", chord: ["A4", "C4", "E4"],             chordLabel: "A Minor · A–C–E (1–♭3–5)" },
    { id: "D4",  hero: "trio_pond",       set: "sunflower",    ask: "p24-ask", say: "p24-say", sky: "rain",     hx: "18%", hb: "22%", hw: "64%", chord: ["D4", "F4", "A4"],             chordLabel: "D Minor · D–F–A (1–♭3–5)",     isHarmony: true },
    { id: "B4",  hero: "monarch",         set: "rainbowcloud", ask: "p25-ask", say: "p25-say", sky: "cloud",    hx: "31%", hb: "26%", hw: "38%", chord: ["G4", "B4", "D4", "F4"],       chordLabel: "G7 · G–B–D–F (1–3–5–♭7)" },
    { id: "Cs4", hero: "trio_night",      set: "fireflyjar",   ask: "p26-ask", say: "p26-say", sky: "twilight", hx: "18%", hb: "20%", hw: "64%", chord: ["Cs4", "F4", "Gs4"],           chordLabel: "D♭ Major · D♭–F–A♭ (1–3–5)",   isHarmony: true },
    { id: "As4", hero: "quartet_sea",     set: "curtain",      ask: "p27-ask", say: "p27-say", sky: "night",    hx: "13%", hb: "18%", hw: "74%", chord: ["As4", "D4", "F4", "A4"],      chordLabel: "B♭ Maj7 · B♭–D–F–A (1–3–5–7)", isHarmony: true }
  ];
  const MV_LINES = {
    "open-1": "Hi! I'm Pip!", "open-2": "Let's find our music friends!",
    "c-ask": "Who's in the cave? Tap!", "c-bear": "Boo! I am Bear!",
    "d-ask": "What's in the pond? Tap!", "d-duck": "Quack! Hello!",
    "e-ask": "Who's in the tree? Tap!", "e-owl": "Hoo, hoo! I am Owl!",
    "f-ask": "Tap the big flower!", "f-butterfly": "Flutter, flutter! Hi!",
    "g-ask": "Knock on the door! Tap!", "g-mouse": "Squeak! Hi, Pip!",
    "a-ask": "What's in the sea? Tap!", "a-whale": "Splash! I am Whale!",
    "b-ask": "Tap the little star!", "b-star": "Twinkle! I am Star!",
    "p08-ask": "What's in the seashell? Tap!", "p08-say": "Wiggle, wiggle! I am Octopus!",
    "p09-ask": "Who's in the bamboo? Tap!", "p09-say": "Peek-a-boo! I am Red Panda!",
    "p10-ask": "Three birds are hiding in the leaves! Tap!", "p10-say": "Squawk, chirp, sing! That's a sunny C major chord!",
    "p11-ask": "Who's behind the iceberg? Tap!", "p11-say": "Splash! I am Narwhal with my shiny horn!",
    "p12-ask": "Who's hiding by the cactus? Tap!", "p12-say": "Ta-da! I am Chameleon!",
    "p13-ask": "Who's under the snowdrift? Tap!", "p13-say": "Whee! Otter, Penguin, and Seal sing a gentle A minor chord!",
    "p14-ask": "Who's under the lily pad? Tap!", "p14-say": "Hello, friend! I am Capybara!",
    "p15-ask": "Who's under the umbrella? Tap!", "p15-say": "Sniff, sniff! I am Hedgehog!",
    "p16-ask": "Who's glowing by the lantern? Tap!", "p16-say": "Ooh! Four fancy birds sing a dreamy F major seven chord!",
    "p17-ask": "Who's behind the canyon rock? Tap!", "p17-say": "Hum, hum! I am fluffy Alpaca!",
    "p18-ask": "Who's napping in the vines? Tap!", "p18-say": "Yawn... hi, Pip! I am Sloth!",
    "p19-ask": "Who's peeking from the hollow log? Tap!", "p19-say": "G'day! Koala, Kangaroo, and Wombat sing E flat major!",
    "p20-ask": "Who's in the snowy pine? Tap!", "p20-say": "Whoo! I am Snowy Owl!",
    "p21-ask": "Who's curled by the mushroom? Tap!", "p21-say": "Roll, roll! I am Pangolin!",
    "p22-ask": "Who's behind the golden chest? Tap!", "p22-say": "Trumpet and roar! Four big friends play a jazzy G seven chord!",
    "p23-ask": "Who's under the mossy bridge? Tap!", "p23-say": "Yip, yip! I am clever Fox!",
    "p24-ask": "Who's hiding in the sunflowers? Tap!", "p24-say": "Ribbit and buzz! A cozy D minor chord!",
    "p25-ask": "Who's behind the rainbow cloud? Tap!", "p25-say": "Soar up high! I am Monarch!",
    "p26-ask": "What's twinkling in the jar? Tap!", "p26-say": "Glow and chirp! A sparkling D flat major chord!",
    "p27-ask": "Pull back the curtain for the grand choir! Tap!", "p27-say": "Hooray! Everyone sings together in lush B flat major seven!",
    "end-1": "We found everyone!", "end-2": "Let's sing!", "end-3": "Good night!"
  };
  const MV_PANELS = MV_SCENES.length + 2;
  const MV_PAN_MS = 950;
  const MV_REVEAL_MS = 640;
  const MV_TELL_PAUSE_MS = 450;
  const MV_GAP_MS = 240;
  const MV_IDLE_MS = 9000;
  const MV_SCALE_MS = 560;
  const MV_VOICE_GAIN = 0.85;
  const MV_MAX_VISIBLE_CARS = 6;
  const BEAT_MOVIE = { level: 0.13, duck: 0.04 };

  const mvVoices = {};
  let mvLoading = null;
  let mvBus = null;
  let mvChordVoices = [];
  let mvRunning = false;
  let mvStep = -1;          /* -1 opening, 0..26 scenes, 27 ending */
  let mvWaiting = false;    /* waiting for the scene's tap */
  let mvRevealing = false;  /* friend found, about to pan on */
  let mvEnded = false;
  let mvFound = [];         /* array of scene indices found */
  let mvLog = [];
  let mvSaid = [];
  let mvQueue = [];
  let mvSpeaking = null;
  let mvNoteUntil = 0;
  let mvPumpTimer = 0;
  let mvTimers = [];
  let mvIdleTimer = 0;
  let mvLastLine = "open-1";
  let mvTellStep = -1;     /* scene whose reveal line is being told while still on that page (-1 = none) */
  let mvW = 0;
  let mvActiveChord = null;

  function mvArt() { return window.MovieArt || null; }
  function mvOut() {
    if (mvBus && mvBus.context === audioCtx) return mvBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      mvBus = comp;
    } catch (e) { mvBus = masterGain; }
    return mvBus;
  }
  function mvStopChords() {
    if (!audioCtx) { mvChordVoices = []; return; }
    const t = audioCtx.currentTime;
    mvChordVoices.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
        v.src.stop(t + 0.07);
      } catch (e) { /* ignore */ }
    });
    mvChordVoices = [];
  }
  function mvLater(ms, fn) {
    const id = setTimeout(() => { mvTimers = mvTimers.filter((x) => x !== id); fn(); }, ms);
    mvTimers.push(id);
    return id;
  }
  function mvClearAll() {
    mvTimers.forEach(clearTimeout); mvTimers = [];
    if (mvPumpTimer) { clearTimeout(mvPumpTimer); mvPumpTimer = 0; }
    if (mvIdleTimer) { clearTimeout(mvIdleTimer); mvIdleTimer = 0; }
  }
  function mvNoteMs(id) { const b = buffers[id]; return b && b.duration ? Math.round(b.duration * 1000) : 1500; }
  function mvWho(key) {
    if (!key || /^(open|end)-|-ask$/.test(key)) return "pip";
    const idx = MV_SCENES.findIndex((s) => s.say === key);
    return idx >= 0 ? String(idx) : "pip";
  }

  async function loadMovieNotes() {
    await loadConfig();
    const allIds = MODE_NOTES.chromatic;
    await Promise.all(allIds.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }

  function loadMovieVoices() {
    if (mvLoading) return mvLoading;
    mvLoading = Promise.all(Object.keys(MV_LINES).map(async (k) => {
      try { mvVoices[k] = await decodeFromUrls(["audio/movie/" + k + ".m4a", "audio/movie/" + k + ".mp3"]); } catch (e) { /* fallback to speechSynthesis */ }
    }));
    return mvLoading;
  }

  function mvShowChordPill(sc) {
    const pill = $("mv-chord-pill");
    if (!pill) return;
    if (!sc || !sc.chord || !sc.chordLabel) {
      mvActiveChord = null;
      pill.classList.remove("on");
      return;
    }
    mvActiveChord = sc;
    pill.textContent = "♫ " + sc.chordLabel;
    pill.classList.add("on");
  }

  function mvUpdateNav() {
    const numEl = $("mv-page-num");
    const fillEl = $("mv-prog-fill");
    const prevBtn = $("mv-prev");
    const nextBtn = $("mv-next");
    if (!numEl) return;
    const total = MV_SCENES.length;
    if (mvStep < 0) {
      numEl.textContent = "Cover";
      if (fillEl) fillEl.style.width = "0%";
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = false;
    } else if (mvStep >= total) {
      numEl.textContent = "Finale";
      if (fillEl) fillEl.style.width = "100%";
      if (prevBtn) prevBtn.disabled = false;
      if (nextBtn) nextBtn.disabled = mvEnded;
    } else {
      numEl.textContent = (mvStep + 1) + " / " + total;
      if (fillEl) fillEl.style.width = (((mvStep + 1) / total) * 100).toFixed(1) + "%";
      if (prevBtn) prevBtn.disabled = (mvStep <= 0);
      if (nextBtn) nextBtn.disabled = false;
    }
  }

  function mvBubble(key) {
    const b = $("mv-bubble");
    if (!key) { b.classList.remove("on"); return; }
    $("mv-bubble-text").textContent = MV_LINES[key] || "";
    const who = mvWho(key);
    const el = who === "pip"
      ? document.querySelector("#mv-train .mv-pip")
      : document.querySelector('#mv-train .mv-car[data-idx="' + who + '"]');
    let tail = 50;
    if (el) {
      const st = $("mv-stage").getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const cx = r.left + r.width / 2 - st.left;
      const left = st.width / 2 - br.width / 2;
      tail = Math.max(14, Math.min(86, ((cx - left) / Math.max(1, br.width)) * 100));
    }
    b.style.setProperty("--tail", tail + "%");
    b.classList.add("on");
  }
  function mvTalking(key, on) {
    const who = mvWho(key);
    const el = who === "pip"
      ? document.querySelector("#mv-train .mv-pip")
      : document.querySelector('#mv-train .mv-car[data-idx="' + who + '"] .mv-rider');
    if (el) el.classList.toggle("talking", !!on);
  }
  function mvStopSpeech(requeue) {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (!mvSpeaking) return;
    const s = mvSpeaking;
    mvSpeaking = null;
    try { s.src.onended = null; s.src.stop(); } catch (e) { /* ignore */ }
    mvTalking(s.item.key, false);
    s.item.cuts = (s.item.cuts || 0) + 1;
    if (requeue && (s.item.cuts < 3 || s.item.after)) mvQueue.unshift(s.item);
  }
  function mvSay(items, opts) {
    opts = opts || {};
    if (opts.replace) { mvQueue = []; mvStopSpeech(false); }
    (Array.isArray(items) ? items : [items]).forEach((it) => {
      const item = typeof it === "string" ? { key: it } : it;
      if (opts.front) mvQueue.unshift(item); else mvQueue.push(item);
    });
    mvPump();
  }
  function mvPump() {
    if (mvPumpTimer) { clearTimeout(mvPumpTimer); mvPumpTimer = 0; }
    if (!mvRunning || mvSpeaking || !mvQueue.length) return;
    const wait = mvNoteUntil - performance.now();
    if (wait > 0) { mvPumpTimer = setTimeout(() => { mvPumpTimer = 0; mvPump(); }, wait + 60); return; }
    const item = mvQueue.shift();
    const buf = mvVoices[item.key];
    mvLastLine = item.key;
    mvSaid.push(item.key);
    const finish = () => {
      mvTalking(item.key, false);
      mvBubble(null);
      if (item.after) item.after();
      if (!mvPumpTimer) mvPumpTimer = setTimeout(() => { mvPumpTimer = 0; mvPump(); }, MV_GAP_MS);
    };
    if (!buf || !audioCtx) {
      mvBubble(item.key);
      mvTalking(item.key, true);
      let done = false;
      const doneOnce = () => { if (done) return; done = true; if (mvSpeaking && mvSpeaking.item === item) { mvSpeaking = null; finish(); } };
      const t = setTimeout(doneOnce, 1800);
      mvSpeaking = { src: { stop() { clearTimeout(t); try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} }, onended: null }, item };
      try {
        if (window.speechSynthesis && MV_LINES[item.key]) {
          const u = new SpeechSynthesisUtterance(MV_LINES[item.key]);
          u.rate = 0.95; u.pitch = 1.1;
          u.onend = () => { clearTimeout(t); doneOnce(); };
          window.speechSynthesis.speak(u);
        }
      } catch (e) { /* timer handles fallback */ }
      return;
    }
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = MV_VOICE_GAIN;
      src.connect(g);
      g.connect(masterGain);
      mvSpeaking = { src, item };
      src.onended = () => {
        if (!mvSpeaking || mvSpeaking.src !== src) return;
        mvSpeaking = null;
        finish();
      };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      mvBubble(item.key);
      mvTalking(item.key, true);
    } catch (e) { mvSpeaking = null; finish(); }
  }

  /* Play a single jj note recording through the shared DynamicsCompressorNode */
  function mvNote(id) {
    mvStopSpeech(true);
    mvBubble(null);
    mvStopChords();
    mvLog.push(id);
    const buf = buffers[id];
    if (buf && audioCtx) {
      stopSound();
      try {
        const when = audioCtx.currentTime + 0.004;
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.linearRampToValueAtTime(0.92, when + 0.008);
        src.connect(gain);
        gain.connect(mvOut());
        const v = { src, gain, id };
        mvChordVoices.push(v);
        src.onended = () => { mvChordVoices = mvChordVoices.filter((x) => x !== v); };
        src.start(when);
        beat.duck(buf.duration * 920);
      } catch (e) { playCardNote(id, 1); }
    } else {
      playCardNote(id, 1);
    }
    mvNoteUntil = performance.now() + mvNoteMs(id) * 0.92;
    mvPump();
  }

  /* Play a multi-note harmony chord using jj's real C4..B4 recordings through mvOut() compressor */
  function mvChord(ids, sc) {
    if (!ids || !ids.length) return;
    mvStopSpeech(true);
    mvBubble(null);
    mvStopChords();
    stopSound();
    mvLog.push({ chord: ids.slice(), label: sc ? sc.chordLabel : "" });
    if (sc) mvShowChordPill(sc);
    if (!audioCtx) return;
    const valid = ids.filter((id) => buffers[id]);
    if (!valid.length) return;
    const n = valid.length;
    const perVol = n === 1 ? 0.85 : n === 2 ? 0.56 : n === 3 ? 0.42 : 0.34;
    const when = audioCtx.currentTime + 0.005;
    let maxDur = 1.4;
    valid.forEach((id, k) => {
      const buf = buffers[id];
      if (!buf) return;
      if (buf.duration > maxDur) maxDur = buf.duration;
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const gain = audioCtx.createGain();
        const t0 = when + k * 0.025; /* tiny warm strum so every voice blooms cleanly */
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(perVol, t0 + 0.014);
        src.connect(gain);
        gain.connect(mvOut());
        const v = { src, gain, id };
        mvChordVoices.push(v);
        src.onended = () => { mvChordVoices = mvChordVoices.filter((x) => x !== v); };
        src.start(t0);
      } catch (e) { /* ignore */ }
    });
    beat.duck(maxDur * 920);
    mvNoteUntil = performance.now() + Math.round(maxDur * 900);
    mvPump();
  }

  /* ----- world: panels, layers, train ----- */
  function mvSetHtml(name) {
    const s = mvArt().set(name);
    return s.back + (s.front || "");
  }
  function mvBuild() {
    const art = mvArt();
    const st = $("mv-stage");
    const W = st.clientWidth || window.innerWidth;
    const H = st.clientHeight || window.innerHeight;
    mvW = W;
    const farW = Math.ceil(W * (1 + (MV_PANELS - 1) * 0.3)) + 40;
    $("mv-far").style.width = farW + "px";
    $("mv-far").innerHTML = art.far(farW, Math.round(H)) + '<div class="mv-tint"></div>';
    const midW = W * MV_PANELS;
    const gH = Math.round(H * 0.34);
    let mid = '<div style="position:absolute;left:0;bottom:0;width:' + midW + 'px;height:' + gH + 'px">' + art.ground(midW, gH, 10) + "</div>";
    mid += '<div class="mv-tint" style="width:' + midW + 'px"></div>';
    const sets = ["home"].concat(MV_SCENES.map((s) => s.set)).concat(["moon"]);
    sets.forEach((name, i) => {
      const sc = i >= 1 && i <= MV_SCENES.length ? MV_SCENES[i - 1] : null;
      let inner = mvSetHtml(name);
      let vars = "";
      if (sc) {
        vars = "--hx:" + sc.hx + ";--hb:" + sc.hb + ";--hw:" + sc.hw;
        const heroCls = sc.isHarmony ? "mv-hero mv-ensemble" : "mv-hero";
        const hero = '<div class="' + heroCls + '" data-id="' + sc.id + '" data-idx="' + (i - 1) + '">' + art.hero(sc.hero) + "</div>";
        const s = art.set(name);
        inner = s.back + hero + (s.front || "") + '<div class="mv-ring"></div>';
      }
      mid += '<div class="mv-panel" id="mv-panel-' + i + '" style="left:' + (i * W) + "px;width:" + W + 'px"><div class="mv-set" style="' + vars + '">' + inner + "</div></div>";
    });
    $("mv-mid").style.width = midW + "px";
    $("mv-mid").innerHTML = mid;
    const nearW = Math.ceil(W * (1 + (MV_PANELS - 1) * 1.3)) + 40;
    const nH = Math.round(Math.min(H * 0.06, 50));
    $("mv-near").style.width = nearW + "px";
    $("mv-near").innerHTML = art.near(nearW, nH);
    $("mv-stars").innerHTML = art.nightStars(Math.round(W), Math.round(H));
  }
  function mvCarHtml(sceneIdx, fresh) {
    const art = mvArt();
    const sc = MV_SCENES[sceneIdx];
    if (!sc) return "";
    const cls = "mv-car" + (fresh ? " in" : "") + (sc.isHarmony ? " mv-chord-car" : "");
    return '<div class="' + cls + '" data-id="' + sc.id + '" data-idx="' + sceneIdx + '"><div class="mv-rider">' + art.hero(sc.hero) + "</div>" + art.car(sc.id, !!sc.isHarmony) + "</div>";
  }
  function mvTrainHtml(freshLast) {
    const art = mvArt();
    let h = '<div class="mv-engine"><div class="mv-pip">' + art.hero("pip") + "</div>" + art.engine() + "</div>";
    const total = mvFound.length;
    const visible = mvFound.slice(-MV_MAX_VISIBLE_CARS);
    visible.forEach((idx, k) => {
      h += mvCarHtml(idx, !!(freshLast && k === visible.length - 1));
    });
    if (total > MV_MAX_VISIBLE_CARS) {
      h += '<span class="mv-train-more" aria-label="' + total + ' friends riding">+' + (total - MV_MAX_VISIBLE_CARS) + "</span>";
    }
    return h;
  }
  function mvCamera(panel, instant) {
    const layers = [["mv-far", 0.3], ["mv-mid", 1], ["mv-near", 1.3]];
    layers.forEach(([id, k]) => {
      const el = $(id);
      el.classList.toggle("snap", !!instant);
      el.style.transform = "translate3d(" + (-panel * mvW * k).toFixed(1) + "px,0,0)";
    });
    if (instant) { void $("mv-mid").offsetWidth; layers.forEach(([id]) => $(id).classList.remove("snap")); return; }
    const w = $("mv-world");
    w.classList.remove("travel", "punch");
    void w.offsetWidth;
    w.classList.add("travel");
    const tr = $("mv-train");
    tr.classList.add("moving");
    mvPuffs(3);
    mvLater(MV_PAN_MS, () => tr.classList.remove("moving"));
  }
  function mvPuffs(n) {
    const eng = document.querySelector("#mv-train .mv-engine");
    if (!eng) return;
    for (let i = 0; i < n; i++) {
      mvLater(i * 260, () => {
        const p = document.createElement("i");
        p.className = "mv-puff";
        eng.appendChild(p);
        setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, 950);
      });
    }
  }
  function mvBurst(x, y, n) {
    const fx = $("mv-fx");
    const cols = ["#d9534f", "#e8743b", "#f2c230", "#5fa35a", "#3f6fb0", "#5b4fa8", "#9a5bb0", "#fffaf0"];
    const frag = document.createDocumentFragment();
    const bits = [];
    for (let i = 0; i < n; i++) {
      const d = document.createElement("i");
      d.className = "mv-bit";
      d.style.background = cols[i % cols.length];
      if (i % 3 === 0) d.style.borderRadius = "50%";
      frag.appendChild(d);
      bits.push(d);
    }
    fx.appendChild(frag);
    bits.forEach((d, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const r = 60 + Math.random() * 90;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r - 40;
      const rot = Math.round(Math.random() * 540 - 270);
      const done = () => { if (d.parentNode) d.parentNode.removeChild(d); };
      if (d.animate) {
        const an = d.animate([
          { transform: "translate(" + x + "px," + y + "px) rotate(0deg) scale(0.6)", opacity: 1 },
          { transform: "translate(" + (x + dx) + "px," + (y + dy) + "px) rotate(" + rot + "deg) scale(1)", opacity: 1, offset: 0.55 },
          { transform: "translate(" + (x + dx * 1.15) + "px," + (y + dy + 90) + "px) rotate(" + (rot * 1.5) + "deg) scale(0.9)", opacity: 0 }
        ], { duration: 1000 + Math.random() * 300, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)", fill: "forwards" });
        an.onfinish = done;
      } else setTimeout(done, 50);
    });
  }
  function mvCenterOf(el) {
    const st = $("mv-stage").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height / 2 };
  }

  /* ----- story flow ----- */
  function mvArmIdle() {
    if (mvIdleTimer) clearTimeout(mvIdleTimer);
    mvIdleTimer = setTimeout(() => {
      mvIdleTimer = 0;
      if (!mvRunning || !mvWaiting || mvSpeaking || mvQueue.length) { if (mvRunning && mvWaiting) mvArmIdle(); return; }
      if (mvStep >= 0 && mvStep < MV_SCENES.length) mvSay(MV_SCENES[mvStep].ask);
      mvArmIdle();
    }, MV_IDLE_MS);
  }
  function mvGo(step, instant) {
    if (!mvRunning) return;
    mvStep = step;
    mvWaiting = false;
    mvRevealing = false;
    mvTellStep = -1;
    mvUpdateNav();
    const panel = step + 1;
    document.querySelectorAll("#mv-mid .mv-panel.waiting").forEach((p) => p.classList.remove("waiting"));
    mvCamera(panel, !!instant);
    if (step >= MV_SCENES.length) { mvShowChordPill(null); mvEnding(); return; }
    const sc = MV_SCENES[step];
    $("mv-stage").dataset.sky = sc.sky;
    mvShowChordPill(sc.isHarmony ? sc : null);
    mvLastLine = sc.ask;
    mvSay(sc.ask);
    const delay = instant ? 60 : Math.round(MV_PAN_MS * 0.55);
    mvLater(delay, () => {
      if (!mvRunning || mvStep !== step) return;
      mvWaiting = true;
      const pEl = $("mv-panel-" + panel);
      if (pEl) {
        pEl.classList.remove("open");
        const h = pEl.querySelector(".mv-hero");
        if (h) h.classList.remove("gone");
        pEl.classList.add("waiting");
      }
      mvArmIdle();
    });
  }
  function mvReveal() {
    if (!mvRunning || !mvWaiting) return;
    const step = mvStep;
    const sc = MV_SCENES[step];
    mvWaiting = false;
    mvRevealing = true;
    if (mvIdleTimer) { clearTimeout(mvIdleTimer); mvIdleTimer = 0; }
    mvStopSpeech(false);
    mvQueue = [];
    if (sc.isHarmony) {
      mvChord(sc.chord, sc);
    } else {
      mvNote(sc.id);
      mvShowChordPill(sc);
    }
    const panel = $("mv-panel-" + (step + 1));
    panel.classList.remove("waiting");
    panel.classList.add("open");
    const w = $("mv-world");
    w.classList.remove("travel", "punch");
    void w.offsetWidth;
    w.classList.add("punch");
    const hero = panel.querySelector(".mv-hero");
    mvLater(120, () => { if (hero) { const c = mvCenterOf(hero); mvBurst(c.x, c.y, sc.isHarmony ? 26 : 18); } });
    mvLater(MV_REVEAL_MS, () => {
      mvRevealing = false;
      if (!mvRunning || mvStep !== step) return;
      if (hero) hero.classList.add("gone");
      if (mvFound.indexOf(step) < 0) mvFound.push(step);
      $("mv-train").innerHTML = mvTrainHtml(true);
      /* Stay on this page while the friend talks, so the reveal text is shown on the
         slide it belongs to; pan on to the next page only after the line has finished. */
      mvTellStep = step;
      mvSay({ key: sc.say, after: () => {
        mvLater(MV_TELL_PAUSE_MS, () => {
          if (!mvRunning || mvStep !== step || mvTellStep !== step) return;
          mvTellStep = -1;
          mvGo(step + 1);
        });
      } });
    });
  }
  function mvEnding() {
    $("mv-stage").dataset.sky = "night";
    mvLastLine = "end-1";
    const chromIds = MODE_NOTES.chromatic.slice();
    mvSay(["end-1", { key: "end-2", after: () => mvScale(chromIds) }]);
  }
  function mvScale(ids) {
    ids.forEach((id, i) => {
      mvLater(i * MV_SCALE_MS, () => {
        if (!mvRunning) return;
        mvNote(id);
        const cars = document.querySelectorAll("#mv-train .mv-car .mv-rider");
        const car = cars.length ? cars[i % cars.length] : null;
        if (car) { car.classList.remove("sing"); void car.offsetWidth; car.classList.add("sing"); const c = mvCenterOf(car); mvBurst(c.x, c.y, 10); }
      });
    });
    mvLater(ids.length * MV_SCALE_MS + 120, () => {
      if (!mvRunning) return;
      mvChord(["C4", "E4", "G4", "B4"], { chord: ["C4", "E4", "G4", "B4"], chordLabel: "C Maj7 · Grand Parade Finale!" });
    });
    mvLater(ids.length * MV_SCALE_MS + 1200, () => {
      if (!mvRunning) return;
      mvSay({ key: "end-3", after: () => mvCurtainClose() });
    });
  }
  function mvCurtainClose() {
    if (!mvRunning) return;
    mvEnded = true;
    mvStep = MV_SCENES.length + 1;
    mvUpdateNav();
    mvShowChordPill(null);
    $("mv-title-text").textContent = "The End";
    const st = $("mv-stage");
    st.classList.add("ended");
    st.classList.remove("open");
    leaveBeat(false);
  }
  function mvJumpTo(step) {
    if (!mvRunning) return;
    mvClearAll();
    mvQueue = [];
    mvStopSpeech(false);
    mvBubble(null);
    if (mvEnded) {
      mvEnded = false;
      $("mv-stage").classList.remove("ended");
      $("mv-stage").classList.add("open");
      startBeat(BEAT_MOVIE);
    }
    const clamped = Math.max(0, Math.min(MV_SCENES.length, step));
    mvGo(clamped, false);
  }
  function mvPrev() {
    if (!mvRunning) return;
    if (mvStep <= 0) return;
    mvJumpTo(mvStep - 1);
  }
  function mvNext() {
    if (!mvRunning) return;
    if (mvEnded) { mvRestart(); return; }
    if (mvStep < 0) { mvJumpTo(0); return; }
    mvJumpTo(Math.min(MV_SCENES.length, mvStep + 1));
  }
  function mvSkip() {
    if (!mvRunning) return;
    if (mvEnded) { mvRestart(); return; }
    if (mvStep < 0) { mvQueue = []; mvStopSpeech(false); mvBubble(null); mvGo(0); return; }
    if (mvWaiting) { mvReveal(); return; }
    if (mvTellStep >= 0 && mvTellStep === mvStep) { /* skip the friend's line: go straight to the next page */
      mvTellStep = -1; mvClearAll(); mvQueue = []; mvStopSpeech(false); mvBubble(null); mvGo(mvStep + 1); return;
    }
    if (mvStep < MV_SCENES.length && !mvRevealing) { mvWaiting = true; mvReveal(); return; }
    if (mvStep >= MV_SCENES.length) {
      mvClearAll(); mvQueue = []; mvStopSpeech(false); mvBubble(null); mvCurtainClose();
    }
  }
  function mvReplay() {
    if (!mvRunning || mvEnded) return;
    const key = (mvWaiting && mvStep >= 0 && mvStep < MV_SCENES.length) ? MV_SCENES[mvStep].ask : mvLastLine;
    if (mvSpeaking && mvSpeaking.item.key === key) return;
    mvStopSpeech(false);
    mvQueue = mvQueue.filter((it) => it.key !== key || it.after);
    mvSay({ key }, { front: true });
  }

  function mvTap(e) {
    if (!mvRunning) return;
    const t = e.target;
    /* Secondary interactive props in the diorama set chime the scene's harmony chord! */
    const prop = t.closest && t.closest(".mv-prop");
    if (prop && mvStep >= 0 && mvStep < MV_SCENES.length) {
      const sc = MV_SCENES[mvStep];
      prop.classList.remove("chime");
      void prop.offsetWidth;
      prop.classList.add("chime");
      const c = mvCenterOf(prop);
      mvBurst(c.x, c.y, 12);
      if (sc && sc.chord) mvChord(sc.chord, sc);
      return;
    }
    const car = t.closest && t.closest("#mv-train .mv-car[data-idx]");
    if (car) {
      const idx = Number(car.getAttribute("data-idx"));
      const sc = MV_SCENES[idx];
      if (sc && sc.isHarmony) mvChord(sc.chord, sc);
      else if (sc) mvNote(sc.id);
      const r = car.querySelector(".mv-rider");
      if (r) { r.classList.remove("sing"); void r.offsetWidth; r.classList.add("sing"); }
      return;
    }
    const pip = t.closest && t.closest("#mv-train .mv-engine");
    if (mvWaiting) { mvReveal(); return; }
    if (mvStep < 0 && !mvEnded && $("mv-stage").classList.contains("open")) { mvSkip(); return; }
    const st = $("mv-stage").getBoundingClientRect();
    mvBurst(e.clientX - st.left, e.clientY - st.top, pip ? 10 : 6);
  }

  function mvReset() {
    mvClearAll();
    mvStopChords();
    mvQueue = [];
    mvStopSpeech(false);
    mvSpeaking = null;
    mvNoteUntil = 0;
    mvStep = -1;
    mvWaiting = false;
    mvRevealing = false;
    mvTellStep = -1;
    mvEnded = false;
    mvFound = [];
    const st = $("mv-stage");
    st.classList.remove("open", "ended");
    st.dataset.sky = "day";
    $("mv-title-text").textContent = "Pip's Paper Parade";
    $("mv-fx").innerHTML = "";
    mvBubble(null);
    mvShowChordPill(null);
    mvUpdateNav();
    mvBuild();
    $("mv-train").innerHTML = mvTrainHtml(false);
    $("mv-train").classList.remove("moving");
    mvCamera(0, true);
  }
  function mvOpening() {
    mvLastLine = "open-1";
    mvLater(500, () => {
      if (!mvRunning) return;
      $("mv-stage").classList.add("open");
      mvLater(700, () => {
        if (!mvRunning || mvStep !== -1) return;
        mvSay(["open-1", { key: "open-2", after: () => { if (mvRunning && mvStep === -1) mvGo(0); } }]);
      });
    });
  }
  function mvRestart() {
    mvReset();
    mvLog = [];
    mvSaid = [];
    startBeat(BEAT_MOVIE);
    mvOpening();
  }

  async function startMovie() {
    if (!mvArt()) { console.error("Pip's Paper Parade art missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadMovieNotes(), loadMovieVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    mvRunning = true;
    mvLog = [];
    mvSaid = [];
    showScreen("movie");
    mvReset();
    startBeat(BEAT_MOVIE);
    mvOpening();
  }

  function exitMovie() {
    if (!mvRunning) return;
    guardMenuClicks();
    mvRunning = false;
    mvClearAll();
    mvStopChords();
    mvQueue = [];
    mvStopSpeech(false);
    mvBubble(null);
    mvShowChordPill(null);
    leaveBeat(false);
    stopSound();
    $("mv-fx").innerHTML = "";
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireMovie() {
    $("mode-movie").addEventListener("click", () => startMovie());
    $("screen-movie").addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#movie-exit, .mv-btn, #mv-again, .mv-nav-row, #mv-chord-pill")) return;
      e.preventDefault();
      mvTap(e);
    });
    $("mv-speak").addEventListener("click", (e) => { e.stopPropagation(); mvReplay(); });
    $("mv-skip").addEventListener("click", (e) => { e.stopPropagation(); mvSkip(); });
    $("mv-again").addEventListener("click", (e) => { e.stopPropagation(); if (mvRunning && mvEnded) mvRestart(); });
    if ($("mv-prev")) $("mv-prev").addEventListener("click", (e) => { e.stopPropagation(); mvPrev(); });
    if ($("mv-next")) $("mv-next").addEventListener("click", (e) => { e.stopPropagation(); mvNext(); });
    if ($("mv-chord-pill")) $("mv-chord-pill").addEventListener("click", (e) => {
      e.stopPropagation();
      if (mvActiveChord && mvActiveChord.chord) mvChord(mvActiveChord.chord, mvActiveChord);
    });
    let rsz = 0;
    window.addEventListener("resize", () => {
      if (!mvRunning) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => {
        if (!mvRunning) return;
        const open = mvFound.slice();
        mvBuild();
        open.forEach((idx) => {
          const p = $("mv-panel-" + (idx + 1));
          if (p) { p.classList.add("open"); const h = p.querySelector(".mv-hero"); if (h) h.classList.add("gone"); }
        });
        if (mvWaiting && mvStep >= 0 && mvStep < MV_SCENES.length) $("mv-panel-" + (mvStep + 1)).classList.add("waiting");
        mvCamera(Math.min(mvStep + 1, MV_PANELS - 1), true);
      }, 200);
    });
    const btn = $("movie-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitMovie(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "movie") return;
      if (e.key === "Escape") exitMovie();
      else if (e.key === "ArrowLeft") { e.preventDefault(); mvPrev(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); mvNext(); }
      else if ((e.key === " " || e.key === "Enter") && document.activeElement === document.body) {
        e.preventDefault();
        if (mvWaiting) mvReveal(); else mvSkip();
      }
    });
  })();


  /* ---------- Pixel Quest: an 8-bit side-scroller (same mode type as Glow Gang / Kira Kira Crew) ----------
     Tenth mode. Seven original pixel heroes, one per natural note, one at a time on a scrolling
     platformer world (js/pixel-game.js draws it on a small canvas; art made with Codixel, MIT):
     Blaze (C, fire spirit), Shroom (D, mushroom), Chirp (E, chick), Hop (F, frog), Jelly (G, jellyfish),
     Robo (A, robot), Wisp (B, ghost). The hero sings its note every PX_CYCLE_MS. A tap anywhere plays the
     note at once; the hero jumps and bumps the note block (coins and sparkles) while the camera
     dashes on and the next hero is already jumping in. After all seven: STAGE CLEAR and C D E F G A B.
     Only jj's recordings are pitches; no voices. */
  const PX_CYCLE_MS = 3400;
  const PX_FIRST_NOTE_MS = 520;
  let pxRunning = false;
  let pxGame = null;
  let pxBag = [];
  let pxLast = null;
  let pxId = null;
  let pxCount = 0;
  let pxFinaleOn = false;
  let pxTimers = [];
  let pxLoop = [];
  let pxLog = [];
  let pxTaps = 0;

  function pxLater(ms, fn) {
    const id = setTimeout(() => { pxTimers = pxTimers.filter((x) => x !== id); fn(); }, ms);
    pxTimers.push(id);
    return id;
  }
  function pxLoopLater(ms, fn) {
    const id = setTimeout(() => { pxLoop = pxLoop.filter((x) => x !== id); fn(); }, ms);
    pxLoop.push(id);
    return id;
  }
  function pxClearLoop() { pxLoop.forEach(clearTimeout); pxLoop = []; }
  function pxClearAll() { pxClearLoop(); pxTimers.forEach(clearTimeout); pxTimers = []; }
  function pxNoteMs(id) { const b = buffers[id]; return b && b.duration ? Math.round(b.duration * 1000) : 1500; }
  function pxNextId() {
    if (!pxBag.length) {
      pxBag = window.PixelQuest.ORDER.slice();
      for (let i = pxBag.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        const t = pxBag[i]; pxBag[i] = pxBag[k]; pxBag[k] = t;
      }
      if (pxBag[pxBag.length - 1] === pxLast && pxBag.length > 1) {
        const t = pxBag[0]; pxBag[0] = pxBag[pxBag.length - 1]; pxBag[pxBag.length - 1] = t;
      }
    }
    const id = pxBag.pop();
    pxLast = id;
    return id;
  }
  function pxPlay(id, vol) { pxLog.push(id); playCardNote(id, vol); }
  function pxSay(id) {
    if (!pxRunning || pxFinaleOn || pxId !== id) return;
    resumeCtx();
    pxPlay(id, 1);
    pxGame.sing();
    pxLoopLater(PX_CYCLE_MS, () => pxSay(id));
  }
  function pxEnter(firstDelay) {
    if (!pxRunning) return;
    pxClearLoop();
    const id = pxNextId();
    pxId = id;
    pxCount += 1;
    pxGame.hero(id, true);
    pxLoopLater(firstDelay || PX_FIRST_NOTE_MS, () => pxSay(id));
  }
  function pxTap(x, y) {
    if (!pxRunning) return;
    resumeCtx();
    if (pxFinaleOn || !pxId) { pxGame.tapAt(x, y); return; }
    const id = pxId;
    pxClearLoop();
    pxPlay(id, 0.95);
    pxTaps += 1;
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { /* ignore */ }
    /* instant switch: the tapped hero jumps off as a ghost while its note rings; the next hero
       is already jumping in and sings once that note has finished */
    const delay = Math.max(PX_FIRST_NOTE_MS, Math.round(pxNoteMs(id) * 0.95));
    if (pxCount >= window.PixelQuest.ORDER.length) {
      pxId = null;
      pxGame.tap(null);
      pxLater(Math.min(delay, 1200), pxFinale);
      return;
    }
    const next = pxNextId();
    pxId = next;
    pxCount += 1;
    pxGame.tap(next);
    pxLoopLater(delay, () => pxSay(next));
  }
  function pxFinale() {
    if (!pxRunning) return;
    pxClearLoop();
    pxFinaleOn = true;
    pxId = null;
    pxGame.finale();
    let t = 1100;
    window.PixelQuest.ORDER.forEach((id) => {
      pxLater(t, () => { resumeCtx(); pxPlay(id, 1); pxGame.spot(id); });
      t += Math.min(1700, Math.max(1000, Math.round(pxNoteMs(id) * 0.92)));
    });
    pxLater(t + 200, () => pxGame.finaleDone());
    pxLater(t + 3000, () => {
      if (!pxRunning) return;
      pxGame.endFinale();
      pxFinaleOn = false;
      pxCount = 0;
      pxBag = [];
      pxEnter();
    });
  }

  async function startPixel() {
    if (!window.PixelQuest) { console.error("Pixel Quest renderer missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), window.PixelQuest.load()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    pxClearAll();
    pxLog = [];
    pxTaps = 0;
    pxRunning = true;
    pxFinaleOn = false;
    pxBag = [];
    pxLast = null;
    pxCount = 0;
    if (!pxGame) pxGame = window.PixelQuest.create($("px-canvas"));
    startBeat(BEAT_PLAY);
    showScreen("pixel");
    pxGame.start();
    pxEnter();
  }

  function exitPixel() {
    if (!pxRunning) return;
    guardMenuClicks();
    pxRunning = false;
    pxFinaleOn = false;
    pxClearAll();
    leaveBeat(false);
    stopSound();
    pxId = null;
    if (pxGame) pxGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wirePixel() {
    $("mode-pixel").addEventListener("click", () => startPixel());
    $("screen-pixel").addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("#pixel-exit")) return;
      e.preventDefault();
      const r = $("screen-pixel").getBoundingClientRect();
      pxTap(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    window.addEventListener("resize", () => {
      if (!pxRunning || !pxGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (pxRunning) pxGame.resize(); }, 150);
    });
    const btn = $("pixel-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitPixel(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "pixel") return;
      if (e.key === "Escape") exitPixel();
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn) {
        e.preventDefault();
        pxTap(0, 0);
      }
    });
  })();


  /* ---------- Music Box Songs (11th mode) ----------
     A brass-and-velvet paper-strip music box (js/musicbox.js draws it). Sixteen public-domain kids' and
     folk songs whose melodies use only the natural notes C D E F G A B (js/songs-data.js; the ones written
     lower than C4 are transposed into jj's recorded octave). Every tap plucks the next note of the song at once,
     so the kid sets the rhythm; the Listen button plays the whole song at its own tempo. Pitches are only jj's
     recordings; the title and cheers are kid-voiced clips (audio/songs/ and audio/cheers/). */
  const SP_CHEERS_A = ["hooray", "bravo", "wonderful", "yay"];
  const SP_CHEERS_B = ["you-did-it", "great-job", "what-a-song"];
  const SP_VOICE_GAIN = 0.9;
  let spRunning = false;
  let spGame = null;
  let spSongs = [];
  let spIdx = 0;
  let spPos = 0;
  let spWait = false;
  let spDemo = false;
  let spSheet = false;
  let spTimers = [];
  let spDemoTimers = [];
  let spVoice = null;
  const spVoices = {};
  let spVoiceLoad = null;
  let spLog = [];
  let spSaid = [];
  let spTaps = 0;
  let spDone = 0;
  let spHints = 0;
  let spChordLog = [];   // v7y: chords played under the melody

  function spLater(ms, fn) {
    const id = setTimeout(() => { spTimers = spTimers.filter((x) => x !== id); fn(); }, ms);
    spTimers.push(id);
    return id;
  }
  function spClearTimers() { spTimers.forEach(clearTimeout); spTimers = []; }
  function spClearDemo() { spDemoTimers.forEach(clearTimeout); spDemoTimers = []; }
  function spStopVoice() {
    if (!spVoice || !audioCtx) { spVoice = null; return; }
    const { src, gain } = spVoice;
    spVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function spSay(key) {
    const buf = spVoices[key];
    if (!buf || !audioCtx) return 0;
    spStopVoice();
    spSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = SP_VOICE_GAIN;
      src.connect(gain);
      gain.connect(masterGain);
      spVoice = { src, gain, key };
      src.onended = () => { if (spVoice && spVoice.src === src) spVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function spLoadVoices() {
    if (spVoiceLoad) return spVoiceLoad;
    const keys = spSongs.map((s) => s.id).concat(["you-did-it", "great-job", "what-a-song", "another", "tap-tap", "listen", "your-turn"]);
    const jobs = keys.map(async (k) => {
      try { spVoices[k] = await decodeFromUrls(["audio/songs/" + k + ".m4a", "audio/songs/" + k + ".mp3"]); } catch (e) { /* the plate still shows the title */ }
    }).concat(SP_CHEERS_A.map(async (k) => {
      try { spVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
    }));
    spVoiceLoad = Promise.all(jobs);
    return spVoiceLoad;
  }
  function spSong() { return spSongs[spIdx]; }
  function spNoteMs(id) { const b = buffers[id]; return b && b.duration ? Math.round(b.duration * 1000) : 1500; }
  function spUpdateUi() {
    const l = $("mb-listen");
    if (l) { l.classList.toggle("playing", spDemo); l.setAttribute("aria-label", spDemo ? "Stop" : "Listen to the song"); }
    document.querySelectorAll("#mb-list .mb-song").forEach((el, i) => el.classList.toggle("current", i === spIdx));
  }
  function spLoad(index, opts) {
    opts = opts || {};
    spClearTimers(); spClearDemo();
    stopChordVoices("songs");
    spDemo = false; spWait = false;
    spIdx = ((index % spSongs.length) + spSongs.length) % spSongs.length;
    spPos = 0;
    const s = spSong();
    spGame.setSong(s, !!opts.quick);
    spUpdateUi();
    if (!opts.silent) {
      spLater(opts.quick ? 200 : 900, () => {
        const ms = spSay(s.id);
        if (spHints < 3) {
          spLater(Math.max(ms, 800) + 3600, () => {
            if (spPos === 0 && !spDemo && !spWait && !spSheet && spRunning) { spHints += 1; spSay("tap-tap"); }
          });
        }
      });
    }
  }
  function spNextSong(opts) { spLoad(spIdx + 1, opts); }
  /* v7y: beat position of note i, and the chord under it */
  function spBeatOf(s, i) { let b = 0; for (let k = 0; k < i && k < s.notes.length; k++) b += s.notes[k][1]; return b; }
  function spChordFor(s, i) { return chordAtBeat(s.chords, spBeatOf(s, i)); }
  function spChordUnder(s, i, when, vol, hold, how) {
    const name = spChordFor(s, i);
    if (!name) return;
    const vs = playSongChord("songs", name, when, vol, hold, null);
    spChordLog.push({ how, i, chord: name, notes: vs.map((v) => v.id), at: +when.toFixed(4) });
    if (spChordLog.length > 300) spChordLog.splice(0, 150);
  }
  function spTap() {
    if (!spRunning || spSheet) return;
    resumeCtx();
    if (spDemo) { spClearDemo(); spDemo = false; spGame.rewind(); spPos = 0; spUpdateUi(); stopChordVoices("songs"); }
    if (spWait) { spNextSong({ quick: true, silent: true }); }
    spClearTimers();
    spStopVoice();
    const s = spSong();
    const id = s.notes[spPos][0];
    spLog.push(id);
    playCardNote(id, 1);
    if (audioCtx) spChordUnder(s, spPos, audioCtx.currentTime + 0.002, 0.2, Math.max(1.4, Math.min(3.2, buffers[id] ? buffers[id].duration : 2)), "tap");
    spGame.hit(spPos);
    spPos += 1; spTaps += 1;
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* ignore */ }
    if (spPos >= s.notes.length) spFinish();
  }
  function spFinish() {
    spWait = true; spDone += 1;
    spGame.celebrate();
    const last = spNoteMs(spSong().notes[spSong().notes.length - 1][0]);
    let t = Math.min(1500, Math.round(last * 0.8));
    const a = SP_CHEERS_A[Math.floor(Math.random() * SP_CHEERS_A.length)];
    const b = SP_CHEERS_B[Math.floor(Math.random() * SP_CHEERS_B.length)];
    spLater(t, () => { if (spWait) spSay(a); });
    t += ((spVoices[a] && spVoices[a].duration) ? Math.round(spVoices[a].duration * 1000) : 700) + 250;
    spLater(t, () => { if (spWait) spSay(b); });
    t += ((spVoices[b] && spVoices[b].duration) ? Math.round(spVoices[b].duration * 1000) : 900) + 900;
    spLater(t, () => { if (spWait) spNextSong(); });
  }
  function spListen() {
    if (!spRunning) return;
    resumeCtx();
    if (spDemo) { spClearDemo(); spDemo = false; spGame.rewind(); spPos = 0; spUpdateUi(); stopChordVoices("songs"); return; }
    spClearTimers(); spStopVoice();
    if (spWait) { spWait = false; }
    spGame.rewind(); spPos = 0;
    spDemo = true; spUpdateUi();
    const s = spSong(), beatMs = 60000 / s.bpm;
    const lead = spSay("listen") ? 1150 : 200;
    let at = lead;
    const demoT0 = audioCtx ? audioCtx.currentTime : 0;
    let prevChord = null;
    s.notes.forEach((n, i) => {
      const when = at;
      const chord = spChordFor(s, i);
      const changed = chord !== prevChord;
      prevChord = chord;
      spDemoTimers.push(setTimeout(() => {
        if (!spDemo) return;
        spLog.push(n[0]);
        playCardNote(n[0], 0.95);
        spGame.hit(i);
        spPos = i + 1;
      }, when));
      /* v7y: the chord under this note, on the audio clock at the same moment as the melody note */
      if (audioCtx && chord && changed) {
        const w = demoT0 + when / 1000 + 0.002;
        const hold = Math.max(1.6, Math.min(3.2, n[1] * beatMs / 1000 + 1.4));
        spDemoTimers.push(setTimeout(() => { if (spDemo) spChordUnder(s, i, w, 0.19, hold, "play"); }, Math.max(0, when - 120)));
      }
      at += n[1] * beatMs;
    });
    spDemoTimers.push(setTimeout(() => {
      if (!spDemo) return;
      spDemo = false; spGame.rewind(); spPos = 0; spUpdateUi();
    }, at + 1100));
  }
  function spOpenSheet(open) {
    spSheet = open;
    $("mb-sheet").hidden = !open;
    if (open) { spClearDemo(); if (spDemo) { spDemo = false; spGame.rewind(); spPos = 0; } spUpdateUi(); }
  }
  function spBuildList() {
    const el = $("mb-list");
    if (!el || el.childElementCount) return;
    spSongs.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "mb-song"; b.setAttribute("data-i", String(i));
      b.innerHTML = window.MusicBox.previewSvg(s, 9, 180, 44) + '<span class="mb-song-t">' + s.title + "</span>" +
        '<span class="mb-song-play" role="button" aria-label="Play ' + s.title + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5v15l12-7.5z" fill="currentColor"/></svg></span>';
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        const playIt = !!(e.target.closest && e.target.closest(".mb-song-play"));
        spOpenSheet(false); spLoad(i, { quick: false, silent: playIt });
        if (playIt) spListen();   // Play on each song: it plays all the way through
      });
      el.appendChild(b);
    });
  }

  async function startSongs() {
    if (!window.MusicBox || !window.SONG_DATA) { console.error("Music Box missing"); return; }
    spSongs = window.SONG_DATA;
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await ensureChordNotes();
      await Promise.race([spLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    spClearTimers(); spClearDemo();
    spLog = []; spSaid = []; spTaps = 0; spDone = 0; spHints = 0;
    spRunning = true; spDemo = false; spWait = false; spSheet = false;
    $("mb-sheet").hidden = true;
    spBuildList();
    if (!spGame) spGame = window.MusicBox.create($("mb-canvas"));
    showScreen("songs");
    startBeat(BEAT_PLAY);
    spGame.start();
    spLoad(0);
  }

  function exitSongs() {
    if (!spRunning) return;
    guardMenuClicks();
    spRunning = false; spDemo = false; spWait = false; spSheet = false;
    spClearTimers(); spClearDemo(); spStopVoice();
    stopChordVoices("songs");
    leaveBeat(false);
    stopSound();
    if (spGame) spGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireSongs() {
    $("mode-songs").addEventListener("click", () => startSongs());
    const scr = $("screen-songs");
    scr.addEventListener("pointerdown", (e) => {
      if (e.target.closest && (e.target.closest("#songs-exit") || e.target.closest(".mb-btn") || e.target.closest("#mb-sheet"))) return;
      e.preventDefault();
      spTap();
    });
    $("mb-listen").addEventListener("click", (e) => { e.stopPropagation(); spListen(); });
    $("mb-next").addEventListener("click", (e) => { e.stopPropagation(); if (spSheet) return; spNextSong(); });
    $("mb-book").addEventListener("click", (e) => { e.stopPropagation(); spOpenSheet(true); });
    $("mb-sheet-close").addEventListener("click", (e) => { e.stopPropagation(); spOpenSheet(false); });
    $("mb-sheet").addEventListener("click", (e) => { if (e.target === $("mb-sheet")) spOpenSheet(false); });
    let rsz = 0;
    const onResize = () => {
      if (!spRunning || !spGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (spRunning) spGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("songs-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitSongs(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "songs") return;
      if (e.key === "Escape") { if (spSheet) spOpenSheet(false); else exitSongs(); }
      else if ((e.key === " " || e.key === "Enter") && document.activeElement !== btn && !(document.activeElement && document.activeElement.classList.contains("mb-btn")) && !spSheet) {
        e.preventDefault();
        spTap();
      }
    });
  })();


  /* ---------- Paint a Song (12th mode) ----------
     A watercolor sheet with seven pitch bands (B on top, C at the bottom; js/paintsong.js paints it). Every
     touch blooms a generative watercolor flower and plays that band's note at once; dragging paints a wet trail
     that sings each time it crosses into a new band. When the kid lifts her finger and waits, Lumi the firefly
     flies along the painting and sings her own melody back (jj's recordings only; the spoken words are kid-voiced
     clips in audio/paint/). The play button sings the whole painting, the paper button starts a fresh sheet. */
  const PS_LINES = ["paint-a-song", "heres-your-song", "beautiful", "so-pretty", "new-paper", "paint-more"];
  const PS_IDLE_MS = 2300;
  const PS_PHRASE_MAX = 24;
  const PS_WHOLE_MAX = 48;
  const PS_FULL_BLOOMS = 70;
  let psRunning = false;
  let psGame = null;
  let psEvents = [];
  let psPhraseStart = 0;
  let psTimers = [];
  let psIdle = 0;
  let psVoice = null;
  const psVoices = {};
  let psVoiceLoad = null;
  let psLog = [];
  let psSaid = [];
  let psSung = [];
  let psReplays = 0;
  let psSinging = false;
  let psDown = 0;

  function psLater(ms, fn) {
    const id = setTimeout(() => { psTimers = psTimers.filter((x) => x !== id); fn(); }, ms);
    psTimers.push(id);
    return id;
  }
  function psClearTimers() { psTimers.forEach(clearTimeout); psTimers = []; clearTimeout(psIdle); psIdle = 0; }
  function psStopVoice() {
    if (!psVoice || !audioCtx) { psVoice = null; return; }
    const { src, gain } = psVoice;
    psVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function psSay(key) {
    const buf = psVoices[key];
    if (!buf || !audioCtx) return 0;
    psStopVoice();
    psSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      psVoice = { src, gain, key };
      src.onended = () => { if (psVoice && psVoice.src === src) psVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function psLoadVoices() {
    if (psVoiceLoad) return psVoiceLoad;
    psVoiceLoad = Promise.all(PS_LINES.map(async (k) => {
      try { psVoices[k] = await decodeFromUrls(["audio/paint/" + k + ".m4a", "audio/paint/" + k + ".mp3"]); } catch (e) { /* painting still works */ }
    }));
    return psVoiceLoad;
  }
  function psSetSinging(on) {
    psSinging = on;
    const b = $("ps-play");
    if (b) b.classList.toggle("singing", on);
  }
  function psCancelSong() {
    if (psGame && psGame.replaying()) psGame.stopReplay();
    psSetSinging(false);
  }
  function psRecord(r) {
    if (!r) return;
    psEvents.push({ n: r.n, nx: r.nx, ny: r.ny, t: performance.now() });
    psLog.push(r.n);
    playCardNote(r.n, 1);
  }
  function psPointerDown(id, x, y) {
    if (!psRunning || !psGame) return;
    resumeCtx();
    psClearTimers();
    psStopVoice();
    psCancelSong();
    psDown += 1;
    psRecord(psGame.down(id, x, y));
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) { /* ignore */ }
  }
  function psPointerMove(id, x, y) {
    if (!psRunning || !psGame) return;
    const r = psGame.move(id, x, y);
    if (r) psRecord(r);
  }
  function psPointerUp(id) {
    if (!psRunning || !psGame) return;
    psGame.up(id);
    psDown = Math.max(0, psDown - 1);
    if (psDown) return;
    clearTimeout(psIdle);
    psIdle = setTimeout(() => {
      psIdle = 0;
      if (!psRunning || psDown) return;
      const phrase = psEvents.slice(psPhraseStart);
      if (phrase.length >= 3) psSing(phrase.slice(-PS_PHRASE_MAX), false);
    }, PS_IDLE_MS);
  }
  function psSing(list, whole) {
    if (!psRunning || !psGame) return;
    psClearTimers(); psStopVoice(); psCancelSong();
    if (!list.length) { psSay("paint-a-song"); return; }
    psPhraseStart = psEvents.length;
    psReplays += 1;
    psSetSinging(true);
    const lead = psSay("heres-your-song");
    psGame.replay(list, (n) => { psSung.push(n); playCardNote(n, 0.95); }, () => {
      psSetSinging(false);
      if (!psRunning) return;
      psSay(Math.random() < 0.5 ? "beautiful" : "so-pretty");
      const full = psGame.state().blooms >= PS_FULL_BLOOMS;
      psLater(1500, () => {
        if (!psRunning || psDown || psSinging) return;
        if (full) psNewPaper();
        else if (psReplays === 1 && !whole) psSay("paint-more");
      });
    }, lead ? lead + 150 : 500);
  }
  function psNewPaper() {
    if (!psRunning || !psGame) return;
    psClearTimers(); psCancelSong();
    psGame.clearPaper();
    psEvents = []; psPhraseStart = 0;
    psSay("new-paper");
  }
  function psKey(n) {
    if (!psGame) return;
    const s = psGame.state();
    const y = psGame.bandY(n);
    const x = s.w * (0.22 + Math.random() * 0.66);
    psPointerDown("k", x, y);
    psPointerUp("k");
  }

  async function startPaint() {
    if (!window.PaintSong) { console.error("Paint a Song missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await Promise.race([psLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    psClearTimers();
    psEvents = []; psPhraseStart = 0; psLog = []; psSaid = []; psSung = []; psReplays = 0; psDown = 0;
    psRunning = true;
    psSetSinging(false);
    showScreen("paint");
    if (!psGame) psGame = window.PaintSong.create($("ps-canvas"), { topEl: $("ps-bar") });
    else psGame.clearPaper();
    startBeat(BEAT_PLAY);
    psGame.start();
    psLater(700, () => { if (psRunning && !psEvents.length) psSay("paint-a-song"); });
    psLater(9000, () => { if (psRunning && !psEvents.length) psSay("paint-a-song"); });
  }

  function exitPaint() {
    if (!psRunning) return;
    guardMenuClicks();
    psRunning = false;
    psClearTimers(); psCancelSong(); psStopVoice();
    leaveBeat(false);
    stopSound();
    if (psGame) psGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wirePaint() {
    $("mode-paint").addEventListener("click", () => startPaint());
    const cv = $("ps-canvas");
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const p = pos(e);
      psPointerDown(e.pointerId, p[0], p[1]);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!e.buttons && e.pointerType === "mouse") return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (evs && evs.length > 1) evs.forEach((ce) => { const p = pos(ce); psPointerMove(e.pointerId, p[0], p[1]); });
      else { const p = pos(e); psPointerMove(e.pointerId, p[0], p[1]); }
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, (e) => psPointerUp(e.pointerId)));
    $("ps-play").addEventListener("click", (e) => {
      e.stopPropagation(); resumeCtx();
      if (psSinging) { psCancelSong(); psStopVoice(); return; }
      psSing(psEvents.slice(-PS_WHOLE_MAX), true);
    });
    $("ps-new").addEventListener("click", (e) => { e.stopPropagation(); resumeCtx(); psNewPaper(); });
    let rsz = 0;
    const onResize = () => {
      if (!psRunning || !psGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (psRunning) psGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("paint-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitPaint(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "paint") return;
      if (e.key === "Escape") { exitPaint(); return; }
      const k = (e.key || "").toUpperCase();
      if (!e.repeat && "CDEFGAB".indexOf(k) >= 0 && k.length === 1) { e.preventDefault(); psKey(k + "4"); }
    });
  })();


  /* ---------- Donkey-Go-Round (13th mode) ----------
     A 3D carousel of seven original donkeys at a twilight fair (js/donkeygo.js draws it and runs the spin
     physics). Swipe to spin it; every donkey that passes the brass bell at the front plays its note, so the
     spin itself plays the scale (one way goes up, the other goes down). A tap plays the touched donkey at once.
     C up to B (or B down to C) in one go sets off fireworks. Notes are only jj's recordings; spoken words are
     kid-voiced clips in audio/donkey/. */
  const DG_LINES = ["spin-the-donkeys", "hee-haw", "whole-scale", "wheee", "going-up", "going-down"];
  const DG_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let dgRunning = false;
  let dgGame = null;
  let dgTimers = [];
  let dgVoice = null;
  const dgVoices = {};
  let dgVoiceLoad = null;
  let dgLog = [];
  let dgSaid = [];
  let dgScales = 0;
  let dgLastWhee = 0;
  let dgHints = 0;
  let dgLastAct = 0;
  let dgLastCheer = 0;

  function dgLater(ms, fn) {
    const id = setTimeout(() => { dgTimers = dgTimers.filter((x) => x !== id); fn(); }, ms);
    dgTimers.push(id);
    return id;
  }
  function dgClearTimers() { dgTimers.forEach(clearTimeout); dgTimers = []; }
  function dgStopVoice() {
    if (!dgVoice || !audioCtx) { dgVoice = null; return; }
    const { src, gain } = dgVoice;
    dgVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function dgSay(key) {
    const buf = dgVoices[key];
    if (!buf || !audioCtx) return 0;
    dgStopVoice();
    dgSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      dgVoice = { src, gain, key };
      src.onended = () => { if (dgVoice && dgVoice.src === src) dgVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function dgLoadVoices() {
    if (dgVoiceLoad) return dgVoiceLoad;
    dgVoiceLoad = Promise.all(DG_LINES.map(async (k) => {
      try { dgVoices[k] = await decodeFromUrls(["audio/donkey/" + k + ".m4a", "audio/donkey/" + k + ".mp3"]); } catch (e) { /* the carousel still sings */ }
    }));
    return dgVoiceLoad;
  }
  /* every note the child hears here is one of jj's recordings, played the instant a donkey sings */
  function dgOnNote(i) {
    if (!dgRunning) return;
    dgStopVoice();
    dgLog.push(DG_NOTES[i]);
    playCardNote(DG_NOTES[i], 1);
  }
  function dgOnScale(dir) {
    if (!dgRunning) return;
    dgScales += 1;
    const now = performance.now();
    if (now - dgLastCheer < 7000) return;
    dgLastCheer = now;
    dgClearTimers();
    dgHintLoop();
    dgLater(650, () => {
      if (!dgRunning) return;
      const ms = dgSay("hee-haw");
      dgLater(Math.max(ms, 600) + 200, () => { if (dgRunning) dgSay(dgScales === 1 ? "whole-scale" : (dir === "up" ? "going-up" : "going-down")); });
    });
  }
  function dgHintLoop() {
    dgLater(4000, () => {
      if (!dgRunning) return;
      if (performance.now() - dgLastAct > 11000 && dgHints < 3) { dgHints += 1; dgSay("spin-the-donkeys"); dgLastAct = performance.now(); }
      dgHintLoop();
    });
  }

  async function startDonkey() {
    if (!window.DonkeyGo) { console.error("Donkey-Go-Round missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await Promise.race([dgLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    dgClearTimers();
    dgLog = []; dgSaid = []; dgScales = 0; dgHints = 0; dgLastCheer = 0; dgLastAct = performance.now();
    dgRunning = true;
    showScreen("donkey");
    if (!dgGame) dgGame = window.DonkeyGo.create($("dg-canvas"), { onNote: dgOnNote, onScale: dgOnScale });
    startBeat(BEAT_PLAY);
    dgGame.start();
    dgLater(700, () => { if (dgRunning && !dgLog.length) { dgHints += 1; dgSay("spin-the-donkeys"); } });
    dgHintLoop();
  }

  function exitDonkey() {
    if (!dgRunning) return;
    guardMenuClicks();
    dgRunning = false;
    dgClearTimers(); dgStopVoice();
    leaveBeat(false);
    stopSound();
    if (dgGame) dgGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireDonkey() {
    $("mode-donkey").addEventListener("click", () => startDonkey());
    const cv = $("dg-canvas");
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let active = null;
    cv.addEventListener("pointerdown", (e) => {
      if (!dgRunning || !dgGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      dgLastAct = performance.now();
      if (active !== null) dgGame.up(active);
      active = e.pointerId;
      const p = pos(e);
      dgGame.down(e.pointerId, p[0], p[1]);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    cv.addEventListener("pointermove", (e) => {
      if (!dgRunning || !dgGame || e.pointerId !== active) return;
      const p = pos(e);
      dgGame.move(e.pointerId, p[0], p[1]);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, (e) => {
      if (!dgRunning || !dgGame || e.pointerId !== active) return;
      active = null;
      const om = dgGame.up(e.pointerId);
      dgLastAct = performance.now();
      if (Math.abs(om) > 5 && performance.now() - dgLastWhee > 9000) {
        dgLastWhee = performance.now();
        dgLater(350, () => { if (dgRunning && !dgVoice) dgSay("wheee"); });
      }
    }));
    let rsz = 0;
    const onResize = () => {
      if (!dgRunning || !dgGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (dgRunning) dgGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("donkey-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitDonkey(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "donkey" || !dgGame) return;
      if (e.key === "Escape") { exitDonkey(); return; }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); dgLastAct = performance.now(); dgGame.fling(e.key === "ArrowLeft" ? -3.2 : 3.2); }
    });
  })();


  /* ---------- Glass Choir (14th mode) ----------
     CHORDS in a stained-glass window (js/glasschoir.js draws it). Tap a glass friend: it sings jj's note and
     stays lit; light all three and they sing together as one chord. The round rose window plays the whole chord
     and lights the three friends inside it. Sunny (major) chords make day, moon (minor) chords make night.
     Chords are jj's own recordings, decoded up front into AudioBuffers and started on ONE audio-clock time,
     so the three voices begin sample-together with no lag. Spoken words are kid-voiced clips in audio/glass/. */
  const GC_LINES = ["tap-the-glass", "listen", "sunny-chord", "moon-chord", "three-friends"];
  const GC_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let gcRunning = false;
  let gcGame = null;
  let gcTimers = [];
  let gcVoice = null;
  const gcVoices = {};
  let gcVoiceLoad = null;
  let gcLog = [];
  let gcSaid = [];
  let gcSrcs = [];
  let gcBus = null;
  let gcChords = 0;
  let gcHints = 0;
  let gcLastAct = 0;
  let gcLastCheer = -1e9;

  function gcLater(ms, fn) {
    const id = setTimeout(() => { gcTimers = gcTimers.filter((x) => x !== id); fn(); }, ms);
    gcTimers.push(id);
    return id;
  }
  function gcClearTimers() { gcTimers.forEach(clearTimeout); gcTimers = []; }
  function gcStopVoice() {
    if (!gcVoice || !audioCtx) { gcVoice = null; return; }
    const { src, gain } = gcVoice;
    gcVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function gcSay(key) {
    const buf = gcVoices[key];
    if (!buf || !audioCtx) return 0;
    gcStopVoice();
    gcSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      gcVoice = { src, gain, key };
      src.onended = () => { if (gcVoice && gcVoice.src === src) gcVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function gcLoadVoices() {
    if (gcVoiceLoad) return gcVoiceLoad;
    gcVoiceLoad = Promise.all(GC_LINES.map(async (k) => {
      try { gcVoices[k] = await decodeFromUrls(["audio/glass/" + k + ".m4a", "audio/glass/" + k + ".mp3"]); } catch (e) { /* the glass still sings */ }
    }));
    return gcVoiceLoad;
  }
  /* all seven natural notes decoded into AudioBuffers before the mode opens (whatever the quiz mode is) */
  async function gcEnsureNotes() {
    await Promise.all(GC_NOTES.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  /* A gentle compressor so three recordings summed never clip; every voice shares it, so it adds no offset
     between voices. */
  function gcOut() {
    if (gcBus && gcBus.context === audioCtx) return gcBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      gcBus = comp;
    } catch (e) { gcBus = masterGain; }
    return gcBus;
  }
  function gcFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.06);
      v.src.stop(t + 0.08);
    } catch (e) { /* already stopped */ }
  }
  /* Ring one or more of jj's recordings. Every voice gets the SAME start time on the audio clock, so a chord's
     notes begin together to the sample. A chord clears the single notes still ringing; single notes layer. */
  function gcRing(ids, chordMode) {
    if (!audioCtx) return null;
    stopSound();
    const out = gcOut();
    const t = audioCtx.currentTime + 0.01;
    if (chordMode) { gcSrcs.forEach((v) => gcFade(v, t)); gcSrcs = []; }
    const vol = ids.length > 1 ? 0.62 : 0.95;
    let dur = 0;
    ids.forEach((id) => {
      const buf = buffers[id];
      if (!buf) return;
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const gain = audioCtx.createGain();
        gain.gain.value = vol;
        src.connect(gain);
        gain.connect(out);
        const v = { src, gain, id, t };
        src.onended = () => { gcSrcs = gcSrcs.filter((x) => x !== v); };
        src.start(t);
        gcSrcs.push(v);
        dur = Math.max(dur, buf.duration);
      } catch (e) { /* ignore */ }
    });
    while (gcSrcs.length > 6) gcFade(gcSrcs.shift(), t);
    beat.duck(dur * 920);
    return { t, ms: Math.round(dur * 1000) };
  }
  function gcStopAll() {
    if (!audioCtx) { gcSrcs = []; return; }
    const t = audioCtx.currentTime;
    gcSrcs.forEach((v) => gcFade(v, t));
    gcSrcs = [];
  }
  function gcOnNote(id) {
    if (!gcRunning) return;
    gcClearTimers(); gcHintLoop();
    gcStopVoice();
    gcLastAct = performance.now();
    const r = gcRing([id], false);
    gcLog.push({ type: "note", notes: [id], at: r ? +r.t.toFixed(4) : null });
  }
  function gcOnListen(ids) {
    if (!gcRunning) return;
    gcClearTimers(); gcHintLoop();
    gcStopVoice();
    gcLastAct = performance.now();
    const r = gcRing(ids, true);
    gcLog.push({ type: "listen", notes: ids.slice(), at: r ? +r.t.toFixed(4) : null });
  }
  function gcOnChord(ids, ch) {
    if (!gcRunning) return;
    gcClearTimers(); gcHintLoop();
    gcStopVoice();
    gcLastAct = performance.now();
    gcChords += 1;
    const r = gcRing(ids, true);
    gcLog.push({ type: "chord", name: ch.name, notes: ids.slice(), at: r ? +r.t.toFixed(4) : null });
    const now = performance.now();
    if (now - gcLastCheer < 3500) return;
    gcLastCheer = now;
    gcLater(Math.max(900, r ? r.ms * 0.7 : 1200), () => {
      if (!gcRunning) return;
      gcSay(gcChords === 1 ? "three-friends" : (ch.mood === "moon" ? "moon-chord" : "sunny-chord"));
    });
  }
  function gcHintLoop() {
    gcLater(4000, () => {
      if (!gcRunning) return;
      if (performance.now() - gcLastAct > 12000 && gcHints < 3) { gcHints += 1; gcSay("tap-the-glass"); gcLastAct = performance.now(); }
      gcHintLoop();
    });
  }

  async function startGlass() {
    if (!window.GlassChoir) { console.error("Glass Choir missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await gcEnsureNotes();
      await Promise.race([gcLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    gcClearTimers();
    gcLog = []; gcSaid = []; gcChords = 0; gcHints = 0; gcLastCheer = -1e9; gcLastAct = performance.now();
    gcRunning = true;
    showScreen("glass");
    if (!gcGame) gcGame = window.GlassChoir.create($("gc-canvas"), { onNote: gcOnNote, onChord: gcOnChord, onListen: gcOnListen });
    gcGame.reset();
    startBeat(BEAT_PLAY);
    gcGame.start();
    /* "Listen!" then the window sings its first chord, then "Tap the glass friends!" */
    gcLater(500, () => {
      if (!gcRunning || gcLog.length) return;
      const ms = gcSay("listen");
      gcLater(Math.max(ms, 500) + 150, () => {
        if (!gcRunning || gcLog.length) return;
        gcGame.listen();
        gcLater(2100, () => { if (gcRunning && gcLog.length <= 1) { gcHints += 1; gcSay("tap-the-glass"); } });
      });
    });
    gcHintLoop();
  }

  function exitGlass() {
    if (!gcRunning) return;
    guardMenuClicks();
    gcRunning = false;
    gcClearTimers(); gcStopVoice(); gcStopAll();
    leaveBeat(false);
    stopSound();
    if (gcGame) gcGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireGlass() {
    $("mode-glass").addEventListener("click", () => startGlass());
    const cv = $("gc-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!gcRunning || !gcGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      gcGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    let rsz = 0;
    const onResize = () => {
      if (!gcRunning || !gcGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (gcRunning) gcGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("glass-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitGlass(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "glass" || !gcGame || e.repeat) return;
      if (e.key === "Escape") { exitGlass(); return; }
      if (e.key === "1" || e.key === "2" || e.key === "3") { e.preventDefault(); gcGame.tapPane(+e.key - 1); }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); gcGame.listen(); }
    });
  })();


  /* ---------- Sundae Chords (15th mode) ----------
     JAZZ SEVENTH CHORDS as ice-cream sundaes (js/sundae.js draws them). One tap anywhere builds the next chord:
     four scoops plop onto the cone low to high (the 1, 3, 5 and 7), each singing its own note, then the topper
     lands and all four sing together as one chord. Eight seventh chords (Ebmaj7, Cm7, D7, E7, A7, Bm7, F#m7b5,
     Bdim7), each with at least one black key. The little piano along the top plays a single note per tap. Every
     note is one of jj's recordings, decoded up front into AudioBuffers and scheduled on the audio clock (the roll
     one scoop at a time, then the four together on ONE start time). Spoken words are kid-voiced clips in audio/sundae/. */
  const SD_LINES = ["tap-to-scoop", "order-up", "yummy-chord", "eight-sundaes"];
  const SD_NOTES = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  let sdRunning = false;
  let sdGame = null;
  let sdTimers = [];
  let sdVoice = null;
  const sdVoices = {};
  let sdVoiceLoad = null;
  let sdLog = [];
  let sdSaid = [];
  let sdSrcs = [];
  let sdBus = null;
  let sdChords = 0;
  let sdHints = 0;
  let sdLastAct = 0;
  let sdLastCheer = -1e9;

  function sdLater(ms, fn) {
    const id = setTimeout(() => { sdTimers = sdTimers.filter((x) => x !== id); fn(); }, ms);
    sdTimers.push(id);
    return id;
  }
  function sdClearTimers() { sdTimers.forEach(clearTimeout); sdTimers = []; }
  function sdStopVoice() {
    if (!sdVoice || !audioCtx) { sdVoice = null; return; }
    const { src, gain } = sdVoice;
    sdVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function sdSay(key) {
    const buf = sdVoices[key];
    if (!buf || !audioCtx) return 0;
    sdStopVoice();
    sdSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      sdVoice = { src, gain, key };
      src.onended = () => { if (sdVoice && sdVoice.src === src) sdVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function sdLoadVoices() {
    if (sdVoiceLoad) return sdVoiceLoad;
    sdVoiceLoad = Promise.all(SD_LINES.map(async (k) => {
      try { sdVoices[k] = await decodeFromUrls(["audio/sundae/" + k + ".m4a", "audio/sundae/" + k + ".mp3"]); } catch (e) { /* the sundaes still sing */ }
    }));
    return sdVoiceLoad;
  }
  /* all twelve notes (black keys too) decoded into AudioBuffers before the mode opens */
  async function sdEnsureNotes() {
    await Promise.all(SD_NOTES.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function sdOut() {
    if (sdBus && sdBus.context === audioCtx) return sdBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      sdBus = comp;
    } catch (e) { sdBus = masterGain; }
    return sdBus;
  }
  function sdFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  /* one of jj's recordings at an exact audio-clock time; fadeAt (optional) makes it end cleanly */
  function sdStart(id, when, vol, fadeAt) {
    const buf = buffers[id];
    if (!buf) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      if (fadeAt) { gain.gain.setValueAtTime(vol, fadeAt - 0.05); gain.gain.linearRampToValueAtTime(0, fadeAt); }
      src.connect(gain);
      gain.connect(sdOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { sdSrcs = sdSrcs.filter((x) => x !== v); };
      src.start(when);
      if (fadeAt) src.stop(fadeAt + 0.02);
      sdSrcs.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function sdStopAll() {
    if (!audioCtx) { sdSrcs = []; return; }
    const t = audioCtx.currentTime;
    sdSrcs.forEach((v) => sdFade(v, t));
    sdSrcs = [];
  }
  /* The tap: stop whatever is still ringing at once (so the new sundae answers instantly), then roll the three
     scoops one by one and sing the chord with all three on the same start time. */
  function sdOnChord(ids, ch, info) {
    if (!sdRunning || !audioCtx) return;
    sdClearTimers(); sdHintLoop();
    sdStopVoice(); stopSound(); sdStopAll();
    sdLastAct = performance.now();
    const gap = info.gap, at = info.at;
    const t = audioCtx.currentTime + 0.01;
    let dur = 0;
    ids.forEach((id, i) => { const b = sdStart(id, t + i * gap, 0.78, t + at - 0.01); if (b) dur = Math.max(dur, b.duration); });
    const tc = t + at;
    ids.forEach((id) => { const b = sdStart(id, tc, ids.length > 3 ? 0.52 : 0.62, 0); if (b) dur = Math.max(dur, b.duration); });
    sdChords += 1;
    sdLog.push({ type: "chord", name: ch.name, notes: ids.slice(), roll: ids.map((x, i) => +(t + i * gap).toFixed(4)), chordAt: +tc.toFixed(4) });
    beat.duck((at + dur) * 920);
    const now = performance.now();
    if (!info.finale && now - sdLastCheer < 3500) return;
    sdLastCheer = now;
    sdLater(Math.round(at * 1000) + 1050, () => {
      if (!sdRunning) return;
      sdSay(info.finale ? "eight-sundaes" : (sdSaid.filter((k) => k === "order-up" || k === "yummy-chord").length % 2 ? "yummy-chord" : "order-up"));
    });
  }
  function sdOnKey(id) {
    if (!sdRunning || !audioCtx) return;
    sdClearTimers(); sdHintLoop();
    sdStopVoice(); stopSound();
    sdLastAct = performance.now();
    const t = audioCtx.currentTime + 0.01;
    const b = sdStart(id, t, 0.95, 0);
    while (sdSrcs.length > 6) sdFade(sdSrcs.shift(), t);
    sdLog.push({ type: "key", notes: [id], at: +t.toFixed(4) });
    if (b) beat.duck(b.duration * 920);
  }
  function sdHintLoop() {
    sdLater(4000, () => {
      if (!sdRunning) return;
      if (performance.now() - sdLastAct > 12000 && sdHints < 3) { sdHints += 1; sdSay("tap-to-scoop"); sdLastAct = performance.now(); }
      sdHintLoop();
    });
  }

  async function startSundae() {
    if (!window.SundaeChords) { console.error("Sundae Chords missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await sdEnsureNotes();
      await Promise.race([sdLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    sdClearTimers();
    sdLog = []; sdSaid = []; sdChords = 0; sdHints = 0; sdLastCheer = -1e9; sdLastAct = performance.now();
    sdRunning = true;
    showScreen("sundae");
    if (!sdGame) sdGame = window.SundaeChords.create($("sd-canvas"), { onChord: sdOnChord, onKey: sdOnKey });
    sdGame.reset();
    startBeat(BEAT_PLAY);
    sdGame.start();
    /* "Tap to scoop!" and the empty cone waits for the first tap */
    sdLater(500, () => { if (sdRunning && !sdLog.length) { sdHints += 1; sdSay("tap-to-scoop"); } });
    sdHintLoop();
  }

  function exitSundae() {
    if (!sdRunning) return;
    guardMenuClicks();
    sdRunning = false;
    sdClearTimers(); sdStopVoice(); sdStopAll();
    leaveBeat(false);
    stopSound();
    if (sdGame) sdGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireSundae() {
    $("mode-sundae").addEventListener("click", () => startSundae());
    const cv = $("sd-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!sdRunning || !sdGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      sdGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    let rsz = 0;
    const onResize = () => {
      if (!sdRunning || !sdGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (sdRunning) sdGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("sundae-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitSundae(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "sundae" || !sdGame || e.repeat) return;
      if (e.key === "Escape") { exitSundae(); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); sdGame.next(); }
    });
  })();


  /* ---------- Comet Drop (16th mode) ----------
     A plinko PHYSICS toy in outer space (js/comets.js draws it and runs the physics). Tap anywhere to drop a little
     comet; it tumbles down through seven rows of planets, one scale degree per row (top row 7, bottom row 1), and
     every bump makes that planet sing its note. Tap a planet itself and it sings at once. Comets that reach the
     bottom light the numbered sockets of the star nest; fill 1 to 7 and the planets sing 1 2 3 4 5 6 7 up the
     board. Every note is one of jj's recordings (audio/C4..B4), decoded up front and started the instant of the
     bump. The scale finale is scheduled on the audio clock. Spoken words are kid-voiced clips in audio/comets/,
     the cheers are the shared audio/cheers/ clips. */
  const CM_LINES = ["drop-a-star", "twinkle", "seven-stars"];
  const CM_CHEERS = ["hooray", "bravo", "wonderful", "yay"];
  const CM_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let cmRunning = false;
  let cmGame = null;
  let cmTimers = [];
  let cmVoice = null;
  const cmVoices = {};
  let cmVoiceLoad = null;
  let cmLog = [];
  let cmSaid = [];
  let cmSrcs = [];
  let cmBus = null;
  let cmHints = 0;
  let cmLastAct = 0;
  let cmLastNoteAt = {};

  function cmLater(ms, fn) {
    const id = setTimeout(() => { cmTimers = cmTimers.filter((x) => x !== id); fn(); }, ms);
    cmTimers.push(id);
    return id;
  }
  function cmClearTimers() { cmTimers.forEach(clearTimeout); cmTimers = []; }
  function cmStopVoice() {
    if (!cmVoice || !audioCtx) { cmVoice = null; return; }
    const { src, gain } = cmVoice;
    cmVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function cmSay(key) {
    const buf = cmVoices[key];
    if (!buf || !audioCtx) return 0;
    cmStopVoice();
    cmSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CM_CHEERS.indexOf(key) >= 0 ? CHEER_GAIN : 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      cmVoice = { src, gain, key };
      src.onended = () => { if (cmVoice && cmVoice.src === src) cmVoice = null; };
      src.start(0);
      beat.duck(buf.duration * 1000 + 150);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function cmLoadVoices() {
    if (cmVoiceLoad) return cmVoiceLoad;
    cmVoiceLoad = Promise.all(CM_LINES.map(async (k) => {
      try { cmVoices[k] = await decodeFromUrls(["audio/comets/" + k + ".m4a", "audio/comets/" + k + ".mp3"]); } catch (e) { /* the planets still sing */ }
    }).concat(CM_CHEERS.map(async (k) => {
      try { cmVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
    })));
    return cmVoiceLoad;
  }
  async function cmEnsureNotes() {
    await Promise.all(CM_NOTES.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function cmOut() {
    if (cmBus && cmBus.context === audioCtx) return cmBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      cmBus = comp;
    } catch (e) { cmBus = masterGain; }
    return cmBus;
  }
  function cmFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  /* one of jj's recordings at an exact audio-clock time (or right now) */
  function cmStart(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(cmOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { cmSrcs = cmSrcs.filter((x) => x !== v); };
      src.start(when);
      cmSrcs.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function cmStopAll() {
    if (!audioCtx) { cmSrcs = []; return; }
    const t = audioCtx.currentTime;
    cmSrcs.forEach((v) => cmFade(v, t));
    cmSrcs = [];
  }
  /* a planet was bumped: sing its note this instant. Many can ring at once; the oldest fade out. */
  function cmOnNote(id, deg, vol) {
    if (!cmRunning || !audioCtx) return;
    const nowMs = performance.now();
    if (nowMs - (cmLastNoteAt[id] || 0) < 45) return;
    cmLastNoteAt[id] = nowMs;
    cmLastAct = nowMs;
    const t = audioCtx.currentTime + 0.005;
    const b = cmStart(id, t, 0.85 * vol);
    while (cmSrcs.length > 9) cmFade(cmSrcs.shift(), t);
    cmLog.push({ type: "note", id, deg: deg + 1, at: +t.toFixed(4) });
    if (cmLog.length > 400) cmLog.splice(0, 200);
    if (b) beat.duck(Math.min(900, b.duration * 500));
  }
  /* the star nest is full: the planets sing 1 2 3 4 5 6 7 up the board on the audio clock, then cheers */
  function cmOnScale(ids, step, vol) {
    if (!cmRunning || !audioCtx) return;
    cmClearTimers(); cmHintLoop();
    cmStopVoice(); cmStopAll();
    const t = audioCtx.currentTime + 0.5;
    ids.forEach((id, i) => cmStart(id, t + i * step, vol));
    cmLog.push({ type: "scale", notes: ids.slice(), at: +t.toFixed(4), step });
    beat.duck(ids.length * step * 1000 + 800);
    cmLater(Math.round((0.5 + ids.length * step) * 1000) + 500, () => {
      if (!cmRunning) return;
      const ms = cmSay("seven-stars");
      cmLater(Math.max(ms, 600) + 250, () => { if (cmRunning) cmSay(CM_CHEERS[Math.floor(Math.random() * CM_CHEERS.length)]); });
    });
  }
  function cmOnWow() {
    if (!cmRunning || cmVoice) return;
    cmLater(250, () => { if (cmRunning && !cmVoice) cmSay("twinkle"); });
  }
  function cmHintLoop() {
    cmLater(4000, () => {
      if (!cmRunning) return;
      if (performance.now() - cmLastAct > 12000 && cmHints < 3) { cmHints += 1; cmSay("drop-a-star"); cmLastAct = performance.now(); }
      cmHintLoop();
    });
  }

  async function startComets() {
    if (!window.CometDrop) { console.error("Comet Drop missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await cmEnsureNotes();
      await Promise.race([cmLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    cmClearTimers();
    cmLog = []; cmSaid = []; cmHints = 0; cmLastAct = performance.now(); cmLastNoteAt = {};
    cmRunning = true;
    showScreen("comets");
    if (!cmGame) cmGame = window.CometDrop.create($("cm-canvas"), { onNote: cmOnNote, onScale: cmOnScale, onWow: cmOnWow });
    cmGame.reset();
    startBeat(BEAT_PLAY);
    cmGame.start();
    /* "Drop a star!" and one comet falls by itself to show how it works */
    cmLater(500, () => { if (cmRunning && !cmGame.state().drops) { cmHints += 1; const ms = cmSay("drop-a-star"); cmLater(Math.max(ms, 600), () => { if (cmRunning && !cmGame.state().drops) cmGame.drop(cmGame.emptyPoint().x); }); } });
    cmHintLoop();
  }

  function exitComets() {
    if (!cmRunning) return;
    guardMenuClicks();
    cmRunning = false;
    cmClearTimers(); cmStopVoice(); cmStopAll();
    leaveBeat(false);
    stopSound();
    if (cmGame) cmGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireComets() {
    $("mode-comets").addEventListener("click", () => startComets());
    const cv = $("cm-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!cmRunning || !cmGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      cmGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    let rsz = 0;
    const onResize = () => {
      if (!cmRunning || !cmGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (cmRunning) cmGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("comets-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitComets(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "comets" || !cmGame || e.repeat) return;
      if (e.key === "Escape") { exitComets(); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); cmGame.drop(cmGame.emptyPoint().x + (Math.random() - 0.5) * 200); }
    });
  })();


  /* ---------- Little Jazz Club (17th mode) ----------
     Four public-domain jazz standards (js/jazz-data.js), the first eight bars of each, played by two friends who take
     turns so nothing gets muddy: Toot plays the TUNE (one tap = the next melody note, in the child's own rhythm), Plink
     plays the CHORDS (one tap = the next chord of the changes, struck low to high like Sundae Chords), then BOTH play
     together one tap at a time, then the whole band plays the eight bars by itself, swung, on the shared beat
     (js/beat.js is restarted so the band's first note lands on the beat's downbeat). Every sound is one of jj's
     recordings (audio/C4..B4 with the black keys) started on the audio clock; the melody is never cut by a chord and a
     chord is only cut by the next chord. The spoken lines are kid-voiced clips in audio/jazz/, the cheers are the
     shared audio/cheers/ clips. js/jazzclub.js draws everything and decides what each tap means. */
  const JZ_LINES = ["tap-the-tune", "now-chords", "together", "band-time"];
  const JZ_CHEERS = ["hooray", "bravo", "wonderful", "yay", "hurrah", "well-done"];
  const JZ_IDS = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  let jzRunning = false;
  let jzGame = null;
  let jzVoice = null;
  const jzVoices = {};
  let jzVoiceLoad = null;
  let jzLog = [];
  let jzSaid = [];
  let jzSrcs = [];
  let jzMelV = [];
  let jzChdV = [];
  let jzBus = null;
  let jzLastCheer = "";
  let jzBandInfo = null;

  function jzStopVoice() {
    if (!jzVoice || !audioCtx) { jzVoice = null; return; }
    const { src, gain } = jzVoice;
    jzVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function jzSay(key) {
    const buf = jzVoices[key];
    if (!buf || !audioCtx) return 0;
    jzStopVoice();
    jzSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = JZ_CHEERS.indexOf(key) >= 0 || key === "the-end" ? CHEER_GAIN : 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      jzVoice = { src, gain, key };
      src.onended = () => { if (jzVoice && jzVoice.src === src) jzVoice = null; };
      src.start(0);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function jzCheer(which) {
    let key = which === "The End!" ? "the-end" : "";
    if (!key) {
      const pool = JZ_CHEERS.filter((k) => k !== jzLastCheer);
      key = pool[Math.floor(Math.random() * pool.length)];
    }
    jzLastCheer = key;
    jzSay(key);
  }
  function jzLoadVoices() {
    if (jzVoiceLoad) return jzVoiceLoad;
    jzVoiceLoad = Promise.all(JZ_LINES.map(async (k) => {
      try { jzVoices[k] = await decodeFromUrls(["audio/jazz/" + k + ".m4a", "audio/jazz/" + k + ".mp3"]); } catch (e) { /* the tunes still play */ }
    }).concat(JZ_CHEERS.concat(["the-end"]).map(async (k) => {
      try { jzVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
    })));
    return jzVoiceLoad;
  }
  async function jzEnsureNotes() {
    await Promise.all(JZ_IDS.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function jzOut() {
    if (jzBus && jzBus.context === audioCtx) return jzBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      jzBus = comp;
    } catch (e) { jzBus = masterGain; }
    return jzBus;
  }
  function jzFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  /* one of jj's recordings at an exact audio-clock time; stopAt (optional) fades it out at that time */
  function jzTone(id, when, vol, stopAt) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      if (stopAt && stopAt > when + 0.08) { gain.gain.setValueAtTime(vol, stopAt - 0.05); gain.gain.linearRampToValueAtTime(0, stopAt); }
      src.connect(gain);
      gain.connect(jzOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { jzSrcs = jzSrcs.filter((x) => x !== v); jzMelV = jzMelV.filter((x) => x !== v); jzChdV = jzChdV.filter((x) => x !== v); };
      src.start(when);
      if (stopAt && stopAt > when + 0.08) src.stop(stopAt + 0.02);
      jzSrcs.push(v);
      return v;
    } catch (e) { return null; }
  }
  function jzStopAll() {
    jzStopVoice();
    jzBandInfo = null;
    if (!audioCtx) { jzSrcs = []; jzMelV = []; jzChdV = []; return; }
    const t = audioCtx.currentTime;
    jzSrcs.forEach((v) => jzFade(v, t));
    jzSrcs = []; jzMelV = []; jzChdV = [];
  }
  /* a chord struck low to high (a quick comping strum), quieter when it sits under the tune */
  function jzStrum(tones, when, vol, stopAt, gap) {
    const norm = Math.sqrt(4 / Math.max(3, tones.length));
    const out = [];
    tones.forEach((p, i) => {
      const v = jzTone(JZ_IDS[p - 60], when + i * gap, vol * norm, stopAt);
      if (v) out.push(v);
    });
    return out;
  }
  /* one tap: the next melody note, the next chord, or both at the same instant */
  function jzOnPlay(ev) {
    if (!jzRunning || !audioCtx) return;
    jzStopVoice();
    const t = audioCtx.currentTime + 0.006;
    if (ev.mel) {
      jzMelV.forEach((v) => jzFade(v, t));
      const v = jzTone(JZ_IDS[ev.mel.p - 60], t, ev.kind === "both" ? 1.1 : 0.95, 0);
      jzMelV = v ? [v] : [];
      if (v) beat.duck(Math.min(900, buffers[v.id].duration * 500));
    }
    if (ev.chord) {
      jzChdV.forEach((v) => jzFade(v, t));
      jzChdV = jzStrum(ev.chord.tones, t, (ev.kind === "both" || ev.mel) ? 0.3 : 0.75, 0, 0.02); /* v7y: soft chords whenever the melody sings too */
      beat.duck(900);
    }
    jzLog.push({ type: ev.kind, mel: ev.mel ? JZ_IDS[ev.mel.p - 60] : null, chord: ev.chord ? ev.chord.name : null, tones: ev.chord ? ev.chord.tones.map((p) => JZ_IDS[p - 60]) : null, at: +t.toFixed(4) });
    if (jzLog.length > 300) jzLog.splice(0, 150);
  }
  /* the band plays the eight bars by itself: notes and comping on the audio clock, swung, on the beat */
  function jzOnBand(p, delayMs, songIdx) {
    if (!jzRunning || !audioCtx) return;
    jzStopAll();
    const tb = audioCtx.currentTime;
    let t0 = tb + delayMs / 1000;
    if (beat.isEnabled()) {
      beat.stop(true);
      startBeat(BEAT_PLAY);
      if (beat.isOn()) t0 = tb + 0.08;
    }
    p.notes.forEach((n) => { jzTone(JZ_IDS[n.p - 60], t0 + n.t, 1.25, t0 + n.end); });
    p.chords.forEach((c) => {
      c.hits.forEach((h, k) => {
        const next = c.hits[k + 1], stopAt = t0 + (next ? next.t : c.end + 0.35) - 0.03;
        jzStrum(c.tones, t0 + h.t, h.strong ? 0.27 : 0.2, stopAt, 0.014);
      });
    });
    beat.duck(Math.round((p.length + 1.2) * 1000));
    jzBandInfo = { t0: +t0.toFixed(4), song: songIdx, notes: p.notes.length, chords: p.chords.length, length: +p.length.toFixed(3) };
    jzLog.push({ type: "band", song: songIdx, at: +t0.toFixed(4), notes: p.notes.map((n) => JZ_IDS[n.p - 60]), starts: p.notes.map((n) => +(t0 + n.t).toFixed(3)), chords: p.chords.map((c) => c.name) });
  }

  async function startJazz() {
    if (!window.JazzClub || !window.JAZZ_DATA) { console.error("Jazz Club missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await jzEnsureNotes();
      await Promise.race([jzLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    jzLog = []; jzSaid = []; jzBandInfo = null; jzLastCheer = "";
    jzRunning = true;
    showScreen("jazz");
    if (!jzGame) jzGame = window.JazzClub.create($("jz-canvas"), { play: jzOnPlay, band: jzOnBand, stop: jzStopAll, cheer: jzCheer, say: jzSay });
    jzGame.reset();
    startBeat(BEAT_PLAY);
    jzGame.start();
    setTimeout(() => { if (jzRunning && !jzGame.state().steps) jzSay("tap-the-tune"); }, 500);
  }

  function exitJazz() {
    if (!jzRunning) return;
    guardMenuClicks();
    jzRunning = false;
    jzStopAll();
    leaveBeat(false);
    stopSound();
    if (jzGame) jzGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireJazz() {
    $("mode-jazz").addEventListener("click", () => startJazz());
    const cv = $("jz-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!jzRunning || !jzGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      jzGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    let rsz = 0;
    const onResize = () => {
      if (!jzRunning || !jzGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (jzRunning) jzGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("jazz-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitJazz(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "jazz" || !jzGame || e.repeat) return;
      if (e.key === "Escape") { exitJazz(); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); jzGame.step(); }
    });
  })();


  /* ---------- Twin Eggs (18th mode) ----------
     An ear-memory game (js/twineggs.js draws it and decides what each tap means). Every egg in the meadow hides a
     chick that sings one of jj's notes; tap an egg and its chick sings, tap a second egg and if it sings the same
     note the two are twins (they sing it together and stay out), if not they tuck back in. Tap an open chick to hear
     its note again. Each level has more twin pairs and closer notes; when all the twins are out they sing their
     notes up the meadow, lowest to highest, while the scale-degree numbers light up. Every note is one of jj's
     recordings (audio/C4..B4), decoded up front and started on the tap; only one note rings at a time so the ear can
     compare. Spoken words are kid-voiced clips in audio/twins/, the cheers are the shared audio/cheers/ clips.
     No drum beat on purpose: the child is listening for pitch. */
  const TE_LINES = ["tap-an-egg", "find-the-twin", "twins", "all-found"];
  const TE_CHEERS = ["hooray", "bravo", "wonderful", "yay", "hurrah", "well-done"];
  const TE_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let teRunning = false;
  let teGame = null;
  let teTimers = [];
  let teVoice = null;
  const teVoices = {};
  let teVoiceLoad = null;
  let teLog = [];
  let teSaid = [];
  let teSrcs = [];
  let teBus = null;
  let teHints = 0;

  function teLater(ms, fn) {
    const id = setTimeout(() => { teTimers = teTimers.filter((x) => x !== id); fn(); }, ms);
    teTimers.push(id);
    return id;
  }
  function teClearTimers() { teTimers.forEach(clearTimeout); teTimers = []; }
  function teStopVoice() {
    if (!teVoice || !audioCtx) { teVoice = null; return; }
    const { src, gain } = teVoice;
    teVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function teSay(key, onDone) {
    const buf = teVoices[key];
    if (!buf || !audioCtx) { if (onDone) onDone(); return 0; }
    teStopVoice();
    teSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = TE_CHEERS.indexOf(key) >= 0 ? CHEER_GAIN : 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      teVoice = { src, gain, key };
      src.onended = () => {
        if (teVoice && teVoice.src === src) teVoice = null;
        if (onDone && teRunning) onDone();
      };
      src.start(0);
      return Math.round(buf.duration * 1000);
    } catch (e) { if (onDone) onDone(); return 0; }
  }
  function teLoadVoices() {
    if (teVoiceLoad) return teVoiceLoad;
    teVoiceLoad = Promise.all(TE_LINES.map(async (k) => {
      try { teVoices[k] = await decodeFromUrls(["audio/twins/" + k + ".m4a", "audio/twins/" + k + ".mp3"]); } catch (e) { /* the chicks still sing */ }
    }).concat(TE_CHEERS.map(async (k) => {
      try { teVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
    })));
    return teVoiceLoad;
  }
  async function teEnsureNotes() {
    await Promise.all(TE_NOTES.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function teOut() {
    if (teBus && teBus.context === audioCtx) return teBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      teBus = comp;
    } catch (e) { teBus = masterGain; }
    return teBus;
  }
  function teFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  function teStart(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(teOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { teSrcs = teSrcs.filter((x) => x !== v); };
      src.start(when);
      teSrcs.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function teStopAll() {
    if (!audioCtx) { teSrcs = []; return; }
    const t = audioCtx.currentTime;
    teSrcs.forEach((v) => teFade(v, t));
    teSrcs = [];
  }
  /* an egg opened (or a chick was tapped again): its note sings now, and the one before it stops so the ear can compare */
  function teOnNote(id, deg, vol, kind) {
    if (!teRunning || !audioCtx) return;
    teStopVoice(); teStopAll();
    const t = audioCtx.currentTime + 0.005;
    teStart(id, t, 0.9 * vol);
    teLog.push({ type: "note", kind, id, deg: deg + 1, at: +t.toFixed(4) });
    if (teLog.length > 300) teLog.splice(0, 150);
  }
  /* twins found: they sing their note together once more, and the first pair of each level gets a "Twins!" */
  function teOnMatch(deg, first, last) {
    if (!teRunning || !audioCtx) return;
    teStopAll();
    const t = audioCtx.currentTime + 0.005;
    teStart(TE_NOTES[deg], t, 1.0);
    teLog.push({ type: "match", id: TE_NOTES[deg], deg: deg + 1, first, last, at: +t.toFixed(4) });
    if (first && !last) teLater(1100, () => { if (teRunning && !teVoice) teSay("twins"); });
  }
  /* all twins are out: they sing up the meadow, lowest to highest, on the audio clock, then "All the twins!" and a cheer (waiting on real ended events so nothing ever clips) */
  function teOnWin(degs, step, level, onAllDone) {
    if (!teRunning || !audioCtx) { if (onAllDone) onAllDone(); return; }
    teClearTimers(); teStopVoice(); teStopAll();
    const t = audioCtx.currentTime + 0.55;
    let lastEnd = t + degs.length * step;
    degs.forEach((d, i) => {
      const when = t + i * step;
      const buf = teStart(TE_NOTES[d], when, 0.95);
      if (buf && when + Math.min(buf.duration, 1.3) > lastEnd) lastEnd = when + Math.min(buf.duration, 1.3);
    });
    teLog.push({ type: "win", notes: degs.map((d) => TE_NOTES[d]), at: +t.toFixed(4), step });
    const waitMs = Math.max(400, Math.round((lastEnd - audioCtx.currentTime) * 1000) + 250);
    teLater(waitMs, () => {
      if (!teRunning) return;
      teSay("all-found", () => {
        if (!teRunning) return;
        teLater(180, () => {
          if (!teRunning) return;
          teSay(TE_CHEERS[Math.floor(Math.random() * TE_CHEERS.length)], () => {
            if (onAllDone && teRunning) onAllDone();
          });
        });
      });
    });
  }
  function teOnSkip() { teClearTimers(); teStopVoice(); teStopAll(); }
  function teOnHint() {
    if (!teRunning || teVoice || teHints >= 6) return;
    teHints += 1;
    teSay("find-the-twin");
  }
  function teOnLevel(level) {
    teLog.push({ type: "level", level: level + 1 });
    if (level === 0 && teHints === 0) teLater(700, () => { if (teRunning && teGame && !teGame.state().taps) teSay("tap-an-egg"); });
  }

  async function startTwins() {
    if (!window.TwinEggs) { console.error("Twin Eggs missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await teEnsureNotes();
      await Promise.race([teLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    teClearTimers();
    if (beat.isOn()) beat.stop(true);
    teLog = []; teSaid = []; teHints = 0;
    teRunning = true;
    showScreen("twins");
    if (!teGame) teGame = window.TwinEggs.create($("te-canvas"), { onNote: teOnNote, onMatch: teOnMatch, onWin: teOnWin, onSkip: teOnSkip, onHint: teOnHint, onLevel: teOnLevel });
    teGame.start();
    teGame.reset();
  }

  function exitTwins() {
    if (!teRunning) return;
    guardMenuClicks();
    teRunning = false;
    teClearTimers(); teStopVoice(); teStopAll();
    stopSound();
    if (teGame) teGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireTwins() {
    $("mode-twins").addEventListener("click", () => startTwins());
    const cv = $("te-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!teRunning || !teGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      teGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    let rsz = 0;
    const onResize = () => {
      if (!teRunning || !teGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (teRunning) teGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("twins-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitTwins(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "twins" || !teGame || e.repeat) return;
      if (e.key === "Escape") exitTwins();
    });
  })();


  /* ---------- Star Weavers (19th mode) ----------
     Connect-the-stars (js/starweavers.js draws it and decides what each tap means). A night sky of big numbered
     glowing dots; every dot is one of jj's notes (its colour is that note's colour) and it sings the moment it is
     tapped. Tap the glowing next dot (or drag a finger through it) and a ribbon of light weaves over to it; connect
     the last dot and the line-drawing closes, flashes and comes alive as a little star creature that sings the tune it
     was drawn with (Mary Had a Little Lamb, Twinkle, Ode to Joy, Row Row Row Your Boat, Frere Jacques; first notes of each),
     one note per beat of the shared 96 BPM beat (js/beat.js, ducked under the notes), on the audio clock. Tap the
     creature and it sings again at once. A tap on any dot plays its note and cuts the one before. Every note is one of
     jj's recordings (audio/C4..B4); spoken words are kid-voiced clips in audio/stars/, cheers are audio/cheers/. */
  const SW_LINES = ["connect-the-stars", "it-is-alive", "next-one"];
  const SW_CHEERS = ["hooray", "bravo", "wonderful", "yay", "hurrah", "well-done"];
  const SW_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let swRunning = false;
  let swGame = null;
  let swTimers = [];
  let swVoice = null;
  const swVoices = {};
  let swVoiceLoad = null;
  let swLog = [];
  let swSaid = [];
  let swSrcs = [];
  let swBus = null;
  let swHints = 0;
  let swChordLog = [];   // v7y: chords played under the tune
  /* v7y: the chord under each star of each picture's tune (picture order), warm and sample-synced under jj's melody note */
  const SW_CHORDS = {
    cat: ["C", "G7", "C", "G7", "C", "C", "C"],
    fish: ["C", "C", "C", "C", "F", "F", "C"],
    bird: ["C", "C", "F", "C", "C", "F", "C", "G7"],
    rocket: ["C", "C", "C", "G7", "C", "C", "G7", "C"],
    bunny: ["C", "G7", "C", "C", "C", "G7", "C", "C"]
  };
  const SW_DEG_CHORD = ["C", "G7", "C", "F", "C", "F", "G7"];
  function swChordForDot(deg) {
    try {
      const g = swGame && swGame.state();
      const name = g && g.name;
      const list = name && SW_CHORDS[name];
      if (list && g.next > 0 && g.next <= list.length && (g.phase === "draw" || g.phase === "close")) {
        // the dot just connected is dots[next-1]; only trust it when it is the next one in drawing order
        return list[Math.min(list.length - 1, g.next - 1)];
      }
    } catch (e) { /* fall through */ }
    return SW_DEG_CHORD[deg] || "C";
  }

  function swLater(ms, fn) {
    const id = setTimeout(() => { swTimers = swTimers.filter((x) => x !== id); fn(); }, ms);
    swTimers.push(id);
    return id;
  }
  function swClearTimers() { swTimers.forEach(clearTimeout); swTimers = []; }
  function swStopVoice() {
    if (!swVoice || !audioCtx) { swVoice = null; return; }
    const { src, gain } = swVoice;
    swVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function swSay(key) {
    const buf = swVoices[key];
    if (!buf || !audioCtx) return 0;
    swStopVoice();
    swSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = SW_CHEERS.indexOf(key) >= 0 ? CHEER_GAIN : 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      swVoice = { src, gain, key };
      src.onended = () => { if (swVoice && swVoice.src === src) swVoice = null; };
      src.start(0);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function swLoadVoices() {
    if (swVoiceLoad) return swVoiceLoad;
    swVoiceLoad = Promise.all(SW_LINES.map(async (k) => {
      try { swVoices[k] = await decodeFromUrls(["audio/stars/" + k + ".m4a", "audio/stars/" + k + ".mp3"]); } catch (e) { /* the stars still sing */ }
    }).concat(SW_CHEERS.map(async (k) => {
      try { swVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
    })));
    return swVoiceLoad;
  }
  async function swEnsureNotes() {
    await Promise.all(SW_NOTES.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function swOut() {
    if (swBus && swBus.context === audioCtx) return swBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      swBus = comp;
    } catch (e) { swBus = masterGain; }
    return swBus;
  }
  function swFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  /* one of jj's recordings, started at `when` on the audio clock; if `cutAt` is given it fades out there so a tune stays one voice */
  function swStart(id, when, vol, cutAt) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(swOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { swSrcs = swSrcs.filter((x) => x !== v); };
      src.start(when);
      if (cutAt) {
        gain.gain.setValueAtTime(vol, cutAt - 0.05);
        gain.gain.linearRampToValueAtTime(0, cutAt + 0.04);
        src.stop(cutAt + 0.06);
      }
      swSrcs.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function swStopAll() {
    if (!audioCtx) { swSrcs = []; return; }
    const t = audioCtx.currentTime;
    swSrcs.forEach((v) => swFade(v, t));
    swSrcs = [];
  }
  /* a star was tapped: its note sings now and the one before it stops */
  function swOnNote(id, deg, vol, kind) {
    if (!swRunning || !audioCtx) return;
    swClearTimers(); swStopVoice(); swStopAll();
    stopChordVoices("stars");
    const t = audioCtx.currentTime + 0.005;
    const b = swStart(id, t, 0.92 * vol);
    if (b) beat.duck(Math.min(900, b.duration * 500));
    const cn = kind === "next" ? swChordForDot(deg) : (SW_DEG_CHORD[deg] || "C");
    const cv = playSongChord("stars", cn, t, 0.2, Math.max(1.4, Math.min(3.0, b ? b.duration : 2)), swOut());
    swChordLog.push({ how: "tap", kind, chord: cn, notes: cv.map((v) => v.id), at: +t.toFixed(4) });
    swLog.push({ type: "note", kind, id, deg: deg + 1, at: +t.toFixed(4) });
    if (swLog.length > 300) swLog.splice(0, 150);
  }
  /* the creature sings its tune: one note per beat on the audio clock, each one cutting the one before */
  function swOnSing(degs, step, delay, first) {
    if (!swRunning || !audioCtx) return;
    swClearTimers(); swStopVoice(); swStopAll();
    stopChordVoices("stars");
    const t0 = audioCtx.currentTime + delay;
    degs.forEach((d, i) => { swStart(SW_NOTES[d], t0 + i * step, 1.0, i < degs.length - 1 ? t0 + (i + 1) * step : 0); });
    /* v7y: chords under the creature's tune, struck with the melody note where the chord changes (and every two notes) */
    const picName = swGame ? swGame.state().name : null;
    const list = (picName && SW_CHORDS[picName]) || degs.map((d) => SW_DEG_CHORD[d] || "C");
    let prev = null, since = 0;
    degs.forEach((d, i) => {
      const cn = list[i] || "C";
      if (cn !== prev || since >= 2) {
        const hold = Math.max(1.2, Math.min(2.6, step * 2.4));
        const cv = playSongChord("stars", cn, t0 + i * step, 0.2, hold, swOut());
        swChordLog.push({ how: "sing", i, chord: cn, notes: cv.map((v) => v.id), at: +(t0 + i * step).toFixed(4) });
        since = 0;
      }
      prev = cn; since += 1;
    });
    if (swChordLog.length > 300) swChordLog.splice(0, 150);
    beat.duck(Math.round((delay + degs.length * step + 0.8) * 1000));
    swLog.push({ type: "sing", first, notes: degs.map((d) => SW_NOTES[d]), starts: degs.map((d, i) => +(t0 + i * step).toFixed(3)), at: +t0.toFixed(4), step });
    if (first) {
      const wait = Math.round((delay + degs.length * step + 0.7) * 1000);
      swLater(wait, () => {
        if (!swRunning) return;
        const ms = swSay("it-is-alive");
        swLater(Math.max(ms, 600) + 150, () => { if (swRunning) swSay(SW_CHEERS[Math.floor(Math.random() * SW_CHEERS.length)]); });
      });
    }
  }
  function swOnSkip() { swClearTimers(); swStopVoice(); swStopAll(); stopChordVoices("stars"); }
  function swOnHint() {
    if (!swRunning || swVoice || swHints >= 5) return;
    swHints += 1;
    swSay("connect-the-stars");
  }
  function swOnPicture(idx, first) {
    swLog.push({ type: "picture", idx });
    if (first && swHints === 0) swLater(800, () => { if (swRunning && swGame && !swGame.state().taps) swSay("connect-the-stars"); });
    else if (!first) swLater(150, () => { if (swRunning && !swVoice && swGame && !swGame.state().ptaps) swSay("next-one"); });
  }

  async function startStars() {
    if (!window.StarWeavers) { console.error("Star Weavers missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await swEnsureNotes();
      await ensureChordNotes();
      await Promise.race([swLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    swClearTimers();
    swLog = []; swSaid = []; swHints = 0;
    swRunning = true;
    showScreen("stars");
    if (!swGame) swGame = window.StarWeavers.create($("sw-canvas"), { onNote: swOnNote, onSing: swOnSing, onSkip: swOnSkip, onHint: swOnHint, onPicture: swOnPicture, onStopPlay: () => { swClearTimers(); swStopVoice(); swStopAll(); stopChordVoices("stars"); } });
    swGame.start();
    swGame.reset(0);
    startBeat(BEAT_PLAY);
  }

  function exitStars() {
    if (!swRunning) return;
    guardMenuClicks();
    swRunning = false;
    swClearTimers(); swStopVoice(); swStopAll();
    stopChordVoices("stars");
    leaveBeat(false);
    stopSound();
    if (swGame) swGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireStars() {
    $("mode-stars").addEventListener("click", () => startStars());
    const cv = $("sw-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!swRunning || !swGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      swGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    cv.addEventListener("pointermove", (e) => {
      if (!swRunning || !swGame || !(e.buttons || e.pointerType === "touch")) return;
      const r = cv.getBoundingClientRect();
      swGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    const onResize = () => {
      if (!swRunning || !swGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (swRunning) swGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("stars-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitStars(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "stars" || !swGame || e.repeat) return;
      if (e.key === "Escape") exitStars();
    });
  })();

  /* ---------- Lily Pad Loop (20th mode) ----------
     A looping sequencer as a night pond (js/lilyloop.js draws it). Eight lily pads in a ring, a dragonfly flies round on the
     shared 96 BPM beat, one pad per beat (the loop clock starts together with js/beat.js, so every pad lands on a beat), and each
     frog it passes sings its note: jj's recordings (audio/C4..B4) started on the audio clock a little ahead of time, each one
     cutting the one before so the tune stays one voice. Tap a pad: its frog switches at once to the next note and sings it (the
     loop keeps going and plays the new note next lap). Tap the lotus: a surprise tune fills the ring. Cheers are audio/cheers/. */
  const LP_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  const LP_CHEERS = ["hooray", "bravo", "wonderful", "yay", "hurrah", "well-done"];
  const LP_STEP = 60 / 96;
  let lpRunning = false;
  let lpGame = null;
  let lpT0 = null;
  let lpNext = 0;
  let lpTimer = 0;
  let lpSrcs = [];
  let lpPrev = null;
  let lpBus = null;
  let lpLog = [];
  let lpCheer = null;
  let lpChordLog = [];    // v7y
  let lpChordKey = "";    // v7y: tune + lap of the last chord decision
  /* v7y: chords under each of the lotus surprise tunes (one chord per pad slot, null = rest / let ring) */
  const LP_TUNE_CHORDS = [
    ["C", "C", "C", "C", "F", "F", "C", null],
    ["C", "G7", "C", "G7", "C", "C", "C", null],
    ["C", "C", "F", "C", "C", "F", "C", "G7"],
    ["C", "C", "G7", "G7", "C", "C", "G7", null],
    ["G7", "G7", "C", "C", "G7", "G7", "C", null],
    ["C", "C", "C", "G7", "G7", "G7", "G7", "G7"],
    ["C", "C", "C", "G7", "C", "G7", "C", null],
    ["C", "G7", "C", "G7", "F", "F", "G7", null]
  ];
  function lpTuneIndex(slots) {
    const T = window.LilyLoop && window.LilyLoop.TUNES;
    if (!T || !slots) return -1;
    for (let k = 0; k < T.length; k++) if (T[k].length === slots.length && T[k].every((v, i) => v === slots[i])) return k;
    return -1;
  }
  const lpVoices = {};
  let lpVoiceLoad = null;

  function lpOut() {
    if (lpBus && lpBus.context === audioCtx) return lpBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      lpBus = comp;
    } catch (e) { lpBus = masterGain; }
    return lpBus;
  }
  function lpFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  /* start a note at "when"; the previous note of the loop fades out right there so only one frog sings at a time */
  function lpStart(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      if (lpPrev) lpFade(lpPrev, when);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(lpOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { lpSrcs = lpSrcs.filter((x) => x !== v); };
      src.start(when);
      lpSrcs.push(v);
      lpPrev = v;
      return buf;
    } catch (e) { return null; }
  }
  function lpStopAll() {
    if (!audioCtx) { lpSrcs = []; lpPrev = null; return; }
    const t = audioCtx.currentTime;
    lpSrcs.forEach((v) => lpFade(v, t));
    lpSrcs = []; lpPrev = null;
  }
  function lpTick() {
    if (!lpRunning || !audioCtx || !lpGame || lpT0 == null) return;
    if (audioCtx.state !== "running") return;
    const ahead = audioCtx.currentTime + 0.18;
    if (lpNext * LP_STEP + lpT0 < audioCtx.currentTime - 0.05) lpNext = Math.ceil((audioCtx.currentTime - lpT0) / LP_STEP);
    while (lpT0 + lpNext * LP_STEP < ahead) {
      const slot = lpNext % 8;
      const deg = lpGame.slots()[slot];
      const when = lpT0 + lpNext * LP_STEP;
      if (deg >= 0) {
        lpStart(LP_NOTES[deg], when, 0.92);
        lpLog.push({ type: "loop", slot, id: LP_NOTES[deg], at: +when.toFixed(4) });
        if (lpLog.length > 300) lpLog.splice(0, 150);
      }
      /* v7y: while the ring holds one of the lotus surprise tunes, warm chords ring under the frogs' melody */
      const slots = lpGame.slots();
      const ti = lpTuneIndex(slots);
      if (ti >= 0) {
        const cn = LP_TUNE_CHORDS[ti] ? LP_TUNE_CHORDS[ti][slot] : null;
        if (cn && (slot % 2 === 0 || cn !== LP_TUNE_CHORDS[ti][slot - 1])) {
          const cv = playSongChord("lily", cn, when, 0.17, LP_STEP * 2.3, lpOut());
          lpChordLog.push({ tune: ti, slot, chord: cn, notes: cv.map((v) => v.id), at: +when.toFixed(4) });
          if (lpChordLog.length > 300) lpChordLog.splice(0, 150);
        }
      } else if ((chordBuckets.lily || []).length) {
        stopChordVoices("lily");
      }
      lpNext += 1;
    }
  }
  async function lpEnsure() {
    await Promise.all(LP_NOTES.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
    if (!lpVoiceLoad) {
      lpVoiceLoad = Promise.all(LP_CHEERS.map(async (k) => {
        try { lpVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
      }));
    }
  }
  function lpSayCheer() {
    const k = LP_CHEERS[Math.floor(Math.random() * LP_CHEERS.length)];
    const buf = lpVoices[k];
    if (!buf || !audioCtx) return;
    try {
      if (lpCheer) { try { lpCheer.stop(); } catch (e) { /* ignore */ } }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      lpCheer = src;
      src.start(audioCtx.currentTime + 0.1);
    } catch (e) { /* ignore */ }
  }
  /* a pad was tapped: its note sings now, over the loop (the loop's current note stops) */
  function lpOnPad(i, deg) {
    if (!lpRunning || !audioCtx) return;
    lpStopAll();
    stopChordVoices("lily");
    if (deg < 0) { lpLog.push({ type: "pad", slot: i, rest: true }); return; }
    const t = audioCtx.currentTime + 0.005;
    const b = lpStart(LP_NOTES[deg], t, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    lpLog.push({ type: "pad", slot: i, id: LP_NOTES[deg], at: +t.toFixed(4) });
  }
  function lpOnSurprise(slots, tune) {
    if (!lpRunning) return;
    lpStopAll();
    lpLog.push({ type: "surprise", tune, slots });
    lpSayCheer();
  }

  async function startLily() {
    if (!window.LilyLoop) { console.error("Lily Pad Loop missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    lpLog = [];
    lpStopAll();
    lpRunning = true;
    showScreen("lily");
    if (!lpGame) lpGame = window.LilyLoop.create($("ll-canvas"), {
      onPad: lpOnPad, onSurprise: lpOnSurprise,
      clock: () => (audioCtx ? { t0: lpT0, step: LP_STEP, now: audioCtx.currentTime } : null)
    });
    lpGame.start();
    lpGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    lpT0 = audioCtx.currentTime + 0.08 + 0.625 * 0;
    lpNext = 0;
    clearInterval(lpTimer);
    lpTimer = setInterval(lpTick, 25);
    lpTick();
  }

  function exitLily() {
    if (!lpRunning) return;
    guardMenuClicks();
    lpRunning = false;
    clearInterval(lpTimer); lpTimer = 0; lpT0 = null;
    lpStopAll();
    stopChordVoices("lily");
    leaveBeat(false);
    stopSound();
    if (lpGame) lpGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireLily() {
    $("mode-lily").addEventListener("click", () => startLily());
    const cv = $("ll-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!lpRunning || !lpGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      lpGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    let rsz = 0;
    const onResize = () => {
      if (!lpRunning || !lpGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (lpRunning) lpGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("lily-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitLily(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "lily" || !lpGame || e.repeat) return;
      if (e.key === "Escape") exitLily();
    });
  })();

  /* ---------- Firefly Lantern (23rd mode) ----------
     A swarm you steer with light (js/firefly.js draws and simulates it). Seven jars hold seven flocks of fireflies, one per note
     colour. Tap a jar: the flock pours out and sings its note at once (jj's recording, audio/C4..B4). Drag anywhere to move Lumi the
     lantern; the flocks follow and every beat of the shared 96 BPM grid (the clock starts together with js/beat.js) the flocks
     inside her light take turns, clockwise round her, and the one whose turn it is sings. All seven in the light: a rainbow finale
     sings 1 to 7, then cheers from audio/cheers/. */
  const FF_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  const FF_STEP = 60 / 96;
  let ffRunning = false;
  let ffGame = null;
  let ffT0 = null;
  let ffNext = 0;
  let ffTimer = 0;
  let ffSrcs = [];
  let ffPrev = null;
  let ffLog = [];
  let ffCheer = null;

  function ffFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  function ffStart(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      if (ffPrev) ffFade(ffPrev, when);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(lpOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { ffSrcs = ffSrcs.filter((x) => x !== v); };
      src.start(when);
      ffSrcs.push(v);
      ffPrev = v;
      return buf;
    } catch (e) { return null; }
  }
  function ffStopAll() {
    if (!audioCtx) { ffSrcs = []; ffPrev = null; return; }
    const t = audioCtx.currentTime;
    ffSrcs.forEach((v) => ffFade(v, t));
    ffSrcs = []; ffPrev = null;
    if (ffCheer) { try { ffCheer.stop(); } catch (e) { /* ignore */ } ffCheer = null; }
  }
  function ffTick() {
    if (!ffRunning || !audioCtx || !ffGame || ffT0 == null) return;
    if (audioCtx.state !== "running") return;
    const ahead = audioCtx.currentTime + 0.18;
    if (ffNext * FF_STEP + ffT0 < audioCtx.currentTime - 0.05) ffNext = Math.ceil((audioCtx.currentTime - ffT0) / FF_STEP);
    while (ffT0 + ffNext * FF_STEP < ahead) {
      const deg = ffGame.nextSinger(ffNext);
      const when = ffT0 + ffNext * FF_STEP;
      if (deg >= 0) {
        ffStart(FF_NOTES[deg], when, 0.92);
        ffLog.push({ type: "beat", k: ffNext, id: FF_NOTES[deg], at: +when.toFixed(4) });
        if (ffLog.length > 300) ffLog.splice(0, 150);
      }
      ffNext += 1;
    }
  }
  /* a jar or a flock was tapped: its note sings now */
  function ffOnSing(deg) {
    if (!ffRunning || !audioCtx) return;
    const t = audioCtx.currentTime + 0.005;
    const b = ffStart(FF_NOTES[deg], t, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    ffLog.push({ type: "tap", id: FF_NOTES[deg], at: +t.toFixed(4) });
  }
  function ffOnFinale(k0) {
    ffLog.push({ type: "finale", k0 });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx || ffT0 == null) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(Math.max(audioCtx.currentTime + 0.05, ffT0 + (k0 + 7) * FF_STEP + 0.1));
    } catch (e) { /* ignore */ }
  }

  async function startFirefly() {
    if (!window.FireflyLantern) { console.error("Firefly Lantern missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ffLog = [];
    ffStopAll();
    ffRunning = true;
    showScreen("firefly");
    if (!ffGame) ffGame = window.FireflyLantern.create($("ff-canvas"), {
      onSing: ffOnSing, onFinale: ffOnFinale,
      clock: () => (audioCtx ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    ffGame.start();
    ffGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
    ffNext = 0;
    clearInterval(ffTimer);
    ffTimer = setInterval(ffTick, 25);
    ffTick();
  }

  function exitFirefly() {
    if (!ffRunning) return;
    guardMenuClicks();
    ffRunning = false;
    clearInterval(ffTimer); ffTimer = 0; ffT0 = null;
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (ffGame) ffGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireFirefly() {
    $("mode-firefly").addEventListener("click", () => startFirefly());
    const cv = $("ff-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!ffRunning || !ffGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      ffGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    cv.addEventListener("pointermove", (e) => {
      if (!ffRunning || !ffGame) return;
      const r = cv.getBoundingClientRect();
      ffGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { if (ffGame) ffGame.up(); }));
    let rsz = 0;
    const onResize = () => {
      if (!ffRunning || !ffGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (ffRunning) ffGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("firefly-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitFirefly(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "firefly" || !ffGame || e.repeat) return;
      if (e.key === "Escape") exitFirefly();
    });
  })();

  /* ---------- Chalkboard Marbles (24th mode) ----------
     A marble run the child draws in chalk (js/marbles.js draws and simulates it). Seven bells (jj's recordings audio/C4..B4) along the
     bottom; on the shared 96 BPM beat a marble drops every second beat; the bell a marble lands in rings, snapped to the next eighth
     of the groove; tapping a bell rings it at once. All seven rung within a while: cheer from audio/cheers/. Reuses the Firefly
     playback helpers (one voice at a time, short fades). */
  let mrRunning = false;
  let mrGame = null;
  function mrOnSing(deg, quant) {
    if (!mrRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    const half = FF_STEP / 2;
    const when = quant ? ffT0 + Math.ceil((now + 0.02 - ffT0) / half) * half : now + 0.005;
    const b = ffStart(FF_NOTES[deg], when, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    ffLog.push({ type: quant ? "land" : "tap", id: FF_NOTES[deg], at: +when.toFixed(4) });
    if (ffLog.length > 300) ffLog.splice(0, 150);
  }
  function mrOnFinale() {
    ffLog.push({ type: "finale" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.5);
    } catch (e) { /* ignore */ }
  }
  async function startMarbles() {
    if (!window.ChalkMarbles) { console.error("Chalkboard Marbles missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ffLog = [];
    ffStopAll();
    mrRunning = true;
    showScreen("marbles");
    if (!mrGame) mrGame = window.ChalkMarbles.create($("mr-canvas"), {
      onSing: mrOnSing, onFinale: mrOnFinale,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    mrGame.start();
    mrGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitMarbles() {
    if (!mrRunning) return;
    guardMenuClicks();
    mrRunning = false;
    ffT0 = null;
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (mrGame) mrGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireMarbles() {
    $("mode-marbles").addEventListener("click", () => startMarbles());
    const cv = $("mr-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!mrRunning || !mrGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      mrGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!mrRunning || !mrGame) return;
      const r = cv.getBoundingClientRect();
      mrGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { if (mrGame) mrGame.up(); }));
    let rsz = 0;
    const onResize = () => {
      if (!mrRunning || !mrGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (mrRunning) mrGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("marbles-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitMarbles(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "marbles" || !mrGame || e.repeat) return;
      if (e.key === "Escape") exitMarbles();
    });
  })();

  /* ---------- Swirly Ink Sea (26th mode) ----------
     Paper marbling on a living fluid (js/inksea.js simulates and draws it). Seven ink pots (jj's recordings audio/C4..B4): tapping a
     pot or the water sings at once (cuts the old note) and drops ink that blooms and pushes the other inks outward; dragging stirs
     the water. Ori the paper boat floats on the current and on every beat of the shared 96 BPM grid (the grid clock starts with
     js/beat.js) sings the colour under it, started exactly on the beat on the audio clock. All seven heard = a print of the picture
     is lifted onto the clothesline, cheer from audio/cheers/. Reuses the Firefly playback helpers. */
  let ikRunning = false;
  let ikGame = null;
  function ikOnSing(deg, beatIdx) {
    if (!ikRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    const b = ffStart(FF_NOTES[deg], when, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    ffLog.push({ type: beatIdx == null ? "tap" : "boat", id: FF_NOTES[deg], at: +when.toFixed(4) });
    if (ffLog.length > 300) ffLog.splice(0, 150);
  }
  function ikOnFinale() {
    ffLog.push({ type: "finale" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.4);
    } catch (e) { /* ignore */ }
  }
  async function startInk() {
    if (!window.InkSea) { console.error("Swirly Ink Sea missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ffLog = [];
    ffStopAll();
    ikRunning = true;
    showScreen("ink");
    if (!ikGame) ikGame = window.InkSea.create($("ik-canvas"), {
      onSing: ikOnSing, onFinale: ikOnFinale,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    ikGame.start();
    ikGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitInk() {
    if (!ikRunning) return;
    guardMenuClicks();
    ikRunning = false;
    ffT0 = null;
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (ikGame) ikGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireInk() {
    $("mode-ink").addEventListener("click", () => startInk());
    const cv = $("ik-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!ikRunning || !ikGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      ikGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!ikRunning || !ikGame) return;
      const r = cv.getBoundingClientRect();
      ikGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { if (ikGame) ikGame.up(); }));
    let rsz = 0;
    const onResize = () => {
      if (!ikRunning || !ikGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (ikRunning) ikGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("ink-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitInk(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "ink" || !ikGame || e.repeat) return;
      if (e.key === "Escape") exitInk();
    });
  })();

  /* ---------- Tippy Domino Zoo (27th mode) ----------
     Paper marbling on a living fluid (js/inksea.js simulates and draws it). Seven ink pots (jj's recordings audio/C4..B4): tapping a
     pot or the water sings at once (cuts the old note) and drops ink that blooms and pushes the other inks outward; dragging stirs
     the water. Ori the paper boat floats on the current and on every beat of the shared 96 BPM grid (the grid clock starts with
     js/beat.js) sings the colour under it, started exactly on the beat on the audio clock. All seven heard = a print of the picture
     is lifted onto the clothesline, cheer from audio/cheers/. Reuses the Firefly playback helpers. */
  let dzRunning = false;
  let dzGame = null;
  function dzOnSing(deg, beatIdx) {
    if (!dzRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    const b = ffStart(FF_NOTES[deg], when, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    ffLog.push({ type: beatIdx == null ? "tap" : "pip", id: FF_NOTES[deg], at: +when.toFixed(4) });
    if (ffLog.length > 300) ffLog.splice(0, 150);
  }
  function dzOnFinale() {
    ffLog.push({ type: "finale" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.4);
    } catch (e) { /* ignore */ }
  }
  async function startDominoes() {
    if (!window.TippyDominoes) { console.error("Tippy Domino Zoo missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ffLog = [];
    ffStopAll();
    dzRunning = true;
    showScreen("dominoes");
    if (!dzGame) dzGame = window.TippyDominoes.create($("dz-canvas"), {
      onSing: dzOnSing, onFinale: dzOnFinale,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    dzGame.start();
    dzGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitDominoes() {
    if (!dzRunning) return;
    guardMenuClicks();
    dzRunning = false;
    ffT0 = null;
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (dzGame) dzGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireDominoes() {
    $("mode-dominoes").addEventListener("click", () => startDominoes());
    const cv = $("dz-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!dzRunning || !dzGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      dzGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!dzRunning || !dzGame) return;
      const r = cv.getBoundingClientRect();
      dzGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { if (dzGame) dzGame.up(); }));
    let rsz = 0;
    const onResize = () => {
      if (!dzRunning || !dzGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (dzRunning) dzGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("dominoes-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitDominoes(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "dominoes" || !dzGame || e.repeat) return;
      if (e.key === "Escape") exitDominoes();
    });
  })();



  /* ---------- Choo-Choo Chords (30th mode) ----------
     Sunlit Nordic painted wooden toy train & harmony railway (js/choochoo.js). Melody bell-arches (1..7)
     and 3- or 4-note wooden harmony carriages sound together using ONLY jj's real C4..B4 recordings,
     routed through a shared DynamicsCompressorNode with separate melody and chord voice buckets so
     chords never cut the melody and melody never cuts a sustaining chord. */
  let trRunning = false;
  let trGame = null;
  let trBus = null;
  let trMelV = [];
  let trChdV = [];
  let trLog = [];

  function trOut() {
    if (trBus && trBus.context === audioCtx) return trBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      trBus = comp;
    } catch (e) { trBus = masterGain; }
    return trBus;
  }
  function trFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.06);
        v.src.stop(t + 0.08);
      } catch (e) { /* already stopped */ }
    });
  }
  function trStopAll() {
    if (!audioCtx) { trMelV = []; trChdV = []; return; }
    const t = audioCtx.currentTime;
    trFadeList(trMelV, t); trMelV = [];
    trFadeList(trChdV, t); trChdV = [];
  }
  function trStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(trOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "mel") trMelV = trMelV.filter((x) => x !== v);
        else trChdV = trChdV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "mel") trMelV.push(v);
      else trChdV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function trOnMelody(deg, beatIdx, kind) {
    if (!trRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    trFadeList(trMelV, when); trMelV = [];
    const id = FF_NOTES[deg];
    const b = trStartVoice(id, when, 0.94, "mel");
    if (b) beat.duck(Math.min(720, b.duration * 420));
    trLog.push({ type: kind || "tap", id, beat: beatIdx, at: +when.toFixed(4) });
    if (trLog.length > 300) trLog.splice(0, 150);
  }
  function trOnHarmony(degs, chKey, beatIdx) {
    if (!trRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    trFadeList(trChdV, when); trChdV = [];
    const perVol = degs.length > 3 ? 0.36 : 0.42;
    const ids = degs.map((d) => FF_NOTES[d]);
    let dur = 0;
    ids.forEach((id) => {
      const b = trStartVoice(id, when, perVol, "chd");
      if (b) dur = Math.max(dur, b.duration);
    });
    if (dur) beat.duck(Math.min(900, dur * 500));
    trLog.push({ type: "harmony", chord: chKey, notes: ids, beat: beatIdx, at: +when.toFixed(4) });
    if (trLog.length > 300) trLog.splice(0, 150);
  }
  function trOnFinale(songId) {
    trLog.push({ type: "finale", songId });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      src.start(audioCtx.currentTime + 0.05);
    } catch (e) { /* ignore */ }
  }
  async function startChooChoo() {
    if (!window.ChooChooChords) { console.error("Choo-Choo Chords missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    trLog = [];
    trStopAll();
    ffStopAll();
    trRunning = true;
    showScreen("choochoo");
    if (!trGame) trGame = window.ChooChooChords.create($("tr-canvas"), {
      onMelody: trOnMelody,
      onHarmony: trOnHarmony,
      onFinale: trOnFinale,
      onStop: trStopAll,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    trGame.start();
    trGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitChooChoo() {
    if (!trRunning) return;
    guardMenuClicks();
    trRunning = false;
    ffT0 = null;
    trStopAll();
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (trGame) trGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireChooChoo() {
    $("mode-choochoo").addEventListener("click", () => startChooChoo());
    const cv = $("tr-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!trRunning || !trGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      trGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    const onResize = () => {
      if (!trRunning || !trGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (trRunning) trGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("choochoo-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitChooChoo(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "choochoo" || !trGame || e.repeat) return;
      if (e.key === "Escape") exitChooChoo();
      else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); trGame.advance(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); trGame.bloom(); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); trGame.nextSong(); }
    });
  })();

  /* ---------- Kite Harmony Festival (31st mode) ----------
     Breezy sunset kite festival on a flower hill (js/kitefestival.js). Melody kites (1..7)
     and a 3- or 4-blade Harmony Pinwheel sound together using ONLY jj's real C4..B4 recordings,
     routed through a shared DynamicsCompressorNode with separate melody and chord voice buckets so
     chords never cut the melody and melody never cuts a sustaining chord. */
  let kfRunning = false;
  let kfGame = null;
  let kfBus = null;
  let kfMelV = [];
  let kfChdV = [];
  let kfLog = [];

  function kfOut() {
    if (kfBus && kfBus.context === audioCtx) return kfBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      kfBus = comp;
    } catch (e) { kfBus = masterGain; }
    return kfBus;
  }
  function kfFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.06);
        v.src.stop(t + 0.08);
      } catch (e) { /* already stopped */ }
    });
  }
  function kfStopAll() {
    if (!audioCtx) { kfMelV = []; kfChdV = []; return; }
    const t = audioCtx.currentTime;
    kfFadeList(kfMelV, t); kfMelV = [];
    kfFadeList(kfChdV, t); kfChdV = [];
  }
  function kfStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(kfOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "mel") kfMelV = kfMelV.filter((x) => x !== v);
        else kfChdV = kfChdV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "mel") kfMelV.push(v);
      else kfChdV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function kfOnMelody(deg, beatIdx, kind) {
    if (!kfRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    kfFadeList(kfMelV, when); kfMelV = [];
    const id = FF_NOTES[deg];
    const b = kfStartVoice(id, when, 0.94, "mel");
    if (b) beat.duck(Math.min(720, b.duration * 420));
    kfLog.push({ type: kind || "tap", id, beat: beatIdx, at: +when.toFixed(4) });
    if (kfLog.length > 300) kfLog.splice(0, 150);
  }
  function kfOnHarmony(degs, chKey, beatIdx) {
    if (!kfRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    kfFadeList(kfChdV, when); kfChdV = [];
    const perVol = degs.length > 3 ? 0.36 : 0.42;
    const ids = degs.map((d) => FF_NOTES[d]);
    let dur = 0;
    ids.forEach((id) => {
      const b = kfStartVoice(id, when, perVol, "chd");
      if (b) dur = Math.max(dur, b.duration);
    });
    if (dur) beat.duck(Math.min(900, dur * 500));
    kfLog.push({ type: "harmony", chord: chKey, notes: ids, beat: beatIdx, at: +when.toFixed(4) });
    if (kfLog.length > 300) kfLog.splice(0, 150);
  }
  function kfOnFinale(songId) {
    kfLog.push({ type: "finale", songId });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      src.start(audioCtx.currentTime + 0.05);
    } catch (e) { /* ignore */ }
  }
  async function startKiteFestival() {
    if (!window.KiteFestival) { console.error("Kite Harmony Festival missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    kfLog = [];
    kfStopAll();
    ffStopAll();
    kfRunning = true;
    showScreen("kitefest");
    if (!kfGame) kfGame = window.KiteFestival.create($("kf-canvas"), {
      onMelody: kfOnMelody,
      onHarmony: kfOnHarmony,
      onFinale: kfOnFinale,
      onStop: kfStopAll,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    kfGame.start();
    kfGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitKiteFestival() {
    if (!kfRunning) return;
    guardMenuClicks();
    kfRunning = false;
    ffT0 = null;
    kfStopAll();
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (kfGame) kfGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireKiteFestival() {
    $("mode-kitefest").addEventListener("click", () => startKiteFestival());
    const cv = $("kf-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!kfRunning || !kfGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      kfGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    const onResize = () => {
      if (!kfRunning || !kfGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (kfRunning) kfGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("kitefest-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitKiteFestival(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "kitefest" || !kfGame || e.repeat) return;
      if (e.key === "Escape") exitKiteFestival();
      else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); kfGame.advance(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); kfGame.bloom(); }

      else if (e.key === "n" || e.key === "N") { e.preventDefault(); kfGame.nextSong(); }
    });
  })();

  /* ---------- Nutcracker Ballet Stage (32nd mode) ----------
     Magical holiday ballet stage (js/nutcrackerballet.js). Melody snowflakes (1..7)
     and the jewelled Harmony Music Box sound together using ONLY jj's real C4..B4 recordings,
     routed through a shared DynamicsCompressorNode with separate melody and chord voice buckets so
     chords never cut the melody and melody never cuts a sustaining chord. */
  let nbRunning = false;
  let nbGame = null;
  let nbBus = null;
  let nbMelV = [];
  let nbChdV = [];
  let nbLog = [];

  function nbOut() {
    if (nbBus && nbBus.context === audioCtx) return nbBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      nbBus = comp;
    } catch (e) { nbBus = masterGain; }
    return nbBus;
  }
  function nbFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.06);
        v.src.stop(t + 0.08);
      } catch (e) { /* already stopped */ }
    });
  }
  function nbStopAll() {
    if (!audioCtx) { nbMelV = []; nbChdV = []; return; }
    const t = audioCtx.currentTime;
    nbFadeList(nbMelV, t); nbMelV = [];
    nbFadeList(nbChdV, t); nbChdV = [];
  }
  function nbStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(nbOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "mel") nbMelV = nbMelV.filter((x) => x !== v);
        else nbChdV = nbChdV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "mel") nbMelV.push(v);
      else nbChdV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  // v8b: Nutcracker plays jj's C4..B4 recordings including the sharps/flats (sample ids), at their recorded pitch.
  const NB_IDS = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  async function nbEnsureNotes() {
    await Promise.all(NB_IDS.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function nbOnMelody(id, beatIdx, kind) {
    if (!nbRunning || !audioCtx || ffT0 == null) return;
    if (NB_IDS.indexOf(id) < 0) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    nbFadeList(nbMelV, when); nbMelV = [];
    const b = nbStartVoice(id, when, 0.94, "mel");
    if (b) beat.duck(Math.min(720, b.duration * 420));
    nbLog.push({ type: kind || "tap", id, beat: beatIdx, at: +when.toFixed(4) });
    if (nbLog.length > 300) nbLog.splice(0, 150);
  }
  function nbOnRest(beatIdx) {
    if (!nbRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    nbFadeList(nbMelV, when); nbMelV = [];
  }
  function nbOnHarmony(ids, chKey, beatIdx) {
    if (!nbRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    nbFadeList(nbChdV, when); nbChdV = [];
    const perVol = ids.length > 3 ? 0.36 : 0.42;
    let dur = 0;
    ids.forEach((id) => {
      const b = nbStartVoice(id, when, perVol, "chd");
      if (b) dur = Math.max(dur, b.duration);
    });
    if (dur) beat.duck(Math.min(900, dur * 500));
    nbLog.push({ type: "harmony", chord: chKey, notes: ids, beat: beatIdx, at: +when.toFixed(4) });
    if (nbLog.length > 300) nbLog.splice(0, 150);
  }
  function nbOnFinale(songId) {
    nbLog.push({ type: "finale", songId });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      src.start(audioCtx.currentTime + 0.05);
    } catch (e) { /* ignore */ }
  }
  async function startNutcrackerBallet() {
    if (!window.NutcrackerBallet) { console.error("Nutcracker Ballet Stage missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await nbEnsureNotes();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    nbLog = [];
    nbStopAll();
    ffStopAll();
    nbRunning = true;
    showScreen("nutcracker");
    if (!nbGame) nbGame = window.NutcrackerBallet.create($("nb-canvas"), {
      onMelody: nbOnMelody,
      onHarmony: nbOnHarmony,
      onRest: nbOnRest,
      onFinale: nbOnFinale,
      onStop: nbStopAll,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    nbGame.start();
    nbGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitNutcrackerBallet() {
    if (!nbRunning) return;
    guardMenuClicks();
    nbRunning = false;
    ffT0 = null;
    nbStopAll();
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (nbGame) nbGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireNutcrackerBallet() {
    $("mode-nutcracker").addEventListener("click", () => startNutcrackerBallet());
    const cv = $("nb-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!nbRunning || !nbGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      nbGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    const onResize = () => {
      if (!nbRunning || !nbGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (nbRunning) nbGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("nutcracker-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitNutcrackerBallet(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "nutcracker" || !nbGame || e.repeat) return;
      if (e.key === "Escape") exitNutcrackerBallet();
      else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); nbGame.advance(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); nbGame.bloom(); }

      else if (e.key === "n" || e.key === "N") { e.preventDefault(); nbGame.nextSong(); }
      else if (e.key === "p" || e.key === "P") { e.preventDefault(); nbGame.togglePlay(); }
    });
  })();


  /* ---------- Wobbly Clay Tower (33rd mode) ----------
     Stop-motion polymer-clay physics stacking harmony studio (js/claytower.js).
     Every stacked clay friend sings together in genuine simultaneous harmony using ONLY jj's
     real C4..B4 recordings routed through a shared DynamicsCompressorNode. */
  let ctRunning = false;
  let ctGame = null;
  let ctBus = null;
  let ctSoloV = [];
  let ctChordV = [];
  let ctLog = [];

  function ctOut() {
    if (ctBus && ctBus.context === audioCtx) return ctBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      ctBus = comp;
    } catch (e) { ctBus = masterGain; }
    return ctBus;
  }
  function ctFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
        v.src.stop(t + 0.07);
      } catch (e) { /* already stopped */ }
    });
  }
  function ctStopAll() {
    if (!audioCtx) { ctSoloV = []; ctChordV = []; return; }
    const t = audioCtx.currentTime;
    ctFadeList(ctSoloV, t); ctSoloV = [];
    ctFadeList(ctChordV, t); ctChordV = [];
  }
  function ctStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(ctOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") ctSoloV = ctSoloV.filter((x) => x !== v);
        else ctChordV = ctChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") ctSoloV.push(v);
      else ctChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function ctOnSolo(deg) {
    if (!ctRunning || !audioCtx) return;
    const when = audioCtx.currentTime + 0.005;
    ctFadeList(ctSoloV, when); ctSoloV = [];
    const id = FF_NOTES[deg];
    const b = ctStartVoice(id, when, 0.86, "solo");
    if (b) beat.duck(Math.min(600, b.duration * 350));
    ctLog.push({ type: "solo", id, at: +when.toFixed(4) });
    if (ctLog.length > 300) ctLog.splice(0, 150);
  }
  function ctOnChord(degs, info) {
    if (!ctRunning || !audioCtx || !degs || !degs.length) return;
    const when = audioCtx.currentTime + 0.005;
    ctFadeList(ctSoloV, when); ctSoloV = [];
    ctFadeList(ctChordV, when); ctChordV = [];
    const n = degs.length;
    const perVol = n === 1 ? 0.9 : n === 2 ? 0.62 : n === 3 ? 0.46 : n === 4 ? 0.38 : 0.32;
    const ids = degs.map((d) => FF_NOTES[d]);
    let maxDur = 0;
    ids.forEach((id) => {
      const b = ctStartVoice(id, when, perVol, "chord");
      if (b && b.duration > maxDur) maxDur = b.duration;
    });
    if (maxDur > 0) beat.duck(Math.min(900, maxDur * 450));
    ctLog.push({ type: "chord", ids, chord: info ? info.name : "", kind: info ? info.kind : "", count: ids.length, at: +when.toFixed(4) });
    if (ctLog.length > 300) ctLog.splice(0, 150);
  }
  function ctOnCheer() {
    ctLog.push({ type: "cheer" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.25);
    } catch (e) { /* ignore */ }
  }
  async function startClayTower() {
    if (!window.ClayTower) { console.error("ClayTower missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 1500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ctLog = [];
    ctStopAll();
    ctRunning = true;
    showScreen("claytower");
    if (!ctGame) ctGame = window.ClayTower.create($("ct-canvas"), {
      onSolo: ctOnSolo,
      onChord: ctOnChord,
      onCheer: ctOnCheer,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    ctGame.start();
    ctGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitClayTower() {
    if (!ctRunning) return;
    guardMenuClicks();
    ctRunning = false;
    ffT0 = null;
    ctStopAll();
    leaveBeat(false);
    stopSound();
    if (ctGame) ctGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireClayTower() {
    $("mode-claytower").addEventListener("click", () => startClayTower());
    const btn = $("claytower-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitClayTower(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "claytower" || !ctGame || e.repeat) return;
      if (e.key === "Escape") exitClayTower();
      else if (e.key >= "1" && e.key <= "7") { e.preventDefault(); ctGame.stackToggle(Number(e.key) - 1); }
      else if (e.key === " ") { e.preventDefault(); ctGame.singTower(); }
      else if (e.key === "Enter") { e.preventDefault(); ctGame.magicChord(); }
      else if (e.key === "Backspace" || e.key === "t" || e.key === "T") { e.preventDefault(); ctGame.topple(1); }
    });
  })();


  /* ---------- Mirror Lake (34th mode) ----------
     Moonlit Swan Lake mirror world (js/swanlake.js). The White Swan's melody feathers (sky) and the
     Black Swan's harmony lily-lanterns (water reflection) sound using ONLY jj's real chromatic C4..B4
     recordings at their recorded pitch, through a shared DynamicsCompressorNode with separate melody
     and chord voice buckets. Six Tchaikovsky Swan Lake pieces, each transposed as a whole. */
  let slRunning = false;
  let slGame = null;
  let slBus = null;
  let slMelV = [];
  let slChdV = [];
  let slLog = [];
  const SL_IDS = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];

  function slOut() {
    if (slBus && slBus.context === audioCtx) return slBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      slBus = comp;
    } catch (e) { slBus = masterGain; }
    return slBus;
  }
  function slFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.06);
        v.src.stop(t + 0.08);
      } catch (e) { /* already stopped */ }
    });
  }
  function slStopAll() {
    if (!audioCtx) { slMelV = []; slChdV = []; return; }
    const t = audioCtx.currentTime;
    slFadeList(slMelV, t); slMelV = [];
    slFadeList(slChdV, t); slChdV = [];
  }
  function slStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(slOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "mel") slMelV = slMelV.filter((x) => x !== v);
        else slChdV = slChdV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "mel") slMelV.push(v);
      else slChdV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  async function slEnsureNotes() {
    await Promise.all(SL_IDS.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function slWhen(beatIdx) {
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    return when;
  }
  function slOnMelody(id, beatIdx, kind) {
    if (!slRunning || !audioCtx || ffT0 == null) return;
    if (SL_IDS.indexOf(id) < 0) return;
    const when = slWhen(beatIdx);
    slFadeList(slMelV, when); slMelV = [];
    slStartVoice(id, when, 0.94, "mel");
    slLog.push({ type: kind || "touch", id, beat: beatIdx, at: +when.toFixed(4) });
    
  }
  function slOnHarmony(ids, chKey, beatIdx) {
    if (!slRunning || !audioCtx || ffT0 == null || !ids) return;
    const when = slWhen(beatIdx);
    slFadeList(slChdV, when); slChdV = [];
    const perVol = ids.length > 3 ? 0.34 : 0.4;
    ids.forEach((id) => { if (SL_IDS.indexOf(id) >= 0) slStartVoice(id, when, perVol, "chd"); });
    slLog.push({ type: "harmony", chord: chKey, notes: ids, beat: beatIdx, at: +when.toFixed(4) });
    
  }
  async function startMirrorLake() {
    if (!window.MirrorLake) { console.error("Mirror Lake missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await slEnsureNotes();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    slLog = [];
    slStopAll();
    slRunning = true;
    showScreen("swanlake");
    if (!slGame) slGame = window.MirrorLake.create($("sl-canvas"), {
      onMelody: slOnMelody,
      onHarmony: slOnHarmony,
      onStop: slStopAll,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    slGame.start();
    slGame.reset();
    slGame.resize();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitMirrorLake() {
    if (!slRunning) return;
    guardMenuClicks();
    slRunning = false;
    ffT0 = null;
    slStopAll();
    leaveBeat(false);
    stopSound();
    if (slGame) slGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireMirrorLake() {
    $("mode-swanlake").addEventListener("click", () => startMirrorLake());
    const cv = $("sl-canvas");
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => {
      if (!slRunning || !slGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const [x, y] = pos(e);
      slGame.down(x, y);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!slRunning || !slGame) return;
      const [x, y] = pos(e);
      slGame.move(x, y);
    });
    const upFn = () => { if (slGame) slGame.up(); };
    cv.addEventListener("pointerup", upFn);
    cv.addEventListener("pointercancel", upFn);
    let rsz = 0;
    const onResize = () => {
      if (!slRunning || !slGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (slRunning) slGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("swanlake-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitMirrorLake(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "swanlake" || !slGame || e.repeat) return;
      if (e.key === "Escape") exitMirrorLake();
      else if (e.key === " ") { e.preventDefault(); slGame.advance(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); slGame.water(); }
      else if (e.key === "p" || e.key === "P") { e.preventDefault(); slGame.togglePlay(); }
      else if (e.key === "n" || e.key === "N" || e.key === "ArrowRight") { e.preventDefault(); slGame.nextSong(); }
      else if (e.key === "m" || e.key === "M") { e.preventDefault(); slGame.toggleMood(); }
    });
  })();

  /* ---------- Rose Window (35th mode) ----------
     Sunlit cathedral stained-glass rose window and rotating harmonic kaleidoscope (js/rosewindow.js).
     Petal taps, prism chimes, chords and the Echo Sunbird sound using ONLY jj's real C4..B4 recordings,
     routed through a shared DynamicsCompressorNode so simultaneous harmony never clips. No drum beat. */
  let rwRunning = false;
  let rwGame = null;
  let rwBus = null;
  let rwSoloV = [];
  let rwChordV = [];
  let rwLog = [];

  function rwOut() {
    if (rwBus && rwBus.context === audioCtx) return rwBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      rwBus = comp;
    } catch (e) { rwBus = masterGain; }
    return rwBus;
  }
  function rwFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
        v.src.stop(t + 0.07);
      } catch (e) { /* already stopped */ }
    });
  }
  function rwStopAll() {
    if (!audioCtx) { rwSoloV = []; rwChordV = []; return; }
    const t = audioCtx.currentTime;
    rwFadeList(rwSoloV, t); rwSoloV = [];
    rwFadeList(rwChordV, t); rwChordV = [];
  }
  function rwStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(rwOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") rwSoloV = rwSoloV.filter((x) => x !== v);
        else rwChordV = rwChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") rwSoloV.push(v);
      else rwChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function rwOnSolo(deg) {
    if (!rwRunning || !audioCtx) return;
    if (!(deg >= 0 && deg <= 6)) return;
    const when = audioCtx.currentTime + 0.005;
    rwFadeList(rwSoloV, when); rwSoloV = [];
    const id = FF_NOTES[deg];
    rwStartVoice(id, when, 0.86, "solo");
    rwLog.push({ type: "solo", id, at: +when.toFixed(4) });
    if (rwLog.length > 300) rwLog.splice(0, 150);
  }
  function rwOnChord(degs, info) {
    if (!rwRunning || !audioCtx || !degs || !degs.length) return;
    const when = audioCtx.currentTime + 0.005;
    rwFadeList(rwSoloV, when); rwSoloV = [];
    rwFadeList(rwChordV, when); rwChordV = [];
    const list = degs.filter((d) => d >= 0 && d <= 6);
    const n = list.length;
    const perVol = n === 1 ? 0.9 : n === 2 ? 0.62 : n === 3 ? 0.46 : n === 4 ? 0.38 : 0.32;
    const ids = list.map((d) => FF_NOTES[d]);
    ids.forEach((id) => { rwStartVoice(id, when, perVol, "chord"); });
    rwLog.push({ type: "chord", ids, chord: info ? info.name : "", kind: info ? info.kind : "", count: ids.length, at: +when.toFixed(4) });
    if (rwLog.length > 300) rwLog.splice(0, 150);
  }
  function rwOnCheer() {
    rwLog.push({ type: "cheer" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.25);
    } catch (e) { /* ignore */ }
  }
  async function startRoseWindow() {
    if (!window.RoseWindow) { console.error("RoseWindow missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 1500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    rwLog = [];
    rwStopAll();
    rwRunning = true;
    showScreen("rosewindow");
    if (!rwGame) rwGame = window.RoseWindow.create($("rw-canvas"), {
      onSolo: rwOnSolo,
      onChord: rwOnChord,
      onCheer: rwOnCheer
    });
    rwGame.start();
    rwGame.reset();
    rwGame.resize();
    startBeat(BEAT_PLAY);
    resumeCtx();
  }
  function exitRoseWindow() {
    if (!rwRunning) return;
    guardMenuClicks();
    rwRunning = false;
    rwStopAll();
    leaveBeat(false);
    stopSound();
    if (rwGame) rwGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireRoseWindow() {
    $("mode-rosewindow").addEventListener("click", () => startRoseWindow());
    const btn = $("rosewindow-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitRoseWindow(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "rosewindow" || !rwGame || e.repeat) return;
      if (e.key === "Escape") exitRoseWindow();
      else if (e.key >= "1" && e.key <= "7") { e.preventDefault(); rwGame.tapPetal(Number(e.key) - 1); }
      else if (e.key === " ") { e.preventDefault(); rwGame.tapCenter(); }
      else if (e.key === "Backspace" || e.key === "c" || e.key === "C") { e.preventDefault(); rwGame.clear(); }
      else if (e.key === "s" || e.key === "S") { e.preventDefault(); rwGame.toggleSpin(); }
      else if (e.key === "b" || e.key === "B") { e.preventDefault(); rwGame.toggleBird(); }
    });
  })();

  /* ---------- Echo Cavern (36th mode) ----------
     Subterranean bioluminescent crystal grotto and spatial acoustic echo explorer (js/echocavern.js).
     Spire taps, echoes, chords, the Echo Choir, Pip's Cave Song and the C-G waterfall drone sound using
     ONLY jj's real C4..B4 recordings, routed through a shared DynamicsCompressorNode so simultaneous
     harmony never clips. The drone has its own gentle gain bucket. No drum beat. */
  let ecRunning = false;
  let ecGame = null;
  let ecBus = null;
  let ecSoloV = [];
  let ecChordV = [];
  let ecDroneV = [];
  let ecLog = [];

  function ecOut() {
    if (ecBus && ecBus.context === audioCtx) return ecBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      ecBus = comp;
    } catch (e) { ecBus = masterGain; }
    return ecBus;
  }
  function ecFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function ecStopDrone() {
    if (!audioCtx) { ecDroneV = []; return; }
    ecFadeList(ecDroneV, audioCtx.currentTime, 0.25); ecDroneV = [];
  }
  function ecStopAll() {
    if (!audioCtx) { ecSoloV = []; ecChordV = []; ecDroneV = []; return; }
    const t = audioCtx.currentTime;
    ecFadeList(ecSoloV, t); ecSoloV = [];
    ecFadeList(ecChordV, t); ecChordV = [];
    ecFadeList(ecDroneV, t, 0.12); ecDroneV = [];
  }
  function ecStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      if (bucket === "drone") {
        gain.gain.linearRampToValueAtTime(vol, when + 0.25);
        const end = when + Math.max(0.6, buf.duration);
        gain.gain.setValueAtTime(vol, Math.max(when + 0.3, end - 0.5));
        gain.gain.linearRampToValueAtTime(0.0001, end);
      } else {
        gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      }
      src.connect(gain);
      gain.connect(ecOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") ecSoloV = ecSoloV.filter((x) => x !== v);
        else if (bucket === "drone") ecDroneV = ecDroneV.filter((x) => x !== v);
        else ecChordV = ecChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") ecSoloV.push(v);
      else if (bucket === "drone") ecDroneV.push(v);
      else ecChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function ecPush(entry) {
    ecLog.push(entry);
    if (ecLog.length > 400) ecLog.splice(0, 200);
  }
  function ecOnSolo(deg) {
    if (!ecRunning || !audioCtx) return;
    if (!(deg >= 0 && deg <= 6)) return;
    const when = audioCtx.currentTime + 0.005;
    ecFadeList(ecSoloV, when); ecSoloV = [];
    const id = FF_NOTES[deg];
    ecStartVoice(id, when, 0.86, "solo");
    ecPush({ type: "solo", id, at: +when.toFixed(4) });
  }
  function ecOnChord(degs, info) {
    if (!ecRunning || !audioCtx || !degs || !degs.length) return;
    const when = audioCtx.currentTime + 0.005;
    ecFadeList(ecChordV, when); ecChordV = [];
    const list = degs.filter((d) => d >= 0 && d <= 6);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.3;
    const ids = list.map((d) => FF_NOTES[d]);
    ids.forEach((id) => { ecStartVoice(id, when, perVol, "chord"); });
    ecPush({ type: "chord", ids, chord: info ? info.name : "", kind: info ? info.kind : "", source: info ? info.source : "", count: ids.length, at: +when.toFixed(4) });
  }
  function ecOnDrone(degs) {
    if (!ecRunning || !audioCtx || !degs || !degs.length) return;
    const when = audioCtx.currentTime + 0.01;
    ecFadeList(ecDroneV, when, 0.3); ecDroneV = [];
    const ids = degs.filter((d) => d >= 0 && d <= 6).map((d) => FF_NOTES[d]);
    ids.forEach((id) => { ecStartVoice(id, when, 0.16, "drone"); });
    ecPush({ type: "drone", ids, at: +when.toFixed(4) });
  }
  function ecOnDroneStop() {
    ecStopDrone();
    ecPush({ type: "droneStop" });
  }
  function ecOnCheer() {
    ecPush({ type: "cheer" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.25);
    } catch (e) { /* ignore */ }
  }
  async function startEchoCavern() {
    if (!window.EchoCavern) { console.error("EchoCavern missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 1500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ecLog = [];
    ecStopAll();
    ecRunning = true;
    showScreen("echocavern");
    if (!ecGame) ecGame = window.EchoCavern.create($("ec-canvas"), {
      onSolo: ecOnSolo,
      onChord: ecOnChord,
      onDrone: ecOnDrone,
      onDroneStop: ecOnDroneStop,
      onCheer: ecOnCheer
    });
    ecGame.start();
    ecGame.reset();
    ecGame.resize();
    startBeat(BEAT_PLAY);
    resumeCtx();
  }
  function exitEchoCavern() {
    if (!ecRunning) return;
    guardMenuClicks();
    ecRunning = false;
    if (ecGame) ecGame.stop();
    ecStopAll();
    leaveBeat(false);
    stopSound();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireEchoCavern() {
    $("mode-echocavern").addEventListener("click", () => startEchoCavern());
    const btn = $("echocavern-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitEchoCavern(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "echocavern" || !ecGame || e.repeat) return;
      if (e.key === "Escape") exitEchoCavern();
      else if (e.key >= "1" && e.key <= "7") { e.preventDefault(); ecGame.tapSpire(Number(e.key) - 1); }
      else if (e.key === "j" || e.key === "J") { e.preventDefault(); ecGame.setMode("jazz"); }
      else if (e.key === "t" || e.key === "T") { e.preventDefault(); ecGame.setMode("triad"); }
      else if (e.key === "b" || e.key === "B") { e.preventDefault(); ecGame.toggleChoir(); }
      else if (e.key === "d" || e.key === "D") { e.preventDefault(); ecGame.toggleDrone(); }
      else if (e.key === " " || e.key === "p" || e.key === "P") { e.preventDefault(); ecGame.cascade(); }
    });
  })();

  /* ---------- Lumi's Lantern Voyage (37th mode) ----------
     12-note chromatic storybook airship & sky-lantern voyage (js/lanternvoyage.js).
     Three Acts, 24 interactive stops + Grand Twelve-Lantern Symphony Finale.
     Every solo note and Triad / Jazz 7th / Finale harmony chord is voiced strictly from
     jj's real C4..B4 chromatic recordings (SD_NOTES) routed through a shared compressor.
     Silent background beat. */
  let lvRunning = false;
  let lvGame = null;
  let lvBus = null;
  let lvSoloV = [];
  let lvChordV = [];
  let lvLog = [];

  function lvOut() {
    if (lvBus && lvBus.context === audioCtx) return lvBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      lvBus = comp;
    } catch (e) { lvBus = masterGain; }
    return lvBus;
  }
  function lvFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function lvStopAll() {
    if (!audioCtx) { lvSoloV = []; lvChordV = []; return; }
    const t = audioCtx.currentTime;
    lvFadeList(lvSoloV, t); lvSoloV = [];
    lvFadeList(lvChordV, t); lvChordV = [];
  }
  function lvStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(lvOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") lvSoloV = lvSoloV.filter((x) => x !== v);
        else lvChordV = lvChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") lvSoloV.push(v);
      else lvChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function lvPush(entry) {
    lvLog.push(entry);
    if (lvLog.length > 400) lvLog.splice(0, 200);
  }
  function lvOnSolo(idx) {
    if (!lvRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < SD_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    lvFadeList(lvSoloV, when); lvSoloV = [];
    const id = SD_NOTES[idx];
    lvStartVoice(id, when, 0.86, "solo");
    lvPush({ type: "solo", id, at: +when.toFixed(4) });
  }
  function lvOnChord(indices, info) {
    if (!lvRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    lvFadeList(lvChordV, when); lvChordV = [];
    const list = indices.filter((d) => d >= 0 && d < SD_NOTES.length);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.3;
    const ids = list.map((d) => SD_NOTES[d]);
    ids.forEach((id) => { lvStartVoice(id, when, perVol, "chord"); });
    lvPush({ type: "chord", ids, mode: info && info.mode || "triad", label: info && info.label || "", at: +when.toFixed(4) });
  }

  async function startLanternVoyage() {
    if (!window.LanternVoyage) { console.error("LanternVoyage missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    lvStopAll();
    lvLog = [];
    lvRunning = true;
    showScreen("lanternvoyage");
    if (!lvGame) lvGame = window.LanternVoyage.create($("lv-canvas"), {
      onSolo: lvOnSolo,
      onChord: lvOnChord
    });
    lvGame.start();
  }

  function exitLanternVoyage() {
    if (!lvRunning) return;
    guardMenuClicks();
    lvRunning = false;
    if (lvGame) lvGame.stop();
    lvStopAll();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }

  (function wireLanternVoyage() {
    $("mode-lanternvoyage").addEventListener("click", () => startLanternVoyage());
    const btn = $("lanternvoyage-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitLanternVoyage(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "lanternvoyage" || !lvGame || e.repeat) return;
      if (e.key === "Escape") exitLanternVoyage();
    });
  })();

  /* ---------- Clover's Peek-a-Boo Meadow (38th mode) ----------
     A cozy talking toddler peek-a-boo picture book across all 12 chromatic notes (js/meadowbook.js).
     Warm spoken narration clips live in audio/meadow/<key>.m4a|mp3 (decoded via Web Audio just
     like Pip's Paper Parade, with speechSynthesis fallback). All musical notes & chords use ONLY
     jj's real C4..B4 chromatic recordings (SD_NOTES) routed through a shared compressor. No beat. */
  let mbRunning = false;
  let mbGame = null;
  let mbBus = null;
  let mbSoloV = [];
  let mbChordV = [];
  let mbVoices = {};
  let mbVoicesLoading = null;
  let mbSpeakingSrc = null;
  let mbLog = [];

  function mbOut() {
    if (mbBus && mbBus.context === audioCtx) return mbBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      mbBus = comp;
    } catch (e) { mbBus = masterGain; }
    return mbBus;
  }
  function loadMeadowVoices() {
    if (mbVoicesLoading) return mbVoicesLoading;
    const keys = (window.MeadowBook && window.MeadowBook.VOICE_KEYS) || [];
    mbVoicesLoading = Promise.all(keys.map(async (k) => {
      try { mbVoices[k] = await decodeFromUrls(["audio/meadow/" + k + ".m4a", "audio/meadow/" + k + ".mp3"]); } catch (e) { /* fallback to speechSynthesis */ }
    }));
    return mbVoicesLoading;
  }
  function mbFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function mbStopSpeak() {
    if (mbSpeakingSrc) {
      try { mbSpeakingSrc.onended = null; mbSpeakingSrc.stop(); } catch (e) { /* ignore */ }
      mbSpeakingSrc = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function mbStopAll() {
    mbStopSpeak();
    if (!audioCtx) { mbSoloV = []; mbChordV = []; return; }
    const t = audioCtx.currentTime;
    mbFadeList(mbSoloV, t); mbSoloV = [];
    mbFadeList(mbChordV, t); mbChordV = [];
  }
  function mbStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(mbOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") mbSoloV = mbSoloV.filter((x) => x !== v);
        else mbChordV = mbChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") mbSoloV.push(v);
      else mbChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function mbPush(entry) {
    mbLog.push(entry);
    if (mbLog.length > 400) mbLog.splice(0, 200);
  }
  function mbOnSolo(idx) {
    if (!mbRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < SD_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    mbFadeList(mbSoloV, when); mbSoloV = [];
    const id = SD_NOTES[idx];
    mbStartVoice(id, when, 0.88, "solo");
    mbPush({ type: "solo", id, at: +when.toFixed(4) });
  }
  function mbOnChord(indices, info) {
    if (!mbRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    mbFadeList(mbChordV, when); mbChordV = [];
    const list = indices.filter((d) => d >= 0 && d < SD_NOTES.length);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.3;
    const ids = list.map((d) => SD_NOTES[d]);
    ids.forEach((id) => { mbStartVoice(id, when, perVol, "chord"); });
    mbPush({ type: "chord", ids, label: info && info.label || "", at: +when.toFixed(4) });
  }
  function mbOnSpeak(key, text) {
    if (!mbRunning) return;
    mbStopSpeak();
    mbPush({ type: "speak", key, text });
    const buf = mbVoices[key];
    if (buf && audioCtx) {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const g = audioCtx.createGain();
        g.gain.value = 0.92;
        src.connect(g);
        g.connect(masterGain);
        mbSpeakingSrc = src;
        src.onended = () => { if (mbSpeakingSrc === src) mbSpeakingSrc = null; };
        src.start(0);
        return;
      } catch (e) { /* fall through to speechSynthesis */ }
    }
    try {
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95; u.pitch = 1.1;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  }

  async function startMeadowBook() {
    if (!window.MeadowBook) { console.error("MeadowBook missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadMeadowVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    mbStopAll();
    mbLog = [];
    mbRunning = true;
    showScreen("meadowbook");
    if (!mbGame) mbGame = window.MeadowBook.create($("mb-canvas"), {
      onSolo: mbOnSolo,
      onChord: mbOnChord,
      onSpeak: mbOnSpeak,
      onStopSpeak: mbStopSpeak
    });
    mbGame.start();
  }

  function exitMeadowBook() {
    if (!mbRunning) return;
    guardMenuClicks();
    mbRunning = false;
    if (mbGame) mbGame.stop();
    mbStopAll();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }

  (function wireMeadowBook() {
    $("mode-meadowbook").addEventListener("click", () => startMeadowBook());
    const btn = $("meadowbook-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitMeadowBook(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "meadowbook" || !mbGame || e.repeat) return;
      if (e.key === "Escape") exitMeadowBook();
    });
  })();


  /* ---------- The Midnight Star-Train (41st mode, v8k) ----------
     An illuminated velvet-night gouache talking peek-a-boo flipbook across all 12 chromatic notes
     (js/startrain.js). Warm AnaNeural spoken narration clips live in audio/startrain/<key>.m4a|mp3
     with speechSynthesis fallback. All musical notes & harmonies use ONLY jj's real C4..B4 chromatic
     recordings (SD_NOTES) routed through a shared DynamicsCompressorNode. No beat. */
  /* ===== Mode 42: Disco Paws Dance Party =====
     Big 12-dancer interactive ballroom across all 12 chromatic notes (js/danceparty.js).
     Warm AnaNeural spoken clips live in audio/danceparty/<key>.m4a|mp3 with speechSynthesis
     fallback. All musical notes & chords use ONLY jj's real C4..B4 recordings (SD_NOTES)
     routed through a shared DynamicsCompressorNode. No drum beat (SONG_BEAT_SCREENS). */
  let dpRunning = false;
  let dpGame = null;
  let dpBus = null;
  let dpSoloV = [];
  let dpChordV = [];
  let dpVoices = {};
  let dpVoicesLoading = null;
  let dpSpeakingSrc = null;

  function dpOut() {
    if (dpBus && dpBus.context === audioCtx) return dpBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      dpBus = comp;
    } catch (e) { dpBus = masterGain; }
    return dpBus;
  }
  function loadDancePartyVoices() {
    if (dpVoicesLoading) return dpVoicesLoading;
    const keys = (window.DiscoPawsDance && window.DiscoPawsDance.VOICE_KEYS) || [];
    dpVoicesLoading = Promise.all(keys.map(async (k) => {
      try { dpVoices[k] = await decodeFromUrls(["audio/danceparty/" + k + ".m4a", "audio/danceparty/" + k + ".mp3"]); } catch (e) { /* fallback to speechSynthesis */ }
    }));
    return dpVoicesLoading;
  }
  function dpFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function dpStopSpeak() {
    if (dpSpeakingSrc) {
      try { dpSpeakingSrc.onended = null; dpSpeakingSrc.stop(); } catch (e) { /* ignore */ }
      dpSpeakingSrc = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function dpStopAll() {
    dpStopSpeak();
    if (!audioCtx) { dpSoloV = []; dpChordV = []; return; }
    const t = audioCtx.currentTime;
    dpFadeList(dpSoloV, t); dpSoloV = [];
    dpFadeList(dpChordV, t); dpChordV = [];
  }
  function dpStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(dpOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") dpSoloV = dpSoloV.filter((x) => x !== v);
        else dpChordV = dpChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") dpSoloV.push(v);
      else dpChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function dpOnSolo(idx) {
    if (!dpRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < SD_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    dpFadeList(dpSoloV, when); dpSoloV = [];
    dpStartVoice(SD_NOTES[idx], when, 0.88, "solo");
  }
  function dpOnChord(indices) {
    if (!dpRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    dpFadeList(dpChordV, when); dpChordV = [];
    const list = indices.filter((d) => d >= 0 && d < SD_NOTES.length);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.3;
    list.forEach((d) => dpStartVoice(SD_NOTES[d], when, perVol, "chord"));
  }
  function dpOnSpeak(key, text) {
    if (!dpRunning) return;
    dpStopSpeak();
    const buf = dpVoices[key];
    if (buf && audioCtx) {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const g = audioCtx.createGain();
        g.gain.value = 0.92;
        src.connect(g);
        g.connect(masterGain);
        dpSpeakingSrc = src;
        src.onended = () => { if (dpSpeakingSrc === src) dpSpeakingSrc = null; };
        src.start(0);
        return;
      } catch (e) { /* fall through */ }
    }
    try {
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95; u.pitch = 1.1;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  }
  async function startDanceParty() {
    if (!window.DiscoPawsDance) { console.error("DiscoPawsDance missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadDancePartyVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    dpStopAll();
    dpRunning = true;
    showScreen("danceparty");
    if (!dpGame) dpGame = window.DiscoPawsDance.create($("dp-canvas"), {
      onSolo: dpOnSolo,
      onChord: dpOnChord,
      onSpeak: dpOnSpeak
    });
    window.__dpGame = dpGame;
    dpGame.start();
  }
  function exitDanceParty() {
    if (!dpRunning) return;
    guardMenuClicks();
    dpRunning = false;
    if (dpGame) dpGame.stop();
    dpStopAll();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireDanceParty() {
    $("mode-danceparty").addEventListener("click", () => startDanceParty());
    const btn = $("danceparty-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitDanceParty(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "danceparty" || !dpGame || e.repeat) return;
      if (e.key === "Escape") exitDanceParty();
      else if (e.key >= "1" && e.key <= "6") dpGame.triggerTroupe(parseInt(e.key, 10) - 1);
    });
  })();

  /* ===== Mode 43: Bubble Bath Band =====
     7 Pixar 3D looping video bath friends across C4..B4 (scale degrees 1..7) with live
     multi-video Bath Choir harmony builder + 4 brand-new public-domain songs (full melody
     + harmony chords + Play/Stop). Only jj's real C4..B4 recordings through DynamicsCompressorNode.
     AnaNeural voices in audio/bathband/. No audible drum beat (SONG_BEAT_SCREENS). */
  const BB_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let bbRunning = false;
  let bbGame = null;
  let bbBus = null;
  let bbSoloV = [];
  let bbChordV = [];
  let bbVoices = {};
  let bbVoicesLoading = null;
  let bbSpeakingSrc = null;

  function bbOut() {
    if (bbBus && bbBus.context === audioCtx) return bbBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      bbBus = comp;
    } catch (e) { bbBus = masterGain; }
    return bbBus;
  }
  function loadBathBandVoices() {
    if (bbVoicesLoading) return bbVoicesLoading;
    const keys = (window.BubbleBathBand && window.BubbleBathBand.VOICE_KEYS) || [];
    bbVoicesLoading = Promise.all(keys.map(async (k) => {
      try { bbVoices[k] = await decodeFromUrls(["audio/bathband/" + k + ".m4a", "audio/bathband/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return bbVoicesLoading;
  }
  function bbFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* stopped */ }
    });
  }
  function bbStopSpeak() {
    if (bbSpeakingSrc) {
      try { bbSpeakingSrc.onended = null; bbSpeakingSrc.stop(); } catch (e) { /* ignore */ }
      bbSpeakingSrc = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function bbStopAll() {
    bbStopSpeak();
    if (!audioCtx) { bbSoloV = []; bbChordV = []; return; }
    const t = audioCtx.currentTime;
    bbFadeList(bbSoloV, t); bbSoloV = [];
    bbFadeList(bbChordV, t); bbChordV = [];
  }
  function bbStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(bbOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") bbSoloV = bbSoloV.filter((x) => x !== v);
        else bbChordV = bbChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") bbSoloV.push(v);
      else bbChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function bbOnSolo(idx) {
    if (!bbRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < BB_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    bbFadeList(bbSoloV, when); bbSoloV = [];
    bbStartVoice(BB_NOTES[idx], when, 0.86, "solo");
  }
  function bbOnChord(indices) {
    if (!bbRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    bbFadeList(bbChordV, when); bbChordV = [];
    const list = indices.filter((d) => d >= 0 && d < BB_NOTES.length);
    const n = list.length;
    const perVol = n === 1 ? 0.72 : n === 2 ? 0.5 : n === 3 ? 0.36 : 0.28;
    list.forEach((d) => bbStartVoice(BB_NOTES[d], when, perVol, "chord"));
  }
  function bbOnSpeak(key, text) {
    if (!bbRunning) return;
    bbStopSpeak();
    const buf = bbVoices[key];
    if (buf && audioCtx) {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const g = audioCtx.createGain();
        g.gain.value = 0.92;
        src.connect(g);
        g.connect(masterGain);
        bbSpeakingSrc = src;
        src.onended = () => { if (bbSpeakingSrc === src) bbSpeakingSrc = null; };
        src.start(0);
        return;
      } catch (e) { /* fall through */ }
    }
    try {
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95; u.pitch = 1.1;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  }
  async function startBathBand() {
    if (!window.BubbleBathBand) { console.error("BubbleBathBand missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadBathBandVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    bbStopAll();
    bbRunning = true;
    showScreen("bathband");
    if (bbGame) { bbGame.destroy(); bbGame = null; }
    bbGame = window.BubbleBathBand.create($("bb-canvas"), {
      onSolo: bbOnSolo,
      onChord: bbOnChord,
      onSpeak: bbOnSpeak,
      onStopAll: bbStopAll
    });
    window.__bbGame = bbGame;
  }
  function exitBathBand() {
    if (!bbRunning) return;
    guardMenuClicks();
    bbRunning = false;
    if (bbGame) { bbGame.destroy(); bbGame = null; }
    bbStopAll();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireBathBand() {
    $("mode-bathband").addEventListener("click", () => startBathBand());
    const btn = $("bathband-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitBathBand(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "bathband" || !bbGame || e.repeat) return;
      if (e.key === "Escape") exitBathBand();
      else if (e.key >= "1" && e.key <= "7") bbGame.tapFriend(parseInt(e.key, 10) - 1);
      else if (e.key === " ") { e.preventDefault(); bbGame.harmonySplash(); }
    });
  })();


  /* ===== Mode 44: Baby Dino Duet =====
     7 Pixar 3D looping video baby dinosaurs across C4..B4 (scale degrees 1..7) on a
     side-by-side Dual-Hero Video Duet Stage with Call-and-Response harmony, all 21 intervals,
     pop-in 3rd dino Triad mode, and automated 4-chord Dino Parade. Only jj's real C4..B4
     recordings through DynamicsCompressorNode. AnaNeural voices in audio/dinoduet/. */
  const DD_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let ddRunning = false;
  let ddGame = null;
  let ddBus = null;
  let ddSoloV = [];
  let ddChordV = [];
  let ddVoices = {};
  let ddVoicesLoading = null;
  let ddSpeakingSrc = null;

  function ddOut() {
    if (ddBus && ddBus.context === audioCtx) return ddBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      ddBus = comp;
    } catch (e) { ddBus = masterGain; }
    return ddBus;
  }
  function loadDinoDuetVoices() {
    if (ddVoicesLoading) return ddVoicesLoading;
    const keys = (window.BabyDinoDuet && window.BabyDinoDuet.VOICE_KEYS) || [];
    ddVoicesLoading = Promise.all(keys.map(async (k) => {
      try { ddVoices[k] = await decodeFromUrls(["audio/dinoduet/" + k + ".m4a", "audio/dinoduet/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return ddVoicesLoading;
  }
  function ddFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* stopped */ }
    });
  }
  function ddStopSpeak() {
    if (ddSpeakingSrc) {
      try { ddSpeakingSrc.onended = null; ddSpeakingSrc.stop(); } catch (e) { /* ignore */ }
      ddSpeakingSrc = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function ddStopAll() {
    ddStopSpeak();
    if (!audioCtx) { ddSoloV = []; ddChordV = []; return; }
    const t = audioCtx.currentTime;
    ddFadeList(ddSoloV, t); ddSoloV = [];
    ddFadeList(ddChordV, t); ddChordV = [];
  }
  function ddStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(ddOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") ddSoloV = ddSoloV.filter((x) => x !== v);
        else ddChordV = ddChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") ddSoloV.push(v);
      else ddChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function ddOnSolo(idx) {
    if (!ddRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < DD_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    ddFadeList(ddSoloV, when); ddSoloV = [];
    ddStartVoice(DD_NOTES[idx], when, 0.86, "solo");
  }
  function ddOnChord(indices) {
    if (!ddRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    ddFadeList(ddChordV, when); ddChordV = [];
    const list = indices.filter((d) => d >= 0 && d < DD_NOTES.length);
    const n = list.length;
    const perVol = n === 1 ? 0.72 : n === 2 ? 0.52 : n === 3 ? 0.37 : 0.28;
    list.forEach((d) => ddStartVoice(DD_NOTES[d], when, perVol, "chord"));
  }
  function ddOnSpeak(key, text) {
    if (!ddRunning) return;
    ddStopSpeak();
    const buf = ddVoices[key];
    if (buf && audioCtx) {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const g = audioCtx.createGain();
        g.gain.value = 0.92;
        src.connect(g);
        g.connect(masterGain);
        ddSpeakingSrc = src;
        src.onended = () => { if (ddSpeakingSrc === src) ddSpeakingSrc = null; };
        src.start(0);
        return;
      } catch (e) { /* fall through */ }
    }
    try {
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95; u.pitch = 1.1;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  }
  async function startDinoDuet() {
    if (!window.BabyDinoDuet) { console.error("BabyDinoDuet missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadDinoDuetVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ddStopAll();
    ddRunning = true;
    showScreen("dinoduet");
    if (ddGame) { ddGame.destroy(); ddGame = null; }
    ddGame = window.BabyDinoDuet.create($("dd-canvas"), {
      onSolo: ddOnSolo,
      onChord: ddOnChord,
      onSpeak: ddOnSpeak,
      onStopAll: ddStopAll
    });
    window.__ddGame = ddGame;
  }
  function exitDinoDuet() {
    if (!ddRunning) return;
    guardMenuClicks();
    ddRunning = false;
    if (ddGame) { ddGame.destroy(); ddGame = null; }
    ddStopAll();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireDinoDuet() {
    $("mode-dinoduet").addEventListener("click", () => startDinoDuet());
    const btn = $("dinoduet-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitDinoDuet(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "dinoduet" || !ddGame || e.repeat) return;
      if (e.key === "Escape") exitDinoDuet();
      else if (e.key === "ArrowLeft") ddGame.swapLeft(-1);
      else if (e.key === "ArrowRight") ddGame.swapRight(1);
      else if (e.key === " ") { e.preventDefault(); ddGame.singTogether(); }
      else if (e.key === "t" || e.key === "T") ddGame.toggleTriad();
    });
  })();

  /* ---------- Peek-a-Boo Toybox (45th mode) ----------
     3 giant wobbling surprise toyboxes starring 7 Pixar 3D plush toy friends across C4..B4
     (scale degrees 1..7), live 1->2->3 harmony building, and 4 brand-new public-domain songs
     (A-Tisket A-Tasket, Ring Around the Rosie, Oranges and Lemons, Fais Dodo) with melody +
     chords and Play/Stop. Only jj's real C4..B4 recordings through DynamicsCompressorNode.
     AnaNeural voices in audio/toybox/. No audible drum beat (SONG_BEAT_SCREENS). */
  const TB_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let tbRunning = false;
  let tbGame = null;
  let tbBus = null;
  let tbSoloV = [];
  let tbChordV = [];
  let tbVoices = {};
  let tbVoicesLoading = null;
  let tbSpeakingSrc = null;

  function tbOut() {
    if (tbBus && tbBus.context === audioCtx) return tbBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      tbBus = comp;
    } catch (e) { tbBus = masterGain; }
    return tbBus;
  }
  function loadToyboxVoices() {
    if (tbVoicesLoading) return tbVoicesLoading;
    const keys = (window.PeekABooToybox && window.PeekABooToybox.VOICE_KEYS) || [];
    tbVoicesLoading = Promise.all(keys.map(async (k) => {
      try { tbVoices[k] = await decodeFromUrls(["audio/toybox/" + k + ".m4a", "audio/toybox/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return tbVoicesLoading;
  }
  function tbFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* stopped */ }
    });
  }
  function tbStopSpeak() {
    if (tbSpeakingSrc) {
      try { tbSpeakingSrc.onended = null; tbSpeakingSrc.stop(); } catch (e) { /* ignore */ }
      tbSpeakingSrc = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function tbStopAll() {
    tbStopSpeak();
    if (!audioCtx) { tbSoloV = []; tbChordV = []; return; }
    const t = audioCtx.currentTime;
    tbFadeList(tbSoloV, t); tbSoloV = [];
    tbFadeList(tbChordV, t); tbChordV = [];
  }
  function tbStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(tbOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") tbSoloV = tbSoloV.filter((x) => x !== v);
        else tbChordV = tbChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") tbSoloV.push(v);
      else tbChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function tbOnSolo(idx) {
    if (!tbRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < TB_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    tbFadeList(tbSoloV, when); tbSoloV = [];
    tbStartVoice(TB_NOTES[idx], when, 0.86, "solo");
  }
  function tbOnChord(indices) {
    if (!tbRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    tbFadeList(tbChordV, when); tbChordV = [];
    const vol = indices.length <= 2 ? 0.56 : 0.44;
    indices.forEach((idx, i) => {
      if (idx >= 0 && idx < TB_NOTES.length) {
        tbStartVoice(TB_NOTES[idx], when + i * 0.018, vol, "chord");
      }
    });
  }
  function tbOnSongStep(melIdx, chordIndices) {
    if (!tbRunning || !audioCtx) return;
    const when = audioCtx.currentTime + 0.005;
    if (melIdx >= 0 && melIdx < TB_NOTES.length) {
      tbFadeList(tbSoloV, when, 0.035); tbSoloV = [];
      tbStartVoice(TB_NOTES[melIdx], when, 0.82, "solo");
    }
    if (chordIndices && chordIndices.length) {
      tbFadeList(tbChordV, when, 0.06); tbChordV = [];
      chordIndices.forEach((idx, i) => {
        if (idx >= 0 && idx < TB_NOTES.length) {
          tbStartVoice(TB_NOTES[idx], when + 0.012 + i * 0.014, 0.34, "chord");
        }
      });
    }
  }
  function tbOnSpeak(key) {
    if (!tbRunning || !audioCtx) return;
    tbStopSpeak();
    const buf = tbVoices[key];
    if (!buf) return;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = 0.88;
      src.connect(g);
      g.connect(tbOut());
      tbSpeakingSrc = src;
      src.onended = () => { if (tbSpeakingSrc === src) tbSpeakingSrc = null; };
      src.start();
    } catch (e) { /* ignore */ }
  }
  async function startToybox() {
    if (!window.PeekABooToybox) { console.error("PeekABooToybox missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadToyboxVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    tbStopAll();
    if (!tbGame) {
      tbGame = window.PeekABooToybox.create($("screen-toybox"), $("tb-canvas"), {
        onSolo: tbOnSolo,
        onChord: tbOnChord,
        onSongStep: tbOnSongStep,
        onSpeak: tbOnSpeak,
        onStop: tbStopAll
      });
    }
    tbRunning = true;
    showScreen("toybox");
    tbGame.start();
    window.__tbGame = tbGame;
  }
  function exitToybox() {
    if (!tbRunning) return;
    guardMenuClicks();
    tbRunning = false;
    tbStopAll();
    if (tbGame) tbGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireToybox() {
    const onResize = () => { if (tbRunning && tbGame) tbGame.resize(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", () => setTimeout(onResize, 200));
    $("mode-toybox").addEventListener("click", () => startToybox());
    const btn = $("toybox-exit");
    if (btn) {
      let holdTimer = 0;
      const cancel = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        btn.classList.remove("holding");
      };
      const begin = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown" && e.repeat) return;
        cancel();
        btn.classList.add("holding");
        holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitToybox(); }, testMode ? 30 : EXIT_HOLD_MS);
      };
      btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
      btn.addEventListener("keydown", begin);
      btn.addEventListener("keyup", cancel);
      btn.addEventListener("blur", cancel);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "toybox" || !tbGame || e.repeat) return;
      if (e.key === "Escape") { exitToybox(); return; }
      tbGame.onKey(e.key);
    });
  })();

  /* =========================================================================
     Mode 46: Luna's Singing Forest — Full-bleed auto-progressing Disney
     interactive storybook with 6 hand-painted animated scenes, AnaNeural
     narration in audio/singingforest/, and jj's real C4..B4 recordings
     routed through a shared DynamicsCompressorNode. No drum beat (SONG_BEAT_SCREENS).
     ========================================================================= */
  const SF_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  let sfRunning = false;
  let sfGame = null;
  let sfBus = null;
  let sfVoicesV = [];
  let sfNarration = {};
  let sfNarrationLoading = null;
  let sfSpeakingSrc = null;

  function sfOut() {
    if (sfBus && sfBus.context === audioCtx) return sfBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      sfBus = comp;
    } catch (e) { sfBus = masterGain; }
    return sfBus;
  }
  function loadSingingForestVoices() {
    if (sfNarrationLoading) return sfNarrationLoading;
    const keys = (window.SingingForest && window.SingingForest.VOICE_KEYS) || [];
    sfNarrationLoading = Promise.all(keys.map(async (k) => {
      try { sfNarration[k] = await decodeFromUrls(["audio/singingforest/" + k + ".m4a", "audio/singingforest/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return sfNarrationLoading;
  }
  function sfFadeAll(t, fade) {
    const f = fade || 0.06;
    const list = sfVoicesV;
    sfVoicesV = [];
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* stopped */ }
      if (v.finish) v.finish();
    });
  }
  let sfSpeakResolve = null;
  let sfSpeechGeneration = 0;
  function sfFinishSpeak(src) {
    if (src && sfSpeakingSrc === src) sfSpeakingSrc = null;
    const r = sfSpeakResolve;
    sfSpeakResolve = null;
    if (r) r();
  }
  function sfStopSpeak() {
    sfSpeechGeneration++;
    if (sfSpeakingSrc) {
      const src = sfSpeakingSrc;
      try { src.onended = null; src.stop(); } catch (e) { /* ignore */ }
      sfSpeakingSrc = null;
      sfFinishSpeak(src);
    } else {
      sfFinishSpeak(null);
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function sfStopAll() {
    sfStopSpeak();
    if (!audioCtx) { sfVoicesV = []; return; }
    sfFadeAll(audioCtx.currentTime, 0.06);
  }
  function sfStartNote(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.01);
      src.connect(gain);
      gain.connect(sfOut());
      return new Promise((resolve) => {
        let settled = false;
        let safetyTimer = 0;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(safetyTimer);
          sfVoicesV = sfVoicesV.filter((x) => x !== v);
          resolve();
        };
        const v = { src, gain, id, t: when, finish };
        src.onended = finish;
        src.start(when);
        sfVoicesV.push(v);
        const leadMs = Math.max(0, (when - audioCtx.currentTime) * 1000);
        const safetyMs = Math.round(leadMs + (buf.duration || 2) * 1000 + 350);
        safetyTimer = setTimeout(finish, safetyMs);
      });
    } catch (e) { return Promise.resolve(); }
  }
  // v9e: single notes only, returning a Promise that resolves when the recording
  // finishes so finale scales never cut off spoken note names.
  function sfOnNote(idx, vol) {
    if (!sfRunning || !audioCtx) return Promise.resolve();
    if (!(idx >= 0 && idx < SF_NOTES.length)) return Promise.resolve();
    const when = audioCtx.currentTime + 0.01;
    sfFadeAll(when, 0.05);
    return sfStartNote(SF_NOTES[idx], when + 0.06, vol || 0.84);
  }
  function sfOnSpeak(key) {
    if (!sfRunning || !audioCtx) return Promise.resolve();
    if (sfSpeakingSrc) {
      const generation = sfSpeechGeneration;
      return new Promise((resolve) => {
        const wait = () => {
          if (!sfRunning || generation !== sfSpeechGeneration) { resolve(); return; }
          if (sfSpeakingSrc) { setTimeout(wait, 40); return; }
          sfOnSpeak(key).then(resolve, resolve);
        };
        setTimeout(wait, 40);
      });
    }
    const buf = sfNarration[key];
    if (!buf) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = 0.9;
      src.connect(g);
      g.connect(sfOut());
      sfSpeakingSrc = src;
      return new Promise((resolve) => {
        sfSpeakResolve = resolve;
        src.onended = () => sfFinishSpeak(src);
        src.start();
        const safety = Math.round((buf.duration || 8) * 1000 + 2500);
        setTimeout(() => { if (sfSpeakResolve === resolve) sfFinishSpeak(src); }, safety);
      });
    } catch (e) { return Promise.resolve(); }
  }
  async function startSingingForest() {
    if (!window.SingingForest) { console.error("SingingForest missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadSingingForestVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    sfStopAll();
    if (!sfGame) {
      sfGame = window.SingingForest.create($("screen-singingforest"), $("sf-canvas"), {
        onNote: sfOnNote,
        onSpeak: sfOnSpeak,
        onStop: sfStopAll
      });
    }
    sfRunning = true;
    showScreen("singingforest");
    sfGame.start();
    window.__sfGame = sfGame;
  }
  function exitSingingForest() {
    if (!sfRunning) return;
    guardMenuClicks();
    sfRunning = false;
    sfStopAll();
    if (sfGame) sfGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireSingingForest() {
    const onResize = () => { if (sfRunning && sfGame) sfGame.resize(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", () => setTimeout(onResize, 200));
    $("mode-singingforest").addEventListener("click", () => startSingingForest());
    const btn = $("singingforest-exit");
    if (btn) {
      let holdTimer = 0;
      const cancel = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        btn.classList.remove("holding");
      };
      const begin = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown" && e.repeat) return;
        cancel();
        btn.classList.add("holding");
        holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitSingingForest(); }, testMode ? 30 : EXIT_HOLD_MS);
      };
      btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
      btn.addEventListener("keydown", begin);
      btn.addEventListener("keyup", cancel);
      btn.addEventListener("blur", cancel);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "singingforest" || !sfGame || e.repeat) return;
      if (e.key === "Escape") { exitSingingForest(); return; }
      sfGame.onKey(e.key);
    });
  })();

  /* =========================================================================
     Mode 47: Blue's Perfect Pitch Dance — Full-bleed auto-progressing classic
     1950s Disney interactive storybook starring Blue and her dancing animal
     friends, explaining what perfect pitch is with AnaNeural narration in
     audio/bluesdance/ and jj's real C4..B4 single-note recordings routed
     through a shared DynamicsCompressorNode. No drum beat (SONG_BEAT_SCREENS).
     ========================================================================= */
  const BD_NOTES = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  let bdRunning = false;
  let bdGame = null;
  let bdBus = null;
  let bdVoicesV = [];
  let bdNarration = {};
  let bdNarrationLoading = null;
  let bdSpeakingSrc = null;

  function bdOut() {
    if (bdBus && bdBus.context === audioCtx) return bdBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      bdBus = comp;
    } catch (e) { bdBus = masterGain; }
    return bdBus;
  }
  function loadBluesDanceNotes() {
    // Always load all 12 chromatic recordings, even if the menu is set to naturals.
    return Promise.all(BD_NOTES.map(async (id) => {
      if (buffers[id]) return;
      try { buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]); } catch (e) { /* missing */ }
    }));
  }
  function loadBluesDanceVoices() {
    if (bdNarrationLoading) return bdNarrationLoading;
    const keys = (window.BluesDance && window.BluesDance.VOICE_KEYS) || [];
    bdNarrationLoading = Promise.all(keys.map(async (k) => {
      try { bdNarration[k] = await decodeFromUrls(["audio/bluesdance/" + k + ".m4a", "audio/bluesdance/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return bdNarrationLoading;
  }
  function bdFadeAll(t, fade) {
    const f = fade || 0.06;
    const list = bdVoicesV;
    bdVoicesV = [];
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* stopped */ }
      if (v.finish) v.finish();
    });
  }
  // bdStopSpeak is defined with the v9a speech-completion promise below.

  function bdStopAll() {
    bdStopSpeak();
    if (!audioCtx) { bdVoicesV = []; return; }
    bdFadeAll(audioCtx.currentTime, 0.06);
  }
  function bdStartNote(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.01);
      src.connect(gain);
      gain.connect(bdOut());
      return new Promise((resolve) => {
        let settled = false;
        let safetyTimer = 0;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(safetyTimer);
          bdVoicesV = bdVoicesV.filter((x) => x !== v);
          resolve();
        };
        const v = { src, gain, id, t: when, finish };
        src.onended = finish;
        src.start(when);
        bdVoicesV.push(v);
        const leadMs = Math.max(0, (when - audioCtx.currentTime) * 1000);
        const safetyMs = Math.round(leadMs + (buf.duration || 2) * 1000 + 350);
        safetyTimer = setTimeout(finish, safetyMs);
      });
    } catch (e) { return Promise.resolve(); }
  }
  function bdOnNote(idx, vol) {
    if (!bdRunning || !audioCtx) return Promise.resolve();
    if (!(idx >= 0 && idx < BD_NOTES.length)) return Promise.resolve();
    const when = audioCtx.currentTime + 0.01;
    bdFadeAll(when, 0.05);
    return bdStartNote(BD_NOTES[idx], when + 0.06, vol || 0.84);
  }
  let bdSpeakResolve = null;
  let bdSpeechGeneration = 0;
  let bdStarting = false;
  function bdFinishSpeak(src) {
    if (src && bdSpeakingSrc === src) bdSpeakingSrc = null;
    const r = bdSpeakResolve;
    bdSpeakResolve = null;
    if (r) r();
  }
  function bdStopSpeak() {
    bdSpeechGeneration++;
    if (bdSpeakingSrc) {
      const src = bdSpeakingSrc;
      try { src.onended = null; src.stop(); } catch (e) { /* ignore */ }
      bdSpeakingSrc = null;
      bdFinishSpeak(src);
    } else {
      bdFinishSpeak(null);
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  // v9a: resolves only when this clip's real ended event fires. A safety fallback
  // is always longer than the clip (duration + 2.5s) so it can never cut speech short.
  // Does not stop a clip that is still speaking; the story waits for it to finish.
  function bdOnSpeak(key) {
    if (!bdRunning || !audioCtx) return Promise.resolve();
    if (bdSpeakingSrc) {
      // A clip is still speaking: never cut it off and never drop this line.
      // Wait for the current clip to finish, then speak this one.
      const generation = bdSpeechGeneration;
      return new Promise((resolve) => {
        const wait = () => {
          if (!bdRunning || generation !== bdSpeechGeneration) { resolve(); return; }
          if (bdSpeakingSrc) { setTimeout(wait, 40); return; }
          bdOnSpeak(key).then(resolve, resolve);
        };
        setTimeout(wait, 40);
      });
    }
    const buf = bdNarration[key];
    if (!buf) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = 0.9;
      src.connect(g);
      g.connect(bdOut());
      bdSpeakingSrc = src;
      return new Promise((resolve) => {
        bdSpeakResolve = resolve;
        src.onended = () => bdFinishSpeak(src);
        src.start();
        const safety = Math.round((buf.duration || 8) * 1000 + 2500);
        setTimeout(() => { if (bdSpeakResolve === resolve) bdFinishSpeak(src); }, safety);
      });
    } catch (e) { return Promise.resolve(); }
  }
  async function startBluesDance() {
    if (!window.BluesDance) { console.error("BluesDance missing"); return; }
    if (bdStarting || bdRunning) return;
    bdStarting = true;
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadBluesDanceVoices(), loadBluesDanceNotes()]);
    } catch (err) {
      bdStarting = false;
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    bdStarting = false;
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    bdStopAll();
    if (!bdGame) {
      bdGame = window.BluesDance.create($("screen-bluesdance"), $("bd-canvas"), {
        onNote: bdOnNote,
        onSpeak: bdOnSpeak,
        onStop: bdStopAll
      });
    }
    bdRunning = true;
    showScreen("bluesdance");
    bdGame.start();
    window.__bdGame = bdGame;
  }
  function exitBluesDance() {
    if (!bdRunning) return;
    guardMenuClicks();
    bdRunning = false;
    bdStopAll();
    if (bdGame) bdGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireBluesDance() {
    const onResize = () => { if (bdRunning && bdGame) bdGame.resize(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", () => setTimeout(onResize, 200));
    $("mode-bluesdance").addEventListener("click", () => startBluesDance());
    const btn = $("bluesdance-exit");
    if (btn) {
      let holdTimer = 0;
      const cancel = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        btn.classList.remove("holding");
      };
      const begin = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown" && e.repeat) return;
        cancel();
        btn.classList.add("holding");
        holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitBluesDance(); }, testMode ? 30 : EXIT_HOLD_MS);
      };
      btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
      btn.addEventListener("keydown", begin);
      btn.addEventListener("keyup", cancel);
      btn.addEventListener("blur", cancel);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "bluesdance" || !bdGame || e.repeat) return;
      if (e.key === "Escape") { exitBluesDance(); return; }
      if (e.key === " " || e.key === "Enter") {
        const control = e.target && e.target.closest ? e.target.closest("#screen-bluesdance button") : null;
        if (control && (control.classList.contains("bd-pause-btn") ||
            control.classList.contains("bd-dot") ||
            control.classList.contains("bd-replay-btn") ||
            control.classList.contains("bluesdance-exit"))) return;
        e.preventDefault();
      }
      bdGame.onKey(e.key);
    });
  })();

  /* =========================================================================
     Mode 48: Blue's Aurora Lights — Full-bleed auto-progressing classic
     1950s Disney interactive storybook starring Blue and her 12 Arctic
     friends waking the northern lights with AnaNeural narration in
     audio/auroraharmony/ and jj's real C4..B4 single-note recordings routed
     through a shared DynamicsCompressorNode. No drum beat (SONG_BEAT_SCREENS).
     ========================================================================= */
  const AH_NOTES = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  let ahRunning = false;
  let ahGame = null;
  let ahBus = null;
  let ahVoicesV = [];
  let ahNarration = {};
  let ahNarrationLoading = null;
  let ahSpeakingSrc = null;

  function ahOut() {
    if (ahBus && ahBus.context === audioCtx) return ahBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      ahBus = comp;
    } catch (e) { ahBus = masterGain; }
    return ahBus;
  }
  function loadAuroraHarmonyNotes() {
    // Always load all 12 chromatic recordings, even if the menu is set to naturals.
    return Promise.all(AH_NOTES.map(async (id) => {
      if (buffers[id]) return;
      try { buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]); } catch (e) { /* missing */ }
    }));
  }
  function loadAuroraHarmonyVoices() {
    if (ahNarrationLoading) return ahNarrationLoading;
    const keys = (window.AuroraHarmony && window.AuroraHarmony.VOICE_KEYS) || [];
    ahNarrationLoading = Promise.all(keys.map(async (k) => {
      try { ahNarration[k] = await decodeFromUrls(["audio/auroraharmony/" + k + ".m4a", "audio/auroraharmony/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return ahNarrationLoading;
  }
  function ahFadeAll(t, fade) {
    const f = fade || 0.06;
    const list = ahVoicesV;
    ahVoicesV = [];
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* stopped */ }
      if (v.finish) v.finish();
    });
  }
  // ahStopSpeak is defined with the v9a speech-completion promise below.

  function ahStopAll() {
    ahStopSpeak();
    if (!audioCtx) { ahVoicesV = []; return; }
    ahFadeAll(audioCtx.currentTime, 0.06);
  }
  function ahStartNote(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.01);
      src.connect(gain);
      gain.connect(ahOut());
      return new Promise((resolve) => {
        let settled = false;
        let safetyTimer = 0;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(safetyTimer);
          ahVoicesV = ahVoicesV.filter((x) => x !== v);
          resolve();
        };
        const v = { src, gain, id, t: when, finish };
        src.onended = finish;
        src.start(when);
        ahVoicesV.push(v);
        const leadMs = Math.max(0, (when - audioCtx.currentTime) * 1000);
        const safetyMs = Math.round(leadMs + (buf.duration || 2) * 1000 + 350);
        safetyTimer = setTimeout(finish, safetyMs);
      });
    } catch (e) { return Promise.resolve(); }
  }
  function ahOnNote(idx, vol) {
    if (!ahRunning || !audioCtx) return Promise.resolve();
    if (!(idx >= 0 && idx < AH_NOTES.length)) return Promise.resolve();
    const when = audioCtx.currentTime + 0.01;
    ahFadeAll(when, 0.05);
    return ahStartNote(AH_NOTES[idx], when + 0.06, vol || 0.84);
  }
  let ahSpeakResolve = null;
  let ahSpeechGeneration = 0;
  let ahStarting = false;
  function ahFinishSpeak(src) {
    if (src && ahSpeakingSrc === src) ahSpeakingSrc = null;
    const r = ahSpeakResolve;
    ahSpeakResolve = null;
    if (r) r();
  }
  function ahStopSpeak() {
    ahSpeechGeneration++;
    if (ahSpeakingSrc) {
      const src = ahSpeakingSrc;
      try { src.onended = null; src.stop(); } catch (e) { /* ignore */ }
      ahSpeakingSrc = null;
      ahFinishSpeak(src);
    } else {
      ahFinishSpeak(null);
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  // v9a: resolves only when this clip's real ended event fires. A safety fallback
  // is always longer than the clip (duration + 2.5s) so it can never cut speech short.
  // Does not stop a clip that is still speaking; the story waits for it to finish.
  function ahOnSpeak(key) {
    if (!ahRunning || !audioCtx) return Promise.resolve();
    if (ahSpeakingSrc) {
      // A clip is still speaking: never cut it off and never drop this line.
      // Wait for the current clip to finish, then speak this one.
      const generation = ahSpeechGeneration;
      return new Promise((resolve) => {
        const wait = () => {
          if (!ahRunning || generation !== ahSpeechGeneration) { resolve(); return; }
          if (ahSpeakingSrc) { setTimeout(wait, 40); return; }
          ahOnSpeak(key).then(resolve, resolve);
        };
        setTimeout(wait, 40);
      });
    }
    const buf = ahNarration[key];
    if (!buf) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = 0.9;
      src.connect(g);
      g.connect(ahOut());
      ahSpeakingSrc = src;
      return new Promise((resolve) => {
        ahSpeakResolve = resolve;
        src.onended = () => ahFinishSpeak(src);
        src.start();
        const safety = Math.round((buf.duration || 8) * 1000 + 2500);
        setTimeout(() => { if (ahSpeakResolve === resolve) ahFinishSpeak(src); }, safety);
      });
    } catch (e) { return Promise.resolve(); }
  }
  async function startAuroraHarmony() {
    if (!window.AuroraHarmony) { console.error("AuroraHarmony missing"); return; }
    if (ahStarting || ahRunning) return;
    ahStarting = true;
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadAuroraHarmonyVoices(), loadAuroraHarmonyNotes()]);
    } catch (err) {
      ahStarting = false;
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    ahStarting = false;
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ahStopAll();
    if (!ahGame) {
      ahGame = window.AuroraHarmony.create($("screen-auroraharmony"), $("ah-canvas"), {
        onNote: ahOnNote,
        onSpeak: ahOnSpeak,
        onStop: ahStopAll
      });
    }
    ahRunning = true;
    showScreen("auroraharmony");
    ahGame.start();
    window.__ahGame = ahGame;
  }
  function exitAuroraHarmony() {
    if (!ahRunning) return;
    guardMenuClicks();
    ahRunning = false;
    ahStopAll();
    if (ahGame) ahGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireAuroraHarmony() {
    const onResize = () => { if (ahRunning && ahGame) ahGame.resize(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", () => setTimeout(onResize, 200));
    $("mode-auroraharmony").addEventListener("click", () => startAuroraHarmony());
    const btn = $("auroraharmony-exit");
    if (btn) {
      let holdTimer = 0;
      const cancel = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        btn.classList.remove("holding");
      };
      const begin = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown" && e.repeat) return;
        cancel();
        btn.classList.add("holding");
        holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitAuroraHarmony(); }, testMode ? 30 : EXIT_HOLD_MS);
      };
      btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
      btn.addEventListener("keydown", begin);
      btn.addEventListener("keyup", cancel);
      btn.addEventListener("blur", cancel);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "auroraharmony" || !ahGame || e.repeat) return;
      if (e.key === "Escape") { exitAuroraHarmony(); return; }
      if (e.key === " " || e.key === "Enter") {
        const control = e.target && e.target.closest ? e.target.closest("#screen-auroraharmony button") : null;
        if (control && (control.classList.contains("ah-pause-btn") ||
            control.classList.contains("ah-dot") ||
            control.classList.contains("ah-replay-btn") ||
            control.classList.contains("auroraharmony-exit"))) return;
        e.preventDefault();
      }
      ahGame.onKey(e.key);
    });
  })();




  /* Mode 51: Blue's Magical Bakery — toss toppings to living baked treats. */
  let bakeryRunning = false, bakeryStarting = false, bakeryGame = null;
  let bakeryVoices = {}, bakeryLoading = null;
  const BK_SCENES = [{"title": "Pancake Morning", "topping": "strawberry", "intro": "Good morning! The pancakes are ready for breakfast.", "prompt": "Pick a fruity topping and toss it to the pancakes!", "x": 0.76, "y": 0.34}, {"title": "Croissant Hop", "topping": "blueberry", "intro": "Hop, hop! Here comes a bouncy croissant.", "prompt": "Pick a fruity topping and toss it to the croissant!", "x": 0.73, "y": 0.27}, {"title": "Cupcake Twirl", "topping": "cherry", "intro": "Look at this swirly pink cupcake!", "prompt": "Pick a fruity topping and toss it to the cupcake!", "x": 0.75, "y": 0.3}, {"title": "Donut Roll", "topping": "banana", "intro": "The donut is rolling in to say hello.", "prompt": "Pick a fruity topping and toss it to the donut!", "x": 0.76, "y": 0.3}, {"title": "Waffle Dance", "topping": "strawberry", "intro": "Here is a golden waffle, ready to dance.", "prompt": "Pick a fruity topping and toss it to the waffle!", "x": 0.72, "y": 0.43}, {"title": "Macaron Bounce", "topping": "raspberry", "intro": "Boing! A little macaron bounces over.", "prompt": "Pick a fruity topping and toss it to the macaron!", "x": 0.76, "y": 0.43}, {"title": "Pretzel Twist", "topping": "blueberry", "intro": "Twist and turn, here comes the pretzel!", "prompt": "Pick a fruity topping and toss it to the pretzel!", "x": 0.27, "y": 0.36}, {"title": "Cookie Giggles", "topping": "cherry", "intro": "This giggly cookie wants to play with Blue.", "prompt": "Pick a fruity topping and toss it to the cookie!", "x": 0.75, "y": 0.43}, {"title": "Cinnamon Swirl", "topping": "banana", "intro": "Round and round goes the cinnamon roll.", "prompt": "Pick a fruity topping and toss it to the cinnamon roll!", "x": 0.27, "y": 0.34}, {"title": "Ice Cream Scoop", "topping": "raspberry", "intro": "Brrr! Here comes a cool ice cream friend.", "prompt": "Pick a fruity topping and toss it to the ice cream!", "x": 0.73, "y": 0.4}, {"title": "Gingerbread Buddy", "topping": "strawberry", "intro": "Woof! A gingerbread puppy runs to Blue.", "prompt": "Pick a fruity topping and toss it to the gingerbread puppy!", "x": 0.72, "y": 0.39}, {"title": "Birthday Cake Party", "topping": "cherry", "intro": "Hooray! All the bakery friends are here for a party.", "prompt": "Pick a fruity topping and toss it to the birthday cake!", "x": 0.75, "y": 0.43}];

  function loadMagicalBakeryAudio() {
    if (!bakeryLoading) {
      bakeryLoading = Promise.all([
        ...MagicalBakery.NOTES.map(async id => {
          if (!buffers[id]) buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a?v=v9m", "audio/" + id + ".mp3?v=v9m"]);
        }),
        ...MagicalBakery.VOICE_KEYS.map(async key => {
          if (!bakeryVoices[key]) bakeryVoices[key] = await decodeFromUrls(["audio/magicalbakery/" + key + ".m4a?v=v9m", "audio/magicalbakery/" + key + ".mp3?v=v9m"]);
        })
      ]).catch(err => { bakeryLoading = null; throw err; });
    }
    return bakeryLoading;
  }

  async function startMagicalBakery() {
    if (bakeryStarting || bakeryRunning) return;
    bakeryStarting = true;
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach(el => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadMagicalBakeryAudio();
    } catch (err) {
      console.error(err);
      bakeryStarting = false;
      picks.forEach(el => { el.disabled = false; });
      return;
    }
    bakeryStarting = false;
    picks.forEach(el => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    stopSound();
    if (!bakeryGame) {
      bakeryGame = window.MagicalBakery.create($("screen-magicalbakery"), {
        scenes: BK_SCENES,
        context: () => ensureContext(),
        output: () => masterGain,
        voice: key => bakeryVoices[key],
        note: id => buffers[id]
      });
    }
    bakeryRunning = true;
    showScreen("magicalbakery");
    if (beat.setSilent) beat.setSilent(true);
    bakeryGame.start();
    window.__bkGame = bakeryGame;
  }

  function exitMagicalBakery() {
    if (!bakeryRunning) return;
    guardMenuClicks();
    bakeryRunning = false;
    if (bakeryGame) bakeryGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }

  (function wireMagicalBakery() {
    $("mode-magicalbakery").addEventListener("click", () => startMagicalBakery());
    const btn = $("magicalbakery-exit");
    let holdTimer = 0;
    const cancel = () => { clearTimeout(holdTimer); holdTimer = 0; btn.classList.remove("holding"); };
    const begin = e => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitMagicalBakery(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", e => { e.stopPropagation(); begin(e); });
    ["pointerup","pointerleave","pointercancel"].forEach(t => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", e => e.preventDefault());
    document.addEventListener("keydown", e => {
      if (currentScreen !== "magicalbakery" || !bakeryGame || e.repeat) return;
      if (e.key === "Escape") { exitMagicalBakery(); return; }
      if (e.target && e.target.closest && e.target.closest("#screen-magicalbakery button")) return;
      if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); bakeryGame.onKey(e.key); }
    });
  })();

  /* Mode 50: Blue's Cloud-Balloon Show — continuous interactive movie. */
  let cbRunning = false, cbStarting = false, cbGame = null;
  let cbVoices = {}, cbLoading = null;
  const CB_SCENES = [{"title": "Up, Up and Away!", "narration": "Up, up and away with Blue!"}, {"title": "Cotton Candy Clouds", "narration": "Look, a fluffy pink flamingo!"}, {"title": "Jellybean Islands", "narration": "Boing, bouncy turtle!"}, {"title": "The Giggling Sun", "narration": "Hello there, giggling sunshine!"}, {"title": "Butterfly Sky Garden", "narration": "Flutter, little butterfly!"}, {"title": "Lemonade Waterfalls", "narration": "Hello, funny toucan!"}, {"title": "The Sneezing Cloud", "narration": "Uh-oh, the cloud is sneezing!"}, {"title": "Pinwheel Peaks", "narration": "Whoosh! Spin around!"}, {"title": "Teacup Moon", "narration": "Wave to the flying narwhal!"}, {"title": "Strawberry Sunset", "narration": "The little hippo loves to dance!"}, {"title": "Starlight Sprinkle Sky", "narration": "Twinkle, twinkle, stars!"}, {"title": "Rainbow Fireworks Party", "narration": "Hooray, rainbow party!"}];

  function loadCloudBalloonAudio() {
    if (!cbLoading) {
      cbLoading = Promise.all([
        ...CloudBalloon.NOTES.map(async id => {
          if (!buffers[id]) buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
        }),
        ...CloudBalloon.VOICE_KEYS.map(async key => {
          if (!cbVoices[key]) cbVoices[key] = await decodeFromUrls(["audio/cloudballoon/" + key + ".m4a?v=v9m", "audio/cloudballoon/" + key + ".mp3?v=v9m"]);
        })
      ]).catch(err => { cbLoading = null; throw err; });
    }
    return cbLoading;
  }

  async function startCloudBalloon() {
    if (cbStarting || cbRunning) return;
    cbStarting = true;
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach(el => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadCloudBalloonAudio();
    } catch (err) {
      console.error(err);
      cbStarting = false;
      picks.forEach(el => { el.disabled = false; });
      return;
    }
    cbStarting = false;
    picks.forEach(el => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    stopSound();
    if (!cbGame) {
      cbGame = window.CloudBalloon.create($("screen-cloudballoon"), {
        scenes: CB_SCENES,
        context: () => ensureContext(),
        output: () => masterGain,
        voice: key => cbVoices[key],
        note: id => buffers[id]
      });
    }
    cbRunning = true;
    showScreen("cloudballoon");
    if (beat.setSilent) beat.setSilent(true);
    cbGame.start();
    window.__cbGame = cbGame;
  }

  function exitCloudBalloon() {
    if (!cbRunning) return;
    guardMenuClicks();
    cbRunning = false;
    if (cbGame) cbGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }

  (function wireCloudBalloon() {
    $("mode-cloudballoon").addEventListener("click", () => startCloudBalloon());
    const btn = $("cloudballoon-exit");
    let holdTimer = 0;
    const cancel = () => { clearTimeout(holdTimer); holdTimer = 0; btn.classList.remove("holding"); };
    const begin = e => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitCloudBalloon(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", e => { e.stopPropagation(); begin(e); });
    ["pointerup","pointerleave","pointercancel"].forEach(t => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", e => e.preventDefault());
    document.addEventListener("keydown", e => {
      if (currentScreen !== "cloudballoon" || !cbGame || e.repeat) return;
      if (e.key === "Escape") { exitCloudBalloon(); return; }
      if (e.target && e.target.closest && e.target.closest("#screen-cloudballoon button")) return;
      if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); cbGame.onKey(e.key); }
    });
  })();

  /* =========================================================================
     Mode 49: Blue's Enchanted Library — 12 full-screen animated storybook
     scenes with AnaNeural narration and jj's real C4..B4 single-note
     recordings through a DynamicsCompressorNode. No drum beat.
     ========================================================================= */
  const EL_NOTES = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  let elRunning = false;
  let elGame = null;
  let elBus = null;
  let elVoicesV = [];
  let elNarration = {};
  let elNarrationLoading = null;
  let elSpeakingSrc = null;
  let elCancelUntil = 0;

  function elOut() {
    if (elBus && elBus.context === audioCtx) return elBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      elBus = comp;
    } catch (e) { elBus = masterGain; }
    return elBus;
  }
  function loadEnchantedLibraryNotes() {
    // Always load all 12 chromatic recordings, even if the menu is set to naturals.
    return Promise.all(EL_NOTES.map(async (id) => {
      if (buffers[id]) return;
      try { buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]); } catch (e) { /* missing */ }
    }));
  }
  function loadEnchantedLibraryVoices() {
    if (elNarrationLoading) return elNarrationLoading;
    const keys = (window.EnchantedLibrary && window.EnchantedLibrary.VOICE_KEYS) || [];
    elNarrationLoading = Promise.all(keys.map(async (k) => {
      try { elNarration[k] = await decodeFromUrls(["audio/enchantedlibrary/" + k + ".m4a", "audio/enchantedlibrary/" + k + ".mp3"]); } catch (e) { /* fallback */ }
    }));
    return elNarrationLoading;
  }
  function elFadeAll(t, fade) {
    const f = fade || 0.06;
    const list = elVoicesV;
    elVoicesV = [];
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
        elCancelUntil = Math.max(elCancelUntil, t + f + 0.02);
      } catch (e) { /* stopped */ }
      if (v.finish) v.finish();
    });
  }
  // elStopSpeak is defined with the v9a speech-completion promise below.

  function elStopAll() {
    elStopSpeak();
    if (!audioCtx) { elVoicesV = []; return; }
    elFadeAll(audioCtx.currentTime, 0.06);
  }
  function elStartNote(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.01);
      src.connect(gain);
      gain.connect(elOut());
      return new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          elVoicesV = elVoicesV.filter((x) => x !== v);
          resolve();
        };
        const v = { src, gain, id, t: when, finish };
        src.onended = finish;
        src.start(when);
        elVoicesV.push(v);
      });
    } catch (e) { return Promise.resolve(); }
  }
  function elOnNote(idx, vol) {
    if (!elRunning || !audioCtx) return Promise.resolve();
    if (!(idx >= 0 && idx < EL_NOTES.length)) return Promise.resolve();
    const when = audioCtx.currentTime + 0.01;
    elFadeAll(when, 0.05);
    return elStartNote(EL_NOTES[idx], Math.max(when + 0.06, elCancelUntil), vol || 0.84);
  }
  let elSpeakResolve = null;
  let elSpeechGeneration = 0;
  let elStarting = false;
  function elFinishSpeak(src) {
    if (src && elSpeakingSrc === src) elSpeakingSrc = null;
    const r = elSpeakResolve;
    elSpeakResolve = null;
    if (r) r();
  }
  function elStopSpeak() {
    elSpeechGeneration++;
    if (elSpeakingSrc) {
      const src = elSpeakingSrc;
      elSpeakingSrc = null;
      try {
        const g = src.__elGain;
        if (g && audioCtx) {
          const t = audioCtx.currentTime;
          g.gain.cancelScheduledValues(t);
          g.gain.setValueAtTime(g.gain.value, t);
          g.gain.linearRampToValueAtTime(0, t + 0.04);
          src.onended = null;
          src.stop(t + 0.05);
          elCancelUntil = Math.max(elCancelUntil, t + 0.05);
        } else {
          src.onended = null;
          src.stop();
        }
      } catch (e) { /* ignore */ }
      elFinishSpeak(src);
    } else {
      elFinishSpeak(null);
    }
  }
  // v9a: resolves only when this clip's real ended event fires. A safety fallback
  // is always longer than the clip (duration + 2.5s) so it can never cut speech short.
  // Does not stop a clip that is still speaking; the story waits for it to finish.
  function elOnSpeak(key) {
    if (!elRunning || !audioCtx) return Promise.resolve();
    if (elSpeakingSrc) {
      // A clip is still speaking: never cut it off and never drop this line.
      // Wait for the current clip to finish, then speak this one.
      const generation = elSpeechGeneration;
      return new Promise((resolve) => {
        const wait = () => {
          if (!elRunning || generation !== elSpeechGeneration) { resolve(); return; }
          if (elSpeakingSrc) { setTimeout(wait, 40); return; }
          elOnSpeak(key).then(resolve, resolve);
        };
        setTimeout(wait, 40);
      });
    }
    const buf = elNarration[key];
    if (!buf) return Promise.resolve();
    try {
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = 0.9;
      src.connect(g);
      g.connect(elOut());
      src.__elGain = g;
      elSpeakingSrc = src;
      return new Promise((resolve) => {
        elSpeakResolve = resolve;
        src.onended = () => elFinishSpeak(src);
        if (elCancelUntil > audioCtx.currentTime) src.start(elCancelUntil);
        else src.start();
      });
    } catch (e) { return Promise.resolve(); }
  }
  async function startEnchantedLibrary() {
    if (!window.EnchantedLibrary) { console.error("EnchantedLibrary missing"); return; }
    if (elStarting || elRunning) return;
    elStarting = true;
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadEnchantedLibraryVoices(), loadEnchantedLibraryNotes()]);
    } catch (err) {
      elStarting = false;
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    elStarting = false;
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    elStopAll();
    if (!elGame) {
      elGame = window.EnchantedLibrary.create($("screen-enchantedlibrary"), $("el-canvas"), {
        onNote: elOnNote,
        onSpeak: elOnSpeak,
        onStop: elStopAll
      });
    }
    elRunning = true;
    showScreen("enchantedlibrary");
    if (beat.setSilent) beat.setSilent(true);
    elGame.start();
    window.__elGame = elGame;
  }
  function exitEnchantedLibrary() {
    if (!elRunning) return;
    guardMenuClicks();
    elRunning = false;
    elStopAll();
    if (elGame) elGame.stop();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireEnchantedLibrary() {
    const onResize = () => { if (elRunning && elGame) elGame.resize(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", () => setTimeout(onResize, 200));
    $("mode-enchantedlibrary").addEventListener("click", () => startEnchantedLibrary());
    const btn = $("enchantedlibrary-exit");
    if (btn) {
      let holdTimer = 0;
      const cancel = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        btn.classList.remove("holding");
      };
      const begin = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown" && e.repeat) return;
        cancel();
        btn.classList.add("holding");
        holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitEnchantedLibrary(); }, testMode ? 30 : EXIT_HOLD_MS);
      };
      btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
      ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
      btn.addEventListener("keydown", begin);
      btn.addEventListener("keyup", cancel);
      btn.addEventListener("blur", cancel);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "enchantedlibrary" || !elGame || e.repeat) return;
      if (e.key === "Escape") { exitEnchantedLibrary(); return; }
      if (e.key === " " || e.key === "Enter") {
        const control = e.target && e.target.closest ? e.target.closest("#screen-enchantedlibrary button") : null;
        if (control && (control.classList.contains("el-pause-btn") ||
            control.classList.contains("el-dot") ||
            control.classList.contains("el-replay-btn") ||
            control.classList.contains("enchantedlibrary-exit"))) return;
        e.preventDefault();
      }
      elGame.onKey(e.key);
    });
  })();




  let stRunning = false;
  let stGame = null;
  let stBus = null;
  let stSoloV = [];
  let stChordV = [];
  let stVoices = {};
  let stVoicesLoading = null;
  let stSpeakingSrc = null;
  let stLog = [];

  function stOut() {
    if (stBus && stBus.context === audioCtx) return stBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      stBus = comp;
    } catch (e) { stBus = masterGain; }
    return stBus;
  }
  function loadStarTrainVoices() {
    if (stVoicesLoading) return stVoicesLoading;
    const keys = (window.StarTrainBook && window.StarTrainBook.VOICE_KEYS) || [];
    stVoicesLoading = Promise.all(keys.map(async (k) => {
      try { stVoices[k] = await decodeFromUrls(["audio/startrain/" + k + ".m4a", "audio/startrain/" + k + ".mp3"]); } catch (e) { /* fallback to speechSynthesis */ }
    }));
    return stVoicesLoading;
  }
  function stFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function stStopSpeak() {
    if (stSpeakingSrc) {
      try { stSpeakingSrc.onended = null; stSpeakingSrc.stop(); } catch (e) { /* ignore */ }
      stSpeakingSrc = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function stStopAll() {
    stStopSpeak();
    if (!audioCtx) { stSoloV = []; stChordV = []; return; }
    const t = audioCtx.currentTime;
    stFadeList(stSoloV, t); stSoloV = [];
    stFadeList(stChordV, t); stChordV = [];
  }
  function stStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(stOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "solo") stSoloV = stSoloV.filter((x) => x !== v);
        else stChordV = stChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "solo") stSoloV.push(v);
      else stChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function stPush(entry) {
    stLog.push(entry);
    if (stLog.length > 400) stLog.splice(0, 200);
  }
  function stOnSolo(idx) {
    if (!stRunning || !audioCtx) return;
    if (!(idx >= 0 && idx < SD_NOTES.length)) return;
    const when = audioCtx.currentTime + 0.005;
    stFadeList(stSoloV, when); stSoloV = [];
    const id = SD_NOTES[idx];
    stStartVoice(id, when, 0.88, "solo");
    stPush({ type: "solo", id, at: +when.toFixed(4) });
  }
  function stOnChord(indices, info) {
    if (!stRunning || !audioCtx || !indices || !indices.length) return;
    const when = audioCtx.currentTime + 0.005;
    stFadeList(stChordV, when); stChordV = [];
    const list = indices.filter((d) => d >= 0 && d < SD_NOTES.length);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.3;
    const ids = list.map((d) => SD_NOTES[d]);
    ids.forEach((id) => stStartVoice(id, when, perVol, "chord"));
    stPush({ type: "chord", ids, chord: info ? info.name : "", count: ids.length, at: +when.toFixed(4) });
  }
  function stOnSpeak(key, text) {
    if (!stRunning) return;
    stStopSpeak();
    stPush({ type: "speak", key, text });
    const buf = stVoices[key];
    if (buf && audioCtx) {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const g = audioCtx.createGain();
        g.gain.value = 0.92;
        src.connect(g);
        g.connect(masterGain);
        stSpeakingSrc = src;
        src.onended = () => { if (stSpeakingSrc === src) stSpeakingSrc = null; };
        src.start(0);
        return;
      } catch (e) { /* fall through to speechSynthesis */ }
    }
    try {
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95; u.pitch = 1.1;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  }
  async function startStarTrain() {
    if (!window.StarTrainBook) { console.error("StarTrainBook missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await Promise.all([loadAllAudio(), loadStarTrainVoices()]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    stStopAll();
    stLog = [];
    stRunning = true;
    showScreen("startrain");
    if (!stGame) stGame = window.StarTrainBook.create($("st-canvas"), {
      onSolo: stOnSolo,
      onChord: stOnChord,
      onSpeak: stOnSpeak,
      onStopSpeak: stStopSpeak
    });
    stGame.start();
  }
  function exitStarTrain() {
    if (!stRunning) return;
    guardMenuClicks();
    stRunning = false;
    if (stGame) stGame.stop();
    stStopAll();
    leaveBeat(false);
    stopSound();
    showScreen("start");
  }
  (function wireStarTrain() {
    $("mode-startrain").addEventListener("click", () => startStarTrain());
    const btn = $("startrain-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitStarTrain(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "startrain" || !stGame || e.repeat) return;
      if (e.key === "Escape") exitStarTrain();
    });
  })();

  /* ---------- Tinker Gears (39th mode, v8i) ----------
     Sunlit Montessori wooden & brass clockwork gear-board (js/tinkergears.js).
     Gear meshes, chord clusters, the crank arpeggio and the Wind-Up Brass Music Roll songs
     (melody + diatonic chords) sound using ONLY jj's real C4..B4 recordings, routed through a
     shared DynamicsCompressorNode with gentle per-voice gain so 2-5 simultaneous notes stay warm
     and never clip. No drum beat (silent via SONG_BEAT_SCREENS). */
  let tgRunning = false;
  let tgGame = null;
  let tgBus = null;
  let tgNoteV = [];
  let tgChordV = [];
  let tgArpV = [];
  let tgLog = [];

  function tgOut() {
    if (tgBus && tgBus.context === audioCtx) return tgBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      tgBus = comp;
    } catch (e) { tgBus = masterGain; }
    return tgBus;
  }
  function tgFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function tgStopAll() {
    if (!audioCtx) { tgNoteV = []; tgChordV = []; tgArpV = []; return; }
    const t = audioCtx.currentTime;
    tgFadeList(tgNoteV, t); tgNoteV = [];
    tgFadeList(tgChordV, t); tgChordV = [];
    tgFadeList(tgArpV, t); tgArpV = [];
  }
  function tgStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(tgOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "note") tgNoteV = tgNoteV.filter((x) => x !== v);
        else if (bucket === "arp") tgArpV = tgArpV.filter((x) => x !== v);
        else tgChordV = tgChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "note") tgNoteV.push(v);
      else if (bucket === "arp") tgArpV.push(v);
      else tgChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function tgPush(entry) {
    tgLog.push(entry);
    if (tgLog.length > 400) tgLog.splice(0, 200);
  }
  function tgOnNote(deg, info) {
    if (!tgRunning || !audioCtx) return;
    if (!(deg >= 0 && deg <= 6)) return;
    const when = audioCtx.currentTime + 0.005;
    tgFadeList(tgNoteV, when); tgNoteV = [];
    tgFadeList(tgChordV, when, 0.08); tgChordV = [];
    const id = FF_NOTES[deg];
    tgStartVoice(id, when, 0.86, "note");
    tgPush({ type: "note", id, source: info ? info.source : "", at: +when.toFixed(4) });
  }
  function tgOnChord(degs, info) {
    if (!tgRunning || !audioCtx || !degs || !degs.length) return;
    const when = audioCtx.currentTime + 0.005;
    tgFadeList(tgNoteV, when, 0.06); tgNoteV = [];
    tgFadeList(tgChordV, when, 0.08); tgChordV = [];
    const list = degs.filter((d) => d >= 0 && d <= 6);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.29;
    const ids = list.map((d) => FF_NOTES[d]);
    ids.forEach((id, i) => {
      /* song melody note a touch louder so the tune sings over its chord */
      const mel = info && typeof info.melody === "number" && list[i] === info.melody;
      tgStartVoice(id, when, mel ? Math.min(0.8, perVol * 1.35) : perVol, "chord");
    });
    tgPush({ type: "chord", ids, chord: info ? info.name : "", kind: info ? info.kind : "", source: info ? info.source : "", melody: info && typeof info.melody === "number" ? FF_NOTES[info.melody] : "", count: ids.length, at: +when.toFixed(4) });
  }
  function tgOnArp(degs, info) {
    if (!tgRunning || !audioCtx || !degs || !degs.length) return;
    const t0 = audioCtx.currentTime + 0.005;
    tgFadeList(tgArpV, t0, 0.04); tgArpV = [];
    const list = degs.filter((d) => d >= 0 && d <= 6);
    const ids = list.map((d) => FF_NOTES[d]);
    ids.forEach((id, i) => { tgStartVoice(id, t0 + i * 0.13, 0.62, "arp"); });
    tgPush({ type: "arp", ids, source: info ? info.source : "", at: +t0.toFixed(4) });
  }
  function tgOnStop() {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    tgFadeList(tgChordV, t, 0.15); tgChordV = [];
    tgPush({ type: "stop" });
  }
  async function startTinkerGears() {
    if (!window.TinkerGears) { console.error("TinkerGears missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    tgLog = [];
    tgStopAll();
    tgRunning = true;
    showScreen("tinkergears");
    if (!tgGame) tgGame = window.TinkerGears.create($("tg-canvas"), {
      onNote: tgOnNote,
      onChord: tgOnChord,
      onArp: tgOnArp,
      onStop: tgOnStop
    });
    tgGame.start();
    tgGame.reset();
    tgGame.resize();
    startBeat(BEAT_PLAY);
    resumeCtx();
  }
  function exitTinkerGears() {
    if (!tgRunning) return;
    guardMenuClicks();
    tgRunning = false;
    if (tgGame) tgGame.stop();
    tgStopAll();
    leaveBeat(false);
    stopSound();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireTinkerGears() {
    $("mode-tinkergears").addEventListener("click", () => startTinkerGears());
    const btn = $("tinkergears-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitTinkerGears(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "tinkergears" || !tgGame || e.repeat) return;
      if (e.key === "Escape") exitTinkerGears();
      else if (e.key >= "1" && e.key <= "7") { e.preventDefault(); tgGame.tapGear(Number(e.key) - 1); }
      else if (e.key === "m" || e.key === "M") { e.preventDefault(); tgGame.setMode("mesh"); }
      else if (e.key === "c" || e.key === "C") { e.preventDefault(); tgGame.setMode("chords"); }
      else if (e.key === "s" || e.key === "S") { e.preventDefault(); tgGame.setMode("songs"); }
      else if (e.key === "j" || e.key === "J") { e.preventDefault(); tgGame.setChordKind("jazz"); }
      else if (e.key === "t" || e.key === "T") { e.preventDefault(); tgGame.setChordKind("triad"); }
      else if (e.key === "Backspace") { e.preventDefault(); tgGame.clear(); }
      else if (e.key === " " || e.key === "p" || e.key === "P") { e.preventDefault(); if (tgGame.state().mode === "songs") tgGame.play(); else tgGame.crank(); }
    });
  })();

  /* ---------- Snowglobe Village (40th mode, v8j) ----------
     Shakeable crystal glass snowglobe & miniature alpine village of 7 glowing cottages (js/snowglobe.js).
     Cottage chords (Triad / Jazz 7th / Choir), snowstorm shake progressions, Milo's skating pond duet,
     and the 4 wind-up brass key songs sound using ONLY jj's real C4..B4 recordings routed through a
     shared DynamicsCompressorNode. No drum beat (silent via SONG_BEAT_SCREENS). */
  let svRunning = false;
  let svGame = null;
  let svBus = null;
  let svNoteV = [];
  let svChordV = [];
  let svLog = [];

  function svOut() {
    if (svBus && svBus.context === audioCtx) return svBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      svBus = comp;
    } catch (e) { svBus = masterGain; }
    return svBus;
  }
  function svFadeList(list, t, fade) {
    const f = fade || 0.05;
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + f);
        v.src.stop(t + f + 0.02);
      } catch (e) { /* already stopped */ }
    });
  }
  function svStopAll() {
    if (!audioCtx) { svNoteV = []; svChordV = []; return; }
    const t = audioCtx.currentTime;
    svFadeList(svNoteV, t); svNoteV = [];
    svFadeList(svChordV, t); svChordV = [];
  }
  function svStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(svOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "note") svNoteV = svNoteV.filter((x) => x !== v);
        else svChordV = svChordV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "note") svNoteV.push(v);
      else svChordV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function svPush(entry) {
    svLog.push(entry);
    if (svLog.length > 400) svLog.splice(0, 200);
  }
  function svOnNote(deg, info) {
    if (!svRunning || !audioCtx) return;
    if (!(deg >= 0 && deg <= 6)) return;
    const when = audioCtx.currentTime + 0.005;
    svFadeList(svNoteV, when); svNoteV = [];
    svFadeList(svChordV, when, 0.08); svChordV = [];
    const id = FF_NOTES[deg];
    svStartVoice(id, when, 0.86, "note");
    svPush({ type: "note", id, source: info ? info.source : "", at: +when.toFixed(4) });
  }
  function svOnChord(degs, info) {
    if (!svRunning || !audioCtx || !degs || !degs.length) return;
    const when = audioCtx.currentTime + 0.005;
    svFadeList(svNoteV, when, 0.06); svNoteV = [];
    svFadeList(svChordV, when, 0.08); svChordV = [];
    const list = degs.filter((d) => d >= 0 && d <= 6);
    const n = list.length;
    const perVol = n === 1 ? 0.8 : n === 2 ? 0.56 : n === 3 ? 0.42 : n === 4 ? 0.34 : 0.29;
    const ids = list.map((d) => FF_NOTES[d]);
    ids.forEach((id, i) => {
      const mel = info && typeof info.melody === "number" && list[i] === info.melody;
      svStartVoice(id, when, mel ? Math.min(0.8, perVol * 1.35) : perVol, "chord");
    });
    svPush({ type: "chord", ids, chord: info ? info.name : "", kind: info ? info.kind : "", source: info ? info.source : "", melody: info && typeof info.melody === "number" ? FF_NOTES[info.melody] : "", count: ids.length, at: +when.toFixed(4) });
  }
  function svOnStop() {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    svFadeList(svChordV, t, 0.14); svChordV = [];
    svPush({ type: "stop" });
  }
  async function startSnowglobe() {
    if (!window.SnowglobeVillage) { console.error("SnowglobeVillage missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    svLog = [];
    svStopAll();
    svRunning = true;
    showScreen("snowglobe");
    if (!svGame) svGame = window.SnowglobeVillage.create($("sg-canvas"), {
      onNote: svOnNote,
      onChord: svOnChord,
      onStop: svOnStop
    });
    svGame.start();
    svGame.reset();
    svGame.resize();
    startBeat(BEAT_PLAY);
    resumeCtx();
  }
  function exitSnowglobe() {
    if (!svRunning) return;
    guardMenuClicks();
    svRunning = false;
    if (svGame) svGame.stop();
    svStopAll();
    leaveBeat(false);
    stopSound();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireSnowglobe() {
    $("mode-snowglobe").addEventListener("click", () => startSnowglobe());
    const btn = $("snowglobe-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitSnowglobe(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "snowglobe" || !svGame || e.repeat) return;
      if (e.key === "Escape") exitSnowglobe();
      else if (e.key >= "1" && e.key <= "7") { e.preventDefault(); svGame.tapCottage(Number(e.key) - 1); }
      else if (e.key === "s" || e.key === "S") { e.preventDefault(); svGame.shake(); }
      else if (e.key === " " || e.key === "p" || e.key === "P") { e.preventDefault(); svGame.togglePlay(); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); svGame.nextSong(); }
      else if (e.key === "t" || e.key === "T") { e.preventDefault(); svGame.setHarmMode("triad"); }
      else if (e.key === "j" || e.key === "J") { e.preventDefault(); svGame.setHarmMode("jazz"); }
      else if (e.key === "c" || e.key === "C") { e.preventDefault(); svGame.setHarmMode("choir"); }
    });
  })();

  /* ---------- Coral Chorus (29th mode) ----------
     Sunlit underwater coral reef songs with BOTH melody AND warm multi-note harmony chords using ONLY
     jj's real C4..B4 recordings (js/coralchorus.js draws the reef, Lulu the seahorse, melody pearls,
     and giant singing clams). Melody voices and harmony chord voices are tracked separately through a
     shared DynamicsCompressorNode so chords never cut the melody and melody never cuts a sustaining chord. */
  let ccRunning = false;
  let ccGame = null;
  let ccBus = null;
  let ccMelV = [];
  let ccChdV = [];
  let ccLog = [];

  function ccOut() {
    if (ccBus && ccBus.context === audioCtx) return ccBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      ccBus = comp;
    } catch (e) { ccBus = masterGain; }
    return ccBus;
  }
  function ccFadeList(list, t) {
    list.forEach((v) => {
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + 0.06);
        v.src.stop(t + 0.08);
      } catch (e) { /* already stopped */ }
    });
  }
  function ccStopAll() {
    if (!audioCtx) { ccMelV = []; ccChdV = []; return; }
    const t = audioCtx.currentTime;
    ccFadeList(ccMelV, t); ccMelV = [];
    ccFadeList(ccChdV, t); ccChdV = [];
  }
  function ccStartVoice(id, when, vol, bucket) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vol, when + 0.008);
      src.connect(gain);
      gain.connect(ccOut());
      const v = { src, gain, id, t: when };
      src.onended = () => {
        if (bucket === "mel") ccMelV = ccMelV.filter((x) => x !== v);
        else ccChdV = ccChdV.filter((x) => x !== v);
      };
      src.start(when);
      if (bucket === "mel") ccMelV.push(v);
      else ccChdV.push(v);
      return buf;
    } catch (e) { return null; }
  }
  function ccOnMelody(deg, beatIdx, kind) {
    if (!ccRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    ccFadeList(ccMelV, when); ccMelV = [];
    const id = FF_NOTES[deg];
    const b = ccStartVoice(id, when, 0.94, "mel");
    if (b) beat.duck(Math.min(720, b.duration * 420));
    ccLog.push({ type: kind || "tap", id, beat: beatIdx, at: +when.toFixed(4) });
    if (ccLog.length > 300) ccLog.splice(0, 150);
  }
  function ccOnHarmony(degs, chKey, beatIdx) {
    if (!ccRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    ccFadeList(ccChdV, when); ccChdV = [];
    const perVol = degs.length > 3 ? 0.36 : 0.42;
    const ids = degs.map((d) => FF_NOTES[d]);
    let dur = 0;
    ids.forEach((id) => {
      const b = ccStartVoice(id, when, perVol, "chd");
      if (b) dur = Math.max(dur, b.duration);
    });
    if (dur) beat.duck(Math.min(900, dur * 500));
    ccLog.push({ type: "harmony", chord: chKey, notes: ids, beat: beatIdx, at: +when.toFixed(4) });
    if (ccLog.length > 300) ccLog.splice(0, 150);
  }
  function ccOnFinale(songId) {
    ccLog.push({ type: "finale", songId });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.12);
    } catch (e) { /* ignore */ }
  }
  async function startCoral() {
    if (!window.CoralChorus) { console.error("Coral Chorus missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ccLog = [];
    ccStopAll();
    ffStopAll();
    ccRunning = true;
    showScreen("coral");
    if (!ccGame) ccGame = window.CoralChorus.create($("cc-canvas"), {
      onMelody: ccOnMelody,
      onHarmony: ccOnHarmony,
      onFinale: ccOnFinale,
      onStop: ccStopAll,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    ccGame.start();
    ccGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitCoral() {
    if (!ccRunning) return;
    guardMenuClicks();
    ccRunning = false;
    ffT0 = null;
    ccStopAll();
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (ccGame) ccGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireCoral() {
    $("mode-coral").addEventListener("click", () => startCoral());
    const cv = $("cc-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!ccRunning || !ccGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      ccGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    const onResize = () => {
      if (!ccRunning || !ccGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (ccRunning) ccGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("coral-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitCoral(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "coral" || !ccGame || e.repeat) return;
      if (e.key === "Escape") exitCoral();
      else if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); ccGame.advance(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); ccGame.bloom(); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); ccGame.nextSong(); }
    });
  })();

  /* ---------- Quilt Coaster (28th mode) ----------
     A first-person roller-coaster ride over a patchwork quilt (js/quiltcoaster.js draws it in 3D and times it from the shared
     96 BPM grid; the grid clock starts with js/beat.js). Every bar the track splits: left = down to the friend one note lower,
     right = up to the friend one note higher. A tap sings the chosen friend at once (jj's recording, audio/C4..B4, cuts the old
     note); riding through the friend's tunnel gate sings it again exactly on the downbeat, so the steered route is the tune.
     Top of the hill (7): cheer from audio/cheers/, "Wheee!" (kid voice from audio/donkey/), then the big drop sings 7..1 on the
     beat. Reuses the Firefly playback helpers. */
  let qcRunning = false;
  let qcGame = null;
  function qcOnSing(deg, beatIdx) {
    if (!qcRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    let when = beatIdx == null ? now + 0.005 : ffT0 + beatIdx * FF_STEP;
    if (when < now + 0.005) when = now + 0.005;
    const b = ffStart(FF_NOTES[deg], when, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    ffLog.push({ type: beatIdx == null ? "tap" : "ride", id: FF_NOTES[deg], beat: beatIdx, at: +when.toFixed(4) });
    if (ffLog.length > 300) ffLog.splice(0, 150);
  }
  function qcOnFinale() {
    ffLog.push({ type: "finale" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.4);
    } catch (e) { /* ignore */ }
  }
  function qcOnSay(key) {
    if (!qcRunning) return;
    ffLog.push({ type: "say", key });
    dgSay(key);
  }
  async function startCoaster() {
    if (!window.QuiltCoaster) { console.error("Quilt Coaster missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([Promise.all([lpVoiceLoad, dgLoadVoices()]), new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ffLog = [];
    ffStopAll();
    qcRunning = true;
    showScreen("coaster");
    if (!qcGame) qcGame = window.QuiltCoaster.create($("qc-canvas"), {
      onSing: qcOnSing, onFinale: qcOnFinale, onSay: qcOnSay,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    qcGame.start();
    qcGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitCoaster() {
    if (!qcRunning) return;
    guardMenuClicks();
    qcRunning = false;
    ffT0 = null;
    ffStopAll();
    dgStopVoice();
    leaveBeat(false);
    stopSound();
    if (qcGame) qcGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireCoaster() {
    $("mode-coaster").addEventListener("click", () => startCoaster());
    const cv = $("qc-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!qcRunning || !qcGame) return;
      e.preventDefault();
      resumeCtx();
      const r = cv.getBoundingClientRect();
      qcGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    let rsz = 0;
    const onResize = () => {
      if (!qcRunning || !qcGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (qcRunning) qcGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("coaster-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitCoaster(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "coaster" || !qcGame || e.repeat) return;
      if (e.key === "Escape") exitCoaster();
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") qcGame.pick(0);
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") qcGame.pick(1);
    });
  })();

  /* ---------- Swing Lights (25th mode) ----------
     A pendulum wave (js/swinglights.js draws and times it from the shared 96 BPM audio clock). Seven crystals (jj's recordings
     audio/C4..B4): each time one swings through the bottom it sings, snapped to the next eighth of the groove; tapping one sings it at
     once and sets it swinging. All seven sung within a while: cheer from audio/cheers/. Reuses the Firefly playback helpers. */
  let sgRunning = false;
  let sgGame = null;
  function sgOnSing(deg, quant) {
    if (!sgRunning || !audioCtx || ffT0 == null) return;
    const now = audioCtx.currentTime;
    const half = FF_STEP / 2;
    const when = quant ? ffT0 + Math.ceil((now + 0.02 - ffT0) / half) * half : now + 0.005;
    const b = ffStart(FF_NOTES[deg], when, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    ffLog.push({ type: quant ? "swing" : "tap", id: FF_NOTES[deg], at: +when.toFixed(4) });
    if (ffLog.length > 300) ffLog.splice(0, 150);
  }
  function sgOnFinale() {
    ffLog.push({ type: "finale" });
    const keys = Object.keys(lpVoices);
    if (!keys.length || !audioCtx) return;
    const buf = lpVoices[keys[Math.floor(Math.random() * keys.length)]];
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      ffCheer = src;
      src.start(audioCtx.currentTime + 0.5);
    } catch (e) { /* ignore */ }
  }
  async function startSwing() {
    if (!window.SwingLights) { console.error("Swing Lights missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    ffLog = [];
    ffStopAll();
    sgRunning = true;
    showScreen("swing");
    if (!sgGame) sgGame = window.SwingLights.create($("sg-canvas"), {
      onSing: sgOnSing, onFinale: sgOnFinale,
      clock: () => (audioCtx && ffT0 != null ? { t0: ffT0, step: FF_STEP, now: audioCtx.currentTime } : null)
    });
    sgGame.start();
    sgGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    ffT0 = audioCtx.currentTime + 0.08;
  }
  function exitSwing() {
    if (!sgRunning) return;
    guardMenuClicks();
    sgRunning = false;
    ffT0 = null;
    ffStopAll();
    leaveBeat(false);
    stopSound();
    if (sgGame) sgGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }
  (function wireSwing() {
    $("mode-swing").addEventListener("click", () => startSwing());
    const cv = $("sg-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!sgRunning || !sgGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      sgGame.down(e.clientX - r.left, e.clientY - r.top);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!sgRunning || !sgGame) return;
      const r = cv.getBoundingClientRect();
      sgGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { if (sgGame) sgGame.up(); }));
    let rsz = 0;
    const onResize = () => {
      if (!sgRunning || !sgGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (sgRunning) sgGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("swing-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitSwing(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "swing" || !sgGame || e.repeat) return;
      if (e.key === "Escape") exitSwing();
    });
  })();

  /* ---------- Little Planet Parade (22nd mode) ----------
     A tiny rollable planet (js/planetparade.js draws it). Roly always stands at the front; touching anywhere rolls the
     planet under his feet. Walk up to a sleeping Moonling (or tap it) and it wakes, sings its note (jj's recording, audio/C4..B4,
     started at once on the audio clock) and joins the conga line. Tap Roly: the line parades the child's own tune, one friend per
     beat on the shared 96 BPM grid (the grid clock starts with js/beat.js). All seven found: they sing the scale together, cheers
     from audio/cheers/, and a new planet rolls in. */
  const PN_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  const PN_STEP = 60 / 96;
  let pnRunning = false;
  let pnGame = null;
  let pnT0 = null;
  let pnSrcs = [];
  let pnPrev = null;
  let pnLog = [];
  let pnCheer = null;

  function pnFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  function pnStart(id, when, vol) {
    const buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      if (pnPrev) pnFade(pnPrev, when);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(lpOut());
      const v = { src, gain, id, t: when };
      src.onended = () => { pnSrcs = pnSrcs.filter((x) => x !== v); };
      src.start(when);
      pnSrcs.push(v);
      pnPrev = v;
      return buf;
    } catch (e) { return null; }
  }
  function pnStopAll() {
    if (!audioCtx) { pnSrcs = []; pnPrev = null; return; }
    const t = audioCtx.currentTime;
    pnSrcs.forEach((v) => pnFade(v, t));
    pnSrcs = []; pnPrev = null;
  }
  function pnNow(deg, type) {
    if (!pnRunning || !audioCtx) return;
    pnStopAll();
    const t = audioCtx.currentTime + 0.005;
    const b = pnStart(PN_NOTES[deg], t, 0.95);
    if (b) beat.duck(Math.min(700, b.duration * 400));
    pnLog.push({ type, id: PN_NOTES[deg], at: +t.toFixed(4) });
    if (pnLog.length > 200) pnLog.splice(0, 100);
  }
  /* the next point on the shared beat grid, in audio time */
  function pnGrid() {
    const now = audioCtx.currentTime + 0.12;
    if (pnT0 == null) return now;
    return pnT0 + Math.ceil((now - pnT0) / PN_STEP) * PN_STEP;
  }
  function pnSchedule(degs, type) {
    if (!pnRunning || !audioCtx) return 0;
    pnStopAll();
    const w = pnGrid();
    degs.forEach((d, i) => {
      const t = w + i * PN_STEP;
      pnStart(PN_NOTES[d], t, 0.92);
      pnLog.push({ type, id: PN_NOTES[d], at: +t.toFixed(4) });
    });
    return w - audioCtx.currentTime;
  }
  function pnSayCheer() {
    const k = LP_CHEERS[Math.floor(Math.random() * LP_CHEERS.length)];
    const buf = lpVoices[k];
    if (!buf || !audioCtx) return;
    try {
      if (pnCheer) { try { pnCheer.stop(); } catch (e) { /* ignore */ } }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = CHEER_GAIN;
      src.connect(gain); gain.connect(masterGain);
      pnCheer = src;
      src.start(audioCtx.currentTime + 0.1);
    } catch (e) { /* ignore */ }
  }
  function pnOnFinale(order) {
    const d = pnSchedule(order, "finale");
    if (audioCtx) {
      const k = "hooray";
      const buf = lpVoices[k] || lpVoices.yay;
      if (buf) {
        try {
          const src = audioCtx.createBufferSource();
          src.buffer = buf;
          const gain = audioCtx.createGain();
          gain.gain.value = CHEER_GAIN;
          src.connect(gain); gain.connect(masterGain);
          pnCheer = src;
          src.start(audioCtx.currentTime + d + 7 * PN_STEP + 0.2);
        } catch (e) { /* ignore */ }
      }
    }
    return d;
  }

  async function startPlanet() {
    if (!window.PlanetParade) { console.error("Little Planet Parade missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await lpEnsure();
      await Promise.race([lpVoiceLoad, new Promise((r) => setTimeout(r, 2000))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    pnLog = [];
    pnStopAll();
    pnRunning = true;
    showScreen("planet");
    if (!pnGame) pnGame = window.PlanetParade.create($("pn-canvas"), {
      onFound: (deg) => pnNow(deg, "found"),
      onSing: (deg) => pnNow(deg, "sing"),
      onParade: (degs) => pnSchedule(degs, "parade"),
      onFinale: (order) => pnOnFinale(order),
      onNewPlanet: (n) => pnLog.push({ type: "planet", n })
    });
    pnGame.start();
    pnGame.reset();
    startBeat(BEAT_PLAY);
    resumeCtx();
    pnT0 = audioCtx.currentTime + 0.08;
  }

  function exitPlanet() {
    if (!pnRunning) return;
    guardMenuClicks();
    pnRunning = false;
    pnT0 = null;
    pnStopAll();
    leaveBeat(false);
    stopSound();
    if (pnGame) pnGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wirePlanet() {
    $("mode-planet").addEventListener("click", () => startPlanet());
    const cv = $("pn-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!pnRunning || !pnGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = cv.getBoundingClientRect();
      pnGame.down(e.clientX - r.left, e.clientY - r.top);
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) { /* ignore */ }
    });
    cv.addEventListener("pointermove", (e) => {
      if (!pnRunning || !pnGame) return;
      const r = cv.getBoundingClientRect();
      pnGame.move(e.clientX - r.left, e.clientY - r.top);
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { if (pnGame) pnGame.up(); }));
    let rsz = 0;
    const onResize = () => {
      if (!pnRunning || !pnGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (pnRunning) pnGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("planet-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitPlanet(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "planet" || !pnGame || e.repeat) return;
      if (e.key === "Escape") exitPlanet();
    });
  })();

  /* ---------- Jazz Music Box (21st mode) ----------
     A music box that plays real jazz standards, and the child draws on its paper roll (js/jazzbox-data.js has the eight
     songs, js/jazzbox.js draws the box and decides what each touch means). Pick a disc on the shelf: the box starts a loop on
     the shared 96 BPM beat (the loop clock starts together with js/beat.js) and plays the song's chords, struck low to high
     like a music-box comp, together with the tune. v7y (jj: every mode that has songs has both melody and chords): all eight songs
     now have their melody, and the melody always plays (the old tune on/off button is gone). Drawing: the height of the finger picks one of the notes of the
     chord that is sounding (the glowing rows), every touch and every row crossing sings that note at once, and the box
     remembers the notes and plays them back on the next lap, in the same place in the song. Every sound is one of jj's
     recordings (audio/C4..B4 with the black keys) started on the audio clock; the spoken lines are kid-voiced clips in
     audio/jbox/, the cheers are the shared audio/cheers/ clips. */
  const JB_LINES = ["pick-a-song", "draw-the-music", "so-pretty"];
  const JB_CHEERS = ["hooray", "bravo", "wonderful", "yay", "hurrah", "well-done"];
  const JB_IDS = ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"];
  const JB_STEP = 60 / 96;
  const JB_BEAT = { level: 0.15, duck: 0.07 };
  const JB_ECHO_MAX = 44;
  let jbRunning = false;
  let jbGame = null;
  let jbT0 = null;
  let jbCursor = 0;
  let jbTimer = 0;
  let jbSong = -1;
  let jbTune = true;
  let jbSrcs = [];
  let jbBus = null;
  let jbEcho = [];
  let jbLog = [];
  let jbKid = {};
  let jbVoice = null;
  const jbVoices = {};
  let jbVoiceLoad = null;
  let jbSaid = [];
  let jbCount = 0;
  let jbPraised = false;
  let jbCheered = false;
  let jbLastCheer = "";
  let jbTimers = [];

  function jbLater(ms, fn) {
    const id = setTimeout(() => { jbTimers = jbTimers.filter((x) => x !== id); fn(); }, ms);
    jbTimers.push(id);
    return id;
  }
  function jbClearTimers() { jbTimers.forEach(clearTimeout); jbTimers = []; }
  function jbStopVoice() {
    if (!jbVoice || !audioCtx) { jbVoice = null; return; }
    const { src, gain } = jbVoice;
    jbVoice = null;
    try { src.onended = null; } catch (e) { /* ignore */ }
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }
  function jbSay(key) {
    const buf = jbVoices[key];
    if (!buf || !audioCtx) return 0;
    jbStopVoice();
    jbSaid.push(key);
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = JB_CHEERS.indexOf(key) >= 0 ? CHEER_GAIN : 0.9;
      src.connect(gain);
      gain.connect(masterGain);
      jbVoice = { src, gain, key };
      src.onended = () => { if (jbVoice && jbVoice.src === src) jbVoice = null; };
      src.start(0);
      return Math.round(buf.duration * 1000);
    } catch (e) { return 0; }
  }
  function jbCheer() {
    const pool = JB_CHEERS.filter((k) => k !== jbLastCheer);
    jbLastCheer = pool[Math.floor(Math.random() * pool.length)];
    jbSay(jbLastCheer);
  }
  function jbLoadVoices() {
    if (jbVoiceLoad) return jbVoiceLoad;
    jbVoiceLoad = Promise.all(JB_LINES.map(async (k) => {
      try { jbVoices[k] = await decodeFromUrls(["audio/jbox/" + k + ".m4a", "audio/jbox/" + k + ".mp3"]); } catch (e) { /* the box still plays */ }
    }).concat(JB_CHEERS.map(async (k) => {
      try { jbVoices[k] = await decodeFromUrls(["audio/cheers/" + k + ".m4a", "audio/cheers/" + k + ".mp3"]); } catch (e) { /* ignore */ }
    })));
    return jbVoiceLoad;
  }
  async function jbEnsureNotes() {
    await Promise.all(JB_IDS.map(async (id) => {
      if (buffers[id]) return;
      buffers[id] = await decodeFromUrls(["audio/" + id + ".m4a", "audio/" + id + ".mp3"]);
    }));
  }
  function jbOut() {
    if (jbBus && jbBus.context === audioCtx) return jbBus;
    try {
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.25;
      comp.connect(masterGain);
      jbBus = comp;
    } catch (e) { jbBus = masterGain; }
    return jbBus;
  }
  function jbFade(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
      v.src.stop(t + 0.07);
    } catch (e) { /* already stopped */ }
  }
  /* one of jj's recordings at an exact audio-clock time; stopAt (optional) fades it out there */
  function jbTone(m, when, vol, stopAt, kind) {
    const id = JB_IDS[m - 60], buf = buffers[id];
    if (!buf || !audioCtx) return null;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const gain = audioCtx.createGain();
      gain.gain.value = vol;
      if (stopAt && stopAt > when + 0.08) { gain.gain.setValueAtTime(vol, stopAt - 0.05); gain.gain.linearRampToValueAtTime(0, stopAt); }
      src.connect(gain);
      gain.connect(jbOut());
      const v = { src, gain, id, m, t: when, kind: kind || "c" };
      src.onended = () => { jbSrcs = jbSrcs.filter((x) => x !== v); };
      src.start(when);
      if (stopAt && stopAt > when + 0.08) src.stop(stopAt + 0.02);
      jbSrcs.push(v);
      return v;
    } catch (e) { return null; }
  }
  function jbStopAll() {
    jbStopVoice();
    if (!audioCtx) { jbSrcs = []; jbKid = {}; return; }
    const t = audioCtx.currentTime;
    jbSrcs.forEach((v) => jbFade(v, t));
    jbSrcs = []; jbKid = {};
  }
  function jbPos() {
    if (!audioCtx || jbT0 == null || jbSong < 0) return 0;
    const len = window.JBOX_SONGS[jbSong].len;
    const b = (audioCtx.currentTime - jbT0) / JB_STEP;
    return ((b % len) + len) % len;
  }
  /* look ahead 0.2 s and put the chords, the tune and the child's remembered notes on the audio clock */
  function jbTick() {
    if (!jbRunning || !audioCtx || jbT0 == null || jbSong < 0) return;
    if (audioCtx.state !== "running") return;
    const song = window.JBOX_SONGS[jbSong], len = song.len, ev = window.JazzBox.events(jbSong);
    const nowB = (audioCtx.currentTime - jbT0) / JB_STEP;
    const horizon = (audioCtx.currentTime + 0.2 - jbT0) / JB_STEP;
    if (jbCursor < nowB - 0.4) jbCursor = Math.max(0, nowB);
    for (let lap = Math.floor(jbCursor / len); lap <= Math.floor(horizon / len); lap++) {
      for (let j = 0; j < ev.length; j++) {
        const e = ev[j], tb = e.b + lap * len;
        if (tb < jbCursor || tb >= horizon) continue;
        if (e.kind === "m" && !jbTune) continue;
        const when = jbT0 + tb * JB_STEP, stopAt = jbT0 + (e.end + lap * len) * JB_STEP;
        jbTone(e.m, when, e.v, stopAt, e.kind);
        if (e.kind === "m") jbLog.push({ type: "tune", m: e.m, at: +when.toFixed(3) });
      }
      for (let j = 0; j < jbEcho.length; j++) {
        const q = jbEcho[j], tb = q.b + lap * len;
        if (tb < jbCursor || tb >= horizon) continue;
        const when = jbT0 + tb * JB_STEP;
        jbTone(q.m, when, 0.6, when + 0.9, "echo");
        jbLog.push({ type: "echo", m: q.m, at: +when.toFixed(3) });
      }
    }
    jbCursor = horizon;
    if (jbLog.length > 400) jbLog.splice(0, 200);
  }
  /* a finger drew a note: it sings now, and the box remembers where in the song it was */
  function jbOnNote(m, info) {
    if (!jbRunning || !audioCtx || jbSong < 0) return;
    const id = info && info.id != null ? info.id : 0, t = audioCtx.currentTime + 0.004;
    if (jbKid[id]) jbFade(jbKid[id], t);
    const v = jbTone(m, t, 1.0, 0, "kid");
    jbKid[id] = v;
    if (v) beat.duck(Math.min(700, buffers[v.id].duration * 380));
    const pos = jbPos();
    const dup = jbEcho.some((q) => q.m === m && Math.abs(q.b - pos) < 0.12);
    if (!dup && jbT0 != null) {
      jbEcho.push({ b: +pos.toFixed(3), m });
      if (jbEcho.length > JB_ECHO_MAX) jbEcho.shift();
    }
    jbLog.push({ type: "kid", m, id: JB_IDS[m - 60], pos: +pos.toFixed(2), at: +t.toFixed(3) });
    jbCount += 1;
    if (jbCount === 14 && !jbPraised) { jbPraised = true; jbLater(500, () => { if (jbRunning) jbSay("so-pretty"); }); }
    if (jbCount === 45 && !jbCheered) { jbCheered = true; jbLater(500, () => { if (jbRunning) jbCheer(); }); }
  }
  function jbOnPick(k, hasTune) {
    if (!jbRunning || !audioCtx) return;
    jbStopAll();
    jbClearTimers();
    jbSong = k; jbTune = true; /* v7y */ jbEcho = []; jbCount = 0; jbPraised = false; jbCheered = false; jbCursor = 0;
    jbLog.push({ type: "pick", song: window.JBOX_SONGS[k].id });
    resumeCtx();
    if (beat.isOn()) beat.stop(true);
    startBeat(JB_BEAT);
    jbT0 = audioCtx.currentTime + 0.08;
    clearInterval(jbTimer);
    jbTimer = setInterval(jbTick, 25);
    jbTick();
    jbLater(900, () => { if (jbRunning && jbSong === k && jbCount === 0) jbSay("draw-the-music"); });
  }
  function jbOnPause() {
    // Stop: silence the music box and hold it where it is
    jbStopAll();
    clearInterval(jbTimer); jbTimer = 0;
    jbLog.push({ type: "pause" });
  }
  function jbOnReplay(k) {
    // Play: the chosen song starts again from its beginning
    if (!jbRunning || !audioCtx) return;
    jbStopAll();
    jbSong = k; jbCursor = 0;
    jbLog.push({ type: "replay", song: window.JBOX_SONGS[k].id });
    resumeCtx();
    jbT0 = audioCtx.currentTime + 0.08;
    clearInterval(jbTimer);
    jbTimer = setInterval(jbTick, 25);
    jbTick();
  }
  function jbOnShelf() {
    jbStopAll();
    jbClearTimers();
    clearInterval(jbTimer); jbTimer = 0; jbT0 = null; jbSong = -1; jbEcho = [];
    leaveBeat(false);
    jbLater(300, () => { if (jbRunning) jbSay("pick-a-song"); });
  }
  function jbOnTune(on) {
    jbTune = true; /* v7y: melody always stays on */
    if (!jbTune && audioCtx) {
      const t = audioCtx.currentTime;
      jbSrcs.filter((v) => v.kind === "m").forEach((v) => jbFade(v, t));
    }
  }
  function jbOnClear() {
    jbEcho = [];
    jbCount = 0;
    jbLog.push({ type: "clear" });
  }

  async function startJbox() {
    if (!window.JazzBox || !window.JBOX_SONGS) { console.error("Jazz Music Box missing"); return; }
    const picks = document.querySelectorAll(".mode-card");
    picks.forEach((el) => { el.disabled = true; });
    try {
      await unlockAudio();
      await loadAllAudio();
      await jbEnsureNotes();
      await Promise.race([jbLoadVoices(), new Promise((r) => setTimeout(r, 2500))]);
    } catch (err) {
      picks.forEach((el) => { el.disabled = false; });
      console.error(err);
      return;
    }
    picks.forEach((el) => { el.disabled = false; });
    beginAction();
    findBusy = false;
    targetId = null;
    clearPlaying();
    clearCardTimers();
    jbLog = []; jbSaid = []; jbEcho = []; jbSong = -1; jbT0 = null; jbCount = 0;
    jbStopAll();
    jbRunning = true;
    showScreen("jbox");
    if (!jbGame) jbGame = window.JazzBox.create($("jb-canvas"), {
      onPick: jbOnPick, onShelf: jbOnShelf, onPause: jbOnPause, onReplay: jbOnReplay, onTune: jbOnTune, onClear: jbOnClear, onNote: jbOnNote,
      echo: () => jbEcho,
      clock: () => (audioCtx && jbT0 != null ? { t0: jbT0, beat: JB_STEP, now: audioCtx.currentTime } : null)
    });
    jbGame.reset();
    jbGame.start();
    resumeCtx();
    jbLater(500, () => { if (jbRunning && jbSong < 0) jbSay("pick-a-song"); });
  }

  function exitJbox() {
    if (!jbRunning) return;
    guardMenuClicks();
    jbRunning = false;
    clearInterval(jbTimer); jbTimer = 0; jbT0 = null; jbSong = -1;
    jbClearTimers();
    jbStopAll();
    leaveBeat(false);
    stopSound();
    if (jbGame) jbGame.stop();
    beginAction();
    updatePicker();
    fillStartStats();
    showScreen("start");
  }

  (function wireJbox() {
    $("mode-jbox").addEventListener("click", () => startJbox());
    const cv = $("jb-canvas");
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => {
      if (!jbRunning || !jbGame) return;
      e.preventDefault();
      resumeCtx();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const [x, y] = pt(e);
      jbGame.down(e.pointerId, x, y);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!jbRunning || !jbGame) return;
      e.preventDefault();
      const [x, y] = pt(e);
      jbGame.move(e.pointerId, x, y);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => cv.addEventListener(t, (e) => { if (jbGame) jbGame.up(e.pointerId); }));
    let rsz = 0;
    const onResize = () => {
      if (!jbRunning || !jbGame) return;
      clearTimeout(rsz);
      rsz = setTimeout(() => { if (jbRunning) jbGame.resize(); }, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const btn = $("jbox-exit");
    let holdTimer = 0;
    const cancel = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      btn.classList.remove("holding");
    };
    const begin = (e) => {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown" && e.repeat) return;
      cancel();
      btn.classList.add("holding");
      holdTimer = setTimeout(() => { holdTimer = 0; btn.classList.remove("holding"); exitJbox(); }, testMode ? 30 : EXIT_HOLD_MS);
    };
    btn.addEventListener("pointerdown", (e) => { e.stopPropagation(); begin(e); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => btn.addEventListener(t, cancel));
    btn.addEventListener("keydown", begin);
    btn.addEventListener("keyup", cancel);
    btn.addEventListener("blur", cancel);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("keydown", (e) => {
      if (currentScreen !== "jbox" || !jbGame || e.repeat) return;
      if (e.key === "Escape") exitJbox();
    });
  })();

  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("dblclick", (e) => e.preventDefault());

  /* v9m: stop iPhone Safari double-tap-to-zoom.
     Recent iOS builds can still zoom on two quick taps even with
     touch-action: manipulation, and with touch-action: none (many game
     screens) the zoom can get stuck and persist across the menu and reloads.
     Cancelling the second touchend of a quick same-spot double tap stops the
     zoom. Taps on different spots keep their click, so fast play is unaffected.
     pointerdown/pointerup still fire, so double-tap skip-ahead keeps working. */
  (() => {
    let lastEnd = 0;
    let lastX = 0;
    let lastY = 0;
    document.addEventListener("touchend", (e) => {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      if (e.touches && e.touches.length > 0) return;
      const t = e.changedTouches[0];
      const now = Date.now();
      const dt = now - lastEnd;
      const near = Math.hypot(t.clientX - lastX, t.clientY - lastY) <= 48;
      if (lastEnd && dt > 0 && dt <= 350 && near && e.cancelable) {
        e.preventDefault();
      }
      lastEnd = now;
      lastX = t.clientX;
      lastY = t.clientY;
    }, { capture: true, passive: false });
  })();
  document.addEventListener("contextmenu", (e) => e.preventDefault());

  function previewRow(ids) {
    return ids.map((id) => {
      const n = NOTE_BY_ID[id];
      return n && n.image ? `<img src="${n.image}" alt="">` : "";
    }).join("");
  }

  function updatePicker() {
    document.querySelectorAll(".mode-card").forEach((el) => {
      el.classList.toggle("selected", el.getAttribute("data-mode") === state.mode);
    });
  }

  /* Boot */
  $("start-friends").innerHTML =
    '<div class="logo-bubble">' + friendArt(NOTE_BY_ID.C4) + "</div>" +
    '<div class="logo-bubble">' + friendArt(NOTE_BY_ID.G4) + "</div>";
  $("preview-naturals").innerHTML = previewRow(MODE_NOTES.naturals);
  $("preview-chromatic").innerHTML = previewRow(MODE_NOTES.chromatic);
  $("preview-cards").innerHTML = previewRow(["C4", "E4", "G4"]);
  $("preview-party").innerHTML = previewRow(["F4", "A4", "D4"]);
  if (window.GlowArt) {
    $("preview-glow").innerHTML = window.GlowArt.ORDER.map((id) => '<span class="gl-mini">' + window.GlowArt.svg(id).replace("gl-svg", "gl-svg gl-static") + "</span>").join("");
  }
  if (window.AnimeArt) {
    $("preview-anime").innerHTML = window.AnimeArt.ORDER.map((id) => '<span class="an-mini">' + window.AnimeArt.svg(id).replace('class="an-svg', 'class="an-svg an-static') + "</span>").join("");
  }
  if (window.PixelQuest) {
    $("preview-pixel").innerHTML = window.PixelQuest.ORDER.map((id, i) => '<span class="px-mini" style="background-position:0 ' + (i * 100 / 6).toFixed(3) + '%"></span>').join("");
  }
  if (window.MusicBox && window.SONG_DATA) {
    $("preview-songs").innerHTML = window.MusicBox.previewSvg(window.SONG_DATA[0], 11, 320, 74);
  }
  if (window.PaintSong) {
    const pv = $("preview-paint");
    const paintPv = () => { try { window.PaintSong.preview(pv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(paintPv);
    window.addEventListener("resize", () => { clearTimeout(paintPv.t); paintPv.t = setTimeout(paintPv, 200); });
  }
  if (window.CometDrop) {
    const cv2 = $("preview-comets");
    const cometPv = () => { try { window.CometDrop.preview(cv2); } catch (e) { /* preview only */ } };
    requestAnimationFrame(cometPv);
    window.addEventListener("resize", () => { clearTimeout(cometPv.t); cometPv.t = setTimeout(cometPv, 200); });
  }
  if (window.JazzClub) {
    const jv = $("preview-jazz");
    const jazzPv = () => { try { window.JazzClub.preview(jv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(jazzPv);
    window.addEventListener("resize", () => { clearTimeout(jazzPv.t); jazzPv.t = setTimeout(jazzPv, 200); });
  }
  if (window.StarWeavers) {
    const sv = $("preview-stars");
    const starsPv = () => { try { window.StarWeavers.preview(sv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(starsPv);
    window.addEventListener("resize", () => { clearTimeout(starsPv.t); starsPv.t = setTimeout(starsPv, 200); });
  }
  if (window.JazzBox) {
    const jv = $("preview-jbox");
    const jboxPv = () => { try { window.JazzBox.preview(jv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(jboxPv);
    window.addEventListener("resize", () => { clearTimeout(jboxPv.t); jboxPv.t = setTimeout(jboxPv, 200); });
  }
  if (window.LilyLoop) {
    const lv = $("preview-lily");
    const lilyPv = () => { try { window.LilyLoop.preview(lv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(lilyPv);
    window.addEventListener("resize", () => { clearTimeout(lilyPv.t); lilyPv.t = setTimeout(lilyPv, 200); });
  }
  if (window.PlanetParade) {
    const pvv = $("preview-planet");
    const planetPv = () => { try { window.PlanetParade.preview(pvv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(planetPv);
    window.addEventListener("resize", () => { clearTimeout(planetPv.t); planetPv.t = setTimeout(planetPv, 200); });
  }
  if (window.FireflyLantern) {
    const fv = $("preview-firefly");
    const fireflyPv = () => { try { window.FireflyLantern.preview(fv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(fireflyPv);
    window.addEventListener("resize", () => { clearTimeout(fireflyPv.t); fireflyPv.t = setTimeout(fireflyPv, 200); });
  }
  if (window.ChalkMarbles) {
    const mv = $("preview-marbles");
    const marblesPv = () => { try { window.ChalkMarbles.preview(mv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(marblesPv);
    window.addEventListener("resize", () => { clearTimeout(marblesPv.t); marblesPv.t = setTimeout(marblesPv, 200); });
  }
  if (window.InkSea) {
    const iv = $("preview-ink");
    const inkPv = () => { try { window.InkSea.preview(iv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(inkPv);
    window.addEventListener("resize", () => { clearTimeout(inkPv.t); inkPv.t = setTimeout(inkPv, 200); });
  }
  if (window.ChooChooChords) {
    const cv = $("preview-choochoo");
    const trPv = () => { try { window.ChooChooChords.preview(cv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(trPv);
    window.addEventListener("resize", () => { clearTimeout(trPv.t); trPv.t = setTimeout(trPv, 200); });
  }
  if (window.KiteFestival) {
    const kv = $("preview-kitefest");
    const kfPv = () => { try { window.KiteFestival.preview(kv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(kfPv);
    window.addEventListener("resize", () => { clearTimeout(kfPv.t); kfPv.t = setTimeout(kfPv, 200); });
  }
  if (window.NutcrackerBallet) {
    const nv = $("preview-nutcracker");
    const nbPv = () => { try { window.NutcrackerBallet.preview(nv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(nbPv);
    window.addEventListener("resize", () => { clearTimeout(nbPv.t); nbPv.t = setTimeout(nbPv, 200); });
  }
  if (window.ClayTower) {
    const ctv = $("preview-claytower");
    const ctPv = () => { try { window.ClayTower.preview(ctv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(ctPv);
    window.addEventListener("resize", () => { clearTimeout(ctPv.t); ctPv.t = setTimeout(ctPv, 200); });
  }
  if (window.RoseWindow) {
    const rwv = $("preview-rosewindow");
    const rwPv = () => { try { window.RoseWindow.preview(rwv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(rwPv);
    window.addEventListener("resize", () => { clearTimeout(rwPv.t); rwPv.t = setTimeout(rwPv, 200); });
  }
  if (window.EchoCavern) {
    const ecv = $("preview-echocavern");
    const ecPv = () => { try { window.EchoCavern.drawPreview(ecv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(ecPv);
    window.addEventListener("resize", () => { clearTimeout(ecPv.t); ecPv.t = setTimeout(ecPv, 200); });
  }
  if (window.LanternVoyage) {
    const lvv = $("preview-lanternvoyage");
    const lvPv = () => { try { window.LanternVoyage.drawPreview(lvv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(lvPv);
    window.addEventListener("resize", () => { clearTimeout(lvPv.t); lvPv.t = setTimeout(lvPv, 200); });
  }
  if (window.MeadowBook) {
    const mbv = $("preview-meadowbook");
    const mbPv = () => { try { window.MeadowBook.drawPreview(mbv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(mbPv);
    window.addEventListener("resize", () => { clearTimeout(mbPv.t); mbPv.t = setTimeout(mbPv, 200); });
  }
  if (window.TinkerGears) {
    const tgv = $("preview-tinkergears");
    const tgPv = () => { try { window.TinkerGears.drawPreview(tgv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(tgPv);
    window.addEventListener("resize", () => { clearTimeout(tgPv.t); tgPv.t = setTimeout(tgPv, 200); });
  }
  if (window.SnowglobeVillage) {
    const sgv = $("preview-snowglobe");
    const sgPv = () => { try { window.SnowglobeVillage.drawPreview(sgv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(sgPv);
    window.addEventListener("resize", () => { clearTimeout(sgPv.t); sgPv.t = setTimeout(sgPv, 200); });
  }
  if (window.StarTrainBook) {
    const stv = $("preview-startrain");
    const stPv = () => { try { window.StarTrainBook.drawPreview(stv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(stPv);
    window.addEventListener("resize", () => { clearTimeout(stPv.t); stPv.t = setTimeout(stPv, 200); });
  }
  if (window.DiscoPawsDance) {
    const dpv = $("preview-danceparty");
    const dpPv = () => { try { window.DiscoPawsDance.drawPreview(dpv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(dpPv);
    window.addEventListener("resize", () => { clearTimeout(dpPv.t); dpPv.t = setTimeout(dpPv, 200); });
  }
  if (window.BubbleBathBand) {
    const bbv = $("preview-bathband");
    const bbPv = () => { try { window.BubbleBathBand.drawPreview(bbv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(bbPv);
    window.addEventListener("resize", () => { clearTimeout(bbPv.t); bbPv.t = setTimeout(bbPv, 200); });
  }
  if (window.BabyDinoDuet) {
    const ddv = $("preview-dinoduet");
    const ddPv = () => { try { window.BabyDinoDuet.drawPreview(ddv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(ddPv);
    window.addEventListener("resize", () => { clearTimeout(ddPv.t); ddPv.t = setTimeout(ddPv, 200); });
  }
  if (window.PeekABooToybox) {
    const tbv = $("preview-toybox");
    const tbPv = () => { try { window.PeekABooToybox.drawPreview(tbv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(tbPv);
    window.addEventListener("resize", () => { clearTimeout(tbPv.t); tbPv.t = setTimeout(tbPv, 200); });
  }
  if (window.MirrorLake) {
    const slv = $("preview-swanlake");
    const slPv = () => { try { window.MirrorLake.preview(slv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(slPv);
    window.addEventListener("resize", () => { clearTimeout(slPv.t); slPv.t = setTimeout(slPv, 200); });
  }
  if (window.CoralChorus) {
    const cv = $("preview-coral");
    const coralPv = () => { try { window.CoralChorus.preview(cv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(coralPv);
    window.addEventListener("resize", () => { clearTimeout(coralPv.t); coralPv.t = setTimeout(coralPv, 200); });
  }
  if (window.QuiltCoaster) {
    const qv = $("preview-coaster");
    const qcPv = () => { try { window.QuiltCoaster.preview(qv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(qcPv);
    window.addEventListener("resize", () => { clearTimeout(qcPv.t); qcPv.t = setTimeout(qcPv, 200); });
  }
  if (window.TippyDominoes) {
    const dv = $("preview-dominoes");
    const dzPv = () => { try { window.TippyDominoes.preview(dv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(dzPv);
    window.addEventListener("resize", () => { clearTimeout(dzPv.t); dzPv.t = setTimeout(dzPv, 200); });
  }
  if (window.SwingLights) {
    const sv = $("preview-swing");
    const swingPv = () => { try { window.SwingLights.preview(sv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(swingPv);
    window.addEventListener("resize", () => { clearTimeout(swingPv.t); swingPv.t = setTimeout(swingPv, 200); });
  }
  if (window.TwinEggs) {
    const tv = $("preview-twins");
    const twinsPv = () => { try { window.TwinEggs.preview(tv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(twinsPv);
    window.addEventListener("resize", () => { clearTimeout(twinsPv.t); twinsPv.t = setTimeout(twinsPv, 200); });
  }
  if (window.SundaeChords) {
    const sv = $("preview-sundae");
    const sundaePv = () => { try { window.SundaeChords.preview(sv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(sundaePv);
    window.addEventListener("resize", () => { clearTimeout(sundaePv.t); sundaePv.t = setTimeout(sundaePv, 200); });
  }
  if (window.GlassChoir) {
    const gv = $("preview-glass");
    const glassPv = () => { try { window.GlassChoir.preview(gv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(glassPv);
    window.addEventListener("resize", () => { clearTimeout(glassPv.t); glassPv.t = setTimeout(glassPv, 200); });
  }
  if (window.DonkeyGo) {
    const dv = $("preview-donkey");
    const donkeyPv = () => { try { window.DonkeyGo.preview(dv); } catch (e) { /* preview only */ } };
    requestAnimationFrame(donkeyPv);
    window.addEventListener("resize", () => { clearTimeout(donkeyPv.t); donkeyPv.t = setTimeout(donkeyPv, 200); });
  }
  if (window.MovieArt) {
    $("preview-movie").innerHTML = window.MovieArt.ORDER.map((id) => '<span class="mv-mini">' + window.MovieArt.hero(window.MovieArt.PALS[id].hero) + "</span>").join("");
  }
  if (window.BookArt) {
    $("preview-book").innerHTML = window.BookArt.ORDER.map((id) => '<span class="bk-mini">' + window.BookArt.svg(id).replace('class="bk-svg', 'class="bk-svg bk-static') + "</span>").join("");
  }
  if (window.PalsArt) {
    $("preview-pals").innerHTML = window.PalsArt.ORDER.map((id) => '<span class="pal-mini">' + window.PalsArt.svg(id) + "</span>").join("");
  }
  updatePicker();
  fillStartStats();

  const params = new URLSearchParams(location.search);
  testMode = params.get("test") === "1";

  if ("serviceWorker" in navigator && !testMode) {
    let refreshing = false;
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (refreshing) return;
        refreshing = true;
        location.reload();
      });
    }
    const registerSw = () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
        .then((reg) => { try { reg.update(); } catch (e) { /* ignore */ } })
        .catch(() => {});
    };
    if (document.readyState === "complete") registerSw();
    else window.addEventListener("load", registerSw);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        navigator.serviceWorker.getRegistration().then((reg) => { if (reg) reg.update(); }).catch(() => {});
      }
    });
  }

  window.__pf = {
    getState: () => JSON.parse(JSON.stringify(state)),
    getTarget: () => targetId,
    getScreen: () => currentScreen,
    buffers: () => Object.keys(buffers),
    isBusy: () => !!findBusy,
    isCelebrating: () => !!document.querySelector(".friend.yes"),
    startGame: (mode) => startGame(mode),
    startCards: () => startCards(),
    exitCards: () => exitCards(),
    startParty: () => startParty(),
    exitParty: () => exitParty(),
    partyState: () => ({ running: partyRunning, ids: partyFriends.filter((f) => !f.dead).map((f) => f.id), pops: partyPops, meter: partyMeter, hint: partyHintFriend ? partyHintFriend.id : null }),
    partyTap: (x, y) => partyPointer(x, y),
    partyHint: () => partyHint(),
    startPals: () => startPals(),
    exitPals: () => exitPals(),
    palState: () => ({ running: palsRunning, id: palId, count: palCount, finale: palFinaleOn, tapped: !!(palEl && palEl.classList.contains("tapped")), played: palLog.slice() }),
    tapPal: () => { const r = $("pals-stage").getBoundingClientRect(); palTap(r.width / 2, r.height / 2); },
    startGlow: () => startGlow(),
    exitGlow: () => exitGlow(),
    glowState: () => ({ running: glRunning, id: glId, count: glCount, finale: glFinaleOn, tapped: !!(glEl && glEl.classList.contains("tapped")), played: glLog.slice() }),
    startBook: () => startBook(),
    exitBook: () => exitBook(),
    bookState: () => ({ running: bkRunning, id: bkId, count: bkCount, finale: bkFinaleOn, tapped: !!(bkEl && bkEl.classList.contains("tapped")), played: bkLog.slice(), cheers: cheerLog.slice() }),
    startAnime: () => startAnime(),
    exitAnime: () => exitAnime(),
    animeState: () => ({ running: anRunning, id: anId, count: anCount, finale: anFinaleOn, played: anLog.slice() }),
    tapAnime: () => { const r = $("anime-stage").getBoundingClientRect(); anTap(r.width / 2, r.height / 2); },
    startPixel: () => startPixel(),
    exitPixel: () => exitPixel(),
    pixelState: () => ({ running: pxRunning, id: pxId, count: pxCount, finale: pxFinaleOn, played: pxLog.slice(), taps: pxTaps, game: pxGame ? pxGame.state() : null }),
    tapPixel: () => pxTap(10, 10),
    startSongs: () => startSongs(),
    exitSongs: () => exitSongs(),
    songsState: () => ({ running: spRunning, song: spSongs[spIdx] && spSongs[spIdx].id, idx: spIdx, pos: spPos, wait: spWait, demo: spDemo, sheet: spSheet, taps: spTaps, done: spDone, played: spLog.slice(), chords: spChordLog.slice(-60), said: spSaid.slice(), voices: Object.keys(spVoices).length, game: spGame ? spGame.state() : null }),
    tapSongs: () => spTap(),
    startPaint: () => startPaint(),
    exitPaint: () => exitPaint(),
    paintState: () => ({ running: psRunning, events: psEvents.length, phraseStart: psPhraseStart, played: psLog.slice(), sung: psSung.slice(), said: psSaid.slice(), singing: psSinging, replays: psReplays, voices: Object.keys(psVoices).length, game: psGame ? psGame.state() : null }),
    paintDown: (id, x, y) => psPointerDown(id, x, y),
    paintMove: (id, x, y) => psPointerMove(id, x, y),
    paintUp: (id) => psPointerUp(id),
    startDonkey: () => startDonkey(),
    exitDonkey: () => exitDonkey(),
    donkeyState: () => ({ running: dgRunning, played: dgLog.slice(), said: dgSaid.slice(), scales: dgScales, voices: Object.keys(dgVoices).length, game: dgGame ? dgGame.state() : null }),
    donkeyPose: (i) => (dgGame ? dgGame.pose(i) : null),
    donkeyFling: (om) => { if (dgGame) dgGame.fling(om); },
    startComets: () => startComets(),
    exitComets: () => exitComets(),
    cometState: () => ({ running: cmRunning, log: cmLog.slice(-60), said: cmSaid.slice(), ringing: cmSrcs.length, voices: Object.keys(cmVoices).length, game: cmGame ? cmGame.state() : null }),
    cometDrop: (x) => { if (cmGame) cmGame.drop(x); },
    cometTapDegree: (d) => { if (cmGame) cmGame.tapDegree(d); },
    cometPlanet: (d, i) => (cmGame ? cmGame.planetCenter(d, i) : null),
    cometEmpty: () => (cmGame ? cmGame.emptyPoint() : null),
    startJazz: () => startJazz(),
    exitJazz: () => exitJazz(),
    jazzState: () => ({ running: jzRunning, log: jzLog.slice(-80), said: jzSaid.slice(), ringing: jzSrcs.length, voices: Object.keys(jzVoices).length, band: jzBandInfo, game: jzGame ? jzGame.state() : null }),
    jazzDown: (x, y) => (jzGame ? jzGame.down(x, y) : null),
    jazzStep: () => { if (jzGame) jzGame.step(); },
    jazzCenter: (name) => (jzGame ? jzGame.center(name) : null),
    jazzStagePoint: () => (jzGame ? jzGame.stagePoint() : null),
    jazzSong: (i) => { if (jzGame) jzGame.selectSong(i); },
    jazzAct: (a) => { if (jzGame) jzGame.goAct(a); },
    startJbox: () => startJbox(),
    exitJbox: () => exitJbox(),
    jboxState: () => ({ running: jbRunning, song: jbSong, tune: jbTune, count: jbCount, echo: jbEcho.slice(), log: jbLog.slice(-80), said: jbSaid.slice(), ringing: jbSrcs.length, t0: jbT0, now: audioCtx ? audioCtx.currentTime : null, pos: jbPos(), game: jbGame ? jbGame.state() : null }),
    jboxGame: () => jbGame,
    startPlanet: () => startPlanet(),
    exitPlanet: () => exitPlanet(),
    planetState: () => ({ running: pnRunning, log: pnLog.slice(-60), ringing: pnSrcs.length, t0: pnT0, now: audioCtx ? audioCtx.currentTime : null, game: pnGame ? pnGame.state() : null }),
    planetGame: () => pnGame,
    startFirefly: () => startFirefly(),
    exitFirefly: () => exitFirefly(),
    fireflyState: () => ({ running: ffRunning, log: ffLog.slice(-60), ringing: ffSrcs.length, t0: ffT0, now: audioCtx ? audioCtx.currentTime : null, game: ffGame ? ffGame.state() : null }),
    startInk: () => startInk(),
    exitInk: () => exitInk(),
    inkState: () => ({ running: ikRunning, log: ffLog.slice(-60), game: ikGame ? ikGame.state() : null }),
    inkPot: (i) => (ikGame ? ikGame.potPoint(i) : null),
    inkBoat: () => (ikGame ? ikGame.boatPoint() : null),
    inkPond: (fx, fy) => (ikGame ? ikGame.pondPoint(fx, fy) : null),
    startDominoes: () => startDominoes(),
    exitDominoes: () => exitDominoes(),
    dominoesState: () => ({ running: dzRunning, log: ffLog.slice(-60), game: dzGame ? dzGame.state() : null }),
    dominoPoint: (i) => (dzGame ? dzGame.domPoint(i) : null),
    dominoGift: () => (dzGame ? dzGame.giftPoint() : null),
    startKiteFestival: () => startKiteFestival(),
    exitKiteFestival: () => exitKiteFestival(),
    nutcrackerState: () => ({ running: nbRunning, log: nbLog.slice(-60), game: nbGame ? nbGame.state() : null }),
    startClayTower: () => startClayTower(),
    exitClayTower: () => exitClayTower(),
    clayTowerState: () => ({ running: ctRunning, log: ctLog.slice(-60), game: ctGame ? ctGame.state() : null }),
    clayTowerStack: (deg) => (ctGame ? ctGame.stackToggle(deg) : null),
    clayTowerMagic: () => (ctGame ? ctGame.magicChord() : null),
    clayTowerTopple: (dir) => (ctGame ? ctGame.topple(dir) : null),
    clayTowerSing: () => (ctGame ? ctGame.singTower() : null),
    startEchoCavern: () => startEchoCavern(),
    exitEchoCavern: () => exitEchoCavern(),
    echoCavernState: () => ({ running: ecRunning, log: ecLog.slice(-200), game: ecGame ? ecGame.state() : null }),
    echoCavernTap: (k) => (ecGame ? ecGame.tapSpire(k) : null),
    echoCavernMode: (m) => (ecGame ? ecGame.setMode(m) : null),
    echoCavernDrone: () => (ecGame ? ecGame.toggleDrone() : null),
    echoCavernCascade: () => (ecGame ? ecGame.cascade() : null),
    startLanternVoyage: () => startLanternVoyage(),
    exitLanternVoyage: () => exitLanternVoyage(),
    lanternVoyageState: () => ({ running: lvRunning, log: lvLog.slice(-200), game: lvGame ? lvGame.state() : null }),
    lanternVoyageTrigger: () => (lvGame ? lvGame.trigger() : null),
    lanternVoyageSkip: () => (lvGame ? lvGame.skip() : null),
    lanternVoyagePlayNote: (k) => (lvGame ? lvGame.playNote(k) : null),
    lanternVoyageHarmMode: (m) => (lvGame ? lvGame.setHarmMode(m) : null),
    startMeadowBook: () => startMeadowBook(),
    exitMeadowBook: () => exitMeadowBook(),
    meadowBookState: () => ({ running: mbRunning, log: mbLog.slice(-200), game: mbGame ? mbGame.state() : null }),
    meadowBookOpen: () => (mbGame ? mbGame.openBook() : null),
    meadowBookPage: (i) => (mbGame ? mbGame.openPage(i) : null),
    meadowBookReveal: () => (mbGame ? mbGame.reveal() : null),
    meadowBookTapProp: (i) => (mbGame ? mbGame.tapProp(i) : null),
    tinkerGearsState: () => ({ running: tgRunning, log: tgLog.slice(-200), game: tgGame ? tgGame.state() : null }),
    tinkerGearsTap: (k) => (tgGame ? tgGame.tapGear(k) : null),
    tinkerGearsMode: (m) => (tgGame ? tgGame.setMode(m) : null),
    startSnowglobe: () => startSnowglobe(),
    exitSnowglobe: () => exitSnowglobe(),
    snowglobeState: () => ({ running: svRunning, log: svLog.slice(-200), game: svGame ? svGame.state() : null }),
    snowglobeTap: (k) => (svGame ? svGame.tapCottage(k) : null),
    snowglobeShake: () => (svGame ? svGame.shake() : null),
    snowglobePlay: () => (svGame ? svGame.togglePlay() : null),
    snowglobeNextSong: () => (svGame ? svGame.nextSong() : null),
    snowglobeHarm: (m) => (svGame ? svGame.setHarmMode(m) : null),
    snowglobeSky: () => (svGame ? svGame.cycleSky() : null),
    startStarTrain: () => startStarTrain(),
    exitStarTrain: () => exitStarTrain(),
    starTrainState: () => ({ running: stRunning, log: stLog.slice(-200), game: stGame ? stGame.getState() : null }),
    starTrainTurnTo: (p, inst) => (stGame ? stGame.turnTo(p, inst) : null),
    starTrainTapSpot: () => (stGame ? stGame.tapSpot() : null),
    starTrainTapProp: (i) => (stGame ? stGame.tapProp(i) : null),
    starTrainRingAll: () => (stGame ? stGame.ringAll() : null),
    startMirrorLake: () => startMirrorLake(),
    exitMirrorLake: () => exitMirrorLake(),
    mirrorLakeState: () => ({ running: slRunning, log: slLog.slice(-2000), game: slGame ? slGame.state() : null }),
    mirrorLakeSongs: () => (window.MirrorLake ? window.MirrorLake.SONGS : null),
    mirrorLakeChords: () => (window.MirrorLake ? window.MirrorLake.CHORDS : null),
    startNutcracker: () => startNutcrackerBallet(),
    exitNutcracker: () => exitNutcrackerBallet(),
    kiteFestivalState: () => ({ running: kfRunning, log: kfLog.slice(-60), game: kfGame ? kfGame.state() : null }),
    startChooChoo: () => startChooChoo(),
    exitChooChoo: () => exitChooChoo(),
    chooChooState: () => ({ running: trRunning, log: trLog.slice(-60), game: trGame ? trGame.state() : null }),
    chooChooAdvance: () => (trGame ? trGame.advance() : null),
    chooChooBloom: () => (trGame ? trGame.bloom() : null),
    chooChooNextSong: () => (trGame ? trGame.nextSong() : null),
    startCoral: () => startCoral(),
    exitCoral: () => exitCoral(),
    coralState: () => ({ running: ccRunning, log: ccLog.slice(-60), game: ccGame ? ccGame.state() : null }),
    coralAdvance: () => (ccGame ? ccGame.advance() : null),
    coralBloom: () => (ccGame ? ccGame.bloom() : null),
    coralNextSong: () => (ccGame ? ccGame.nextSong() : null),
    startCoaster: () => startCoaster(),
    exitCoaster: () => exitCoaster(),
    coasterState: () => ({ running: qcRunning, log: ffLog.slice(-60), game: qcGame ? qcGame.state() : null }),
    coasterButton: (side) => (qcGame ? qcGame.btnPoint(side) : null),
    startSwing: () => startSwing(),
    exitSwing: () => exitSwing(),
    swingState: () => ({ running: sgRunning, log: ffLog.slice(-60), game: sgGame ? sgGame.state() : null }),
    swingDown: (x, y) => (svGame ? svGame.down(x, y) : null),
    swingBob: (i) => (svGame ? svGame.bobPoint(i) : null),
    swingPad: (i) => (svGame ? svGame.padPoint(i) : null),
    startMarbles: () => startMarbles(),
    exitMarbles: () => exitMarbles(),
    marblesState: () => ({ running: mrRunning, log: ffLog.slice(-60), game: mrGame ? mrGame.state() : null }),
    marblesDown: (x, y) => (mrGame ? mrGame.down(x, y) : null),
    marblesMove: (x, y) => (mrGame ? mrGame.move(x, y) : null),
    marblesUp: () => (mrGame ? mrGame.up() : null),
    marblesBell: (i) => (mrGame ? mrGame.bellPoint(i) : null),
    fireflyDown: (x, y) => (ffGame ? ffGame.down(x, y) : null),
    fireflyMove: (x, y) => (ffGame ? ffGame.move(x, y) : null),
    fireflyUp: () => (ffGame ? ffGame.up() : null),
    fireflyJar: (i) => (ffGame ? ffGame.jarPoint(i) : null),
    fireflyFlock: (i) => (ffGame ? ffGame.flockPoint(i) : null),
    fireflyLantern: () => (ffGame ? ffGame.lanternPoint() : null),
    startLily: () => startLily(),
    exitLily: () => exitLily(),
    lilyState: () => ({ running: lpRunning, log: lpLog.slice(-60), chordLog: lpChordLog.slice(-60), ringing: lpSrcs.length, t0: lpT0, now: audioCtx ? audioCtx.currentTime : null, game: lpGame ? lpGame.state() : null }),
    lilyDown: (x, y) => (lpGame ? lpGame.down(x, y) : null),
    lilyPad: (i) => (lpGame ? lpGame.padPoint(i) : null),
    lilyLotus: () => (lpGame ? lpGame.lotusPoint() : null),
    startStars: () => startStars(),
    exitStars: () => exitStars(),
    starState: () => ({ running: swRunning, swLog: swLog.slice(-60), chordLog: swChordLog.slice(-60), said: swSaid.slice(), ringing: swSrcs.length, voices: Object.keys(swVoices).length, game: swGame ? swGame.state() : null }),
    starDown: (x, y) => (swGame ? swGame.down(x, y) : null),
    starMove: (x, y) => (swGame ? swGame.move(x, y) : null),
    starDot: (k) => (swGame ? swGame.dotPoint(k) : null),
    starBody: () => (swGame ? swGame.bodyPoint() : null),
    starNextBtn: () => (swGame ? swGame.nextPoint() : null),
    starGoto: (i) => { if (swGame) swGame.goto(i); },
    startTwins: () => startTwins(),
    exitTwins: () => exitTwins(),
    twinState: () => ({ running: teRunning, log: teLog.slice(-60), said: teSaid.slice(), ringing: teSrcs.length, voices: Object.keys(teVoices).length, game: teGame ? teGame.state() : null }),
    twinDown: (x, y) => (teGame ? teGame.down(x, y) : null),
    twinEgg: (i) => (teGame ? teGame.eggCenter(i) : null),
    twinSkip: () => { if (teGame) teGame.skip(); },
    startSundae: () => startSundae(),
    exitSundae: () => exitSundae(),
    sundaeState: () => ({ running: sdRunning, log: sdLog.slice(), said: sdSaid.slice(), chords: sdChords, ringing: sdSrcs.length, voices: Object.keys(sdVoices).length, game: sdGame ? sdGame.state() : null }),
    sundaeTap: () => { if (sdGame) sdGame.next(); },
    sundaeKey: (id) => { if (sdGame) sdGame.tapKey(id); },
    sundaeKeyAt: (id) => (sdGame ? sdGame.keyCenter(id) : null),
    sundaeCenter: () => (sdGame ? sdGame.sundaeCenter() : null),
    startGlass: () => startGlass(),
    exitGlass: () => exitGlass(),
    glassState: () => ({ running: gcRunning, log: gcLog.slice(), said: gcSaid.slice(), chords: gcChords, ringing: gcSrcs.length, voices: Object.keys(gcVoices).length, game: gcGame ? gcGame.state() : null }),
    glassTap: (k) => { if (gcGame) gcGame.tapPane(k); },
    glassListen: () => { if (gcGame) gcGame.listen(); },
    glassPane: (k) => (gcGame ? gcGame.paneCenter(k) : null),
    glassRose: () => (gcGame ? gcGame.roseCenter() : null),
    listenSongs: () => spListen(),
    nextSong: () => spNextSong(),
    pickSong: (i) => { spOpenSheet(false); spLoad(i); },
    startMovie: () => startMovie(),
    exitMovie: () => exitMovie(),
    movieState: () => ({ running: mvRunning, step: mvStep, waiting: mvWaiting, ended: mvEnded, found: mvFound.slice(), played: mvLog.slice(), said: mvSaid.slice(), speaking: mvSpeaking ? mvSpeaking.item.key : null, queue: mvQueue.map((q) => q.key), voices: Object.keys(mvVoices).length }),
    tapMovie: () => { if (mvWaiting) mvReveal(); },
    skipMovie: () => mvSkip(),
    replayMovie: () => mvReplay(),
    tapMovieCar: (id) => { const c = document.querySelector('#mv-train .mv-car[data-id="' + id + '"]'); if (c) mvTap({ target: c, clientX: 0, clientY: 0 }); },
    tapBook: () => { const r = $("book-stage").getBoundingClientRect(); bkTap(r.width / 2, r.height / 2); },
    tapGlow: () => { const r = $("glow-stage").getBoundingClientRect(); glTap(r.width / 2, r.height / 2); },
    beatState: () => beat.state(),
    beatRender: (secs, lvl) => beat.render(secs || 8, lvl),
    beatEnabled: () => beat.isEnabled(),
    noteStats: (id) => noteStats(id),
    cardNote: () => (cardEl ? cardEl.dataset.note : null),
    tapCard: () => { if (cardEl) onCardTap(cardEl, cardEl.dataset.note); },
    tap: (id) => onTap(id),
    unlockedIds: () => PLAYABLE.slice(),
    version: () => APP_VERSION,
    storeKey: () => STORE_KEY,
    noteName: (id) => (NOTE_BY_ID[id] || {}).name,
    playable: () => PLAYABLE.slice(),
    mode: () => state.mode,
    goToPicker: () => $("btn-modes").click(),
    highlighted: () => [...document.querySelectorAll(".friend.playing")].map((el) => el.dataset.note),
    celebrated: () => [...document.querySelectorAll(".friend.yes")].map((el) => el.dataset.note),
    noteDurationMs: (id) => noteDurationMs(id),
    highlightMs: (id) => highlightMs(id),
    timings: () => ({
      min: HIGHLIGHT_MIN_MS,
      hold: HIGHLIGHT_HOLD_MS,
      correct: CORRECT_HOLD_MS,
      gap: NEXT_NOTE_GAP_MS
    }),
    actionToken: () => actionToken
  };

  const boot = loadConfig().then(() => loadAllAudio());

  if (testMode) {
    unlocked = true;
    if (params.get("fresh") === "1") {
      state = defaultState();
    }
    if (params.get("mode")) applyMode(params.get("mode"));
    const hash = (location.hash || "#start").slice(1);
    boot.then(() => {
      if (hash === "party") {
        startParty();
      } else if (hash === "cards") {
        startCards();
      } else if (hash === "play" || hash === "game") {
        renderBoard();
        updateHud();
        showScreen("play");
        nextFind();
      } else {
        fillStartStats();
        updatePicker();
        showScreen("start");
      }
    }).catch(() => {});
  }
})();
