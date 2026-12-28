# SFX drop-in folder · ZYBIOS / portfolio sounds

Drop your own recordings here and they will be used automatically the next
time the page loads. Nothing in here is ever uploaded anywhere — these files
are served statically by this site. Any file that is missing simply falls
back to a synthesized stand-in, so the site works before you add anything.

Filenames are exact (case-insensitive on most static hosts); anything extra
you drop in is ignored. WAV preferred, MP3/OGG also fine.

Two optional slots also exist: `mouse-up.wav` (release tick) and
`key-clack.wav` (keyboard clack on real keys). If absent, bundled MIT
samples from henryjeff/portfolio-website are used; `key-clack.wav` picks a
random bundled key sound.

| File                  | Plays when                                            | Fallback if missing                |
|-----------------------|-------------------------------------------------------|------------------------------------|
| `mouse-click.wav`     | Any click on the UI (buttons, icons, cards)           | MIT sample from henryjeff/portfolio-website (assets/henry-sfx/) |
| `pc-on.wav`           | Start button pressed — power-on blip/chime            | Synthesized POST chime             |
| `error-ding.wav`      | Invalid action (e.g. clicking a void, locked setup)   | Synthesized dull ding              |
| `boot-chime.wav`      | Room finishes waking — chime under the fade-in        | MIT `startup.mp3` (assets/henry-sfx/) |
| `door-close.wav`      | Stepping back from the monitor (`Esc` / Turn Off XP)  | AudioKit close tone                |
| `tictactoe-win.wav`   | Winning a round of tic-tac-toe                        | Synthesized happy arpeggio         |

Rules of the house: only files you recorded yourself or files you have a
clear licence to redistribute. Do not drop in somebody else's commercial
sounds (game rips, OS sound schemes) — the site ships these to the public.
