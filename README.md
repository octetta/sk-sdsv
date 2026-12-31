# SK-SDSV — Simmons SDS-V Drum Synthesizer & Circuit-Bend Rack

**SK-SDSV** is a Simmons SDS-V–inspired drum synthesizer, hexagonal-pad sequencer, and experimental circuit-bend machine powered by **`sk3` (`7.4.2`)** compiled to WebAssembly.

- **Live App (GitHub Pages):** https://octetta.github.io/sk-sdsv/
- **User Manual:** [MANUAL.md](MANUAL.md)

---

## How SK-SDSV Uses `sk3`

`SK-SDSV` runs the full C/C++ **`sk3` DSP engine** completely client-side inside a single-threaded **`AudioWorklet`** (`skred_worklet_processor.js` + `skred_worklet_engine.{js,wasm}`), with **zero `SharedArrayBuffer` requirement** so it works out of the box on GitHub Pages, itch.io iframes, and mobile browsers.

### 1. 3-Voice Simmons Module Architecture (`voice_link_gate` / `voice_link_sync`)
Each classic Simmons drum module is built from **3 linked `sk3` voices** so a single trigger fires the entire analog-style signal chain in sample-accurate lockstep:

| Module | Voices | Tone / Body | Noise / Metal | Transient Click |
| :--- | :--- | :--- | :--- | :--- |
| **BD** (Bass Drum) | `v0, v1, v2` | `wave 4` (triangle) + `pitch_env_depth` | `wave 6` bandpass (`700 Hz`, `0.09s`) | `wave 6` bandpass (`1400 Hz`, `6ms`) |
| **SD** (Snare) | `v3, v4, v5` | `wave 4` (`54` / `185 Hz`) | `wave 6` bandpass (`3800 Hz`, `0.28s`) | `wave 6` bandpass (`7600 Hz`, `6ms`) |
| **HT** (Hi Tom) | `v6, v7, v8` | `wave 4` + pitch sweep | `wave 6` bandpass (`1600 Hz`) | `wave 6` bandpass (`3200 Hz`, `6ms`) |
| **MT** (Mid Tom) | `v9, v10, v11` | `wave 4` + pitch sweep | `wave 6` bandpass (`1200 Hz`) | `wave 6` bandpass (`2400 Hz`, `6ms`) |
| **LT** (Low Tom) | `v12, v13, v14` | `wave 4` + pitch sweep | `wave 6` bandpass (`900 Hz`) | `wave 6` bandpass (`1800 Hz`, `6ms`) |
| **CY** (Cym / Hat) | `v15, v16, v17` | `wave 6` high-pass (`7800 Hz`, `bc6`) | `wave 1` square shimmer (`6200 Hz`, `bc6`) | `wave 6` bandpass (`9800 Hz`, `6ms`) |
| **SY** (Synth / Efex) | `v18` | `wave 2` (saw) + low-pass (`filter_mode 0,1`) + per-step `midi_note` | — | — |

Triggering `vTone` with `voice 0 velocity 0.85 l1` automatically triggers `vNoise` and `vClick` via:
```skode
voice 0 voice_link_gate 1,2 voice_link_sync 1,2
```

### 2. Sample-Accurate Lookahead Scheduling (`~delay`)
The sequencer uses WebAudio `audioCtx.currentTime` lookahead and prefixes each Skode trigger with `~<seconds>` (for example `~0.0450 voice 0 velocity 0.85 l1`). `sk3` schedules the event at that exact sample offset inside the `AudioWorklet` render loop, eliminating JavaScript timer jitter.

### 3. Circuit Bending & Modulation Recipes
The **HACK / CIRCUIT BEND** drawer applies real-time `sk3` modulation directly to the drum voices:
- **LFO Wobble:** `voice <v> lfo PITCH 27.5 <depth> SIN`
- **Filter Chop & Noise Stutter:** `voice <v_noise> lfo FILT 40 <hz> SQR lfo AMP 35 <db> SQR`
- **Metallic FM Clang:** Routes silent voice `v20` (`wave 0 mute 1 freq_ratio 1.41`) into drum tone voices via `freq_mod_mode 2 freq_mod 20,<amt>,0` and links `v20` to their gate/sync.
- **Starved Clock & Bit Crush:** `sample_hold <0..0.8>` and `bc<bits>` across `v0..v18`.
- **Release-Only Envelope Updates:** `DECAY`, `BEND`, and `SWEEP` knobs update their UI readout live while dragging and send `env` / depth changes to `sk3` on release to prevent mid-drag clicks.

### 4. Interactive `sk3>` Live REPL
Click the burgundy-red **Osko** mascot in the top-left badge to open the live `sk3>` REPL:
- **VOICES** prints the `v0..v20` voice allocation map.
- **PRINT KIT** dumps all current module parameters as JSON.
- **DUMP .SK** exports the complete Skode patch script.
- Run any `sk3` command live (for example, `voice 0 pitch_env_depth 8` or `voice 0 lfo PITCH 97 36 SQR`).

---

## Development, Build & Deployment

```bash
# Check JS syntax and required assets
make check

# Run locally over HTTP (http://localhost:8080)
make serve

# Run locally over self-signed HTTPS for WebMIDI / AudioWorklet / mobile testing
make serve-https

# Sync WASM/worklet engine from your local sk3 build_wasm (override SK3_DIR if needed)
make sync-wasm

# Package sk-sdsv-itch.zip for itch.io
make itch
```

See [MANUAL.md](MANUAL.md) for full front-panel, sequencer, MIDI, and circuit-bend documentation.
