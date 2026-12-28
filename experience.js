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
const enterBtn      = document.getElementById('enterBtn');
const enterLabel    = document.getElementById('enterLabel');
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
  { name: 'ARDUINO HAND',  stage: 'PROTO',   color: '#f2a0bd', blurb: 'five servos, hot glue, Uno' },
  { name: 'SAP-1',         stage: 'MODEL',   color: '#d8c390', blurb: 'simple as possible computer' },
];
const PANELS = {
  about: {
    kicker: 'ABOUT',
    title: 'The person behind the screen',
    body: `<p>Zeyad. Software and embedded systems student at Zewail City University of Science and Technology.</p>
           <p>I like the seam between code and hardware. Medicine, space, electronics, the stuff where a wrong answer touches the physical world.</p>
           <p>Meraki Studios is where the creative work goes. On the bench right now: CORTEX, an Arduino hand, and a SAP-1 that counts.</p>`,
    tags: ['Python','C++','Java','Embedded C','JavaScript','SQL','x86 Assembly','HTML / CSS','Git','Docker'],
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
    body: `<p>A neuro-imaging project. Computer vision and machine learning applied to brain tumor image classification.</p>
           <p class="note">Research prototype. Not for clinical use.</p>`,
    tags: ['Medical software','Machine learning','Computer vision','Research'],
    links: [{ label:'Source on GitHub', href: GH + '/CORTEX', primary:true }],
    label: 'CORTEX · medical AI',
  },
  aero: {
    kicker: 'NASA SPACE APPS',
    title: 'AERO-DELTA',
    body: `<p>A landing-site picker for the lunar south pole, built for the NASA Space Apps Challenge. It ranks candidate sites near 89.4° S by sunlight and by how well they can talk to Earth.</p>
           <p>My part: the physics, the logic, the implementation.</p>`,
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
    body: `<p>A task API built on the basics. Create, read, update, delete. Clear routes, honest status codes, nothing clever.</p>`,
    tags: ['JavaScript','REST API','Backend','CRUD'],
    links: [{ label:'Source on GitHub', href: GH + '/Flyrank-ToDo-CRUD-API', primary:true }],
    label: 'ToDo CRUD API · backend',
  },
  nasa: {
    kicker: 'NASA SPACE APPS CHALLENGE',
    title: 'The 48-hour fuse',
    body: `<p>NASA Space Apps is NASA's global hackathon. A weekend, real data, teams shipping working things instead of slides.</p>
           <p>AERO-DELTA was our answer: a navigator for lunar south pole landing sites, built against NASA's brief and open data.</p>`,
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
    title: 'The five-servo hand',
    body: `<p>A makeshift robotic hand built around an Arduino Uno. Five servos, one per finger, on a frame that is mostly cardboard and hot glue.</p>
           <p>It opens, closes, and pinches. The goal was simple: make code move something physical without spending much.</p>`,
    tags: ['Arduino Uno','Servos','C++','Hot glue'],
    links: [{ label:'More on GitHub', href: GH + '?tab=repositories', primary:true }],
    label: 'the Arduino hand',
  },
  sap1: {
    kicker: 'COMPUTER ARCHITECTURE',
    title: 'SAP-1, on the bench',
    body: `<p>A bench model of the simple as possible computer from Malvino and Brown's <em>Digital Computer Electronics</em>.</p>
           <p>Program counter, address register, RAM, instruction register, accumulator, ALU, output register, sixteen bytes of memory, and a control unit that walks each instruction one step at a time. The two hex displays show what the output register holds.</p>
           <p>Building the datapath makes the architecture stick better than any lecture I have sat through.</p>`,
    tags: ['SAP-1','Digital logic','Computer architecture'],
    links: [{ label:'More on GitHub', href: GH + '?tab=repositories', primary:true }],
    label: 'the SAP-1 model',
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
  shelf: {
    kicker: 'THE SHELF',
    title: 'What keeps me curious',
    body: `<p><strong>Embedded systems</strong>: code meeting copper.<br>
           <strong>Space</strong>: navigation and mission design.<br>
           <strong>Medicine</strong>: imaging ML, with honest limits.<br>
           <strong>Craft</strong>: Meraki Studios, small things shipped often.</p>`,
    tags: ['Zewail City','Meraki Studios','Builder'],
    links: [{ label:'GitHub', href: GH + '?tab=repositories', primary:true }],
    label: 'on the shelf',
  },
};

/* ════════════ 2 · Audio — synthesized, with a quiet room around it ════════════ */
const AudioKit = (() => {
  let ctx = null, master = null, reverb = null, wet = null, comp = null;
  let muted = false, ambStarted = false, noiseBuffer = null;

  const ensure = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
      master = ctx.createGain();
      master.gain.value = 0.9;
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
  const startAmbience = () => {
    const c = ensure(); if (!c || ambStarted) return; ambStarted = true;
    /* room tone: brown noise, lowpassed, slow swell */
    const src = c.createBufferSource(); src.buffer = getNoise(); src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
    const g = c.createGain(); g.gain.value = 0.05;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.085;
    const lfoGain = c.createGain(); lfoGain.gain.value = 0.016;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start(); lfo.start();
    /* the monitor breathes out the occasional keystroke */
    const clack = () => {
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const t = 0.06 + i * (0.05 + Math.random() * 0.075);
        noise(0.016, { freq: 1500 + Math.random() * 900, type: 'bandpass', Q: 2.2, gain: 0.011, delay: t });
      }
      window.setTimeout(clack, 4200 + Math.random() * 7200);
    };
    window.setTimeout(clack, 2200);
    /* a car passes outside every so often */
    const passBy = () => {
      noise(3.8, { freq: 330, freqEnd: 145, type: 'lowpass', gain: 0.024 });
      window.setTimeout(passBy, 19000 + Math.random() * 11000);
    };
    window.setTimeout(passBy, 7000);
  };
  let stepFlip = false;
  return {
    unlock() { const c = ensure(); if (c) startAmbience(); },
    isMuted: () => muted,
    toggle() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.04); return muted; },
    hover:   () => tone(2900, 0.018, 'sine', 0.006),
    select:  () => { tone(659, 0.16, 'triangle', 0.038); tone(988, 0.22, 'sine', 0.026, undefined, 0.012); },
    open:    () => { tone(392, 0.32, 'sine', 0.04, 587); noise(0.34, { freq: 240, freqEnd: 1300, gain: 0.032 }); },
    close:   () => { tone(587, 0.26, 'sine', 0.034, 392); noise(0.28, { freq: 1200, freqEnd: 260, gain: 0.028 }); },
    back:    () => tone(523, 0.09, 'triangle', 0.028, 587),
    enter:   () => { [261.6, 329.6, 392, 523.25].forEach((f, i) => tone(f, 0.5, 'sine', 0.034, undefined, i * 0.075)); noise(0.7, { freq: 170, freqEnd: 850, type: 'lowpass', gain: 0.025, delay: 0.06 }); },
    lock:    () => { noise(0.028, { freq: 1500, type: 'bandpass', Q: 2.4, gain: 0.02 }); tone(178, 0.09, 'sine', 0.03); },
    unlockMouse: () => { noise(0.024, { freq: 900, type: 'bandpass', Q: 2.2, gain: 0.016 }); tone(132, 0.07, 'sine', 0.024); },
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
  enterBtn.style.display = 'none';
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

scene.add(new THREE.HemisphereLight(0xbcd3de, 0x201813, 0.85));

const moon = new THREE.DirectionalLight(0xcfe0ff, 1.7);
moon.position.set(7.5, 5.4, -0.6);
moon.target.position.set(-1.5, 0.6, -2.4);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -6; moon.shadow.camera.right = 6;
moon.shadow.camera.top = 6;  moon.shadow.camera.bottom = -4;
moon.shadow.camera.near = 1; moon.shadow.camera.far = 22;
moon.shadow.bias = -0.0005;
scene.add(moon, moon.target);

const pendantLight = new THREE.PointLight(0xffd9b4, 15, 9, 2);
pendantLight.position.set(0, 3.28, -1.2);
scene.add(pendantLight);

const lampLight = new THREE.PointLight(0xffc98f, 26, 6.5, 2);
lampLight.position.set(1.76, 1.62, -4.05);
lampLight.castShadow = true;
lampLight.shadow.mapSize.set(512, 512);
lampLight.shadow.bias = -0.002;
scene.add(lampLight);

const monitorLight = new THREE.PointLight(0x8fe0b6, 5.5, 4, 2);
monitorLight.position.set(0, 1.5, -3.85);
scene.add(monitorLight);

const neonLight = new THREE.PointLight(0xffc27a, 7, 5.5, 2);
neonLight.position.set(-4.75, 3.2, -0.9);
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
const rightWall = plane(ROOM.D, ROOM.H, wallMat, ROOM.W / 2, ROOM.H / 2, 0);
rightWall.rotation.y = -Math.PI / 2;
const ceiling = plane(ROOM.W, ROOM.D, ceilMat, 0, ROOM.H, 0);
ceiling.rotation.x = Math.PI / 2;
[backWall, frontWall, leftWall, rightWall, ceiling].forEach(m => { m.receiveShadow = true; });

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

/* ════════════ 6 · Window (right wall) ════════════ */
const WIN = { x: ROOM.W / 2 - 0.04, y: 2.45, z: -1.35, w: 2.05, h: 2.5 };
const moonTex = makeTex(512, 640, (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#030614'); sky.addColorStop(0.55, '#0a1526'); sky.addColorStop(0.82, '#16273d'); sky.addColorStop(1, '#1f3247');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 210; i++) {
    const a = Math.random();
    ctx.fillStyle = `rgba(255,255,255,${0.25 + a * 0.75})`;
    const s = a > 0.93 ? 2.4 : 1.15;
    ctx.fillRect(Math.random() * w, Math.random() * h * 0.72, s, s);
  }
  const halo = ctx.createRadialGradient(368, 138, 12, 368, 138, 150);
  halo.addColorStop(0, 'rgba(235,242,255,.9)'); halo.addColorStop(0.28, 'rgba(200,215,240,.28)'); halo.addColorStop(1, 'rgba(200,215,240,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
  const mg = ctx.createRadialGradient(352, 122, 4, 368, 138, 58);
  mg.addColorStop(0, '#f4f7ff'); mg.addColorStop(0.65, '#ccd4de'); mg.addColorStop(1, '#8d99a8');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(368, 138, 56, 0, Math.PI * 2); ctx.fill();
  [[352, 128, 9], [382, 152, 6], [356, 158, 4.6], [384, 122, 5.2]].forEach(([x, y, r]) => {
    ctx.fillStyle = 'rgba(120,132,150,.55)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#04060c';
  let x = 0;
  while (x < w) {
    const bw = 24 + Math.random() * 54, bh = 40 + Math.random() * 120;
    ctx.fillRect(x, h - bh, bw, bh);
    for (let i = 0; i < bw * bh / 260; i++) {
      if (Math.random() > 0.72) { ctx.fillStyle = 'rgba(255,196,120,.85)'; ctx.fillRect(x + 3 + Math.random() * (bw - 6), h - bh + 5 + Math.random() * (bh - 10), 2.2, 3); ctx.fillStyle = '#04060c'; }
    }
    x += bw + 2;
  }
});
const windowPane = plane(WIN.w, WIN.h, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: moonTex, emissiveIntensity: 1.0, roughness: 0.4 }), WIN.x, WIN.y, WIN.z);
windowPane.rotation.y = -Math.PI / 2;
const winFrameMat = std({ color: 0x11161a, roughness: 0.5, metalness: 0.35 });
const fx = WIN.x + 0.05;
box(0.09, WIN.h + 0.16, 0.1, winFrameMat, fx, WIN.y, WIN.z - WIN.w / 2 - 0.03);
box(0.09, WIN.h + 0.16, 0.1, winFrameMat, fx, WIN.y, WIN.z + WIN.w / 2 + 0.03);
box(0.09, 0.1, WIN.w + 0.24, winFrameMat, fx, WIN.y + WIN.h / 2 + 0.03, WIN.z);
box(0.09, 0.1, WIN.w + 0.24, winFrameMat, fx, WIN.y - WIN.h / 2 - 0.03, WIN.z);
box(0.06, WIN.h, 0.055, winFrameMat, fx, WIN.y, WIN.z);
box(0.06, 0.055, WIN.w, winFrameMat, fx, WIN.y + 0.15, WIN.z);
box(0.22, 0.06, WIN.w + 0.3, std({ color: 0x1a2126, roughness: 0.7 }), WIN.x - 0.06, WIN.y - WIN.h / 2 - 0.09, WIN.z);

/* ════════════ 7 · Desk & monitor ════════════ */
const deskMat = std({ color: 0x2e2721, roughness: 0.62 });
const deskTopY = 0.845;
box(4.8, 0.09, 1.2, deskMat, 0, 0.8, -4.2);
box(0.09, 0.75, 1.14, deskMat, -2.25, 0.375, -4.2);
box(0.09, 0.75, 1.14, deskMat,  2.25, 0.375, -4.2);
box(4.5, 0.42, 0.05, std({ color: 0x272019, roughness: 0.8 }), 0, 0.45, -4.74);

const monGroup = new THREE.Group();
monGroup.position.set(0, 0, -4.3);
scene.add(monGroup);
const monPlastic = std({ color: 0x181d21, roughness: 0.4, metalness: 0.25 });
box(0.56, 0.03, 0.3, monPlastic, 0, deskTopY + 0.015, 0, monGroup);
box(0.1, 0.3, 0.06, monPlastic, 0, deskTopY + 0.16, -0.05, monGroup);
const screenBody = box(1.62, 0.96, 0.06, monPlastic, 0, 1.4, 0, monGroup);

const screenCanvas = document.createElement('canvas');
screenCanvas.width = 1024; screenCanvas.height = 600;
const sctx = screenCanvas.getContext('2d');
const screenTex = new THREE.CanvasTexture(screenCanvas);
screenTex.colorSpace = THREE.SRGBColorSpace;

const SCREEN_PAGES = ['ABOUT', 'WORK', 'NOW', 'CONTACT'];
let screenPage = 0, cursorOn = true;

function drawTopBar(active) {
  sctx.fillStyle = '#0c1a12'; sctx.fillRect(0, 0, 1024, 48);
  sctx.fillStyle = '#58c98f'; sctx.font = '500 18px "DM Mono", monospace';
  sctx.textAlign = 'left'; sctx.textBaseline = 'middle';
  sctx.fillText('zeyad@workshop', 24, 25);
  let tx = 250;
  SCREEN_PAGES.forEach((name) => {
    const isActive = name === SCREEN_PAGES[active];
    const tw = name.length * 12 + 26;
    if (isActive) { sctx.fillStyle = '#58c98f'; sctx.beginPath(); sctx.roundRect(tx, 10, tw, 28, 4); sctx.fill(); }
    sctx.fillStyle = isActive ? '#06110b' : '#3f7d58';
    sctx.font = '500 16px "DM Mono", monospace';
    sctx.fillText(name, tx + 13, 25);
    tx += tw + 12;
  });
  sctx.textAlign = 'right';
  sctx.fillStyle = '#3f7d58'; sctx.font = '500 16px "DM Mono", monospace';
  sctx.fillText(new Date().toLocaleTimeString('en-GB'), 1000, 25);
  sctx.textAlign = 'left'; sctx.textBaseline = 'alphabetic';
}
function drawFooter(pageIndex, total) {
  sctx.fillStyle = '#0c1a12'; sctx.fillRect(0, 548, 1024, 52);
  sctx.fillStyle = '#3f7d58'; sctx.font = '400 15px "DM Mono", monospace';
  sctx.fillText('CLICK MONITOR FOR FULL BIO', 24, 579);
  sctx.textAlign = 'right';
  for (let i = 0; i < total; i++) {
    sctx.fillStyle = i === pageIndex ? '#58c98f' : '#1d3327';
    sctx.beginPath(); sctx.arc(950 - (total - 1 - i) * 26, 574, 5, 0, Math.PI * 2); sctx.fill();
  }
  sctx.textAlign = 'left';
}
function drawScreen() {
  const W = 1024, H = 600;
  sctx.fillStyle = '#040a08'; sctx.fillRect(0, 0, W, H);
  sctx.fillStyle = 'rgba(150,255,200,.028)';
  for (let y = 0; y < H; y += 4) sctx.fillRect(0, y, W, 1);
  const vg = sctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  sctx.fillStyle = vg; sctx.fillRect(0, 0, W, H);

  drawTopBar(screenPage);

  const page = SCREEN_PAGES[screenPage];
  if (page === 'ABOUT') {
    sctx.fillStyle = '#ffd489'; sctx.font = '500 16px "DM Mono", monospace';
    sctx.fillText('$ whoami', 34, 104);
    sctx.fillStyle = '#eaf7ee'; sctx.font = '800 56px Manrope, sans-serif';
    sctx.fillText('ZEYAD YASSER', 32, 164);
    sctx.fillStyle = '#58c98f'; sctx.font = '500 21px "DM Mono", monospace';
    sctx.fillText('software × embedded systems', 34, 204);
    sctx.strokeStyle = '#173125'; sctx.lineWidth = 2;
    sctx.beginPath(); sctx.moveTo(34, 226); sctx.lineTo(990, 226); sctx.stroke();
    const rows = [
      ['SCHOOL', 'Zewail City University of Science & Technology'],
      ['STUDYING', 'software & embedded systems engineering'],
      ['STUDIO', 'Meraki Studios · creative work'],
      ['FOCUS', 'medicine · space · electronics'],
    ];
    let y = 262;
    rows.forEach(([k, v]) => {
      sctx.fillStyle = '#3f7d58'; sctx.font = '500 16px "DM Mono", monospace'; sctx.fillText(k, 34, y);
      sctx.fillStyle = '#d7f0e0'; sctx.font = '400 18px "DM Mono", monospace'; sctx.fillText(v, 176, y);
      y += 43;
    });
  } else if (page === 'WORK') {
    sctx.fillStyle = '#ffd489'; sctx.font = '500 16px "DM Mono", monospace';
    sctx.fillText('$ ls ./projects --detail', 34, 96);
    let y = 128;
    PROJECTS.forEach((p) => {
      sctx.fillStyle = '#58c98f'; sctx.font = '500 20px "DM Mono", monospace';
      sctx.fillText('▸ ' + p.name, 34, y);
      const pillW = p.stage.length * 10 + 20;
      sctx.fillStyle = p.color;
      sctx.beginPath(); sctx.roundRect(812, y - 17, pillW, 22, 11); sctx.fill();
      sctx.fillStyle = '#040a08'; sctx.font = '500 13px "DM Mono", monospace';
      sctx.fillText(p.stage, 822, y - 2);
      sctx.fillStyle = '#8fb8a0'; sctx.font = '400 15px "DM Mono", monospace';
      sctx.fillText(p.blurb, 58, y + 21);
      sctx.strokeStyle = '#101f16'; sctx.lineWidth = 1.5;
      sctx.beginPath(); sctx.moveTo(34, y + 32); sctx.lineTo(990, y + 32); sctx.stroke();
      y += 76;
    });
  } else if (page === 'NOW') {
    sctx.fillStyle = '#ffd489'; sctx.font = '500 16px "DM Mono", monospace';
    sctx.fillText('$ cat now.txt', 34, 104);
    const lines = [
      ['BUILDING', 'CORTEX · neuro-imaging ML, first version'],
      ['COMPETING', 'NASA Space Apps, AERO-DELTA'],
      ['BENCH', 'five-servo Arduino hand, SAP-1'],
      ['LEARNING', 'embedded systems, the long way round'],
      ['STATUS', 'open to interesting problems'],
    ];
    let y = 158;
    lines.forEach(([k, v]) => {
      sctx.fillStyle = '#3f7d58'; sctx.font = '500 16px "DM Mono", monospace';
      sctx.fillText(k, 34, y);
      sctx.fillStyle = '#d7f0e0'; sctx.font = '400 17px "DM Mono", monospace';
      sctx.fillText(v, 200, y, 780);
      y += 50;
    });
  } else if (page === 'CONTACT') {
    sctx.fillStyle = '#ffd489'; sctx.font = '500 16px "DM Mono", monospace';
    sctx.fillText('$ ./contact --me', 34, 104);
    sctx.fillStyle = '#eaf7ee'; sctx.font = '800 33px Manrope, sans-serif';
    sctx.fillText('zeyad2007.4y@gmail.com', 34, 170);
    sctx.fillStyle = '#58c98f'; sctx.font = '500 20px "DM Mono", monospace';
    sctx.fillText('github.com/ZeyadYasser114', 34, 220);
    sctx.strokeStyle = '#173125'; sctx.lineWidth = 2;
    sctx.beginPath(); sctx.moveTo(34, 244); sctx.lineTo(990, 244); sctx.stroke();
    sctx.font = '400 18px "DM Mono", monospace';
    sctx.fillStyle = '#8fb8a0'; sctx.fillText('best by email.', 34, 292);
    sctx.fillStyle = '#d7f0e0'; sctx.fillText('I read everything, reply to most.', 34, 324);
    sctx.fillStyle = '#8fb8a0'; sctx.fillText('or look around:', 34, 388);
    sctx.fillStyle = '#d7f0e0'; sctx.fillText('monitor → bio · frames → work · letter → mail', 34, 420);
  }

  sctx.fillStyle = '#58c98f'; sctx.font = '500 19px "DM Mono", monospace';
  sctx.fillText('zeyad@workshop:~$', 34, 522);
  if (cursorOn) sctx.fillRect(242, 508, 12, 18);

  drawFooter(screenPage, SCREEN_PAGES.length);
  screenTex.needsUpdate = true;
}
drawScreen();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawScreen());

