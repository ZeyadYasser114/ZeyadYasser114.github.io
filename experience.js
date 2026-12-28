/* ─────────────────────────────────────────────────────────────
   ZEYAD YASSER — THE WORKSHOP · experience.js
   An interactive 3D room. Drag to look, click what glows.
   ───────────────────────────────────────────────────────────── */
import * as THREE from './vendor/three.module.js';

/* roundRect fallback for older canvas implementations */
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

const GH = 'https://github.com/ZeyadYasser114';
const PANELS = {
  about: {
    kicker: '01 — ABOUT ME',
    title: 'The person behind the screen',
    body: `<p><strong>I'm Zeyad</strong> — a software and embedded systems engineering student at Zewail City University of Science and Technology, building across software, hardware, and the systems in between.</p>
           <p>I'm drawn to the places where software meets other disciplines — physics, electronics, medicine, and space. Not because they're the same thing, but because each one asks a different kind of question.</p>
           <p>I also make creative work through <strong>Meraki Studios</strong>. I like the process of figuring things out, building a first version, and making it better.</p>`,
    tags: ['Python','C++','Java','Embedded C','JavaScript','SQL','x86 Assembly','HTML / CSS','Git','Docker'],
    links: [{ label:'GitHub — @ZeyadYasser114', href: GH + '?tab=repositories', primary:true }],
    label: 'about me',
  },
  cortex: {
    kicker: '02 — MEDICAL AI · RESEARCH',
    title: 'CORTEX',
    body: `<p>A neuro-imaging project exploring how <strong>computer vision and machine learning</strong> can support brain tumor image classification — software in service of a clinical-shaped question.</p>
           <p>Built around the intersection of computer vision research and medical imaging. An exercise in treating code as a research instrument.</p>
           <p class="note">RESEARCH PROTOTYPE — NOT FOR CLINICAL USE.</p>`,
    tags: ['Medical Software','Machine Learning','Computer Vision','Research'],
    links: [{ label:'Source on GitHub', href: GH + '/CORTEX', primary:true }],
    label: 'CORTEX — medical AI',
  },
  aero: {
    kicker: '03 — NASA SPACE APPS · TEAM PROJECT',
    title: 'AERO-DELTA',
    body: `<p>A <strong>lunar south pole landing-site navigator</strong> built for the NASA Space Apps Challenge. It compares candidate sites around 89.4°S using <strong>solar illumination</strong> and <strong>Earth communication windows</strong>.</p>
           <p>My contribution: the physics, the logic, and the implementation — as part of the AERO-DELTA team.</p>`,
    tags: ['Space Exploration','Physics','NASA Space Apps','Team Project'],
    links: [
      { label:'Open live project', href:'https://rushing-cygnus-ijt5wua-omar-alshafai.vercel.app/', primary:true },
      { label:'Source code', href:'https://github.com/Omar-Alshafai2/Aero-Delta' },
    ],
    label: 'AERO-DELTA — NASA Space Apps',
  },
  api: {
    kicker: '04 — BACKEND FUNDAMENTALS',
    title: 'ToDo CRUD API',
    body: `<p>A task-management backend built around the fundamentals: <strong>create, read, update, delete</strong>. Routes, data handling, and clear request / response semantics for the common cases.</p>
           <p>Small on purpose — a clean reference for how a REST API should behave, even when it grows.</p>`,
    tags: ['JavaScript','REST API','Backend','CRUD'],
    links: [{ label:'Source on GitHub', href: GH + '/Flyrank-ToDo-CRUD-API', primary:true }],
    label: 'ToDo CRUD API — backend',
  },
  letter: {
    kicker: '05 — SAY HELLO',
    title: 'Have something in mind?',
    body: `<p>If you want to talk engineering, a project, or an idea worth exploring — <strong>my inbox is open</strong>. I read everything, and I reply to most things.</p>
           <p>Best way to reach me is email. GitHub is where the receipts live.</p>`,
    tags: [],
    links: [
      { label:'Send me an email', href:'mailto:zeyad2007.4y@gmail.com', primary:true },
      { label:'GitHub', href: GH },
    ],
    label: 'write me a letter',
  },
  shelf: {
    kicker: '06 — ON THE SHELF',
    title: 'What keeps me curious',
    body: `<p><strong>Embedded systems</strong> — where code touches copper.<br>
           <strong>Space</strong> — lunar surface ops, mission design, navigation.<br>
           <strong>Medicine</strong> — ML for imaging, with honest limits.<br>
           <strong>Craft</strong> — Meraki Studios, design, and shipping.</p>
           <p>Currently: studying, building, iterating. First drafts welcome — they're how everything starts.</p>`,
    tags: ['Zewail City','Meraki Studios','Builder'],
    links: [{ label:'GitHub', href: GH + '?tab=repositories', primary:true }],
    label: 'on the shelf',
  },
};

