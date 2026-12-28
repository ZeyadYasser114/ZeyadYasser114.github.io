# Zeyad Yasser — Interactive Portfolio

**[Live site →](https://zeyadyasser114.github.io/)**

A 3D room you walk into instead of scrolling. Workshop setting, selected work
along the walls: CORTEX, AERO-DELTA, the ToDo CRUD API, the bench with the
Arduino hand and the SAP-1.

## What's here

| Path | Purpose |
| --- | --- |
| `index.html` | The experience. Three.js, no build step |
| `experience.js` / `experience.css` | Scene, interaction, panel UI |
| `vendor/three.module.js` | Vendored Three.js (r188), no CDN dependency |
| `classic.html` | The original scroll-based site, kept as a fallback and linked in the HUD |
| `assets/aero-delta-logo.jpeg` | The AERO-DELTA team's mission logo, printed as a poster |

## Controls

- **WASD / arrows** to walk, **Shift** to sprint. The desk, shelf, plant, and
  workbench block you; the rest of the room is open floor
- **Mouse** looks around. Clicking the scene locks the pointer to the window;
  while locked, the cursor is the dot in the middle of the screen
- **LCTRL** releases the pointer. Click the room to capture it again
- **Touch**: left half of the screen is a move stick, right half is look
- **Click what glows**: the monitor (live ABOUT / WORK / NOW / CONTACT
  terminal), the CORTEX, AERO-DELTA, ToDo API and NASA posters, the SAP-1,
  the Arduino hand, the envelope, the bookshelf
- **Esc** / backdrop / the × button closes a panel and flies you back to the room
- Sound is synthesized in the browser (room tone, footsteps, UI). Mutable from the HUD

Reduced-motion and keyboard access are supported. `classic.html` works with
no 3D at all.

## Running locally

Static site, any file server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

No build, no package.json, no framework. Push to `main` and GitHub Pages
serves it.

## Credits & scope

Inspired by the first-person 3D portfolio genre popularized by
[henryheffernan.com](https://henryheffernan.com/). All geometry and textures
are generated procedurally in code. The AERO-DELTA poster uses the team's own
logo asset.
