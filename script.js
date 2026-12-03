"use strict";

document.getElementById("year").textContent = new Date().getFullYear();

// Perspective-projected 3D neural sculpture, rendered without a graphics dependency.
(() => {
  const canvas = document.getElementById("network");
  const ctx = canvas.getContext("2d");
  const toggle = document.getElementById("motion-toggle");
  if (!ctx) {
    toggle.hidden = true;
    return;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches,
    width = 0,
    height = 0,
    radius = 0;
  let nodes = [],
    edges = [],
    pulses = [],
    frame = 0,
    last = 0,
    clock = 0,
    spawn = 0;
  let tiltX = 0,
    tiltY = 0;
  const interaction = document.querySelector(".hero");
  const keyboardControl = document.querySelector(".neural-interaction");
  let yaw = 0.3,
    pitch = -0.12,
    velocityX = 0,
    velocityY = 0;
  let dragging = false,
    dragId = null,
    dragX = 0,
    dragY = 0,
    moved = false;
  let idleTime = 2;
  const pointer = { x: -9999, y: -9999, active: false };
  let seed = 114;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resize() {
    width = innerWidth;
    height =
      document.querySelector(".hero").offsetHeight +
      document.querySelector(".header").offsetHeight +
      80;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = Math.min(width < 760 ? width * 0.63 : width * 0.3, height * 0.4);
    seed = 114;
    nodes = [];
    edges = [];
    pulses = [];
    const count = width < 760 ? 100 : 180;
    for (let i = 0; i < count; i++) {
      const y = 1 - (2 * (i + 0.5)) / count;
      const angle = i * Math.PI * (3 - Math.sqrt(5));
      const r = Math.sqrt(1 - y * y);
      const shell = 0.7 + random() * 0.3;
      nodes.push({
        x: Math.cos(angle) * r * shell,
        y: y * shell,
        z: Math.sin(angle) * r * shell,
        size: 1.5 + random() * 1.8,
        energy: 0,
      });
    }
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) }))
        .filter((n) => n.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 5)
        .forEach(({ j }) => {
          if (!edges.some((e) => e.a === j && e.b === i))
            edges.push({ a: i, b: j });
        });
    });
    draw(0);
  }
  function project(point) {
    const turn = yaw + tiltY,
      lean = pitch + tiltX;
    const x = point.x * Math.cos(turn) + point.z * Math.sin(turn);
    const z = -point.x * Math.sin(turn) + point.z * Math.cos(turn);
    const y = point.y * Math.cos(lean) - z * Math.sin(lean);
    const depth = point.y * Math.sin(lean) + z * Math.cos(lean);
    const scale = 3.6 / (3.6 - depth);
    return {
      x: width * (width < 760 ? 0.9 : 0.83) + x * radius * scale,
      y: height * 0.48 + y * radius * scale,
      depth,
      scale,
    };
  }
  function fire(index) {
    if (!edges[index] || pulses.length >= 24) return;
    pulses.push({
      edge: edges[index],
      t: 0,
      speed: 0.5 + Math.random() * 0.35,
    });
    nodes[edges[index].a].energy = 1;
  }
  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    const easing = 1 - Math.exp(-dt * 3);
    const targetX = pointer.active
      ? clamp((pointer.y / height - 0.5) * 0.35, -0.22, 0.22)
      : 0;
    const targetY = pointer.active
      ? clamp((pointer.x / width - 0.5) * 0.5, -0.25, 0.25)
      : 0;
    tiltX += (targetX - tiltX) * easing;
    tiltY += (targetY - tiltY) * easing;
    const projected = nodes.map(project);
    nodes.forEach((node, i) => {
      node.energy = Math.max(0, node.energy - dt * 0.75);
      if (
        pointer.active &&
        Math.hypot(projected[i].x - pointer.x, projected[i].y - pointer.y) < 65
      )
        node.energy = Math.max(node.energy, 0.7);
    });
    const opacity = width < 760 ? 0.58 : 1;
    edges
      .slice()
      .sort(
        (a, b) =>
          projected[a.a].depth +
          projected[a.b].depth -
          (projected[b.a].depth + projected[b.b].depth),
      )
      .forEach((edge) => {
        const a = projected[edge.a],
          b = projected[edge.b];
        const depth = (a.depth + b.depth + 2) / 4;
        ctx.strokeStyle = `rgba(174,164,214,${(0.045 + depth * 0.2 + Math.max(nodes[edge.a].energy, nodes[edge.b].energy) * 0.15) * opacity})`;
        ctx.lineWidth = 0.45 + depth * 0.65;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });
    pulses = pulses.filter((pulse) => {
      pulse.t += dt * pulse.speed;
      if (pulse.t >= 1) {
        nodes[pulse.edge.b].energy = 1;
        return false;
      }
      const a = nodes[pulse.edge.a],
        b = nodes[pulse.edge.b],
        t = pulse.t;
      // Project the moving 3D point itself, rather than interpolating screen coordinates.
      const p = project({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
      });
      glow(p.x, p.y, 8 * p.scale, 0.38 * opacity);
      ctx.fillStyle = `rgba(239,233,250,${(0.5 + p.depth * 0.2) * opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.3 * p.scale, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });
    projected
      .map((p, i) => ({ ...p, i }))
      .sort((a, b) => a.depth - b.depth)
      .forEach((p) => {
        const node = nodes[p.i],
          r = (node.size + node.energy) * p.scale;
        const alpha =
          (0.35 + (p.depth + 1) * 0.24 + node.energy * 0.16) * opacity;
        glow(p.x, p.y, (10 + node.energy * 12) * p.scale, alpha * 0.24);
        const sphere = ctx.createRadialGradient(
          p.x - r * 0.3,
          p.y - r * 0.35,
          r * 0.05,
          p.x,
          p.y,
          r,
        );
        sphere.addColorStop(0, `rgba(242,236,255,${alpha})`);
        sphere.addColorStop(0.4, `rgba(182,168,220,${alpha})`);
        sphere.addColorStop(1, `rgba(91,77,132,${alpha * 0.65})`);
        ctx.fillStyle = sphere;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      });
  }
  function glow(x, y, r, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, `rgba(183,169,222,${alpha})`);
    gradient.addColorStop(1, "rgba(183,169,222,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function tick(time) {
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
    last = time;
    clock += dt;
    if (!dragging) {
      idleTime += dt;
      const resume = clamp((idleTime - 0.35) / 1.1, 0, 1);
      yaw += (velocityY + 0.065 * resume) * dt;
      pitch = clamp(pitch + velocityX * dt, -1.2, 1.2);
      velocityX *= Math.exp(-dt * 4);
      velocityY *= Math.exp(-dt * 4);
    }
    spawn += dt;
    if (spawn > 0.32) {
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
      paused ? "Play neural animation" : "Pause neural animation",
    );
    if (!paused && !document.hidden && scrollY < height)
      frame = requestAnimationFrame(tick);
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  reduced.addEventListener("change", (event) => {
    paused = event.matches;
    pointer.active = false;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  let visible = true;
  addEventListener(
    "scroll",
    () => {
      const next = scrollY < height;
      if (next !== visible) {
        visible = next;
        sync();
      }
    },
    { passive: true },
  );
  addEventListener(
    "pointermove",
    (event) => {
      if (!paused) {
        pointer.x = event.clientX;
        pointer.y = event.clientY + scrollY;
        pointer.active = pointer.y < height;
      }
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  addEventListener(
    "pointerup",
    (event) => {
      if (
        paused ||
        moved ||
        event.target.closest("a, button") ||
        event.clientY + scrollY > height
      )
        return;
      const x = event.clientX,
        y = event.clientY + scrollY;
      const nearest = nodes
        .map((n, i) => ({ i, p: project(n) }))
        .sort(
          (a, b) =>
            Math.hypot(a.p.x - x, a.p.y - y) - Math.hypot(b.p.x - x, b.p.y - y),
        )[0];
      if (nearest && Math.hypot(nearest.p.x - x, nearest.p.y - y) < 100) {
        nodes[nearest.i].energy = 1;
        edges.forEach((e, i) => {
          if (e.a === nearest.i || e.b === nearest.i) fire(i);
        });
      }
      if (event.pointerType === "touch") pointer.active = false;
    },
    { passive: true },
  );
  function endDrag(event) {
    if (event && event.pointerId !== dragId) return;
    dragging = false;
    idleTime = 0;
    interaction?.classList.remove("is-dragging");
    const capturedId = dragId;
    dragId = null;
    if (capturedId !== null && interaction?.hasPointerCapture(capturedId))
      interaction.releasePointerCapture(capturedId);
    pointer.active = false;
  }
  if (interaction) {
    document.addEventListener("pointerdown", (event) => {
      moved = false;
      if (
        event.isPrimary === false ||
        event.button !== 0 ||
        event.target.closest("a, button, input, textarea, select")
      )
        return;
      const x = event.clientX,
        y = event.clientY + scrollY;
      const centerX = width * (width < 760 ? 0.9 : 0.83);
      if (Math.hypot(x - centerX, y - height * 0.48) > radius * 1.25) return;
      // Document-level input also covers the sculpture outside the hero bounds.
      // Touch keeps pan-y behavior through the dedicated interaction surface.
      if (event.pointerType === "mouse") event.preventDefault();
      dragging = true;
      dragId = event.pointerId;
      dragX = event.clientX;
      dragY = event.clientY;
      velocityX = velocityY = 0;
      interaction.setPointerCapture?.(dragId);
      interaction.classList.add("is-dragging");
    });
    document.addEventListener("pointermove", (event) => {
      if (!dragging || event.pointerId !== dragId) return;
      const dx = event.clientX - dragX,
        dy = event.clientY - dragY;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      yaw += dx * 0.007;
      pitch = clamp(pitch + dy * 0.006, -1.2, 1.2);
      velocityY = clamp(dx * 0.1, -1.5, 1.5);
      velocityX = clamp(dy * 0.08, -1, 1);
      dragX = event.clientX;
      dragY = event.clientY;
      // Manual input must paint immediately, even when auto-animation is paused
      // (including the reduced-motion default).
      if (paused) draw(0);
    });
    document.addEventListener("pointerup", endDrag);
    document.addEventListener("pointercancel", endDrag);
    interaction.addEventListener("lostpointercapture", endDrag);
    keyboardControl?.addEventListener("keydown", (event) => {
      if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
      )
        return;
      event.preventDefault();
      idleTime = 0;
      if (event.key === "ArrowLeft") yaw -= 0.12;
      if (event.key === "ArrowRight") yaw += 0.12;
      if (event.key === "ArrowUp") pitch = clamp(pitch - 0.12, -1.2, 1.2);
      if (event.key === "ArrowDown") pitch = clamp(pitch + 0.12, -1.2, 1.2);
      if (paused) draw(0);
    });
    toggle.addEventListener("click", () => {
      if (paused) endDrag();
    });
    reduced.addEventListener("change", () => {
      endDrag();
      velocityX = velocityY = 0;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) endDrag();
    });
  }
  let timer;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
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
