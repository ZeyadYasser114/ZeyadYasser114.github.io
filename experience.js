/* ─────────────────────────────────────────────────────────────
   ZEYAD YASSER — THE WORKSHOP · experience.js
   Pointer-lock look. WASD to move. Click what glows.
   ───────────────────────────────────────────────────────────── */
import * as THREE from './vendor/three.module.js';

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}

/* ════════════ 1 · DOM & panel content ════════════ */
const canvas        = document.getElementById('scene');
const tooltip       = document.getElementById('tooltip');
const hint          = document.getElementById('hudHint');
const lockHint      = document.getElementById('lockHint');
const startOverlay  = document.getElementById('startOverlay');
const startFallback = document.getElementById('startFallback');
const panel         = document.getElementById('panel');
const panelBackdrop = document.getElementById('panelBackdrop');
const panelClose    = document.getElementById('panelClose');
const panelBack     = document.getElementById('panelBack');
const panelKicker   = document.getElementById('panelKicker');
const panelTitle    = document.getElementById('panelTitle');
const panelBody     = document.getElementById('panelBody');
const panelTags     = document.getElementById('panelTags');
const panelLinks    = document.getElementById('panelLinks');
const soundToggle   = document.getElementById('soundToggle');
const soundLabel    = soundToggle.querySelector('.hud-btn-label');
const stickBase     = document.getElementById('stickBase');
const stickKnob     = document.getElementById('stickKnob');

const GH = 'https://github.com/ZeyadYasser114';
const PROJECTS = [
  { name: 'CORTEX',        stage: 'IN DEV',  color: '#ffc27a', blurb: 'neuro-imaging ML, brain tumors' },
  { name: 'AERO-DELTA',    stage: 'LIVE',    color: '#7ce0a3', blurb: 'lunar south pole site picking' },
  { name: 'TODO CRUD API', stage: 'SHIPPED', color: '#8ec5ff', blurb: 'REST fundamentals, no clever tricks' },
  { name: 'ROBOT ARM',     stage: 'PROTO',   color: '#f2a0bd', blurb: 'articulated arm · claw end' },
  { name: 'SAP-1',         stage: 'MODEL',   color: '#d8c390', blurb: 'ben eater breadboard build' },
];
const PANELS = {
  about: {
    kicker: 'ABOUT',
    title: 'The person behind the screen',
    /* USER-DICTATED COPY: replace the spec rows below with Zeyad's final About text when it lands */
    body: `<p>Software &amp; embedded systems — machines that make life a little easier to understand, and the rare one that hums back.</p>
           <div class="spec">
             <div class="spec-row"><span>STUDIO</span><b>Meraki Studios · the making-things-with-friends half</b></div>
             <div class="spec-row"><span>BUILDING</span><b>CORTEX — neuro-imaging ML, brain tumors</b></div>
             <div class="spec-row"><span>BENCH</span><b>breadboard SAP-1 (Ben Eater) · robot arm, one servo at a time</b></div>
             <div class="spec-row"><span>INTO</span><b>physics · electronics · space · medicine</b></div>
             <div class="spec-row"><span>EXPERIENCE</span><b>NASA Space Apps · CORTEX · ToDo CRUD API shipped</b></div>
             <div class="spec-row"><span>MODE</span><b>developer by logic · creator by instinct</b></div>
           </div>`,
    tags: ['Python','C++','Java','C#','SQL','Embedded C','x86 Assembly','JavaScript','HTML / CSS','Git','Animation & design'],
    links: [
      { label:'GitHub — @ZeyadYasser114', href: GH + '?tab=repositories', primary:true },
      { label:'CORTEX', href: GH + '/CORTEX' },
      { label:'AERO-DELTA', href: 'https://rushing-cygnus-ijt5wua-omar-alshafai.vercel.app/' },
      { label:'TODO API', href: GH + '/Flyrank-ToDo-CRUD-API' },
    ],
    label: 'about me',
  },
  cortex: {
    kicker: 'MEDICAL AI',
    title: 'CORTEX',
    body: `<p>A neuro-imaging project: computer vision and machine learning applied to brain-tumor image classification.</p>
           <div class="spec">
             <div class="spec-row"><span>DOMAIN</span><b>medical imaging · MRI</b></div>
             <div class="spec-row"><span>METHOD</span><b>computer vision · ML classification</b></div>
             <div class="spec-row"><span>STATUS</span><b>research prototype</b></div>
           </div>
           <div class="spec-total"><span>TOTAL</span><b>1 × CORTEX</b></div>
           <p class="note">Research prototype. Not for clinical use.</p>`,
    tags: ['Medical software','Machine learning','Computer vision','Research'],
    links: [{ label:'Source on GitHub', href: GH + '/CORTEX', primary:true }],
    label: 'CORTEX · medical AI',
  },
  aero: {
    kicker: 'NASA SPACE APPS',
    title: 'AERO-DELTA',
    body: `<p>A landing-site picker for the lunar south pole — NASA's brief, our build.</p>
           <div class="spec">
             <div class="spec-row"><span>CONTEXT</span><b>NASA Space Apps Challenge</b></div>
             <div class="spec-row"><span>BRIEF</span><b>rank south-pole sites near 89.4° S</b></div>
             <div class="spec-row"><span>SCORING</span><b>sunlight availability · line of sight to Earth</b></div>
             <div class="spec-row"><span>MY PART</span><b>physics · logic · implementation</b></div>
           </div>
           <div class="spec-total"><span>TOTAL</span><b>1 × AERO-DELTA</b></div>`,
    tags: ['Space','Physics','NASA Space Apps','Team project'],
    links: [
      { label:'Open live project', href:'https://rushing-cygnus-ijt5wua-omar-alshafai.vercel.app/', primary:true },
      { label:'Source code', href:'https://github.com/Omar-Alshafai2/Aero-Delta' },
    ],
    label: 'AERO-DELTA · NASA Space Apps',
  },
  api: {
    kicker: 'BACKEND',
    title: 'ToDo CRUD API',
    body: `<p>A task API built on the fundamentals. Nothing clever, nothing hidden.</p>
           <div class="spec">
             <div class="spec-row"><span>LAYER</span><b>backend · REST</b></div>
             <div class="spec-row"><span>METHODS</span><b>create · read · update · delete</b></div>
             <div class="spec-row"><span>PROMISES</span><b>clear routes · honest status codes</b></div>
             <div class="spec-row"><span>STATUS</span><b>shipped · source on GitHub</b></div>
           </div>
           <div class="spec-total"><span>TOTAL</span><b>1 × TODO CRUD API</b></div>`,
    tags: ['JavaScript','REST API','Backend','CRUD'],
    links: [{ label:'Source on GitHub', href: GH + '/Flyrank-ToDo-CRUD-API', primary:true }],
    label: 'ToDo CRUD API · backend',
  },
  nasa: {
    kicker: 'NASA SPACE APPS CHALLENGE',
    title: 'The 48-hour fuse',
    body: `<p>NASA's global hackathon. One weekend, real data, teams shipping working things instead of slides.</p>
           <div class="spec">
             <div class="spec-row"><span>FORMAT</span><b>48 hours · global · NASA-hosted</b></div>
             <div class="spec-row"><span>BRIEF</span><b>lunar south-pole landing-site navigation</b></div>
             <div class="spec-row"><span>OUR ANSWER</span><b>AERO-DELTA</b></div>
           </div>
           <div class="spec-total"><span>TOTAL</span><b>1 × 48-HOUR FUSE</b></div>`,
    tags: ['NASA Space Apps','Hackathon','Team project'],
    links: [
      { label:'NASA Space Apps', href:'https://www.nasa.gov/spaceapps/', primary:true },
      { label:'AERO-DELTA live', href:'https://rushing-cygnus-ijt5wua-omar-alshafai.vercel.app/' },
      { label:'AERO-DELTA source', href:'https://github.com/Omar-Alshafai2/Aero-Delta' },
    ],
    label: 'NASA Space Apps poster',
  },
  hand: {
    kicker: 'HARDWARE',
    title: 'The robot arm',
    body: `<p>A small articulated arm in side profile — twin link cheeks, three servo joints, a hooked claw at the end.</p>
           <div class="spec">
             <div class="spec-row"><span>DRIVE</span><b>Arduino Uno · three hobby servos</b></div>
             <div class="spec-row"><span>BUILD</span><b>printed white links · black joints · orange hubs</b></div>
             <div class="spec-row"><span>MOTION</span><b>shoulder · elbow · wrist · grip</b></div>
           </div>
           <div class="spec-total"><span>TOTAL</span><b>1 × ROBOT ARM</b></div>
           <p class="note">First print. The claw pads are still hot glue.</p>`,
    tags: ['Arduino Uno','Servo ×3','Robot arm','Hot glue'],
    links: [{ label:'More on GitHub', href: GH + '?tab=repositories', primary:true }],
    label: 'the robot arm',
  },
  sap1: {
    kicker: 'COMPUTER ARCHITECTURE',
    title: 'SAP-1, the Ben Eater build',
    body: `<p>Ben Eater's eight-bit computer, wired by hand on half-size breadboards, done the way his videos do it.</p>
           <div class="spec">
             <div class="spec-row"><span>ISA</span><b>SAP-1 · sixteen bytes of RAM (6116)</b></div>
             <div class="spec-row"><span>LOGIC</span><b>74LS161 PC · 74LS173 A/B · 74LS283 in the pipes</b></div>
             <div class="spec-row"><span>MICROCODE</span><b>28C16 EEPROM, every wire placed twice</b></div>
             <div class="spec-row"><span>CLOCK</span><b>hand-stepped — watch one instruction land</b></div>
           </div>
           <div class="spec-total"><span>TOTAL</span><b>1 × SAP-1</b></div>
           <p class="note">Following Ben Eater's breadboard computer series. The 74LS283 ALU lands next.</p>`,
    tags: ['SAP-1','74LS logic','Breadboard','Ben Eater'],
    links: [{ label:'More on GitHub', href: GH + '?tab=repositories', primary:true }],
    label: 'the Ben Eater SAP-1',
  },
  letter: {
    kicker: 'CONTACT',
    title: 'Have something in mind?',
    body: `<p>Want to talk engineering, a project, or an idea worth exploring? My inbox is open.</p>
           <p>Best way in is email. GitHub is where the code lives.</p>`,
    tags: [],
    links: [
      { label:'Send me an email', href:'mailto:zeyad2007.4y@gmail.com', primary:true },
      { label:'GitHub', href: GH },
    ],
    label: 'write me a letter',
  },
};

/* ── User SFX drop-in slots (assets/sfx/, see assets/sfx/README.md) ──
   Priority chain per slot: your file in assets/sfx/ → bundled MIT-licensed
   sample from henryjeff/portfolio-website (assets/henry-sfx/, see its
   README) → local synth/Kenney fallback. */
const SFX_FILES = {
  mouseClick: 'assets/sfx/mouse-click.wav',
  mouseUp:    'assets/sfx/mouse-up.wav',
  pcOn:       'assets/sfx/pc-on.wav',
  errDing:    'assets/sfx/error-ding.wav',
  boot:       'assets/sfx/boot-chime.wav',
  door:       'assets/sfx/door-close.wav',
  tttWin:     'assets/sfx/tictactoe-win.wav',
};
const HENRY_SFX = {                       /* MIT © 2024 Henry Heffernan */
  mouseClick: 'assets/henry-sfx/mouse_down.mp3',
  mouseUp:    'assets/henry-sfx/mouse_up.mp3',
  boot:       'assets/henry-sfx/startup.mp3',
};
const SFX_GAIN = 0.66;   /* global SFX trim — keep UI quiet */
function playSfxChain(urls, volume, fallback) {
  const list = urls.filter(Boolean);
  const vol = (typeof volume === 'number' ? Math.min(Math.max(volume, 0), 1) : 0.75) * SFX_GAIN;
  const attempt = (i) => {
    if (i >= list.length) { if (fallback) fallback(); return; }
    try {
      const a = new Audio(list[i]);
      a.preload = 'auto';
      a.volume = vol;
      const p = a.play();
      if (p && p.catch) p.catch(() => attempt(i + 1));
    } catch (e) { attempt(i + 1); }
  };
  attempt(0);
}
function playSfx(name, volume, fallback) {
  playSfxChain([SFX_FILES[name], HENRY_SFX[name]], volume, fallback);
}

/* ════════════ 2 · Audio — synthesized, with a quiet room around it ════════════ */
const AudioKit = (() => {
  /* buffer is primed on module init (see loadClick at first unlock) */
  let ctx = null, master = null, reverb = null, wet = null, comp = null;
  let muted = false, noiseBuffer = null;

  const ensure = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
      master = ctx.createGain();
      master.gain.value = 0.66;
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.24;
      master.connect(comp);
      comp.connect(ctx.destination);
      /* generated impulse response: exponential noise decay, two channels */
      const rate = ctx.sampleRate, len = Math.floor(rate * 1.9);
      const ir = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
      }
      reverb = ctx.createConvolver(); reverb.buffer = ir;
      wet = ctx.createGain(); wet.gain.value = 0.22;
      master.connect(reverb); reverb.connect(wet); wet.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const getNoise = () => {
    if (noiseBuffer) return noiseBuffer;
    const len = ctx.sampleRate * 2;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    return noiseBuffer;
  };
  /* sampled UI click — Kenney Interface Sounds click_002, CC0, edited to sit faint but audible */
  let clickBuf = null, clickTried = false;
  const loadClick = () => {
    if (clickTried || typeof fetch !== 'function') return;
    clickTried = true;
    fetch(SFX_FILES.mouseClick)
      .then((r) => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .catch(() => fetch(HENRY_SFX.mouseClick).then((r) => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); }))
      .then((b) => { const c = ensure(); if (c) return new Promise((res, rej) => c.decodeAudioData(b, res, rej)); })
      .then((buf) => { if (buf) clickBuf = buf; })
      .catch(() => { /* stay on the synth fallback */ });
  };
  const synthClick = () => { noise(0.018, { freq: 2600, freqEnd: 1400, type: 'bandpass', Q: 3.4, gain: 0.028 }); tone(1400, 0.022, 'square', 0.011); };
  const tone = (freq, dur, type, gain, sweepTo, delay = 0) => {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (sweepTo) o.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.03);
  };
  const noise = (dur, { freq = 700, freqEnd = null, type = 'bandpass', Q = 0.9, gain = 0.09, delay = 0 } = {}) => {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource(); src.buffer = getNoise();
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = Q;
    f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.03);
  };
  /* ── rainy NYC night, muffled through the walls ──
     user drop-in wins: assets/sfx/rain-nyc.wav (looped, low-passed);
     else a synthesized city-rain bed: hushed noise, sub hum, rare
     distant thunder, a far horn down the avenue */
  let rainTried = false;
  const loadRain = () => {
    if (rainTried) return; rainTried = true;
    const file = 'assets/sfx/rain-nyc.wav';
    try {
      const a = new Audio(file);
      a.loop = true; a.preload = 'auto'; a.volume = 0.9;
      const probe = c2dProbe();
      if (!probe) { synthRain(); return; }
      const src = probe.createMediaElementSource(a);
      const lp = probe.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 720;
      const g = probe.createGain(); g.gain.value = 0.5;
      src.connect(lp); lp.connect(g); g.connect(master);
      a.play().catch(() => synthRain());
    } catch (e) { synthRain(); }
  };
  const c2dProbe = () => { try { return ensure(); } catch { return null; } };
  const synthRain = () => {
    const c = ensure(); if (!c) return;
    /* hushed rain bed */
    const src = c.createBufferSource(); src.buffer = getNoise(); src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 660;
    const g = c.createGain(); g.gain.value = 0.068;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = c.createGain(); lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start(); lfo.start();
    /* sub-bass city hum — the grid never sleeps */
    const sub = c.createOscillator(); sub.type = 'sine'; sub.frequency.value = 47;
    const sg = c.createGain(); sg.gain.value = 0.01;
    sub.connect(sg); sg.connect(master); sub.start();
    /* distant thunder, rare */
    const thunder = () => {
      noise(2.8, { freq: 88, freqEnd: 40, type: 'lowpass', gain: 0.05 });
      window.setTimeout(thunder, 26000 + Math.random() * 24000);
    };
    window.setTimeout(thunder, 9000 + Math.random() * 12000);
    /* a far horn down the avenue, muffled */
    const horn = () => {
      tone(370, 0.85, 'sine', 0.011, 362);
      tone(466, 0.85, 'sine', 0.008, 459);
      window.setTimeout(horn, 52000 + Math.random() * 42000);
    };
    window.setTimeout(horn, 23000 + Math.random() * 18000);
  };
  let stepFlip = false;
  return {
    unlock() { const c = ensure(); if (c) { loadRain(); loadClick(); } },
    isMuted: () => muted,
    toggle() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : 0.66, ctx.currentTime, 0.04); return muted; },
    hover:   () => tone(2900, 0.018, 'sine', 0.006),
    select:  () => { tone(659, 0.16, 'triangle', 0.038); tone(988, 0.22, 'sine', 0.026, undefined, 0.012); },
    open:    () => { tone(392, 0.32, 'sine', 0.04, 587); noise(0.34, { freq: 240, freqEnd: 1300, gain: 0.032 }); },
    close:   () => { tone(587, 0.26, 'sine', 0.034, 392); noise(0.28, { freq: 1200, freqEnd: 260, gain: 0.028 }); },
    back:    () => tone(523, 0.09, 'triangle', 0.028, 587),
    enter:   () => { [261.6, 329.6, 392, 523.25].forEach((f, i) => tone(f, 0.5, 'sine', 0.034, undefined, i * 0.075)); noise(0.7, { freq: 170, freqEnd: 850, type: 'lowpass', gain: 0.025, delay: 0.06 }); },
    lock:    () => { noise(0.028, { freq: 1500, type: 'bandpass', Q: 2.4, gain: 0.02 }); tone(178, 0.09, 'sine', 0.03); },
    unlockMouse: () => { noise(0.024, { freq: 900, type: 'bandpass', Q: 2.2, gain: 0.016 }); tone(132, 0.07, 'sine', 0.024); },
    pcOn:   () => { tone(196, 0.24, 'sine', 0.05, 392); tone(523, 0.42, 'sine', 0.028, undefined, 0.16); noise(0.45, { freq: 280, freqEnd: 2600, gain: 0.022, delay: 0.08 }); },
    pcOff:  () => { tone(392, 0.18, 'sine', 0.042, 185); noise(0.28, { freq: 1600, freqEnd: 240, gain: 0.018 }); },
    click:  () => {
      const c = ensure();
      if (!c) return;
      if (clickBuf) {
        const src = c.createBufferSource();
        src.buffer = clickBuf;
        const g = c.createGain();
        g.gain.value = 0.52;
        src.connect(g); g.connect(master);
        src.start();
        return;
      }
      loadClick();
      synthClick();
    },
    footstep() {
      stepFlip = !stepFlip;
      const jitter = 1 + (Math.random() - 0.5) * 0.16;
      noise(0.075, { freq: (stepFlip ? 610 : 450) * jitter, type: 'bandpass', Q: 1.5, gain: 0.062 });
      tone((stepFlip ? 95 : 74) * jitter, 0.055, 'sine', 0.022);
      noise(0.014, { freq: 2300 * jitter, type: 'highpass', gain: 0.006 });
    },
  };
})();

/* ════════════ 3 · Renderer / scene / camera ════════════ */
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  /* the inline BIOS boot script notices __roomReady never flips and shows
     the fallback card with the captured error message */
  startFallback.hidden = false;
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.Fog(0x05070a, 14, 30);

const EYE = 1.68;
const HOME_POS = new THREE.Vector3(0, EYE, 3.15);
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 60);
camera.position.copy(HOME_POS);
const playerPos = HOME_POS.clone();

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

scene.add(new THREE.HemisphereLight(0xbdd4dd, 0x241a12, 1.06));

const moon = new THREE.DirectionalLight(0xcfe0ff, 1.9);
moon.position.set(7.5, 5.4, -0.6);
moon.target.position.set(-1.5, 0.6, -2.4);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -6; moon.shadow.camera.right = 6;
moon.shadow.camera.top = 6;  moon.shadow.camera.bottom = -4;
moon.shadow.camera.near = 1; moon.shadow.camera.far = 22;
moon.shadow.bias = -0.0005;
scene.add(moon, moon.target);

const pendantLight = new THREE.PointLight(0xffd9b4, 13, 9, 2);
pendantLight.position.set(0, 3.28, -1.2);
scene.add(pendantLight);

const lampLight = new THREE.PointLight(0xffc98f, 5.6, 5.0, 2);
/* soft warm fill from the room side so shadows never go fully black */
const fillLight = new THREE.DirectionalLight(0xffe2c0, 0.32);
fillLight.position.set(-3, 4.2, 5.5);
scene.add(fillLight);
lampLight.position.set(-1.72, 1.34, -4.1);
lampLight.castShadow = true;
lampLight.shadow.mapSize.set(512, 512);
lampLight.shadow.bias = -0.002;
scene.add(lampLight);

const monitorLight = new THREE.PointLight(0x8fe0b6, 5.5, 4, 2);
monitorLight.position.set(0, 1.5, -3.85);
scene.add(monitorLight);

const neonLight = new THREE.PointLight(0xffc27a, 7, 5.5, 2);
neonLight.position.set(0, 3.15, 3.5);
scene.add(neonLight);

/* ════════════ 4 · Canvas-texture factory ════════════ */
const texRedraws = [];
function makeTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texRedraws.push(() => { draw(ctx, w, h); t.needsUpdate = true; });
  return t;
}
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => texRedraws.forEach(fn => fn()));
}
const std = (opts) => new THREE.MeshStandardMaterial(opts);
const box = (w, h, d, mat, x, y, z, parent = scene) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
};
const plane = (w, h, mat, x, y, z, parent = scene) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.receiveShadow = true;
  parent.add(m);
  return m;
};
const cylBetween = (a, b, r, mat, parent = scene) => {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  parent.add(m);
  return m;
};

/* ════════════ 5 · Room shell ════════════ */
const ROOM = { W: 11, H: 4.4, D: 9.6 };
const floorTex = makeTex(512, 512, (ctx) => {
  ctx.fillStyle = '#43301f'; ctx.fillRect(0, 0, 512, 512);
  const shades = ['#4a3524', '#3f2d1f', '#463322', '#402e20'];
  for (let r = 0; r < 8; r++) {
    const y = r * 64;
    ctx.fillStyle = shades[r % 4];
    ctx.fillRect(0, y, 512, 62);
    ctx.fillStyle = '#211610'; ctx.fillRect(0, y + 62, 512, 2);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(20,12,6,${0.12 + Math.random() * 0.22})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.6;
      ctx.beginPath();
      const gy = y + 8 + Math.random() * 48;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (Math.random() - 0.5) * 9, 340, gy + (Math.random() - 0.5) * 9, 512, gy + (Math.random() - 0.5) * 6);
      ctx.stroke();
    }
    const joint = (r * 173 + 90) % 512;
    ctx.fillStyle = '#211610'; ctx.fillRect(joint, y, 2, 62);
  }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(3, 3);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.W, ROOM.D), std({ map: floorTex, roughness: 0.82, metalness: 0.05 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat  = std({ color: 0x252d31, roughness: 0.96 });
const wallMatA = std({ color: 0x1f2725, roughness: 0.96 });
const ceilMat  = std({ color: 0x171c1a, roughness: 1 });

const backWall = plane(ROOM.W, ROOM.H, wallMatA, 0, ROOM.H / 2, -ROOM.D / 2);
const frontWall = plane(ROOM.W, ROOM.H, wallMat, 0, ROOM.H / 2, ROOM.D / 2);
frontWall.rotation.y = Math.PI;
const leftWall = plane(ROOM.D, ROOM.H, wallMat, -ROOM.W / 2, ROOM.H / 2, 0);
leftWall.rotation.y = Math.PI / 2;
/* right wall: rebuilt as segments around the balcony door below */
const ceiling = plane(ROOM.W, ROOM.D, ceilMat, 0, ROOM.H, 0);
ceiling.rotation.x = Math.PI / 2;
[backWall, frontWall, leftWall, ceiling].forEach(m => { m.receiveShadow = true; });

const bbMat = std({ color: 0x12171b, roughness: 0.6 });
box(ROOM.W, 0.1, 0.03, bbMat, 0, 0.05, -ROOM.D / 2 + 0.02);
box(ROOM.W, 0.1, 0.03, bbMat, 0, 0.05, ROOM.D / 2 - 0.02);
box(0.03, 0.1, ROOM.D, bbMat, -ROOM.W / 2 + 0.02, 0.05, 0);
box(0.03, 0.1, ROOM.D, bbMat, ROOM.W / 2 - 0.02, 0.05, 0);

const rugTex = makeTex(512, 512, (ctx) => {
  ctx.fillStyle = '#1b241f'; ctx.fillRect(0, 0, 512, 512);
  const rings = [[238, '#2a362e'], [200, '#1b241f'], [168, '#33413a'], [128, '#1b241f'], [92, '#2a362e'], [52, '#3a4a40']];
  rings.forEach(([r, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(256, 256, r, 0, Math.PI * 2); ctx.fill(); });
  ctx.strokeStyle = 'rgba(200,220,205,.28)'; ctx.setLineDash([4, 10]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(256, 256, 224, 0, Math.PI * 2); ctx.stroke();
});
const rug = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), std({ map: rugTex, roughness: 1 }));
rug.rotation.x = -Math.PI / 2;
rug.position.set(0, 0.006, -1.5);
rug.receiveShadow = true;
scene.add(rug);

/* ════════════ 6 · The balcony (right wall, walkable) ════════════ */
/* The wall is rebuilt as segments around a doorway onto a small night balcony
   above the city. Doorway: z in [-2.55, 0.05], floor to y = 3.02. */
const DOOR = { z0: -2.55, z1: 0.05, h: 3.02 };
const wallSegMat = wallMat;
const RWT = 0.14;   /* right wall thickness */
/* back segment (z -4.8 .. -2.55) */
box(RWT, ROOM.H, 2.25, wallSegMat, ROOM.W / 2, ROOM.H / 2, -3.675);
/* front segment (z 0.05 .. 4.8) */
box(RWT, ROOM.H, 4.75, wallSegMat, ROOM.W / 2, ROOM.H / 2, 2.425);
/* lintel above the doorway */
box(RWT, ROOM.H - DOOR.h, DOOR.z1 - DOOR.z0, wallSegMat, ROOM.W / 2, (ROOM.H + DOOR.h) / 2, (DOOR.z0 + DOOR.z1) / 2);

/* door frame — dark steel, with the two glass panels parked open outward */
const doorFrameMat = std({ color: 0x14181c, roughness: 0.45, metalness: 0.5 });
const dw = DOOR.z1 - DOOR.z0, dcz = (DOOR.z0 + DOOR.z1) / 2;
box(0.1, DOOR.h + 0.1, 0.09, doorFrameMat, ROOM.W / 2, (DOOR.h + 0.1) / 2, DOOR.z0 - 0.02);
box(0.1, DOOR.h + 0.1, 0.09, doorFrameMat, ROOM.W / 2, (DOOR.h + 0.1) / 2, DOOR.z1 + 0.02);
box(0.1, 0.09, dw + 0.2, doorFrameMat, ROOM.W / 2, DOOR.h + 0.045, dcz);
/* threshold */
box(0.16, 0.024, dw, std({ color: 0x6b5a2a, roughness: 0.35, metalness: 0.75 }), ROOM.W / 2, 0.012, dcz);
/* parked-open glass panels, one per jamb, angled against the outside wall */
const parkedGlass = std({ color: 0x9fc4d8, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.28 });
[[DOOR.z0 - 0.16, 0.32], [DOOR.z1 + 0.16, -0.32]].forEach(([pz, yaw]) => {
  const pane = box(0.03, 2.6, 1.02, parkedGlass, ROOM.W / 2 + 0.18, 1.3, pz);
  pane.rotation.y = yaw;
  const stile1 = box(0.045, 2.6, 0.05, doorFrameMat, ROOM.W / 2 + 0.18, 1.3, pz - 0.49);
  stile1.rotation.y = yaw;
  const stile2 = box(0.045, 2.6, 0.05, doorFrameMat, ROOM.W / 2 + 0.18, 1.3, pz + 0.49);
  stile2.rotation.y = yaw;
});

/* balcony slab + deck boards */
const slab = box(2.1, 0.16, 2.78, std({ color: 0x373d40, roughness: 0.9 }), 6.54, -0.082, dcz);
slab.castShadow = false;
const deckTex = makeTex(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#241a12'; ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 36) {
    ctx.fillStyle = ['#2b2015', '#261c12', '#30241a'][(y / 36) % 3];
    ctx.fillRect(0, y, w, 33);
    ctx.fillStyle = '#14100b'; ctx.fillRect(0, y + 33, w, 3);
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = `rgba(12,8,4,${0.2 + Math.random() * 0.3})`;
      ctx.lineWidth = 0.7 + Math.random();
      ctx.beginPath();
      const gy = y + 6 + Math.random() * 22;
      ctx.moveTo(0, gy); ctx.bezierCurveTo(w * 0.3, gy + (Math.random() - 0.5) * 5, w * 0.7, gy + (Math.random() - 0.5) * 5, w, gy);
      ctx.stroke();
    }
  }
});
deckTex.wrapS = deckTex.wrapT = THREE.RepeatWrapping;
deckTex.repeat.set(1.6, 1.6);
const deck = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.78), std({ map: deckTex, roughness: 0.85 }));
deck.rotation.x = -Math.PI / 2;
deck.position.set(6.54, 0.002, dcz);
deck.receiveShadow = true;
scene.add(deck);

/* railing — dark steel posts, timber handrail, welded mid-rails, kick plate */
const railPost = std({ color: 0x1b2126, roughness: 0.4, metalness: 0.65 });
const railWood = std({ color: 0x503a26, roughness: 0.6 });
const postAt = (x, z) => box(0.055, 1.02, 0.055, railPost, x, 0.51, z);
for (let z = DOOR.z0 - 0.03; z <= DOOR.z1 + 0.04; z += 0.44) postAt(7.47, z);
for (let x = 5.78; x <= 7.48; x += 0.42) { postAt(x, DOOR.z0 - 0.03); postAt(x, DOOR.z1 + 0.03); }
box(0.09, 0.075, DOOR.z1 - DOOR.z0 + 0.14, railWood, 7.47, 1.055, dcz);
box(DOOR.z1 - DOOR.z0 + 0.14, 0.075, 0.09, railWood, 6.53, 1.055, DOOR.z0 - 0.03);
box(DOOR.z1 - DOOR.z0 + 0.14, 0.075, 0.09, railWood, 6.53, 1.055, DOOR.z1 + 0.03);
box(0.05, 0.055, DOOR.z1 - DOOR.z0 + 0.1, railPost, 7.47, 0.6, dcz);
box(DOOR.z1 - DOOR.z0 + 0.1, 0.055, 0.05, railPost, 6.53, 0.6, DOOR.z0 - 0.03);
box(DOOR.z1 - DOOR.z0 + 0.1, 0.055, 0.05, railPost, 6.53, 0.6, DOOR.z1 + 0.03);
box(0.028, 0.2, DOOR.z1 - DOOR.z0 + 0.1, std({ color: 0x23282c, roughness: 0.55, metalness: 0.4 }), 7.455, 0.1, dcz);