/* ════════════ 2 · Audio (synthesized, no assets) ════════════ */
const AudioKit = (() => {
  let ctx = null, muted = false;
  const ensure = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* silent */ } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (freq, dur, type, gain, sweepTo) => {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (sweepTo) o.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  };
  return {
    unlock: ensure,
    isMuted: () => muted,
    toggle() { muted = !muted; return muted; },
    hover:  () => tone(2400, 0.03, 'square', 0.012),
    select: () => tone(720, 0.12, 'triangle', 0.05, 430),
    open:   () => tone(520, 0.18, 'sine', 0.05, 860),
    close:  () => tone(860, 0.15, 'sine', 0.04, 470),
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
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.Fog(0x05070a, 14, 30);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 60);
const HOME_POS = new THREE.Vector3(0, 1.68, 3.15);
camera.position.copy(HOME_POS);

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── lights ── */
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
  /* re-render once webfonts land so canvas type uses the real faces */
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
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const y = r * 64;
    ctx.fillStyle = ['#4a3524', '#3f2d1f', '#463322', '#402e20'][r % 4];
    ctx.fillRect(0, y, 512, 62);
    ctx.fillStyle = '#211610'; ctx.fillRect(0, y + 62, 512, 2);
    /* grain streaks */
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(20,12,6,${0.12 + Math.random() * 0.22})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.6;
      ctx.beginPath();
      const gy = y + 8 + Math.random() * 48;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + (Math.random() - 0.5) * 9, 340, gy + (Math.random() - 0.5) * 9, 512, gy + (Math.random() - 0.5) * 6);
      ctx.stroke();
    }
    /* plank butt joints */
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
const wallMatA = std({ color: 0x1f2725, roughness: 0.96 });   /* back accent wall */
const ceilMat  = std({ color: 0x171c1a, roughness: 1 });

const backWall = plane(ROOM.W, ROOM.H, wallMatA, 0, ROOM.H / 2, -ROOM.D / 2);
backWall.rotation.y = 0;
const frontWall = plane(ROOM.W, ROOM.H, wallMat, 0, ROOM.H / 2, ROOM.D / 2);
frontWall.rotation.y = Math.PI;
const leftWall = plane(ROOM.D, ROOM.H, wallMat, -ROOM.W / 2, ROOM.H / 2, 0);
leftWall.rotation.y = Math.PI / 2;
const rightWall = plane(ROOM.D, ROOM.H, wallMat, ROOM.W / 2, ROOM.H / 2, 0);
rightWall.rotation.y = -Math.PI / 2;
const ceiling = plane(ROOM.W, ROOM.D, ceilMat, 0, ROOM.H, 0);
ceiling.rotation.x = Math.PI / 2;
[backWall, frontWall, leftWall, rightWall, ceiling].forEach(m => { m.receiveShadow = true; });

/* baseboards */
const bbMat = std({ color: 0x12171b, roughness: 0.6 });
box(ROOM.W, 0.1, 0.03, bbMat, 0, 0.05, -ROOM.D / 2 + 0.02);
box(ROOM.W, 0.1, 0.03, bbMat, 0, 0.05, ROOM.D / 2 - 0.02);
box(0.03, 0.1, ROOM.D, bbMat, -ROOM.W / 2 + 0.02, 0.05, 0);
box(0.03, 0.1, ROOM.D, bbMat, ROOM.W / 2 - 0.02, 0.05, 0);

/* rug */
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

