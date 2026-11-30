/* Pitch Friends — one kids' game, Web Audio, localStorage only. */
(function () {
  "use strict";

  const NOTES = [
    { id: "C4",  name: "C",  color: "#E23B2F", face: "sun" },
    { id: "Cs4", name: "D♭", color: "#F0662A", face: "crystal" },
    { id: "D4",  name: "D",  color: "#F08A1F", face: "fox" },
    { id: "Ds4", name: "E♭", color: "#F0B400", face: "star" },
    { id: "E4",  name: "E",  color: "#E6C800", face: "chick" },
    { id: "F4",  name: "F",  color: "#7CB342", face: "leaf" },
    { id: "Fs4", name: "G♭", color: "#2E9B63", face: "tree" },
    { id: "G4",  name: "G",  color: "#1AA8A1", face: "fish" },
    { id: "Gs4", name: "A♭", color: "#2B7DE0", face: "bird" },
    { id: "A4",  name: "A",  color: "#4B5FE0", face: "flower" },
    { id: "As4", name: "B♭", color: "#8B4AD4", face: "butterfly" },
    { id: "B4",  name: "B",  color: "#D94A9A", face: "berry" }
  ];

  const NOTE_BY_ID = Object.fromEntries(NOTES.map((n) => [n.id, n]));

  const NATURALS = ["C4", "D4", "E4", "F4", "G4", "A4", "B4"];
  const FLATS = ["Cs4", "Ds4", "Fs4", "Gs4", "As4"];

  const STAGES = [
    { id: 1, notes: ["C4", "G4"] },
    { id: 2, notes: ["C4", "E4", "G4"] },
    { id: 3, notes: ["C4", "E4", "G4", "A4"] },
    { id: 4, notes: ["C4", "D4", "E4", "G4", "A4"] },
    { id: 5, notes: ["C4", "D4", "E4", "F4", "G4", "A4"] },
    { id: 6, notes: ["C4", "D4", "E4", "F4", "G4", "A4", "B4"] },
    { id: 7, notes: ["C4", "Cs4", "D4", "E4", "F4", "Fs4", "G4", "A4", "B4"] },
    { id: 8, notes: ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "B4"] },
    { id: 9, notes: ["C4", "Cs4", "D4", "Ds4", "E4", "F4", "Fs4", "G4", "Gs4", "A4", "As4", "B4"] }
  ];

  const STORE_KEY = "pitchFriends.v5";
  const APP_VERSION = "5";
  const STREAK_NEED = 3;

  function defaultState() {
    return { stage: 1, stars: 0, streak: 0, allUnlocked: false };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return defaultState();
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function clampStage(n) {
    n = Number(n) || 1;
    return Math.max(1, Math.min(STAGES.length, n));
  }

  let state = loadState();
  let unlocked = false;
  let audioCtx = null;
  let masterGain = null;
  let buffers = {};
  let currentVoice = null;
  let targetId = null;
  let findBusy = false;
  let celebrating = false;
  let testMode = false;
  let currentScreen = "start";
  let focusNewUntil = 0;
  let newNoteIds = [];
  let pendingAdvance = null;
  let autoUnlockTimer = 0;

  const $ = (id) => document.getElementById(id);
  const screens = {
    start: $("screen-start"),
    play: $("screen-play"),
    unlock: $("screen-unlock")
  };

  function later(ms, fn) {
    const t = testMode ? 0 : ms;
    if (t <= 0) { fn(); return 0; }
    return setTimeout(fn, t);
  }

  function showScreen(name) {
    currentScreen = name;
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
    if (!currentVoice || !audioCtx) { currentVoice = null; return; }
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

  function playNote(id) {
    if (FLATS.includes(id) && !allNaturalsUnlocked()) return;
    const buf = buffers[id];
    if (!buf || !audioCtx) return;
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
    };
    src.start(0);
    markPlaying(id);
  }

  /* ---------- Board / HUD ---------- */
  function unlockedIds() {
    return new Set(STAGES[clampStage(state.stage) - 1].notes);
  }

  function addedNotes(fromStage, toStage) {
    const prev = new Set((STAGES[fromStage - 1] || { notes: [] }).notes);
    return (STAGES[toStage - 1] || { notes: [] }).notes.filter((id) => !prev.has(id));
  }

  function friendButton(n, open) {
    const locked = !open.has(n.id);
    return `<button type="button" class="friend${locked ? " locked" : ""}" data-note="${n.id}" aria-label="${n.name}${locked ? " (locked)" : ""}" ${locked ? "tabindex='-1'" : ""} style="--friend:${n.color}">
        <div class="art">${faceSvg(n)}</div>
        <div class="label">${n.name}</div>
        <div class="sparks" aria-hidden="true"></div>
      </button>`;
  }

  function renderBoard() {
    const board = $("board");
    const open = unlockedIds();
    const naturalBtns = NATURALS.map((id) => friendButton(NOTE_BY_ID[id], open));
    const flatBtns = FLATS.map((id) => friendButton(NOTE_BY_ID[id], open));
    board.innerHTML =
      '<div class="group naturals">' +
        '<div class="group-row four">' + naturalBtns.slice(0, 4).join("") + "</div>" +
        '<div class="group-row three">' + naturalBtns.slice(4).join("") + "</div>" +
      "</div>" +
      '<div class="group flats">' +
        '<div class="group-row five">' + flatBtns.join("") + "</div>" +
      "</div>";
    board.querySelectorAll(".friend:not(.locked)").forEach((btn) => {
      btn.addEventListener("click", () => onTap(btn.dataset.note));
    });
    updateHud();
  }

  function friendEl(id) {
    return document.querySelector('.friend[data-note="' + id + '"]');
  }

  function clearPlaying() {
    document.querySelectorAll(".friend.playing").forEach((el) => el.classList.remove("playing"));
  }

  function markPlaying(id) {
    clearPlaying();
    const el = friendEl(id);
    if (el && !el.classList.contains("locked")) el.classList.add("playing");
  }

  function celebrateTap(id) {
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

  function updateHud() {
    $("star-count").textContent = String(state.stars);
    if (state.allUnlocked || state.stage >= STAGES.length) {
      $("stage-chip").textContent = "All notes";
    } else {
      $("stage-chip").textContent = "Stage " + state.stage;
    }
    const dots = $("streak-dots").querySelectorAll("i");
    dots.forEach((el, i) => el.classList.toggle("on", i < state.streak));
    $("streak-dots").setAttribute("aria-valuenow", String(state.streak));
    if (state.allUnlocked) {
      $("streak-dots").setAttribute("aria-label", "Streak " + state.streak);
    } else {
      $("streak-dots").setAttribute("aria-label", state.streak + " of " + STREAK_NEED + " to new notes");
    }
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
    if (state.stars > 0 || state.stage > 1) {
      el.hidden = false;
      const bits = [];
      if (state.allUnlocked) bits.push("All notes unlocked");
      else bits.push("Stage " + state.stage + " of " + STAGES.length);
      bits.push(state.stars + (state.stars === 1 ? " star" : " stars"));
      el.textContent = bits.join(" · ");
    } else {
      el.hidden = true;
    }
  }

  /* ---------- Game ---------- */
  function allNaturalsUnlocked() {
    const open = unlockedIds();
    return NATURALS.every((id) => open.has(id));
  }

  function pickTarget() {
    let pool = STAGES[clampStage(state.stage) - 1].notes.slice();
    if (!allNaturalsUnlocked()) {
      pool = pool.filter((id) => !FLATS.includes(id));
    }
    if (!pool.length) pool = ["C4", "G4"];
    let pick = null;
    if (focusNewUntil > 0 && newNoteIds.length) {
      focusNewUntil -= 1;
      if (Math.random() < 0.7) {
        let focusPool = newNoteIds.slice();
        if (!allNaturalsUnlocked()) focusPool = focusPool.filter((id) => !FLATS.includes(id));
        if (focusPool.length) pick = focusPool[Math.floor(Math.random() * focusPool.length)];
      }
    }
    if (pick && FLATS.includes(pick) && !allNaturalsUnlocked()) pick = null;
    if (!pick) {
      const candidates = pool.length > 1 ? pool.filter((id) => id !== targetId) : pool;
      pick = candidates[Math.floor(Math.random() * candidates.length)];
    }
    if (FLATS.includes(pick) && !allNaturalsUnlocked()) pick = pool[0] || "C4";
    return pick;
  }

  function nextFind() {
    targetId = pickTarget();
    findBusy = false;
    later(testMode ? 0 : 280, () => {
      if (targetId && currentScreen === "play") playNote(targetId);
    });
  }

  function tryAdvance() {
    if (state.streak < STREAK_NEED) return false;
    if (state.stage < STAGES.length) {
      const from = state.stage;
      const to = from + 1;
      state.stage = to;
      state.streak = 0;
      if (to >= STAGES.length) state.allUnlocked = true;
      newNoteIds = addedNotes(from, to);
      focusNewUntil = 4;
      saveState();
      pendingAdvance = { from, to, newIds: newNoteIds.slice(), all: to >= STAGES.length };
      return true;
    }
    return false;
  }

  function showUnlock(info) {
    celebrating = true;
    findBusy = true;
    if (autoUnlockTimer) { clearTimeout(autoUnlockTimer); autoUnlockTimer = 0; }
    if (info.all) {
      $("unlock-kicker").textContent = "All notes";
      $("unlock-title").textContent = "You found all the friends!";
      $("unlock-blurb").textContent = "All twelve notes are unlocked. Keep playing for stars.";
      $("new-friends").innerHTML = info.newIds.map((id) => {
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
    if (!testMode) {
      autoUnlockTimer = setTimeout(() => finishUnlock(), 1800);
    }
  }

  function finishUnlock() {
    if (autoUnlockTimer) { clearTimeout(autoUnlockTimer); autoUnlockTimer = 0; }
    pendingAdvance = null;
    celebrating = false;
    findBusy = false;
    renderBoard();
    updateHud();
    showScreen("play");
    nextFind();
  }

  function onTap(id) {
    if (!unlocked) return;
    if (currentScreen !== "play") return;
    if (findBusy || celebrating || !targetId) return;
    if (!unlockedIds().has(id)) return;
    if (id === targetId) {
      findBusy = true;
      state.stars += 1;
      state.streak += 1;
      saveState();
      updateHud();
      popScore();
      playNote(id);
      celebrateTap(id);
      later(testMode ? 0 : 700, () => {
        if (tryAdvance()) {
          showUnlock(pendingAdvance);
        } else {
          findBusy = false;
          if (currentScreen === "play") nextFind();
        }
      });
    } else {
      state.streak = 0;
      saveState();
      updateHud();
      playNote(targetId);
    }
  }

  async function startGame() {
    $("btn-play").disabled = true;
    $("btn-play").textContent = "Loading sounds…";
    try {
      await unlockAudio();
      await loadAllAudio();
    } catch (err) {
      $("btn-play").disabled = false;
      $("btn-play").textContent = "Play";
      console.error(err);
      return;
    }
    celebrating = false;
    findBusy = false;
    renderBoard();
    updateHud();
    showScreen("play");
    nextFind();
  }

  /* ---------- Events ---------- */
  $("btn-play").addEventListener("click", () => { startGame(); });
  $("btn-replay").addEventListener("click", () => {
    if (targetId && currentScreen === "play") playNote(targetId);
  });
  $("btn-keep-playing").addEventListener("click", () => finishUnlock());

  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("contextmenu", (e) => e.preventDefault());



  /* Boot */
  $("start-friends").innerHTML =
    '<div class="logo-bubble">' + faceSvg(NOTE_BY_ID.C4) + "</div>" +
    '<div class="logo-bubble">' + faceSvg(NOTE_BY_ID.G4) + "</div>";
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
    isBusy: () => !!(findBusy || celebrating),
    isCelebrating: () => celebrating,
    startGame: () => startGame(),
    tap: (id) => onTap(id),
    continueUnlock: () => finishUnlock(),
    unlockedIds: () => Array.from(unlockedIds()),
    version: () => APP_VERSION,
    storeKey: () => STORE_KEY,
    noteName: (id) => (NOTE_BY_ID[id] || {}).name
  };

  if (testMode) {
    unlocked = true;
    if (params.get("fresh") === "1") {
      state = defaultState();
    }
    const stage = Number(params.get("stage") || 0);
    if (stage >= 1 && stage <= STAGES.length) {
      state.stage = stage;
      state.streak = 0;
      state.allUnlocked = stage >= STAGES.length;
    }
    const hash = (location.hash || "#start").slice(1);
    loadAllAudio().catch(() => {});
    if (hash === "play" || hash === "game") {
      renderBoard();
      updateHud();
      showScreen("play");
      nextFind();
    } else if (hash === "unlock") {
      pendingAdvance = { from: 1, to: 2, newIds: ["A4"], all: false };
      showUnlock(pendingAdvance);
    } else {
      fillStartStats();
      showScreen("start");
    }
  }
})();
