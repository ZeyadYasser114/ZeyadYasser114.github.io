(() => {
  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile navigation
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menuBtn.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('open', !open);
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Keyboard shortcuts: 1-3 jump to projects, R resets orbit
  let resetOrbitFn = null;
  document.addEventListener('keydown', (e) => {
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '1') document.querySelector('#cortex')?.scrollIntoView({ behavior: 'smooth' });
    if (e.key === '2') document.querySelector('#aero')?.scrollIntoView({ behavior: 'smooth' });
    if (e.key === '3') document.querySelector('#api')?.scrollIntoView({ behavior: 'smooth' });
    if ((e.key === 'r' || e.key === 'R') && resetOrbitFn) resetOrbitFn();
  });

  // ---------------------------------------------------------------------------
  // 1. HERO: INTERACTIVE ORBITAL PHYSICS CANVAS
  // ---------------------------------------------------------------------------
  function initOrbitCanvas() {
    const canvas = document.getElementById('orbit-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const hudBodies = document.getElementById('hud-bodies');
    const hudCursor = document.getElementById('hud-cursor');
    const btnGravity = document.getElementById('btn-gravity');
    const btnReset = document.getElementById('btn-reset-orbit');

    let w = 0;
    let h = 0;
    let dpr = 1;
    let gravityOn = true;
    const pointer = { x: 0, y: 0, active: false };
    let bodies = [];
    const palette = ['#e5a94c', '#56d4c8', '#9ad96e', '#d6d4cd', '#9aa6b2'];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function center() {
      return { x: w * 0.62, y: h * 0.48 };
    }

    function spawnBody(x, y, customSpeed) {
      const c = center();
      const dx = x - c.x;
      const dy = y - c.y;
      const dist = Math.max(40, Math.hypot(dx, dy));
      const speed = customSpeed || Math.sqrt(3600 / dist) * (0.9 + Math.random() * 0.25);
      const tx = -dy / dist;
      const ty = dx / dist;
      bodies.push({
        x,
        y,
        vx: tx * speed,
        vy: ty * speed,
        r: 2.2 + Math.random() * 2.2,
        color: palette[bodies.length % palette.length],
        trail: []
      });
      if (bodies.length > 26) bodies.shift();
      updateHud();
    }

    function reset() {
      bodies = [];
      const c = center();
      const radii = [86, 130, 178, 224, 276, 330];
      radii.forEach((rad, idx) => {
        const angle = (idx / radii.length) * Math.PI * 2 + 0.4;
        spawnBody(c.x + Math.cos(angle) * rad, c.y + Math.sin(angle) * rad);
      });
      updateHud();
    }

    function updateHud() {
      if (hudBodies) hudBodies.textContent = `BODIES: ${String(bodies.length).padStart(2, '0')}`;
    }

    resetOrbitFn = reset;
    resize();
    reset();
    window.addEventListener('resize', () => {
      resize();
      reset();
    });

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      if (hudCursor) {
        hudCursor.textContent = `X:${String(Math.round(pointer.x)).padStart(3, '0')} Y:${String(Math.round(pointer.y)).padStart(3, '0')}`;
      }
    });
    canvas.addEventListener('pointerleave', () => { pointer.active = false; });
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      spawnBody(e.clientX - rect.left, e.clientY - rect.top);
    });

    btnGravity?.addEventListener('click', () => {
      gravityOn = !gravityOn;
      btnGravity.setAttribute('aria-pressed', String(gravityOn));
      btnGravity.textContent = `Gravity: ${gravityOn ? 'On' : 'Off'}`;
    });
    btnReset?.addEventListener('click', reset);

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const c = center();

      // Subtle reference rings
      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 1;
      [90, 180, 270, 360].forEach((r) => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshair axes
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.beginPath();
      ctx.moveTo(c.x, 0);
      ctx.lineTo(c.x, h);
      ctx.moveTo(0, c.y);
      ctx.lineTo(w, c.y);
      ctx.stroke();

      // Central mass
      ctx.fillStyle = '#eeede8';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(238,237,232,0.22)';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Pointer gravity marker
      if (pointer.active) {
        ctx.strokeStyle = 'rgba(229,169,76,0.28)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      bodies.forEach((b) => {
        if (!prefersReduced) {
          if (gravityOn) {
            const dx = c.x - b.x;
            const dy = c.y - b.y;
            const d2 = Math.max(900, dx * dx + dy * dy);
            const force = 3600 / d2;
            const dist = Math.sqrt(d2);
            b.vx += (dx / dist) * force * 0.6;
            b.vy += (dy / dist) * force * 0.6;

            if (pointer.active) {
              const px = pointer.x - b.x;
              const py = pointer.y - b.y;
              const pd2 = Math.max(1200, px * px + py * py);
              if (pd2 < 48000) {
                const pf = 900 / pd2;
                const pd = Math.sqrt(pd2);
                b.vx += (px / pd) * pf;
                b.vy += (py / pd) * pf;
              }
            }
          }
          b.x += b.vx;
          b.y += b.vy;
        }

        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 38) b.trail.shift();

        if (b.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(b.trail[0].x, b.trail[0].y);
          for (let i = 1; i < b.trail.length; i++) ctx.lineTo(b.trail[i].x, b.trail[i].y);
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = 0.3;
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!prefersReduced) requestAnimationFrame(draw);
    }
    draw();
  }

  // ---------------------------------------------------------------------------
  // 2. CORTEX: INTERACTIVE AXIAL PHANTOM SLICE VIEWER
  // ---------------------------------------------------------------------------
  function initMriViewer() {
    const canvas = document.getElementById('mri-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const sliceInput = document.getElementById('mri-slice');
    const contrastInput = document.getElementById('mri-contrast');
    const gridBtn = document.getElementById('mri-grid-btn');
    const roiBtn = document.getElementById('mri-roi-btn');
    const readout = document.getElementById('mri-readout');
    const pixelEl = document.getElementById('mri-pixel');

    let showGrid = true;
    let showRoi = true;
    let lastHover = null;

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const slice = Number(sliceInput.value);
      const contrast = Number(contrastInput.value) / 100;
      const normZ = (slice - 14.5) / 13.5; // -1 to 1
      const scale = Math.max(0.45, Math.sqrt(Math.max(0, 1 - normZ * normZ * 0.72)));

      if (readout) {
        const zMm = ((slice - 14) * 3.5).toFixed(1);
        readout.textContent = `SLICE ${String(slice).padStart(2, '0')}/28 · Z: ${zMm >= 0 ? '+' : ''}${zMm}mm`;
      }

      ctx.fillStyle = '#040709';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;

      // Outer skull ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      const skullGrad = ctx.createRadialGradient(0, 0, 70, 0, 0, 128);
      skullGrad.addColorStop(0, `rgba(110, 130, 136, ${0.2 * contrast})`);
      skullGrad.addColorStop(0.84, `rgba(180, 210, 214, ${0.55 * contrast})`);
      skullGrad.addColorStop(0.92, `rgba(40, 52, 56, ${0.35 * contrast})`);
      skullGrad.addColorStop(1, 'rgba(4, 7, 9, 0)');
      ctx.fillStyle = skullGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 114, 132, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brain hemispheres
      const tissue = Math.min(255, Math.round(135 * contrast));
      const darkSulci = Math.min(255, Math.round(35 * contrast));
      ctx.fillStyle = `rgb(${darkSulci}, ${Math.round(darkSulci * 1.15)}, ${Math.round(darkSulci * 1.2)})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, 98, 116, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cortex lobes
      ctx.fillStyle = `rgba(${tissue}, ${Math.round(tissue * 1.08)}, ${Math.round(tissue * 1.1)}, 0.85)`;
      ctx.beginPath();
      ctx.ellipse(-28, 0, 52, 98, -0.06, 0, Math.PI * 2);
      ctx.ellipse(28, 0, 52, 98, 0.06, 0, Math.PI * 2);
      ctx.fill();

      // Ventricles (appear clearest in mid slices)
      const ventAlpha = Math.max(0, 1 - Math.abs(normZ) * 1.5);
      if (ventAlpha > 0.05) {
        ctx.fillStyle = `rgba(10, 16, 20, ${ventAlpha * 0.92})`;
        ctx.beginPath();
        ctx.ellipse(-14, -6, 10, 26, 0.25, 0, Math.PI * 2);
        ctx.ellipse(14, -6, 10, 26, -0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Simulated focal region on upper-mid slices
      const focalStrength = Math.max(0, 1 - Math.abs(slice - 17) / 6.5);
      if (focalStrength > 0.05) {
        const fg = ctx.createRadialGradient(34, -22, 2, 34, -22, 22);
        fg.addColorStop(0, `rgba(86, 212, 200, ${0.85 * focalStrength})`);
        fg.addColorStop(0.55, `rgba(86, 212, 200, ${0.28 * focalStrength})`);
        fg.addColorStop(1, 'rgba(86, 212, 200, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(34, -22, 22, 0, Math.PI * 2);
        ctx.fill();

        if (showRoi) {
          ctx.strokeStyle = `rgba(86, 212, 200, ${Math.min(1, focalStrength + 0.25)})`;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(12, -44, 44, 44);
          ctx.setLineDash([]);
        }
      }

      // Longitudinal fissure
      ctx.strokeStyle = 'rgba(8, 13, 17, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -110);
      ctx.lineTo(0, 110);
      ctx.stroke();

      ctx.restore();

      // Optional grid overlay
      if (showGrid) {
        ctx.strokeStyle = 'rgba(86, 212, 200, 0.09)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 48) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += 45) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
      }

      if (lastHover) {
        ctx.strokeStyle = 'rgba(86, 212, 200, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lastHover.x, 0); ctx.lineTo(lastHover.x, h);
        ctx.moveTo(0, lastHover.y); ctx.lineTo(w, lastHover.y);
        ctx.stroke();
      }
    }

    sliceInput.addEventListener('input', render);
    contrastInput.addEventListener('input', render);
    gridBtn.addEventListener('click', () => {
      showGrid = !showGrid;
      gridBtn.classList.toggle('active', showGrid);
      gridBtn.setAttribute('aria-pressed', String(showGrid));
      render();
    });
    roiBtn.addEventListener('click', () => {
      showRoi = !showRoi;
      roiBtn.classList.toggle('active', showRoi);
      roiBtn.setAttribute('aria-pressed', String(showRoi));
      render();
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
      const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
      lastHover = { x, y };
      const px = ctx.getImageData(Math.min(canvas.width - 1, Math.max(0, x)), Math.min(canvas.height - 1, Math.max(0, y)), 1, 1).data;
      const lum = Math.round(0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]);
      if (pixelEl) pixelEl.textContent = `X:${x} Y:${y} · INTENSITY:${String(lum).padStart(3, '0')}`;
      render();
    });
    canvas.addEventListener('pointerleave', () => {
      lastHover = null;
      if (pixelEl) pixelEl.textContent = 'Hover to inspect pixel intensity';
      render();
    });

    render();
  }

  // ---------------------------------------------------------------------------
  // 3. AERO-DELTA: LUNAR SOUTH POLE ILLUMINATION SIMULATOR
  // ---------------------------------------------------------------------------
  function initLunarSim() {
    const canvas = document.getElementById('lunar-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const sunInput = document.getElementById('lunar-sun');
    const readout = document.getElementById('lunar-readout');
    const siteInfo = document.getElementById('lunar-site-info');
    const autoBtn = document.getElementById('lunar-auto-btn');
    const siteBtns = [...document.querySelectorAll('.site-btn')];

    const sites = [
      { name: 'SITE A — RIM RIDGE', x: 185, y: 120, peakAz: 45, earthOffset: 0.78 },
      { name: 'SITE B — CRATER WALL', x: 300, y: 190, peakAz: 165, earthOffset: 0.62 },
      { name: 'SITE C — BASIN FLOOR', x: 225, y: 248, peakAz: 275, earthOffset: 0.34 }
    ];
    let selectedSite = 0;
    let autoOrbit = false;

    const craters = [
      { x: 240, y: 180, r: 92 },
      { x: 155, y: 215, r: 38 },
      { x: 325, y: 125, r: 32 },
      { x: 255, y: 95, r: 22 }
    ];

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const azDeg = Number(sunInput.value);
      const az = (azDeg * Math.PI) / 180;
      const sx = Math.cos(az);
      const sy = Math.sin(az);

      if (readout) readout.textContent = `SUN AZ: ${String(Math.round(azDeg)).padStart(3, '0')}°`;

      ctx.fillStyle = '#090908';
      ctx.fillRect(0, 0, w, h);

      // Polar coordinate rings
      ctx.strokeStyle = 'rgba(229,169,76,0.1)';
      ctx.lineWidth = 1;
      [60, 120, 175].forEach((r) => {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Craters with directional shadows
      craters.forEach((cr) => {
        const g = ctx.createLinearGradient(
          cr.x - sx * cr.r,
          cr.y - sy * cr.r,
          cr.x + sx * cr.r,
          cr.y + sy * cr.r
        );
        g.addColorStop(0, '#040404');
        g.addColorStop(0.55, '#191714');
        g.addColorStop(1, '#3d3324');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(229, 169, 76, 0.25)';
        ctx.beginPath();
        ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Sun direction ray indicator
      ctx.strokeStyle = 'rgba(229, 169, 76, 0.5)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(w / 2 + sx * 165, h / 2 + sy * 165);
      ctx.lineTo(w / 2 + sx * 115, h / 2 + sy * 115);
      ctx.stroke();
      ctx.setLineDash([]);

      // Sites
      sites.forEach((s, i) => {
        const isSel = i === selectedSite;
        ctx.fillStyle = isSel ? '#e5a94c' : '#8b919a';
        ctx.beginPath();
        ctx.arc(s.x, s.y, isSel ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        if (isSel) {
          ctx.strokeStyle = 'rgba(229, 169, 76, 0.55)';
          ctx.beginPath();
          ctx.arc(s.x, s.y, 13, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = isSel ? '#eeede8' : '#7b8088';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`S${i + 1}`, s.x + 10, s.y + 4);
      });

      // Update site telemetry
      const s = sites[selectedSite];
      const delta = ((azDeg - s.peakAz) * Math.PI) / 180;
      const illum = Math.max(8, Math.min(98, Math.round((Math.cos(delta) * 0.5 + 0.5) * 90 + 8)));
      const earthLos = s.earthOffset + Math.sin(az * 0.5) * 0.15 > 0.5 ? 'CLEAR' : 'OCCLUDED';
      if (siteInfo) {
        siteInfo.innerHTML = `<strong>${s.name}</strong><span>ILLUMINATION: ${illum}%</span><span>EARTH LOS: ${earthLos}</span>`;
      }
    }

    function selectSite(idx) {
      selectedSite = idx;
      siteBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
      render();
    }

    siteBtns.forEach((b) => b.addEventListener('click', () => selectSite(Number(b.dataset.site))));
    sunInput.addEventListener('input', render);
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      let best = 0;
      let bestD = Infinity;
      sites.forEach((s, i) => {
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (bestD < 50) selectSite(best);
    });

    autoBtn.addEventListener('click', () => {
      autoOrbit = !autoOrbit;
      autoBtn.classList.toggle('active', autoOrbit);
      autoBtn.setAttribute('aria-pressed', String(autoOrbit));
      if (autoOrbit) step();
    });

    function step() {
      if (!autoOrbit) return;
      sunInput.value = (Number(sunInput.value) + 0.8) % 360;
      render();
      requestAnimationFrame(step);
    }

    render();
  }

  // ---------------------------------------------------------------------------
  // 4. ToDo CRUD API: LIVE IN-BROWSER SANDBOX
  // ---------------------------------------------------------------------------
  function initApiSandbox() {
    const methodEl = document.getElementById('api-method');
    const pathEl = document.getElementById('api-path');
    const sendBtn = document.getElementById('api-send');
    const payloadRow = document.getElementById('api-payload-row');
    const idEl = document.getElementById('api-id');
    const titleEl = document.getElementById('api-title');
    const outputEl = document.getElementById('api-output');
    const storeEl = document.getElementById('api-store-list');
    const statusPill = document.getElementById('api-status-pill');
    const latencyEl = document.getElementById('api-latency');
    const countEl = document.getElementById('api-count');
    if (!methodEl || !sendBtn) return;

    let nextId = 4;
    let todos = [
      { id: 1, title: 'Verify REST routes', done: true },
      { id: 2, title: 'Review lunar azimuth math', done: false },
      { id: 3, title: 'Test CORTEX preprocessing', done: false }
    ];

    function syncForm() {
      const m = methodEl.value;
      pathEl.value = m === 'PUT' || m === 'DELETE' ? '/api/todos/:id' : '/api/todos';
      payloadRow.hidden = m === 'GET';
      idEl.hidden = m === 'POST';
      titleEl.hidden = m === 'DELETE';
    }

    function renderStore() {
      countEl.textContent = `${todos.length} item${todos.length === 1 ? '' : 's'}`;
      storeEl.innerHTML = todos.length
        ? todos.map((t) => `<li><span class="id">#${t.id}</span><span>${t.title.replace(/</g, '&lt;')}</span></li>`).join('')
        : '<li><span>Store is empty</span></li>';
    }

    function respond(code, label, body, isErr = false) {
      statusPill.textContent = `${code} ${label}`;
      statusPill.className = `status-pill ${isErr ? 'err' : 'ok'}`;
      latencyEl.textContent = `${Math.floor(Math.random() * 9) + 2} ms`;
      outputEl.textContent = JSON.stringify(body, null, 2);
      renderStore();
    }

    sendBtn.addEventListener('click', () => {
      const m = methodEl.value;
      const id = Number(idEl.value);
      const title = titleEl.value.trim();

      if (m === 'GET') {
        respond(200, 'OK', { count: todos.length, data: todos });
      } else if (m === 'POST') {
        if (!title) return respond(400, 'BAD REQUEST', { error: 'title is required' }, true);
        const item = { id: nextId++, title, done: false };
        todos.push(item);
        titleEl.value = '';
        respond(201, 'CREATED', item);
      } else if (m === 'PUT') {
        const target = todos.find((t) => t.id === id);
        if (!target) return respond(404, 'NOT FOUND', { error: `todo ${id} not found` }, true);
        if (title) target.title = title;
        else target.done = !target.done;
        titleEl.value = '';
        respond(200, 'OK', target);
      } else if (m === 'DELETE') {
        const idx = todos.findIndex((t) => t.id === id);
        if (idx === -1) return respond(404, 'NOT FOUND', { error: `todo ${id} not found` }, true);
        const [removed] = todos.splice(idx, 1);
        respond(200, 'OK', { deleted: removed.id });
      }
    });

    methodEl.addEventListener('change', syncForm);
    syncForm();
    respond(200, 'OK', { count: todos.length, data: todos });
  }

  // Interactive toolbox chips
  const chips = document.querySelectorAll('.skill-chip');
  const toolNote = document.getElementById('tool-note');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      if (toolNote) toolNote.textContent = chip.dataset.note;
    });
  });

  // One-click copy email
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = orig; }, 1600);
      } catch {
        copyBtn.textContent = copyBtn.dataset.email;
      }
    });
  }

  initOrbitCanvas();
  initMriViewer();
  initLunarSim();
  initApiSandbox();
})();