/* skyline backdrop — unlit so it reads as pure emitted night */
const skylineTex = makeTex(2048, 1024, (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#01020a'); sky.addColorStop(0.42, '#050d1f'); sky.addColorStop(0.62, '#0d1a30');
  sky.addColorStop(0.74, '#232b3a'); sky.addColorStop(0.8, '#4a4034'); sky.addColorStop(0.86, '#241f18'); sky.addColorStop(1, '#05070c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * h * 0.55;
    ctx.fillStyle = `rgba(255,255,255,${0.18 + Math.random() * 0.72})`;
    const s = Math.random() > 0.94 ? 2.6 : 1.3;
    ctx.fillRect(Math.random() * w, y, s, s);
  }
  /* moon + halo */
  const mx = w * 0.78, my = h * 0.16;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 190);
  halo.addColorStop(0, 'rgba(226,236,252,.85)'); halo.addColorStop(0.3, 'rgba(190,205,230,.22)'); halo.addColorStop(1, 'rgba(190,205,230,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
  const mg = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 62);
  mg.addColorStop(0, '#f6f9ff'); mg.addColorStop(0.7, '#cdd5df'); mg.addColorStop(1, '#8b97a6');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 58, 0, Math.PI * 2); ctx.fill();
  /* horizon glow */
  const hg = ctx.createLinearGradient(0, h * 0.62, 0, h * 0.8);
  hg.addColorStop(0, 'rgba(255,178,102,0)'); hg.addColorStop(0.5, 'rgba(255,178,102,.16)'); hg.addColorStop(1, 'rgba(255,178,102,0)');
  ctx.fillStyle = hg; ctx.fillRect(0, h * 0.6, w, h * 0.22);
  /* far buildings */
  ctx.fillStyle = '#0a1220';
  let bx = 0;
  while (bx < w) { const bw = 30 + Math.random() * 90, bh = 60 + Math.random() * 170; ctx.fillRect(bx, h * 0.78 - bh, bw, bh + 4); bx += bw + 3; }
  /* near buildings + lit windows */
  let nx = -10;
  while (nx < w) {
    const bw = 46 + Math.random() * 110, bh = 130 + Math.random() * 300, top = h * 0.82 - bh;
    ctx.fillStyle = '#04060d';
    ctx.fillRect(nx, top, bw, bh + 6);
    const cols = Math.floor(bw / 12), rows = Math.floor(bh / 17);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.34) {
        ctx.fillStyle = Math.random() < 0.14 ? 'rgba(190,220,255,.9)' : 'rgba(255,192,116,.88)';
        ctx.fillRect(nx + 4 + c * 12, top + 8 + r * 17, 3.4, 4.6);
      }
    }
    if (Math.random() < 0.28) {   /* antenna with a beacon */
      const ax = nx + bw * (0.3 + Math.random() * 0.4);
      ctx.strokeStyle = '#04060d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax, top); ctx.lineTo(ax, top - 34 - Math.random() * 26); ctx.stroke();
      ctx.fillStyle = '#ff5040'; ctx.beginPath(); ctx.arc(ax, top - 36 - (ax % 20), 2.6, 0, Math.PI * 2); ctx.fill();
    }
    nx += bw + 4;
  }
});
const skyline = new THREE.Mesh(new THREE.PlaneGeometry(19, 9.5), new THREE.MeshBasicMaterial({ map: skylineTex }));
skyline.rotation.y = -Math.PI / 2;
skyline.position.set(12.6, 2.35, -1.25);
scene.add(skyline);
/* the street below — a midnight avenue, drawn once, unlit */
const streetTex = makeTex(2048, 768, (ctx, w, h) => {
  const asphalt = ctx.createLinearGradient(0, 0, 0, h);
  asphalt.addColorStop(0, '#0a0b0f'); asphalt.addColorStop(0.55, '#12131a'); asphalt.addColorStop(1, '#050608');
  ctx.fillStyle = asphalt; ctx.fillRect(0, 0, w, h);
  /* sidewalk bands top and bottom */
  [0, h - 74].forEach((y0) => {
    ctx.fillStyle = '#17181d'; ctx.fillRect(0, y0, w, 74);
    ctx.fillStyle = 'rgba(255,214,150,.16)'; ctx.fillRect(0, y0 === 0 ? 74 : h - 76, w, 2.5);
    for (let x = 0; x < w; x += 64) { ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y0 === 0 ? 0 : h - 74); ctx.lineTo(x, y0 === 0 ? 74 : h); ctx.stroke(); }
  });
  /* the road, two lanes each way */
  const roadTop = 150, roadBot = h - 150;
  ctx.fillStyle = '#13141a'; ctx.fillRect(0, roadTop, w, roadBot - roadTop);
  /* dashed centre line */
  ctx.fillStyle = 'rgba(232,214,150,.55)';
  for (let x = 30; x < w; x += 116) ctx.fillRect(x, h / 2 - 4, 58, 8);
  /* edge lines */
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, roadTop + 8, w, 4); ctx.fillRect(0, roadBot - 12, w, 4);
  /* warm pools under the streetlamps */
  for (let i = 0; i < 5; i++) {
    const lx = 180 + i * 400;
    const g = ctx.createRadialGradient(lx, h / 2, 10, lx, h / 2, 220);
    g.addColorStop(0, 'rgba(255,205,130,.34)'); g.addColorStop(0.5, 'rgba(255,190,110,.1)'); g.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 230, roadTop, 460, roadBot - roadTop);
    /* lamp posts on both kerbs */
    [roadTop - 6, roadBot + 2].forEach((y) => {
      ctx.fillStyle = '#1d1f26'; ctx.fillRect(lx - 3, y === roadTop - 6 ? y - 44 : y, 6, 46);
      const bg = ctx.createRadialGradient(lx, y === roadTop - 6 ? y - 46 : y + 46, 2, lx, y === roadTop - 6 ? y - 46 : y + 46, 26);
      bg.addColorStop(0, 'rgba(255,224,150,.95)'); bg.addColorStop(1, 'rgba(255,224,150,0)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(lx, y === roadTop - 6 ? y - 46 : y + 46, 26, 0, Math.PI * 2); ctx.fill();
    });
  }
  /* parked + moving cars, head and tail lights */
  const car = (cx, cy, dir, body) => {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.roundRect(cx, cy, 118, 34, 9); ctx.fill();
    ctx.fillStyle = '#0a0c12'; ctx.beginPath(); ctx.roundRect(cx + 18, cy + 6, 74, 20, 5); ctx.fill();
    const front = dir > 0 ? cx + 118 : cx;
    const back = dir > 0 ? cx : cx + 118;
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(front + (dir > 0 ? 2 : -2), cy + 10, 4.5, 0, Math.PI * 2); ctx.arc(front + (dir > 0 ? 2 : -2), cy + 24, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff4a3a';
    ctx.beginPath(); ctx.arc(back + (dir > 0 ? -2 : 2), cy + 10, 4, 0, Math.PI * 2); ctx.arc(back + (dir > 0 ? -2 : 2), cy + 24, 4, 0, Math.PI * 2); ctx.fill();
    /* light streak reflections on the asphalt */
    ctx.fillStyle = 'rgba(255,248,224,.12)'; ctx.fillRect(front - (dir > 0 ? 0 : 130), cy + 6, 130, 7); ctx.fillRect(front - (dir > 0 ? 0 : 130), cy + 20, 130, 7);
    ctx.fillStyle = 'rgba(255,74,58,.12)'; ctx.fillRect(back - (dir > 0 ? 130 : 0), cy + 8, 130, 6); ctx.fillRect(back - (dir > 0 ? 130 : 0), cy + 21, 130, 6);
  };
  car(150, roadTop + 34, 1, '#1c2430');
  car(880, roadBot - 76, -1, '#241a1c');
  car(1420, roadTop + 30, 1, '#1a2028');
  /* a crosswalk near the middle */
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  for (let i = 0; i < 6; i++) ctx.fillRect(980 + i * 26, roadTop + 14, 12, roadBot - roadTop - 28);
});
const street = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), new THREE.MeshBasicMaterial({ map: streetTex }));
street.rotation.x = -Math.PI / 2;
street.position.set(12.6, -2.2, -1.3);
scene.add(street);

/* string lights — two slack spans framing the view */
const stringMat = std({ color: 0x0c0c0c, roughness: 0.8 });
const bulbMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98a, emissiveIntensity: 1.9 });
const bulbGeo = new THREE.SphereGeometry(0.023, 8, 6);
[[new THREE.Vector3(5.56, 2.78, DOOR.z0 + 0.12), new THREE.Vector3(7.42, 2.14, dcz)],
 [new THREE.Vector3(5.56, 2.78, DOOR.z1 - 0.12), new THREE.Vector3(7.42, 2.14, dcz)]].forEach(([a, b]) => {
  const mid = a.clone().lerp(b, 0.5); mid.y -= 0.22;
  const curve = new THREE.CatmullRomCurve3([a, mid, b]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0075, 5), stringMat);
  scene.add(tube);
  for (let t = 0.09; t < 0.95; t += 0.088) {
    const p = curve.getPoint(t);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(p.x, p.y - 0.035, p.z);
    scene.add(bulb);
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.045, 4), stringMat);
    drop.position.set(p.x, p.y - 0.012, p.z);
    scene.add(drop);
  }
});
const balconyLight = new THREE.PointLight(0xffc98a, 2.1, 5.2, 2);
balconyLight.position.set(6.5, 2.0, dcz);
scene.add(balconyLight);

/* bistro table + mug + the book he's reading out there */
const tblMat = std({ color: 0x1e2429, roughness: 0.35, metalness: 0.7 });
const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.028, 22), tblMat);
tblTop.position.set(6.98, 0.62, -2.14); tblTop.castShadow = true; scene.add(tblTop);
const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.6, 10), tblMat);
tblLeg.position.set(6.98, 0.31, -2.14); scene.add(tblLeg);
const tblBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.03, 18), tblMat);
tblBase.position.set(6.98, 0.02, -2.14); scene.add(tblBase);
const bistroMug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.075, 14), std({ color: 0xb4593a, roughness: 0.5 }));
bistroMug.position.set(6.9, 0.67, -2.06); scene.add(bistroMug);
const book = box(0.17, 0.018, 0.12, std({ color: 0x274a63, roughness: 0.7 }), 7.05, 0.645, -2.2);
book.rotation.y = 0.5;

/* two potted plants framing the door */
const potMat = std({ color: 0x8a4a30, roughness: 0.75 });
const balconyLeaf = std({ color: 0x2c4a2e, roughness: 0.95 });
[[5.92, DOOR.z0 + 0.38], [5.92, DOOR.z1 - 0.38]].forEach(([px, pz]) => {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.24, 14), potMat);
  pot.position.set(px, 0.12, pz); pot.castShadow = true; scene.add(pot);
  [[0, 0.36, 0, 0.17], [0.09, 0.47, 0.05, 0.12], [-0.09, 0.44, -0.04, 0.125]].forEach(([ox, oy, oz, r]) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), balconyLeaf);
    leaf.position.set(px + ox, oy, pz + oz); leaf.scale.y = 1.25; leaf.castShadow = true; scene.add(leaf);
  });
});
/* a stool, tucked in */
const stool = new THREE.Group();
stool.position.set(6.6, 0, -1.6);
scene.add(stool);
cylBetween(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(-0.02, 0.4, 0.02), 0.028, railWood, stool);
const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 16), railWood);
stoolSeat.position.y = 0.42; stoolSeat.castShadow = true; stool.add(stoolSeat);

/* ════════════ 7 · Desk & monitor ════════════ */
const deskTex = makeTex(512, 256, (ctx, w, h) => {
  ctx.fillStyle = '#231a13'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) {
    ctx.strokeStyle = `rgba(58,42,28,${0.25 + Math.random() * 0.4})`;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    const y = Math.random() * h;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 10, w * 0.7, y + (Math.random() - 0.5) * 10, w, y + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    /* a knot or two */
    ctx.fillStyle = 'rgba(30,20,12,.7)';
    ctx.beginPath(); ctx.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 2 + Math.random() * 3.5, 0, 0, Math.PI * 2); ctx.fill();
  }
});
deskTex.wrapS = deskTex.wrapT = THREE.RepeatWrapping;
deskTex.repeat.set(2, 1);
const deskMat = std({ map: deskTex, roughness: 0.6, color: 0xb8a88e });
const deskTopY = 0.845;
const deskGroup = new THREE.Group();
deskGroup.position.set(0, 0, 0);      /* centred under the monitor */
scene.add(deskGroup);
box(4.8, 0.09, 1.2, deskMat, 0, 0.8, -4.2, deskGroup);
box(0.09, 0.75, 1.14, deskMat, -2.25, 0.375, -4.2, deskGroup);
box(0.09, 0.75, 1.14, deskMat, 2.25, 0.375, -4.2, deskGroup);
box(4.5, 0.42, 0.05, std({ color: 0x272019, roughness: 0.8 }), 0, 0.45, -4.74, deskGroup);

const monGroup = new THREE.Group();
monGroup.position.set(0, 0, -4.3);
deskGroup.add(monGroup);
const monPlastic = std({ color: 0x181d21, roughness: 0.58, metalness: 0.12 });
const monBase = box(0.56, 0.03, 0.3, monPlastic, 0, deskTopY + 0.015, 0, monGroup);
const monNeck = box(0.1, 0.3, 0.06, monPlastic, 0, deskTopY + 0.16, -0.05, monGroup);
const screenBody = box(1.62, 0.96, 0.06, monPlastic, 0, 1.4, 0, monGroup);

const screenCanvas = document.createElement('canvas');
screenCanvas.width = 1024; screenCanvas.height = 600;
const sctx = screenCanvas.getContext('2d');
const screenTex = new THREE.CanvasTexture(screenCanvas);
screenTex.colorSpace = THREE.SRGBColorSpace;

const PAGES = ['ABOUT', 'WORK', 'CONTACT', 'TTT'];
const WIN_TITLES = { ABOUT: 'about-me.txt — Notepad', WORK: 'projects.txt — Notepad', CONTACT: 'contact.txt — Notepad', TTT: 'Tic Tac Toe' };
const SCREEN_W = 1024, SCREEN_H = 600, TB_Y = 566;
const MENU_H = 302;
let screenPage = 0, cursorOn = true, screenMode = 'desktop';   /* desktop | notepad | start | ttt | mines | sysprops */

const blissImg = new Image();
blissImg.src = 'assets/bliss.jpg';
blissImg.addEventListener('load', () => drawScreen());

function drawWallpaper(W, H) {
  if (blissImg.complete && blissImg.naturalWidth) {
    sctx.drawImage(blissImg, 0, 0, W, H + 34);   /* cover the area above the taskbar */
    return;
  }
  const sky = sctx.createLinearGradient(0, 0, 0, H * 0.74);
  sky.addColorStop(0, '#1d56c9'); sky.addColorStop(0.55, '#4a8ae0'); sky.addColorStop(0.88, '#a9d3f8'); sky.addColorStop(1, '#dff0fc');
  sctx.fillStyle = sky; sctx.fillRect(0, 0, W, H);
  sctx.fillStyle = '#4d9c3c';
  sctx.beginPath(); sctx.moveTo(0, H * 0.68);
  sctx.quadraticCurveTo(W * 0.45, H * 0.55, W, H * 0.72);
  sctx.lineTo(W, H); sctx.lineTo(0, H); sctx.closePath(); sctx.fill();
}
/* chunky XP-ish desktop icons, drawn by hand */
function drawDeskIcon(x, y, label, glyph) {
  glyph(x + 26, y + 20);
  sctx.font = '400 13px Tahoma, sans-serif';
  sctx.textAlign = 'center';
  sctx.shadowColor = 'rgba(0,0,0,.95)'; sctx.shadowBlur = 3;
  sctx.fillStyle = '#ffffff';
  sctx.fillText(label, x + 26, y + 56);
  sctx.shadowBlur = 0; sctx.textAlign = 'left';
}
function glyphBust(cx, cy) {
  sctx.fillStyle = '#f8c58f'; sctx.beginPath(); sctx.arc(cx, cy - 6, 10.5, 0, Math.PI * 2); sctx.fill();
  sctx.strokeStyle = '#5c3a16'; sctx.lineWidth = 1.6; sctx.stroke();
  sctx.fillStyle = '#3a72c4';
  sctx.beginPath(); sctx.moveTo(cx - 15, cy + 14); sctx.quadraticCurveTo(cx, cy - 6, cx + 15, cy + 14); sctx.closePath(); sctx.fill();
  sctx.strokeStyle = '#16386e'; sctx.stroke();
}
function glyphFolder(cx, cy) {
  sctx.fillStyle = '#e8b93e';
  sctx.beginPath(); sctx.roundRect(cx - 15, cy - 12, 30, 9, 2); sctx.fill();
  sctx.fillStyle = '#f6d878';
  sctx.beginPath(); sctx.roundRect(cx - 17, cy - 5, 34, 20, 2); sctx.fill();
  sctx.strokeStyle = '#7a5b10'; sctx.lineWidth = 1.5;
  sctx.beginPath(); sctx.roundRect(cx - 17, cy - 5, 34, 20, 2); sctx.stroke();
}
function glyphEnvelope(cx, cy) {
  sctx.fillStyle = '#fdfdf4';
  sctx.beginPath(); sctx.roundRect(cx - 15, cy - 9, 30, 20, 2); sctx.fill();
  sctx.strokeStyle = '#5c5c4c'; sctx.lineWidth = 1.6;
  sctx.beginPath(); sctx.roundRect(cx - 15, cy - 9, 30, 20, 2); sctx.stroke();
  sctx.beginPath(); sctx.moveTo(cx - 14, cy - 7); sctx.lineTo(cx, cy + 4); sctx.lineTo(cx + 14, cy - 7); sctx.stroke();
}
function drawXButton(x, y, s) {
  const g = sctx.createLinearGradient(0, y, 0, y + s);
  g.addColorStop(0, '#f3a48d'); g.addColorStop(0.45, '#d65428'); g.addColorStop(0.5, '#c93a10'); g.addColorStop(0.56, '#d65428'); g.addColorStop(1, '#e8a288');
  sctx.fillStyle = g;
  sctx.beginPath(); sctx.roundRect(x, y, s, s, 3); sctx.fill();
  sctx.strokeStyle = 'rgba(255,255,255,.75)'; sctx.lineWidth = 1;
  sctx.beginPath(); sctx.roundRect(x + 0.5, y + 0.5, s - 1, s - 1, 3); sctx.stroke();
  sctx.strokeStyle = '#fff'; sctx.lineWidth = 1.8; sctx.lineCap = 'round';
  sctx.beginPath();
  sctx.moveTo(x + s / 2 - 4, y + s / 2 - 4); sctx.lineTo(x + s / 2 + 4, y + s / 2 + 4);
  sctx.moveTo(x + s / 2 + 4, y + s / 2 - 4); sctx.lineTo(x + s / 2 - 4, y + s / 2 + 4);
  sctx.stroke();
}
function drawFlag(x, y, scale) {
  const s = scale;
  const pane = (dx, dy, color) => { sctx.fillStyle = color; sctx.beginPath(); sctx.roundRect(x + dx, y + dy, 9 * s, 6.4 * s, 1); sctx.fill(); };
  pane(0, 0, '#f65314'); pane(9.6 * s, 0, '#7cbb00');
  pane(0, 7 * s, '#00a1f1'); pane(9.6 * s, 7 * s, '#ffbb00');
}
function drawXpWindow(sctx, x, y, w, h, title, menus) {
  /* outer frame */
  sctx.fillStyle = '#0831d9';
  sctx.beginPath(); sctx.roundRect(x, y, w, h, 7); sctx.fill();
  /* title bar */
  const tg = sctx.createLinearGradient(0, y + 2, 0, y + 28);
  tg.addColorStop(0, '#3a93ff'); tg.addColorStop(0.12, '#2889ff'); tg.addColorStop(0.28, '#0054e3');
  tg.addColorStop(0.52, '#0136b8'); tg.addColorStop(0.78, '#2e6de8'); tg.addColorStop(1, '#5a93ff');
  sctx.fillStyle = tg;
  sctx.beginPath(); sctx.roundRect(x + 2, y + 2, w - 4, 26, [6, 6, 0, 0]); sctx.fill();
  /* title text */
  sctx.fillStyle = '#ffffff';
  sctx.font = '700 13px Tahoma, sans-serif';
  sctx.shadowColor = 'rgba(0,0,0,.7)'; sctx.shadowBlur = 1; sctx.shadowOffsetY = 1;
  sctx.fillText(title, x + 12, y + 19);
  sctx.shadowBlur = 0; sctx.shadowOffsetY = 0;
  drawXButton(x + w - 26, y + 5, 17);
  /* client area */
  sctx.fillStyle = '#ffffff';
  sctx.beginPath(); sctx.roundRect(x + 2, y + 30, w - 4, h - 32, [0, 0, 4, 4]); sctx.fill();
  /* menu bar, classic gray */
  if (menus && menus.length) {
    sctx.fillStyle = '#ece9d8';
    sctx.fillRect(x + 2, y + 30, w - 4, 19);
    sctx.fillStyle = '#aca899';
    sctx.fillRect(x + 2, y + 48, w - 4, 1);
    sctx.fillStyle = '#1e1e14';
    sctx.font = '400 11px Tahoma, sans-serif';
    let mx2 = x + 12;
    menus.forEach((m) => { sctx.fillText(m, mx2, y + 44); mx2 += sctx.measureText(m).width + 22; });
  }
}
function drawTaskbar(W, H) {
  const tbY = H - 34;
  const g = sctx.createLinearGradient(0, tbY, 0, H);
  g.addColorStop(0, '#3f8cf3'); g.addColorStop(0.09, '#245edb'); g.addColorStop(0.85, '#245edb'); g.addColorStop(1, '#123a7c');
  sctx.fillStyle = g; sctx.fillRect(0, tbY, W, 34);
  sctx.fillStyle = 'rgba(255,255,255,.4)'; sctx.fillRect(0, tbY, W, 1);
  /* start button (lit while the menu is up) */
  const sg = sctx.createLinearGradient(0, tbY, 0, H);
  if (screenMode === 'start') { sg.addColorStop(0, '#a4e09a'); sg.addColorStop(0.1, '#4fb24f'); sg.addColorStop(0.45, '#2c8a2c'); sg.addColorStop(0.9, '#4fb24f'); sg.addColorStop(1, '#8fdc85'); }
  else { sg.addColorStop(0, '#7cc576'); sg.addColorStop(0.1, '#3d9e3d'); sg.addColorStop(0.45, '#1f7a1f'); sg.addColorStop(0.9, '#3da53d'); sg.addColorStop(1, '#6cbf66'); }
  sctx.fillStyle = sg;
  sctx.beginPath(); sctx.roundRect(0, tbY, 94, 34, [0, 12, 12, 0]); sctx.fill();
  drawFlag(12, tbY + 9, 0.92);
  sctx.fillStyle = '#fff';
  sctx.font = 'italic 700 14px Tahoma, sans-serif';
  sctx.shadowColor = 'rgba(0,0,0,.6)'; sctx.shadowOffsetY = 1; sctx.shadowBlur = 1;
  sctx.fillText('start', 36, tbY + 22);
  sctx.shadowBlur = 0; sctx.shadowOffsetY = 0;
  /* task button while an app is open */
  if (['notepad', 'start', 'ttt', 'mines', 'sysprops', 'credits'].includes(screenMode)) {
    sctx.fillStyle = (screenMode === 'start') ? '#123a7c' : '#1a5cd0';
    sctx.beginPath(); sctx.roundRect(104, tbY + 5, 210, 24, 3); sctx.fill();
    sctx.strokeStyle = 'rgba(0,0,0,.4)'; sctx.lineWidth = 1;
    sctx.beginPath(); sctx.roundRect(104.5, tbY + 5.5, 209, 23, 3); sctx.stroke();
    sctx.fillStyle = '#fff'; sctx.font = '400 11px Tahoma, sans-serif';
    const taskLabel = screenMode === 'notepad' ? WIN_TITLES[PAGES[screenPage]]
      : screenMode === 'ttt' ? 'tic-tac-toe.exe'
      : screenMode === 'mines' ? 'minesweeper.exe'
      : screenMode === 'sysprops' ? 'sysprops.exe'
      : screenMode === 'credits' ? 'credits.exe' : '';
    sctx.fillText(taskLabel, 112, tbY + 21);
  }
  /* tray + tiny glyphs + live clock */
  const trg = sctx.createLinearGradient(0, tbY, 0, H);
  trg.addColorStop(0, '#19b9f3'); trg.addColorStop(0.12, '#1290e9'); trg.addColorStop(0.85, '#1290e9'); trg.addColorStop(1, '#0a6ab8');
  sctx.fillStyle = trg; sctx.fillRect(W - 118, tbY, 118, 34);
  const gy = tbY + 10;
  sctx.fillStyle = '#eaf4ff';
  /* speaker */
  sctx.beginPath();
  sctx.moveTo(W - 111, gy + 5); sctx.lineTo(W - 107.5, gy + 5); sctx.lineTo(W - 102.4, gy + 0.4); sctx.lineTo(W - 102.4, gy + 12.6); sctx.lineTo(W - 107.5, gy + 8.4); sctx.lineTo(W - 111, gy + 8.4); sctx.closePath(); sctx.fill();
  sctx.strokeStyle = '#eaf4ff'; sctx.lineWidth = 1.3; sctx.lineCap = 'round';
  sctx.beginPath(); sctx.arc(W - 100, gy + 6.6, 3.4, -1.15, 1.15); sctx.stroke();
  /* signal bars */
  for (let i = 0; i < 4; i++) { const hh = 3 + i * 2.6; sctx.fillRect(W - 92 + i * 4.4, gy + 12.6 - hh, 3, hh); }
  sctx.lineCap = 'butt';
  sctx.fillStyle = '#fff'; sctx.font = '400 12px Tahoma, sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), W - 52, tbY + 21);
  sctx.textAlign = 'left';
}
/* tic-tac-toe glyph — board, X and O */
function glyphTtt(cx, cy) {
  sctx.fillStyle = '#f4f1e4';
  sctx.beginPath(); sctx.roundRect(cx - 13, cy - 13, 26, 26, 4); sctx.fill();
  sctx.strokeStyle = '#24407a'; sctx.lineWidth = 1.8; sctx.stroke();
  sctx.lineWidth = 1.4;
  sctx.beginPath();
  sctx.moveTo(cx - 4.6, cy - 9.5); sctx.lineTo(cx - 4.6, cy + 9.5); sctx.moveTo(cx + 4.6, cy - 9.5); sctx.lineTo(cx + 4.6, cy + 9.5);
  sctx.moveTo(cx - 9.5, cy - 4.6); sctx.lineTo(cx + 9.5, cy - 4.6); sctx.moveTo(cx - 9.5, cy + 4.6); sctx.lineTo(cx + 9.5, cy + 4.6);
  sctx.stroke();
  sctx.lineWidth = 1.9; sctx.lineCap = 'round';
  sctx.beginPath();
  sctx.moveTo(cx - 9.4, cy - 9.4); sctx.lineTo(cx - 6.4, cy - 6.4); sctx.moveTo(cx - 6.4, cy - 9.4); sctx.lineTo(cx - 9.4, cy - 6.4);
  sctx.stroke();
  sctx.beginPath(); sctx.arc(cx + 7.4, cy + 7.3, 2.1, 0, Math.PI * 2); sctx.stroke();
  sctx.lineCap = 'butt';
}
/* minesweeper glyph — classic bomb */
function glyphMine(cx, cy) {
  drawMineGlyph(cx, cy, 1.55);
}
/* system glyph — a little chip with the ZY stamp */
function glyphChip(cx, cy) {
  sctx.fillStyle = '#114b2a';
  sctx.beginPath(); sctx.roundRect(cx - 11, cy - 11, 22, 22, 3); sctx.fill();
  sctx.strokeStyle = '#082a16'; sctx.lineWidth = 1.5; sctx.stroke();
  sctx.fillStyle = '#1d7a42';
  sctx.beginPath(); sctx.roundRect(cx - 6, cy - 6, 12, 12, 2); sctx.fill();
  sctx.strokeStyle = '#c9c4b0'; sctx.lineWidth = 1.7; sctx.lineCap = 'round';
  for (let k = -1; k <= 1; k++) {
    sctx.beginPath();
    sctx.moveTo(cx - 15, cy + k * 6.5); sctx.lineTo(cx - 11, cy + k * 6.5);
    sctx.moveTo(cx + 11, cy + k * 6.5); sctx.lineTo(cx + 15, cy + k * 6.5);
    sctx.moveTo(cx + k * 6.5, cy - 15); sctx.lineTo(cx + k * 6.5, cy - 11);
    sctx.moveTo(cx + k * 6.5, cy + 11); sctx.lineTo(cx + k * 6.5, cy + 15);
    sctx.stroke();
  }
  sctx.fillStyle = '#ffd94a'; sctx.font = '700 7px Tahoma, sans-serif'; sctx.textAlign = 'center';
  sctx.fillText('ZY', cx, cy + 2.6);
  sctx.textAlign = 'left'; sctx.lineCap = 'butt';
}
/* desktop layout — one window at a time */
const ICONS = [
  { page: 'ABOUT',   y: 14,  label: 'About Me',    glyph: glyphBust },
  { page: 'WORK',    y: 88,  label: 'Projects',    glyph: glyphFolder },
  { page: 'CONTACT', y: 162, label: 'Contact',     glyph: glyphEnvelope },
  { page: 'TTT',     y: 236, label: 'Tic Tac Toe', glyph: glyphTtt },
  { page: 'MINES',   y: 310, label: 'Minesweeper', glyph: glyphMine },
  { page: 'SYS',     y: 384, label: 'System',      glyph: glyphChip },
  { page: 'CREDITS', y: 458, label: 'Credits',     glyph: glyphStar },
];
function drawStartMenu() {
  const mw = 236, mh = MENU_H, mx = 4, my = TB_Y - mh;
  sctx.fillStyle = '#0831d9';
  sctx.beginPath(); sctx.roundRect(mx, my, mw, mh, 6); sctx.fill();
  /* header band */
  const hg = sctx.createLinearGradient(0, my + 2, 0, my + 44);
  hg.addColorStop(0, '#3a93ff'); hg.addColorStop(0.3, '#0054e3'); hg.addColorStop(1, '#0136b8');
  sctx.fillStyle = hg;
  sctx.beginPath(); sctx.roundRect(mx + 2, my + 2, mw - 4, 42, [5, 5, 0, 0]); sctx.fill();
  sctx.fillStyle = '#f8c58f';
  sctx.beginPath(); sctx.arc(mx + 24, my + 23, 13, 0, Math.PI * 2); sctx.fill();
  sctx.fillStyle = '#3a72c4';
  sctx.beginPath(); sctx.moveTo(mx + 8, my + 40); sctx.quadraticCurveTo(mx + 24, my + 24, mx + 40, my + 40); sctx.closePath(); sctx.fill();
  sctx.fillStyle = '#ffffff'; sctx.font = '700 13px Tahoma, sans-serif';
  sctx.shadowColor = 'rgba(0,0,0,.7)'; sctx.shadowBlur = 1; sctx.shadowOffsetY = 1;
  sctx.fillText('Zeyad Yasser', mx + 46, my + 28);
  sctx.shadowBlur = 0; sctx.shadowOffsetY = 0;
  /* app items */
  START_ITEMS.forEach(({ label, glyph }, i) => {
    const iy = my + 46 + i * 32;
    glyph(mx + 22, iy + 16);
    sctx.fillStyle = '#ffffff';
    sctx.font = '400 12px Tahoma, sans-serif';
    sctx.fillText(label, mx + 44, iy + 21);
  });
  /* footer: turn the machine off (= step back from the monitor) */
  const fy = my + mh - 26;
  sctx.fillStyle = '#0136b8';
  sctx.fillRect(mx + 2, fy, mw - 4, 24);
  sctx.fillStyle = '#ff5f4a';
  sctx.beginPath(); sctx.arc(mx + 20, fy + 12, 8, 0, Math.PI * 2); sctx.fill();
  sctx.fillStyle = '#fff';
  sctx.beginPath(); sctx.arc(mx + 20, fy + 12, 3.6, 0, Math.PI * 2); sctx.fill();
  sctx.beginPath(); sctx.moveTo(mx + 20, fy + 6); sctx.lineTo(mx + 20, fy + 13); sctx.lineWidth = 1.6; sctx.strokeStyle = '#fff'; sctx.stroke();
  sctx.fillStyle = '#ffffff'; sctx.font = '400 11px Tahoma, sans-serif';
  sctx.fillText('Turn Off XP', mx + 36, fy + 16);
}
function menuItemRect(i) {
  return { x: 6, y: TB_Y - MENU_H + 46 + i * 32, w: 232, h: 32 };
}
const START_ITEMS = [
  { label: 'About Me',    glyph: glyphBust,     page: 'ABOUT' },
  { label: 'Projects',    glyph: glyphFolder,   page: 'WORK' },
  { label: 'Contact',     glyph: glyphEnvelope, page: 'CONTACT' },
  { label: 'Tic Tac Toe', glyph: glyphTtt,      page: 'TTT' },
  { label: 'Minesweeper', glyph: glyphMine,     page: 'MINES' },
  { label: 'System',      glyph: glyphChip,     page: 'SYS' },
  { label: 'Credits',     glyph: glyphStar,     page: 'CREDITS' },
];
const MENU_FOOTER = { x: 4, y: TB_Y - 26, w: 236, h: 24 };