const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 1.35, roughness: 0.35 });
const screenPlane = plane(1.52, 0.86, screenMat, 0, 1.4, 0.033, monGroup);

let pageClock = 0;
window.setInterval(() => {
  cursorOn = !cursorOn;
  pageClock += 450;
  if (pageClock >= 6500) { pageClock = 0; screenPage = (screenPage + 1) % SCREEN_PAGES.length; }
  drawScreen();
}, 450);

/* ── keyboard / mouse / mug / lamp / notebook / pen / plant ── */
const keyTex = makeTex(512, 160, (ctx, w, h) => {
  ctx.fillStyle = '#12171b'; ctx.fillRect(0, 0, w, h);
  const rows = 4, cols = 15;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const kw = 26, kh = 26, gap = 6;
    const x = 10 + c * (kw + gap), y = 12 + r * (kh + gap);
    ctx.fillStyle = r === 3 && c > 3 && c < 11 ? '#232c33' : '#1c242a';
    ctx.beginPath(); ctx.roundRect(x, y, r === 3 && c > 3 && c < 11 ? kw + 60 : kw, kh, 4); ctx.fill();
  }
});
const keyboard = box(1.18, 0.035, 0.38, std({ map: keyTex, roughness: 0.55 }), -0.06, deskTopY + 0.02, -3.62);
keyboard.rotation.y = -0.035;
const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), std({ color: 0x151a1f, roughness: 0.35 }));
mouse.scale.set(1, 0.55, 1.45); mouse.position.set(0.98, deskTopY + 0.03, -3.6); mouse.castShadow = true; scene.add(mouse);

