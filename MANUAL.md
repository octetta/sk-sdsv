# SK-SDSV User Manual

## Quick Use Card
| Action | How |
| :--- | :--- |
| **Play / Stop / Hit Pad** | `Space` / `T` or `1–8` (tap hex pad; `PADS ▸` for 8-pad touch mode) |
| **Mute / Solo / Modes** | `M` Mute • `S` Solo • `A` Accent Mode • `F` Flam Mode • `?` / `Esc` Help |
| **Per-Instrument Accent** | **ACCENT MODE** or `Shift+Click` on any step (gold border) |
| **Flam (26ms Double-Hit)** | **FLAM MODE**, `Alt+Click`, or the **FLAM** row |
| **Keep Sounds Across Presets** | Toggle **LOCK KIT** before switching **PATTERN** |
| **Sculpt / Reset a Knob** | Open **SOUND ▸**; double-click any knob to reset |
| **Crash vs. Reverse Cymbal** | Select **CR** → **SOUND ▸** → **CR MODE** (`Crash` / `Rev Cym`) |
| **Circuit Bend / Undo** | Open **HACK / CIRCUIT BEND ▸** → choose target → **BEND** / **UNDO BEND** |
| **Live `sk3>` REPL & Kit Sheet** | Click **Osko** (top-left mascot) → **VOICES** / **PRINT KIT** / **DUMP .SK** |

---

## 1. Top Transport & Pattern Bar
- **START / STOP** (`Space`): Starts or stops the sequencer.
- **REC**: Live-records hits from the hex pad (`T` key or `PADS` drawer) into the playhead step.
- **TEMPO / STEPS / SWING / ACC / MASTER**: Control BPM, pattern length (`4–16` for odd-time `5/4` or `7/8`), swing (`50%–70%`), accent boost, and master output (`V`).
- **A1–A4 & CHAIN**: Switch between 4 banks or chain `A1 → A2 → A3 → A4`.
- **PATTERN**: 18 grouped presets (each with its own drum kit and mods) plus browser-saved patterns (`SAVE` / `DEL`).
- **LOCK KIT**: Keeps your current drum sounds and circuit bends when switching patterns.
- **SHARE / WAV / .SK**: Copy a `#p=` URL, record a loop, or download the Skode `.sk` patch.

## 2. Simmons Modules (`PADS`, `SOUND` & `MIXER`)
- **PADS:** Opens 8 touch-friendly hexagonal pads (`BD`, `SD`, `HT`, `MT`, `LT`, `CY`, `CR`, `SY`) in a single row on desktop or a 4×2 grid on tablets/phones; tapping top-to-bottom scales velocity.
- **MIXER:** 8-channel level/mute/solo strip (`M` / `S` are mutually exclusive).
- **SOUND:** Double-click any knob to reset to factory default:
  - **PITCH**, **BEND** (bipolar `-4` to `+8` octaves), **DECAY**, **TONE LVL**, **NOISE LVL**, **NOISE HZ**, **SWEEP**, **CLICK LVL**, **PAN**, **CHORUS**, **REVERB**.
  - **CR MODE** (on `CR`): `Crash` (long 6-bit EPROM crash) or `Rev Cym` (metallic FM reverse-cymbal swell).

## 3. Sequencer, Accents & Flams
- **Normal Click** (grid cell or bottom step key): Toggles a hit on/off for that module (on `SY`, cycles through the selected musical scale).
- **Global `ACCENT` Row vs. `ACCENT MODE` (`Shift+Click`):**
  - Clicking the top **`ACCENT`** row boosts **all** drums that land on that step by the `ACC` slider amount.
  - Turning on **`ACCENT MODE`** (or holding **`Shift+Click`**) lets you accent **just one instrument** on a step (shown in gold/amber) without boosting the rest of the kit—ideal on touchscreens where there is no `Shift` key.
- **`FLAM` Row vs. `FLAM MODE` (`Alt+Click`):**
  - A **flam** triggers a second 62%-velocity hit `26 ms` later for a classic double-stroke snap.
  - Click the **`FLAM`** row (or **`Alt+Click`**) to toggle flam on any step, or turn on **`FLAM MODE`** so newly tapped steps automatically enable flam.

## 4. Hack / Circuit Bend Drawer
- **LFO WOBBLE**, **FILT CHOP**, **STUTTER**, **PAN LFO** + **LFO SYNC** (`Free Hz`, `1/4`, `1/8`, `1/16`, `1/8T`).
- **FM CLANG** + **CLANG RATIO** (`0.50x–4.00x` modulator ratio on `v20`).
- **STARVE S&H**, **BIT CRUSH**, **HUMANIZE** (subtle per-hit velocity + `detune` variation), **KIT PITCH**, **REVERB** (`Room/Hall/Plate/Cavern`).
- **BEND** target selector (`All + Mods`, `Active Mod`, `Global Mods`, or a single module) + **UNDO BEND**, **RESET MODS**, and **FACTORY KIT** (resets kit & mods while keeping your pattern).
- **MIDI IN / OUT:** Plug-and-play WebMIDI support (including VMPK `C4–A4` white keys for `BD–CY` and all other keys for `SY`).

## 5. Osko & the `sk3>` Live REPL
Click **Osko** in the top-left badge to open the live `sk3>` REPL (`VOICES`, `PRINT KIT`, `DUMP .SK`, or direct Skode commands).