/* ── tic-tac-toe: you are the Xs, the machine is unbeatable-ish ── */
const TTT_LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let tttBoard = Array(9).fill(null);
let tttTurn = 'X';
let tttWinner = null;
const tttScores = { you: 0, ai: 0, draw: 0 };
function tttWinnerOf(b) {
  for (const [a, c, d] of TTT_LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  return b.every(Boolean) ? 'D' : null;
}
function tttMinimax(b, player) {
  const w = tttWinnerOf(b);
  if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0;
  let best = player === 'O' ? -2 : 2;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = player;
    const s = tttMinimax(b, player === 'O' ? 'X' : 'O');
    b[i] = null;
    best = player === 'O' ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}
function tttAiMove() {
  let bestScore = -2, moves = [];
  for (let i = 0; i < 9; i++) {
    if (tttBoard[i]) continue;
    tttBoard[i] = 'O';
    const s = tttMinimax(tttBoard, 'X');
    tttBoard[i] = null;
    if (s > bestScore) { bestScore = s; moves = [i]; } else if (s === bestScore) moves.push(i);
  }
  if (moves.length) tttBoard[moves[Math.floor(Math.random() * moves.length)]] = 'O';
}
function tttLayout() {
  const winW = 470, winH = 396;
  const winX = Math.round((SCREEN_W - winW) / 2 - 70), winY = 58;
  const cell = 82, gap = 8, bw = 3 * cell + 2 * gap;
  return { winX, winY, winW, winH, cell, gap, boardX: winX + Math.round((winW - bw) / 2), boardY: winY + 96, bw };
}
function tttCellRect(i) {
  const L = tttLayout(), r = Math.floor(i / 3), c = i % 3;
  return { x: L.boardX + c * (L.cell + L.gap), y: L.boardY + r * (L.cell + L.gap), w: L.cell, h: L.cell };
}
function tttAgainRect() { const L = tttLayout(); return { x: L.winX + L.winW / 2 - 74, y: L.boardY + L.bw + 42, w: 148, h: 28 }; }
function tttCloseRect() { const L = tttLayout(); return { x: L.winX + L.winW - 26, y: L.winY + 5, w: 17, h: 17 }; }
function tttReset() { tttBoard = Array(9).fill(null); tttTurn = 'X'; tttWinner = null; drawScreen(); }
function tttFinish(w) {
  tttWinner = w;
  if (w === 'X') tttScores.you++; else if (w === 'O') tttScores.ai++; else tttScores.draw++;
  if (w === 'X') playSfx('tttWin', 0.55, () => AudioKit.open()); else if (w === 'O') playSfx('errDing', 0.5, () => AudioKit.back()); else AudioKit.select();
}
function drawTtt() {
  const L = tttLayout();
  drawXpWindow(sctx, L.winX, L.winY, L.winW, L.winH, 'Tic Tac Toe', ['Game', 'Help']);
  const status = tttWinner === 'X' ? 'You take it. Clean win.'
    : tttWinner === 'O' ? 'The machine gets you this time.'
    : tttWinner === 'D' ? 'A draw — dead heat.'
    : tttTurn === 'X' ? 'Your move. You are the Xs.'
    : 'The machine is thinking…';
  sctx.fillStyle = '#003c74'; sctx.font = '700 14px Tahoma, sans-serif';
  sctx.fillText(status, L.winX + 22, L.winY + 74);
  const winLine = TTT_LINES.find(([a, c, d]) => tttBoard[a] && tttBoard[a] === tttBoard[c] && tttBoard[a] === tttBoard[d]);
  for (let i = 0; i < 9; i++) {
    const r = tttCellRect(i);
    const hot = winLine && winLine.includes(i);
    const g = sctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, hot ? '#d9f2de' : '#fbfaf4'); g.addColorStop(1, hot ? '#b5dcc0' : '#e0ddcf');
    sctx.fillStyle = g;
    sctx.beginPath(); sctx.roundRect(r.x, r.y, r.w, r.h, 4); sctx.fill();
    sctx.strokeStyle = hot ? '#3d8a3d' : '#aca899'; sctx.lineWidth = 1.2; sctx.stroke();
    const mark = tttBoard[i];
    if (!mark) continue;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    sctx.lineCap = 'round';
    if (mark === 'X') {
      sctx.strokeStyle = '#0b3aa5'; sctx.lineWidth = 6.5;
      const m = 19;
      sctx.beginPath(); sctx.moveTo(cx - m, cy - m); sctx.lineTo(cx + m, cy + m); sctx.moveTo(cx + m, cy - m); sctx.lineTo(cx - m, cy + m); sctx.stroke();
    } else {
      sctx.strokeStyle = '#c03a2a'; sctx.lineWidth = 6.5;
      sctx.beginPath(); sctx.arc(cx, cy, 18, 0, Math.PI * 2); sctx.stroke();
    }
    sctx.lineCap = 'butt';
  }
  sctx.fillStyle = '#1e1e14'; sctx.font = '400 12px Tahoma, sans-serif'; sctx.textAlign = 'center';
  sctx.fillText(`YOU ${tttScores.you}  ·  MACHINE ${tttScores.ai}  ·  DRAWS ${tttScores.draw}`, L.winX + L.winW / 2, L.boardY + L.bw + 24);
  const ar = tttAgainRect();
  const bg = sctx.createLinearGradient(0, ar.y, 0, ar.y + ar.h);
  bg.addColorStop(0, '#fdfcf8'); bg.addColorStop(0.5, '#ece9d8'); bg.addColorStop(1, '#d2cfc0');
  sctx.fillStyle = bg;
  sctx.beginPath(); sctx.roundRect(ar.x, ar.y, ar.w, ar.h, 3); sctx.fill();
  sctx.strokeStyle = '#0054e3'; sctx.lineWidth = 1; sctx.stroke();
  sctx.fillStyle = '#1e1e14'; sctx.font = '400 12px Tahoma, sans-serif';
  sctx.fillText('New game', L.winX + L.winW / 2, ar.y + 18);
  sctx.textAlign = 'left';
}

/* ── minesweeper: the classic board, XP chrome ─────────────── */
const MINE_ROWS = 9, MINE_COLS = 9, MINE_COUNT = 10, MINE_CELL = 26, MINE_GAP = 2;
const mineNumColors = ['', '#0000cc', '#007b00', '#cc0000', '#000084', '#840000', '#00847b', '#840084', '#111111'];
let mineField = [], mineShown = [], mineFlagged = [], mineFlags = 0;
let mineState = 'new', mineStart = 0, mineElapsed = 0, mineOpen = 0, mineHit = -1;   /* new | playing | won | lost */
function minesInit() {
  mineField = Array(MINE_ROWS * MINE_COLS).fill(0);
  mineShown = Array(MINE_ROWS * MINE_COLS).fill(false);
  mineFlagged = Array(MINE_ROWS * MINE_COLS).fill(false);
  mineFlags = 0; mineState = 'new'; mineStart = 0; mineElapsed = 0; mineOpen = 0; mineHit = -1;
}
minesInit();
function mineLayout() {
  const winW = 380, winH = 392;
  const winX = Math.round((SCREEN_W - winW) / 2 - 62), winY = 40;
  const gw = MINE_COLS * MINE_CELL + (MINE_COLS - 1) * MINE_GAP;
  const gh = MINE_ROWS * MINE_CELL + (MINE_ROWS - 1) * MINE_GAP;
  return { winX, winY, winW, winH, gx: winX + Math.round((winW - gw) / 2), gy: winY + 118, gw, gh };
}
function mineNeighbors(i) {
  const r = Math.floor(i / MINE_COLS), c = i % MINE_COLS, out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && cc >= 0 && rr < MINE_ROWS && cc < MINE_COLS) out.push(rr * MINE_COLS + cc);
  }
  return out;
}
function minePlace(safe) {
  const near = new Set([safe, ...mineNeighbors(safe)]);
  const pool = [];
  for (let i = 0; i < mineField.length; i++) if (!near.has(i)) pool.push(i);
  for (let m = 0; m < MINE_COUNT && pool.length; m++) {
    mineField[pool.splice(Math.floor(Math.random() * pool.length), 1)[0]] = -1;
  }
  for (let i = 0; i < mineField.length; i++) {
    if (mineField[i] === -1) continue;
    mineField[i] = mineNeighbors(i).filter((j) => mineField[j] === -1).length;
  }
}
function mineReveal(i) {
  const stack = [i];
  while (stack.length) {
    const cur = stack.pop();
    if (mineShown[cur]) continue;
    mineShown[cur] = true; mineOpen++;
    if (mineField[cur] === 0) for (const n of mineNeighbors(cur)) if (!mineShown[n]) stack.push(n);
  }
}
function mineClickCell(i, flag) {
  if (mineState === 'lost' || mineState === 'won') return;
  if (flag) {
    if (mineShown[i]) return;
    if (!mineFlagged[i]) {
      if (mineFlags >= MINE_COUNT) { playSfx('errDing', 0.45, () => AudioKit.back()); return; }
      mineFlagged[i] = true; mineFlags++; AudioKit.select();
    } else { mineFlagged[i] = false; mineFlags--; AudioKit.click(); }
    drawScreen(); return;
  }
  if (mineFlagged[i] || mineShown[i]) return;
  if (mineState === 'new') { minePlace(i); mineState = 'playing'; mineStart = Date.now(); }
  if (mineField[i] === -1) {
    mineShown[i] = true; mineHit = i; mineState = 'lost';
    mineElapsed = Math.floor((Date.now() - mineStart) / 1000);
    for (let j = 0; j < mineField.length; j++) if (mineField[j] === -1) mineShown[j] = true;
    playSfx('errDing', 0.7, () => AudioKit.back());
    drawScreen(); return;
  }
  mineReveal(i);
  if (mineOpen >= MINE_ROWS * MINE_COLS - MINE_COUNT) {
    mineState = 'won';
    mineElapsed = Math.floor((Date.now() - mineStart) / 1000);
    playSfx('tttWin', 0.55, () => AudioKit.open());
  } else { AudioKit.click(); }
  drawScreen();
}
function mineCellRect(i) {
  const L = mineLayout();
  const r = Math.floor(i / MINE_COLS), c = i % MINE_COLS;
  return { x: L.gx + c * (MINE_CELL + MINE_GAP), y: L.gy + r * (MINE_CELL + MINE_GAP), w: MINE_CELL, h: MINE_CELL };
}
function mineFaceRect() { const L = mineLayout(); return { x: L.winX + L.winW / 2 - 17, y: L.winY + 63, w: 34, h: 34 }; }
function mineLcd(x, y, w, h, text) {
  sctx.fillStyle = '#141010';
  sctx.fillRect(x, y, w, h);
  sctx.strokeStyle = '#aca899'; sctx.lineWidth = 2;
  sctx.strokeRect(x, y, w, h);
  sctx.fillStyle = '#e8472c';
  sctx.font = '700 19px "Courier New", monospace';
  sctx.textAlign = 'center';
  sctx.fillText(text, x + w / 2, y + h - 8);
  sctx.textAlign = 'left';
}
function drawMineGlyph(cx, cy, scale, hot) {
  sctx.strokeStyle = hot ? '#1c1c1c' : '#1c1c1c';
  sctx.lineWidth = 1.6 * scale;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    sctx.beginPath();
    sctx.moveTo(cx + Math.cos(a) * 3 * scale, cy + Math.sin(a) * 3 * scale);
    sctx.lineTo(cx + Math.cos(a) * 9.5 * scale, cy + Math.sin(a) * 9.5 * scale);
    sctx.stroke();
  }
  sctx.fillStyle = '#1c1c1c';
  sctx.beginPath(); sctx.arc(cx, cy, 6.2 * scale, 0, Math.PI * 2); sctx.fill();
  sctx.fillStyle = '#6f6f6f';
  sctx.beginPath(); sctx.arc(cx - 2 * scale, cy - 2 * scale, 1.7 * scale, 0, Math.PI * 2); sctx.fill();
}
function drawFlagGlyph(cx, cy, scale) {
  sctx.strokeStyle = '#111'; sctx.lineWidth = 1.4 * scale;
  sctx.beginPath(); sctx.moveTo(cx, cy - 7 * scale); sctx.lineTo(cx, cy + 6 * scale); sctx.stroke();
  sctx.fillStyle = '#d43a2a';
  sctx.beginPath(); sctx.moveTo(cx, cy - 7 * scale); sctx.lineTo(cx + 7.5 * scale, cy - 4 * scale); sctx.lineTo(cx, cy - 1 * scale); sctx.closePath(); sctx.fill();
  sctx.beginPath(); sctx.moveTo(cx - 5 * scale, cy + 6 * scale); sctx.lineTo(cx + 5 * scale, cy + 6 * scale); sctx.lineWidth = 2 * scale; sctx.stroke();
}
function drawFace(cx, cy, mode) {
  sctx.fillStyle = '#ffd94a';
  sctx.beginPath(); sctx.arc(cx, cy, 11.5, 0, Math.PI * 2); sctx.fill();
  sctx.strokeStyle = '#7a5b10'; sctx.lineWidth = 1.6; sctx.stroke();
  sctx.strokeStyle = '#3a2c05'; sctx.fillStyle = '#3a2c05'; sctx.lineWidth = 1.5; sctx.lineCap = 'round';
  if (mode === 'lost') {
    for (const s of [-1, 1]) {
      sctx.beginPath();
      sctx.moveTo(cx + s * 6.4 - 2.4, cy - 5.4); sctx.lineTo(cx + s * 6.4 + 2.4, cy - 0.6);
      sctx.moveTo(cx + s * 6.4 + 2.4, cy - 5.4); sctx.lineTo(cx + s * 6.4 - 2.4, cy - 0.6);
      sctx.stroke();
    }
    sctx.beginPath(); sctx.arc(cx, cy + 9.5, 4.6, Math.PI * 1.12, Math.PI * 1.88); sctx.stroke();
  } else if (mode === 'won') {
    sctx.fillStyle = '#1c1c1c';
    sctx.fillRect(cx - 9, cy - 5.6, 7.2, 4.4); sctx.fillRect(cx + 1.8, cy - 5.6, 7.2, 4.4);
    sctx.strokeRect(cx - 9, cy - 5.4, 18, 4.4);
    sctx.beginPath(); sctx.arc(cx, cy + 1.6, 6.2, Math.PI * 0.12, Math.PI * 0.88); sctx.stroke();
  } else {
    sctx.beginPath(); sctx.arc(cx - 4.6, cy - 3, 1.35, 0, Math.PI * 2); sctx.fill();
    sctx.beginPath(); sctx.arc(cx + 4.6, cy - 3, 1.35, 0, Math.PI * 2); sctx.fill();
    sctx.beginPath(); sctx.arc(cx, cy + 1.8, 6.2, Math.PI * 0.16, Math.PI * 0.84); sctx.stroke();
  }
  sctx.lineCap = 'butt';
}
function drawMines() {
  const L = mineLayout();
  drawXpWindow(sctx, L.winX, L.winY, L.winW, L.winH, 'Minesweeper', ['Game', 'Help']);
  /* recessed control panel */
  const ix = L.winX + 16, iy = L.winY + 56, iw = L.winW - 32;
  sctx.fillStyle = '#ece9d8';
  sctx.fillRect(ix, iy, iw, 46);
  sctx.strokeStyle = '#8a8574'; sctx.lineWidth = 2; sctx.strokeRect(ix + 1, iy + 1, iw - 2, 44);
  const left = Math.max(0, MINE_COUNT - mineFlags);
  mineLcd(ix + 8, iy + 7, 58, 28, String(left).padStart(3, '0'));
  /* face button */
  const fb = mineFaceRect();
  const fg = sctx.createLinearGradient(0, fb.y, 0, fb.y + fb.h);
  fg.addColorStop(0, '#fdfcf8'); fg.addColorStop(0.5, '#ece9d8'); fg.addColorStop(1, '#d2cfc0');
  sctx.fillStyle = fg;
  sctx.beginPath(); sctx.roundRect(fb.x, fb.y, fb.w, fb.h, 3); sctx.fill();
  sctx.strokeStyle = '#aca899'; sctx.lineWidth = 1.4; sctx.stroke();
  drawFace(fb.x + fb.w / 2, fb.y + fb.h / 2 - 1, mineState);
  const tElapsed = mineState === 'playing' ? Math.min(999, Math.floor((Date.now() - mineStart) / 1000)) : mineElapsed;
  mineLcd(ix + iw - 66, iy + 7, 58, 28, String(tElapsed).padStart(3, '0'));
  /* sunken grid tray */
  sctx.fillStyle = '#c8c4b2';
  sctx.fillRect(L.gx - 4, L.gy - 4, L.gw + 8, L.gh + 8);
  sctx.strokeStyle = '#8a8574'; sctx.strokeRect(L.gx - 3.5, L.gy - 3.5, L.gw + 7, L.gh + 7);
  for (let i = 0; i < MINE_ROWS * MINE_COLS; i++) {
    const r = Math.floor(i / MINE_COLS), c = i % MINE_COLS;
    const x = L.gx + c * (MINE_CELL + MINE_GAP), y = L.gy + r * (MINE_CELL + MINE_GAP);
    const shown = mineShown[i];
    if (shown) {
      sctx.fillStyle = (i === mineHit) ? '#e06a5a' : '#d6d2c0';
      sctx.fillRect(x, y, MINE_CELL, MINE_CELL);
      sctx.strokeStyle = '#b9b4a4'; sctx.lineWidth = 1; sctx.strokeRect(x + 0.5, y + 0.5, MINE_CELL - 1, MINE_CELL - 1);
      if (mineField[i] === -1) { drawMineGlyph(x + MINE_CELL / 2, y + MINE_CELL / 2, 1.15, i === mineHit); }
      else if (mineField[i] > 0) {
        sctx.fillStyle = mineNumColors[mineField[i]];
        sctx.font = '700 15px Tahoma, sans-serif';
        sctx.textAlign = 'center';
        sctx.fillText(String(mineField[i]), x + MINE_CELL / 2, y + MINE_CELL / 2 + 5.5);
        sctx.textAlign = 'left';
      }
    } else {
      const g = sctx.createLinearGradient(0, y, 0, y + MINE_CELL);
      g.addColorStop(0, '#fdfcf8'); g.addColorStop(0.5, '#ece9d8'); g.addColorStop(1, '#cfccc0');
      sctx.fillStyle = g;
      sctx.beginPath(); sctx.roundRect(x, y, MINE_CELL, MINE_CELL, 2.5); sctx.fill();
      sctx.strokeStyle = '#8a8574'; sctx.lineWidth = 1.3;
      sctx.beginPath(); sctx.roundRect(x + 0.5, y + 0.5, MINE_CELL - 1, MINE_CELL - 1, 2.5); sctx.stroke();
      sctx.strokeStyle = 'rgba(255,255,255,.85)';
      sctx.beginPath(); sctx.moveTo(x + 2, y + MINE_CELL - 2); sctx.lineTo(x + 2, y + 2); sctx.lineTo(x + MINE_CELL - 2, y + 2); sctx.stroke();
      if (mineFlagged[i]) drawFlagGlyph(x + MINE_CELL / 2, y + MINE_CELL / 2, 1.35);
    }
  }
  const status = mineState === 'won' ? 'Cleared. All ten mines accounted for.'
    : mineState === 'lost' ? 'Boom. That was a mine.'
    : mineState === 'playing' ? 'Left-click digs · right-click plants a flag'
    : 'Click anywhere on the field to begin';
  sctx.fillStyle = '#6d6d54'; sctx.font = '400 11px Tahoma, sans-serif';
  sctx.textAlign = 'center';
  sctx.fillText(status, L.winX + L.winW / 2, L.winY + L.winH - 14);
  sctx.textAlign = 'left';
}
window.setInterval(() => { if (screenMode === 'mines' && mineState === 'playing') drawScreen(); }, 1000);

/* ── credits: who built this machine (doubles as attribution) ── */
const CREDITS_LINES = [
  ['HEAD', 'ZY Showcase 2026 is built with'],
  ['ROW', 'Three.js r188 · vanilla JS · zero frameworks'],
  ['ROW', 'Every model and texture drawn in code'],
  ['GAP'],
  ['HEAD', 'Sounds & ambience'],
  ['ROW', 'Boot chime & mouse clicks: Henry Heffernan —'],
  ['ROW', 'github.com/henryjeff/portfolio-website (MIT © 2024)'],
  ['ROW', 'Rainy city night — synthesized in the browser'],
  ['ROW', 'UI tones — synthesized in WebAudio'],
  ['GAP'],
  ['HEAD', 'Also inside'],
  ['ROW', 'Bliss-style wallpaper on the monitor'],
  ['ROW', 'AERO-DELTA logo — the AERO-DELTA team'],
  ['GAP'],
  ['HEAD', 'Thanks'],
  ['ROW', 'NASA Space Apps · Meraki Studios'],
  ['ROW', 'and you, for walking the room'],
];
function creditsLayout() {
  const winW = 500, winH = 424;
  return { winX: Math.round((SCREEN_W - winW) / 2 - 62), winY: 40, winW, winH };
}
function creditsOkRect() { const L = creditsLayout(); return { x: L.winX + L.winW / 2 - 37, y: L.winY + L.winH - 38, w: 74, h: 23 }; }
function creditsCloseRect() { const L = creditsLayout(); return { x: L.winX + L.winW - 26, y: L.winY + 5, w: 17, h: 17 }; }
function glyphStar(cx, cy) {
  sctx.fillStyle = '#f7c948';
  sctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 === 0 ? 12.5 : 5.4;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    if (k === 0) sctx.moveTo(px, py); else sctx.lineTo(px, py);
  }
  sctx.closePath(); sctx.fill();
  sctx.strokeStyle = '#7a5b10'; sctx.lineWidth = 1.5; sctx.stroke();
}
function drawCredits() {
  const L = creditsLayout();
  drawXpWindow(sctx, L.winX, L.winY, L.winW, L.winH, 'Credits', null);
  let y = L.winY + 56;
  CREDITS_LINES.forEach(([kind, text]) => {
    if (kind === 'GAP') { y += 10; return; }
    if (kind === 'HEAD') {
      sctx.fillStyle = '#003c74'; sctx.font = '700 13px Tahoma, sans-serif';
      sctx.fillText(text, L.winX + 24, y);
      y += 19;
    } else {
      sctx.fillStyle = '#1e1e14'; sctx.font = '400 11.5px Tahoma, sans-serif';
      sctx.fillText(text, L.winX + 34, y);
      y += 15.5;
    }
  });
  const r = creditsOkRect();
  const g = sctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, '#fdfcf8'); g.addColorStop(0.5, '#ece9d8'); g.addColorStop(1, '#d2cfc0');
  sctx.fillStyle = g;
  sctx.beginPath(); sctx.roundRect(r.x, r.y, r.w, r.h, 3); sctx.fill();
  sctx.strokeStyle = '#0054e3'; sctx.lineWidth = 1.4; sctx.stroke();
  sctx.fillStyle = '#1e1e14'; sctx.font = '400 11.5px Tahoma, sans-serif'; sctx.textAlign = 'center';
  sctx.fillText('OK', r.x + r.w / 2, r.y + 16);
  sctx.textAlign = 'left';
}

/* ── system properties: the machine's ID card, straight from the POST ── */
function sysLayout() {
  const winW = 480, winH = 356;
  return { winX: Math.round((SCREEN_W - winW) / 2 - 62), winY: 54, winW, winH };
}
const SYS_TABS = ['General', 'Computer Name', 'Advanced'];
function sysOkRect() { const L = sysLayout(); return { x: L.winX + L.winW / 2 - 78, y: L.winY + L.winH - 38, w: 74, h: 23 }; }
function sysCancelRect() { const L = sysLayout(); return { x: L.winX + L.winW / 2 + 4, y: L.winY + L.winH - 38, w: 74, h: 23 }; }
function sysCloseRect() { const L = sysLayout(); return { x: L.winX + L.winW - 26, y: L.winY + 5, w: 17, h: 17 }; }
function drawSysProps() {
  const L = sysLayout();
  drawXpWindow(sctx, L.winX, L.winY, L.winW, L.winH, 'System Properties', null);
  /* tab strip */
  let tx = L.winX + 10;
  const ty = L.winY + 34, th = 20;
  SYS_TABS.forEach((tab, i) => {
    const tw = tab.length * 6.6 + 22;
    const active = i === 0;
    sctx.fillStyle = active ? '#f4f2e8' : '#e4e2d4';
    sctx.beginPath(); sctx.roundRect(tx, ty, tw, th, [4, 4, 0, 0]); sctx.fill();
    sctx.strokeStyle = '#aca899'; sctx.lineWidth = 1; sctx.stroke();
    sctx.fillStyle = '#1e1e14'; sctx.font = '400 10.5px Tahoma, sans-serif';
    sctx.fillText(tab, tx + 11, ty + 14);
    tx += tw - 2;
  });
  sctx.fillStyle = '#f4f2e8';
  sctx.fillRect(L.winX + 2, ty + th - 1, L.winW - 4, L.winH - (ty + th) - 36);
  /* little CRT glyph + ZYBIOS block, echoing the POST screen */
  const ix = L.winX + 26, y0 = ty + th + 20;
  sctx.fillStyle = '#003c74'; sctx.font = '700 21px Tahoma, sans-serif';
  sctx.fillText('ZY Showcase(tm) ZX 113', ix + 92, y0);
  sctx.fillStyle = '#1e1e14'; sctx.font = '400 12px Tahoma, sans-serif';
  sctx.fillText('ZY Showcase Special UC131S', ix + 92, y0 + 18);
  /* CRT drawn by hand */
  sctx.fillStyle = '#2a2d31';
  sctx.beginPath(); sctx.roundRect(ix, y0 - 22, 62, 46, 4); sctx.fill();
  sctx.fillStyle = '#0d2b12';
  sctx.beginPath(); sctx.roundRect(ix + 6, y0 - 16, 50, 32, 2); sctx.fill();
  sctx.fillStyle = '#37d67a'; sctx.font = '700 10px "Courier New", monospace';
  sctx.fillText('16384K', ix + 12, y0 + 1);
  sctx.fillText('OK', ix + 16, y0 + 13);
  sctx.fillStyle = '#2a2d31';
  sctx.fillRect(ix + 20, y0 + 24, 22, 5);
  sctx.fillRect(ix + 12, y0 + 29, 38, 3);
  const div = (y) => { sctx.strokeStyle = '#c8c4b2'; sctx.lineWidth = 1; sctx.beginPath(); sctx.moveTo(ix, y); sctx.lineTo(L.winX + L.winW - 26, y); sctx.stroke(); };
  div(y0 + 52);
  sctx.fillStyle = '#003c74'; sctx.font = '700 11px Tahoma, sans-serif';
  sctx.fillText('ZYBIOS (C) 2026 Yasser Inc.', ix, y0 + 74);
  sctx.fillStyle = '#1e1e14'; sctx.font = '400 11px Tahoma, sans-serif';
  sctx.fillText('Registered to:', ix, y0 + 96);
  sctx.fillText('Zeyad Yasser', ix + 96, y0 + 96);
  sctx.fillText('Product ID:', ix, y0 + 114);
  sctx.fillText('ZY-2026-1228-XP', ix + 96, y0 + 114);
  div(y0 + 128);
  sctx.fillText('Physical memory available to Windows:', ix, y0 + 150);
  sctx.fillText('16,384K OK', ix + 258, y0 + 150);
  sctx.fillText('Display:', ix, y0 + 168);
  sctx.fillText('1024 x 600 · 32-bit color', ix + 258, y0 + 168);
  div(y0 + 182);
  sctx.fillStyle = '#6d6d54'; sctx.font = '400 10.5px Tahoma, sans-serif';
  sctx.fillText('This machine ran a full power-on self test before you arrived.', ix, y0 + 202);
  sctx.font = '400 10px Tahoma, sans-serif';
  sctx.fillText('Copyright (c) 2026 Yasser Inc. All rights reserved. POST clean: 0 errors, 0 warnings.', ix, y0 + 218);
  /* OK / Cancel */
  const btn = (r, label, primary) => {
    const g = sctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, '#fdfcf8'); g.addColorStop(0.5, '#ece9d8'); g.addColorStop(1, '#d2cfc0');
    sctx.fillStyle = g;
    sctx.beginPath(); sctx.roundRect(r.x, r.y, r.w, r.h, 3); sctx.fill();
    sctx.strokeStyle = primary ? '#0054e3' : '#7a7666'; sctx.lineWidth = 1.4; sctx.stroke();
    sctx.fillStyle = '#1e1e14'; sctx.font = '400 11.5px Tahoma, sans-serif';
    sctx.textAlign = 'center';
    sctx.fillText(label, r.x + r.w / 2, r.y + 16);
    sctx.textAlign = 'left';
  };
  btn(sysOkRect(), 'OK', true);
  btn(sysCancelRect(), 'Cancel', false);
}

