# Zeyad Yasser — Interactive Portfolio

**[Live site →](https://zeyadyasser114.github.io/)**

A 3D room you walk into instead of scrolling. Workshop setting, selected work
along the walls: CORTEX, AERO-DELTA, the ToDo CRUD API, the bench with the
Arduino hand and the SAP-1 — and a walkable balcony overlooking the city.

## What's here

| Path | Purpose |
| --- | --- |
| `index.html` | The experience. Three.js, no build step |
| `experience.js` / `experience.css` | Scene, interaction, panel UI, full-screen OS pages/styles |
| `vendor/three.module.js` | Vendored Three.js (r188), no CDN dependency |
| `assets/aero-delta-logo.png` | The AERO-DELTA team's mission logo, cut out on transparency |
| `assets/aero-delta-logo.jpeg` | Source file for the logo (kept) |
| `assets/bliss.jpg` | Bliss-style hill wallpaper for the monitor's Windows XP desktop |
| `assets/ui-click.wav` | UI mouse click — gain-baked edit of click_002 from [Kenney, Interface Sounds](https://kenney.nl/assets/interface-sounds) (CC0), faint but audible |
| `assets/sfx/` | **Your sound-effect drop-in folder.** See `assets/sfx/README.md` for the file names to supply; every sound falls back to a bundled stand-in until then |
| `assets/henry-sfx/` | MIT-licensed samples from [henryjeff/portfolio-website](https://github.com/henryjeff/portfolio-website) (boot chime, mouse clicks). License text in that folder — keep it there |

## Boot → OS flow

BIOS POST → **start** card → the 3D workshop. Walk up to the monitor and
click it — the camera pulls in and the **full-screen showcase OS** wakes
up on the glass (HOME / ABOUT / EXPERIENCE / PROJECTS / CONTACT, left
navbar). `Esc` or the **✕** steps back into the room. The nav's **DESK PC**
entry drops you into the old-school CRT desktop instead (Minesweeper,
System Properties, Credits, TTT).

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
  Contact, a playable Tic Tac Toe (unbeatable minimax machine), a playable
  **Minesweeper** (9×9, ten mines, right-click flags), a **System Properties**
  easter egg straight out of the BIOS POST, and a **Credits** window (which
  also carries the MIT attribution). `Esc` steps back to the room; the Start
  menu's *Turn Off XP* does the same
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
- **The boot**: a ZYBIOS power-on self test prints while the 3D room builds,
  then a black-and-white showcase card waits for a real click — `start` — and
  the room slowly fades in with the startup chime. `Esc` skips the POST,
  `Enter` starts the showcase. Click **the monitor** to wake the OS; `Esc`
  (or the ✕) returns to the room
- Sound is synthesized in the browser (rainy NYC night ambience — muffled
  rain, sub hum, distant thunder and a far horn; footsteps; UI tones) plus
  MIT samples from [henryjeff/portfolio-website](https://github.com/henryjeff/portfolio-website)
  (MIT, license in `assets/henry-sfx/`) for the boot chime and mouse
  clicks. Mouse sounds play only inside the PC. Drop-in slots in
  `assets/sfx/` let you swap in your own recordings — see its README
- Mutable from the HUD

Reduced-motion and keyboard access are supported.

## Running locally

Static site, any file server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

No build, no package.json, no framework. Push to `main` and GitHub Pages
serves it.

### Test harness (local only)

```sh
cd scripts/smoke && npm install && node run.mjs && node functional.mjs
```

`scripts/smoke/` is git-ignored tooling: it evaluates the module against a
stubbed jsdom (WebGL/2D) environment and drives the boot flow end to end
(BIOS prints → start card → `Enter` hides the overlay).

## Credits & scope

Inspired by the first-person 3D portfolio genre popularized by
[henryheffernan.com](https://henryheffernan.com/). All geometry and textures
are generated procedurally in code; the boot screen and the start card are an
original tribute written for this site. **Sound samples** (boot chime, mouse
down/up, key clacks, office ambience) are copied from his MIT-licensed
[portfolio-website](https://github.com/henryjeff/portfolio-website) with the
license text kept in `assets/henry-sfx/LICENSE.md`. The 2D OS repo
(portfolio-inner-site) carries no license, so nothing from it is bundled —
its ideas were re-implemented here. The AERO-DELTA poster uses the team's
own logo asset.

## About Me copy

The About sections are final in structure, placeholder in wording — Zeyad is
dictating the final copy. The two places to swap text: the `ABOUT_SECTIONS`
array in the `page === 'ABOUT'` branch of `experience.js` (monitor) and
`PANELS.about` near the top of the same file (3D panel). The 3D handheld cards
are unaffected.