const mugMat = std({ color: 0xd9d0bf, roughness: 0.5 });
const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.15, 22), mugMat);
mug.position.set(-1.18, deskTopY + 0.075, -4.25); mug.castShadow = true; scene.add(mug);
const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.062, 22), std({ color: 0x1a100a, roughness: 0.3 }));
mugCoffee.rotation.x = -Math.PI / 2; mugCoffee.position.set(-1.18, deskTopY + 0.151, -4.25); scene.add(mugCoffee);
const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 18), mugMat);
mugHandle.position.set(-1.095, deskTopY + 0.08, -4.25); scene.add(mugHandle);

const lampMat = std({ color: 0x27312c, roughness: 0.35, metalness: 0.55 });
const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.035, 22), lampMat);
lampBase.position.set(2.0, deskTopY + 0.018, -4.3); lampBase.castShadow = true; scene.add(lampBase);
const pA = new THREE.Vector3(2.0, deskTopY + 0.035, -4.3);
const pB = new THREE.Vector3(2.13, 1.32, -4.3);
const pC = new THREE.Vector3(1.78, 1.55, -4.12);
cylBetween(pA, pB, 0.021, lampMat);
cylBetween(pB, pC, 0.018, lampMat);
const joint = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), lampMat);
joint.position.copy(pB); scene.add(joint);
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.2, 24, 1, true), std({ color: 0x27312c, roughness: 0.3, metalness: 0.6, side: THREE.DoubleSide }));
shade.position.copy(pC); shade.rotation.z = 0.85; shade.rotation.x = -0.28; scene.add(shade);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd9a0, emissiveIntensity: 2.4 }));
bulb.position.set(1.73, 1.47, -4.1); scene.add(bulb);