function drawScreen() {
  const W = SCREEN_W, H = SCREEN_H;
  drawWallpaper(W, H);

  /* icons, left column */
  ICONS.forEach(({ y, label, glyph }) => drawDeskIcon(18, y, label, glyph));

  if (screenMode === 'mines') drawMines();
  else if (screenMode === 'sysprops') drawSysProps();
  else if (screenMode === 'credits') drawCredits();
  else if (screenMode === 'notepad' || screenMode === 'start' || screenMode === 'ttt') {
    const page = PAGES[screenPage];
    if (screenMode === 'ttt') drawTtt();
    if (screenMode === 'notepad') {
      const winX = 148, winY = 44, winW = W - 200, winH = 396;
      drawXpWindow(sctx, winX, winY, winW, winH, WIN_TITLES[page], ['File', 'Edit', 'Format', 'Help']);
      const tx = winX + 22;
      let y = winY + 76;

      if (page === 'ABOUT') {
        /* ═══════════════════════════════════════════════════
           ABOUT ME — section flow mirrors the 2022 genre:
           name → About Me → My Hobbies. Wording is a placeholder.
           Zeyad dictates the final copy: swap the strings in the
           two blocks below. Keep the labels short. Same copy lands
           in the 3D panel (PANELS.about) further up this file.
           ═══════════════════════════════════════════════════ */
        const ABOUT_ROWS = [
          ['WHO',        'Zeyad — student engineer · Meraki Studios'],
          ['BUILDING',   'CORTEX — neuro-imaging ML, brain tumors'],
          ['EXPERIENCE', 'NASA Space Apps · CORTEX · ToDo CRUD API shipped'],
          ['HOW',        'developer by logic · creator by instinct'],
          ['STATUS',     'open to interesting problems — write me'],
        ];
        sctx.fillStyle = '#003c74'; sctx.font = '700 27px Tahoma, sans-serif';
        sctx.fillText('ZEYAD YASSER', tx, y);
        sctx.fillStyle = '#1f7a1f'; sctx.font = '400 12.5px Tahoma, sans-serif';
        sctx.fillText('Welcome — thanks for walking the room.', tx, y + 19);
        sctx.strokeStyle = '#c8c8c0'; sctx.lineWidth = 1.5;
        sctx.beginPath(); sctx.moveTo(tx, y + 33); sctx.lineTo(winX + winW - 22, y + 33); sctx.stroke();
        sctx.fillStyle = '#003c74'; sctx.font = '700 15px Tahoma, sans-serif';
        sctx.fillText('About Me', tx, y + 60);
        let ry = y + 86;
        ABOUT_ROWS.forEach(([k, v]) => {
          sctx.fillStyle = '#003c74'; sctx.font = '700 10.5px Tahoma, sans-serif'; sctx.fillText(k, tx, ry);
          sctx.fillStyle = '#1e1e14'; sctx.font = '400 12px Tahoma, sans-serif'; sctx.fillText(v, tx + 102, ry);
          ry += 25;
        });
        sctx.strokeStyle = '#e0e0d6'; sctx.lineWidth = 1;
        sctx.beginPath(); sctx.moveTo(tx, ry + 4); sctx.lineTo(winX + winW - 22, ry + 4); sctx.stroke();
        sctx.fillStyle = '#003c74'; sctx.font = '700 15px Tahoma, sans-serif';
        sctx.fillText('My Hobbies', tx, ry + 30);
        sctx.fillStyle = '#1e1e14'; sctx.font = '400 12px Tahoma, sans-serif';
        sctx.fillText('physics · electronics · space · medicine', tx, ry + 52);
        sctx.fillStyle = '#3f3f2a'; sctx.font = '400 11.5px Tahoma, sans-serif';
        sctx.fillText('the bench: breadboard SAP-1 · robot arm, one servo at a time', tx, ry + 72);
      } else if (page === 'WORK') {
        sctx.fillStyle = '#003c74'; sctx.font = '700 11px Tahoma, sans-serif';
        sctx.fillText('C:\\PROJECTS', tx, y - 8);
        let ry = y + 18;
        PROJECTS.forEach((p) => {
          sctx.fillStyle = '#003c74'; sctx.font = '700 15px Tahoma, sans-serif';
          sctx.fillText(p.name, tx, ry);
          const pillW = p.stage.length * 8 + 18;
          sctx.fillStyle = p.color;
          sctx.beginPath(); sctx.roundRect(winX + winW - 24 - pillW, ry - 13, pillW, 17, 2); sctx.fill();
          sctx.fillStyle = '#ffffff'; sctx.font = '700 10px Tahoma, sans-serif';
          sctx.fillText(p.stage, winX + winW - 18 - pillW, ry);
          sctx.fillStyle = '#3f3f2a'; sctx.font = '400 11px Tahoma, sans-serif';
          sctx.fillText(p.blurb, tx + 4, ry + 17);
          sctx.strokeStyle = '#e0e0d6'; sctx.lineWidth = 1;
          sctx.beginPath(); sctx.moveTo(tx, ry + 28); sctx.lineTo(winX + winW - 22, ry + 28); sctx.stroke();
          ry += 58;
        });
        sctx.fillStyle = '#6d6d54'; sctx.font = '400 11px Tahoma, sans-serif';
        sctx.fillText('C:\\BENCH> robot arm · SAP-1 · sixteen bytes of RAM', tx, winY + winH - 46);
      } else if (page === 'CONTACT') {
        sctx.fillStyle = '#003c74'; sctx.font = '700 11px Tahoma, sans-serif';
        sctx.fillText('C:\\CONTACT.TXT', tx, y - 8);
        sctx.fillStyle = '#003c74'; sctx.font = '700 20px Tahoma, sans-serif';
        sctx.fillText('zeyad2007.4y@gmail.com', tx, y + 26);
        sctx.fillStyle = '#0066cc'; sctx.font = '400 15px Tahoma, sans-serif';
        sctx.fillText('github.com/ZeyadYasser114', tx, y + 58);
        sctx.fillStyle = '#3f3f2a'; sctx.font = '400 13px Tahoma, sans-serif';
        sctx.fillText('best by email.', tx, y + 104);
        sctx.fillText('I read everything, reply to most.', tx, y + 128);
        sctx.fillStyle = '#6d6d54'; sctx.font = '400 11px Tahoma, sans-serif';
        sctx.fillText('monitor → this · frames → work · letter → mail', tx, y + 178);
      }

      /* blinking caret on a fake prompt line */
      sctx.fillStyle = '#1e1e14'; sctx.font = '400 12px Tahoma, sans-serif';
      sctx.fillText('C:\\>', tx, winY + winH - 16);
      if (cursorOn) sctx.fillRect(tx + 34, winY + winH - 27, 8, 12);
    }
    if (screenMode === 'start') drawStartMenu();
  }

  drawTaskbar(W, H);
  screenTex.needsUpdate = true;
}
drawScreen();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawScreen());

const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
const screenPlane = plane(1.52, 0.86, screenMat, 0, 1.4, 0.033, monGroup);

window.setInterval(() => {
  cursorOn = !cursorOn;
  if (screenMode !== 'notepad') return;
  drawScreen();
}, 450);
window.setInterval(() => drawScreen(), 30000);

/* ── keyboard / mouse / mug / lamp / notebook / pen / plant ── */
/* leather desk mat under keyboard + mouse */
const matTex = makeTex(512, 320, (ctx, w, h) => {
  ctx.fillStyle = '#191613'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#241f1a'; ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) { const y = Math.random() * h; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.strokeStyle = '#2e2a24'; ctx.lineWidth = 3; ctx.strokeRect(8, 8, w - 16, h - 16);
});
const deskMat2 = plane(1.6, 0.66, std({ map: matTex, roughness: 0.85 }), 0.08, deskTopY + 0.002, -3.93, deskGroup);
deskMat2.rotation.x = -Math.PI / 2;

const keyTex = makeTex(512, 160, (ctx, w, h) => {
  ctx.fillStyle = '#151515'; ctx.fillRect(0, 0, w, h);
  const rows = 4, cols = 15;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const kw = 26, kh = 26, gap = 6;
    const x = 10 + c * (kw + gap), y = 12 + r * (kh + gap);
    ctx.fillStyle = r === 3 && c > 3 && c < 11 ? '#22201d' : '#1b1a18';
    ctx.beginPath(); ctx.roundRect(x, y, r === 3 && c > 3 && c < 11 ? kw + 60 : kw, kh, 4); ctx.fill();
    ctx.fillStyle = '#2a2723';
    ctx.beginPath(); ctx.roundRect(x, y, r === 3 && c > 3 && c < 11 ? kw + 60 : kw, kh * 0.45, 4); ctx.fill();
  }
});
const keyboard = box(1.04, 0.033, 0.35, std({ map: keyTex, roughness: 0.6 }), -0.18, deskTopY + 0.018, -3.88, deskGroup);
keyboard.rotation.y = -0.028;
const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 14), std({ color: 0x171614, roughness: 0.4 }));
mouse.scale.set(1, 0.55, 1.45); mouse.position.set(0.66, deskTopY + 0.027, -3.86); mouse.castShadow = true; deskGroup.add(mouse);
/* keyboard + mouse leads, swept to the back edge */
const lead1 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.64, deskTopY + 0.01, -4.0),
  new THREE.Vector3(-0.5, deskTopY + 0.008, -4.35),
  new THREE.Vector3(-0.28, deskTopY + 0.008, -4.66),
]), 16, 0.006, 6), std({ color: 0x111111, roughness: 0.6 }));
deskGroup.add(lead1);
const lead2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.66, deskTopY + 0.012, -3.92),
  new THREE.Vector3(0.78, deskTopY + 0.008, -4.3),
  new THREE.Vector3(0.6, deskTopY + 0.008, -4.66),
]), 16, 0.005, 6), std({ color: 0x0d0d0d, roughness: 0.6 }));
deskGroup.add(lead2);
/* monitor cable: drops behind the stand and out the back */
const monCable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.1, 1.18, -4.36),
  new THREE.Vector3(0.24, deskTopY + 0.02, -4.55),
  new THREE.Vector3(0.42, deskTopY + 0.008, -4.78),
]), 18, 0.009, 6), std({ color: 0x0f1214, roughness: 0.55 }));
deskGroup.add(monCable);
/* small desk organizer tray, right of the monitor */
const tray = box(0.3, 0.035, 0.2, std({ color: 0x33302b, roughness: 0.7 }), -1.78, deskTopY + 0.018, -4.05, deskGroup);
box(0.26, 0.028, 0.02, std({ color: 0x2a2723, roughness: 0.7 }), -1.78, deskTopY + 0.045, -4.14, deskGroup);
box(0.26, 0.028, 0.02, std({ color: 0x2a2723, roughness: 0.7 }), -1.78, deskTopY + 0.045, -3.97, deskGroup);

const mugMat = std({ color: 0xd9d0bf, roughness: 0.5 });
const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.15, 22), mugMat);
mug.position.set(-1.18, deskTopY + 0.075, -4.25); mug.castShadow = true; deskGroup.add(mug);
const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.062, 22), std({ color: 0x1a100a, roughness: 0.3 }));
mugCoffee.rotation.x = -Math.PI / 2; mugCoffee.position.set(-1.18, deskTopY + 0.151, -4.25); deskGroup.add(mugCoffee);
const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 18), mugMat);
mugHandle.position.set(-1.095, deskTopY + 0.08, -4.25); deskGroup.add(mugHandle);

/* anglepoise: weighted base → stem → spring joint → forearm → shade aimed at the mat */
const lampMat = std({ color: 0x2a332e, roughness: 0.48, metalness: 0.3 });
const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 0.042, 26), lampMat);
lampBase.position.set(-2.02, deskTopY + 0.021, -4.32); lampBase.castShadow = true; deskGroup.add(lampBase);
const pA = new THREE.Vector3(-2.02, deskTopY + 0.042, -4.32);
const pB = new THREE.Vector3(-2.0, 1.16, -4.32);
const pC = new THREE.Vector3(-1.66, 1.4, -4.18);
cylBetween(pA, pB, 0.021, lampMat, deskGroup);                  /* stem */
/* spring detail on the stem */
[0.28, 0.4, 0.52].forEach((t) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.005, 8, 18), std({ color: 0x1d2420, roughness: 0.5, metalness: 0.6 }));
  ring.position.lerpVectors(pA, pB, t);
  ring.rotation.x = Math.PI / 2;
  deskGroup.add(ring);
});
const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.055, 18), lampMat);
elbow.position.copy(pB); elbow.rotation.x = Math.PI / 2; deskGroup.add(elbow);   /* elbow hinge, axis z... faces the room */
const elbowHub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.059, 12), std({ color: 0xc9c4b0, roughness: 0.3, metalness: 0.7 }));
elbowHub.position.copy(pB); elbowHub.rotation.x = Math.PI / 2; deskGroup.add(elbowHub);
cylBetween(pB, pC, 0.017, lampMat, deskGroup);                  /* forearm */
const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.034, 16), lampMat);
wrist.position.copy(pC); wrist.rotation.x = Math.PI / 2; deskGroup.add(wrist);
/* shade + bulb ride in a group that looks at the desk mat */
const shadeGroup = new THREE.Group();
shadeGroup.position.copy(pC);
deskGroup.add(shadeGroup);
shadeGroup.lookAt(new THREE.Vector3(-1.16, deskTopY + 0.02, -4.05));
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.148, 0.17, 26, 1, true), std({ color: 0x2a332e, roughness: 0.5, metalness: 0.26, side: THREE.DoubleSide }));
shade.rotation.x = -Math.PI / 2;                                /* cone axis → +Z, mouth faces the desk */
shadeGroup.add(shade);
/* no rim — the cone's open mouth reads clean */
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd9a0, emissiveIntensity: 2.3 }));
bulb.position.z = 0.028;
shadeGroup.add(bulb);

const notebook = box(0.52, 0.028, 0.36, std({ color: 0x31413a, roughness: 0.7 }), 1.08, deskTopY + 0.015, -4.35, deskGroup);
notebook.rotation.y = -0.22;
const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8), std({ color: 0xc7b98a, roughness: 0.35, metalness: 0.6 }));
pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; pen.position.set(1.05, deskTopY + 0.035, -4.28); deskGroup.add(pen);

const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 18), std({ color: 0x473029, roughness: 0.8 }));
pot.position.set(-3.2, 0.15, -4.25); pot.castShadow = true; deskGroup.add(pot);
const leafMat = std({ color: 0x2f5240, roughness: 0.75 });
for (let i = 0; i < 8; i++) {
  const h = 0.55 + Math.random() * 0.5;
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.05, h, 6), leafMat);
  const ang = (i / 8) * Math.PI * 2;
  leaf.position.set(-3.2 + Math.cos(ang) * 0.07, 0.28 + h / 2, -4.25 + Math.sin(ang) * 0.07);
  leaf.rotation.set(Math.sin(ang) * 0.34, 0, Math.cos(ang) * 0.34);
  leaf.castShadow = true;
  deskGroup.add(leaf);
}

/* ════════════ 7b · More furniture ════════════ */

/* ── task chair at the desk ── */
const chairGroup = new THREE.Group();
chairGroup.position.set(0.48, 0, -2.72);
chairGroup.rotation.y = -0.18;
deskGroup.add(chairGroup);
const chairMat = std({ color: 0x20242a, roughness: 0.65 });
const chairTrim = std({ color: 0x3a3f47, roughness: 0.4, metalness: 0.5 });
const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.055, 14), chairTrim);
hub.position.set(0, 0.075, 0); chairGroup.add(hub);
for (let i = 0; i < 5; i++) {
  const a = (i / 5) * Math.PI * 2;
  const spoke = box(0.27, 0.022, 0.036, chairTrim, Math.cos(a) * 0.14, 0.062, Math.sin(a) * 0.14, chairGroup);
  spoke.rotation.y = -a;
  const caster = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), chairMat);
  caster.position.set(Math.cos(a) * 0.27, 0.028, Math.sin(a) * 0.27);
  chairGroup.add(caster);
}
cylBetween(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, 0.42, 0), 0.024, chairTrim, chairGroup);
box(0.47, 0.06, 0.45, chairMat, 0, 0.45, 0, chairGroup);                       /* seat */
const chairBack = box(0.45, 0.52, 0.05, chairMat, 0, 0.86, -0.235, chairGroup);
chairBack.rotation.x = 0.1;
cylBetween(new THREE.Vector3(0.16, 0.47, -0.225), new THREE.Vector3(0.155, 0.66, -0.235), 0.013, chairTrim, chairGroup);
cylBetween(new THREE.Vector3(-0.16, 0.47, -0.225), new THREE.Vector3(-0.155, 0.66, -0.235), 0.013, chairTrim, chairGroup);
[-1, 1].forEach((s) => {                                                     /* armrests */
  cylBetween(new THREE.Vector3(0.235 * s, 0.47, 0.06), new THREE.Vector3(0.235 * s, 0.66, 0.06), 0.013, chairTrim, chairGroup);
  box(0.05, 0.02, 0.24, chairMat, 0.235 * s, 0.675, -0.0, chairGroup);
});

/* ── credenza on the right wall, under the patch ── */
const credenzaGroup = new THREE.Group();
credenzaGroup.position.set(5.18, 0, 0.95);
credenzaGroup.rotation.y = -Math.PI / 2;
scene.add(credenzaGroup);
const credMat = std({ color: 0x2a2118, roughness: 0.55 });
const credFront = std({ color: 0x241c14, roughness: 0.5 });
box(1.5, 0.46, 0.4, credMat, 0, 0.36, 0, credenzaGroup);
box(1.56, 0.045, 0.44, std({ color: 0x33291d, roughness: 0.5 }), 0, 0.605, 0, credenzaGroup);  /* top slab */
[-0.375, 0.375].forEach((x) => {
  const door = box(0.68, 0.38, 0.02, credFront, x, 0.36, 0.205, credenzaGroup);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), std({ color: 0xb39a5a, roughness: 0.3, metalness: 0.8 }));
  handle.rotation.z = Math.PI / 2;
  handle.position.set(x + (x < 0 ? 0.26 : -0.26), 0.36, 0.225);
  credenzaGroup.add(handle);
});
[[-0.68, 0.16], [0.68, 0.16], [-0.68, -0.16], [0.68, -0.16]].forEach(([x, z]) => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.12, 10), std({ color: 0x17110b, roughness: 0.6 }));
  leg.position.set(x, 0.06, z);
  credenzaGroup.add(leg);
});
/* books on the credenza */
const credBooks = [
  { c: 0x4a2e2e, w: 0.24, h: 0.035, d: 0.17, x: -0.45, y: 0.645, rot: 0.15 },
  { c: 0x2e3d4a, w: 0.2, h: 0.03, d: 0.15, x: -0.45, y: 0.678, rot: -0.1 },
  { c: 0x3d4a2e, w: 0.17, h: 0.032, d: 0.13, x: -0.44, y: 0.709, rot: 0.28 },
];
credBooks.forEach(({ c, w, h, d, x, y, rot }) => {
  const b = box(w, h, d, std({ color: c, roughness: 0.75 }), x, y, 0, credenzaGroup);
  b.rotation.y = rot;
});
/* tiny succulent */
const cpot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.07, 12), std({ color: 0xa85f3f, roughness: 0.8 }));
cpot.position.set(0.42, 0.66, 0); credenzaGroup.add(cpot);
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2;
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.07, 5), std({ color: 0x3d6b4f, roughness: 0.7 }));
  leaf.position.set(0.42 + Math.cos(a) * 0.02, 0.725, Math.sin(a) * 0.02);
  leaf.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
  credenzaGroup.add(leaf);
}
/* vinyl sleeve leaning */
const vinyl = box(0.315, 0.315, 0.006, std({ color: 0x11151b, roughness: 0.6 }), 0.1, 0.79, -0.09, credenzaGroup);
vinyl.rotation.set(-0.18, 0.2, 0);

/* collider for the credenza */
/* (kept inline so movement code stays in one place) */

/* ── wall clock, right wall, front of the credenza ── */
const clockTex = makeTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#0e1216'; ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9e4d4'; ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1c1e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.font = '600 22px "DM Mono", monospace';
    ctx.fillText(String(i), 128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82);
  }
  ctx.strokeStyle = '#1c1c1e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const hourA = (10.15 / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.cos(hourA) * 46, 128 + Math.sin(hourA) * 46); ctx.stroke();
  const minA = (9 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + Math.cos(minA) * 74, 128 + Math.sin(minA) * 74); ctx.stroke();
  ctx.fillStyle = '#b03a2e'; ctx.beginPath(); ctx.arc(128, 128, 5, 0, Math.PI * 2); ctx.fill();
});
const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 24), std({ color: 0x14181d, roughness: 0.35, metalness: 0.5 }));
clockBody.position.set(5.42, 2.62, 2.35); clockBody.rotation.z = Math.PI / 2; scene.add(clockBody);
const clockFace = plane(0.29, 0.29, new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.6 }), 5.395, 2.62, 2.35);
clockFace.rotation.y = -Math.PI / 2;

/* ════════════ 8 · Posters & frames ════════════ */
const interactables = [];
const makePosterTexture = (draw) => makeTex(640, 800, draw);

const cortexTex = makePosterTexture((ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e2429'); bg.addColorStop(1, '#060d10');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(127,184,164,.14)';
  for (let x = 40; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(140,220,190,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(320, 330, 150, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([7, 12]); ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(320, 330, 188, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(140,220,190,.75)'; ctx.lineWidth = 2;
  [[320, 142, 320, 176], [320, 484, 320, 518], [132, 330, 166, 330], [474, 330, 508, 330]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  ctx.save(); ctx.translate(320, 330);
  ctx.shadowColor = '#57e6b8'; ctx.shadowBlur = 16;
  ctx.strokeStyle = '#b9e4cd'; ctx.lineWidth = 3.1; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -92);
  ctx.bezierCurveTo(-62, -108, -88, -52, -58, -28);
  ctx.bezierCurveTo(-92, -12, -66, 42, -34, 22);
  ctx.bezierCurveTo(-34, 62, 0, 58, 0, 24); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -92);
  ctx.bezierCurveTo(62, -108, 88, -52, 58, -28);
  ctx.bezierCurveTo(92, -12, 66, 42, 34, 22);
  ctx.bezierCurveTo(34, 62, 0, 58, 0, 24); ctx.closePath(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(185,228,205,.6)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(0, 26); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#57e6b8'; ctx.lineWidth = 2.2; ctx.shadowColor = '#57e6b8'; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.moveTo(88, 596);
  let ex = 88; const base = 596;
  [[30,0],[14,-26],[14,0],[24,0],[12,-66],[12,0],[46,0],[12,-16],[12,0],[40,0]].forEach(([dx, dy]) => { ex += dx; ctx.lineTo(ex, base + dy); });
  ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#6fe3ac'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillText('FIG. 01 · RESEARCH PROTOTYPE', 44, 66);
  ctx.fillStyle = '#e9f5ee'; ctx.font = '800 68px Manrope, sans-serif';
  ctx.fillText('CORTEX', 44, 736);
  ctx.fillStyle = '#8fd3b4'; ctx.font = '500 14px "DM Mono", monospace';
  ctx.fillText('NEURO-IMAGING · MEDICAL AI', 44, 764);
});

/* ── AERO-DELTA — the team's logo, cut out on transparency ── */
const aeroLogo = new Image();
aeroLogo.src = 'assets/aero-delta-logo.png';
const drawAeroPoster = (ctx, w, h) => {
  /* near-black field with a thin inner keyline — the mark does the work */
  ctx.fillStyle = '#04070f'; ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(320, 340, 40, 320, 340, 480);
  glow.addColorStop(0, 'rgba(58,88,168,.20)'); glow.addColorStop(1, 'rgba(4,7,15,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(158,184,170,.28)'; ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.strokeStyle = 'rgba(158,184,170,.12)'; ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, w - 68, h - 68);
  if (aeroLogo.complete && aeroLogo.naturalWidth) {
    const lh = 372, lw = lh * (aeroLogo.naturalWidth / aeroLogo.naturalHeight);
    ctx.drawImage(aeroLogo, (w - lw) / 2, 112, lw, lh);
  }
  ctx.fillStyle = '#ffb35c'; ctx.font = '500 19px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N A S A   S P A C E   A P P S', 320, 68);
  ctx.strokeStyle = '#1d2c44'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(120, 545); ctx.lineTo(520, 545); ctx.stroke();
  ctx.fillStyle = '#eef2f6'; ctx.font = '800 52px Manrope, sans-serif';
  ctx.fillText('AERO-DELTA', 320, 636);
  ctx.fillStyle = '#8fa7c4'; ctx.font = '500 14px "DM Mono", monospace';
  ctx.fillText('LUNAR SOUTH POLE · 89.4° S', 320, 668);
  ctx.fillStyle = '#5f6f86'; ctx.font = '400 12px "DM Mono", monospace';
  ctx.fillText('LANDING-SITE SELECTION', 320, 692);
  ctx.textAlign = 'left';
};
const aeroTex = makePosterTexture(drawAeroPoster);
aeroLogo.addEventListener('load', () => {
  drawAeroPoster(aeroTex.image.getContext('2d'), aeroTex.image.width, aeroTex.image.height);
  aeroTex.needsUpdate = true;
});

const apiTex = makePosterTexture((ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0d1017'); bg.addColorStop(1, '#070910');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0a0e14'; ctx.strokeStyle = '#2b3648'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(56, 130, 528, 400, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#141a24'; ctx.beginPath(); ctx.roundRect(56, 130, 528, 46, 12); ctx.fill(); ctx.fillRect(56, 158, 528, 18);
  [[96, '#ff5f57'], [124, '#febc2e'], [152, '#28c840']].forEach(([x, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 153, 7.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#5b6b80'; ctx.font = '500 13px "DM Mono", monospace'; ctx.fillText('todo-api · requests', 190, 158);
  const rows = [
    ['GET', '/api/todos', '200 OK'],
    ['POST', '/api/todos', '201 CREATED'],
    ['PUT', '/api/todos/:id', '200 OK'],
    ['DELETE', '/api/todos/:id', '200 OK'],
    ['GET', '/api/todos/missing', '404'],
  ];
  let y = 226;
  rows.forEach(([m, path, status]) => {
    ctx.fillStyle = '#7fd6a4'; ctx.font = '500 15px "DM Mono", monospace'; ctx.fillText(m, 88, y);
    ctx.fillStyle = '#cdd7e4'; ctx.fillText(path, 200, y);
    ctx.fillStyle = status.startsWith('4') ? '#ff8f7a' : '#5b8f70'; ctx.textAlign = 'right'; ctx.fillText(status, 560, y); ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(60,75,95,.35)'; ctx.beginPath(); ctx.moveTo(88, y + 15); ctx.lineTo(560, y + 15); ctx.stroke();
    y += 62;
  });
  ctx.fillStyle = '#8ea7c4'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillText('FIG. 03 · BACKEND', 44, 66);
  ctx.fillStyle = '#e9edf3'; ctx.font = '800 52px Manrope, sans-serif';
  ctx.fillText('TODO CRUD API', 44, 736);
  ctx.fillStyle = '#93a8bd'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('REST · REQUEST / RESPONSE', 44, 766);
});

const nasaTex = makePosterTexture((ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#160a2e'); bg.addColorStop(0.38, '#38112e'); bg.addColorStop(0.62, '#71203a'); bg.addColorStop(0.78, '#b23a32'); bg.addColorStop(0.9, '#e0703c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) { const a = Math.random(); ctx.fillStyle = `rgba(255,255,255,${0.25 + a * 0.65})`; ctx.fillRect(Math.random() * w, Math.random() * h * 0.4, a > 0.92 ? 2.2 : 1.1, a > 0.92 ? 2.2 : 1.1); }
  const sunY = 468, sunR = 132;
  const sunG = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
  sunG.addColorStop(0, '#ffd98a'); sunG.addColorStop(1, '#ff7e3c');
  ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(320, sunY, sunR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b23a32';
  [[0.5, 10], [0.62, 8], [0.74, 6], [0.86, 5]].forEach(([fy, sh]) => { ctx.fillRect(0, sunY + sunR * fy, w, sh); });
  ctx.fillStyle = '#0a0512';
  ctx.beginPath(); ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(140, 522, 260, 552);
  ctx.quadraticCurveTo(360, 572, 470, 548);
  ctx.quadraticCurveTo(560, 530, w, 556);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  [[120, 596, 26], [300, 622, 34], [480, 590, 20], [560, 640, 26]].forEach(([x, y, r]) => { ctx.strokeStyle = '#241028'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke(); });
  ctx.fillStyle = '#f5ede2';
  ctx.beginPath(); ctx.arc(152, 503, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(146.6, 508.4, 10.8, 12);
  ctx.fillRect(144.4, 520.4, 4.6, 7.4); ctx.fillRect(155, 520.4, 4.6, 7.4);
  ctx.fillRect(141.4, 509.8, 4.2, 8); ctx.fillRect(158.4, 509.8, 4.2, 8);
  ctx.fillStyle = '#0a0512'; ctx.beginPath(); ctx.arc(152, 502.4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f5ede2'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(196, 528); ctx.lineTo(196, 496); ctx.stroke();
  ctx.fillStyle = '#ffc27a'; ctx.fillRect(196, 496, 15, 9);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7ead8'; ctx.font = '800 88px Manrope, sans-serif';
  ctx.fillText('NASA', 320, 92);
  ctx.font = '500 16px "DM Mono", monospace'; ctx.fillStyle = '#ffcf9a';
  ctx.fillText('S P A C E   A P P S   C H A L L E N G E', 320, 124);
  ctx.strokeStyle = 'rgba(247,234,216,.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(200, 142); ctx.lineTo(440, 142); ctx.stroke();
  ctx.fillStyle = '#f7ead8'; ctx.font = '800 21px Manrope, sans-serif';
  ctx.fillText('SOUTH POLE, 89.4° S', 320, 712);
  ctx.fillStyle = '#d8b7a0'; ctx.font = '500 12px "DM Mono", monospace';
  ctx.fillText('AERO-DELTA', 320, 736);
  ctx.textAlign = 'left';
});

/* ── right wall: the team's patch, cut out, with an engraved plate ── */
const patchTex = makeTex(512, 512, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  if (aeroLogo.complete && aeroLogo.naturalWidth) {
    const s = 452;
    ctx.drawImage(aeroLogo, (w - s) / 2, (h - s) / 2, s, s);
  }
});
aeroLogo.addEventListener('load', () => {
  const c = patchTex.image, ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  const s = 452;
  ctx.drawImage(aeroLogo, (c.width - s) / 2, (c.height - s) / 2, s, s);
  patchTex.needsUpdate = true;
});
const patch = plane(1.28, 1.28, new THREE.MeshStandardMaterial({ map: patchTex, transparent: true, roughness: 0.65, metalness: 0.05 }), 5.44, 2.72, 0.95);
patch.rotation.y = -Math.PI / 2;

const plateTex = makeTex(640, 128, (ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#3a2f1a'); bg.addColorStop(0.5, '#584a2a'); bg.addColorStop(1, '#2a2113');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#77683c'; ctx.lineWidth = 3; ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#d8c084'; ctx.font = '600 30px "DM Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('AERO-DELTA', w / 2, 52);
  ctx.fillStyle = '#a89468'; ctx.font = '400 17px "DM Mono", monospace';
  ctx.fillText('NASA SPACE APPS · LUNAR SOUTH POLE', w / 2, 94);
  ctx.textAlign = 'left';
});
const plate = plane(1.15, 0.23, std({ map: plateTex, roughness: 0.35, metalness: 0.7 }), 5.44, 2.02, 0.95);
plate.rotation.y = -Math.PI / 2;

/* selection outline — lines traced around the object's OWN edges */
function edgeCage(meshes) {
  const mat = new THREE.LineBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true });
  meshes.forEach((m) => {
    if (!m || !m.geometry) return;
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 20), mat);
    lines.renderOrder = 6;
    m.add(lines);
  });
  return mat;
}
function addFrame({ id, tex, x, y, z, w, h }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  scene.add(g);
  const frame = box(w + 0.15, h + 0.15, 0.07, std({ color: 0x2c231a, roughness: 0.55 }), 0, 0, 0, g);
  const inner = box(w + 0.03, h + 0.03, 0.075, std({ color: 0x0f0d0b, roughness: 0.4 }), 0, 0, 0.004, g);
  const art = plane(w, h, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.38, roughness: 0.55 }), 0, 0, 0.045, g);
  const cageMat = edgeCage([frame, inner, art]);
  interactables.push({ id, meshes: [frame, inner, art], highlight: cageMat });
  return g;
}
addFrame({ id: 'cortex', tex: cortexTex, x: -2.64, y: 2.98, z: -4.72, w: 1.08, h: 1.36 });
addFrame({ id: 'aero',   tex: aeroTex,   x: -0.88, y: 2.98, z: -4.72, w: 1.08, h: 1.36 });
addFrame({ id: 'api',    tex: apiTex,    x:  0.88, y: 2.98, z: -4.72, w: 1.08, h: 1.36 });
addFrame({ id: 'nasa',   tex: nasaTex,   x:  2.64, y: 2.98, z: -4.72, w: 1.08, h: 1.36 });

const merakiTex = makeTex(480, 640, (ctx, w, h) => {
  ctx.fillStyle = '#101310'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3d4a41'; ctx.lineWidth = 3; ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.fillStyle = '#9eb8aa'; ctx.font = '800 54px Manrope, sans-serif';
  ctx.fillText('MERAKI', 60, 268); ctx.fillText('STUDIOS', 60, 330);
  ctx.fillStyle = '#5d6f64'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('CREATIVE WORK', 60, 380);
  ctx.fillText('MAKE THE FIRST VERSION,', 60, 420);
  ctx.fillText('THEN MAKE IT BETTER.', 60, 444);
});
plane(0.78, 1.04, std({ map: merakiTex, roughness: 0.8 }), -4.4, 2.72, -4.78);
const fieldTex = makeTex(480, 640, (ctx, w, h) => {
  ctx.fillStyle = '#12100e'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#c8b285'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('FIELD NOTES', 54, 74); ctx.fillText('001-026', 54, 96);
  ctx.strokeStyle = '#c8b285'; ctx.lineWidth = 1.4; ctx.setLineDash([2, 6]);
  ctx.beginPath(); ctx.moveTo(54, 120); ctx.lineTo(w - 54, 120); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '400 19px "DM Mono", monospace'; ctx.fillStyle = '#e4d6b4';
  ['OBSERVE.', 'BUILD.', 'ITERATE.', '', 'ship the first', 'version.'].forEach((t, i) => ctx.fillText(t, 54, 170 + i * 40));
});
plane(0.78, 1.04, std({ map: fieldTex, roughness: 0.8 }), 4.4, 2.72, -4.78);

const HOVER_LABELS = {
  about:  'THE MONITOR · CLICK FOR THE DESKTOP',
  cortex: 'CORTEX',
  aero:   'AERO-DELTA',
  api:    'TODO CRUD API',
  nasa:   'THE 48-HOUR FUSE',
  letter: 'THE ENVELOPE · SAY HELLO',
  hand:   'THE ROBOT ARM',
  sap1:   'SAP-1 · BEN EATER',
};
/* ════════════ 9 · Shelf + books + keepsakes (interactable) ════════════ */
const shelfGroup = new THREE.Group();
scene.add(shelfGroup);
const shelfMat = std({ color: 0x241f1a, roughness: 0.7 });
const boardYs = [1.32, 1.98, 2.64];
/* warm LED strip under the top board washing the whole shelf */
const shelfStrip = box(0.02, 0.018, 3.3, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd9a0, emissiveIntensity: 1.6 }), -5.19, 2.605, 0, shelfGroup);
shelfStrip.castShadow = false;
const shelfCarcass = [];
boardYs.forEach(y => shelfCarcass.push(box(0.34, 0.055, 3.6, shelfMat, -5.33, y, 0, shelfGroup)));
boardYs.forEach(y => [-1.68, 0, 1.68].forEach(z => shelfCarcass.push(box(0.05, 0.32, 0.06, shelfMat, -5.43, y - 0.19, z, shelfGroup))));

