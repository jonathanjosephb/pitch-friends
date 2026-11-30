/* Pitch Friends — vanilla JS, Web Audio, localStorage only. */
(function () {
  "use strict";

  const NOTES = [
    { id: "C4",  name: "C",  color: "#E23B2F", face: "sun" },
    { id: "Cs4", name: "C♯", color: "#F0662A", face: "crystal" },
    { id: "D4",  name: "D",  color: "#F08A1F", face: "fox" },
    { id: "Ds4", name: "D♯", color: "#F0B400", face: "star" },
    { id: "E4",  name: "E",  color: "#E6C800", face: "chick" },
    { id: "F4",  name: "F",  color: "#7CB342", face: "leaf" },
    { id: "Fs4", name: "F♯", color: "#2E9B63", face: "tree" },
    { id: "G4",  name: "G",  color: "#1AA8A1", face: "fish" },
    { id: "Gs4", name: "G♯", color: "#2B7DE0", face: "bird" },
    { id: "A4",  name: "A",  color: "#4B5FE0", face: "flower" },
    { id: "As4", name: "A♯", color: "#8B4AD4", face: "butterfly" },
    { id: "B4",  name: "B",  color: "#D94A9A", face: "berry" }
  ];

  const NOTE_BY_ID = Object.fromEntries(NOTES.map((n) => [n.id, n]));

  const STAGES = [
    { id: 1, notes: ["C4", "Fs4"], blurb: "Two very different notes: C and F♯ (a tritone)." },
    { id: 2, notes: ["C4", "Fs4", "A4"], blurb: "Adds A." },
    { id: 3, notes: ["C4", "Ds4", "Fs4", "A4"], blurb: "Four notes, evenly spaced every three semitones." },
    { id: 4, notes: ["C4", "Ds4", "E4", "Fs4", "A4", "B4"], blurb: "Adds E and B." },
    { id: 5, notes: ["C4", "D4", "Ds4", "E4", "Fs4", "G4", "A4", "B4"], blurb: "Adds D and G." },
    { id: 6, notes: ["C4", "Cs4", "D4", "Ds4", "E4", "Fs4", "G4", "Gs4", "A4", "B4"], blurb: "Adds C♯ and G♯." },
    { id: 7, notes: ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"], blurb: "All twelve notes of the octave, C through B." }
  ];

  const STORE_KEY = "pitchFriends.v2";
  const STORE_KEY_V1 = "pitchFriends.v1";
  const MASTERY_NEED = 8;
  const MASTERY_WINDOW = 10;

  function defaultState() {
    return {
      stage: 1,
      maxStage: 1,
      sessionMinutes: 4,
      nameIt: false,
      stars: 0,
      streak: 0,
      bestStreak: 0,
      totalCorrect: 0,
      totalAttempts: 0,
      recent: [],
      allMastered: false,
      sessions: [],
      days: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign(defaultState(), JSON.parse(raw));
      const v1 = localStorage.getItem(STORE_KEY_V1);
      if (v1) {
        const o = JSON.parse(v1);
        const s = defaultState();
        s.stage = clampStage(o.stage || 1);
        s.maxStage = clampStage(o.maxStage || s.stage);
        s.sessionMinutes = o.sessionMinutes || 4;
        s.nameIt = !!o.nameIt;
        s.stars = Number(o.totalFinds || 0);
        s.totalCorrect = Number(o.totalFinds || 0);
        s.sessions = Array.isArray(o.sessions) ? o.sessions : [];
        s.days = o.days && typeof o.days === "object" ? o.days : {};
        return s;
      }
    } catch (e) { /* ignore */ }
    return defaultState();
  }

  function clampStage(n) {
    n = Number(n) || 1;
    return Math.max(1, Math.min(STAGES.length, n));
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) { /* private mode or full */ }
  }

  let state = loadState();
  let mode = "find";
  let unlocked = false;
  let audioCtx = null;
  let masterGain = null;
  let buffers = {};
  let currentVoice = null;
  let targetId = null;
  let findBusy = false;
  let celebrating = false;
  let sessionTimer = null;
  let sessionEndsAt = 0;
  let sessionStartedAt = 0;
  let sessionStars = 0;
  let sessionCorrect = 0;
  let sessionAttempts = 0;
  let sessionMode = "find";
  let gateReturn = "start";
  let testMode = false;
  let currentScreen = "start";
  let focusNewUntil = 0;
  let newNoteIds = [];
  let pendingAdvance = null;

  const $ = (id) => document.getElementById(id);
  const screens = {
    start: $("screen-start"),
    play: $("screen-play"),
    unlock: $("screen-unlock"),
    done: $("screen-done"),
    gate: $("screen-gate"),
    parent: $("screen-parent")
  };

  function later(ms, fn) {
    const t = testMode ? 0 : ms;
    if (t <= 0) {
      fn();
      return 0;
    }
    return setTimeout(fn, t);
  }

  function showScreen(name) {
    currentScreen = name;
    Object.keys(screens).forEach((k) => {
      screens[k].classList.toggle("active", k === name);
    });
    if (name === "parent") fillParent();
    if (name === "start") fillStartStats();
    try {
      if (!testMode) history.replaceState(null, "", "#" + name);
    } catch (e) { /* ignore */ }
  }

  /* ---------- SVG friends (original, no third-party IP) ---------- */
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
      return svgWrap(c, `<polygon points="60,16 108,100 12,100" rx="8" fill="${c}"/>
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
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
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

  async function loadAllAudio() {
    const jobs = NOTES.map(async (n) => {
      if (buffers[n.id]) return;
      buffers[n.id] = await decodeFromUrls([
        "audio/" + n.id + ".m4a",
        "audio/" + n.id + ".mp3"
      ]);
    });
    await Promise.all(jobs);
  }

  function stopSound() {
    if (!currentVoice || !audioCtx) {
      currentVoice = null;
      return;
    }
    const { src, gain } = currentVoice;
    currentVoice = null;
    try {
      const t = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.03);
      src.stop(t + 0.04);
    } catch (e) { /* already stopped */ }
  }

  function playNote(id, onEnded) {
    const buf = buffers[id];
    if (!buf || !audioCtx) {
      if (onEnded) later(0, onEnded);
      return;
    }
    stopSound();
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const gain = audioCtx.createGain();
    gain.gain.value = 1;
    src.connect(gain);
    gain.connect(masterGain);
    currentVoice = { src, gain, id };
    src.onended = () => {
      if (currentVoice && currentVoice.src === src) currentVoice = null;
      clearPlaying();
      if (onEnded) onEnded();
    };
    src.start(0);
    markPlaying(id);
  }

  /* ---------- Board / HUD ---------- */
  function currentNotes() {
    const stage = STAGES[clampStage(state.stage) - 1];
    return stage.notes.map((id) => NOTE_BY_ID[id]);
  }

  function addedNotes(fromStage, toStage) {
    const prev = new Set((STAGES[fromStage - 1] || { notes: [] }).notes);
    return (STAGES[toStage - 1] || { notes: [] }).notes.filter((id) => !prev.has(id));
  }

  function renderBoard() {
    const board = $("board");
    const notes = currentNotes();
    board.dataset.count = String(notes.length);
    board.innerHTML = notes.map((n) => {
      return `<button type="button" class="friend" data-note="${n.id}" aria-label="${n.name}" style="--friend:${n.color}">
        <div class="art">${faceSvg(n)}</div>
        <div class="label">${n.name}</div>
        <div class="sparks" aria-hidden="true"></div>
      </button>`;
    }).join("");
    board.querySelectorAll(".friend").forEach((btn) => {
      btn.addEventListener("click", () => onTap(btn.dataset.note, btn));
    });
    updateHud();
  }

  function friendEl(id) {
    return document.querySelector(".friend[data-note=\"" + id + "\"]");
  }

  function clearPlaying() {
    document.querySelectorAll(".friend.playing").forEach((el) => el.classList.remove("playing"));
  }

  function markPlaying(id) {
    clearPlaying();
    const el = friendEl(id);
    if (el) el.classList.add("playing");
  }

  function celebrate(id) {
    const el = friendEl(id);
    if (!el) return;
    el.classList.add("yes");
    const sparks = el.querySelector(".sparks");
    if (sparks) {
      sparks.innerHTML = "";
      for (let i = 0; i < 8; i++) {
        const s = document.createElement("span");
        const ang = (i / 8) * Math.PI * 2;
        s.style.setProperty("--dx", Math.cos(ang) * 46 + "px");
        s.style.setProperty("--dy", Math.sin(ang) * 46 + "px");
        s.style.left = "50%";
        s.style.top = "40%";
        s.style.background = NOTE_BY_ID[id].color;
        sparks.appendChild(s);
      }
    }
    later(700, () => el.classList.remove("yes"));
  }

  function correctInWindow() {
    return state.recent.slice(-MASTERY_WINDOW).filter(Boolean).length;
  }

  function masteryMet() {
    if (state.recent.length < MASTERY_NEED) return false;
    return correctInWindow() >= MASTERY_NEED;
  }

  function updateHud() {
    $("star-count").textContent = String(state.stars);
    $("streak-count").textContent = String(state.streak);
    $("stage-chip").textContent = "Stage " + state.stage;
    const got = Math.min(MASTERY_NEED, correctInWindow());
    const bar = $("mastery-bar");
    const ticks = bar.querySelectorAll("i");
    ticks.forEach((el, i) => el.classList.toggle("on", i < got));
    bar.setAttribute("aria-valuenow", String(got));
    if (state.stage >= STAGES.length) {
      $("mastery-label").textContent = state.allMastered
        ? "All notes unlocked"
        : got + " of " + MASTERY_NEED + " to master all";
    } else {
      $("mastery-label").textContent = got + " of " + MASTERY_NEED + " to new notes";
    }
    $("mode-toggle").textContent = mode === "find" ? "Explore" : "Play game";
    document.body.classList.toggle("mode-explore", mode === "explore");
    document.body.classList.toggle("names-on", !!state.nameIt);
    $("prompt").hidden = mode !== "find";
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
    if (!el) return;
    const bits = ["Stage " + state.stage + " of " + STAGES.length];
    bits.push(state.stars + (state.stars === 1 ? " star" : " stars"));
    if (state.bestStreak) bits.push("best streak " + state.bestStreak);
    el.textContent = bits.join(" · ");
  }

  /* ---------- Game ---------- */
  function setMode(next, opts) {
    const restart = !opts || opts.restart !== false;
    mode = next;
    sessionMode = next;
    document.body.classList.toggle("mode-explore", mode === "explore");
    $("prompt").hidden = mode !== "find";
    updateHud();
    if (mode === "find" && restart) {
      targetId = null;
      nextFind();
    }
  }

  function recordAttempt(correct) {
    state.recent.push(!!correct);
    if (state.recent.length > MASTERY_WINDOW) state.recent.shift();
    state.totalAttempts += 1;
    sessionAttempts += 1;
    if (correct) {
      state.totalCorrect += 1;
      state.stars += 1;
      sessionStars += 1;
      sessionCorrect += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    } else {
      state.streak = 0;
    }
    saveState();
    updateHud();
    if (correct) popScore();
  }

  function tryAdvance() {
    if (!masteryMet()) return false;
    if (state.stage < STAGES.length) {
      const from = state.stage;
      const to = from + 1;
      state.stage = to;
      state.maxStage = Math.max(state.maxStage, to);
      state.recent = [];
      newNoteIds = addedNotes(from, to);
      focusNewUntil = 6;
      saveState();
      pendingAdvance = { from, to, newIds: newNoteIds.slice(), all: false };
      return true;
    }
    if (state.stage >= STAGES.length && !state.allMastered) {
      state.allMastered = true;
      state.recent = [];
      newNoteIds = [];
      focusNewUntil = 0;
      saveState();
      pendingAdvance = { from: 7, to: 7, newIds: [], all: true };
      return true;
    }
    return false;
  }

  function showUnlock(info) {
    celebrating = true;
    findBusy = true;
    if (info.all) {
      $("unlock-kicker").textContent = "Stage 7";
      $("unlock-title").textContent = "You found all the friends!";
      $("unlock-blurb").textContent = "All twelve notes are unlocked. Keep playing for fun.";
      $("new-friends").innerHTML = STAGES[6].notes.map((id) => {
        const n = NOTE_BY_ID[id];
        return `<div class="new-friend"><div class="art">${faceSvg(n)}</div><div class="label">${n.name}</div></div>`;
      }).join("");
    } else {
      $("unlock-kicker").textContent = "Stage " + info.to;
      $("unlock-title").textContent = info.newIds.length === 1 ? "A new friend!" : "New friends!";
      const names = info.newIds.map((id) => NOTE_BY_ID[id].name).join(" and ");
      $("unlock-blurb").textContent = "Meet " + names + ". Listen for " +
        (info.newIds.length === 1 ? "this new note" : "these new notes") + " too.";
      $("new-friends").innerHTML = info.newIds.map((id) => {
        const n = NOTE_BY_ID[id];
        return `<div class="new-friend"><div class="art">${faceSvg(n)}</div><div class="label">${n.name}</div></div>`;
      }).join("");
    }
    showScreen("unlock");
  }

  function finishUnlock() {
    const info = pendingAdvance;
    pendingAdvance = null;
    celebrating = false;
    findBusy = false;
    renderBoard();
    updateHud();
    showScreen("play");
    if (mode === "find") nextFind();
    return info;
  }

  function pickTarget() {
    const pool = currentNotes().map((n) => n.id);
    let pick = null;
    if (focusNewUntil > 0 && newNoteIds.length) {
      focusNewUntil -= 1;
      if (Math.random() < 0.7) {
        pick = newNoteIds[Math.floor(Math.random() * newNoteIds.length)];
      }
    }
    if (!pick) {
      const candidates = pool.length > 1 ? pool.filter((id) => id !== targetId) : pool;
      pick = candidates[Math.floor(Math.random() * candidates.length)];
    }
    return pick;
  }

  function nextFind() {
    if (mode !== "find") return;
    const notes = currentNotes();
    if (!notes.length) return;
    targetId = pickTarget();
    findBusy = false;
    later(testMode ? 0 : 280, () => {
      if (mode === "find" && targetId && currentScreen === "play") playNote(targetId);
    });
  }

  function onTap(id) {
    if (!unlocked) return;
    if (currentScreen !== "play") return;
    if (mode === "explore") {
      playNote(id);
      return;
    }
    if (findBusy || celebrating || !targetId) return;
    if (id === targetId) {
      findBusy = true;
      recordAttempt(true);
      playNote(id);
      celebrate(id);
      later(testMode ? 0 : 900, () => {
        if (tryAdvance()) {
          showUnlock(pendingAdvance);
        } else {
          findBusy = false;
          if (currentScreen === "play" && mode === "find") nextFind();
        }
      });
    } else {
      recordAttempt(false);
      playNote(targetId);
    }
  }

  /* ---------- Session timer ---------- */
  function startSession(whichMode) {
    mode = whichMode;
    sessionMode = whichMode;
    sessionStars = 0;
    sessionCorrect = 0;
    sessionAttempts = 0;
    sessionStartedAt = Date.now();
    sessionEndsAt = sessionStartedAt + state.sessionMinutes * 60 * 1000;
    celebrating = false;
    findBusy = false;
    document.body.classList.toggle("names-on", !!state.nameIt);
    document.body.classList.toggle("mode-explore", mode === "explore");
    $("prompt").hidden = mode !== "find";
    renderBoard();
    updateHud();
    showScreen("play");
    drawTimer();
    if (sessionTimer) clearInterval(sessionTimer);
    if (!testMode) sessionTimer = setInterval(tickTimer, 1000);
    if (mode === "find") {
      targetId = null;
      nextFind();
    }
  }

  function tickTimer() {
    drawTimer();
    if (Date.now() >= sessionEndsAt) endSession();
  }

  function drawTimer() {
    const left = Math.max(0, sessionEndsAt - Date.now());
    const total = state.sessionMinutes * 60 * 1000;
    const dots = 5;
    const filled = Math.ceil((left / total) * dots);
    const root = $("timer-dots");
    root.innerHTML = Array.from({ length: dots }, (_, i) =>
      `<i class="${i < filled ? "on" : ""}"></i>`
    ).join("");
    $("timer").setAttribute("aria-label", Math.ceil(left / 60000) + " minutes left");
  }

  function endSession() {
    if (sessionTimer) {
      clearInterval(sessionTimer);
      sessionTimer = null;
    }
    stopSound();
    clearPlaying();
    celebrating = false;
    findBusy = false;
    const minutes = (Date.now() - sessionStartedAt) / 60000;
    const today = new Date();
    const key = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    state.days[key] = true;
    state.sessions.unshift({
      date: today.toISOString(),
      mode: sessionMode,
      minutes: Math.round(minutes * 10) / 10,
      stars: sessionStars,
      correct: sessionCorrect,
      attempts: sessionAttempts,
      stage: state.stage
    });
    state.sessions = state.sessions.slice(0, 40);
    saveState();
    const parts = [];
    if (sessionMode === "find") {
      parts.push("You earned " + sessionStars + (sessionStars === 1 ? " star" : " stars") + " this time.");
    }
    parts.push("Nice listening. That's enough for now.");
    $("done-summary").textContent = parts.join(" ");
    showScreen("done");
  }

  /* ---------- Parent / gate ---------- */
  function openGate(from) {
    gateReturn = from || "start";
    $("gate-q").textContent = "What is 2 + 3?";
    const answers = [5, 3, 6, 4];
    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = answers[i]; answers[i] = answers[j]; answers[j] = t;
    }
    $("gate-answers").innerHTML = answers.map((n) =>
      `<button type="button" class="qbtn" data-n="${n}">${n}</button>`
    ).join("");
    $("gate-answers").querySelectorAll(".qbtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (Number(btn.dataset.n) === 5) showScreen("parent");
        else showScreen(gateReturn);
      });
    });
    showScreen("gate");
  }

  function fillParent() {
    const sel = $("sel-stage");
    sel.innerHTML = STAGES.map((s) => {
      const label = "Stage " + s.id + " · " + s.notes.length + " notes";
      return `<option value="${s.id}" ${s.id === state.stage ? "selected" : ""}>${label}</option>`;
    }).join("");
    $("sel-minutes").value = String(state.sessionMinutes);
    $("chk-names").checked = !!state.nameIt;
    $("stage-help").textContent = (STAGES[state.stage - 1] || STAGES[0]).blurb +
      " The game advances on its own after 8 correct out of the last 10 rounds. You can also jump to any stage here.";
    $("btn-unlock-next").hidden = state.stage >= STAGES.length;
    $("btn-unlock-next").textContent = state.stage >= STAGES.length ? "All stages unlocked" : "Unlock stage " + (state.stage + 1);

    $("score-summary").textContent =
      state.stars + (state.stars === 1 ? " star" : " stars") +
      " · stage " + state.stage + " of " + STAGES.length +
      (state.allMastered ? " (all notes mastered)" : "") +
      " · streak " + state.streak +
      " · best streak " + state.bestStreak + ".";

    const got = correctInWindow();
    const details = [
      "<li>Correct answers: " + state.totalCorrect + " of " + state.totalAttempts + "</li>",
      "<li>This stage window: " + got + " correct in the last " + Math.min(MASTERY_WINDOW, state.recent.length) + " rounds (need " + MASTERY_NEED + " to move on)</li>",
      "<li>Unlocked notes: " + currentNotes().map((n) => n.name).join(", ") + "</li>"
    ];
    $("score-details").innerHTML = details.join("");

    const days = Object.keys(state.days).length;
    $("progress-summary").textContent =
      days + " day" + (days === 1 ? "" : "s") + " with a session · " +
      state.sessions.length + " session" + (state.sessions.length === 1 ? "" : "s") + ".";

    const list = $("progress-list");
    const recent = state.sessions.slice(0, 8);
    list.innerHTML = recent.length
      ? recent.map((s) => {
          const d = new Date(s.date);
          const when = d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
          const stars = typeof s.stars === "number" ? " · " + s.stars + " stars" : "";
          const extra = s.mode === "find" ? stars : " · explore";
          return "<li>" + when + " · stage " + s.stage + " · " + s.minutes + " min" + extra + "</li>";
        }).join("")
      : "<li>No sessions yet.</li>";
  }

  function renderStartFriends() {
    const row = $("start-friends");
    const a = NOTE_BY_ID.C4;
    const b = NOTE_BY_ID.Fs4;
    row.innerHTML =
      "<div class=\"logo-bubble\">" + faceSvg(a) + "</div>" +
      "<div class=\"logo-bubble\">" + faceSvg(b) + "</div>";
  }

  /* ---------- Events ---------- */
  $("btn-unlock").addEventListener("click", async () => {
    try {
      await unlockAudio();
      $("btn-unlock").disabled = true;
      $("btn-unlock").textContent = "Loading sounds…";
      await loadAllAudio();
      $("btn-unlock").hidden = true;
      fillStartStats();
      $("mode-choice").hidden = false;
    } catch (err) {
      $("btn-unlock").disabled = false;
      $("btn-unlock").textContent = "Tap to play";
      console.error(err);
    }
  });

  $("btn-play").addEventListener("click", () => startSession("find"));
  $("btn-explore").addEventListener("click", () => startSession("explore"));

  $("mode-toggle").addEventListener("click", () => {
    if (mode === "find") setMode("explore", { restart: false });
    else setMode("find", { restart: true });
  });

  $("btn-replay").addEventListener("click", () => {
    if (targetId && mode === "find") playNote(targetId);
  });

  $("btn-keep-playing").addEventListener("click", () => finishUnlock());

  $("btn-parent-entry").addEventListener("click", () => openGate("start"));
  $("btn-parent-play").addEventListener("click", () => openGate("play"));
  $("btn-parent-done").addEventListener("click", () => openGate("done"));
  $("btn-gate-back").addEventListener("click", () => showScreen(gateReturn));
  $("btn-parent-back").addEventListener("click", () => {
    if (gateReturn === "play" && sessionTimer) showScreen("play");
    else if (gateReturn === "done") showScreen("done");
    else if (gateReturn === "unlock") showScreen("unlock");
    else showScreen("start");
  });

  $("btn-again").addEventListener("click", () => {
    showScreen("start");
    if (unlocked) {
      $("btn-unlock").hidden = true;
      fillStartStats();
      $("mode-choice").hidden = false;
    }
  });

  $("sel-stage").addEventListener("change", () => {
    const v = clampStage($("sel-stage").value);
    state.stage = v;
    state.maxStage = Math.max(state.maxStage, v);
    state.recent = [];
    if (v < STAGES.length) state.allMastered = false;
    newNoteIds = [];
    focusNewUntil = 0;
    saveState();
    fillParent();
    if (currentScreen === "play") {
      renderBoard();
      if (mode === "find") nextFind();
    }
  });
  $("sel-minutes").addEventListener("change", () => {
    state.sessionMinutes = Number($("sel-minutes").value) || 4;
    saveState();
  });
  $("chk-names").addEventListener("change", () => {
    state.nameIt = $("chk-names").checked;
    document.body.classList.toggle("names-on", state.nameIt);
    saveState();
  });
  $("btn-unlock-next").addEventListener("click", () => {
    if (state.stage < STAGES.length) {
      const from = state.stage;
      const to = from + 1;
      state.stage = to;
      state.maxStage = Math.max(state.maxStage, to);
      state.recent = [];
      newNoteIds = addedNotes(from, to);
      focusNewUntil = 6;
      saveState();
      fillParent();
      if (currentScreen === "play") {
        renderBoard();
        if (mode === "find") nextFind();
      }
    }
  });
  $("btn-reset").addEventListener("click", () => {
    if (confirm("Clear all progress stored on this device?")) {
      state = defaultState();
      newNoteIds = [];
      focusNewUntil = 0;
      saveState();
      fillParent();
      fillStartStats();
    }
  });

  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("contextmenu", (e) => {
    if (!screens.parent.classList.contains("active")) e.preventDefault();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => { /* offline first visit is fine */ });
    });
  }

  /* Boot */
  renderStartFriends();
  fillStartStats();
  document.body.classList.toggle("names-on", !!state.nameIt);

  const params = new URLSearchParams(location.search);
  testMode = params.get("test") === "1";

  window.__pf = {
    getState: () => JSON.parse(JSON.stringify(state)),
    getTarget: () => targetId,
    getScreen: () => currentScreen,
    getMode: () => mode,
    buffers: () => Object.keys(buffers),
    isBusy: () => !!(findBusy || celebrating),
    isCelebrating: () => celebrating,
    startGame: () => startSession("find"),
    startExplore: () => startSession("explore"),
    tap: (id) => onTap(id),
    continueUnlock: () => finishUnlock(),
    setTestMode: (v) => { testMode = !!v; }
  };

  if (testMode) {
    unlocked = true;
    const stage = Number(params.get("stage") || 0);
    if (stage >= 1 && stage <= STAGES.length) {
      state.stage = stage;
      state.maxStage = Math.max(state.maxStage, stage);
      state.recent = [];
    }
    if (params.get("fresh") === "1") {
      state = defaultState();
      if (stage >= 1 && stage <= STAGES.length) {
        state.stage = stage;
        state.maxStage = stage;
      }
    }
    const hash = (location.hash || "#start").slice(1);
    loadAllAudio().catch(() => {});
    if (hash === "explore") {
      startSession("explore");
      if (sessionTimer) { clearInterval(sessionTimer); sessionTimer = null; }
    } else if (hash === "play" || hash === "find" || hash === "game") {
      startSession("find");
      if (sessionTimer) { clearInterval(sessionTimer); sessionTimer = null; }
    } else if (hash === "done") {
      $("done-summary").textContent = "You earned 8 stars this time. Nice listening. That's enough for now.";
      showScreen("done");
    } else if (hash === "parent") {
      showScreen("parent");
    } else if (hash === "gate") {
      openGate("start");
    } else if (hash === "unlock") {
      pendingAdvance = { from: 1, to: 2, newIds: ["A4"], all: false };
      showUnlock(pendingAdvance);
    } else {
      $("btn-unlock").hidden = true;
      fillStartStats();
      $("mode-choice").hidden = false;
      showScreen("start");
    }
  }
})();