const notebook = box(0.52, 0.028, 0.36, std({ color: 0x31413a, roughness: 0.7 }), 1.08, deskTopY + 0.015, -4.35);
notebook.rotation.y = -0.22;
const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8), std({ color: 0xc7b98a, roughness: 0.35, metalness: 0.6 }));
pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; pen.position.set(1.05, deskTopY + 0.035, -4.28); scene.add(pen);

const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 18), std({ color: 0x473029, roughness: 0.8 }));
pot.position.set(-3.2, 0.15, -4.25); pot.castShadow = true; scene.add(pot);
const leafMat = std({ color: 0x2f5240, roughness: 0.75 });
for (let i = 0; i < 8; i++) {
  const h = 0.55 + Math.random() * 0.5;
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.05, h, 6), leafMat);
  const ang = (i / 8) * Math.PI * 2;
  leaf.position.set(-3.2 + Math.cos(ang) * 0.07, 0.28 + h / 2, -4.25 + Math.sin(ang) * 0.07);
  leaf.rotation.set(Math.sin(ang) * 0.34, 0, Math.cos(ang) * 0.34);
  leaf.castShadow = true;
  scene.add(leaf);
}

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

/* ── AERO-DELTA — the team's actual logo, composited on black ── */
const aeroLogo = new Image();
aeroLogo.src = 'assets/aero-delta-logo.jpeg';
const drawAeroPoster = (ctx, w, h) => {
  ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(320, 380, 60, 320, 380, 420);
  glow.addColorStop(0, 'rgba(70,110,200,.22)'); glow.addColorStop(1, 'rgba(70,110,200,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  if (aeroLogo.complete && aeroLogo.naturalWidth) {
    const s = 520;
    ctx.drawImage(aeroLogo, (w - s) / 2, 118, s, s);
  }
  ctx.fillStyle = '#8fa7c4'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N A S A   S P A C E   A P P S', 320, 58);
  ctx.fillStyle = '#eef2f6'; ctx.font = '800 34px Manrope, sans-serif';
  ctx.fillText('AERO-DELTA', 320, 712);
  ctx.fillStyle = '#a9c3dd'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('LUNAR SOUTH POLE · 89.4° S', 320, 742);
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

/* ── mission patch print (decor) ── */
const patchTex = makeTex(480, 480, (ctx, w, h) => {
  const cx = 240, cy = 240;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#101f36'; ctx.beginPath(); ctx.arc(cx, cy, 224, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9eb8aa'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, 214, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#2a3f5c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.stroke();
  const ig = ctx.createLinearGradient(0, 70, 0, 380);
  ig.addColorStop(0, '#040a1c'); ig.addColorStop(1, '#1b3050');
  ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(cx, cy, 146, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 60; i++) { const a = Math.random(); ctx.fillStyle = `rgba(255,255,255,${0.3 + a * 0.6})`; ctx.fillRect(cx + (Math.random() - 0.5) * 270, cy + (Math.random() - 0.5) * 270, 1.6, 1.6); }
  ctx.fillStyle = '#c9d4d8'; ctx.beginPath(); ctx.arc(cx, cy + 118, 190, Math.PI, 0); ctx.fill();
  ctx.save(); ctx.translate(cx, cy - 18);
  ctx.fillStyle = '#ece5d3';
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.quadraticCurveTo(16, -40, 16, 8); ctx.lineTo(-16, 8); ctx.quadraticCurveTo(-16, -40, 0, -72); ctx.fill();
  ctx.fillStyle = '#ffc27a'; ctx.beginPath(); ctx.moveTo(0, -72); ctx.quadraticCurveTo(9, -48, 9, -26); ctx.lineTo(-9, -26); ctx.quadraticCurveTo(-9, -48, 0, -72); ctx.fill();
  ctx.fillStyle = '#9eb8aa'; ctx.beginPath(); ctx.arc(0, -18, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8442c';
  ctx.beginPath(); ctx.moveTo(-16, 6); ctx.lineTo(-30, 34); ctx.lineTo(-16, 28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, 6); ctx.lineTo(30, 34); ctx.lineTo(16, 28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffdc8a'; ctx.beginPath(); ctx.moveTo(-7, 10); ctx.quadraticCurveTo(0, 44, 7, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  const arcText = (text, radius, a0, a1, flip) => {
    ctx.save(); ctx.font = '600 25px "DM Mono", monospace'; ctx.fillStyle = '#ffd9a0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = text.split('');
    chars.forEach((ch, i) => {
      const a = a0 + (a1 - a0) * (chars.length === 1 ? 0.5 : i / (chars.length - 1));
      ctx.save(); ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(flip ? a - Math.PI / 2 : a + Math.PI / 2);
      ctx.fillText(ch, 0, 0); ctx.restore();
    });
    ctx.restore();
  };
  arcText('AERO-DELTA', 178, Math.PI * 1.18, Math.PI * 1.82, false);
  arcText('LUNAR SOUTH POLE', 178, Math.PI * 0.18, Math.PI * 0.82, true);
});
const patch = plane(0.95, 0.95, new THREE.MeshStandardMaterial({ map: patchTex, transparent: true, roughness: 0.7 }), 5.44, 2.6, 0.95);
patch.rotation.y = -Math.PI / 2;

function addFrame({ id, tex, x, y, z, w, h }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  scene.add(g);
  const frame = box(w + 0.15, h + 0.15, 0.07, std({ color: 0x2c231a, roughness: 0.55 }), 0, 0, 0, g);
  const inner = box(w + 0.03, h + 0.03, 0.075, std({ color: 0x0f0d0b, roughness: 0.4 }), 0, 0, 0.004, g);
  const art = plane(w, h, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.38, roughness: 0.55 }), 0, 0, 0.045, g);
  const glow = plane(w + 0.3, h + 0.3, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0.085, g);
  interactables.push({ id, meshes: [frame, inner, art], highlight: glow.material });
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

/* ════════════ 9 · Shelf + books (interactable) ════════════ */
const shelfGroup = new THREE.Group();
scene.add(shelfGroup);
const shelfMat = std({ color: 0x241f1a, roughness: 0.7 });
box(0.34, 0.055, 2.8, shelfMat, -5.32, 1.6, -0.9, shelfGroup);
box(0.34, 0.055, 2.8, shelfMat, -5.32, 2.32, -0.9, shelfGroup);
box(0.05, 0.32, 0.06, shelfMat, -5.42, 1.42, -2.15, shelfGroup);
box(0.05, 0.32, 0.06, shelfMat, -5.42, 1.42, 0.35, shelfGroup);
box(0.05, 0.32, 0.06, shelfMat, -5.42, 2.14, -2.15, shelfGroup);
box(0.05, 0.32, 0.06, shelfMat, -5.42, 2.14, 0.35, shelfGroup);

const bookPalette = [0x5c3a2e, 0x2e4a5c, 0x495c2e, 0x5c2e47, 0x6b5a2a, 0x374b46, 0x54362a, 0x2f3a56, 0x603f1f, 0x403a5c];
const bookMeshes = [];
function bookRow(baseY, seedOffset) {
  let z = -2.18;
  let i = 0;
  while (z < 0.28) {
    const bw = 0.05 + ((i * 37 + seedOffset * 13) % 10) / 220;
    const bh = 0.26 + ((i * 53 + seedOffset * 29) % 10) / 62;
    const depth = 0.21 + ((i * 29 + seedOffset * 7) % 10) / 130;
    const col = bookPalette[(i * 7 + seedOffset * 3) % bookPalette.length];
    const book = box(depth, bh, bw, std({ color: col, roughness: 0.72 }), -5.33, baseY + bh / 2 + 0.028, z + bw / 2, shelfGroup);
    bookMeshes.push(book);
    z += bw + 0.012;
    i++;
  }
}
bookRow(1.628, 1);
bookRow(2.348, 4);

const shelfHit = plane(2.85, 1.35, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), -5.08, 2.18, -0.9);
shelfHit.rotation.y = Math.PI / 2;
const shelfGlow = plane(2.95, 1.45, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -5.06, 2.18, -0.9);
shelfGlow.rotation.y = Math.PI / 2;
interactables.push({ id: 'shelf', meshes: [shelfHit, ...bookMeshes], highlight: shelfGlow.material });

