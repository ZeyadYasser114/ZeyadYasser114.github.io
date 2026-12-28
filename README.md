# Zeyad Yasser — Interactive Portfolio

**[Live site →](https://zeyadyasser114.github.io/)**

An interactive 3D room you walk into instead of scroll — a builder's workshop
featuring selected work across medical AI, space exploration, backend
engineering, and creative practice.

## What's here

| Path | Purpose |
| --- | --- |
| `index.html` | The experience — Three.js, no build step, no dependencies |
| `experience.js` / `experience.css` | Scene, interaction, panel UI |
| `vendor/three.module.js` | Vendored Three.js (r188) — works offline of any CDN |
| `classic.html` | The original scroll-based portfolio, kept as a fallback and linked in the HUD |
| `style.css` / `script.js` | Assets for the classic site |

## Interaction

- **Drag** to look around the room (clamped first-person feel)
- **Click what catches the light** — the monitor, the three project frames, the envelope, the bookshelf
- **Esc** or the backdrop closes the detail panel and returns to the room
- Fully keyboard accessible panels, synthesized sound effects (mutable), reduced-motion support

## Running locally

It's a static site. Any file server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

No build, no package.json, no framework. Deploy by pushing to `main`
(GitHub Pages serves the branch root).

## Credits & scope

Inspired by the first-person 3D portfolio genre popularized by
[henryheffernan.com](https://henryheffernan.com/). All geometry, textures,
and artwork here are generated procedurally in-code — no external assets.
