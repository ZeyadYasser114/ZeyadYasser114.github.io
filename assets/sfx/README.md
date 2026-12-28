# SFX drop-in folder · ZYBIOS / portfolio sounds

Drop your own recordings here and they will be used automatically the next
time the page loads. Nothing in here is ever uploaded anywhere — these files
are served statically by this site. Any file that is missing simply falls
back to a synthesized stand-in, so the site works before you add anything.

Filenames are exact (case-insensitive on most static hosts); anything extra
you drop in is ignored. WAV preferred, MP3/OGG also fine.

One optional slot also exists: `mouse-up.wav` (mouse-release tick). If
absent, the bundled MIT sample from henryjeff/portfolio-website is used.
`rain-nyc.wav` replaces the synthesized rainy-city-night ambience when
present — looped, low-passed to stay muffled through the walls.
`hover.wav` replaces the synthesized blip that plays when the pointer
lands on an interactable — keep it short (under ~150 ms) and it will
sit right in the room.

| File                  | Plays when                                            | Fallback if missing                |
|-----------------------|-------------------------------------------------------|------------------------------------|
| `mouse-click.wav`     | Clicks inside the PC (monitor) only                 | MIT `mouse_down.mp3` (assets/henry-sfx/) |
| `hover.wav`           | Hovering over an interactable (once per change)     | Synthesized blip                     |
| `pc-on.wav`           | Start button pressed — power-on blip/chime            | Synthesized POST chime             |
| `error-ding.wav`      | Invalid action (e.g. clicking a void, locked setup)   | Synthesized dull ding              |
| `boot-chime.wav`      | Room finishes waking — chime under the fade-in        | MIT `startup.mp3` (assets/henry-sfx/) |
| `door-close.wav`      | Stepping back from the monitor (`Esc` / Turn Off XP)  | AudioKit close tone                |
| `tictactoe-win.wav`   | Winning a round of tic-tac-toe                        | Synthesized happy arpeggio         |

Rules of the house: only files you recorded yourself or files you have a
clear licence to redistribute. Do not drop in somebody else's commercial
sounds (game rips, OS sound schemes) — the site ships these to the public.

Optional ambience slot: `rain-nyc.wav` — muffled rainy NYC night loop.