const neonTex = makeTex(768, 220, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.font = '500 54px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ffc27a'; ctx.shadowBlur = 26;
  ctx.strokeStyle = '#ffcf90'; ctx.lineWidth = 5;
  ctx.strokeText('observe · build · iterate', w / 2, 118);
  ctx.shadowBlur = 0; ctx.strokeStyle = '#ffedcd'; ctx.lineWidth = 1.6;
  ctx.strokeText('observe · build · iterate', w / 2, 118);
});
const neon = plane(2.6, 0.74, new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), -5.42, 3.32, -0.9);
neon.rotation.y = Math.PI / 2;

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
const envGlow = plane(0.58, 0.42, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0.03, 0, envGroup);
envGlow.rotation.x = -Math.PI / 2;
interactables.push({ id: 'letter', meshes: [envelope, envFace], highlight: envGlow.material });

const monGlow = plane(1.66, 1.0, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 1.4, 0.055, monGroup);
interactables.push({ id: 'about', meshes: [screenBody, screenPlane], highlight: monGlow.material });

/* ════════════ 10b · The workbench — Arduino hand + SAP-1 ════════════ */
const benchGroup = new THREE.Group();
benchGroup.position.set(-4.52, 0, 1.85);
benchGroup.rotation.y = Math.PI / 2;
scene.add(benchGroup);

const benchTopY = 0.905;
const woodMat = std({ color: 0x3a2f24, roughness: 0.7 });
box(2.5, 0.09, 0.95, woodMat, 0, 0.86, 0, benchGroup);
box(0.08, 0.82, 0.88, woodMat, -1.18, 0.41, 0, benchGroup);
box(0.08, 0.82, 0.88, woodMat, 1.18, 0.41, 0, benchGroup);
box(2.3, 0.06, 0.8, std({ color: 0x2c241c, roughness: 0.8 }), 0, 0.32, 0, benchGroup);
/* pegboard backing on the wall behind the bench */
const pegTex = makeTex(384, 256, (ctx, w, h) => {
  ctx.fillStyle = '#221c16'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#100c08';
  for (let y = 14; y < h; y += 26) for (let x = 14; x < w; x += 26) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill(); }
});
const peg = plane(2.35, 1.0, std({ map: pegTex, roughness: 0.9 }), 0, 1.72, -0.46, benchGroup);

/* ── Arduino Uno ── */
const unoGroup = new THREE.Group();
unoGroup.position.set(0.12, benchTopY + 0.008, 0.16);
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
const breadboard = box(0.23, 0.025, 0.155, bbWhite, 0.14, benchTopY + 0.013, -0.17, benchGroup);
const bbTex = makeTex(256, 168, (ctx, w, h) => {
  ctx.fillStyle = '#dcd8cc'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b9b4a6';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 16; c++) { ctx.fillRect(18 + c * 14, 22 + r * 24, 5, 5); }
  ctx.fillStyle = '#c96a5a'; ctx.fillRect(10, 8, w - 20, 3); ctx.fillStyle = '#4a7ac9'; ctx.fillRect(10, h - 11, w - 20, 3);
});
plane(0.22, 0.145, std({ map: bbTex, roughness: 0.6 }), 0.14, benchTopY + 0.0265, -0.17, benchGroup).rotation.x = -Math.PI / 2;

