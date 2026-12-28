# assets/henry-sfx — MIT-licensed samples from henryjeff/portfolio-website

Copied verbatim from Henry Heffernan's 3D portfolio room repository
(<https://github.com/henryjeff/portfolio-website>), which is MIT-licensed.
The MIT license text travels with these files in `LICENSE.md` — keep it
next to them if you redistribute.

| File            | Used for                                             |
|-----------------|------------------------------------------------------|
| `startup.mp3`   | Boot chime backing track (sfx slot: `boot-chime.wav` override) |
| `mouse_down.mp3`| Mouse click (all UI clicks)                          |
| `mouse_up.mp3`  | Mouse release tick                                    |
| `key_1..6.mp3`  | Keyboard clacks (random pick)                         |
| `office.mp3`    | Looping workshop ambience (low-passed, quiet)         |

Priority order everywhere: your drop-in in `assets/sfx/` wins, these files
are the fallback, synthesis is the last resort.

**Not included, deliberately:** `henryjeff/portfolio-inner-site` (the 2D OS —
BIOS strings, start card, page copy) carries **no license file**, so nothing
from it is bundled. Its *ideas* (a BIOS POST, an XP desktop, section
headings) are reused as genre inspiration with original implementation and
original wording; that is a license-free use of ideas, not a copy.

The commercial-grade office/idle WAVs were skipped to keep the page lean;
`idle.wav` is ~4 MB and ambience synthesis already covered it (now replaced
by `office.mp3`).
