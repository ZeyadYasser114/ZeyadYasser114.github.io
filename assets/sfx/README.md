# SFX drop-in folder · ZYBIOS / portfolio sounds

Drop your own recordings here and they will be used automatically the next
time the page loads. Nothing in here is ever uploaded anywhere — these files
are served statically by this site. Any file that is missing simply falls
back to a synthesized stand-in, so the site works before you add anything.

Filenames are exact (case-insensitive on most static hosts); anything extra
you drop in is ignored. WAV preferred, MP3/OGG also fine.

| File                  | Plays when                                            | Fallback if missing                |
|-----------------------|-------------------------------------------------------|------------------------------------|
| `mouse-click.wav`     | Any click on the UI (buttons, icons, cards)           | Kenney CC0 click (assets/ui-click.wav) |
| `pc-on.wav`           | Start button pressed — power-on blip/chime            | Synthesized POST chime             |
| `error-ding.wav`      | Invalid action (e.g. clicking a void, locked setup)   | Synthesized dull ding              |
| `boot-chime.wav`      | Room finishes waking — chord under the fade-in        | Synthesized major triad            |
| `door-close.wav`      | Stepping back from the monitor (`Esc` / Turn Off XP)  | AudioKit close tone                |
| `tictactoe-win.wav`   | Winning a round of tic-tac-toe                        | Synthesized happy arpeggio         |

Rules of the house: only files you recorded yourself or files you have a
clear licence to redistribute. Do not drop in somebody else's commercial
sounds (game rips, OS sound schemes) — the site ships these to the public.
