/* v7x: song modes call setSilent(true), so the groove is heard only in modes without songs.
   Pitch Friends shared drum beat: a quiet, synthesized WebAudio groove used by every mode.
   Kick, snare, clap and hats at 96 BPM in a two-bar loop, scheduled a little ahead on the
   audio clock. It has its own gain node, so it never sits in the note playback path (no
   added latency) and uses no recordings or voices. start() fades it in, duck(ms) lowers it
   while one of jj's note recordings rings, stop() fades it out. */
(function () {
  "use strict";
  var BPM = 96;
  var STEP_S = 60 / BPM / 4;
  var KICKS = [[0, 8, 10], [0, 6, 8]];

  function noiseBuf(c) {
    if (!c.__pfNoise) {
      var len = Math.floor(c.sampleRate * 0.6);
      var b = c.createBuffer(1, len, c.sampleRate);
      var d = b.getChannelData(0);
      var seed = 1234567;
      for (var i = 0; i < len; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 2147483647) * 2 - 1; }
      c.__pfNoise = b;
    }
    return c.__pfNoise;
  }
  function noiseHit(c, dest, t, type, freq, q, peak, dur) {
    var src = c.createBufferSource();
    src.buffer = noiseBuf(c);
    var f = c.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t, 0.05);
    src.stop(t + dur + 0.02);
  }
  function kick(c, dest, t, v) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.13);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.95 * v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + 0.32);
  }
  function snare(c, dest, t, v) {
    noiseHit(c, dest, t, "bandpass", 1900, 0.7, 0.55 * v, 0.16);
    var o = c.createOscillator(), g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.28 * v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + 0.12);
  }
  function clap(c, dest, t, v) {
    noiseHit(c, dest, t, "bandpass", 1500, 0.9, 0.4 * v, 0.03);
    noiseHit(c, dest, t + 0.014, "bandpass", 1500, 0.9, 0.4 * v, 0.03);
    noiseHit(c, dest, t + 0.03, "bandpass", 1400, 0.8, 0.5 * v, 0.14);
  }
  function hat(c, dest, t, v, open) {
    noiseHit(c, dest, t, "highpass", 7200, 0.7, 0.2 * v, open ? 0.2 : 0.05);
  }
  /* One 16th-note step of the two-bar loop (step 0..31). */
  function schedule(c, dest, t, step) {
    var bar = (step >> 4) & 1, s = step & 15;
    if (KICKS[bar].indexOf(s) >= 0) kick(c, dest, t, s === 0 ? 1 : 0.8);
    if (s === 4 || s === 12) snare(c, dest, t, 0.9);
    if (bar === 1 && s === 12) clap(c, dest, t, 0.8);
    if (s % 2 === 0) hat(c, dest, t, s % 4 === 0 ? 1 : 0.55, s === 14);
  }

  /* env: { ctx(): AudioContext|null, resume(): void, onChange(on): void } */
  function create(env) {
    var gainNode = null, timer = 0, next = 0, step = 0, on = false;
    var enabled = true, level = 0.24, duckLevel = 0.1;
    var silent = false; /* v7x: true in song modes: the clock runs but no drum sound is scheduled */

    function tick() {
      var c = env.ctx();
      if (!on || !c) return;
      if (c.state !== "running") { next = c.currentTime + 0.08; return; }
      if (next < c.currentTime - 0.05) next = c.currentTime + 0.02;
      while (next < c.currentTime + 0.16) {
        if (!silent) schedule(c, gainNode, next, step & 31);
        next += STEP_S;
        step += 1;
      }
    }
    function start(opts) {
      var c = env.ctx();
      if (opts) {
        if (opts.level) level = opts.level;
        if (opts.duck) duckLevel = opts.duck;
      }
      if (on || !enabled || !c) return false;
      try {
        if (!gainNode) {
          gainNode = c.createGain();
          gainNode.gain.value = 0.0001;
          gainNode.connect(c.destination);
        }
        env.resume();
        on = true;
        var now = c.currentTime;
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(0.0001, now);
        if (!silent) gainNode.gain.linearRampToValueAtTime(level, now + 0.5); /* v7x: stays muted in song modes */
        next = now + 0.08;
        step = 0;
        timer = setInterval(tick, 25);
        tick();
        if (env.onChange) env.onChange(true);
        return true;
      } catch (e) { on = false; return false; }
    }
    function stop(immediate) {
      if (timer) { clearInterval(timer); timer = 0; }
      if (!on) return;
      on = false;
      try {
        var c = env.ctx(), t = c.currentTime;
        gainNode.gain.cancelScheduledValues(t);
        gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), t);
        gainNode.gain.linearRampToValueAtTime(0.0001, t + (immediate ? 0.02 : 0.15));
      } catch (e) { /* ignore */ }
      if (env.onChange) env.onChange(false);
    }
    /* Lower the beat while a note rings, then bring it back. */
    function duck(ms) {
      var c = env.ctx();
      if (!on || !gainNode || !c || silent) return; /* v7x: never raise the gain in a silent song mode */
      try {
        var t = c.currentTime, g = gainNode.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(Math.max(0.0001, g.value), t);
        g.linearRampToValueAtTime(duckLevel, t + 0.03);
        g.setValueAtTime(duckLevel, t + ms / 1000);
        g.linearRampToValueAtTime(level, t + ms / 1000 + 0.6);
      } catch (e) { /* ignore */ }
    }
    /* v7x: song modes mute the audible groove but keep the silent 96 BPM clock and state running. */
    function setSilent(v) {
      v = !!v;
      if (v === silent) return;
      silent = v;
      if (!gainNode) return;
      try {
        var c = env.ctx(), t = c.currentTime, g = gainNode.gain;
        g.cancelScheduledValues(t);
        if (silent) {
          /* cut hits already scheduled up to 0.16 s ahead */
          g.setValueAtTime(Math.max(0.0001, g.value), t);
          g.linearRampToValueAtTime(0.0001, t + 0.02);
        } else if (on) {
          g.setValueAtTime(0.0001, t);
          g.linearRampToValueAtTime(level, t + 0.3);
        }
      } catch (e) { /* ignore */ }
    }
    function setEnabled(v) {
      enabled = !!v;
      if (!enabled) stop(false);
    }
    /* Offline render of the loop at a given level (test hook only). */
    function render(secs, lvl) {
      var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100;
      var oc = new OC(1, Math.floor(sr * secs), sr);
      var g = oc.createGain();
      g.gain.value = lvl || level;
      g.connect(oc.destination);
      var t = 0.05, st = 0;
      while (t < secs - 0.4) { schedule(oc, g, t, st & 31); t += STEP_S; st += 1; }
      return oc.startRendering().then(function (buf) {
        var d = buf.getChannelData(0), peak = 0, sum = 0;
        for (var i = 0; i < d.length; i++) { var a = Math.abs(d[i]); if (a > peak) peak = a; sum += d[i] * d[i]; }
        return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4) };
      });
    }
    return {
      start: start, stop: stop, duck: duck, setEnabled: setEnabled, render: render, setSilent: setSilent,
      isSilent: function () { return silent; },
      isOn: function () { return on; },
      isEnabled: function () { return enabled; },
      state: function () {
        return { on: on, enabled: enabled, silent: silent, step: step, level: level, duck: duckLevel, bpm: BPM,
          gain: gainNode ? +gainNode.gain.value.toFixed(3) : null };
      }
    };
  }
  window.PFBeat = { create: create, BPM: BPM };
})();