/* ── 9V battery ── */
box(0.032, 0.05, 0.048, std({ color: 0x1c1c1c, roughness: 0.4 }), 0.32, benchTopY + 0.026, 0.155, benchGroup);
box(0.014, 0.008, 0.012, std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.7 }), 0.312, benchTopY + 0.056, 0.16, benchGroup);
box(0.014, 0.008, 0.012, std({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.7 }), 0.332, benchTopY + 0.056, 0.16, benchGroup);

/* ── the five-finger hand ── */
const handParts = [];
const handMat = std({ color: 0xe8e2d4, roughness: 0.55 });
const jointMat = std({ color: 0x23262b, roughness: 0.4, metalness: 0.3 });
const servoMat = std({ color: 0x153c63, roughness: 0.45 });

const handRoot = new THREE.Group();
handRoot.position.set(-0.82, benchTopY + 0.004, 0.0);
benchGroup.add(handRoot);

/* cardboard base */
box(0.52, 0.024, 0.72, std({ color: 0x8a6b46, roughness: 0.9 }), 0, 0.012, 0, handRoot);
/* palm */
const palm = box(0.3, 0.05, 0.38, handMat, 0, 0.062, -0.06, handRoot);
box(0.302, 0.018, 0.082, jointMat, 0, 0.055, -0.245, handRoot); /* wrist strap */

function buildFinger(baseX, baseZ, baseYaw, segLens, curls) {
  const root = new THREE.Group();
  root.position.set(baseX, 0.088, baseZ);
  root.rotation.y = baseYaw;
  handRoot.add(root);
  /* servo at the knuckle line */
  const servo = box(0.062, 0.045, 0.056, servoMat, 0, 0.028, -0.045, root);
  const servoStripe = box(0.063, 0.009, 0.02, std({ color: 0xd8b13a, roughness: 0.5 }), 0, 0.028, -0.045, root);
  handParts.push(servo, servoStripe);
  const pivotY = 0.056;
  let parent = root, y = pivotY, z = 0, rot = 0;
  segLens.forEach((len, i) => {
    rot += curls[i];
    const jointGroup = new THREE.Group();
    jointGroup.position.set(0, y, z);
    jointGroup.rotation.x = -rot;
    parent.add(jointGroup);
    const seg = box(0.052, 0.038, len, handMat, 0, 0, len / 2, jointGroup);
    /* knuckle pin */
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.056, 10), jointMat);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, 0, 0);
    jointGroup.add(pin);
    handParts.push(seg, pin);
    y = 0; z = len;
    parent = jointGroup;
  });
}
const FINGERS = [
  { x: -0.1125, z: 0.145, yaw: 0.10, segs: [0.150, 0.122, 0.098], curl: [0.28, 0.45, 0.5] },
  { x: -0.0375, z: 0.155, yaw: 0.03, segs: [0.165, 0.132, 0.106], curl: [0.3, 0.42, 0.52] },
  { x:  0.0375, z: 0.160, yaw: -0.02, segs: [0.160, 0.128, 0.104], curl: [0.29, 0.46, 0.5] },
  { x:  0.1125, z: 0.145, yaw: -0.11, segs: [0.140, 0.112, 0.090], curl: [0.32, 0.5, 0.55] },
];
FINGERS.forEach(f => buildFinger(f.x, f.z, f.yaw, f.segs, f.curl));
/* thumb — two segments, splayed */
buildFinger(-0.188, -0.03, 0.78, [0.132, 0.108], [0.25, 0.42]);

/* jumper wires from knuckles to the Uno */
const wireColors = [0xc94b4b, 0xd8933a, 0xe3c565, 0x7a5c3e, 0x3a6ec9];
const wireStarts = [[-0.1125, 0.16, 0.145], [-0.0375, 0.16, 0.155], [0.0375, 0.16, 0.16], [0.1125, 0.16, 0.145], [-0.19, 0.16, -0.03]];
wireStarts.forEach(([hx, hy, hz], i) => {
  const worldH = new THREE.Vector3(-0.82 + hx, benchTopY + hy, hz);
  const mid = new THREE.Vector3((-0.82 + hx + 0.12) / 2 + 0.06, benchTopY + 0.13, hz / 2 + 0.1);
  const end = new THREE.Vector3(0.12 - 0.05, benchTopY + 0.035, 0.16 - 0.06 + i * 0.028);
  const curve = new THREE.CatmullRomCurve3([worldH, mid, end]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.0052, 5), std({ color: wireColors[i], roughness: 0.6 }));
  benchGroup.add(tube);
});

/* hand interactable */
const handHit = box(0.78, 0.5, 0.92, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), -0.82, benchTopY + 0.22, 0, benchGroup);
const handGlow = plane(0.8, 0.8, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -0.82, benchTopY + 0.3, 0, benchGroup);
handGlow.rotation.x = -Math.PI / 2;
interactables.push({ id: 'hand', meshes: [handHit, ...handParts, palm], highlight: handGlow.material });

/* ── SAP-1 model (Malvino & Brown) ── */
const sapGroup = new THREE.Group();
sapGroup.position.set(0.72, benchTopY + 0.012, -0.08);
sapGroup.rotation.y = -0.14;
sapGroup.rotation.x = -0.16;
benchGroup.add(sapGroup);
const sapBoard = box(0.72, 0.02, 0.48, std({ color: 0x0e3b2d, roughness: 0.5 }), 0, 0.062, 0, sapGroup);
/* acrylic stand */
box(0.6, 0.055, 0.05, std({ color: 0x9fb6c4, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45 }), 0, 0.028, 0.19, sapGroup);

const sapTex = makeTex(640, 424, (ctx, w, h) => {
  ctx.fillStyle = '#0e3b2d'; ctx.fillRect(0, 0, w, h);
  /* faint copper traces */
  ctx.strokeStyle = 'rgba(190,150,80,.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 18 + i * 15;
    ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(w - 8, y + (i % 3) * 6 - 6); ctx.stroke();
  }
  ctx.fillStyle = '#e8dfc8'; ctx.font = '700 21px "DM Mono", monospace';
  ctx.fillText('SAP-1', 20, 34);
  ctx.fillStyle = '#9fc4af'; ctx.font = '400 11px "DM Mono", monospace';
  ctx.fillText('SIMPLE AS POSSIBLE', 20, 52);
  /* block diagram */
  const blocks = [
    ['PC',  20, 82, 118, 62], ['MAR', 176, 82, 118, 62],
    ['RAM', 20, 178, 118, 92], ['IR',  176, 178, 118, 62],
    ['A',   332, 178, 96, 62], ['B',   332, 258, 96, 52],
    ['ALU', 462, 178, 150, 62], ['OUT', 462, 258, 150, 52],
  ];
  blocks.forEach(([label, x, y, bw, bh]) => {
    ctx.strokeStyle = '#e8dfc8'; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = 'rgba(232,223,200,.08)'; ctx.fillRect(x, y, bw, bh);
    ctx.fillStyle = '#e8dfc8'; ctx.font = '600 16px "DM Mono", monospace';
    ctx.textAlign = 'center'; ctx.fillText(label, x + bw / 2, y + bh / 2 + 6); ctx.textAlign = 'left';
  });
  /* bus line */
  ctx.strokeStyle = '#e8c95a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20, 366); ctx.lineTo(620, 366); ctx.stroke();
  ctx.fillStyle = '#e8c95a'; ctx.font = '400 10px "DM Mono", monospace';
  ctx.fillText('W BUS', 566, 356);
  /* drop lines */
  ctx.lineWidth = 1.6;
  [[79, 144, 366], [235, 144, 366], [272, 240, 366], [380, 240, 366], [380, 310, 366], [537, 240, 366], [537, 310, 366]].forEach(([x, y1]) => {
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, 366); ctx.stroke();
  });
  ctx.fillStyle = '#9fc4af'; ctx.font = '400 10px "DM Mono", monospace';
  ctx.fillText('MALVINO · BROWN', 20, 150);
});
plane(0.68, 0.45, std({ map: sapTex, roughness: 0.55 }), 0, 0.0745, 0, sapGroup).rotation.x = -Math.PI / 2 - 0.0;

