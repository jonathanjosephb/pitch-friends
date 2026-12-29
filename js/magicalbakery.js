/* Mode 51: Blue's Magical Bakery — one continuous interactive animated bakery movie. */
(function () {
  "use strict";
  const VERSION = "v9s";
  const NOTES = ["C4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","A4","As4","B4"];
  const LABELS = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
  const COLORS = ["#ff5d73","#ff8a4c","#ffb52e","#f5d742","#a6df55","#45d6a0","#32c8e8","#5b9dff","#8b7cff","#c66cf0","#f56bc1","#ff6f91"];
  const RAINBOW = ["#ff4f70","#ff9d32","#ffe45c","#69e58c","#43d5ff","#7c83ff","#e66cff"];
  const SCENES = [{"start":0.0,"sing":"movie1_sing","singText":"Can you sing it with me, Blue? Laaa!"},{"start":17.416667},{"start":23.333333,"sing":"movie3_sing","singText":"Sing it, Blue! Sing along with the cupcake!"},{"start":39.208333},{"start":45.125},{"start":51.041667,"sing":"movie6_sing","singText":"Your turn to sing!"},{"start":63.583333},{"start":69.5},{"start":75.416667,"sing":"movie9_sing","singText":"Can you sing it with me, Blue?"},{"start":89.0},{"start":94.916667},{"start":100.833333,"sing":"movie12_sing","singText":"Sing at the birthday party, Blue! Your turn!"}];
  const TOTAL = 116.875;
  const VOICE_KEYS = NOTES.map((_, i) => "movie" + (i + 1)).concat(SCENES.filter(s => s.sing).map(s => s.sing));
  const QUIET_MS = 2600;
  const EFFECTS = ["sprinkles","frosting","berries","stars","toss"];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function create(root, opts) {
    const posterUrl = "video/magicalbakery/poster.jpg?v=" + VERSION;
    const videoUrl = "video/magicalbakery/episode.mp4?v=" + VERSION;
    const stage = document.createElement("div");
    stage.className = "mb-stage";
    stage.innerHTML =
      '<div class="mb-ambient" aria-hidden="true"><img class="mb-ambient-img" alt=""><canvas class="mb-ambient-canvas" width="96" height="170"></canvas></div>' +
      '<div class="mb-film"><img class="mb-poster" alt="" draggable="false"><video class="mb-video" autoplay muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video><div class="mb-flash"></div></div>' +
      '<canvas class="mb-fx" aria-hidden="true"></canvas>' +
      '<div class="mb-pill" aria-live="off"><span class="mb-pill-note">C</span><span class="mb-pill-title">Pancake Morning</span></div>' +
      '<div class="mb-caption" aria-live="polite"></div>' +
      '<div class="mb-controls"><button type="button" class="mb-pause" aria-label="Pause episode">Ⅱ</button><div class="mb-progress" role="progressbar" aria-label="Episode progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="mb-progress-fill"></div></div><button type="button" class="mb-skip" aria-label="Skip to next scene">⏭</button></div>' +
      '<div class="mb-end" hidden><div class="mb-end-title">Yummy! The End</div><button type="button" class="mb-replay">▶ Watch Again</button></div>';
    root.prepend(stage);
    const q = (s) => stage.querySelector(s);
    const video = q(".mb-video"), poster = q(".mb-poster");
    const canvas = q(".mb-fx"), ctx = canvas.getContext("2d");
    const ambientImg = q(".mb-ambient-img"), ambient = q(".mb-ambient-canvas"), actx = ambient.getContext("2d");
    const pill = q(".mb-pill"), pillNote = q(".mb-pill-note"), pillTitle = q(".mb-pill-title");
    const caption = q(".mb-caption"), pauseBtn = q(".mb-pause"), skipBtn = q(".mb-skip");
    const progress = q(".mb-progress"), fill = q(".mb-progress-fill");
    const end = q(".mb-end"), replay = q(".mb-replay"), flash = q(".mb-flash");
    const titles = opts.scenes.map(s => s.title);

    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = false;
    video.preload = "auto";
    ["autoplay","muted","playsinline","webkit-playsinline"].forEach(a => video.setAttribute(a, ""));
    video.setAttribute("aria-label", "Blue's Magical Bakery animated movie");

    let active = false, userPaused = false, ended = false;
    let audioQueue = [];
    let generation = 0, chapter = -1, busy = false, pending = -1;
    let raf = 0, poll = 0, lastFrame = 0, lastAmbient = 0, lastPlay = 0;
    let width = 1, height = 1, dpr = 1;
    let particles = [], rings = [], badges = [];
    let taps = 0, log = [], mainVoices = new Set(), tapVoices = [];
    let compressor = null, limiter = null, busCtx = null;
    let startedAudio = false;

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
      if (!v || v.done) return;
      const ac = v.ac, t = ac.currentTime;
      try {
        v.gain.gain.cancelScheduledValues(t);
        v.gain.gain.setValueAtTime(v.gain.gain.value, t);
        v.gain.gain.linearRampToValueAtTime(0, t + seconds);
        v.entry.cut = true;
        v.src.stop(t + seconds + .01);
      } catch (e) { /* already stopped */ }
    }

    function playBuffer(kind, i, buffer, volume) {
      const ac = audio();
      if (!active || !ac || !buffer) return Promise.resolve();
      return new Promise(resolve => {
        const src = ac.createBufferSource();
        const gain = ac.createGain();
        const t = ac.currentTime;
        src.buffer = buffer;
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.linearRampToValueAtTime(volume, t + .012);
        src.connect(gain);
        gain.connect(compressor);
        const entry = {kind, chapter:i, note:LABELS[i], id:NOTES[i], start:performance.now(), videoStart:video.currentTime, duration:buffer.duration, end:null, cut:false};
        log.push(entry);
        if (log.length > 300) log.shift();
        const v = {src, gain, ac, entry, done:false, finish:null};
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
        if (kind === "tap") tapVoices.push(v); else mainVoices.add(v);
        src.start(t);
      });
    }

    function stopAudio() {
      [...mainVoices, ...tapVoices].forEach(v => {
        v.src.onended = null;
        try { v.src.stop(); } catch (e) {}
        v.entry.cut = true;
        v.finish();
      });
      mainVoices.clear();
      tapVoices = [];
    }

    function wait(ms, gen) {
      return new Promise(resolve => {
        let remaining = ms, prev = performance.now();
        function tick() {
          if (!active || gen !== generation) { resolve(false); return; }
          const now = performance.now();
          if (!userPaused && (!video.paused || ended)) remaining -= now - prev;
          prev = now;
          if (remaining <= 0) resolve(true);
          else setTimeout(tick, Math.min(40, Math.max(10, remaining)));
        }
        setTimeout(tick, Math.min(40, ms));
      });
    }

    function chapterAt(t) {
      let i=0;
      while(i+1<SCENES.length && t+.0001>=SCENES[i+1].start) i++;
      return i;
    }

    async function runChapter(i) {
      const gen = generation;
      busy = true;
      pending = -1;
      try {
        const speaking = playBuffer("narration", i, opts.voice(VOICE_KEYS[i]), .92);
        caption.textContent = opts.scenes[i].narration;
        caption.classList.add("is-visible");
        await speaking;
        if (!active || gen !== generation) return;
        caption.classList.remove("is-visible");
        if (!await wait(250, gen)) return;
        while (active && gen === generation && tapVoices.some(v => !v.done && v.entry.chapter !== i)) {
          if (!await wait(40, gen)) return;
        }
        if (!active || gen !== generation) return;
        pill.classList.add("is-singing");
        await playBuffer("note", i, opts.note(NOTES[i]), .82);
        if (!active || gen !== generation) return;
        pill.classList.remove("is-singing");
        if (SCENES[i].sing) {
          if (!await wait(300, gen)) return;
          caption.textContent = SCENES[i].singText;
          caption.classList.add("is-visible");
          await playBuffer("singalong", i, opts.voice(SCENES[i].sing), .92);
          if (!active || gen !== generation) return;
          caption.classList.remove("is-visible");
          if (!await wait(150, gen)) return;
          pill.classList.add("is-singing");
          await playBuffer("singalong-note", i, opts.note(NOTES[i]), .82);
          if (!active || gen !== generation) return;
          pill.classList.remove("is-singing");
          // Quiet room for Blue to sing along.
          if (!await wait(QUIET_MS, gen)) return;
        }
        if (!await wait(250, gen)) return;
      } finally {
        if (gen === generation) {
          busy = false;
          if (active) {
            if (audioQueue.length) {
              const next = audioQueue.shift();
              pending = audioQueue.length ? audioQueue[audioQueue.length-1] : -1;
              runChapter(next);
            } else if (ended) showEnd();
          }
        }
      }
    }

    function showEnd() {
      if (!active || !ended) return;
      end.hidden = false;
      caption.classList.remove("is-visible");
      pauseBtn.textContent = "▶";
      pauseBtn.setAttribute("aria-label", "Watch episode again");
    }

    function sync() {
      if (!active) return;
      const t = video.currentTime || 0;
      const i = chapterAt(t);
      if (i !== chapter) {
        chapter = i;
        pillNote.textContent = LABELS[i];
        pillTitle.textContent = titles[i];
        pill.style.setProperty("--mb-color", COLORS[i]);
        if (startedAudio) {
          if (busy) { audioQueue.push(i); pending = i; }
          else runChapter(i);
        }
      }
      if (!startedAudio && !video.paused && video.readyState >= 2 && t > 0) {
        startedAudio = true;
        runChapter(i);
      }
      const d = video.duration || (12 * 154 / 24 - 11 * 12 / 24);
      const pct = Math.max(0, Math.min(100, t / d * 100));
      fill.style.transform = "scaleX(" + (pct / 100) + ")";
      progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    }

    function reveal() {
      if (active && video.readyState >= 2 && !video.paused && video.currentTime > 0) {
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
    ["playing","timeupdate"].forEach(ev => video.addEventListener(ev, () => { reveal(); sync(); }));
    video.addEventListener("pause", () => {
      if (active && !userPaused && !ended && !video.ended) setTimeout(() => tryPlay(false), 80);
    });
    video.addEventListener("ended", () => {
      if (!active) return;
      ended = true;
      fill.style.transform = "scaleX(1)";
      progress.setAttribute("aria-valuenow", "100");
      if (!busy && pending < 0) showEnd();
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
      rings.push({x, y, age:0, life:1.05, color:pick(["#ff9ec7","#fff3df","#b9f0dc","#d8b8ff"]), max:78 * scale, frosting:true});
      const count = type === "sprinkles" ? 54 : 42;
      for (let j = 0; j < count; j++) {
        const a = (j / count) * Math.PI * 2 + rand(-.12,.12);
        const speed = rand(100, 390) * scale;
        let shape = "spark", color = RAINBOW[j % RAINBOW.length];
        let vx = Math.cos(a) * speed, vy = Math.sin(a) * speed;
        let gravity = 260, size = rand(4, 9) * scale, life = rand(.75, 1.45);
        if (type === "fireworks") {
          shape = j % 5 === 0 ? "star" : "spark";
        } else if (type === "stars") {
          shape = "star"; color = pick(["#fff3a6","#ffd84d","#fffbe6","#ffbf36"]);
          size = rand(5, 13) * scale; gravity = 180;
        } else if (type === "bubbles") {
          shape = "bubble"; size = rand(7, 20) * scale;
          vx *= .48; vy = vy * .48 - 100; gravity = -65; life = rand(.8, 1.5);
        } else if (type === "confetti") {
          shape = "confetti"; size = rand(4, 8) * scale;
          vy = -Math.abs(vy) * .85 - 100; gravity = 520; life = rand(1, 1.7);
        } else if (type === "hearts") {
          shape = j % 3 === 0 ? "note" : "heart";
          color = shape === "note" ? pick(["#fff5b8","#ffffff","#a8f0ff"]) : pick(["#ff5f91","#ff85b3","#ffb0d0","#f56cff"]);
          size = rand(8, 17) * scale; vx *= .55; vy = -Math.abs(vy) * .55 - 70; gravity = -35;
        }
        if (type === "sprinkles") {
          shape = j % 7 === 0 ? "star" : "confetti";
          size = rand(3.5, 6.5) * scale;
        } else if (type === "frosting") {
          shape = j % 3 === 0 ? "confetti" : "drop";
          color = pick(["#ff8fc0","#fff4dc","#a9efd5","#cbb5ff","#ffd6e8"]);
          size = rand(5, 12) * scale;
        } else if (type === "berries") {
          shape = j % 3 === 0 ? "berry" : j % 3 === 1 ? "confetti" : "star";
          size = shape === "berry" ? rand(9, 16) * scale : size;
          vy = -Math.abs(vy) * .8 - 100; gravity = 420;
        } else if (type === "toss") {
          shape = j % 4 === 0 ? "berry" : j % 4 === 1 ? "star" : "confetti";
          if (shape === "berry") size = rand(8, 13) * scale;
        }
        if (shape === "spark") { shape = "confetti"; size = rand(3.5, 6) * scale; }
        particles.push({x,y,vx,vy,gravity,size,color,shape,berry:j%3,age:0,life,rot:rand(0,6.28),vr:rand(-8,8),phase:rand(0,6.28)});
      }
      if (type === "toss" || type === "berries") {
        for (let j=0;j<3;j++) {
          particles.push({x:x+(j-1)*35,y:Math.min(height-30,y+150),vx:(j-1)*-20,vy:-390-j*25,gravity:520,size:22*scale,color:"#f43d50",shape:"berry",berry:j,age:0,life:1.35,rot:rand(-.4,.4),vr:rand(-3,3),phase:0});
        }
      }
      if (particles.length > 650) particles.splice(0, particles.length - 650);
      if (badges.length > 10) badges.shift();
      if (rings.length > 24) rings.splice(0, rings.length - 24);
      const fr = flash.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      flash.style.setProperty("--fx", (x + rr.left - fr.left) + "px");
      flash.style.setProperty("--fy", (y + rr.top - fr.top) + "px");
      flash.style.setProperty("--mb-color", COLORS[i]);
      if (flash.animate) flash.animate([{opacity:.85},{opacity:0}], {duration:450,easing:"ease-out"});
    }

    function draw(now) {
      if (!active) return;
      const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : 1 / 60;
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);
      rings = rings.filter(r => (r.age += dt) < r.life);
      particles = particles.filter(p => (p.age += dt) < p.life);
      badges = badges.filter(b => (b.age += dt) < b.life);

      for (const r of rings) {
        if (r.age < 0) continue;
        if (r.frosting) {
          const k=r.age/r.life;
          ctx.save();ctx.globalAlpha=Math.max(0,1-k);
          ctx.translate(r.x,r.y);ctx.rotate(k*1.8);
          const grow=Math.min(1,.25+k*3);
          ctx.beginPath();
          for(let j=0;j<=70;j++){
            const t=j/70, a=t*Math.PI*4.5, rad=(5+t*r.max)*grow;
            const px=Math.cos(a)*rad, py=Math.sin(a)*rad*.78;
            if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
          }
          ctx.lineCap="round";ctx.lineJoin="round";
          ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=15;ctx.stroke();
          ctx.strokeStyle=r.color;ctx.lineWidth=11;ctx.stroke();
          ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=3;ctx.stroke();
          ctx.restore();continue;
        }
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
        } else if (p.shape === "heart") {
          ctx.rotate(Math.sin(p.age*5+p.phase)*.25);
          heartPath(ctx,p.size); ctx.fill();
          ctx.shadowBlur=0; ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=1.3; ctx.stroke();
        } else if (p.shape === "drop") {
          ctx.beginPath();ctx.arc(0,0,p.size,0,Math.PI*2);ctx.fill();
          ctx.shadowBlur=0;ctx.fillStyle="rgba(255,255,255,.8)";
          ctx.beginPath();ctx.arc(-p.size*.3,-p.size*.3,p.size*.28,0,Math.PI*2);ctx.fill();
        } else if (p.shape === "berry") {
          ctx.rotate(p.rot);ctx.shadowBlur=0;
          const z=p.size;
          if(p.berry===1){
            ctx.fillStyle="#5966dc";ctx.beginPath();ctx.arc(0,0,z*.8,0,Math.PI*2);ctx.fill();
            ctx.fillStyle="#30327f";starPath(ctx,0,-z*.1,z*.3,5,.5);ctx.fill();
          }else if(p.berry===2){
            ctx.strokeStyle="#3e9d3e";ctx.lineWidth=Math.max(1.5,z*.13);
            ctx.beginPath();ctx.moveTo(-z*.45,z*.2);ctx.quadraticCurveTo(-z*.1,-z*.8,z*.25,-z);ctx.quadraticCurveTo(z*.2,-z*.3,z*.45,z*.2);ctx.stroke();
            ctx.fillStyle="#e52345";
            ctx.beginPath();ctx.arc(-z*.45,z*.25,z*.52,0,Math.PI*2);ctx.arc(z*.45,z*.25,z*.52,0,Math.PI*2);ctx.fill();
          }else{
            ctx.fillStyle="#f23850";ctx.beginPath();ctx.moveTo(0,z);
            ctx.bezierCurveTo(-z*1.4,0,-z*.9,-z*.9,0,-z*.55);
            ctx.bezierCurveTo(z*.9,-z*.9,z*1.4,0,0,z);ctx.fill();
            ctx.fillStyle="#55b94d";starPath(ctx,0,-z*.6,z*.55,5,.4);ctx.fill();
            ctx.fillStyle="#ffe5a0";
            for(const [sx,sy] of [[-.35,-.1],[.3,-.1],[0,.2],[-.25,.4],[.3,.35]]){ctx.fillRect(sx*z,sy*z,Math.max(1,z*.09),Math.max(1.5,z*.15));}
          }
          ctx.fillStyle="rgba(255,255,255,.65)";ctx.beginPath();ctx.arc(-z*.35,-z*.25,z*.13,0,Math.PI*2);ctx.fill();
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
      const i=chapterAt(video.currentTime||0);
      const type=EFFECTS[taps % EFFECTS.length];
      taps++;
      burst(x-r.left,y-r.top,i,type);
      tryPlay(false);
      if (userPaused) return;
      const live=tapVoices.filter(v=>!v.done && !v.entry.cut);
      while(live.length>=3) fade(live.shift(),.08);
      const narrating=[...mainVoices].some(v=>(v.entry.kind==="narration" || v.entry.kind==="singalong"));
      playBuffer("tap",i,opts.note(NOTES[i]),narrating ? .24 : .43);
    }

    let lastTap=null;
    root.addEventListener("pointerdown", e => {
      if (!active) return;
      if (e.target.closest && e.target.closest("button")) { lastTap=null; return; }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      const now=performance.now();
      const isDouble=lastTap && now-lastTap.time<=340 && Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<=65;
      if(isDouble && !ended) {
        lastTap=null;
        skip();
        taps++;
        const rr=root.getBoundingClientRect();
        burst(e.clientX-rr.left,e.clientY-rr.top,chapterAt(video.currentTime||0));
        return;
      }
      lastTap={time:now,x:e.clientX,y:e.clientY};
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
      stopAudio();
      busy=false; pending=-1; audioQueue=[]; startedAudio=false;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      chapter=-1;
      video.currentTime=SCENES[i+1].start+.02;
      if(!userPaused) tryPlay(true);
    }

    function resetVisuals() {
      particles=[]; rings=[]; badges=[];
      ctx.clearRect(0,0,width,height);
    }

    function start() {
      generation++;
      stopAudio();
      active=true; userPaused=false; ended=false;
      busy=false; pending=-1; audioQueue=[]; startedAudio=false;
      taps=0; log=[];
      end.hidden=true;
      caption.classList.remove("is-visible");
      pill.classList.remove("is-singing");
      pauseBtn.textContent="Ⅱ";
      pauseBtn.setAttribute("aria-label","Pause episode");
      stage.classList.remove("is-paused");
      audio();
      resize(); resetVisuals();
      if(!video.getAttribute("src")) {
        poster.src=posterUrl; video.poster=posterUrl; ambientImg.src=posterUrl;
        video.src=videoUrl;
        video.load();
      } else {
        try { video.currentTime=0; } catch(e) {}
      }
      chapter=0;
      pillNote.textContent=LABELS[0]; pillTitle.textContent=titles[0];
      pill.style.setProperty("--mb-color",COLORS[0]);
      tryPlay(true);
      cancelAnimationFrame(raf); clearInterval(poll);
      lastFrame=0; raf=requestAnimationFrame(draw);
      poll=setInterval(()=>{
        if(!active) return;
        if(!userPaused && !ended && video.paused) tryPlay(false);
        reveal(); sync();
      },250);
    }

    function stop() {
      active=false; generation++;
      stopAudio();
      busy=false; pending=-1; audioQueue=[];
      video.pause();
      cancelAnimationFrame(raf); clearInterval(poll);
      const ac=opts.context();
      if(userPaused && ac) ac.resume().catch(()=>{});
      userPaused=false;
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
        return {active,userPaused,ended,chapter,note:LABELS[chapterAt(video.currentTime||0)],time:video.currentTime,duration:video.duration,paused:video.paused,ready:video.classList.contains("is-video-ready"),taps,particles:particles.length,busy,pending,log:log.map(x=>({...x}))};
      }
    };
  }
  window.MagicalBakery={create,VOICE_KEYS,NOTES};
})();
