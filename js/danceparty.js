/* ===== Mode 42: Disco Paws Dance Party — Pixar-Style Video Dancers =====
   Ultra-simple, joyful toddler layout powered by 12 seamless-looping 3D animated videos:
   - Solo Hero Mode: ONE huge centered looping <video> dancer (C4..B4) in a glowing spotlight stage.
   - Dance Together Mode: 3 large synchronized looping <video> dancers side-by-side (or 2+1 pyramid
     on mobile portrait) grooving to 3-note harmony chords from jj's real chromatic recordings.
   - Tap anywhere on the stage/video to play jj's real recordings, burst musical sparkles on the
     overlay canvas, pulse the spotlight stage, and hear each animal's friendly spoken line.
   - Big < / > arrows + touch swipe left/right to cycle all 12 animals or 8 harmony trios.
   - Scale-degree numbers ONLY (1, ♭2, 2, ♭3, 3, 4, ♭5, 5, ♭6, 6, ♭7, 7) — never solfege.
*/
(function () {
  "use strict";

  var VOICE_KEYS = [
    "welcome", "party",
    "d00", "d01", "d02", "d03", "d04", "d05", "d06", "d07", "d08", "d09", "d10", "d11",
    "t0", "t1", "t2", "t3", "t4", "t5"
  ];

  var DANCERS = [
    { idx: 0,  id: "C4",  name: "C",  deg: "1",  short: "Pippa",   title: "Pippa the Ballet Bunny",      color: "#FF6B9D", accent: "#FFD6E7", voice: "d00", video: "video/danceparty/d00.mp4", poster: "video/danceparty/d00.jpg", line: "Pippa the bunny twirls on C!" },
    { idx: 1,  id: "Cs4", name: "D♭", deg: "♭2", short: "Tango",   title: "Tango the Salsa Flamingo",    color: "#FF5C7C", accent: "#FFE169", voice: "d01", video: "video/danceparty/d01.mp4", poster: "video/danceparty/d01.jpg", line: "Tango the flamingo salsas on D flat!" },
    { idx: 2,  id: "D4",  name: "D",  deg: "2",  short: "Waddles", title: "Waddles the Tap Penguin",     color: "#38BDF8", accent: "#FFE57F", voice: "d02", video: "video/danceparty/d02.mp4", poster: "video/danceparty/d02.jpg", line: "Waddles the penguin tap dances on D!" },
    { idx: 3,  id: "Ds4", name: "E♭", deg: "♭3", short: "Barnaby", title: "Barnaby the Breakdance Bear", color: "#F59E42", accent: "#6EE7FF", voice: "d03", video: "video/danceparty/d03.mp4", poster: "video/danceparty/d03.jpg", line: "Barnaby the bear breakdances on E flat!" },
    { idx: 4,  id: "E4",  name: "E",  deg: "3",  short: "Inky",    title: "Inky the Disco Octopus",      color: "#B85CFF", accent: "#5CF2E8", voice: "d04", video: "video/danceparty/d04.mp4", poster: "video/danceparty/d04.jpg", line: "Inky the octopus does the disco on E!" },
    { idx: 5,  id: "F4",  name: "F",  deg: "4",  short: "Foxy",    title: "Foxy the Jazz-Hands Fox",     color: "#FF7B3B", accent: "#FFF099", voice: "d05", video: "video/danceparty/d05.mp4", poster: "video/danceparty/d05.jpg", line: "Foxy does jazz hands on F!" },
    { idx: 6,  id: "Fs4", name: "G♭", deg: "♭5", short: "Odette",  title: "Odette the Waltzing Swan",    color: "#67E8F9", accent: "#FFF5C0", voice: "d06", video: "video/danceparty/d06.mp4", poster: "video/danceparty/d06.jpg", line: "Odette the swan waltzes on G flat!" },
    { idx: 7,  id: "G4",  name: "G",  deg: "5",  short: "Jazzy",   title: "Jazzy the Moonwalk Cat",      color: "#818CF8", accent: "#FDE047", voice: "d07", video: "video/danceparty/d07.mp4", poster: "video/danceparty/d07.jpg", line: "Jazzy the cat moonwalks on G!" },
    { idx: 8,  id: "Gs4", name: "A♭", deg: "♭6", short: "Mochi",   title: "Mochi the Twirling Red Panda",color: "#E85D3F", accent: "#FFE169", voice: "d08", video: "video/danceparty/d08.mp4", poster: "video/danceparty/d08.jpg", line: "Mochi the red panda twirls on A flat!" },
    { idx: 9,  id: "A4",  name: "A",  deg: "6",  short: "Ribbit",  title: "Ribbit the Swing Frog",       color: "#4ADE80", accent: "#FFE45E", voice: "d09", video: "video/danceparty/d09.mp4", poster: "video/danceparty/d09.jpg", line: "Ribbit the frog swing dances on A!" },
    { idx: 10, id: "As4", name: "B♭", deg: "♭7", short: "Bombo",   title: "Bombo the Conga Elephant",    color: "#60A5FA", accent: "#FDBA74", voice: "d10", video: "video/danceparty/d10.mp4", poster: "video/danceparty/d10.jpg", line: "Bombo the elephant leads the conga on B flat!" },
    { idx: 11, id: "B4",  name: "B",  deg: "7",  short: "Kiki",    title: "Kiki the Hula Koala",         color: "#A78BFA", accent: "#5EEAD4", voice: "d11", video: "video/danceparty/d11.mp4", poster: "video/danceparty/d11.jpg", line: "Kiki the koala does the hula on B!" }
  ];

  // 8 lush 3-note harmony trios (scale-degree numbers ONLY, never solfege)
  var TRIOS = [
    { id: "cmaj",  name: "C Major",  degrees: "1 · 3 · 5",  slotDegs: ["1", "3", "5"],  notes: [0, 4, 7],  color: "#FF6B9D", voice: "t0",    line: "C major! Dance together!" },
    { id: "fmaj",  name: "F Major",  degrees: "1 · 3 · 5",  slotDegs: ["1", "3", "5"],  notes: [5, 9, 0],  color: "#FF8A3D", voice: "party", line: "F major harmony! Dance together!" },
    { id: "gmaj",  name: "G Major",  degrees: "1 · 3 · 5",  slotDegs: ["1", "3", "5"],  notes: [7, 11, 2], color: "#38BDF8", voice: "party", line: "G major harmony! Dance together!" },
    { id: "amin",  name: "A Minor",  degrees: "1 · ♭3 · 5", slotDegs: ["1", "♭3", "5"], notes: [9, 0, 4],  color: "#C084FC", voice: "t3",    line: "A minor! Dance together!" },
    { id: "dmin",  name: "D Minor",  degrees: "1 · ♭3 · 5", slotDegs: ["1", "♭3", "5"], notes: [2, 5, 9],  color: "#34D399", voice: "party", line: "D minor! Tap and swing together!" },
    { id: "ebmaj", name: "E♭ Major", degrees: "1 · 3 · 5",  slotDegs: ["1", "3", "5"],  notes: [3, 7, 10], color: "#F59E42", voice: "party", line: "E flat major! Groove together!" },
    { id: "bbmaj", name: "B♭ Major", degrees: "1 · 3 · 5",  slotDegs: ["1", "3", "5"],  notes: [10, 2, 5], color: "#60A5FA", voice: "party", line: "B flat major! Stomp and groove!" },
    { id: "emin",  name: "E Minor",  degrees: "1 · ♭3 · 5", slotDegs: ["1", "♭3", "5"], notes: [4, 7, 11], color: "#E879F9", voice: "party", line: "E minor! Twirl together!" }
  ];

  var preloadedUrls = {};
  function warmVideoCache(url) {
    if (!url || preloadedUrls[url]) return;
    preloadedUrls[url] = true;
    try {
      fetch(url, { mode: "same-origin" }).catch(function () {});
    } catch (e) { /* optional cache warm */ }
  }

  function makeVideoEl() {
    var v = document.createElement("video");
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.preload = "auto";
    v.setAttribute("muted", "");
    v.setAttribute("loop", "");
    v.setAttribute("autoplay", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.setAttribute("preload", "auto");
    return v;
  }

  function safePlay(v) {
    if (!v) return;
    v.muted = true;
    try {
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) { /* ignore autoplay race */ }
  }

  function setVideoDancer(v, dancer) {
    if (!v || !dancer) return;
    v.poster = dancer.poster;
    if (v.getAttribute("data-src") !== dancer.video) {
      v.setAttribute("data-src", dancer.video);
      v.src = dancer.video;
      v.load();
    }
    safePlay(v);
  }

  function pulseElement(el) {
    if (!el) return;
    el.classList.remove("dp-pulse");
    // Force reflow so rapid taps re-trigger the elastic bounce cleanly
    void el.offsetWidth;
    el.classList.add("dp-pulse");
  }

  function create(canvas, opts) {
    opts = opts || {};
    var onSolo = opts.onSolo || function () {};
    var onChord = opts.onChord || function () {};
    var onSpeak = opts.onSpeak || function () {};

    var screenEl = canvas.parentNode;
    var ctx = canvas.getContext("2d");
    var running = false;
    var rafId = 0;
    var lastTs = 0;
    var w = 800, h = 600, dpr = 1;

    var together = false;
    var dancerIdx = 0;
    var trioIdx = 0;
    var lastVoiceAt = 0;
    var particles = [];
    var arcs = [];
    var pointerDown = null;

    // Build clean semantic stage DOM inside #screen-danceparty (before the sparkle canvas)
    var root = screenEl.querySelector("#dp-stage-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "dp-stage-root";
      root.className = "dp-stage-root";
      screenEl.insertBefore(root, canvas);
    }
    root.innerHTML = "";

    // Header pill
    var header = document.createElement("div");
    header.className = "dp-header";
    var titlePill = document.createElement("div");
    titlePill.className = "dp-title-pill";
    var noteBadge = document.createElement("span");
    noteBadge.className = "dp-note-badge";
    var titleText = document.createElement("span");
    titleText.className = "dp-title-text";
    titlePill.appendChild(noteBadge);
    titlePill.appendChild(titleText);
    header.appendChild(titlePill);

    // Stage arena (tap anywhere to dance & sing)
    var arena = document.createElement("div");
    arena.className = "dp-stage-arena";

    // Solo video frame
    var soloWrap = document.createElement("div");
    soloWrap.className = "dp-solo-wrap";
    var soloVideo = makeVideoEl();
    var soloVig = document.createElement("div");
    soloVig.className = "dp-vignette";
    soloWrap.appendChild(soloVideo);
    soloWrap.appendChild(soloVig);

    // Harmony Trio 3-video stage
    var trioWrap = document.createElement("div");
    trioWrap.className = "dp-trio-wrap dp-hidden";
    var trioSlots = [];
    for (var s = 0; s < 3; s++) {
      var slot = document.createElement("div");
      slot.className = "dp-trio-slot" + (s === 1 ? " dp-center-slot" : "");
      var tv = makeVideoEl();
      var tvig = document.createElement("div");
      tvig.className = "dp-vignette";
      var label = document.createElement("div");
      label.className = "dp-slot-label";
      slot.appendChild(tv);
      slot.appendChild(tvig);
      slot.appendChild(label);
      trioWrap.appendChild(slot);
      trioSlots.push({ el: slot, video: tv, label: label });
    }

    arena.appendChild(soloWrap);
    arena.appendChild(trioWrap);

    // Left & Right big arrows
    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "dp-arrow dp-arrow-prev";
    prevBtn.setAttribute("aria-label", "Previous dancer");
    prevBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "dp-arrow dp-arrow-next";
    nextBtn.setAttribute("aria-label", "Next dancer");
    nextBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // Bottom Dance Together button
    var footer = document.createElement("div");
    footer.className = "dp-footer";
    var togetherBtn = document.createElement("button");
    togetherBtn.type = "button";
    togetherBtn.className = "dp-together-btn";
    togetherBtn.textContent = "♫ Dance Together";
    footer.appendChild(togetherBtn);

    root.appendChild(header);
    root.appendChild(arena);
    root.appendChild(prevBtn);
    root.appendChild(nextBtn);
    root.appendChild(footer);

    function resize() {
      var rect = screenEl.getBoundingClientRect();
      w = Math.max(320, rect.width || window.innerWidth || 800);
      h = Math.max(320, rect.height || window.innerHeight || 600);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    function speakSafe(key, text, force) {
      var now = performance.now();
      if (!force && now - lastVoiceAt < 1100) return;
      lastVoiceAt = now;
      onSpeak(key, text);
    }

    function preloadAdjacent() {
      if (!together) {
        var prevD = DANCERS[(dancerIdx - 1 + DANCERS.length) % DANCERS.length];
        var nextD = DANCERS[(dancerIdx + 1) % DANCERS.length];
        warmVideoCache(prevD.video);
        warmVideoCache(nextD.video);
      } else {
        var nextT = TRIOS[(trioIdx + 1) % TRIOS.length];
        for (var i = 0; i < nextT.notes.length; i++) {
          warmVideoCache(DANCERS[nextT.notes[i]].video);
        }
      }
    }

    function syncStageDOM() {
      if (!together) {
        var d = DANCERS[dancerIdx];
        root.style.setProperty("--dp-glow", d.color);
        root.style.setProperty("--dp-accent", d.accent);
        noteBadge.textContent = d.name + " · " + d.deg;
        titleText.textContent = d.title;

        soloWrap.classList.remove("dp-hidden");
        trioWrap.classList.add("dp-hidden");
        for (var k = 0; k < trioSlots.length; k++) {
          try { trioSlots[k].video.pause(); } catch (e) {}
        }
        setVideoDancer(soloVideo, d);

        togetherBtn.classList.remove("is-together");
        togetherBtn.textContent = "♫ Dance Together";
      } else {
        var tr = TRIOS[trioIdx];
        root.style.setProperty("--dp-glow", tr.color);
        root.style.setProperty("--dp-accent", "#FFE88A");
        noteBadge.textContent = tr.degrees;
        titleText.textContent = tr.name + " Harmony";

        soloWrap.classList.add("dp-hidden");
        trioWrap.classList.remove("dp-hidden");
        try { soloVideo.pause(); } catch (e) {}

        for (var i = 0; i < 3; i++) {
          var td = DANCERS[tr.notes[i]];
          var sl = trioSlots[i];
          sl.el.style.setProperty("--slot-glow", td.color);
          sl.label.innerHTML =
            '<span>' + td.short + '</span><span class="dp-slot-deg">' + td.name + ' · ' + tr.slotDegs[i] + '</span>';
          setVideoDancer(sl.video, td);
        }

        togetherBtn.classList.add("is-together");
        togetherBtn.textContent = "★ Solo Dance";
      }
      preloadAdjacent();
    }

    function spawnBurst(cx, cy, color, accent, count) {
      var glyphs = ["♪", "♫", "★", "✦"];
      var n = count || 20;
      for (var i = 0; i < n; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = 95 + Math.random() * 230;
        var roll = Math.random();
        particles.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 50,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          rot: (Math.random() - 0.5) * 0.7,
          vrot: (Math.random() - 0.5) * 4.5,
          size: roll < 0.48 ? (22 + Math.random() * 14) : (7 + Math.random() * 7),
          kind: roll < 0.48 ? "note" : (roll < 0.82 ? "star" : "dot"),
          glyph: glyphs[i % glyphs.length],
          color: i % 3 === 0 ? "#FFE88A" : (i % 3 === 1 ? color : accent),
          life: 0.9 + Math.random() * 0.55,
          maxLife: 1.45
        });
      }
      if (particles.length > 110) particles.splice(0, particles.length - 110);
    }

    function spawnHarmonyArcs() {
      var pts = [];
      for (var i = 0; i < trioSlots.length; i++) {
        var r = trioSlots[i].el.getBoundingClientRect();
        pts.push({ x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 });
      }
      if (pts.length === 3) {
        arcs.push({ a: pts[0], b: pts[1], color: "#FF70C8", life: 0.85, maxLife: 0.85 });
        arcs.push({ a: pts[1], b: pts[2], color: "#5EEAD4", life: 0.85, maxLife: 0.85 });
        arcs.push({ a: pts[0], b: pts[2], color: "#FFE88A", life: 0.85, maxLife: 0.85 });
      }
    }

    function triggerDance(withVoice, tapX, tapY) {
      if (!together) {
        var d = DANCERS[dancerIdx];
        safePlay(soloVideo);
        pulseElement(soloWrap);
        onSolo(d.idx);
        var r = soloWrap.getBoundingClientRect();
        var bx = typeof tapX === "number" ? tapX : (r.left + r.width * 0.5);
        var by = typeof tapY === "number" ? tapY : (r.top + r.height * 0.45);
        spawnBurst(bx, by, d.color, d.accent, 24);
        if (withVoice) speakSafe(d.voice, d.line, false);
      } else {
        var tr = TRIOS[trioIdx];
        onChord(tr.notes);
        for (var i = 0; i < trioSlots.length; i++) {
          var td = DANCERS[tr.notes[i]];
          safePlay(trioSlots[i].video);
          pulseElement(trioSlots[i].el);
          var sr = trioSlots[i].el.getBoundingClientRect();
          spawnBurst(sr.left + sr.width * 0.5, sr.top + sr.height * 0.45, td.color, td.accent, 11);
        }
        spawnHarmonyArcs();
        if (withVoice) speakSafe(tr.voice, tr.line, false);
      }
    }

    function stepSelection(dir) {
      if (!together) {
        dancerIdx = (dancerIdx + dir + DANCERS.length) % DANCERS.length;
      } else {
        trioIdx = (trioIdx + dir + TRIOS.length) % TRIOS.length;
      }
      syncStageDOM();
      triggerDance(true);
    }

    function setTogether(flag) {
      together = !!flag;
      syncStageDOM();
      triggerDance(true);
    }

    function onPrevClick(e) { e.stopPropagation(); stepSelection(-1); }
    function onNextClick(e) { e.stopPropagation(); stepSelection(1); }
    function onTogetherClick(e) { e.stopPropagation(); setTogether(!together); }

    function onArenaPointerDown(e) {
      pointerDown = { x: e.clientX, y: e.clientY, t: performance.now() };
    }
    function onWindowPointerUp(e) {
      if (!pointerDown || !running) return;
      var dx = e.clientX - pointerDown.x;
      var dy = e.clientY - pointerDown.y;
      var dt = performance.now() - pointerDown.t;
      pointerDown = null;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25 && dt < 700) {
        stepSelection(dx < 0 ? 1 : -1);
      } else if (Math.abs(dx) < 28 && Math.abs(dy) < 28) {
        triggerDance(true, e.clientX, e.clientY);
      }
    }
    function onKeyDown(e) {
      if (!running || e.repeat) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); stepSelection(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepSelection(1); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); triggerDance(true); }
    }

    function drawStar(c, x, y, rad, rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      for (var i = 0; i < 10; i++) {
        var r = i % 2 === 0 ? rad : rad * 0.44;
        var a = (i * Math.PI) / 5 - Math.PI * 0.5;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
      c.restore();
    }

    function loop(ts) {
      if (!running) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Draw harmony connecting rainbow arcs
      for (var a = arcs.length - 1; a >= 0; a--) {
        var ar = arcs[a];
        ar.life -= dt;
        if (ar.life <= 0) { arcs.splice(a, 1); continue; }
        var alpha = Math.max(0, ar.life / ar.maxLife);
        var dx = Math.abs(ar.a.x - ar.b.x);
        var mx = (ar.a.x + ar.b.x) * 0.5 + (dx < 40 ? 48 : 0);
        var my = (ar.a.y + ar.b.y) * 0.5 - (dx < 40 ? 0 : 55);
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ar.color;
        ctx.lineWidth = 4 + alpha * 4;
        ctx.shadowColor = ar.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(ar.a.x, ar.a.y);
        ctx.quadraticCurveTo(mx, my, ar.b.x, ar.b.y);
        ctx.stroke();
        ctx.restore();
      }

      // Draw musical notes & sparkle particles
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.vy += 240 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        var pa = Math.min(1, p.life / (p.maxLife * 0.45));
        ctx.save();
        ctx.globalAlpha = pa;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        if (p.kind === "note") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot * 0.45);
          ctx.font = "900 " + Math.round(p.size) + "px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.glyph, 0, 0);
        } else if (p.kind === "star") {
          drawStar(ctx, p.x, p.y, p.size, p.rot);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;
      running = true;
      lastTs = 0;
      particles = [];
      arcs = [];
      resize();
      syncStageDOM();

      window.addEventListener("resize", resize);
      prevBtn.addEventListener("click", onPrevClick);
      nextBtn.addEventListener("click", onNextClick);
      togetherBtn.addEventListener("click", onTogetherClick);
      arena.addEventListener("pointerdown", onArenaPointerDown);
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("keydown", onKeyDown);

      // Gentle welcome & current dancer's note
      if (!together) onSolo(DANCERS[dancerIdx].idx);
      else onChord(TRIOS[trioIdx].notes);
      speakSafe("welcome", "Welcome to Disco Paws Dance Party! Tap to dance!", true);
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (!running) return;
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      window.removeEventListener("resize", resize);
      prevBtn.removeEventListener("click", onPrevClick);
      nextBtn.removeEventListener("click", onNextClick);
      togetherBtn.removeEventListener("click", onTogetherClick);
      arena.removeEventListener("pointerdown", onArenaPointerDown);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      pointerDown = null;
      try { soloVideo.pause(); } catch (e) {}
      for (var i = 0; i < trioSlots.length; i++) {
        try { trioSlots[i].video.pause(); } catch (e) {}
      }
    }

    return {
      start: start,
      stop: stop,
      selectDancer: function (idx) {
        together = false;
        dancerIdx = ((idx % DANCERS.length) + DANCERS.length) % DANCERS.length;
        syncStageDOM();
        triggerDance(false);
      },
      selectTrio: function (idx) {
        together = true;
        trioIdx = ((idx % TRIOS.length) + TRIOS.length) % TRIOS.length;
        syncStageDOM();
        triggerDance(false);
      },
      triggerTroupe: function (idx) {
        together = true;
        trioIdx = ((idx % TRIOS.length) + TRIOS.length) % TRIOS.length;
        syncStageDOM();
        triggerDance(true);
      },
      setTogether: setTogether,
      triggerTap: function () { triggerDance(false); },
      getState: function () {
        var activeVideos = together ? trioSlots.map(function (s) { return s.video; }) : [soloVideo];
        return {
          running: running,
          together: together,
          dancerIdx: dancerIdx,
          trioIdx: trioIdx,
          dancer: DANCERS[dancerIdx],
          trio: TRIOS[trioIdx],
          viewport: { w: w, h: h },
          videos: activeVideos.map(function (v) {
            return {
              src: v.getAttribute("data-src"),
              readyState: v.readyState,
              videoWidth: v.videoWidth,
              videoHeight: v.videoHeight,
              paused: v.paused
            };
          })
        };
      }
    };
  }

  // ===== Menu Card Preview Thumbnail (real 3D dancer posters) =====
  function drawPreview(canvas) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(180, rect.width || 240);
    var h = Math.max(64, rect.height || 84);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");

    function paintBase() {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#24104d");
      bg.addColorStop(1, "#0f0628");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    paintBase();

    var picks = [0, 4, 7]; // Pippa Bunny, Inky Octopus, Jazzy Cat
    var imgs = [];
    var loaded = 0;

    function renderAll() {
      paintBase();
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var sz = Math.min(h - 10, (w - 28) / 3);
      var gap = (w - sz * 3) / 4;
      for (var i = 0; i < picks.length; i++) {
        var im = imgs[i];
        var d = DANCERS[picks[i]];
        var x = gap + i * (sz + gap);
        var y = (h - sz) * 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + sz * 0.5, y + sz * 0.5, sz * 0.5, 0, Math.PI * 2);
        ctx.clip();
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.drawImage(im, x, y, sz, sz);
        }
        ctx.restore();
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + sz * 0.5, y + sz * 0.5, sz * 0.5 - 1, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (var i = 0; i < picks.length; i++) {
      var im = new Image();
      im.onload = function () {
        loaded++;
        if (loaded >= 1) renderAll();
      };
      im.src = DANCERS[picks[i]].poster;
      imgs.push(im);
    }
  }

  window.DiscoPawsDance = {
    create: create,
    drawPreview: drawPreview,
    VOICE_KEYS: VOICE_KEYS,
    DANCERS: DANCERS,
    TRIOS: TRIOS
  };
})();