/* hex displays — real 7-segment rendering */
const SEG = { a: [1,0], b: [2,1], c: [2,3], d: [1,4], e: [0,3], f: [0,1], g: [1,2] };
const HEX_SEGS = { '0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgedc','7':'abc','8':'abcdefg','9':'abfgcd','A':'abcefg','B':'fedgcd','C':'afed','D':'bcdeg','E':'afged','F':'afge' };
function makeHexTex(ch) {
  return makeTex(72, 108, (ctx, w, h) => {
    ctx.fillStyle = '#120404'; ctx.fillRect(0, 0, w, h);
    const on = HEX_SEGS[ch] || '';
    const seg = (x, y, ww, hh, active) => {
      ctx.shadowColor = active ? '#ff4b3a' : 'transparent'; ctx.shadowBlur = active ? 12 : 0;
      ctx.fillStyle = active ? '#ff5040' : '#2a0b08';
      ctx.fillRect(x, y, ww, hh);
      ctx.shadowBlur = 0;
    };
    const t = 7, L = 30, T = (x, y, active) => seg(x, y, L, t, active);
    T(21, 8,  on.includes('a'));        /* a */
    seg(w - 15, 12, t, L, on.includes('b'));   /* b */
    seg(w - 15, 62, t, L, on.includes('c'));   /* c */
    T(21, 92, on.includes('d'));        /* d */
    seg(8, 62, t, L, on.includes('e'));        /* e */
    seg(8, 12, t, L, on.includes('f'));        /* f */
    T(21, 50, on.includes('g'));        /* g */
  });
}
const hexA = box(0.055, 0.014, 0.082, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: makeHexTex('A'), emissiveIntensity: 1.6 }), 0.17, 0.078, 0.14, sapGroup);
const hex5 = box(0.055, 0.014, 0.082, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: makeHexTex('5'), emissiveIntensity: 1.6 }), 0.245, 0.078, 0.14, sapGroup);
/* address LEDs: 0101 0011 = 0x53 */
const ledBits = [0,1,0,1,0,0,1,1];
ledBits.forEach((bit, i) => {
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: bit ? 0xff2a1a : 0x1a0505, emissiveIntensity: bit ? 2.6 : 0.4 }));
  led.position.set(-0.28 + i * 0.055, 0.078, 0.155);
  sapGroup.add(led);
});
/* clock button */
const clockBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 14), std({ color: 0xd8d2c2, roughness: 0.4 }));
clockBtn.position.set(-0.09, 0.085, 0.15);
sapGroup.add(clockBtn);

/* SAP-1 interactable */
const sapHit = box(0.72, 0.3, 0.48, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 0.08, 0, sapGroup);
const sapGlow = plane(0.78, 0.54, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0.13, 0, sapGroup);
sapGlow.rotation.x = -Math.PI / 2;
interactables.push({ id: 'sap1', meshes: [sapHit, sapBoard, hexA, hex5], highlight: sapGlow.material });

/* Malvino manual */
const manual = box(0.34, 0.02, 0.25, std({ color: 0xd9cfb4, roughness: 0.85 }), -0.45, benchTopY + 0.014, -0.22, benchGroup);
manual.rotation.y = 0.3;
const manualTex = makeTex(256, 196, (ctx, w, h) => {
  ctx.fillStyle = '#d9cfb4'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#28303a'; ctx.font = '700 21px Manrope, sans-serif';
  ctx.fillText('DIGITAL', 26, 56); ctx.fillText('COMPUTER', 26, 82); ctx.fillText('ELECTRONICS', 26, 108);
  ctx.fillStyle = '#6a6152'; ctx.font = '400 13px "DM Mono", monospace';
  ctx.fillText('MALVINO · BROWN', 26, 150);
});
plane(0.32, 0.23, std({ map: manualTex, roughness: 0.85 }), -0.45, benchTopY + 0.025, -0.22, benchGroup).rotation.x = -Math.PI / 2;

/* bench tag — small label so the bench reads as intentional */
const tagTex = makeTex(384, 128, (ctx, w, h) => {
  ctx.fillStyle = '#1a1c1e'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3d444b'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#c8b285'; ctx.font = '500 34px "DM Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('BENCH · DO NOT MOVE', w / 2, 56);
  ctx.fillStyle = '#6a7076'; ctx.font = '400 18px "DM Mono", monospace';
  ctx.fillText('solder · servos · sixteen bytes', w / 2, 96);
});
plane(0.72, 0.24, std({ map: tagTex, roughness: 0.7 }), 0, 1.28, -0.455, benchGroup);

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
  focusPos: new THREE.Vector3(),
  focusQuat: new THREE.Quaternion(),
};
const WALK = 1.9, SPRINT = 3.2;
const colliders = [
  { minX: -2.5, maxX: 2.5, minZ: -4.9, maxZ: -3.52 },     /* desk */
  { minX: -5.6, maxX: -4.96, minZ: -2.35, maxZ: 0.55 },   /* shelf */
  { minX: -3.58, maxX: -2.82, minZ: -4.62, maxZ: -3.88 }, /* plant */
  { minX: -5.6, maxX: -4.0, minZ: 0.58, maxZ: 3.15 },     /* workbench */
];
const PLAYER_R = 0.3;
function collide(p) {
  p.x = THREE.MathUtils.clamp(p.x, -ROOM.W / 2 + 0.42, ROOM.W / 2 - 0.42);
  p.z = THREE.MathUtils.clamp(p.z, -ROOM.D / 2 + 0.42, ROOM.D / 2 - 0.42);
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

const keysDown = new Set();
const KEY_CODES = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
const panelIsOpen = () => !panel.hidden && panel.classList.contains('visible');
const overlayOpen = () => !startOverlay.classList.contains('hidden');
const lockState = () => document.pointerLockElement === canvas;

window.addEventListener('keydown', (e) => {
  if (e.code === 'ControlLeft' && lockState()) { document.exitPointerLock(); return; }
  if (e.key === 'Escape') { closePanel(true); return; }
  if (KEY_CODES.has(e.code)) {
    if (panelIsOpen() || overlayOpen()) return;
    keysDown.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => { keysDown.delete(e.code); });
window.addEventListener('blur', () => keysDown.clear());

/* ── pointer lock ── */
const isCoarse = window.matchMedia('(pointer: coarse)').matches;
function refreshLockHint() {
  if (!lockHint) return;
  if (isCoarse) { lockHint.innerHTML = '<span class="keychip">DRAG</span> MOVE &amp; LOOK'; return; }
  lockHint.innerHTML = lockState()
    ? '<span class="keychip">LCTRL</span> RELEASE MOUSE'
    : '<span class="keychip">CLICK</span> CAPTURE MOUSE';
}
canvas.addEventListener('click', () => {
  if (lockState() || isCoarse) return;
  if (panelIsOpen() || overlayOpen()) return;
  try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* embed may block */ }
});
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
  rig.targetYaw -= e.movementX * 0.0021;              /* unclamped — full 360 */
  rig.targetPitch = THREE.MathUtils.clamp(rig.targetPitch - e.movementY * 0.0019, -1.15, 1.15);
});

