"use strict";

document.getElementById("year").textContent = new Date().getFullYear();

// Full-bleed interactive 3D lattice sphere (drag to rotate, scroll-aware, zero deps).
(() => {
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  const toggle = document.getElementById("motion-toggle");
  const hud = document.getElementById("hud-rot");
  const hero = document.querySelector(".hero");
  if (!ctx) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  let width = 0;
  let height = 0;
  let radius = 0;
  let nodes = [];
  let edges = [];
  let pulses = [];
  let frame = 0;
  let last = 0;
  let spawn = 0;

  let yaw = 0.3;
  let pitch = -0.12;
  let vx = 0;
  let vy = 0;
  let dragging = false;
  let dragX = 0;
  let dragY = 0;

  let seed = 114;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function build() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    radius = Math.min(width < 760 ? width * 0.56 : width * 0.32, height * 0.44);
    seed = 114;
    nodes = [];
    edges = [];
    pulses = [];

    const count = width < 760 ? 90 : 150;
    for (let i = 0; i < count; i++) {
      const y = 1 - (2 * (i + 0.5)) / count;
      const angle = i * Math.PI * (3 - Math.sqrt(5));
      const r = Math.sqrt(1 - y * y);
      const shell = 0.78 + rand() * 0.24;
      nodes.push({
        x: Math.cos(angle) * r * shell,
        y: y * shell,
        z: Math.sin(angle) * r * shell,
        size: 1.1 + rand() * 1.3,
        energy: 0,
      });
    }

    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) }))
        .filter((n) => n.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 4)
        .forEach(({ j }) => {
          if (!edges.some((e) => e.a === j && e.b === i)) {
            edges.push({ a: i, b: j });
          }
        });
    });

    draw(0);
  }

  function project(p) {
    const x = p.x * Math.cos(yaw) + p.z * Math.sin(yaw);
    const z = -p.x * Math.sin(yaw) + p.z * Math.cos(yaw);
    const y = p.y * Math.cos(pitch) - z * Math.sin(pitch);
    const depth = p.y * Math.sin(pitch) + z * Math.cos(pitch);
    const scale = 3.4 / (3.4 - depth);
    const cx = width < 760 ? width * 0.78 : width * 0.76;
    const cy = height * 0.48;
    return { x: cx + x * radius * scale, y: cy + y * radius * scale, depth, scale };
  }

  function fire(idx) {
    if (!edges[idx] || pulses.length >= 16) return;
    pulses.push({ edge: edges[idx], t: 0, speed: 0.45 + Math.random() * 0.3 });
    nodes[edges[idx].a].energy = 1;
  }

  function draw(dt) {
    ctx.clearRect(0, 0, width, height);

    // Fade canvas smoothly as user scrolls past the hero.
    const fade = clamp(1 - scrollY / (height * 1.15), 0.14, 1);
    const proj = nodes.map(project);

    for (let i = 0; i < nodes.length; i++) {
      nodes[i].energy = Math.max(0, nodes[i].energy - dt * 0.9);
    }

    // Subtle monochrome silver-ice wireframe.
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const a = proj[e.a];
      const b = proj[e.b];
      const d = (a.depth + b.depth + 2) / 4;
      const energy = Math.max(nodes[e.a].energy, nodes[e.b].energy);
      ctx.strokeStyle = `rgba(210, 218, 232, ${(0.035 + d * 0.11 + energy * 0.16) * fade})`;
      ctx.lineWidth = 0.5 + d * 0.45;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    pulses = pulses.filter((pulse) => {
      pulse.t += dt * pulse.speed;
      if (pulse.t >= 1) {
        nodes[pulse.edge.b].energy = 0.9;
        return false;
      }
      const a = nodes[pulse.edge.a];
      const b = nodes[pulse.edge.b];
      const p = project({
        x: a.x + (b.x - a.x) * pulse.t,
        y: a.y + (b.y - a.y) * pulse.t,
        z: a.z + (b.z - a.z) * pulse.t,
      });
      ctx.fillStyle = `rgba(238, 242, 248, ${(0.65 + p.depth * 0.2) * fade})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.45 * p.scale, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });

    for (let i = 0; i < proj.length; i++) {
      const p = proj[i];
      const n = nodes[i];
      const alpha = (0.2 + (p.depth + 1) * 0.2 + n.energy * 0.35) * fade;
      ctx.fillStyle = `rgba(220, 226, 236, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (n.size + n.energy * 0.8) * p.scale, 0, Math.PI * 2);
      ctx.fill();
    }

    if (hud) {
      const az = ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
      const el = Math.round((pitch * 180) / Math.PI);
      hud.textContent = `AZ ${String(az).padStart(3, "0")}° · EL ${el >= 0 ? "+" : ""}${el}°`;
    }
  }

  function tick(time) {
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
    last = time;
    if (!dragging) {
      yaw += (vy + 0.055) * dt;
      pitch = clamp(pitch + vx * dt, -1.1, 1.1);
      vx *= Math.exp(-dt * 4);
      vy *= Math.exp(-dt * 4);
    }
    spawn += dt;
    if (spawn > 0.48) {
      fire(Math.floor(Math.random() * edges.length));
      spawn = 0;
    }
    draw(dt);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    toggle.textContent = paused ? "▷" : "Ⅱ";
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute(
      "aria-label",
      paused ? "Play background animation" : "Pause background animation",
    );
    if (!paused && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }

  toggle.addEventListener("click", () => {
    paused = !paused;
    sync();
  });

  reduced.addEventListener("change", (e) => {
    paused = e.matches;
    sync();
  });

  document.addEventListener("visibilitychange", sync);
  addEventListener("scroll", () => { if (paused) draw(0); }, { passive: true });

  // Drag anywhere in the hero (outside links/buttons) to rotate the lattice.
  hero?.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    dragging = true;
    dragX = e.clientX;
    dragY = e.clientY;
    vx = vy = 0;
    hero.classList.add("is-dragging");
  });
  addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragX;
    const dy = e.clientY - dragY;
    yaw += dx * 0.006;
    pitch = clamp(pitch + dy * 0.005, -1.1, 1.1);
    vy = clamp(dx * 0.08, -1.2, 1.2);
    vx = clamp(dy * 0.06, -0.9, 0.9);
    dragX = e.clientX;
    dragY = e.clientY;
    if (paused) draw(0);
  });
  const endDrag = () => {
    dragging = false;
    hero?.classList.remove("is-dragging");
  };
  addEventListener("pointerup", endDrag);
  addEventListener("pointercancel", endDrag);

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      build();
      sync();
    }, 150);
  });

  build();
  sync();
})();

// Scroll reveal
(() => {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 },
  );
  items.forEach((el) => obs.observe(el));
})();

// Copy email
(() => {
  const btn = document.getElementById("copy-email");
  if (!btn) return;
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.email);
      btn.textContent = "Copied";
    } catch {
      btn.textContent = btn.dataset.email;
    }
    setTimeout(() => { btn.textContent = label; }, 1600);
  });
})();
