"use strict";

document.getElementById("year").textContent = new Date().getFullYear();

// A lightweight neural graph: impulses travel along synapses and excite adjacent nodes.
(() => {
  const canvas = document.getElementById("network");
  const ctx = canvas.getContext("2d");
  const toggle = document.getElementById("motion-toggle");
  if (!ctx) {
    toggle.hidden = true;
    return;
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches;
  let width = 0,
    height = 0,
    nodes = [],
    edges = [],
    impulses = [];
  let frame = 0,
    last = 0,
    clock = 0,
    spawnClock = 0;
  let pointer = { x: -1000, y: -1000 };
  // Seeded randomness keeps the composition stable on resize.
  let seed = 114;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  function resize() {
    const rect = document.querySelector(".hero").getBoundingClientRect();
    width = window.innerWidth;
    height = rect.height + document.querySelector(".header").offsetHeight + 80;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    seed = 114;
    nodes = [];
    edges = [];
    impulses = [];
    const mobile = width < 760;
    const count = mobile ? 52 : 95;
    // The graph is concentrated on the right, leaving the text comfortably legible.
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random());
      const x =
        width * (mobile ? 0.88 : 0.78) +
        Math.cos(angle) * radius * width * (mobile ? 0.65 : 0.34);
      const y = height * 0.47 + Math.sin(angle) * radius * height * 0.49;
      nodes.push({
        x,
        y,
        baseX: x,
        baseY: y,
        phase: random() * 6.28,
        size: random() * 1.8 + 0.7,
        energy: 0,
      });
    }
    const reach = mobile ? 128 : Math.min(180, width * 0.14);
    nodes.forEach((node, i) => {
      const neighbors = nodes
        .map((other, j) => ({
          j,
          distance: Math.hypot(node.x - other.x, node.y - other.y),
        }))
        .filter((n) => n.j !== i && n.distance < reach)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3);
      neighbors.forEach(({ j }) => {
        if (
          !edges.some(
            (e) => (e.a === i && e.b === j) || (e.a === j && e.b === i),
          )
        )
          edges.push({ a: i, b: j });
      });
    });
    draw(0);
  }

  function fire(index) {
    const edge = edges[index];
    if (!edge || impulses.length > 32) return;
    nodes[edge.a].energy = 1;
    impulses.push({ edge, progress: 0, speed: 0.3 + Math.random() * 0.45 });
  }

  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    const mobile = width < 760;
    nodes.forEach((node) => {
      node.x = node.baseX + Math.sin(clock * 0.15 + node.phase) * 7;
      node.y = node.baseY + Math.cos(clock * 0.12 + node.phase) * 7;
      node.energy = Math.max(0, node.energy - dt * 0.7);
      if (Math.hypot(node.x - pointer.x, node.y - pointer.y) < 100)
        node.energy = Math.max(node.energy, 0.65);
    });
    edges.forEach((edge) => {
      const a = nodes[edge.a],
        b = nodes[edge.b];
      const excitation = Math.max(a.energy, b.energy);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(174,164,214,${(mobile ? 0.09 : 0.15) + excitation * 0.15})`;
      ctx.lineWidth = 0.65;
      ctx.stroke();
    });
    impulses = impulses.filter((impulse) => {
      impulse.progress += dt * impulse.speed;
      if (impulse.progress >= 1) {
        nodes[impulse.edge.b].energy = 1;
        return false;
      }
      const a = nodes[impulse.edge.a],
        b = nodes[impulse.edge.b],
        p = impulse.progress;
      const x = a.x + (b.x - a.x) * p,
        y = a.y + (b.y - a.y) * p;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
      glow.addColorStop(0, "rgba(235,229,250,.5)");
      glow.addColorStop(1, "rgba(235,229,250,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#eee9f8";
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });
    nodes.forEach((node) => {
      const opacity = (mobile ? 0.2 : 0.35) + node.energy * 0.6;
      const glow = ctx.createRadialGradient(
        node.x,
        node.y,
        0,
        node.x,
        node.y,
        12 + node.energy * 10,
      );
      glow.addColorStop(0, `rgba(183,169,222,${opacity * 0.3})`);
      glow.addColorStop(1, "rgba(183,169,222,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 12 + node.energy * 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(209,198,235,${opacity})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.size + node.energy, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  function tick(time) {
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
    last = time;
    clock += dt;
    spawnClock += dt;
    if (spawnClock > 0.38) {
      fire(Math.floor(Math.random() * edges.length));
      spawnClock = 0;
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
      paused ? "Play neural animation" : "Pause neural animation",
    );
    if (!paused && !document.hidden && window.scrollY < height)
      frame = requestAnimationFrame(tick);
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  reducedMotion.addEventListener("change", (event) => {
    paused = event.matches;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  let inView = true;
  window.addEventListener(
    "scroll",
    () => {
      const visible = window.scrollY < height;
      if (visible !== inView) {
        inView = visible;
        sync();
      }
    },
    { passive: true },
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!paused)
        pointer = { x: event.clientX, y: event.clientY + window.scrollY };
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    pointer = { x: -1000, y: -1000 };
  });
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      sync();
    }, 150);
  });
  resize();
  sync();
})();

// A tiny signature detail: hover, keyboard focus, or tap to reveal.
(() => {
  const button = document.querySelector(".human-button");
  const signature = document.querySelector(".human-signature");
  if (!button || !signature) return;
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
  });
  document.addEventListener("click", (event) => {
    if (!signature.contains(event.target))
      button.setAttribute("aria-expanded", "false");
  });
  signature.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      button.setAttribute("aria-expanded", "false");
      signature.classList.add("detail-dismissed");
    }
  });
  signature.addEventListener("pointerleave", () =>
    signature.classList.remove("detail-dismissed"),
  );
  signature.addEventListener("focusout", () => {
    button.setAttribute("aria-expanded", "false");
    signature.classList.remove("detail-dismissed");
  });
})();
