# SK-SDSV User Manual

## 1. Top Transport & Pattern Bar
- **START / STOP** (`Space`): Starts or stops the 16-step sequencer.
- **REC**: Live-records hits from the hexagonal pad (`T` key or click) into the current playhead step.
- **TEMPO / STEPS / SWING / ACC / MASTER**: Control global groove (4–16 steps for odd-time 5/4 or 7/8), swing (50%–70%), accent boost, and master output level.
- **A1–A4 & CHAIN**: Switch between 4 pattern banks or chain `A1 → A2 → A3 → A4` automatically.
- **PATTERN**: Choose from 18 presets across *Classic New Wave*, *Italo & Electro-Funk*, *Prog Odd-Time*, *Industrial / EBM*, and *Experimental / Circuit-Bent*, or save your own.
- **LOCK KIT**: Keeps your current drum synthesis & circuit-bend settings when browsing patterns.
- **SHARE / WAV / .SK**: Copy a `#p=` URL, record a loop, or export the full Skode `.sk` patch.

## 2. Simmons Module Controls (`SOUND` & `MIXER`)
Each module exposes 11 rotary knobs (double-click any knob to reset to factory default):
- **PITCH** (`midi_note`), **BEND** (`pitch_env_depth`, up to 8 octaves), **DECAY** (`env 0/1/2`)
- **TONE LVL**, **NOISE LVL**, **NOISE HZ** (`filter_freq`), **SWEEP** (`filter_env_depth`), **CLICK LVL**
- **PAN**, **CHORUS**, **REVERB**

Click **MIXER** for an aligned 7-channel level/mute/solo strip.

## 3. Hack / Circuit Bend Drawer
Expand **HACK / CIRCUIT BEND** at the bottom of the rack for experimental DSP bends:
- **LFO WOBBLE**: 27.5 Hz sine LFO on pitch.
- **FILT CHOP**: 40 Hz square LFO on noise filter cutoff.
- **STUTTER**: 35 Hz square LFO on noise amplitude.
- **FM CLANG**: Links silent voice `v20` (`freq_ratio 1.41`) as a metallic FM modulator.
- **STARVE S&H**: Sample-and-hold clock starvation across all 19 drum voices.
- **BIT CRUSH** & **KIT PITCH**: Global grit and ±12 st transposition.
- **BEND KIT / UNDO BEND**: Randomizes module circuits with 1-level undo.

## 4. Osko & the `sk3>` Live REPL
Click the burgundy-red **Osko** mascot in the top-left badge to open the live `sk3>` REPL:
- **VOICES**: Shows the voice allocation map (`v0..v18` + `v20`).
- **PRINT KIT**: Dumps all active module parameters as JSON.
- **DUMP .SK**: Outputs the complete Skode patch script.
- Enter any `sk3` command directly, e.g. `voice 0 pitch_env_depth 8` or `lfo PITCH 97 36 SQR`.