const bookPalette = [0x5c3a2e, 0x2e4a5c, 0x495c2e, 0x5c2e47, 0x6b5a2a, 0x374b46, 0x54362a, 0x2f3a56, 0x603f1f, 0x403a5c];
/* each pulled book shows an index card — factual topic, factual line, no invented bio */
const SHELF_TOPICS = [
  { t: 'EMBEDDED',    line: 'code meets copper · hand-wired logic' },
  { t: 'CIRCUITS',    line: 'clocks, gates & chasing signals' },
  { t: 'SYSTEMS',     line: 'C, compilers & how machines run' },
  { t: 'ALGORITHMS',  line: 'the canon · analysis & proofs' },
  { t: 'MATH',        line: 'signals, transforms & elegance' },
  { t: 'SPACE',       line: 'navigation & mission design' },
  { t: 'MEDICINE',    line: 'imaging ML, honestly bounded' },
  { t: 'GAMES',       line: 'engines & the tight loop' },
  { t: 'CRAFT',       line: 'Meraki Studios · ship small, ship often' },
  { t: 'DESIGN',      line: 'type, grid & motion that ships' },
];
const shelfItems = [];          /* { id, kind, mesh, topic, ...kind-specific } */
const shelfItemById = {};
function addShelfItem(kind, mesh, topic, extra) {
  const id = 'shelf:item:' + shelfItems.length;
  const item = Object.assign({ id, kind, mesh, topic: topic || null }, extra || {});
  shelfItems.push(item);
  shelfItemById[id] = item;
  HOVER_LABELS[id] = kind === 'book' ? `PULL · ${topic.t}` : (extra && extra.hover) || 'THE SHELF';
  return item;
}
/* soft additive shell used as the hover glow (its opacity is what the loop animates) */
function addShell(mesh, sx, sy, sz, col) {
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: col || 0xffc27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  const src = mesh.geometry.parameters || {};
  const w = (src.width || 0.2), h = (src.height || 0.2), d = (src.depth || 0.2);
  shell.scale.set(w * (sx || 1.3), h * (sy || 1.12), d * (sz || 1.18));
  mesh.add(shell);
  return shell.material;
}
/* fat invisible hit box — the rows are hard to tap from across the room otherwise */
function addHit(mesh, w, h, d, padZ) {
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(w, 0.095), h, d + (padZ || 0.07)),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  mesh.add(hit);
  return hit;
}
function registerBook(mesh, i, seedOffset) {
  const topic = SHELF_TOPICS[(i * 5 + seedOffset * 11) % SHELF_TOPICS.length];
  const shellMat = addShell(mesh);
  const item = addShelfItem('book', mesh, topic, { hover: `PULL · ${topic.t}` });
  const src = mesh.geometry.parameters;
  const hit = addHit(mesh, src.width, src.height, src.depth);
  interactables.push({ id: item.id, meshes: [hit], highlight: shellMat });
}
function bookRow(baseY, seedOffset, zStart, zEnd) {
  let z = zStart, i = 0;
  while (z < zEnd) {
    const bw = 0.05 + ((i * 37 + seedOffset * 13) % 10) / 220;
    const bh = 0.26 + ((i * 53 + seedOffset * 29) % 10) / 62;
    const depth = 0.21 + ((i * 29 + seedOffset * 7) % 10) / 130;
    const col = bookPalette[(i * 7 + seedOffset * 3) % bookPalette.length];
    const book = box(depth, bh, bw, std({ color: col, roughness: 0.72 }), -5.33, baseY + bh / 2 + 0.028, z + bw / 2, shelfGroup);
    registerBook(book, i, seedOffset);
    z += bw + 0.012;
    i++;
  }
}
/* ── bottom board · a full row of books + a flat stack at the end ── */
bookRow(1.348, 1, -1.7, 0.62);
[0x374b46, 0x6b5a2a, 0x2e4a5c].forEach((c, k) => {
  const b = box(0.2, 0.038, 0.28, std({ color: c, roughness: 0.7 }), -5.33, 1.348 + 0.019 + k * 0.04, 1.25, shelfGroup);
  b.rotation.y = (k % 2 ? -1 : 1) * 0.14;
  registerBook(b, k + 2, 8 + k);
});
/* ── middle board · books left, storage boxes + a plant right ── */
bookRow(2.008, 4, -1.7, -0.62);
/* storage boxes — click the lid, it flips open on a back hinge */
const boxDefs = [[0x4a4238, 0.02], [0x39424d, 0.80]];
boxDefs.forEach(([c, bz], k) => {
  const bx = box(0.24, 0.19, 0.34, std({ color: c, roughness: 0.8 }), -5.33, 2.008 + 0.095, bz, shelfGroup);
  const pivot = new THREE.Group();
  pivot.position.set(-5.33, 2.008 + 0.19 + 0.000, bz - 0.172);
  shelfGroup.add(pivot);
  const lid = box(0.25, 0.03, 0.345, std({ color: 0x2c2620, roughness: 0.75 }), 0, 0.016, 0.173, pivot);
  const lab = plane(0.17, 0.055, std({ color: 0xc8b285, roughness: 0.8 }), -5.205, 2.008 + 0.095, bz, shelfGroup);
  lab.rotation.y = Math.PI / 2;
  /* the card inside — a Meraki Studios label on kraft paper */
  const cardTex = makeTex(256, 144, (ctx, w, h) => {
    ctx.fillStyle = '#d9cfb4'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#211d12'; ctx.font = '800 30px Manrope, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MERAKI', w / 2, 58); ctx.fillText('STUDIOS', w / 2, 92);
    ctx.fillStyle = '#46583c'; ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('MAKE · SHIP · REPEAT', w / 2, 122);
  });
  const card = plane(0.15, 0.085, new THREE.MeshBasicMaterial({ map: cardTex }), -5.33, 2.008 + 0.192, bz);
  card.rotation.x = -Math.PI / 2;
  card.visible = false;
  shelfGroup.add(card);
  const shellMat = addShell(bx, 1.32, 1.28, 1.18);
  const hit = addHit(bx, 0.24, 0.22, 0.36);
  const item = addShelfItem('box', bx, null, { hover: 'OPEN THE BOX', lidPivot: pivot, card, open: false, hit });
  interactables.push({ id: item.id, meshes: [hit, lid], highlight: shellMat });
});
const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.12, 14), std({ color: 0x8a5a3a, roughness: 0.8 }));
plantPot.position.set(-5.33, 2.008 + 0.06, 1.4); plantPot.castShadow = true; shelfGroup.add(plantPot);
const plantTop = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 0), std({ color: 0x3f5a3a, roughness: 0.85, flatShading: true }));
plantTop.scale.set(1, 1.3, 1); plantTop.position.set(-5.33, 2.008 + 0.21, 1.4); plantTop.castShadow = true; shelfGroup.add(plantTop);
const plantShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.135, 0), new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, flatShading: true }));
plantShell.scale.set(1, 1.3, 1); plantTop.add(plantShell);
const plantHit = addHit(plantPot, 0.17, 0.26, 0.17);
const plantItem = addShelfItem('plant', plantPot, null, { hover: 'RUFFLE THE PLANT' });
interactables.push({ id: plantItem.id, meshes: [plantHit, plantPot, plantTop], highlight: plantShell.material });
/* ── top board · book cluster + a little globe ── */
bookRow(2.668, 7, -1.7, -0.72);
const globeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.078, 0.05, 12), std({ color: 0x51402a, roughness: 0.45, metalness: 0.55 }));
globeStand.position.set(-5.33, 2.668 + 0.025, 0.3); shelfGroup.add(globeStand);
const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12), std({ color: 0x37527a, roughness: 0.45 }));
globe.position.set(-5.33, 2.668 + 0.125, 0.3); globe.castShadow = true; shelfGroup.add(globe);
const globeArm = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.0075, 8, 26), std({ color: 0x8a7a4a, roughness: 0.4, metalness: 0.75 }));
globeArm.position.copy(globe.position); globeArm.rotation.set(0.42, 0.62, 0); shelfGroup.add(globeArm);
const globeShell = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
globe.add(globeShell);
const globeHit = addHit(globe, 0.22, 0.22, 0.22);
const globeItem = addShelfItem('globe', globe, null, { hover: 'SPIN THE GLOBE' });
interactables.push({ id: globeItem.id, meshes: [globeHit, globe, globeArm, globeStand], highlight: globeShell.material });
const topBox = box(0.22, 0.13, 0.3, std({ color: 0x54362a, roughness: 0.8 }), -5.33, 2.668 + 0.065, 1.35, shelfGroup);
registerBook(topBox, 3, 13);   /* the keepsake box top-right pulls like a drawer */

/* ── pull-the-book runtime: tweens, the floating index card, ambient motion ── */
const posTweens = [], rotTweens = [];
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => { const c = 1.70158, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
function tweenPos(obj, to, dur, onDone) {
  for (let i = posTweens.length - 1; i >= 0; i--) if (posTweens[i].obj === obj) posTweens.splice(i, 1);
  posTweens.push({ obj, from: obj.position.clone(), to: to.clone(), t: 0, dur: dur || 0.32, onDone });
}
function tweenRotX(obj, to, dur) {
  for (let i = rotTweens.length - 1; i >= 0; i--) if (rotTweens[i].obj === obj) rotTweens.splice(i, 1);
  rotTweens.push({ obj, from: obj.rotation.x, to, t: 0, dur: dur || 0.42 });
}
/* the floating index card — one shared canvas plane, redrawn per pull */
const pullTagCanvas = document.createElement('canvas');
pullTagCanvas.width = 512; pullTagCanvas.height = 240;
const pullTagCtx = pullTagCanvas.getContext('2d');
const pullTagTex = new THREE.CanvasTexture(pullTagCanvas);
pullTagTex.colorSpace = THREE.SRGBColorSpace;
const pullTagMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(0.46, 0.215),
  new THREE.MeshBasicMaterial({ map: pullTagTex, transparent: true, opacity: 0, depthWrite: false })
);
pullTagMesh.renderOrder = 7; pullTagMesh.visible = false; scene.add(pullTagMesh);
let pullTagFade = 0, pullTagFadingOut = false;
function drawTag(topic, line) {
  const w = 512, h = 240, ctx = pullTagCtx;
  ctx.fillStyle = '#f2eee0'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#211d12'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
  ctx.strokeRect(13, 13, w - 26, h - 26); ctx.setLineDash([]);
  ctx.fillStyle = '#46583c'; ctx.font = '500 15px "DM Mono", monospace'; ctx.textAlign = 'left';
  ctx.fillText('THE SHELF', 32, 46);
  ctx.textAlign = 'right'; ctx.fillText('ORDER #0003', w - 32, 46); ctx.textAlign = 'left';
  ctx.fillStyle = '#211d12'; ctx.font = '800 46px Manrope, sans-serif';
  ctx.fillText(topic, 30, 116);
  ctx.fillStyle = '#2c2820'; ctx.font = '400 16px "DM Mono", monospace';
  ctx.fillText(line, 30, 156);
  ctx.fillStyle = '#8b8163'; ctx.font = '400 12px "DM Mono", monospace';
  ctx.fillText('PULL AGAIN TO PUT IT BACK', 30, 206);
  pullTagTex.needsUpdate = true;
}
function showTag(item) {
  drawTag(item.topic.t, item.topic.line);
  const p = item.mesh.position;
  pullTagMesh.position.set(p.x + 0.34, p.y + 0.14, p.z);
  pullTagMesh.scale.setScalar(0.65);
  pullTagMesh.material.opacity = 0;
  pullTagFade = 0; pullTagFadingOut = false;
  pullTagMesh.visible = true;
}
function hideTag() { if (pullTagMesh.visible) pullTagFadingOut = true; }
let pulledShelf = null;     /* the item currently pulled out (at most one) */
let globeVel = 0, plantWobbleT = 0;
function returnShelfItem() {
  if (!pulledShelf) return;
  const p = pulledShelf; pulledShelf = null;
  if (p.basePos) tweenPos(p.mesh, p.basePos, 0.3);
  HOVER_LABELS[p.id] = p.kind === 'book' ? `PULL · ${p.topic.t}` : p.hover;
  hideTag();
}
function activateShelfItem(id) {
  const item = shelfItemById[id];
  if (!item) return;
  const current = pulledShelf;
  returnShelfItem();                       /* any previous pull slides back first */
  if (current === item) return;            /* clicked the pulled item → just put it back */
  if (item.kind === 'book') {
    item.basePos = item.mesh.position.clone();
    pulledShelf = item;
    HOVER_LABELS[item.id] = 'PUT IT BACK';
    const to = item.mesh.position.clone(); to.x += 0.095;
    tweenPos(item.mesh, to, 0.34);
    showTag(item);
    playSfx('mouseClick', 0.22, () => {});
  } else if (item.kind === 'box') {
    item.open = !item.open;
    item.card.visible = true;
    tweenRotX(item.lidPivot, item.open ? -2.02 : 0, 0.45);
    HOVER_LABELS[id] = item.open ? 'CLOSE THE BOX' : 'OPEN THE BOX';
    playSfx('mouseClick', 0.3, () => {});
  } else if (item.kind === 'globe') {
    globeVel = Math.min(globeVel + 3.1, 7);
    AudioKit.select();
  } else if (item.kind === 'plant') {
    plantWobbleT = 1.15;
    AudioKit.select();
  }
}
function updateShelfAnims(dt) {
  for (let i = posTweens.length - 1; i >= 0; i--) {
    const tw = posTweens[i]; tw.t += dt / tw.dur;
    const k = easeOutCubic(Math.min(tw.t, 1));
    tw.obj.position.lerpVectors(tw.from, tw.to, k);
    if (tw.t >= 1) { posTweens.splice(i, 1); if (tw.onDone) tw.onDone(); }
  }
  for (let i = rotTweens.length - 1; i >= 0; i--) {
    const tw = rotTweens[i]; tw.t += dt / tw.dur;
    const k = easeOutCubic(Math.min(tw.t, 1));
    tw.obj.rotation.x = tw.from + (tw.to - tw.from) * k;
    if (tw.t >= 1) rotTweens.splice(i, 1);
  }
  if (globeVel > 0.02) { globe.rotation.y += globeVel * dt; globeVel *= Math.exp(-1.85 * dt); } else globeVel = 0;
  if (plantWobbleT > 0) {
    plantWobbleT -= dt;
    const k = Math.max(plantWobbleT, 0) / 1.15;
    plantTop.rotation.z = Math.sin((1.15 - plantWobbleT) * 13.5) * 0.21 * k;
    if (plantWobbleT <= 0) plantTop.rotation.z = 0;
  }
  if (pullTagMesh.visible) {
    if (pullTagFadingOut) {
      pullTagFade -= dt / 0.16;
      if (pullTagFade <= 0) { pullTagMesh.visible = false; pullTagMesh.material.opacity = 0; }
    } else if (pullTagFade < 1) {
      pullTagFade = Math.min(1, pullTagFade + dt / 0.3);
      pullTagMesh.scale.setScalar(0.65 + 0.35 * easeOutBack(pullTagFade));
      pullTagMesh.material.opacity = pullTagFade;
    } else {
      pullTagMesh.material.opacity = 1;
    }
    pullTagMesh.lookAt(camera.position);
  }
  /* a closed box hides its card again once the lid is shut */
  for (const it of shelfItems) {
    if (it.kind === 'box' && it.open === false && it.card.visible && it.lidPivot.rotation.x > -0.25) it.card.visible = false;
  }
}

/* ── wall sconces flanking the shelf — small warm accents ── */
function sconce(z) {
  const g = new THREE.Group();
  g.position.set(-5.49, 2.72, z);
  scene.add(g);
  box(0.06, 0.3, 0.17, std({ color: 0x1b2126, roughness: 0.5, metalness: 0.45 }), 0.03, 0, 0, g);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.055, 12), std({ color: 0x2a3238, roughness: 0.45, metalness: 0.6 }));
  cup.position.set(0.09, -0.1, 0); g.add(cup);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 8), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd9a0, emissiveIntensity: 2.3 }));
  bulb.position.set(0.09, -0.06, 0); g.add(bulb);
  const pl = new THREE.PointLight(0xffd9a6, 4.2, 3.6, 2);
  pl.position.set(-5.08, 2.52, z);
  scene.add(pl);
}
sconce(-2.35);
sconce(2.35);

/* ── floating display table under the shelf + the figure collection ── */
const figWood = std({ color: 0x7d6240, roughness: 0.6 });
box(0.34, 0.05, 3.3, figWood, -5.33, 0.72, 0);
/* steel struts angled from the wall to the slab underside */
[[-1.42], [1.42]].forEach(([bz]) => {
  const strut = box(0.05, 0.3, 0.045, std({ color: 0x23282c, roughness: 0.45, metalness: 0.55 }), -5.44, 0.6, bz);
  strut.rotation.z = -0.58;
});
/* faint warm under-lip glow — present, not a lightbar */
const figStrip = box(0.016, 0.008, 2.6, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98a, emissiveIntensity: 0.42 }), -5.19, 0.69, 0);
figStrip.castShadow = false;
/* small brass plate on the front face */
const figPlateTex = makeTex(512, 96, (ctx, w, h) => {
  ctx.fillStyle = '#2b2418'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8a7a4a'; ctx.lineWidth = 4; ctx.strokeRect(7, 7, w - 14, h - 14);
  ctx.fillStyle = '#d8c78a'; ctx.font = '500 40px "DM Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('R6 · MINECRAFT · HALO', w / 2, h / 2 + 2);
});
const figPlate = plane(0.62, 0.115, std({ map: figPlateTex, roughness: 0.35, metalness: 0.65 }), -5.155, 0.719, 0);
figPlate.rotation.y = Math.PI / 2;

/* Minecraft Steve — all boxes, big head, blue shirt */
function buildSteve() {
  const g = new THREE.Group();
  const skin = std({ color: 0xc68e5f, roughness: 0.75 });
  const hair = std({ color: 0x3b2a1a, roughness: 0.8 });
  const shirt = std({ color: 0x2a6db0, roughness: 0.7 });
  const pants = std({ color: 0x5a3a8a, roughness: 0.7 });
  [[-0.042], [0.042]].forEach(([lx]) => { const leg = box(0.075, 0.115, 0.075, pants, lx, 0.0575, 0, g); leg.castShadow = true; });
  box(0.165, 0.125, 0.085, shirt, 0, 0.1775, 0, g).castShadow = true;
  [[-0.112], [0.112]].forEach(([ax]) => { const arm = box(0.055, 0.12, 0.055, skin, ax, 0.1825, 0, g); arm.castShadow = true; });
  const head = box(0.115, 0.11, 0.115, skin, 0, 0.295, 0, g); head.castShadow = true;
  box(0.12, 0.036, 0.12, hair, 0, 0.345, 0, g);
  const faceTex = makeTex(64, 64, (ctx) => {
    ctx.clearRect(0, 0, 64, 64);
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(12, 22, 9, 7); ctx.fillRect(43, 22, 9, 7);   /* eyes */
    ctx.fillStyle = '#4a3a2c'; ctx.fillRect(27, 36, 10, 4); ctx.fillRect(22, 40, 4, 6); ctx.fillRect(38, 40, 4, 6);  /* nose shadow + mouth corners */
    ctx.fillStyle = '#3a2c22'; ctx.fillRect(26, 46, 12, 3);
  });
  const face = plane(0.075, 0.075, new THREE.MeshBasicMaterial({ map: faceTex, transparent: true }), 0, 0.295, 0.0585, g);
  face.castShadow = false;
  return g;
}
/* Minecraft Creeper — stoic green block */
function buildCreeper() {
  const g = new THREE.Group();
  const green = std({ color: 0x35a03c, roughness: 0.8 });
  const dark = std({ color: 0x2a7a30, roughness: 0.85 });
  [[-0.03], [0.03]].forEach(([lx]) => { const leg = box(0.085, 0.08, 0.085, dark, lx, 0.04, 0, g); leg.castShadow = true; });
  box(0.095, 0.115, 0.095, green, 0, 0.1375, 0, g).castShadow = true;
  box(0.098, 0.095, 0.098, green, 0, 0.245, 0, g).castShadow = true;
  const faceTex = makeTex(64, 64, (ctx) => {
    ctx.clearRect(0, 0, 64, 64);
    ctx.fillStyle = '#0e1a0e';
    ctx.fillRect(12, 14, 13, 13); ctx.fillRect(39, 14, 13, 13);   /* eyes */
    ctx.fillRect(24, 34, 16, 8);                                   /* bridge */
    ctx.fillRect(17, 42, 30, 12);                                  /* mouth */
    ctx.fillRect(13, 42, 7, 8); ctx.fillRect(44, 42, 7, 8);
  });
  const face = plane(0.075, 0.075, new THREE.MeshBasicMaterial({ map: faceTex, transparent: true }), 0, 0.245, 0.0495, g);
  face.castShadow = false;
  return g;
}
/* ── articulated action figures · 1/12 scale, jointed ── */
function figureJoints(g, armMat, jointMat, p) {
  /* shared articulation: shoulder + elbow balls, mitten hands */
  [[-1, p.shX], [1, p.shX]].forEach(([side, sx]) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(p.jR, 10, 8), jointMat);
    sh.position.set(side * sx, p.shY, 0); g.add(sh);
    cylBetween(new THREE.Vector3(side * sx, p.shY, 0), new THREE.Vector3(side * p.elX, p.elY, 0.008), p.armR, armMat, g);
    const el = new THREE.Mesh(new THREE.SphereGeometry(p.jR * 0.8, 10, 8), jointMat);
    el.position.set(side * p.elX, p.elY, 0.008); g.add(el);
    cylBetween(new THREE.Vector3(side * p.elX, p.elY, 0.008), new THREE.Vector3(side * p.handX, p.handY, 0.02), p.armR * 0.85, armMat, g);
    const hand = box(0.032, 0.038, 0.026, armMat, side * p.handX, p.handY - 0.024, 0.024, g);
    hand.castShadow = true;
  });
}
/* VANGUARD — sci-fi assault marine: deep-green plate, gloss visor, crest fin */
function buildVanguard() {
  const g = new THREE.Group();
  const plate = std({ color: 0x2e4a3f, roughness: 0.42, metalness: 0.18 });
  const plateDk = std({ color: 0x22352c, roughness: 0.5, metalness: 0.15 });
  const joint = std({ color: 0x181d1a, roughness: 0.4, metalness: 0.3 });
  const accent = std({ color: 0xd8a92c, roughness: 0.35, metalness: 0.55 });
  [[-0.042], [0.042]].forEach(([lx]) => {
    box(0.062, 0.048, 0.095, plateDk, lx, 0.024, 0.012, g).castShadow = true;                       /* boots */
    cylBetween(new THREE.Vector3(lx, 0.05, 0), new THREE.Vector3(lx, 0.113, 0), 0.03, plate, g);    /* shins */
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), joint);
    knee.position.set(lx, 0.122, 0.012); g.add(knee);
    cylBetween(new THREE.Vector3(lx, 0.132, 0), new THREE.Vector3(lx, 0.19, 0), 0.034, plate, g);   /* thighs */
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), joint);
    hip.position.set(lx, 0.2, 0); g.add(hip);
  });
  box(0.128, 0.042, 0.078, plateDk, 0, 0.222, 0, g).castShadow = true;                              /* hips */
  box(0.13, 0.014, 0.08, accent, 0, 0.245, 0, g);                                                    /* belt */
  cylBetween(new THREE.Vector3(0, 0.252, 0), new THREE.Vector3(0, 0.315, 0), 0.048, plate, g);      /* torso */
  box(0.118, 0.055, 0.022, plateDk, 0, 0.272, 0.036, g);                                             /* chest plate */
  box(0.06, 0.012, 0.012, accent, 0, 0.3, 0.012, g);                                                 /* collar light */
  [[-1], [1]].forEach(([s]) => {                                                                    /* pauldrons */
    const pd = new THREE.Mesh(new THREE.SphereGeometry(0.037, 12, 8), plate);
    pd.scale.set(1.2, 0.72, 1.08); pd.position.set(s * 0.066, 0.306, 0); pd.castShadow = true; g.add(pd);
  });
  figureJoints(g, plate, joint, { shX: 0.062, shY: 0.298, elX: 0.082, elY: 0.23, handX: 0.088, handY: 0.172, armR: 0.015, jR: 0.019 });
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.043, 14, 12), plate);
  helm.scale.set(1, 0.94, 1.02); helm.position.set(0, 0.348, 0); helm.castShadow = true; g.add(helm);
  box(0.062, 0.017, 0.012, std({ color: 0x10161a, roughness: 0.12, metalness: 0.75 }), 0, 0.344, 0.037, g);  /* gloss visor */
  box(0.016, 0.03, 0.05, plateDk, 0, 0.382, -0.006, g);                                /* crest fin */
  box(0.075, 0.075, 0.04, plateDk, 0, 0.268, -0.05, g);                                /* backpack */
  [[-0.022], [0.022]].forEach(([tx]) => {
    const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.025, 8), joint);
    thr.position.set(tx, 0.226, -0.052); g.add(thr);
  });
  return g;
}
/* OPERATIVE — special-ops: olive kit, vest texture, helmet rail + NVG nub */
function buildOperative() {
  const g = new THREE.Group();
  const kit = std({ color: 0x49503f, roughness: 0.62 });
  const kitDk = std({ color: 0x363b2f, roughness: 0.7 });
  const vestMat = std({ color: 0x2c3026, roughness: 0.85 });
  const joint = std({ color: 0x1c1f1a, roughness: 0.45, metalness: 0.25 });
  const tan = std({ color: 0x6b5a3a, roughness: 0.6 });
  [[-0.042], [0.042]].forEach(([lx]) => {
    box(0.058, 0.042, 0.088, kitDk, lx, 0.021, 0.008, g).castShadow = true;                          /* boots */
    cylBetween(new THREE.Vector3(lx, 0.045, 0), new THREE.Vector3(lx, 0.108, 0), 0.027, kit, g);     /* shins */
    box(0.036, 0.02, 0.014, kitDk, lx, 0.082, 0.024, g);                                             /* kneepads */
    cylBetween(new THREE.Vector3(lx, 0.126, 0), new THREE.Vector3(lx, 0.185, 0), 0.031, kit, g);     /* thighs */
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), joint);
    hip.position.set(lx, 0.195, 0); g.add(hip);
  });
  box(0.122, 0.04, 0.074, kitDk, 0, 0.212, 0, g).castShadow = true;                                  /* hips */
  box(0.124, 0.012, 0.076, tan, 0, 0.235, 0, g);                                                     /* rig belt */
  box(0.118, 0.098, 0.07, kit, 0, 0.278, 0, g).castShadow = true;                                    /* torso */
  const vest = box(0.1, 0.08, 0.02, vestMat, 0, 0.278, 0.033, g);                                    /* plate carrier */
  vest.castShadow = true;
  box(0.1, 0.009, 0.02, tan, 0, 0.256, 0.034, g);                                                    /* vest strap */
  [[-1], [1]].forEach(([s]) => { box(0.02, 0.05, 0.05, kitDk, s * 0.062, 0.283, 0, g); });           /* shoulder pads */
  figureJoints(g, kit, joint, { shX: 0.062, shY: 0.3, elX: 0.08, elY: 0.234, handX: 0.086, handY: 0.178, armR: 0.013, jR: 0.017 });
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.041, 14, 12), kitDk);
  helm.scale.set(1, 0.8, 1.08); helm.position.set(0, 0.338, -0.002); helm.castShadow = true; g.add(helm);
  box(0.052, 0.012, 0.012, joint, 0, 0.352, 0.036, g);                                               /* front rail */
  box(0.014, 0.014, 0.014, joint, 0, 0.34, 0.041, g);                                                /* NVG mount */
  box(0.056, 0.02, 0.02, joint, 0, 0.318, 0.026, g);                                                 /* shemagh wrap */
  const lens = std({ color: 0x1a1408, roughness: 0.25, metalness: 0.2, emissive: 0x8a5a1a, emissiveIntensity: 0.35 });
  [[-0.018], [0.018]].forEach(([lx]) => {
    const gog = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.008, 10), lens);
    gog.position.set(lx, 0.322, 0.033); gog.rotation.x = Math.PI / 2; g.add(gog);
  });
  const comms = box(0.006, 0.03, 0.006, joint, 0.043, 0.322, 0.005, g);                              /* antenna */
  return g;
}
const steve = buildSteve(), creeper = buildCreeper(), vanguard = buildVanguard(), operative = buildOperative();
steve.position.set(-5.32, 0.748, -1.25); steve.rotation.y = Math.PI / 2 - 0.2;
creeper.position.set(-5.32, 0.748, -0.55); creeper.rotation.y = Math.PI / 2 + 0.18;
vanguard.position.set(-5.32, 0.748, 0.25); vanguard.rotation.y = Math.PI / 2 - 0.1;
operative.position.set(-5.32, 0.748, 1.1); operative.rotation.y = Math.PI / 2 + 0.24;
scene.add(steve, creeper, vanguard, operative);
/* a little ammo crate prop for the Siege half of the table */
box(0.16, 0.075, 0.09, std({ color: 0x54462c, roughness: 0.75 }), -5.36, 0.786, 0.72);
box(0.165, 0.012, 0.095, std({ color: 0x3a3020, roughness: 0.7 }), -5.36, 0.823, 0.72);