/* ════════════ 6 · Window (right wall) with moonlit view ════════════ */
const WIN = { x: ROOM.W / 2 - 0.04, y: 2.45, z: -1.35, w: 2.05, h: 2.5 };
const moonTex = makeTex(512, 640, (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#030614'); sky.addColorStop(0.55, '#0a1526'); sky.addColorStop(0.82, '#16273d'); sky.addColorStop(1, '#1f3247');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  /* stars */
  for (let i = 0; i < 210; i++) {
    const a = Math.random();
    ctx.fillStyle = `rgba(255,255,255,${0.25 + a * 0.75})`;
    const s = a > 0.93 ? 2.4 : 1.15;
    ctx.fillRect(Math.random() * w, Math.random() * h * 0.72, s, s);
  }
  /* moon + halo */
  const halo = ctx.createRadialGradient(368, 138, 12, 368, 138, 150);
  halo.addColorStop(0, 'rgba(235,242,255,.9)'); halo.addColorStop(0.28, 'rgba(200,215,240,.28)'); halo.addColorStop(1, 'rgba(200,215,240,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
  const mg = ctx.createRadialGradient(352, 122, 4, 368, 138, 58);
  mg.addColorStop(0, '#f4f7ff'); mg.addColorStop(0.65, '#ccd4de'); mg.addColorStop(1, '#8d99a8');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(368, 138, 56, 0, Math.PI * 2); ctx.fill();
  [[352, 128, 9], [382, 152, 6], [356, 158, 4.6], [384, 122, 5.2]].forEach(([x, y, r]) => {
    ctx.fillStyle = 'rgba(120,132,150,.55)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  /* skyline silhouette */
  ctx.fillStyle = '#04060c';
  let x = 0;
  while (x < w) {
    const bw = 24 + Math.random() * 54, bh = 40 + Math.random() * 120;
    ctx.fillRect(x, h - bh, bw, bh);
    /* lit windows */
    for (let i = 0; i < bw * bh / 260; i++) {
      if (Math.random() > 0.72) { ctx.fillStyle = 'rgba(255,196,120,.85)'; ctx.fillRect(x + 3 + Math.random() * (bw - 6), h - bh + 5 + Math.random() * (bh - 10), 2.2, 3); ctx.fillStyle = '#04060c'; }
    }
    x += bw + 2;
  }
});
const windowPane = plane(WIN.w, WIN.h, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: moonTex, emissiveIntensity: 1.0, roughness: 0.4 }), WIN.x, WIN.y, WIN.z);
windowPane.rotation.y = -Math.PI / 2;
/* frame + mullions */
const winFrameMat = std({ color: 0x11161a, roughness: 0.5, metalness: 0.35 });
const fx = WIN.x + 0.05;
box(0.09, WIN.h + 0.16, 0.1, winFrameMat, fx, WIN.y, WIN.z - WIN.w / 2 - 0.03);
box(0.09, WIN.h + 0.16, 0.1, winFrameMat, fx, WIN.y, WIN.z + WIN.w / 2 + 0.03);
box(0.09, 0.1, WIN.w + 0.24, winFrameMat, fx, WIN.y + WIN.h / 2 + 0.03, WIN.z);
box(0.09, 0.1, WIN.w + 0.24, winFrameMat, fx, WIN.y - WIN.h / 2 - 0.03, WIN.z);
box(0.06, WIN.h, 0.055, winFrameMat, fx, WIN.y, WIN.z);
box(0.06, 0.055, WIN.w, winFrameMat, fx, WIN.y + 0.15, WIN.z);
/* sill */
box(0.22, 0.06, WIN.w + 0.3, std({ color: 0x1a2126, roughness: 0.7 }), WIN.x - 0.06, WIN.y - WIN.h / 2 - 0.09, WIN.z);

/* ════════════ 7 · Desk & dressing ════════════ */
const deskMat = std({ color: 0x2e2721, roughness: 0.62 });
const deskTopY = 0.845;
box(4.8, 0.09, 1.2, deskMat, 0, 0.8, -4.2);
box(0.09, 0.75, 1.14, deskMat, -2.25, 0.375, -4.2);
box(0.09, 0.75, 1.14, deskMat,  2.25, 0.375, -4.2);
box(4.5, 0.42, 0.05, std({ color: 0x272019, roughness: 0.8 }), 0, 0.45, -4.74);

/* ── monitor (interactable: about) ── */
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

function drawScreen(cursorOn) {
  const W = 1024, H = 600;
  sctx.fillStyle = '#040a08'; sctx.fillRect(0, 0, W, H);
  /* scanlines */
  sctx.fillStyle = 'rgba(150,255,200,.028)';
  for (let y = 0; y < H; y += 4) sctx.fillRect(0, y, W, 1);
  /* vignette */
  const vg = sctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  sctx.fillStyle = vg; sctx.fillRect(0, 0, W, H);
  /* top bar */
  sctx.fillStyle = '#0d1a13'; sctx.fillRect(0, 0, W, 46);
  sctx.fillStyle = '#58c98f'; sctx.font = '500 19px "DM Mono", monospace';
  sctx.fillText('zeyad@workshop', 26, 30);
  sctx.textAlign = 'right';
  sctx.fillStyle = '#3f7d58';
  sctx.fillText(new Date().toLocaleTimeString('en-GB'), W - 26, 30);
  sctx.textAlign = 'left';
  /* body */
  sctx.font = '400 21px "DM Mono", monospace';
  const L = [
    ['#58c98f', '$ whoami'],
    ['#d7f0e0', "Zeyad Yasser — software × embedded systems"],
    ['#58c98f', '$ now'],
    ['#d7f0e0', 'Software & embedded systems @ Zewail City'],
    ['#58c98f', '$ ls ./projects'],
    ['#ffd489', 'CORTEX/   AERO-DELTA/   TODO-CRUD-API/'],
    ['#58c98f', '$ cat status.txt'],
    ['#d7f0e0', 'open to interesting problems — click anywhere to enter'],
  ];
  let y = 92;
  L.forEach(([col, text]) => { sctx.fillStyle = col; sctx.fillText(text, 30, y); y += text.startsWith('$') ? 44 : 40; });
  sctx.fillStyle = '#58c98f';
  sctx.fillText('zeyad@workshop:~$', 30, y + 8);
  if (cursorOn) sctx.fillRect(268, y - 12, 13, 22);
  screenTex.needsUpdate = true;
}
drawScreen(true);

const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 1.35, roughness: 0.35 });
const screenPlane = plane(1.52, 0.86, screenMat, 0, 1.4, 0.033, monGroup);