/* ── pointer model: mouse/touch-right = look · touch-left = stick ── */
const LOOK = { id: null, lastX: 0, lastY: 0, moved: 0, downX: 0, downY: 0 };
const STICK = { id: null, baseX: 0, baseY: 0, x: 0, y: 0, R: 42 };
const isTouchStickZone = (e) => e.pointerType === 'touch' && e.clientX < window.innerWidth * 0.45;

canvas.addEventListener('pointerdown', (e) => {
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
    if (id) { AudioKit.select(); openPanel(id); }
    return;
  }
  const wasTap = LOOK.id === e.pointerId && (LOOK.moved < 7);
  const downX = LOOK.downX, downY = LOOK.downY;
  endPointer(e);
  if (!wasTap) return;
  if (rig.mode !== 'home' || panelIsOpen()) return;
  setNdc(downX, downY);
  const id = pickInteractable();
  if (id) { AudioKit.select(); openPanel(id); }
});
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => { pointerClient.inside = false; LOOK.id = null; canvas.classList.remove('dragging'); });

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
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function flyTo(posArr, lookArr, focusId) {
  const toPos = new THREE.Vector3(...posArr);
  const look = new THREE.Vector3(...lookArr);
  const m = new THREE.Matrix4().lookAt(toPos, look, new THREE.Vector3(0, 1, 0));
  const toQuat = new THREE.Quaternion().setFromRotationMatrix(m);
  rig.tween = {
    t: 0, dur: REDUCED ? 0.01 : 1.25,
    fromPos: camera.position.clone(), fromQuat: camera.quaternion.clone(),
    toPos, toQuat, focusId,
  };
  rig.mode = 'tween';
  keysDown.clear();
  if (lockState()) { try { document.exitPointerLock(); } catch { /* ignore */ } }
}

const FOCUS = {
  about:  { pos: [0, 1.56, -2.3],      look: [0, 1.38, -4.3] },
  cortex: { pos: [-1.75, 2.72, -1.15], look: [-2.64, 2.95, -4.74] },
  aero:   { pos: [-0.6, 2.7, -1.0],    look: [-0.88, 2.95, -4.74] },
  api:    { pos: [0.6, 2.7, -1.0],     look: [0.88, 2.95, -4.74] },
  nasa:   { pos: [1.75, 2.72, -1.15],  look: [2.64, 2.95, -4.74] },
  letter: { pos: [-0.85, 1.38, -2.15], look: [-1.64, deskTopY, -3.8] },
  shelf:  { pos: [-2.55, 2.02, 0.65],  look: [-5.3, 2.1, -0.95] },
  hand:   { pos: [-3.3, 1.34, 2.75],   look: [-4.55, 0.98, 2.55] },
  sap1:   { pos: [-3.30, 1.38, 0.82],  look: [-4.58, 0.96, 1.13] },
};

/* ════════════ 13 · Panels & HUD ════════════ */
const HOVER_LABELS = {
  about:  'THE MONITOR — CLICK TO READ',
  cortex: 'CORTEX',
  aero:   'AERO-DELTA',
  api:    'TODO CRUD API',
  nasa:   'THE 48-HOUR FUSE',
  letter: 'THE ENVELOPE — SAY HELLO',
  shelf:  'THE SHELF',
  hand:   'THE HAND — CLICK TO OPEN',
  sap1:   'SAP-1 — CLICK TO OPEN',
};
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
function openPanel(id) {
  if (!PANELS[id]) return;
  AudioKit.open();
  fillPanel(id);
  visited.add(id);
  panel.hidden = false;
  panel.scrollTop = 0;
  requestAnimationFrame(() => { panel.classList.add('visible'); });
  setBackdrop(true);
  document.body.classList.add('panel-open');
  const f = FOCUS[id];
  if (f) flyTo(f.pos, f.look, id);
  /* move focus into the panel for keyboard users */
  window.setTimeout(() => { panelClose.focus({ preventScroll: true }); }, 120);
}
function closePanel(silent) {
  if (!panelIsOpen() && rig.mode === 'home') return;
  if (!silent) AudioKit.close();
  panel.classList.remove('visible');
  setBackdrop(false);
  document.body.classList.remove('panel-open');
  window.setTimeout(() => { panel.hidden = true; }, 520);
  const fx = playerPos.x, fz = playerPos.z;
  const lookDir = new THREE.Vector3(Math.sin(0), Math.tan(0.04), -1).normalize().multiplyScalar(6);
  flyTo([fx, EYE, fz], [fx + lookDir.x, EYE + lookDir.y, fz + lookDir.z], null);
}
panelClose.addEventListener('click', () => closePanel(false));
panelBack.addEventListener('click', () => closePanel(false));
panelBackdrop.addEventListener('click', () => closePanel(false));

/* ════════════ 14 · Enter flow & HUD behaviour ════════════ */
let roomEntered = false;
function enterRoom() {
  if (roomEntered) return;
  roomEntered = true;
  AudioKit.enter();
  AudioKit.unlock();
  startOverlay.classList.add('hidden');
  document.body.classList.add('room-entered');
  refreshLockHint();
  window.setTimeout(() => { if (hint) hint.classList.add('gone'); }, 9000);
}
enterBtn.addEventListener('click', enterRoom);

soundToggle.addEventListener('click', () => {
  const muted = AudioKit.toggle();
  soundToggle.setAttribute('aria-pressed', String(!muted));
  if (soundLabel) soundLabel.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
});

/* hover highlight + tooltip */
function updateHover() {
  if (panelIsOpen() || rig.mode !== 'home' || !pointerClient.inside) { setHover(null); return; }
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
        rig.yaw = rig.targetYaw = 0;
        rig.pitch = rig.targetPitch = 0.04;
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

  /* ambient life */
  dust.rotation.y = elapsed * 0.006;
  lampLight.intensity = 24 + Math.sin(elapsed * 1.7) * 1.6 + Math.sin(elapsed * 6.3) * 0.7;
  pendantLight.intensity = 14 + Math.sin(elapsed * 1.1 + 2) * 1.1;

  renderer.render(scene, camera);
}

/* ════════════ 16 · Resize & ready flag ════════════ */
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);
animate();

/* signal readiness to the overlay (two frames in) */
requestAnimationFrame(() => requestAnimationFrame(() => {
  window.__roomReady = true;
  enterBtn.disabled = false;
  enterLabel.textContent = 'STEP INSIDE';
}));