/* ════════════ 10 · Letter envelope (interactable: contact) ════════════ */
const envGroup = new THREE.Group();
envGroup.position.set(-1.62, deskTopY + 0.012, -3.78);
envGroup.rotation.y = 0.42;
scene.add(envGroup);
const envelope = box(0.46, 0.022, 0.31, std({ color: 0xe6dcc6, roughness: 0.85 }), 0, 0, 0, envGroup);
const envTex = makeTex(512, 340, (ctx, w, h) => {
  ctx.fillStyle = '#e6dcc6'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#b3a482'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(w / 2, h * 0.58); ctx.lineTo(w - 8, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, h - 8); ctx.lineTo(w * 0.38, h * 0.42); ctx.moveTo(w - 8, h - 8); ctx.lineTo(w * 0.62, h * 0.42); ctx.stroke();
  ctx.fillStyle = '#9eb8aa'; ctx.save(); ctx.translate(w - 96, h - 96); ctx.rotate(0.12);
  ctx.fillRect(-40, -30, 80, 60); ctx.fillStyle = '#0b0d10'; ctx.font = '800 30px Manrope, sans-serif'; ctx.fillText('ZY.', -30, 12); ctx.restore();
});
const envFace = plane(0.44, 0.29, std({ map: envTex, roughness: 0.85 }), 0, 0.0125, 0, envGroup);
envFace.rotation.x = -Math.PI / 2;
const envCage = edgeCage([envelope, envFace]);
interactables.push({ id: 'letter', meshes: [envelope, envFace], highlight: envCage });

const monCage = edgeCage([screenBody, screenPlane, monNeck, monBase]);
interactables.push({ id: 'about', meshes: [screenBody, screenPlane], highlight: monCage });

/* ════════════ 10b · The workbench — Arduino hand + SAP-1 ════════════ */
const BENCH_POS = { x: 0, z: 4.2 };         /* the far wall behind you — the PC stays in front */
const benchGroup = new THREE.Group();
benchGroup.position.set(BENCH_POS.x, 0, BENCH_POS.z);
benchGroup.rotation.y = Math.PI;   /* faces back toward the PC / the player */
scene.add(benchGroup);

const benchTopY = 0.905;
const woodMat = std({ color: 0x3a2f24, roughness: 0.7 });
box(2.92, 0.12, 1.14, woodMat, 0, 0.84, 0, benchGroup);
box(0.1, 0.8, 1.06, woodMat, -1.38, 0.39, 0, benchGroup);
box(0.1, 0.8, 1.06, woodMat, 1.38, 0.39, 0, benchGroup);
box(2.72, 0.07, 0.98, std({ color: 0x2c241c, roughness: 0.8 }), 0, 0.3, 0, benchGroup);
/* pegboard backing mounted on the wall behind the bench */
const pegTex = makeTex(1024, 448, (ctx, w, h) => {
  ctx.fillStyle = '#201a14'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0f0c08';
  for (let y = 16; y < h; y += 22) for (let x = 16; x < w; x += 22) { ctx.beginPath(); ctx.arc(x, y, 3.1, 0, Math.PI * 2); ctx.fill(); }
});
const peg = plane(2.55, 1.02, std({ map: pegTex, roughness: 0.92 }), BENCH_POS.x, 1.74, 4.74);
peg.rotation.y = Math.PI;

/* ── Arduino Uno ── */
/* electronics tray — open box the Uno and breadboard live in */
const trayMat = std({ color: 0x2f3338, roughness: 0.55 });
box(0.52, 0.02, 0.42, trayMat, 0.42, benchTopY + 0.01, -0.05, benchGroup);
box(0.52, 0.045, 0.02, trayMat, 0.42, benchTopY + 0.032, -0.255, benchGroup);
box(0.52, 0.045, 0.02, trayMat, 0.42, benchTopY + 0.032, 0.155, benchGroup);
box(0.02, 0.045, 0.42, trayMat, 0.17, benchTopY + 0.032, -0.05, benchGroup);
box(0.02, 0.045, 0.42, trayMat, 0.67, benchTopY + 0.032, -0.05, benchGroup);
const trayLabel = makeTex(384, 64, (ctx, w, h) => {
  ctx.fillStyle = '#2f3338'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#aeb6bf'; ctx.font = '500 26px "DM Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('ARDUINO · UNO', w / 2, 40);
});
plane(0.3, 0.05, std({ map: trayLabel, roughness: 0.6 }), 0.42, benchTopY + 0.056, 0.158, benchGroup).rotation.x = -Math.PI / 2;

const unoGroup = new THREE.Group();
unoGroup.position.set(0.42, benchTopY + 0.02, -0.115);
unoGroup.rotation.y = 0.18;
benchGroup.add(unoGroup);
const pcbMat = std({ color: 0x16508c, roughness: 0.45 });
box(0.34, 0.016, 0.23, pcbMat, 0, 0, 0, unoGroup);
box(0.05, 0.022, 0.055, std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.75 }), -0.145, 0.002, -0.055, unoGroup);   /* USB shell */
box(0.055, 0.026, 0.075, std({ color: 0x1a1a1a, roughness: 0.5 }), -0.14, 0.002, 0.055, unoGroup);                       /* power jack */
box(0.29, 0.014, 0.026, std({ color: 0x111111, roughness: 0.6 }), 0.01, 0.012, -0.095, unoGroup);                         /* header row top */
box(0.29, 0.014, 0.026, std({ color: 0x111111, roughness: 0.6 }), 0.01, 0.012, 0.095, unoGroup);                          /* header row bottom */
const unoLabelTex = makeTex(256, 96, (ctx, w, h) => {
  ctx.fillStyle = '#16508c'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e8ecf2'; ctx.font = '700 34px "DM Mono", monospace';
  ctx.textAlign = 'center'; ctx.fillText('ARDUINO', w / 2, 42);
  ctx.fillStyle = '#8fb4d8'; ctx.font = '400 15px "DM Mono", monospace';
  ctx.fillText('UNO R3', w / 2, 70);
});
plane(0.19, 0.072, std({ map: unoLabelTex, roughness: 0.5 }), 0.03, 0.0095, 0.02, unoGroup).rotation.x = -Math.PI / 2;
/* crystal + chip */
box(0.055, 0.012, 0.028, std({ color: 0xc7c9cd, roughness: 0.25, metalness: 0.7 }), 0.08, 0.013, -0.03, unoGroup);
box(0.085, 0.013, 0.028, std({ color: 0x222222, roughness: 0.45 }), 0.075, 0.013, 0.035, unoGroup);

/* ── breadboard ── */
const bbWhite = std({ color: 0xdcd8cc, roughness: 0.6 });
const breadboard = box(0.23, 0.025, 0.155, bbWhite, 0.42, benchTopY + 0.0325, 0.055, benchGroup);
const bbTex = makeTex(256, 168, (ctx, w, h) => {
  ctx.fillStyle = '#dcd8cc'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b9b4a6';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 16; c++) { ctx.fillRect(18 + c * 14, 22 + r * 24, 5, 5); }
  ctx.fillStyle = '#c96a5a'; ctx.fillRect(10, 8, w - 20, 3); ctx.fillStyle = '#4a7ac9'; ctx.fillRect(10, h - 11, w - 20, 3);
});
plane(0.22, 0.145, std({ map: bbTex, roughness: 0.6 }), 0.42, benchTopY + 0.0465, 0.055, benchGroup).rotation.x = -Math.PI / 2;

/* ── 9V battery ── */
box(0.032, 0.05, 0.048, std({ color: 0x1c1c1c, roughness: 0.4 }), 0.78, benchTopY + 0.026, 0.06, benchGroup);
box(0.014, 0.008, 0.012, std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.7 }), 0.772, benchTopY + 0.056, 0.065, benchGroup);
box(0.014, 0.008, 0.012, std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.7 }), 0.792, benchTopY + 0.056, 0.065, benchGroup);

/* ── the robot arm — articulated profile, bold links, round joints ── */
const armParts = [];
const linkMat  = std({ color: 0xe9e6dc, roughness: 0.48 });           /* printed white links */
const jointMat = std({ color: 0x1c1c20, roughness: 0.38, metalness: 0.22 });
const accentMat = std({ color: 0xd8933a, roughness: 0.42 });          /* burnt-orange hubs */
const steelMat = std({ color: 0xb8bcc2, roughness: 0.25, metalness: 0.8 });

const handRoot = new THREE.Group();
handRoot.position.set(-0.32, benchTopY + 0.004, 0.02);
benchGroup.add(handRoot);

const link = (x1, y1, x2, y2, w, z) => {
  /* one cheek of a parallel link pair, drawn as a box stretched between the joints */
  const len = Math.hypot(x2 - x1, y2 - y1);
  const m = box(w, len, 0.024, linkMat, (x1 + x2) / 2, (y1 + y2) / 2, z, handRoot);
  m.rotation.z = -Math.atan2(x2 - x1, y2 - y1);
  armParts.push(m);
  return m;
};
const disc = (x, y, r, thick, mat, z) => {
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, thick, 22), mat || jointMat);
  d.position.set(x, y, z || 0);
  d.rotation.x = Math.PI / 2;                                         /* axis → z, faces the player */
  d.castShadow = true;
  handRoot.add(d);
  armParts.push(d);
  return d;
};

/* base plate + trapezoid pedestal + accent ring + column housing */
armParts.push(box(0.30, 0.026, 0.19, jointMat, 0.045, 0.013, 0, handRoot));
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.112, 0.068, 24), jointMat);
pedestal.position.set(0.045, 0.06, 0); pedestal.castShadow = true; handRoot.add(pedestal); armParts.push(pedestal);
const pedRing = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.014, 24), accentMat);
pedRing.position.set(0.045, 0.1, 0); handRoot.add(pedRing); armParts.push(pedRing);
armParts.push(box(0.112, 0.072, 0.096, linkMat, 0.045, 0.14, 0, handRoot));

/* shoulder → elbow (twin cheeks) → wrist, side-profile chain.
   Posed: folded down at the elbow (2nd joint), claw dropped forward at the wrist (3rd) */
const S = { x: 0.045, y: 0.196 };
const E = { x: 0.172, y: 0.31 };
const W_REST = { x: 0.282, y: 0.425 };
const forearmFold = -Math.PI * 0.21;                             /* 2nd joint — elbow drops the forearm */
const wristFold   = -Math.PI * 0.28;                             /* 3rd joint — wrist drops the claw */
const foreLen = Math.hypot(W_REST.x - E.x, W_REST.y - E.y);
const foreAng = Math.atan2(W_REST.y - E.y, W_REST.x - E.x) + forearmFold;
const W = { x: E.x + Math.cos(foreAng) * foreLen, y: E.y + Math.sin(foreAng) * foreLen };
const rotClaw = (x, y) => {                                      /* rigid drop of the whole claw about the wrist */
  const dx = x - W_REST.x, dy = y - W_REST.y;
  const c = Math.cos(wristFold), s = Math.sin(wristFold);
  return [W.x + dx * c - dy * s, W.y + dx * s + dy * c];
};
link(S.x, S.y, E.x, E.y, 0.032, 0.036);
link(S.x, S.y, E.x, E.y, 0.032, -0.036);
link(E.x, E.y, W.x, W.y, 0.026, 0.03);
link(E.x, E.y, W.x, W.y, 0.026, -0.03);
disc(S.x, S.y, 0.05, 0.096);            /* shoulder */
disc(S.x, S.y, 0.02, 0.1, accentMat);
disc(E.x, E.y, 0.04, 0.086);            /* elbow */
disc(E.x, E.y, 0.016, 0.09, accentMat);
disc(W.x, W.y, 0.029, 0.07);            /* wrist */
disc(W.x, W.y, 0.012, 0.074, accentMat);

/* the claw — palm + two hooked fingers, curled forward at the wrist */
const palmP = rotClaw(0.302, 0.452);
const palm = box(0.056, 0.026, 0.046, linkMat, palmP[0], palmP[1], 0, handRoot);
palm.rotation.z = -0.52 + wristFold; armParts.push(palm);
const fingerMat = std({ color: 0xe9e6dc, roughness: 0.42 });
const fA1 = rotClaw(0.328, 0.475), fA2 = rotClaw(0.346, 0.485);
const fB1 = rotClaw(0.318, 0.423), fB2 = rotClaw(0.336, 0.41);
const fingerA1 = box(0.015, 0.052, 0.016, fingerMat, fA1[0], fA1[1], 0.013, handRoot);
fingerA1.rotation.z = -0.95 + wristFold; armParts.push(fingerA1);
const fingerA2 = box(0.014, 0.03, 0.015, fingerMat, fA2[0], fA2[1], 0.013, handRoot);
fingerA2.rotation.z = 0.85 + wristFold; armParts.push(fingerA2);
const fingerB1 = box(0.015, 0.052, 0.016, fingerMat, fB1[0], fB1[1], -0.013, handRoot);
fingerB1.rotation.z = 0.95 + wristFold; armParts.push(fingerB1);
const fingerB2 = box(0.014, 0.03, 0.015, fingerMat, fB2[0], fB2[1], -0.013, handRoot);
fingerB2.rotation.z = -0.85 + wristFold; armParts.push(fingerB2);
/* claw pads — burnt orange contact points */
const padA = rotClaw(0.355, 0.477), padB = rotClaw(0.345, 0.404);
armParts.push(box(0.014, 0.008, 0.016, accentMat, padA[0], padA[1], 0.013, handRoot));
armParts.push(box(0.014, 0.008, 0.016, accentMat, padB[0], padB[1], -0.013, handRoot));

/* a stub lead curling back to the twin controllers on the bench */
const leadCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.02, 0.03, 0),
  new THREE.Vector3(0.09, 0.008, 0.16),
  new THREE.Vector3(0.32, 0.006, 0.28),
  new THREE.Vector3(0.52, 0.006, 0.2),
]);
const lead = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 16, 0.0052, 5), std({ color: 0xd8933a, roughness: 0.6 }));
handRoot.add(lead);
armParts.push(lead);

/* arm interactable — any mesh on the arm opens the panel */
const handHit = box(0.58, 0.6, 0.26, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0.13, 0.25, 0, handRoot);
handHit.castShadow = false;
const handCage = edgeCage(armParts);
interactables.push({ id: 'hand', meshes: [handHit, ...armParts], highlight: handCage });

/* ── SAP-1, the Ben Eater breadboard build ── */
/* Reference: Ben Eater's eight-bit breadboard computer series — 74LS logic on
   half-size breadboards, hand-stepped clock, EEPROM microcode. */
const sapGroup = new THREE.Group();
sapGroup.position.set(-0.98, benchTopY + 0.004, -0.05);
sapGroup.rotation.y = -0.14;
benchGroup.add(sapGroup);
const sapParts = [];

/* wooden base board the breadboards are screwed to */
const sapBase = box(1.08, 0.028, 0.6, std({ color: 0x4a3a28, roughness: 0.75 }), 0, 0.014, 0, sapGroup);
sapParts.push(sapBase);

/* breadboard hole-grid texture */
const stripTex = makeTex(128, 224, (ctx, w, h) => {
  ctx.fillStyle = '#d9d3c5'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b9b3a4';
  for (let y = 10; y < h - 8; y += 14) for (let x = 8; x < w - 8; x += 11) { ctx.fillRect(x, y, 4, 3.4); }
  ctx.fillStyle = '#c96a5a'; ctx.fillRect(0, 0, w, 5);
  ctx.fillStyle = '#4a7ac9'; ctx.fillRect(0, h - 5, w, 5);
});
const stripMat = std({ map: stripTex, roughness: 0.62 });
[-0.36, 0, 0.36].forEach((x) => {
  const strip = box(0.32, 0.035, 0.56, stripMat, x, 0.046, 0, sapGroup);
  sapParts.push(strip);
});

const chipMat = std({ color: 0x15161a, roughness: 0.42 });
const chipDot = std({ color: 0x2e2f36, roughness: 0.4 });
function dipChip(parent, x, y, z, w, d, alongZ) {
  const chip = box(alongZ ? d : w, 0.02, alongZ ? w : d, chipMat, x, y, z, parent);
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.003, 8), chipDot);
  dot.position.set(x - (alongZ ? 0 : w / 2 - 0.009), y + 0.012, z - (alongZ ? w / 2 - 0.009 : 0));
  parent.add(dot);
  sapParts.push(chip, dot);
  return chip;
}
/* little handwritten tape labels */
function makeLabel(text) {
  const t = makeTex(192, 56, (ctx, w, h) => {
    ctx.fillStyle = '#e8e4d2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3c3a30'; ctx.font = '600 27px "DM Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  });
  const m = plane(0.052, 0.015, std({ map: t, roughness: 0.85 }), 0, 0, 0, sapGroup);
  m.rotation.x = -Math.PI / 2;
  return m;
}

const LED_ON = 2.6, LED_OFF = 0.32;
function ledRow(parent, x, y, z, bits, colors) {
  /* bits: array of 0/1 left to right (MSB left) */
  bits.forEach((on, i) => {
    const col = colors[i] || 0xff2a1a;
    const led = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0075, 0.0075, 0.012, 10),
      new THREE.MeshStandardMaterial({ color: 0x1a0505, emissive: on ? col : 0x140303, emissiveIntensity: on ? LED_ON : LED_OFF })
    );
    led.position.set(x - 0.1225 + i * 0.035, y, z);
    parent.add(led);
    sapParts.push(led);
  });
}

/* ── strip 1 (left): CLOCK on top, PROGRAM COUNTER below ── */
dipChip(sapGroup, -0.36, 0.072, -0.155, 0.045, 0.024, false);          /* 555 timer, DIP-8 */
const clockBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 12), std({ color: 0xb03a2e, roughness: 0.5 }));
clockBtn.position.set(-0.475, 0.07, -0.085); sapGroup.add(clockBtn);
const speedPot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.022, 14), std({ color: 0x2a5ec9, roughness: 0.35 }));
speedPot.position.set(-0.245, 0.075, -0.085); sapGroup.add(speedPot);
const speedPotScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.002, 8), std({ color: 0xd8d4c8, roughness: 0.3, metalness: 0.7 }));
speedPotScrew.position.set(-0.245, 0.087, -0.085); sapGroup.add(speedPotScrew);
const clkLedMat = new THREE.MeshStandardMaterial({ color: 0x1a0505, emissive: 0xffb35c, emissiveIntensity: 1.2 });
const clkLed = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.013, 10), clkLedMat);
clkLed.position.set(-0.36, 0.072, -0.085); sapGroup.add(clkLed);
sapParts.push(clockBtn, speedPot, speedPotScrew, clkLed);
const clkLabel = makeLabel('CLK'); clkLabel.position.set(-0.36, 0.0662, -0.225); sapGroup.add(clkLabel);

dipChip(sapGroup, -0.36, 0.072, 0.115, 0.082, 0.03, false);            /* 74LS161, DIP-16 */
ledRow(sapGroup, -0.36, 0.07, 0.205, [0, 0, 0, 1], [0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a]);
const pcLabel = makeLabel('PC'); pcLabel.position.set(-0.36, 0.0662, 0.045); sapGroup.add(pcLabel);

/* ── strip 2 (middle): RAM + EEPROM above, REGISTER A below ── */
dipChip(sapGroup, -0.055, 0.072, -0.14, 0.105, 0.032, false);          /* 6116 RAM */
dipChip(sapGroup, 0.105, 0.071, -0.14, 0.068, 0.028, false);           /* 28C16 EEPROM microcode */
const ramLabel = makeLabel('RAM'); ramLabel.position.set(-0.055, 0.0662, -0.028); sapGroup.add(ramLabel);
const eeLabel = makeLabel('µCODE'); eeLabel.position.set(0.105, 0.0662, -0.028); sapGroup.add(eeLabel);

dipChip(sapGroup, -0.02, 0.072, 0.115, 0.08, 0.03, false);             /* 74LS173, DIP-16 */
ledRow(sapGroup, -0.02, 0.07, 0.212, [0, 0, 1, 0, 1, 1, 1, 0], [0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a]);
const aLabel = makeLabel('A'); aLabel.position.set(-0.02, 0.0662, 0.048); sapGroup.add(aLabel);

/* ── strip 3 (right): REGISTER B above, OUTPUT below ── */
dipChip(sapGroup, 0.36, 0.072, -0.135, 0.08, 0.03, false);             /* 74LS173 */
ledRow(sapGroup, 0.36, 0.07, -0.245, [0, 1, 0, 1, 0, 0, 1, 1], [0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a, 0xff2a1a]);
const bLabel = makeLabel('B'); bLabel.position.set(0.36, 0.0662, -0.015); sapGroup.add(bLabel);

dipChip(sapGroup, 0.36, 0.072, 0.13, 0.092, 0.03, false);              /* 74LS273, DIP-20 */
ledRow(sapGroup, 0.36, 0.07, 0.212, [1, 0, 1, 0, 0, 1, 0, 1], [0x2aff5a, 0x2aff5a, 0x2aff5a, 0x2aff5a, 0x2aff5a, 0x2aff5a, 0x2aff5a, 0x2aff5a]);
const outLabel = makeLabel('OUT'); outLabel.position.set(0.36, 0.0662, 0.048); sapGroup.add(outLabel);

/* ── rainbow wire nest: deterministic seed so it looks wired, not random ── */
let wireSeed = 1234567;
const srand = () => { wireSeed = (wireSeed * 16807) % 2147483647; return wireSeed / 2147483647; };
const wireColors = [0xd8933a, 0xc94b4b, 0xe3c565, 0x3a6ec9, 0x4ba35e, 0x8a5ec9, 0xd8d4c8];
const wireEnds = [
  [-0.36, -0.075], [-0.36, 0.115], [-0.055, -0.14], [0.105, -0.14],
  [-0.02, 0.115], [0.36, -0.135], [0.36, 0.13], [-0.36, -0.155],
];
for (let i = 0; i < 17; i++) {
  const a = wireEnds[Math.floor(srand() * wireEnds.length)];
  const b = wireEnds[Math.floor(srand() * wireEnds.length)];
  if (a === b) continue;
  const p0 = new THREE.Vector3(a[0] + (srand() - 0.5) * 0.05, 0.075, a[1] + (srand() - 0.5) * 0.03);
  const p2 = new THREE.Vector3(b[0] + (srand() - 0.5) * 0.05, 0.075, b[1] + (srand() - 0.5) * 0.03);
  const mid = p0.clone().lerp(p2, 0.5);
  mid.y = 0.095 + srand() * 0.075;
  mid.x += (srand() - 0.5) * 0.05;
  const curve = new THREE.CatmullRomCurve3([p0, mid, p2]);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 14, 0.0032, 4),
    std({ color: wireColors[i % wireColors.length], roughness: 0.55 })
  );
  sapGroup.add(wire);
  sapParts.push(wire);
}

/* SAP-1 interactable — any part of the build opens the panel */
const sapHit = box(1.14, 0.26, 0.66, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 0.13, 0, sapGroup);
sapHit.castShadow = false;
const sapCage = edgeCage(sapParts);
interactables.push({ id: 'sap1', meshes: [sapHit, ...sapParts], highlight: sapCage });

/* Malvino manual */
const manual = box(0.34, 0.02, 0.25, std({ color: 0xd9cfb4, roughness: 0.85 }), 0.42, benchTopY + 0.014, 0.375, benchGroup);
manual.rotation.y = 0.3;
const manualTex = makeTex(256, 196, (ctx, w, h) => {
  ctx.fillStyle = '#d9cfb4'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#28303a'; ctx.font = '700 21px Manrope, sans-serif';
  ctx.fillText('DIGITAL', 26, 56); ctx.fillText('COMPUTER', 26, 82); ctx.fillText('ELECTRONICS', 26, 108);
  ctx.fillStyle = '#6a6152'; ctx.font = '400 13px "DM Mono", monospace';
  ctx.fillText('MALVINO · BROWN', 26, 150);
});
plane(0.32, 0.23, std({ map: manualTex, roughness: 0.85 }), 0.42, benchTopY + 0.025, 0.375, benchGroup).rotation.x = -Math.PI / 2;

/* bench tag — small label so the bench reads as intentional */
const tagTex = makeTex(384, 128, (ctx, w, h) => {
  ctx.fillStyle = '#1a1c1e'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3d444b'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#c8b285'; ctx.font = '500 34px "DM Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('BENCH · DO NOT MOVE', w / 2, 56);
  ctx.fillStyle = '#6a7076'; ctx.font = '400 18px "DM Mono", monospace';
  ctx.fillText('solder · servos · sixteen bytes', w / 2, 96);
});
const tag = plane(0.72, 0.24, std({ map: tagTex, roughness: 0.7 }), BENCH_POS.x, 1.13, 4.73);
tag.rotation.y = Math.PI;

/* ── back-wall tool row: multimeter (left of this), screwdrivers, drill ── */
const screwRail = box(0.82, 0.055, 0.045, std({ color: 0x503a26, roughness: 0.65 }), -0.28, 1.66, 4.735);
box(0.035, 0.16, 0.01, std({ color: 0x2a2118, roughness: 0.7 }), -0.62, 1.57, 4.745);
box(0.035, 0.16, 0.01, std({ color: 0x2a2118, roughness: 0.7 }), 0.06, 1.57, 4.745);
const driverCols = [0xb3402e, 0xd8a92c, 0x2e5fb3, 0x3d8a3d, 0x4a4a4a];
driverCols.forEach((c, i) => {
  const dx = -0.56 + i * 0.145;
  const g = new THREE.Group();
  g.position.set(dx, 1.6, 4.725);
  scene.add(g);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.085, 10), std({ color: c, roughness: 0.45 }));
  handle.position.y = -0.045; g.add(handle);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.018, 8), std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.75 }));
  collar.position.y = -0.097; g.add(collar);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.135, 8), std({ color: 0xb8bcc2, roughness: 0.25, metalness: 0.85 }));
  shaft.position.y = -0.174; g.add(shaft);
  if (i % 2 === 0) {
    const tip = box(0.016, 0.018, 0.004, std({ color: 0x8a8f96, roughness: 0.3, metalness: 0.8 }), 0, -0.252, 0, g);
    tip.castShadow = false;
  }
});
/* small cordless drill, hung by its battery */
const drillBody = box(0.24, 0.08, 0.085, std({ color: 0x2c4a3e, roughness: 0.5 }), 0.78, 1.98, 4.72);
const drillTop = box(0.09, 0.035, 0.06, std({ color: 0x22382f, roughness: 0.55 }), 0.84, 2.0375, 4.72);
const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.07, 10), std({ color: 0x3a4046, roughness: 0.35, metalness: 0.7 }));
chuck.position.set(0.615, 1.98, 4.72); chuck.rotation.z = Math.PI / 2; scene.add(chuck);
const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.09, 6), std({ color: 0xb8bcc2, roughness: 0.2, metalness: 0.9 }));
bit.position.set(0.552, 1.98, 4.72); bit.rotation.z = Math.PI / 2; scene.add(bit);
const drillGrip = box(0.075, 0.125, 0.08, std({ color: 0x22382f, roughness: 0.6 }), 0.84, 1.865, 4.72);
drillGrip.rotation.z = 0.18;
const drillBatt = box(0.1, 0.045, 0.1, std({ color: 0xd8a92c, roughness: 0.5 }), 0.825, 1.755, 4.72);

/* wall-hung multimeter — same unit as the bench one, mounted on a hook */
const wallMM = new THREE.Group();
wallMM.position.set(-0.42, 1.98, 4.735);
scene.add(wallMM);
const wmBody = box(0.16, 0.25, 0.055, std({ color: 0xd8a92c, roughness: 0.45 }), 0, 0, 0, wallMM);
const wmFace = makeTex(128, 200, (ctx, w, h) => {
  ctx.fillStyle = '#d8a92c'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.roundRect(10, 12, w - 20, 62, 6); ctx.fill();
  ctx.fillStyle = '#7de3a8'; ctx.font = '500 30px monospace'; ctx.textAlign = 'center';
  ctx.fillText('5.13', w / 2, 51);
  ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(w / 2, 132, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4d2'; ctx.beginPath(); ctx.arc(w / 2, 132, 29, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141414'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(w / 2, 132); ctx.lineTo(w / 2 + 17, 119); ctx.stroke();
  ctx.fillStyle = '#141414';
  ctx.fillRect(16, 182, 26, 9); ctx.fillRect(60, 182, 26, 9); ctx.fillRect(104, 182, 8, 9);
});
const wmFaceMesh = plane(0.14, 0.225, std({ map: wmFace, roughness: 0.45 }), 0, 0.008, 0.0285, wallMM);
wmFaceMesh.castShadow = false;
const wmHook = box(0.05, 0.05, 0.02, std({ color: 0x23282c, roughness: 0.5, metalness: 0.5 }), 0, 0.148, -0.008, wallMM);
/* hanging leads */
const wmRed = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.05, -0.09, 0.02), new THREE.Vector3(0.09, -0.28, 0.06), new THREE.Vector3(0.17, -0.47, 0.04),
]), 12, 0.007, 6), std({ color: 0xb03a2e, roughness: 0.6 }));
wallMM.add(wmRed);
const wmBlk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.05, -0.09, 0.02), new THREE.Vector3(-0.02, -0.3, 0.08), new THREE.Vector3(-0.09, -0.5, 0.05),
]), 12, 0.007, 6), std({ color: 0x141414, roughness: 0.6 }));
wallMM.add(wmBlk);

