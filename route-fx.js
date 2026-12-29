/* Night route. No external dependencies. The media elements may also use embedded data URLs. */
(() => {
  'use strict';
  let enabled = false, paused = false, ac, mix, hiss, ready = false;
  const elements = {}, trims = {}, active = new Set(), last = Object.create(null);
  // Order matches the encounter IDs: werewolf, drowned corpse, shapeshifter, hag.
  const calls = ['wolf', 'dead', 'roar', 'hag'];
  const allow = () => enabled && !paused;
  const pitch = () => 0.91 + Math.random() * 0.18;
  const quiet = promise => { if (promise && promise.catch) promise.catch(() => {}); };

  function init() {
    if (ready) return;
    ready = true;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      ac = new Context();
      mix = ac.createGain();
      const lim = ac.createDynamicsCompressor();
      lim.threshold.value = -10;
      lim.knee.value = 8;
      lim.ratio.value = 5;
      lim.attack.value = 0.004;
      lim.release.value = 0.15;
      mix.connect(lim); lim.connect(ac.destination);
      hiss = ac.createBuffer(1, Math.ceil(ac.sampleRate * 2.7), ac.sampleRate);
      const samples = hiss.getChannelData(0);
      for (let i=0; i<samples.length; ++i) samples[i] = Math.random() * 2 - 1;
    } catch { ac = null; }
    for (const id of ['night', 'crash', ...calls]) {
      const el = elements[id] = document.getElementById(id);
      if (!el) continue;
      el.loop = id === 'night';
      // Direct media playback is essential when a file:// origin would silence a Web Audio source.
      if (ac) try {
        const url = new URL(el.currentSrc || el.src, document.baseURI);
        if (url.protocol === 'data:' || url.protocol === 'blob:' ||
          (url.protocol !== 'file:' && url.origin === location.origin)) {
          const g = ac.createGain();
          g.gain.value = 0;
          g.connect(mix);
          ac.createMediaElementSource(el).connect(g);
          trims[id] = g.gain;
        }
      } catch { /* use the native player */ }
      if (id !== 'night') {
        // Unlock every effect on one user gesture, including on mobile Safari.
        try { el.muted = true; quiet(el.play()); el.pause(); el.muted = false; } catch {}
      }
    }
  }

  function volume(id, value) {
    const p = trims[id], el = elements[id];
    if (p) {
      p.cancelScheduledValues(ac.currentTime);
      p.setValueAtTime(value, ac.currentTime);
    } else if (el) try { el.volume = value; } catch {}
  }

  function sync() {
    if (allow()) {
      init();
      if (ac) {
        quiet(ac.resume());
        mix.gain.value = 1;
      }
      const music = elements.night;
      if (music) {
        volume('night', .43);
        music.muted = false;
        if (music.paused) quiet(music.play());
      }
    } else if (ready) {
      if (ac) mix.gain.value = 0;
      for (const node of active) {
        try { node.stop(); node.disconnect(); } catch {}
      }
      active.clear();
      for (const key of Object.keys(last)) delete last[key];
      for (const [id, el] of Object.entries(elements)) if (el) {
        el.muted = true;
        el.pause();
        // Keep the ambience position across pauses. Never resume stale scare effects.
        if (id !== 'night' || !enabled) try { el.currentTime = 0; } catch {}
      }
      if (ac) quiet(ac.suspend());
    }
  }

  function cue(id, gain, rate, sustain = false) {
    const el = elements[id];
    if (!el) return;
    volume(id, gain);
    el.muted = false;
    try {
      el.preservesPitch = false;
      el.playbackRate = rate;
      if (!sustain || el.paused || el.currentTime > .95) el.currentTime = 0;
    } catch {}
    quiet(el.play());
  }

  // Pull the drone back during close mechanical noises and attacks.
  function duck(amount, hold) {
    const level = trims.night;
    if (!level) return;
    const t = ac.currentTime, current = level.value;
    level.cancelScheduledValues(t);
    level.setValueAtTime(current,t);
    level.linearRampToValueAtTime(amount, t+.055);
    level.setValueAtTime(amount,t+hold);
    level.linearRampToValueAtTime(.43,t+hold+.52);
  }

  // One shot with a swept resonance and independent attack, hold, and decay.
  // A positive Q shapes the buffered air noise. Q=0 gives a mechanical transient.
  function shot(delay, duration, level, f0, f1, q, attack=.006, hold=0) {
    if (!ac) return;
    const t = ac.currentTime + delay, end = t + duration;
    const source = q ? ac.createBufferSource() : ac.createOscillator();
    const env = ac.createGain();
    let freq;
    if (q) {
      source.buffer = hiss;
      const shape = ac.createBiquadFilter();
      shape.type = 'bandpass';
      shape.Q.value = q;
      freq = shape.frequency;
      source.connect(shape); shape.connect(env);
    } else {
      source.type = 'sine';
      freq = source.frequency;
      source.connect(env);
    }
    freq.setValueAtTime(f0,t);
    freq.exponentialRampToValueAtTime(f1,end);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(level,t+attack);
    if (hold) env.gain.linearRampToValueAtTime(level*.84,t+attack+hold);
    env.gain.exponentialRampToValueAtTime(.00005,end);
    env.connect(mix);
    active.add(source);
    source.onended = () => { active.delete(source); source.disconnect(); env.disconnect(); };
    if (q) source.start(t, Math.random() * .16);
    else source.start(t);
    source.stop(end+.004);
  }

  function catchBolt(t, power) {
    shot(t, .11, power*.57, 300, 70, 0, .002);
    shot(t, .09, power, 3200, 960, 1, .001);
    shot(t+.018, .16, power*.46, 1120, 900, 12, .003);
    shot(t+.046, .075, power*.43, 2100, 470, .75);
  }

  function creature(variant, gain, speed, sustain = false) {
    const id = elements[calls[variant]] ? calls[variant] : 'roar';
    for (const other of calls) {
      if (other !== id && elements[other] && !elements[other].paused) elements[other].pause();
    }
    cue(id, id === 'dead' ? gain * 1.24 : gain, speed, sustain);
  }

  function play(name, variant = 2) {
    if (!allow()) return;
    const now = performance.now();
    const key = name === 'step' ? 'step' : name + ':' + variant;
    if (now - last[key] < (name === 'step' ? 100 : name === 'drive' ? 900 : 58)) return;
    last[key] = now;
    if (ac && ac.state !== 'running') quiet(ac.resume());
    const p = pitch();
    switch (name) {
      case 'open':
        catchBolt(0, .12);
        shot(.04, .56, .135, 1200, 4450, .58, .036, .09);
        shot(.1, .46, .23, 150, 490, 2, .08, .11);
        shot(.395, .18, .087, 103, 44, 0);
        catchBolt(.42, .067);
        break;
      case 'shut':
        shot(0, .52, .11, 3600, 940, .6, .047, .13);
        shot(.05, .39, .21, 475, 185, 2.1, .065, .09);
        shot(.33, .29, .156, 142, 41, 0, .004);
        catchBolt(.347, .15);
        break;
      case 'step': {
        const near = Math.min(1,variant), gain = .14 + near*near*1.03;
        shot(0, .15, .043*gain, 121*p, 56, 0, .011);
        shot(.014, .19, .047*gain, (510+430*near)*p, 185, .9, .009);
        shot(.043, .115, .022*gain, (1760+700*near)*p, 1390, .74, .015);
        break;
      }
      case 'board':
        shot(0, .198, .076, 1350*p, 4100, .82, .033);
        catchBolt(.067, .115);
        shot(.127, .136, .068, 1830, 910, 4);
        break;
      case 'tower':
        duck(.24,.73);
        for(let i=0;i<8;i++){
          shot(i*.067,.085,.064+i*.007,(1970-i*108)*p,246,1.9,.003);
          shot(i*.067,.117,.077,141+i*10,49,0,.005);
        }
        shot(.31,.53,.127,870,2540,8.2,.18);
        break;
      case 'inverted':
        duck(.21,.6);
        for(let i=0;i<3;i++)shot(i*.185,.135,.102,2450,160,1.2,.004);
        shot(.17,.61,.105,1220,153,4.1,.07);
        break;
      case 'mantle':
        duck(.28,.65);
        shot(0,.54,.155,391,4400,.69,.072);
        for(let i=0;i<15;i++)shot(.15+i*.035,.079,.04,322*p,1430+i*41,2.1,.008);
        shot(.39,.55,.126,145,38,0,.035);
        break;
      case 'tentacles':
        duck(.26,.65);
        for(let i=0;i<12;i++){
          const a=Math.sin(i*17);
          shot(i*.049,.14,.064,600+280*a,145,3.8,.008);
          shot(i*.049+.016,.119,.052,86,261+57*a,0,.027);
        }
        shot(.09,.79,.13,398,67,2.55,.14);
        break;
      case 'vampire':
        duck(.18,.75);
        shot(0,.71,.12,5200,1270,1.07,.041);
        shot(.23,.59,.109,273,66,2.6,.062);
        shot(.43,.39,.082,3700,2300,12,.118);
        break;
      case 'change':
        duck(.25, .6);
        creature(variant, [.17, .18, .105, .13][variant] || .105, [.8, .83, .67, .82][variant] || .67);
        shot(0,.83,.09,265,1850*p,2.1,.42);
        shot(.04,.77,.081,1130,1900*p,23,.39);
        shot(.33,.56,.089,78,39,0,.061);
        break;
      case 'leap':
        duck(.2,.8);
        creature(variant, .36, [1.01, 1.06, 1.14, 1.09][variant] || 1.14);
        shot(0,.41,.19,164,45,0,.025);
        shot(0,.42,.2,410,2380,.63,.064);
        break;
      case 'impact':
        duck(.17,1.2);
        cue('crash',.69,1);
        creature(variant, .49, [.95, .95, .97, .99][variant] || .97, true);
        shot(.04,.64,.19,106,38,0);
        break;
      case 'breach':
        duck(.11,1.68);
        cue('crash',.82,.81);
        creature(variant, .62, [.87, .89, .84, .89][variant] || .84);
        shot(.015,.94,.19,91,33,0,.019);
        shot(.16,.71,.22,2170,440,2.9,.041);
        catchBolt(.47,.21);
        shot(.48,.75,.14,71,36,0);
        shot(.69,.75,.16,940,140,1.7,.1);
        break;
      case 'drive':
        duck(.32,1.8);
        // Two diesel revs, punctuated by a gear change, and the rising wash of wet tyres.
        shot(0,2.46,.17,170,700,.62,.22,1.67);
        shot(.16,2.29,.046,1030,2100,.59,.79,.78);
        for (const [t,d,a,b] of [[0,1.48,39,72],[1.14,1.32,51,78]]) {
          shot(t,d,.103,a,b,0,.11,d-.53);
          shot(t,d,.065,a*2.03,b*2.04,0,.09,d-.57);
          shot(t,d,.089,a*4,b*5,4,.18,d-.6);
        }
        catchBolt(1.13,.052);
        shot(2.07,.407,.072,2400,670,.86,.036,.035);
        break;
      case 'win':
        duck(.16,2.55);
        shot(0,.99,.096,2700,340,.57,.07,.07);
        catchBolt(.29,.11);
        shot(.32,2.34,.067,380,1470,.94,.6,.23);
        shot(.52,1.64,.077,3600,3270,31,.014);
        break;
    }
  }

  window.FX = {
    enable(on) { enabled = !!on; sync(); },
    pause(on) { paused = !!on; sync(); },
    play
  };
})();