/* ── keyboard / mouse ── */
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

/* ── mug ── */
const mugMat = std({ color: 0xd9d0bf, roughness: 0.5 });
const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.15, 22), mugMat);
mug.position.set(-1.18, deskTopY + 0.075, -4.25); mug.castShadow = true; scene.add(mug);
const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.062, 22), std({ color: 0x1a100a, roughness: 0.3 }));
mugCoffee.rotation.x = -Math.PI / 2; mugCoffee.position.set(-1.18, deskTopY + 0.151, -4.25); scene.add(mugCoffee);
const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 18), mugMat);
mugHandle.position.set(-1.095, deskTopY + 0.08, -4.25); scene.add(mugHandle);

/* ── desk lamp ── */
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

/* ── notebook & pen ── */
const notebook = box(0.52, 0.028, 0.36, std({ color: 0x31413a, roughness: 0.7 }), 1.08, deskTopY + 0.015, -4.35);
notebook.rotation.y = -0.22;
const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8), std({ color: 0xc7b98a, roughness: 0.35, metalness: 0.6 }));
pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; pen.position.set(1.05, deskTopY + 0.035, -4.28); scene.add(pen);

/* ── plant on the floor ── */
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

/* ════════════ 8 · Project frames (interactable) ════════════ */
const interactables = [];   /* { id, label, meshes:[], highlight, focus:{pos,look} } */

function makePosterTexture(draw) { return makeTex(640, 800, draw); }