/* ── more bench tools hung on the pegboard ── */
/* soldering iron, angled in its stand */
const ironMat = std({ color: 0x2b2b2b, roughness: 0.5 });
const ironStand = box(0.2, 0.025, 0.09, std({ color: 0x3a4046, roughness: 0.45, metalness: 0.6 }), -1.02, 1.81, 4.71);
const ironStandPost = box(0.02, 0.16, 0.02, std({ color: 0x3a4046, roughness: 0.45, metalness: 0.6 }), -1.1, 1.89, 4.72);
ironStandPost.rotation.z = 0.5;
const ironBody = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.17, 10), ironMat);
ironBody.position.set(-0.97, 1.97, 4.72); ironBody.rotation.z = 0.72; scene.add(ironBody);
const ironHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 0.085, 10), std({ color: 0xd86a1e, roughness: 0.5 }));
ironHandle.position.set(-0.912, 2.03, 4.72); ironHandle.rotation.z = 0.72; scene.add(ironHandle);
const ironTip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.05, 8), std({ color: 0xb8bcc2, roughness: 0.25, metalness: 0.85 }));
ironTip.position.set(-1.032, 1.895, 4.72); ironTip.rotation.z = 0.72; scene.add(ironTip);
const ironCord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.885, 2.06, 4.72), new THREE.Vector3(-0.83, 2.14, 4.73), new THREE.Vector3(-0.88, 2.21, 4.72), new THREE.Vector3(-0.96, 2.24, 4.725),
]), 16, 0.004, 5), ironMat);
scene.add(ironCord);

/* desoldering pump — vertical, left of the rail */
const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.135, 12), std({ color: 0xd8d3c8, roughness: 0.4 }));
pumpBody.position.set(-0.78, 1.42, 4.72); scene.add(pumpBody);
const pumpTop = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.035, 10), std({ color: 0xb3402e, roughness: 0.45 }));
pumpTop.position.set(-0.78, 1.505, 4.72); scene.add(pumpTop);
const pumpNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.055, 8), std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.8 }));
pumpNoz.position.set(-0.78, 1.325, 4.72); scene.add(pumpNoz);

/* diagonal cutters — crossed jaws, red grips */
const cutMetal = std({ color: 0x9aa0a8, roughness: 0.28, metalness: 0.85 });
const cutGrip = std({ color: 0xb3402e, roughness: 0.5 });
[[-0.055, 0], [0.055, 1]].forEach(([off, flip]) => {
  const jaw = box(0.018, 0.11, 0.012, cutMetal, 0.36 + off * 0.55, 1.6, 4.72);
  jaw.rotation.z = flip ? -0.32 : 0.32;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.115, 8), cutGrip);
  grip.position.set(0.36 - off, 1.475, 4.72); grip.rotation.z = flip ? -0.2 : 0.2; scene.add(grip);
});
const cutPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.014, 10), cutMetal);
cutPivot.position.set(0.36, 1.545, 4.72); cutPivot.rotation.x = Math.PI / 2; scene.add(cutPivot);

/* wire strippers — longer plier, blue grips, stripped-wire notch hint */
const strMetal = std({ color: 0x8a9098, roughness: 0.3, metalness: 0.85 });
const strGrip = std({ color: 0x2e5fb3, roughness: 0.5 });
[[-0.045, 0.22], [0.045, -0.22]].forEach(([off, tilt]) => {
  const half = box(0.014, 0.19, 0.011, strMetal, 0.62 + off * 0.4, 1.53, 4.72);
  half.rotation.z = tilt;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.1, 8), strGrip);
  grip.position.set(0.62 - off, 1.42, 4.72); grip.rotation.z = tilt * 0.8; scene.add(grip);
});

/* tweezers — two fine prongs angled toward each other */
const tweez = std({ color: 0xb8bcc2, roughness: 0.22, metalness: 0.9 });
[[-0.017, 0.09], [0.017, -0.09]].forEach(([off, tilt]) => {
  const prong = box(0.007, 0.115, 0.006, tweez, 0.85 + off, 1.53, 4.72);
  prong.rotation.z = tilt;
});

/* hex key set — three L rods in a rail */
const hexRail = box(0.2, 0.035, 0.02, std({ color: 0x23282c, roughness: 0.5, metalness: 0.4 }), 1.13, 1.47, 4.725);
[[0.04, 0.085], [0.1, 0.11], [0.16, 0.065]].forEach(([off, len]) => {
  const key = new THREE.Group();
  key.position.set(1.07 + off, 1.55, 4.72);
  scene.add(key);
  const v = box(0.008, len, 0.008, tweez, 0, 0, 0, key);
  const h = box(0.008, 0.045, 0.008, tweez, 0.014, len / 2 - 0.005, 0, key);
  h.rotation.z = Math.PI / 2;
});

/* red wire spool — copper wound, hung by its axle */
const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 18), std({ color: 0xb03a2e, roughness: 0.55 }));
spool.position.set(-0.08, 2.02, 4.72); spool.rotation.x = Math.PI / 2; scene.add(spool);
const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.056, 12), std({ color: 0xd8d3c8, roughness: 0.4 }));
spoolCore.position.set(-0.08, 2.02, 4.72); spoolCore.rotation.x = Math.PI / 2; scene.add(spoolCore);
const spoolCopper = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.011, 6, 18), std({ color: 0xc07a30, roughness: 0.35, metalness: 0.7 }));
spoolCopper.position.set(-0.08, 2.02, 4.745); scene.add(spoolCopper);

/* magnifying glass — ring + handle, hangs from a peg */
const magRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0075, 8, 22), std({ color: 0xb8bcc2, roughness: 0.25, metalness: 0.85 }));
magRing.position.set(0.24, 2.0, 4.72); scene.add(magRing);
const magGlass = new THREE.Mesh(new THREE.CircleGeometry(0.044, 22), new THREE.MeshStandardMaterial({ color: 0x8ab4c9, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55 }));
magGlass.position.set(0.24, 2.0, 4.715); scene.add(magGlass);
const magHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.085, 8), std({ color: 0x2b2b2b, roughness: 0.5 }));
magHandle.position.set(0.24, 1.885, 4.72); scene.add(magHandle);

/* ── blueprint work cloth under the projects ── */
const blueprintTex = makeTex(1024, 512, (ctx, w, h) => {
  ctx.fillStyle = '#12305e'; ctx.fillRect(0, 0, w, h);
  const grid = (step, alpha) => {
    ctx.strokeStyle = `rgba(214,232,255,${alpha})`; ctx.lineWidth = 1;
    for (let x = step; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = step; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  };
  grid(128, 0.28); grid(32, 0.12);
  /* creases + cloth edge wear */
  ctx.strokeStyle = 'rgba(8,18,38,.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(w * 0.45, 12); ctx.lineTo(w * 0.48, h - 12); ctx.stroke();
  ctx.strokeStyle = 'rgba(214,232,255,.25)'; ctx.lineWidth = 5; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#dbe8ff'; ctx.fillStyle = '#dbe8ff';
  ctx.lineWidth = 2.4; ctx.textAlign = 'left';
  /* left sketch: arm outline */
  ctx.strokeRect(58, 96, 210, 150);                       /* wrist mount */
  ctx.strokeRect(88, 130, 78, 84);                        /* servo body */
  ctx.beginPath(); ctx.moveTo(268, 146); ctx.lineTo(360, 118); ctx.lineTo(372, 148); ctx.lineTo(268, 166); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(268, 172); ctx.lineTo(360, 208); ctx.lineTo(372, 176); ctx.lineTo(268, 152); ctx.closePath(); ctx.stroke();
  ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('ARM · FRONT VIEW', 58, 84);
  ctx.font = '400 11px "DM Mono", monospace';
  ctx.fillText('SG90 · 2-PRONG · 1x SERVO', 58, 272);
  ctx.fillText('SCALE 1:1', 58, 290);
  ctx.beginPath(); ctx.moveTo(85, 330); ctx.lineTo(310, 330); ctx.stroke();
  /* right sketch: SAP-1 block diagram */
  const mods = [ ['PC', 470, 96, 96, 48], ['RAM', 600, 96, 96, 48], ['IR', 470, 172, 96, 40], ['A', 600, 172, 44, 40], ['B', 656, 172, 44, 40], ['ALU', 470, 240, 226, 48], ['OUT', 470, 316, 226, 40] ];
  mods.forEach(([t, x, y, mw, mh]) => {
    ctx.strokeRect(x, y, mw, mh);
    ctx.fillStyle = '#dbe8ff'; ctx.font = '600 15px "DM Mono", monospace';
    ctx.textAlign = 'center'; ctx.fillText(t, x + mw / 2, y + mh / 2 + 5); ctx.textAlign = 'left';
  });
  ctx.beginPath(); ctx.moveTo(470, 382); ctx.lineTo(726, 382); ctx.stroke();   /* bus */
  ctx.font = '500 11px "DM Mono", monospace'; ctx.fillText('W BUS · 8-BIT', 470, 398);
  ctx.font = '500 13px "DM Mono", monospace'; ctx.fillText('SAP-1 · BEN EATER BUILD', 404, 84);
  /* title block */
  ctx.strokeStyle = '#dbe8ff'; ctx.lineWidth = 2;
  ctx.strokeRect(w - 262, h - 74, 232, 44);
  ctx.font = '600 13px "DM Mono", monospace'; ctx.fillText('BENCH SCHEMATIC', w - 248, h - 48);
  ctx.font = '400 11px "DM Mono", monospace'; ctx.fillText('REV A · DO NOT FOLD', w - 248, h - 32);
});
blueprintTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
const blueprint = plane(2.15, 0.85, std({ map: blueprintTex, roughness: 0.92 }), -0.3, benchTopY + 0.0025, 0.02, benchGroup);
blueprint.rotation.x = -Math.PI / 2;
blueprint.rotation.z = 0.018;


/* ── parts organizer: 2 x 3 colour bins + labels ── */
const orgGroup = new THREE.Group();
orgGroup.position.set(1.08, benchTopY + 0.002, 0.14);
orgGroup.rotation.y = -0.06;
benchGroup.add(orgGroup);
box(0.62, 0.025, 0.42, std({ color: 0x26262b, roughness: 0.55 }), 0, 0.012, 0, orgGroup);
const binCols = [0x8a4a3a, 0x3a5a8a, 0x4a7a4a, 0x8a7a3a, 0x5a4a7a, 0x37474f];
const binNames = ['M2.5', 'M3', 'DIP', 'LED', 'SMD', 'GLUE'];
binCols.forEach((c, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const bx = -0.19 + col * 0.19, bz = -0.1 + row * 0.2;
  const bin = box(0.155, 0.085, 0.15, std({ color: c, roughness: 0.6 }), bx, 0.068, bz, orgGroup);
  /* open front: darker inset */
  box(0.14, 0.055, 0.014, std({ color: 0x141414, roughness: 0.8 }), bx, 0.06, bz + 0.07, orgGroup);
  const lab = makeTex(96, 32, (ctx, w, h) => {
    ctx.fillStyle = '#e8e4d2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#26241e'; ctx.font = '600 19px "DM Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(binNames[i], w / 2, h / 2 + 1);
  });
  const labM = plane(0.07, 0.024, std({ map: lab, roughness: 0.8 }), bx, 0.085, bz + 0.0785, orgGroup);
  labM.rotation.x = -Math.PI / 2;
  /* a few screws in the bin */
  for (let s = 0; s < 3; s++) {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 6), std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.75 }));
    screw.position.set(bx + (s - 1) * 0.03, 0.115, bz - 0.02 + s * 0.02);
    screw.rotation.set(Math.random() * 1.5, 0, Math.random() * 1.5);
    orgGroup.add(screw);
  }
});

/* ── yellow multimeter ── */
const mmGroup = new THREE.Group();
mmGroup.position.set(1.28, benchTopY + 0.002, -0.32);
mmGroup.rotation.y = 0.32;
benchGroup.add(mmGroup);
box(0.13, 0.038, 0.2, std({ color: 0xd8a92c, roughness: 0.5 }), 0, 0.02, 0, mmGroup);
const mmFace = makeTex(128, 160, (ctx, w, h) => {
  ctx.fillStyle = '#d8a92c'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.roundRect(14, 10, w - 28, 52, 5); ctx.fill();
  ctx.fillStyle = '#7de3a8'; ctx.font = '500 26px "DM Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('5.13', w / 2, 45);
  ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(w / 2, 112, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4d2'; ctx.beginPath(); ctx.arc(w / 2, 112, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141414'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(w / 2, 112); ctx.lineTo(w / 2 + 16, 100); ctx.stroke();
});
plane(0.115, 0.19, std({ map: mmFace, roughness: 0.5 }), 0, 0.0395, 0, mmGroup).rotation.x = -Math.PI / 2;
/* test leads */
const redLead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.035, 0.035, -0.085), new THREE.Vector3(0.12, 0.012, -0.2), new THREE.Vector3(0.32, 0.006, -0.3),
]), 10, 0.005, 5), std({ color: 0xb03a2e, roughness: 0.6 }));
mmGroup.add(redLead);
const blkLead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.035, 0.035, -0.085), new THREE.Vector3(-0.08, 0.012, -0.22), new THREE.Vector3(0.05, 0.006, -0.33),
]), 10, 0.005, 5), std({ color: 0x141414, roughness: 0.6 }));
mmGroup.add(blkLead);

/* ── jars on the back edge: SCREWS · WIRE · GLUE ── */
[['SCREWS', 0.84], ['WIRE', 1.08], ['GLUE', 1.32]].forEach(([label, jx]) => {
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.1, 14), std({ color: 0xbcd0d8, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.55 }));
  jar.position.set(jx, benchTopY + 0.05, -0.44);
  benchGroup.add(jar);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 14), std({ color: 0x6b5a2a, roughness: 0.5, metalness: 0.6 }));
  lid.position.set(jx, benchTopY + 0.108, -0.44);
  benchGroup.add(lid);
  const jlab = makeTex(128, 40, (ctx, w, h) => {
    ctx.fillStyle = '#e8e4d2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#26241e'; ctx.font = '600 20px "DM Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, w / 2, h / 2);
  });
  const jlabM = plane(0.05, 0.016, std({ map: jlab, roughness: 0.8 }), jx, benchTopY + 0.05, -0.4025, benchGroup);
});

/* ── back-right corner: the calm reading corner ── */
const cornerMat = std({ color: 0x1e2428, roughness: 0.5, metalness: 0.35 });
const cornerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.03, 18), cornerMat);
cornerBase.position.set(4.75, 0.015, 4.22); cornerBase.castShadow = true; scene.add(cornerBase);
const cornerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 10), cornerMat);
cornerPole.position.set(4.75, 0.68, 4.22); scene.add(cornerPole);
const cornerShade = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.28, 18, 1, true), std({ color: 0x2a332c, roughness: 0.55, side: THREE.DoubleSide }));
cornerShade.position.set(4.75, 1.4, 4.22); scene.add(cornerShade);
const cornerBulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd98a, emissiveIntensity: 2.5 }));
cornerBulb.position.set(4.75, 1.33, 4.22); scene.add(cornerBulb);
const cornerLight = new THREE.PointLight(0xffd98a, 4.6, 4.4, 2);   /* steady — calm, not flickery */
cornerLight.position.set(4.75, 1.28, 4.22);
scene.add(cornerLight);
/* bean bag — squashed, dimpled, wrinkled, fabric-woven, seam around the belly */
const beanTex = makeTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#5d6d5b'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const l = 14 + Math.random() * 26;
    ctx.fillStyle = `rgba(${l * 4},${l * 4.6},${l * 3.8},.5)`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
  }
  ctx.strokeStyle = 'rgba(30,36,29,.28)'; ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 4) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
  for (let x = 0; x < w; x += 4) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
});
beanTex.wrapS = beanTex.wrapT = THREE.RepeatWrapping;
beanTex.repeat.set(2, 2);
const beanGeo = new THREE.SphereGeometry(0.42, 30, 22);
{
  const p = beanGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
    const ny = vy / 0.42;
    const ang = Math.atan2(vz, vx);
    let y = vy * 0.62;
    if (y < -0.1) y = -0.1 + (y + 0.1) * 0.45;                 /* flattened base */
    if (ny > 0.2) { const t = (ny - 0.2) / 0.8; y -= t * t * 0.155; }  /* the sink-in dimple */
    const belly = 1 - Math.abs(ny * 0.82);                     /* wrinkles live on the belly */
    const wave = Math.sin(ang * 7 + Math.sin(ang * 3) * 1.6) * 0.028 + Math.sin(ang * 13 + 1.3) * 0.013;
    const rr = 1 + wave * belly;
    p.setXYZ(i, vx * rr, y, vz * rr);
  }
  beanGeo.computeVertexNormals();
}
const beanBag = new THREE.Mesh(beanGeo, std({ map: beanTex, color: 0xffffff, roughness: 1.0 }));
beanBag.position.set(3.9, 0.172, 4.18);
beanBag.rotation.y = 0.5;
beanBag.castShadow = true;
scene.add(beanBag);
/* piping seam around the equator */
const beanSeam = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.013, 8, 42), std({ color: 0x46523f, roughness: 0.9 }));
beanSeam.scale.set(1, 1, 0.62);
beanSeam.rotation.x = Math.PI / 2;
beanSeam.position.set(3.9, 0.045, 4.18);
scene.add(beanSeam);
/* little cream brand tag under the seam */
const beanTag = plane(0.07, 0.042, std({ color: 0xd8d2bc, roughness: 0.85 }), 3.68, 0.035, 4.0);
beanTag.rotation.set(-0.32, 0.5, 0);

/* ════════════ 11 · Pendant light + dust ════════════ */
const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), std({ color: 0x0e1210 }));
cord.position.set(0, ROOM.H - 0.425, -1.2); scene.add(cord);
const shadeOuter = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.34, 28, 1, true), std({ color: 0x161d1a, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }));
shadeOuter.position.set(0, 3.52, -1.2); scene.add(shadeOuter);
const pendantBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffdca6, emissiveIntensity: 2.6 }));
pendantBulb.position.set(0, 3.42, -1.2); scene.add(pendantBulb);

const DUST = 130;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST * 3);
for (let i = 0; i < DUST; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 9.5;
  dustPos[i * 3 + 1] = 0.25 + Math.random() * 3.6;
  dustPos[i * 3 + 2] = -4.3 + Math.random() * 8.6;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffe8c4, size: 0.02, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(dust);

/* ════════════ 12 · Movement, pointer lock & camera rig ════════════ */
const rig = {
  mode: 'home',               /* home (free roam) | tween | focus */
  yaw: 0, pitch: 0.04,
  targetYaw: 0, targetPitch: 0.04,
  tween: null,
  focusId: null,
  inspectId: null,            /* 'hand' | 'sap1' — drag to spin in focus mode */
  saved: null,                /* pose to fly back to when the panel closes */
  savedYaw: 0, savedPitch: 0.04,
};
const WALK = 1.9, SPRINT = 3.2;
const colliders = [
  { minX: -2.5, maxX: 2.5, minZ: -4.9, maxZ: -3.52 },   /* desk */
  { minX: -5.6, maxX: -4.96, minZ: -1.85, maxZ: 1.85 },   /* shelf */
  { minX: -0.72, maxX: -0.18, minZ: -4.55, maxZ: -3.95 }, /* plant */
  { minX: -1.55, maxX: 1.55, minZ: 3.6, maxZ: 4.82 },      /* workbench */
  { minX: 4.55, maxX: 4.97, minZ: 4.0, maxZ: 4.44 },         /* corner lamp */
  { minX: 3.48, maxX: 4.32, minZ: 3.72, maxZ: 4.6 },         /* bean bag */
  { minX: 4.6, maxX: 5.5, minZ: 0.55, maxZ: 1.4 },            /* credenza */
  { minX: 5.25, maxX: 5.8, minZ: -2.8, maxZ: -2.5 },           /* balcony door jamb, back */
  { minX: 5.25, maxX: 5.8, minZ: 0.0, maxZ: 0.28 },            /* balcony door jamb, front */
  { minX: 7.28, maxX: 7.7, minZ: -2.9, maxZ: 0.4 },            /* balcony railing */
  { minX: 6.68, maxX: 7.3, minZ: -2.44, maxZ: -1.82 },        /* balcony table */
  { minX: 5.74, maxX: 6.1, minZ: -2.42, maxZ: -1.92 },         /* balcony plant, back */
  { minX: 5.74, maxX: 6.1, minZ: -0.58, maxZ: -0.08 },         /* balcony plant, front */
  { minX: 6.37, maxX: 6.83, minZ: -1.84, maxZ: -1.36 },        /* balcony stool */
];
const PLAYER_R = 0.3;
function collide(p) {
  const inDoor = p.z > -2.22 && p.z < -0.28;   /* doorway clear width minus body radius */
  p.x = THREE.MathUtils.clamp(p.x, -ROOM.W / 2 + 0.42, inDoor ? 7.28 - PLAYER_R : ROOM.W / 2 - 0.42);
  p.z = THREE.MathUtils.clamp(p.z, -ROOM.D / 2 + 0.42, ROOM.D / 2 - 0.42);
  if (p.x > ROOM.W / 2 - 0.42) {               /* out on the balcony: railings bound z */
    p.z = THREE.MathUtils.clamp(p.z, -2.53 + 0.32, 0.06 - 0.32);
  }
  for (const c of colliders) {
    const cx = THREE.MathUtils.clamp(p.x, c.minX, c.maxX);
    const cz = THREE.MathUtils.clamp(p.z, c.minZ, c.maxZ);
    const dx = p.x - cx, dz = p.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < PLAYER_R * PLAYER_R) {
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        p.x = cx + (dx / d) * PLAYER_R;
        p.z = cz + (dz / d) * PLAYER_R;
      } else {
        const pushW = Math.min(p.x - c.minX + PLAYER_R, c.maxX - p.x + PLAYER_R);
        const pushD = Math.min(p.z - c.minZ + PLAYER_R, c.maxZ - p.z + PLAYER_R);
        if (pushW < pushD) p.x = (p.x - c.minX < c.maxX - p.x) ? c.minX - PLAYER_R : c.maxX + PLAYER_R;
        else p.z = (p.z - c.minZ < c.maxZ - p.z) ? c.minZ - PLAYER_R : c.maxZ + PLAYER_R;
      }
    }
  }
  return p;
}

let monitorActive = false;
const keysDown = new Set();
const KEY_CODES = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
const panelIsOpen = () => !panel.hidden && panel.classList.contains('visible');
const overlayOpen = () => !startOverlay.classList.contains('hidden');
const lockState = () => document.pointerLockElement === canvas;

function requestLock() {
  try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* embed may block */ }
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'ControlLeft') {
    e.preventDefault();
    if (monitorActive) return;
    if (isCoarse) return;
    if (panelIsOpen() || overlayOpen() || inspectState) return;
    if (lockState()) document.exitPointerLock(); else requestLock();
    return;
  }
  if (e.key === 'Escape') { if (monitorActive) { exitMonitorMode(); return; } if (pulledShelf) { returnShelfItem(); return; } closePanel(false); return; }
  if (KEY_CODES.has(e.code)) {
    if (panelIsOpen() || overlayOpen() || monitorActive) return;
    keysDown.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => { keysDown.delete(e.code); });
window.addEventListener('blur', () => keysDown.clear());

/* henry-style mouse tick — PC speakers only */
window.addEventListener('pointerup', () => { if (monitorActive) playSfx('mouseUp', 0.28, null); }, { passive: true });

/* ── pointer lock ── */
const isCoarse = window.matchMedia('(pointer: coarse)').matches;
function refreshLockHint() {
  if (!lockHint) return;
  if (isCoarse) { lockHint.innerHTML = '<span class="keychip">DRAG</span> MOVE &amp; LOOK'; return; }
  lockHint.innerHTML = lockState()
    ? '<span class="keychip">LCTRL</span> RELEASE MOUSE'
    : '<span class="keychip">LCTRL</span> CAPTURE MOUSE';
}
document.addEventListener('pointerlockchange', () => {
  keysDown.clear();
  document.body.classList.toggle('mouse-locked', lockState());
  refreshLockHint();
  if (lockState()) AudioKit.lock(); else AudioKit.unlockMouse();
});
document.addEventListener('pointerlockerror', () => { /* drag-look remains as fallback */ });
document.addEventListener('mousemove', (e) => {
  if (!lockState()) return;
  if (rig.mode !== 'home') return;
  const mvX = e.movementX || 0, mvY = e.movementY || 0;
  rig.targetYaw -= mvX * 0.0021;                    /* unclamped — full 360 */
  rig.targetPitch = THREE.MathUtils.clamp(rig.targetPitch - mvY * 0.0019, -1.15, 1.15);
});

/* ── pointer model: mouse/touch-right = look · touch-left = stick ── */
const LOOK = { id: null, lastX: 0, lastY: 0, moved: 0, downX: 0, downY: 0 };
const STICK = { id: null, baseX: 0, baseY: 0, x: 0, y: 0, R: 42 };
const isTouchStickZone = (e) => e.pointerType === 'touch' && e.clientX < window.innerWidth * 0.45;

canvas.addEventListener('pointerdown', (e) => {
  if (monitorActive) { monitorClick(e); return; }
  if (inspectState && inspectState.mode !== 'out') {
    if (LOOK.id !== null) return;
    LOOK.id = e.pointerId; LOOK.lastX = e.clientX; LOOK.lastY = e.clientY;
    LOOK.downX = e.clientX; LOOK.downY = e.clientY; LOOK.moved = 0;
    canvas.classList.add('dragging');
    try { canvas.setPointerCapture(e.pointerId); } catch { /* capture unsupported */ }
    return;
  }
  if (panelIsOpen()) return;
  if (lockState()) return; /* locked: taps handled on pointerup at screen centre */
  if (isTouchStickZone(e) && STICK.id === null) {
    STICK.id = e.pointerId; STICK.baseX = e.clientX; STICK.baseY = e.clientY; STICK.x = 0; STICK.y = 0;
    stickBase.style.display = 'block';
    stickBase.style.left = (e.clientX - 56) + 'px';
    stickBase.style.top = (e.clientY - 56) + 'px';
    stickKnob.style.transform = 'translate(0px, 0px)';
    return;
  }
  if (LOOK.id !== null) return;
  LOOK.id = e.pointerId; LOOK.lastX = e.clientX; LOOK.lastY = e.clientY;
  LOOK.downX = e.clientX; LOOK.downY = e.clientY; LOOK.moved = 0;
  canvas.classList.add('dragging');
  try { canvas.setPointerCapture(e.pointerId); } catch { /* capture unsupported */ }
});
canvas.addEventListener('pointermove', (e) => {
  pointerClient.x = e.clientX; pointerClient.y = e.clientY; pointerClient.inside = true;
  if (!lockState()) setNdc(e.clientX, e.clientY);
  if (STICK.id === e.pointerId) {
    const dx = e.clientX - STICK.baseX, dy = e.clientY - STICK.baseY;
    const len = Math.hypot(dx, dy) || 1;
    const cl = Math.min(len, STICK.R);
    STICK.x = (dx / len) * (cl / STICK.R);
    STICK.y = (dy / len) * (cl / STICK.R);
    stickKnob.style.transform = `translate(${(dx / len) * cl}px, ${(dy / len) * cl}px)`;
    return;
  }
  if (LOOK.id !== e.pointerId) return;
  const dx = e.clientX - LOOK.lastX, dy = e.clientY - LOOK.lastY;
  LOOK.moved += Math.abs(dx) + Math.abs(dy);
  LOOK.lastX = e.clientX; LOOK.lastY = e.clientY;
  if (inspectState) {
    spinInspect(inspectState.id, dx, dy);
    return;
  }
  if (rig.mode !== 'home') return;
  rig.targetYaw -= dx * 0.0021;
  rig.targetPitch = THREE.MathUtils.clamp(rig.targetPitch - dy * 0.0019, -1.15, 1.15);
});
function endPointer(e) {
  if (STICK.id === e.pointerId) {
    STICK.id = null; STICK.x = 0; STICK.y = 0;
    stickBase.style.display = 'none';
    return;
  }
  if (LOOK.id !== e.pointerId) return;
  LOOK.id = null;
  canvas.classList.remove('dragging');
  try { canvas.releasePointerCapture(e.pointerId); } catch { /* already released */ }
}
canvas.addEventListener('pointerup', (e) => {
  if (lockState() && !panelIsOpen() && rig.mode === 'home') {
    setNdc(window.innerWidth / 2, window.innerHeight / 2);
    const id = pickInteractable();
    if (id) openInteractable(id);
    return;
  }
  const wasTap = LOOK.id === e.pointerId && (LOOK.moved < 7);
  const downX = LOOK.downX, downY = LOOK.downY;
  endPointer(e);
  if (!wasTap) return;
  if (panelIsOpen()) return;
  if (rig.mode !== 'home') return;
  setNdc(downX, downY);
  const id = pickInteractable();
  if (id) openInteractable(id);
});
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => { pointerClient.inside = false; LOOK.id = null; canvas.classList.remove('dragging'); });

canvas.addEventListener('contextmenu', (e) => { if (monitorActive) e.preventDefault(); });
canvas.addEventListener('pointermove', (e) => {
  if (!monitorActive) return;
  const p = screenPoint(e);
  canvas.style.cursor = (p && monitorHitTest(p.px, p.py)) ? 'pointer' : 'default';
});
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const hitMeshes = [];
interactables.forEach(it => it.meshes.forEach(m => { m.userData.interactId = it.id; hitMeshes.push(m); }));
const highlightById = {};
interactables.forEach(it => { highlightById[it.id] = it.highlight; });
let hoveredId = null;
const pointerClient = { x: 256, y: 256, inside: false };

