# SK-SDSV — Simmons SDS-V Drum Synthesizer & Circuit-Bend Rack

**SK-SDSV** (`v0.9.1`) is a Simmons SDS-V–inspired drum synthesizer, hexagonal-pad sequencer, and experimental circuit-bend machine powered by **`sk3` (`7.4.2`)** compiled to WebAssembly.

- **Live App (GitHub Pages):** https://octetta.github.io/sk-sdsv/
- **User Manual:** [MANUAL.md](MANUAL.md)

---

## How SK-SDSV Uses `sk3`

`SK-SDSV` runs the full C/C++ **`sk3` DSP engine** client-side inside a single-threaded **`AudioWorklet`** (`skred_worklet_processor.js` + `skred_worklet_engine.{js,wasm}`), with **zero `SharedArrayBuffer` requirement** so it works on GitHub Pages, itch.io iframes, and mobile browsers.

### 1. 3-Voice Simmons Module Architecture (`voice_link_gate` / `voice_link_sync`)
Each drum module links **3 `sk3` voices** so a single `velocity <v> l1` trigger fires tone, noise, and click in lockstep:

| Module | Voices | Tone / Body | Noise / Metal | Transient Click |
| :--- | :--- | :--- | :--- | :--- |
| **BD** (Bass Drum) | `v0, v1, v2` | `wave 4` (triangle) + bipolar `pitch_env_depth` (`-4..+8 oct`) | `wave 6` bandpass (`700 Hz`, `0.09s`) | `wave 6` bandpass (`1400 Hz`, `6ms`) |
| **SD** (Snare) | `v3, v4, v5` | `wave 4` (`54` / `185 Hz`) | `wave 6` bandpass (`3800 Hz`, `0.28s`) | `wave 6` bandpass (`7600 Hz`, `6ms`) |
| **HT** (Hi Tom) | `v6, v7, v8` | `wave 4` + pitch sweep | `wave 6` bandpass (`1600 Hz`) | `wave 6` bandpass (`3200 Hz`, `6ms`) |
| **MT** (Mid Tom) | `v9, v10, v11` | `wave 4` + pitch sweep | `wave 6` bandpass (`1200 Hz`) | `wave 6` bandpass (`2400 Hz`, `6ms`) |
| **LT** (Low Tom) | `v12, v13, v14` | `wave 4` + pitch sweep | `wave 6` bandpass (`900 Hz`) | `wave 6` bandpass (`1800 Hz`, `6ms`) |
| **CY** (Hi-Hat) | `v15, v16, v17` | `wave 6` high-pass (`7800 Hz`, `bc6`) | `wave 1` square (`freq_ratio 1.47`, `bc6`) | `wave 6` bandpass (`9800 Hz`, `6ms`) |
| **CR** (Crash / Rev Cym) | `v21, v22, v23` | `wave 6` `bc6` (`Crash` or `Rev Cym` FM bandpass) | `wave 1` square (`freq_ratio 1.47`, `bc6`) | `wave 6` bandpass (`8600 Hz`, `6ms`) |
| **SY** (Synth / Efex) | `v18` | `wave 2` (saw) + low-pass (`filter_mode 0,1`) + per-step `midi_note` | — | — |

### 2. Native `sk3` Patterns, Scenes, Swing & Humanize
- **Sample-Accurate `pat` & `scene` Engine:** Banks `A1–A4` compile into `sk3` patterns (`y 1..4`, `yl <steps>`, `pat/swing <pct>`, `pattern_events 1`, `[...] <step> x`) and scenes (`scene/def 0..3`, `scene/chain`).
- **Control-Plane Event Sync:** The UI playhead, `A1–A4` `CHAIN` indicator, `REC` step placement, and WebMIDI Out stay locked to `sk3` via `PATTERN_START` (`t === 5`), `PATTERN_STEP` (`t === 9`), and `SCENE_CHANGE` (`t === 17`) events—with zero JS `setInterval` timer.
- **Voice-Level `humanize`:** `BD–CR` use `sk3`'s native `voice <v> humanize <amt>` on `l1` triggers while `SY` stays pitch-accurate (`humanize 0`).
- **Full Standalone `.SK` Export:** `EXPORT .SK` writes the complete Simmons kit **plus** all four `A1–A4` patterns, `pat/swing`, and `scene/chain` arrangement—playable directly in `sk3` CLI or `skred-web`.

### 3. Tempo-Synced Modulation & Circuit Bending
- **LFO WOBBLE**, **FILT CHOP**, **STUTTER**, and **PAN LFO** (`lfo PITCH/FILT/AMP/PAN`) — run free in Hz or locked to tempo via **LFO SYNC** (`1/4`, `1/8`, `1/16`, `1/8T`).
- **FM CLANG & CLANG RATIO:** Routes silent voice `v20` (`wave 0 mute 1 freq_ratio <0.5..4.0>`) into drum tone voices via `freq_mod_mode 2`.
- **STARVE S&H & BIT CRUSH:** `sample_hold` and `bc<bits>` across `v0..v18`.
- **Release-Only Envelope Knobs:** `DECAY`, `BEND`, and `SWEEP` update live visually and commit to `sk3` on release to prevent mid-drag clicks.

### 4. Interactive `sk3>` Live REPL
Click the burgundy-red **Osko** mascot in the top-left badge to inspect **VOICES**, **PRINT KIT** (JSON), **DUMP .SK**, or send live `sk3` commands.

---

## Development, Build & Deployment

```bash
make check        # Verify JS syntax and required assets
make serve        # HTTP on http://localhost:8080
make serve-https  # Self-signed HTTPS on port 8443 (WebMIDI / mobile)
make sync-wasm    # Sync skred_worklet_* from $(SK3_DIR)/build_wasm
make itch         # Package sk-sdsv-itch.zip for itch.io
```

See [MANUAL.md](MANUAL.md) for full front-panel, sequencer, WebMIDI, and circuit-bend instructions.