const cortexTex = makePosterTexture((ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e2429'); bg.addColorStop(1, '#060d10');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(127,184,164,.14)';
  for (let x = 40; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  /* scan rings */
  ctx.strokeStyle = 'rgba(140,220,190,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(320, 330, 150, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([7, 12]); ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(320, 330, 188, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  /* crosshair ticks */
  ctx.strokeStyle = 'rgba(140,220,190,.75)'; ctx.lineWidth = 2;
  [[320, 142, 320, 176], [320, 484, 320, 518], [132, 330, 166, 330], [474, 330, 508, 330]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
  /* stylized brain */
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
  /* ECG line */
  ctx.strokeStyle = '#57e6b8'; ctx.lineWidth = 2.2; ctx.shadowColor = '#57e6b8'; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.moveTo(88, 596);
  let ex = 88; const base = 596;
  [[30,0],[14,-26],[14,0],[24,0],[12,-66],[12,0],[46,0],[12,-16],[12,0],[40,0]].forEach(([dx, dy]) => { ex += dx; ctx.lineTo(ex, base + dy); });
  ctx.stroke(); ctx.shadowBlur = 0;
  /* type */
  ctx.fillStyle = '#6fe3ac'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillText('FIG. 01 — RESEARCH PROTOTYPE', 44, 66);
  ctx.fillStyle = '#e9f5ee'; ctx.font = '800 68px Manrope, sans-serif';
  ctx.fillText('CORTEX', 44, 736);
  ctx.fillStyle = '#8fd3b4'; ctx.font = '500 14px "DM Mono", monospace';
  ctx.fillText('NEURO-IMAGING · MEDICAL AI', 44, 764);
});

const aeroTex = makePosterTexture((ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#050a18'); bg.addColorStop(0.6, '#0d1728'); bg.addColorStop(1, '#141f30');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 190; i++) { const a = Math.random(); ctx.fillStyle = `rgba(255,255,255,${0.2 + a * 0.7})`; ctx.fillRect(Math.random() * w, Math.random() * h * 0.55, a > 0.93 ? 2.3 : 1.1, a > 0.93 ? 2.3 : 1.1); }
  /* Earth limb glow */
  const earth = ctx.createRadialGradient(-120, 700, 80, -120, 700, 560);
  earth.addColorStop(0, 'rgba(120,170,255,.34)'); earth.addColorStop(1, 'rgba(120,170,255,0)');
  ctx.fillStyle = earth; ctx.fillRect(0, 0, w, h);
  /* Moon body */
  const moonG = ctx.createRadialGradient(300, 700, 60, 320, 760, 430);
  moonG.addColorStop(0, '#d5dcd8'); moonG.addColorStop(0.4, '#8b979b'); moonG.addColorStop(0.78, '#3a454d'); moonG.addColorStop(1, '#171f27');
  ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(320, 850, 400, Math.PI, 0); ctx.fill();
  [[220, 560, 42, 16], [400, 620, 60, 21], [305, 700, 28, 10], [470, 520, 19, 8]].forEach(([x, y, rx, ry]) => {
    ctx.strokeStyle = 'rgba(20,28,34,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.18, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(20,28,34,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 2, rx, ry, -0.18, 0, Math.PI * 2); ctx.fill();
  });
  /* landing ellipse target */
  ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,220,150,.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(348, 520, 46, 13, -0.2, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  /* trajectory */
  ctx.setLineDash([3, 9]); ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(60, 96); ctx.quadraticCurveTo(250, 190, 348, 512); ctx.stroke(); ctx.setLineDash([]);
  /* lander diamond */
  ctx.save(); ctx.translate(352, 500); ctx.rotate(Math.PI / 4);
  ctx.shadowColor = '#ffe9b0'; ctx.shadowBlur = 18; ctx.fillStyle = '#f2ede0'; ctx.fillRect(-9, -9, 18, 18); ctx.restore();
  /* labels */
  ctx.fillStyle = '#ffd489'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillText('89.4° S', 380, 492);
  ctx.fillStyle = '#8fa7c4'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('LUNAR SOUTH POLE', 380, 512);
  ctx.fillStyle = '#9db6d6'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillText('FIG. 02 — NASA SPACE APPS', 44, 66);
  ctx.fillStyle = '#eef2f6'; ctx.font = '800 62px Manrope, sans-serif';
  ctx.fillText('AERO-DELTA', 44, 736);
  ctx.fillStyle = '#a9c3dd'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('LANDING-SITE NAVIGATOR · SOLAR × COMMS', 44, 766);
});

const apiTex = makePosterTexture((ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0d1017'); bg.addColorStop(1, '#070910');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  /* terminal window */
  ctx.fillStyle = '#0a0e14'; ctx.strokeStyle = '#2b3648'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(56, 130, 528, 400, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#141a24'; ctx.beginPath(); ctx.roundRect(56, 130, 528, 46, 12); ctx.fill(); ctx.fillRect(56, 158, 528, 18);
  [[96, '#ff5f57'], [124, '#febc2e'], [152, '#28c840']].forEach(([x, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 153, 7.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#5b6b80'; ctx.font = '500 13px "DM Mono", monospace'; ctx.fillText('todo-api — requests', 190, 158);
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
  /* type */
  ctx.fillStyle = '#8ea7c4'; ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillText('FIG. 03 — BACKEND FUNDAMENTALS', 44, 66);
  ctx.fillStyle = '#e9edf3'; ctx.font = '800 52px Manrope, sans-serif';
  ctx.fillText('TODO CRUD API', 44, 736);
  ctx.fillStyle = '#93a8bd'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('REST · REQUEST / RESPONSE · REPEAT', 44, 766);
});

function addFrame({ id, tex, x, y, z, w, h }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  scene.add(g);
  const frame = box(w + 0.15, h + 0.15, 0.07, std({ color: 0x2c231a, roughness: 0.55 }), 0, 0, 0, g);
  const inner = box(w + 0.03, h + 0.03, 0.075, std({ color: 0x0f0d0b, roughness: 0.4 }), 0, 0, 0.004, g);
  const art = plane(w, h, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.38, roughness: 0.55 }), 0, 0, 0.045, g);
  /* hover glow */
  const glow = plane(w + 0.3, h + 0.3, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0.085, g);
  interactables.push({ id, meshes: [frame, inner, art], highlight: glow.material, focus: null });
  return g;
}
addFrame({ id: 'cortex', tex: cortexTex, x: -2.42, y: 2.98, z: -4.72, w: 1.2, h: 1.5 });
addFrame({ id: 'aero',   tex: aeroTex,   x:  0,    y: 2.98, z: -4.72, w: 1.2, h: 1.5 });
addFrame({ id: 'api',    tex: apiTex,    x:  2.42, y: 2.98, z: -4.72, w: 1.2, h: 1.5 });

/* decorative prints (non-interactive) */
const merakiTex = makeTex(480, 640, (ctx, w, h) => {
  ctx.fillStyle = '#101310'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3d4a41'; ctx.lineWidth = 3; ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.fillStyle = '#9eb8aa'; ctx.font = '800 54px Manrope, sans-serif';
  ctx.fillText('MERAKI', 60, 268); ctx.fillText('STUDIOS', 60, 330);
  ctx.fillStyle = '#5d6f64'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('CREATIVE WORK · EST.', 60, 380);
  ctx.fillText('MAKE THE FIRST VERSION,', 60, 420);
  ctx.fillText('THEN MAKE IT BETTER.', 60, 444);
});
const meraki = plane(0.82, 1.1, std({ map: merakiTex, roughness: 0.8 }), -4.15, 2.75, -4.78);
const fieldTex = makeTex(480, 640, (ctx, w, h) => {
  ctx.fillStyle = '#12100e'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#c8b285'; ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillText('FIELD NOTES', 54, 74); ctx.fillText('001—026', 54, 96);
  ctx.strokeStyle = '#c8b285'; ctx.lineWidth = 1.4; ctx.setLineDash([2, 6]);
  ctx.beginPath(); ctx.moveTo(54, 120); ctx.lineTo(w - 54, 120); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '400 19px "DM Mono", monospace'; ctx.fillStyle = '#e4d6b4';
  ['OBSERVE.', 'BUILD.', 'ITERATE.', '', 'ship the first', 'version.'].forEach((t, i) => ctx.fillText(t, 54, 170 + i * 40));
});
plane(0.82, 1.1, std({ map: fieldTex, roughness: 0.8 }), 4.15, 2.75, -4.78);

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
    const bw = 0.05 + ((i * 37 + seedOffset * 13) % 10) / 220;   /* thickness along z */
    const bh = 0.26 + ((i * 53 + seedOffset * 29) % 10) / 62;
    const depth = 0.21 + ((i * 29 + seedOffset * 7) % 10) / 130;
    const col = bookPalette[(i * 7 + seedOffset * 3) % bookPalette.length];
    const book = box(depth, bh, bw, std({ color: col, roughness: 0.72 }), -5.33, baseY + bh / 2 + 0.028, z + bw / 2, shelfGroup);
    book.rotation.x = 0;
    bookMeshes.push(book);
    z += bw + 0.012;
    i++;
  }
}
bookRow(1.628, 1);
bookRow(2.348, 4);

/* shelf invisible hit-target + highlight */
const shelfHit = plane(2.85, 1.35, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), -5.08, 2.18, -0.9);
shelfHit.rotation.y = Math.PI / 2;
const shelfGlow = plane(2.95, 1.45, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -5.06, 2.18, -0.9);
shelfGlow.rotation.y = Math.PI / 2;
interactables.push({ id: 'shelf', meshes: [shelfHit, ...bookMeshes], highlight: shelfGlow.material, focus: null });

/* neon sign above the shelf */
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
interactables.push({ id: 'letter', meshes: [envelope, envFace], highlight: envGlow.material, focus: null });

/* monitor interactable registration */
const monGlow = plane(1.66, 1.0, new THREE.MeshBasicMaterial({ color: 0x86e0b3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 1.4, 0.055, monGroup);
interactables.push({ id: 'about', meshes: [screenBody, screenPlane], highlight: monGlow.material, focus: null });

/* focus presets per interactable */
const FOCUS = {
  about:  { pos: [0, 1.56, -2.3],   look: [0, 1.38, -4.3] },
  cortex: { pos: [-1.5, 2.72, -1.2], look: [-2.42, 2.95, -4.74] },
  aero:   { pos: [0, 2.7, -1.05],    look: [0, 2.95, -4.74] },
  api:    { pos: [1.5, 2.72, -1.2],  look: [2.42, 2.95, -4.74] },
  letter: { pos: [-0.85, 1.38, -2.15], look: [-1.64, deskTopY, -3.8] },
  shelf:  { pos: [-2.55, 2.02, 0.65], look: [-5.3, 2.1, -0.95] },
};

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

/* ════════════ 12 · Camera rig & interaction ════════════ */
const rig = {
  mode: 'home',               /* home | tween | focus */
  yaw: 0, pitch: 0.04,
  targetYaw: 0, targetPitch: 0.04,
  dragging: false, moved: false,
  lastX: 0, lastY: 0,
  tween: null,
  focusId: null,
  focusPos: new THREE.Vector3(),
  focusQuat: new THREE.Quaternion(),
};
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const hitMeshes = [];
interactables.forEach(it => it.meshes.forEach(m => { m.userData.interactId = it.id; hitMeshes.push(m); }));
const highlightById = {};
interactables.forEach(it => { highlightById[it.id] = it.highlight; });
let hoveredId = null;
const pointerClient = { x: 0, y: 0, inside: false };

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

function flyTo(posArr, lookArr, focusId, onDone) {
  const toPos = new THREE.Vector3(...posArr);
  const look = new THREE.Vector3(...lookArr);
  const m = new THREE.Matrix4().lookAt(toPos, look, new THREE.Vector3(0, 1, 0));
  const toQuat = new THREE.Quaternion().setFromRotationMatrix(m);
  rig.tween = {
    t: 0, dur: REDUCED ? 0.01 : 1.25,
    fromPos: camera.position.clone(), fromQuat: camera.quaternion.clone(),
    toPos, toQuat, focusId, onDone,
  };
  rig.mode = 'tween';
}

canvas.addEventListener('pointerdown', (e) => {
  rig.dragging = true; rig.moved = false;
  rig.lastX = e.clientX; rig.lastY = e.clientY;
  canvas.classList.add('dragging');
  try { canvas.setPointerCapture(e.pointerId); } catch { /* capture unsupported */ }
});
canvas.addEventListener('pointermove', (e) => {
  pointerClient.x = e.clientX; pointerClient.y = e.clientY; pointerClient.inside = true;
  setNdc(e.clientX, e.clientY);
  if (!rig.dragging) return;
  const dx = e.clientX - rig.lastX, dy = e.clientY - rig.lastY;
  if (Math.abs(dx) + Math.abs(dy) > 3) rig.moved = true;
  rig.lastX = e.clientX; rig.lastY = e.clientY;
  if (rig.mode !== 'home') return;
  rig.targetYaw = THREE.MathUtils.clamp(rig.targetYaw - dx * 0.0021, -0.72, 0.72);
  rig.targetPitch = THREE.MathUtils.clamp(rig.targetPitch - dy * 0.0019, -0.42, 0.4);
});
function endDrag(e) {
  rig.dragging = false;
  canvas.classList.remove('dragging');
  try { canvas.releasePointerCapture(e.pointerId); } catch { /* already released */ }
}
canvas.addEventListener('pointerup', (e) => {
  endDrag(e);
  if (rig.moved) return;                       /* it was a drag, not a click */
  if (rig.mode !== 'home' || panel.classList.contains('visible')) return;
  setNdc(e.clientX, e.clientY);
  const id = pickInteractable();
  if (id) { AudioKit.select(); openPanel(id); }
});
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointerleave', () => { hoveredId = null; pointerClient.inside = false; canvas.classList.remove('dragging'); rig.dragging = false; });

/* ════════════ 13 · Panel ════════════ */
let lastFocus = null;
function openPanel(id) {
  const data = PANELS[id]; if (!data) return;
  panelKicker.textContent = data.kicker;
  panelTitle.textContent = data.title;
  panelBody.innerHTML = data.body;
  panelTags.innerHTML = data.tags.map(t => `<span>${t}</span>`).join('');
  panelTags.style.display = data.tags.length ? 'flex' : 'none';
  panelLinks.innerHTML = data.links.map(l =>
    `<a class="btn ${l.primary ? 'btn-primary' : 'btn-ghost'}" href="${l.href}" ${l.href.startsWith('mailto:') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${l.label} <span aria-hidden="true">↗</span></a>`
  ).join('');
  lastFocus = document.activeElement;
  panel.hidden = false; panelBackdrop.hidden = false;
  requestAnimationFrame(() => { panel.classList.add('visible'); panelBackdrop.classList.add('visible'); });
  const fx = FOCUS[id];
  flyTo(fx.pos, fx.look, id);
  hint.classList.add('gone');
  AudioKit.open();
  panelClose.focus();
}
function closePanel(returnHome = true) {
  if (panel.hidden) return;
  panel.classList.remove('visible');
  panelBackdrop.classList.remove('visible');
  AudioKit.close();
  const done = () => { panel.hidden = true; panelBackdrop.hidden = true; };
  window.setTimeout(done, REDUCED ? 0 : 420);
  if (returnHome) flyTo(HOME_POS.toArray(), [0, 1.35, -4.3], null);
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
panelClose.addEventListener('click', () => closePanel(true));
panelBack.addEventListener('click', () => closePanel(true));
panelBackdrop.addEventListener('click', () => closePanel(true));
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(true); });

/* ════════════ 14 · HUD & start overlay ════════════ */
soundToggle.addEventListener('click', () => {
  const muted = AudioKit.toggle();
  soundToggle.setAttribute('aria-pressed', String(!muted));
  soundLabel.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
  if (!muted) AudioKit.select();
});

let cursorBlink = true;
window.setInterval(() => { cursorBlink = !cursorBlink; drawScreen(cursorBlink); }, 530);
window.setInterval(() => drawScreen(cursorBlink), 1000);

enterBtn.addEventListener('click', () => {
  AudioKit.unlock();
  AudioKit.open();
  startOverlay.classList.add('hidden');
  document.body.classList.add('room-entered');
});

/* ════════════ 15 · Main loop ════════════ */
const homeEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let lastFrame = performance.now();
let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  elapsed += dt;
  const t = elapsed;

  /* camera */
  if (rig.mode === 'tween' && rig.tween) {
    const tw = rig.tween;
    tw.t += dt / tw.dur;
    const k = easeInOutCubic(Math.min(tw.t, 1));
    camera.position.lerpVectors(tw.fromPos, tw.toPos, k);
    camera.quaternion.slerpQuaternions(tw.fromQuat, tw.toQuat, k);
    if (tw.t >= 1) {
      rig.mode = tw.focusId ? 'focus' : 'home';
      if (tw.focusId) {
        rig.focusPos.copy(tw.toPos);
        rig.focusQuat.copy(tw.toQuat);
        rig.focusId = tw.focusId;
      } else {
        rig.focusId = null;
        rig.targetYaw = 0; rig.targetPitch = 0.04; rig.yaw = 0; rig.pitch = 0.04;
      }
      rig.tween = null;
    }
  } else if (rig.mode === 'home') {
    rig.yaw += (rig.targetYaw - rig.yaw) * 0.07;
    rig.pitch += (rig.targetPitch - rig.pitch) * 0.07;
    homeEuler.set(rig.pitch, rig.yaw, 0);
    camera.quaternion.setFromEuler(homeEuler);
    const bob = REDUCED ? 0 : Math.sin(t * 0.75) * 0.022;
    camera.position.set(HOME_POS.x, HOME_POS.y + bob, HOME_POS.z);
  } else if (rig.mode === 'focus') {
    if (!REDUCED) {
      camera.position.set(
        rig.focusPos.x + Math.sin(t * 0.6) * 0.014,
        rig.focusPos.y + Math.cos(t * 0.8) * 0.012,
        rig.focusPos.z
      );
    } else camera.position.copy(rig.focusPos);
    camera.quaternion.copy(rig.focusQuat);
  }

  /* hover picking */
  if (rig.mode === 'home' && !panel.classList.contains('visible') && pointerClient.inside) {
    const id = pickInteractable();
    if (id !== hoveredId) {
      hoveredId = id;
      if (id) {
        AudioKit.hover();
        canvas.classList.add('hovering');
        tooltip.textContent = PANELS[id].label;
        tooltip.classList.add('show');
      } else {
        canvas.classList.remove('hovering');
        tooltip.classList.remove('show');
      }
    }
    if (hoveredId) {
      tooltip.style.left = (pointerClient.x + 16) + 'px';
      tooltip.style.top = (pointerClient.y - 34) + 'px';
    }
  } else if (hoveredId) {
    hoveredId = null;
    canvas.classList.remove('hovering');
    tooltip.classList.remove('show');
  }

  /* highlight glow lerp */
  for (const it of interactables) {
    const m = highlightById[it.id];
    const target = hoveredId === it.id ? 0.22 : 0.0;
    m.opacity += (target - m.opacity) * 0.18;
  }

  /* ambience */
  if (!REDUCED) {
    const pos = dust.geometry.attributes.position;
    for (let i = 0; i < DUST; i++) {
      let y = pos.getY(i) - 0.0016;
      if (y < 0.15) y = 3.95;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    monitorLight.intensity = 5.5 + Math.sin(t * 6.7) * 0.35 + Math.sin(t * 17.3) * 0.18;
    pendantLight.intensity = 15 + Math.sin(t * 1.1) * 0.6;
  }

  renderer.render(scene, camera);
}
animate();

/* ════════════ 16 · Resize & ready ════════════ */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.__roomReady = true;
enterBtn.disabled = false;
enterLabel.textContent = 'STEP INSIDE';