function setNdc(x, y) {
  ndc.x = (x / window.innerWidth) * 2 - 1;
  ndc.y = -(y / window.innerHeight) * 2 + 1;
}
function pickInteractable() {
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);
  return hits.length ? hits[0].object.userData.interactId : null;
}
function openInteractable(id) {
  if (id === 'about') { enterMonitorMode(); return; }
  if (id.startsWith('shelf:item:')) { activateShelfItem(id); return; }
  AudioKit.select();
  openPanel(id);
}
/* ── monitor mode: the XP desktop lives ON the screen, no popup ── */
const MON_XRECT = { x: 946, y: 49, w: 17, h: 17 };          /* notepad title X */
const MON_START = { x: 0, y: TB_Y, w: 94, h: 34 };
function monitorHitTest(px, py) {
  const inRect = (r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  if (inRect(MON_START)) return 'start';
  if (screenMode === 'notepad') return inRect(MON_XRECT) ? 'close' : null;
  if (screenMode === 'ttt') {
    if (inRect(tttCloseRect())) return 'close';
    if (inRect(tttAgainRect())) return 'ttt:again';
    if (!tttWinner && tttTurn === 'X') {
      for (let i = 0; i < 9; i++) if (!tttBoard[i] && inRect(tttCellRect(i))) return 'ttt:' + i;
    }
    return null;
  }
  if (screenMode === 'mines') {
    if (inRect({ x: mineLayout().winX + mineLayout().winW - 26, y: mineLayout().winY + 5, w: 17, h: 17 })) return 'close';
    if (inRect(mineFaceRect())) return 'mines:face';
    for (let i = 0; i < MINE_ROWS * MINE_COLS; i++) if (inRect(mineCellRect(i))) return 'mines:cell:' + i;
    return null;
  }
  if (screenMode === 'sysprops') {
    if (inRect(sysCloseRect())) return 'close';
    if (inRect(sysOkRect()) || inRect(sysCancelRect())) return 'sys:ok';
    return null;
  }
  if (screenMode === 'credits') {
    if (inRect(creditsCloseRect())) return 'close';
    if (inRect(creditsOkRect())) return 'sys:ok';
    return null;
  }
  if (screenMode === 'start') {
    for (let i = 0; i < START_ITEMS.length; i++) if (inRect(menuItemRect(i))) return 'app:' + START_ITEMS[i].page;
    if (inRect(MENU_FOOTER)) return 'turnoff';
    return null;
  }
  for (const icon of ICONS) if (inRect({ x: 18, y: icon.y, w: 52, h: 60 })) return 'icon:' + icon.page;
  return null;
}
function screenPoint(e) {
  setNdc(e.clientX, e.clientY);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObject(screenPlane, false)[0];
  if (!hit || !hit.uv) return null;
  return { px: hit.uv.x * SCREEN_W, py: (1 - hit.uv.y) * SCREEN_H };
}
function openNotepad(page) {
  if (page === 'TTT') { screenMode = 'ttt'; AudioKit.open(); drawScreen(); return; }
  if (page === 'MINES') { screenMode = 'mines'; AudioKit.open(); drawScreen(); return; }
  if (page === 'SYS') { screenMode = 'sysprops'; AudioKit.open(); drawScreen(); return; }
  if (page === 'CREDITS') { screenMode = 'credits'; AudioKit.open(); drawScreen(); return; }
  screenPage = PAGES.indexOf(page);
  screenMode = 'notepad';
  AudioKit.open();
  drawScreen();
}
function monitorClick(e) {
  AudioKit.click();
  const p = screenPoint(e);
  if (!p) return;
  const act = monitorHitTest(p.px, p.py);
  if (!act) return;
  if (act === 'start') { screenMode = screenMode === 'start' ? 'desktop' : 'start'; AudioKit.select(); drawScreen(); return; }
  if (act === 'close') { screenMode = 'desktop'; AudioKit.back(); drawScreen(); return; }
  if (act === 'turnoff') { exitMonitorMode(); return; }
  if (act.startsWith('app:')) { openNotepad(act.slice(4)); return; }
  if (act.startsWith('icon:')) { openNotepad(act.slice(5)); return; }
  if (act.startsWith('mines:')) {
    if (act === 'mines:face') { minesInit(); AudioKit.select(); drawScreen(); return; }
    const m = /^mines:cell:(\d+)$/.exec(act);
    if (m) mineClickCell(+m[1], e.button === 2);
    return;
  }
  if (act === 'sys:ok') { screenMode = 'desktop'; AudioKit.back(); drawScreen(); return; }
  if (act.startsWith('ttt:')) {
    const key = act.slice(4);
    if (key === 'again') { AudioKit.select(); tttReset(); return; }
    const i = +key;
    if (Number.isInteger(i) && !tttBoard[i] && !tttWinner && tttTurn === 'X') {
      tttBoard[i] = 'X';
      let w = tttWinnerOf(tttBoard);
      if (w) { tttFinish(w); drawScreen(); return; }
      tttTurn = 'O';
      drawScreen();
      window.setTimeout(() => {
        if (screenMode !== 'ttt' || tttWinner) return;
        tttAiMove();
        w = tttWinnerOf(tttBoard);
        if (w) tttFinish(w);
        tttTurn = 'X';
        drawScreen();
      }, 480);
    }
  }
}
function enterMonitorMode() {
  returnShelfItem();
  monitorActive = true;
  keysDown.clear();
  if (lockState()) { try { document.exitPointerLock(); } catch { /* ignore */ } }
  AudioKit.pcOn();
  document.body.classList.add('monitor-open');
  screenMode = 'desktop';
  drawScreen();
  flyTo([0, 1.4, -3.3], [0, 1.4, -4.267], 'monitor');
}
function exitMonitorMode() {
  if (!monitorActive) return;
  monitorActive = false;
  AudioKit.pcOff();
  playSfx('door', 0.4, () => AudioKit.close());
  document.body.classList.remove('monitor-open');
  screenMode = 'desktop';
  drawScreen();
  canvas.style.cursor = '';
  flyHome(0.9);
}
/* ── inspect presentation: the project floats in front of you ── */
const inspectBackdrop = document.getElementById('inspectBackdrop');
const inspectCard        = document.getElementById('inspectCard');
const inspectCardClose   = document.getElementById('inspectCardClose');
const inspectCardKicker  = document.getElementById('inspectCardKicker');
const inspectCardTitle   = document.getElementById('inspectCardTitle');
const inspectCardBody    = document.getElementById('inspectCardBody');
const inspectCardTags    = document.getElementById('inspectCardTags');
const inspectCardLink    = document.getElementById('inspectCardLink');
const inspectCardLinkLabel = document.getElementById('inspectCardLinkLabel');
let inspectState = null;
function inspectStart(id) {
  const obj = id === 'hand' ? handRoot : sapGroup;
  if (!obj) return;
  /* a previous inspect is still unwinding — snap the object home first */
  if (inspectState) {
    const st = inspectState;
    st.toParent.add(st.obj);
    st.obj.position.copy(st.toLocalPos);
    st.obj.quaternion.copy(st.toLocalQuat);
    st.obj.scale.set(1, 1, 1);
    scene.remove(st.anchor);
    inspectState = null;
  }
  /* anchor the inspect to the model's bounding-box centre, not its origin —
     the base stops being the orbit pivot (hand orbits its elbow region) */
  const bbox = new THREE.Box3().setFromObject(obj);
  const size = bbox.getSize(new THREE.Vector3());
  const fromPos = bbox.getCenter(new THREE.Vector3());
  const fromQuat = obj.getWorldQuaternion(new THREE.Quaternion());
  const fitRH = 0.5 * Math.hypot(size.x, size.z);   /* yaw-proof */
  const fitRV = size.y * 0.62;                      /* some breathing room over the true half-height */
  const halfY = size.y / 2;
  const toParent = obj.parent;
  const toLocalPos = obj.position.clone();
  const toLocalQuat = obj.quaternion.clone();

  /* the camera goes to a top view of the project first, then it floats up to meet you */
  const lift = id === 'sap1' ? 0.78 : 0.68;
  const reach = id === 'sap1' ? 1.55 : 1.35;
  const awayFromWall = fromPos.z >= 0 ? -1 : 1;   /* stand between the item and the room */
  const vantage = new THREE.Vector3(fromPos.x, Math.min(fromPos.y + lift, 1.85), fromPos.z + awayFromWall * reach);
  const lookM = new THREE.Matrix4().lookAt(vantage, fromPos, INSPECT_UP);
  const vantageQuat = new THREE.Quaternion().setFromRotationMatrix(lookM);
  flyTo([vantage.x, vantage.y, vantage.z], [fromPos.x, fromPos.y, fromPos.z], id);

  const he = { x: size.x / 2, y: size.y / 2, z: size.z / 2 };
  const pose = inspectPoseFor(vantage, vantageQuat, id, he);

  const anchor = new THREE.Group();
  anchor.position.copy(fromPos);
  anchor.quaternion.copy(fromQuat);
  scene.add(anchor);
  anchor.attach(obj);          /* world transform preserved */
  const spin = new THREE.Group();
  anchor.add(spin);
  spin.attach(obj);            /* obj now lives at anchor > spin > obj */

  inspectState = {
    id, obj, anchor, spin, fitRH, fitRV, halfY, he,
    baseTarget: pose.baseTarget, targetQuat: pose.quat,
    fromPos, fromQuat, toParent, toLocalPos, toLocalQuat,
    t: 0, dur: REDUCED ? 0.01 : 0.85, mode: 'in',
    outFromPos: null, outFromQuat: null,
  };
  rig.inspectId = id;
  document.body.classList.add('inspect-open');
  keysDown.clear();
  if (inspectBackdrop) {
    inspectBackdrop.hidden = false;
    requestAnimationFrame(() => inspectBackdrop.classList.add('visible'));
  }
  if (lockState()) { try { document.exitPointerLock(); } catch { /* ignore */ } }
}
function fillCard(id) {
  const p = PANELS[id];
  if (!p) return;
  inspectCardKicker.textContent = p.kicker;
  inspectCardTitle.textContent = p.title;
  inspectCardBody.innerHTML = p.body;
  inspectCardTags.innerHTML = (p.tags || []).slice(0, 4).map(t => `<span>${t}</span>`).join('');
  const l = (p.links || [])[0];
  if (l && inspectCardLink) {
    inspectCardLink.href = l.href;
    if (inspectCardLinkLabel) inspectCardLinkLabel.textContent = String(l.label).toUpperCase();
    inspectCardLink.style.display = 'inline-flex';
  } else if (inspectCardLink) {
    inspectCardLink.style.display = 'none';
  }
}
function showCard(id) {
  if (!inspectCard) return;
  fillCard(id);
  inspectCard.hidden = false;
  inspectCard.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => inspectCard.classList.add('open'));
}
function hideCard() {
  if (!inspectCard) return;
  inspectCard.classList.remove('open');
  inspectCard.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => { inspectCard.hidden = true; }, 420);
}
const INSPECT_UP = new THREE.Vector3(0, 1, 0);
/* the datasheet pins the right edge (bottom sheet on small screens) —
   aim the floating project at the centre of the free area instead of
   the viewport centre, so it is never clipped or parked behind the sheet */
function inspectNdc() {
  const w = window.innerWidth;
  if (w <= 720) return { x: 0, y: 0.3 };
  const sheet = Math.min(330, w * 0.92) + 16;
  return { x: -sheet / w, y: 0 };
}
/* distance from the model's own bounds + the free-area width — fits at any window size.
   Computed from the FINAL camera pose (post fly-to) so the target is fixed for the
   whole flight — recomputing from the live camera used to swing the model through
   the room into the far wall early in the tween */
/* numeric fit: sweep the whole turntable cycle and require every corner of the posed
   bounding box to stay inside the frame, out of the datasheet, and above the bench.
   (Closed-form extents kept underestimating once a corner dips toward the camera.) */
function inspectPoseFor(camPos, camQuat, id, he) {
  const tmpCam = camera.clone();
  tmpCam.position.copy(camPos);
  tmpCam.quaternion.copy(camQuat);
  tmpCam.updateProjectionMatrix();
  tmpCam.updateMatrixWorld();
  const ndc = inspectNdc();
  const p = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(tmpCam);
  const dir = p.sub(camPos).normalize();
  const small = window.innerWidth <= 720;
  const sheetPx = small ? 0 : Math.min(330, window.innerWidth * 0.92) + 16;
  const freeRight = small ? 0.95 : ((window.innerWidth - sheetPx) / (window.innerWidth * 0.5)) - 1 - 0.04;
  const xMin = small ? -0.95 : -0.98, xMax = freeRight;
  const yMin = -0.93, yMax = 0.93;
  const corners = [];
  for (const x of [-he.x, he.x]) for (const y of [-he.y, he.y]) for (const z of [-he.z, he.z]) {
    corners.push(new THREE.Vector3(x, y, z));
  }
  const ONE = new THREE.Vector3(1, 1, 1);
  const spinAxis = new THREE.Vector3(0, 1, 0);
  const STEPS = 36;
  const m4 = new THREE.Matrix4();
  const measure = (baseTarget, quat) => {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minWorldY = 1e9;
    for (let i = 0; i < STEPS; i++) {
      const a = (i / STEPS) * Math.PI * 2;
      const R = quat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(spinAxis, a));
      m4.compose(baseTarget, R, ONE);
      for (const off of corners) {
        const c = off.clone().applyMatrix4(m4);
        if (c.y < minWorldY) minWorldY = c.y;
        const v = c.project(tmpCam);
        if (v.x < minX) minX = v.x;
        if (v.x > maxX) maxX = v.x;
        if (v.y < minY) minY = v.y;
        if (v.y > maxY) maxY = v.y;
      }
    }
    return { minX, maxX, minY, maxY, minWorldY };
  };
  let dist = 1.35;
  let lift = 0;
  let baseTarget = camPos.clone().addScaledVector(dir, dist);
  let quat = null;
  for (let iter = 0; iter < 140; iter++) {
    baseTarget.copy(camPos).addScaledVector(dir, dist);
    baseTarget.y += lift;
    const m = new THREE.Matrix4().lookAt(baseTarget, camPos, INSPECT_UP);
    quat = new THREE.Quaternion().setFromRotationMatrix(m);
    /* bench floor: lift until the lowest swept corner clears the bench top */
    for (let i = 0; i < 3; i++) {
      const meas = measure(baseTarget, quat);
      const push = (benchTopY + 0.06) - meas.minWorldY;
      if (push <= 0) break;
      lift += push;
      baseTarget.y += push;
      quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(baseTarget, camPos, INSPECT_UP));
    }
    const meas = measure(baseTarget, quat);
    const overflow = Math.max(xMin - meas.minX, meas.maxX - xMax, yMin - meas.minY, meas.maxY - yMax);
    if (overflow <= 0) return { baseTarget, quat };
    dist += Math.max(0.045, overflow * 0.22);
    if (dist > 9) return { baseTarget, quat };
  }
  return { baseTarget, quat };
}
function inspectTick(dt, elapsed) {
  const st = inspectState;
  if (!st) return;
  if (st.mode === 'in' || st.mode === 'out') {
    st.t += dt / st.dur;
    const k = easeInOutCubic(Math.min(st.t, 1));
    if (st.mode === 'in') {
      st.anchor.position.lerpVectors(st.fromPos, st.baseTarget, k);
      st.anchor.quaternion.slerpQuaternions(st.fromQuat, st.targetQuat, k);
      if (st.t >= 1) st.mode = 'hold';
    } else {
      st.anchor.position.lerpVectors(st.outFromPos, st.fromPos, k);
      st.anchor.quaternion.slerpQuaternions(st.outFromQuat, st.fromQuat, k);
      if (st.t >= 1) {
        st.toParent.add(st.obj);
        st.obj.position.copy(st.toLocalPos);
        st.obj.quaternion.copy(st.toLocalQuat);
        st.obj.scale.set(1, 1, 1);
        scene.remove(st.anchor);
        inspectState = null;
      }
    }
    return;
  }
  /* hold: gentle bob, slow turntable */
  st.anchor.position.set(st.baseTarget.x, st.baseTarget.y + Math.sin(elapsed * 1.5) * 0.035, st.baseTarget.z);
  st.anchor.quaternion.copy(st.targetQuat);
  if (LOOK.id === null) st.spin.rotation.y += dt * 0.42;
}
function inspectClose() {
  const st = inspectState;
  if (!st) return;
  st.mode = 'out';
  st.t = 0;
  st.dur = REDUCED ? 0.01 : 0.6;
  st.outFromPos = st.anchor.position.clone();
  st.outFromQuat = st.anchor.quaternion.clone();
  rig.inspectId = null;
  document.body.classList.remove('inspect-open');
  if (inspectBackdrop) {
    inspectBackdrop.classList.remove('visible');
    window.setTimeout(() => { inspectBackdrop.hidden = true; }, 470);
  }
}
/* drag to spin the floating project; slight pitch allowed */
function spinInspect(id, dx, dy) {
  const st = inspectState;
  if (!st || st.id !== id) return;
  st.spin.rotation.y += dx * 0.012;
  st.spin.rotation.x -= dy * 0.008;   /* free 360° on both axes */
}
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function flyToPose(toPos, toQuat, focusId, dur) {
  if (rig.mode === 'home') {
    rig.saved = camera.position.clone();
    rig.savedQuat = camera.quaternion.clone();
    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    rig.savedYaw = e.y; rig.savedPitch = e.x;
  }
  rig.tween = {
    t: 0, dur: REDUCED ? 0.01 : (dur ?? 1.25),
    fromPos: camera.position.clone(), fromQuat: camera.quaternion.clone(),
    toPos, toQuat, focusId,
  };
  rig.mode = 'tween';
  keysDown.clear();
  if (lockState()) { try { document.exitPointerLock(); } catch { /* ignore */ } }
}
function flyTo(posArr, lookArr, focusId) {
  const toPos = new THREE.Vector3(...posArr);
  const look = new THREE.Vector3(...lookArr);
  const m = new THREE.Matrix4().lookAt(toPos, look, new THREE.Vector3(0, 1, 0));
  const toQuat = new THREE.Quaternion().setFromRotationMatrix(m);
  flyToPose(toPos, toQuat, focusId, 1.25);
}
/* return flight — back to wherever the player was standing */
function flyHome(dur) {
  const toPos = rig.saved ? rig.saved.clone() : HOME_POS.clone();
  const toQuat = rig.savedQuat ? rig.savedQuat.clone()
    : new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04, 0, 0, 'YXZ'));
  flyToPose(toPos, toQuat, null, dur ?? 0.95);
}

const FOCUS = {
  about:  { pos: [0, 1.4, -3.3],       look: [0, 1.4, -4.267] },
  cortex: { pos: [-1.75, 2.72, -1.15], look: [-2.64, 2.95, -4.74] },
  aero:   { pos: [-0.6, 2.7, -1.0],    look: [-0.88, 2.95, -4.74] },
  api:    { pos: [0.6, 2.7, -1.0],     look: [0.88, 2.95, -4.74] },
  nasa:   { pos: [1.75, 2.72, -1.15],  look: [2.64, 2.95, -4.74] },
  letter: { pos: [-0.85, 1.38, -2.15], look: [-1.64, deskTopY, -3.8] },
  hand:   { pos: [0.3, 1.58, 2.35],    look: [0.3, 1.02, 4.18], inspect: 'hand' },
  sap1:   { pos: [0.98, 1.6, 2.42],   look: [0.98, 1.05, 4.25], inspect: 'sap1' },
};

/* ════════════ 13 · Panels & HUD ════════════ */
const visited = new Set();

function fillPanel(id) {
  const p = PANELS[id];
  if (!p) return;
  panelKicker.textContent = p.kicker;
  panelTitle.textContent = p.title;
  panelBody.innerHTML = p.body;
  panelTags.innerHTML = (p.tags || []).map(t => `<span>${t}</span>`).join('');
  panelLinks.innerHTML = (p.links || []).map(l =>
    `<a class="btn ${l.primary ? 'btn-primary' : 'btn-ghost'}" href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label} <span aria-hidden="true">↗</span></a>`).join('');
}
function setBackdrop(open) {
  panelBackdrop.hidden = false;
  requestAnimationFrame(() => panelBackdrop.classList.toggle('visible', open));
  if (!open) window.setTimeout(() => { panelBackdrop.hidden = true; }, 380);
}
/* the focused piece stays sharp behind the side panel — the backdrop
   keeps a clear window positioned/sized from the object's own bounds */
let panelTargetId = null;
const holeBox = new THREE.Box3();
const holeSphere = new THREE.Sphere();
const holeCenter = new THREE.Vector3();
function setBackdropMask(mask) {
  panelBackdrop.style.webkitMaskImage = mask;
  panelBackdrop.style.maskImage = mask;
}
function updatePanelBackdropHole() {
  if (!panelTargetId || !panelBackdrop || panelBackdrop.hidden) return;
  const it = interactables.find(i => i.id === panelTargetId);
  if (!it || !it.meshes || it.meshes.length === 0) return;
  holeBox.makeEmpty();
  for (const m of it.meshes) holeBox.expandByObject(m);
  if (holeBox.isEmpty()) return;
  holeBox.getBoundingSphere(holeSphere);
  holeCenter.copy(holeSphere.center).project(camera);
  const w = window.innerWidth, h = window.innerHeight;
  const x = (holeCenter.x * 0.5 + 0.5) * w;
  const y = (-holeCenter.y * 0.5 + 0.5) * h;
  const dist = Math.max(0.5, camera.position.distanceTo(holeSphere.center));
  const projR = (holeSphere.radius / dist) * (h * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const rx = Math.round(Math.min(Math.max(projR * 1.3, 170), w * 0.45));
  const ry = Math.round(Math.min(Math.max(projR * 1.55, 205), h * 0.62));
  setBackdropMask(`radial-gradient(ellipse ${rx}px ${ry}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent 58%, #000 92%)`);
}
function openPanel(id) {
  returnShelfItem();
  if (!PANELS[id]) return;
  const focusEntry = FOCUS[id];
  if (focusEntry && focusEntry.inspect) {
    /* no side panel — the project becomes the interface */
    AudioKit.open();
    visited.add(id);
    keysDown.clear();
    inspectStart(id);
    showCard(id);
    return;
  }
  AudioKit.open();
  panelTargetId = id;
  setBackdropMask('');
  fillPanel(id);
  visited.add(id);
  panel.hidden = false;
  panel.scrollTop = 0;
  requestAnimationFrame(() => { panel.classList.add('visible'); });
  setBackdrop(true);
  document.body.classList.add('panel-open');
  const f = FOCUS[id];
  rig.inspectId = null;
  document.body.classList.remove('inspect-open');
  if (f) flyTo(f.pos, f.look, id);
  /* move focus into the panel for keyboard users */
  window.setTimeout(() => { panelClose.focus({ preventScroll: true }); }, 120);
}
function closePanel(silent) {
  if (!panelIsOpen() && rig.mode === 'home') return;
  if (!silent) AudioKit.close();
  panelTargetId = null;
  setBackdropMask('');
  panel.classList.remove('visible');
  setBackdrop(false);
  document.body.classList.remove('panel-open');
  if (inspectState) {
    inspectClose();
    hideCard();
    if (rig.mode !== 'home') flyHome(0.95);
  } else {
    document.body.classList.remove('inspect-open');
    rig.inspectId = null;
    if (rig.mode !== 'home') flyHome(0.95);
  }
  window.setTimeout(() => { panel.hidden = true; }, 520);
}
if (inspectCardClose) inspectCardClose.addEventListener('click', () => closePanel(false));
panelClose.addEventListener('click', () => closePanel(false));
panelBack.addEventListener('click', () => closePanel(false));
panelBackdrop.addEventListener('click', (e) => {
  setNdc(e.clientX, e.clientY);
  const hit = pickInteractable();
  if (hit && PANELS[hit] && FOCUS[hit]) { openPanel(hit); return; }
  closePanel(false);
});

/* wheel cycles projects — no closing one panel to open the next */
const CYCLE_PANEL = ['cortex', 'aero', 'api', 'nasa'];
const CYCLE_INSPECT = ['sap1', 'hand'];
let lastCycleWheel = 0;
const cycleStep = (list, current, dir) => {
  const i = list.indexOf(current);
  return i < 0 ? list[0] : list[(i + dir + list.length) % list.length];
};
function stepInspectTo(id) {
  visited.add(id);
  AudioKit.open();
  inspectStart(id);
  fillCard(id);
  if (inspectCard) inspectCard.scrollTop = 0;
}
window.addEventListener('wheel', (e) => {
  const dir = Math.sign(e.deltaY);
  if (!dir) return;
  if (inspectState) {
    if (inspectState.mode === 'out') return;
    const now = performance.now();
    if (now - lastCycleWheel < 260) { e.preventDefault(); return; }
    lastCycleWheel = now;
    stepInspectTo(cycleStep(CYCLE_INSPECT, inspectState.id, dir));
    e.preventDefault();
    return;
  }
  if (panelIsOpen() && panelTargetId && CYCLE_PANEL.includes(panelTargetId)) {
    const inPanel = e.target instanceof Element ? e.target.closest('.panel') : null;
    if (inPanel) {
      const canDown = inPanel.scrollHeight - inPanel.clientHeight - inPanel.scrollTop > 2;
      const canUp = inPanel.scrollTop > 2;
      if ((dir > 0 && canDown) || (dir < 0 && canUp)) return;   /* the sheet itself scrolls */
    }
    const now = performance.now();
    if (now - lastCycleWheel < 260) { e.preventDefault(); return; }
    lastCycleWheel = now;
    openPanel(cycleStep(CYCLE_PANEL, panelTargetId, dir));
    e.preventDefault();
  }
}, { passive: false });

/* ════════════ 14 · Enter flow & HUD behaviour ════════════ */
let roomEntered = false;
function enterRoom() {
  if (roomEntered) return;
  roomEntered = true;
  playSfx('pcOn', 0.7, () => AudioKit.pcOn());
  playSfx('boot', 0.5, () => AudioKit.enter());
  AudioKit.unlock();
  startOverlay.classList.add('hidden');
  document.body.classList.add('room-entered');
  refreshLockHint();
  window.setTimeout(() => { if (hint) hint.classList.add('gone'); }, 9000);
}
/* the inline BIOS boot script calls this when the room is ready */
window.__enterRoom = enterRoom;

soundToggle.addEventListener('click', () => {
  const muted = AudioKit.toggle();
  soundToggle.setAttribute('aria-pressed', String(!muted));
  if (soundLabel) soundLabel.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
});

/* hover highlight + tooltip */
function updateHover() {
  if (panelIsOpen() || rig.mode !== 'home' || inspectState) { setHover(null); return; }
  if (!lockState() && !pointerClient.inside) { setHover(null); return; }
  if (lockState()) setNdc(window.innerWidth / 2, window.innerHeight / 2);
  else setNdc(pointerClient.x, pointerClient.y);
  setHover(pickInteractable());
}
function setHover(id) {
  if (id === hoveredId) { if (id) positionTooltip(); return; }
  hoveredId = id;
  canvas.classList.toggle('hovering', !!id);
  if (!id) { tooltip.classList.remove('show'); return; }
  tooltip.textContent = HOVER_LABELS[id] || id.toUpperCase();
  tooltip.classList.add('show');
  AudioKit.hover();
  positionTooltip();
}
function positionTooltip() {
  if (lockState()) {
    tooltip.style.left = (window.innerWidth / 2 + 18) + 'px';
    tooltip.style.top = (window.innerHeight / 2 + 18) + 'px';
  } else {
    tooltip.style.left = (pointerClient.x + 16) + 'px';
    tooltip.style.top = (pointerClient.y + 18) + 'px';
  }
}

/* ════════════ 15 · Main loop ════════════ */
let lastFrame = 0;
let stepAccum = 0;
let elapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  if (!lastFrame) lastFrame = now || 0;
  const dt = Math.min(((now || 0) - lastFrame) / 1000 || 0.016, 0.05);
  lastFrame = now || 0;
  elapsed += dt;

  /* camera rig */
  if (rig.mode === 'tween' && rig.tween) {
    rig.tween.t += dt / rig.tween.dur;
    const k = easeInOutCubic(Math.min(rig.tween.t, 1));
    camera.position.lerpVectors(rig.tween.fromPos, rig.tween.toPos, k);
    camera.quaternion.slerpQuaternions(rig.tween.fromQuat, rig.tween.toQuat, k);
    if (rig.tween.t >= 1) {
      if (rig.tween.focusId) {
        rig.mode = 'focus';
      } else {
        rig.mode = 'home';
        rig.yaw = rig.targetYaw = rig.savedYaw || 0;
        rig.pitch = rig.targetPitch = rig.savedPitch ?? 0.04;
        playerPos.x = camera.position.x; playerPos.z = camera.position.z;
      }
      rig.tween = null;
    }
  } else if (rig.mode === 'home') {
    /* smooth the look target, then rotate the whole view */
    rig.yaw = THREE.MathUtils.damp(rig.yaw, rig.targetYaw, 14, dt);
    rig.pitch = THREE.MathUtils.damp(rig.pitch, rig.targetPitch, 14, dt);
    camera.position.set(playerPos.x, playerPos.y, playerPos.z);
    camera.quaternion.setFromEuler(new THREE.Euler(rig.pitch, rig.yaw, 0, 'YXZ'));

    /* move on the ground plane, rotated by yaw */
    let mx = 0, mz = 0;
    if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) mz += 1;
    if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) mz -= 1;
    if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) mx -= 1;
    if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) mx += 1;
    if (STICK.id !== null) { mx += STICK.x; mz -= STICK.y; }
    const len = Math.hypot(mx, mz);
    if (len > 0.01) {
      const sprint = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
      const speed = (sprint ? SPRINT : WALK) * Math.min(len, 1);
      const sin = Math.sin(rig.yaw), cos = Math.cos(rig.yaw);
      const nx = playerPos.x + ((mx * cos - mz * sin) / (len || 1)) * speed * dt;
      const nz = playerPos.z + ((-mx * sin - mz * cos) / (len || 1)) * speed * dt;
      playerPos.set(nx, EYE, nz);
      collide(playerPos);
      camera.position.set(playerPos.x, playerPos.y, playerPos.z);
      /* head bob */
      camera.position.y = EYE + Math.sin(elapsed * 9.5) * (sprint ? 0.035 : 0.022);
      stepAccum += speed * dt;
      if (stepAccum > 1.6) { stepAccum = 0; AudioKit.footstep(); }
    }
  }

  /* hover glow fade */
  for (const it of interactables) {
    const target = it.id === hoveredId ? 0.5 : 0;
    it.highlight.opacity += (target - it.highlight.opacity) * Math.min(1, dt * 10);
  }
  updateHover();

  /* the floating project: bob, turntable, intro/outro tweens */
  inspectTick(dt, elapsed);
  updateShelfAnims(dt);
  updatePanelBackdropHole();

  /* ambient life */
  dust.rotation.y = elapsed * 0.006;
  clkLedMat.emissiveIntensity = 0.6 + (Math.sin(elapsed * 2.6) > 0 ? 2.1 : 0.35);
  lampLight.intensity = 5.6 + Math.sin(elapsed * 1.7) * 0.55 + Math.sin(elapsed * 6.3) * 0.3;
  pendantLight.intensity = 14 + Math.sin(elapsed * 1.1 + 2) * 1.1;

  renderer.render(scene, camera);
}

/* ════════════ 16 · Resize & ready flag ════════════ */
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (inspectState && inspectState.mode !== 'out') {
    const st = inspectState;
    const pose = inspectPoseFor(camera.position, camera.quaternion, st.id, st.he);
    st.baseTarget.copy(pose.baseTarget);
    st.targetQuat.copy(pose.quat);
  }
}
window.addEventListener('resize', onResize);
animate();

/* signal readiness to the BIOS boot overlay (two frames in) */
requestAnimationFrame(() => requestAnimationFrame(() => {
  window.__roomReady = true;
}));
