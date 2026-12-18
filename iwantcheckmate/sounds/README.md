# Custom sounds (optional)

Every sound in the game is generated live in the browser, so this folder can stay empty.

To replace one with your own clip:

1. Put the audio file in this folder (`.mp3`, `.ogg`, `.wav` and `.m4a` all work in Chrome).
2. Add a line to `manifest.json` that maps the sound's name to the file:

```json
{
  "hollow_purple": "hollow_purple.mp3",
  "boom_gojo": { "file": "big_explosion.ogg", "gain": 0.7 }
}
```

`gain` is optional (1 = unchanged). Any name not listed keeps its built-in sound. Custom files only load when the site is served over http(s), such as on GitHub Pages or a local server. They don't load when you open `index.html` straight from disk.

Only upload audio you have the right to publish. Clips ripped from an anime are copyrighted, and a public GitHub repo redistributes them.

## Sound names

| Name | When it plays |
|---|---|
| `move`, `capture`, `check` | Normal moves |
| `hollow_purple` | Gojo fires Hollow Purple (Blue + Red merge, then the blast) |
| `unlimited_void` | Gojo opens Unlimited Void |
| `mahoraga_adapt` | Mahoraga's Dharma Wheel turns (adaptation) |
| `mahoraga_slash` | Mahoraga captures (Sword of Extermination) |
| `diavolo_switch` | Doppio switches to Diavolo |
| `doppio_ring` | Diavolo switches back to Doppio ("tururururu") |
| `doppio_swap` | Doppio Pawn Swap |
| `epitaph` | Epitaph locks the opponent's move |
| `time_erase` | King Crimson erases time |
| `blind_spot` | Diavolo teleports after Time Erase |
| `donut_punch` | Diavolo captures |
| `ambush` | Disguised Doppio is attacked and reveals himself |
| `boss_ascension` | Doppio promotes into Diavolo |
| `life_giver` | Giorno's Golden Experience revives a piece |
| `life_reflect` | Giorno sets Life Reflection (the frog) |
| `reflect_hit` | Life Reflection bounces damage back onto the attacker |
| `stand_arrow` | The Arrow pierces Giorno: Requiem awakens |
| `muda` | Requiem's MUDA MUDA barrage |
| `return_to_zero` | Return to Zero nullifies an attack on Requiem |

Win-screen sounds (timed to the animation):

| Win type | Names, in order |
|---|---|
| Gojo | `gojo_infinity`, `gojo_blue`, `gojo_red`, `gojo_spiral`, `gojo_charge`, `boom_gojo` |
| Mahoraga | `maho_rumble`, `mahoraga_adapt` ×8, `mahoraga_slash` ×2, `maho_riser`, `boom_maho` |
| Diavolo | `doppio_ring` ×3, `diavolo_switch`, `epitaph`, `kc_timestop`, `kc_menace`, `kc_windup`, `boom_diavolo` |
| Giorno | `gi_bloom`, `stand_arrow`, `gi_requiem`, `gi_muda`, `return_to_zero`, `boom_giorno` |
| Plain checkmate / resign | `generic_riser`, `heartbeat` ×3, `crack` ×3, `boom_generic` |

The `boom_*` sounds land on the exact frame of the final explosion and win screen.
