# Zeyad Yasser — Interactive Portfolio

**[Live site →](https://zeyadyasser114.github.io/)**

A 3D room you walk into instead of scrolling. Workshop setting, selected work
along the walls: CORTEX, AERO-DELTA, the ToDo CRUD API, the bench with the
Arduino hand and the SAP-1 — and a walkable balcony overlooking the city.

## What's here

| Path | Purpose |
| --- | --- |
| `index.html` | The experience. Three.js, no build step |
| `experience.js` / `experience.css` | Scene, interaction, panel UI |
| `vendor/three.module.js` | Vendored Three.js (r188), no CDN dependency |
| `assets/aero-delta-logo.png` | The AERO-DELTA team's mission logo, cut out on transparency |
| `assets/aero-delta-logo.jpeg` | Source file for the logo (kept) |
| `assets/bliss.jpg` | Bliss-style hill wallpaper for the monitor's Windows XP desktop |
| `assets/ui-click.wav` | UI mouse click — gain-baked edit of click_002 from [Kenney, Interface Sounds](https://kenney.nl/assets/interface-sounds) (CC0), faint but audible |

## Controls

- **WASD / arrows** to walk, **Shift** to sprint. The desk, shelf, plant,
  workbench and credenza block you; the rest of the room is open floor
- **Mouse** looks around. While captured, the cursor is the dot in the
  middle of the screen
- **LCTRL** toggles the pointer: capture it, or free it with the same button
- **Click the monitor**: the camera pulls in close and the Windows XP
  desktop is live *on the CRT* — Bliss wallpaper, desktop icons, a Start menu
  (green `start` button), a taskbar with a live clock, menu bars, and tray
  glyphs. Clicking icons opens real apps: About Me and Projects in Notepad,
  Contact, and a playable Tic Tac Toe (unbeatable minimax machine). `Esc`
  steps back to the room; the Start menu's *Turn Off XP* does the same
- **Click the robot arm or the SAP-1**: you fly in close; the write-up opens as
  a paper datasheet pinned to the right edge while the project floats in front
  of you and you drag to spin it. `Esc` slides the sheet away and flies you
  back to the exact spot you were standing
- **Touch**: left half of the screen is a move stick, right half is look
- **Click what glows**: posters (CORTEX, AERO-DELTA, ToDo API, NASA Space
  Apps), the envelope, the bookshelf, the monitor
- **The balcony**: through the right wall, past the doorway — a small deck
  over the city with railings, string lights, a bistro table and two potted
  plants. It's walkable: the collider lets you through the doorway and stops
  you at the railing
- Sound is synthesized in the browser (room tone, footsteps, UI clicks) with
  the mouse click as a real CC0 sample (Kenney, Interface Sounds), and the site
  opens with a Windows 95-style startup chime. Mutable from the HUD

Reduced-motion and keyboard access are supported.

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
