# SK-SDSV — Simmons SDS-V Drum Synthesizer

**SK-SDSV** is a Simmons SDS-V–inspired drum synthesizer, hexagonal-pad sequencer, and circuit-bend rack powered by the `sk3` (`7.4.2`) AudioWorklet WASM engine.

## Module Architecture (7 Plug-In Modules)
The classic Simmons SDS-V rack held 5–7 plug-in modules. **SK-SDSV** pairs the 5 iconic SDS-V drum modules with 2 bold companion modules:
1. **BD — Bass Drum** (`v0, v1, v2`): Triangle oscillator (`wave 4`), bandpass noise (`wave 6`), and 6ms impact click linked via `voice_link_gate` / `voice_link_sync`.
2. **SD — Snare Drum** (`v3, v4, v5`): Punchy triangle body + crisp snare noise + transient click.
3. **HT — Hi Tom** (`v6, v7, v8`): Classic swept hexagonal tom.
4. **MT — Mid Tom** (`v9, v10, v11`): Classic swept hexagonal tom.
5. **LT — Low Tom** (`v12, v13, v14`): Deep swept hexagonal tom.
6. **CY — Cym / Hat** (`v15, v16, v17`): Metallic saw/noise cymbal and hi-hat module.
7. **SY — Synth / Efex** (`v18`): Melodic bassline & SDS-V efex module with per-step MIDI notes and scale quantizer.

## Quick Start
```bash
make check
make serve
# Open http://localhost:8080
```

For mobile / iOS AudioWorklet testing over LAN:
```bash
make serve-https
```

Package for itch.io:
```bash
make itch
```

See [MANUAL.md](MANUAL.md) for sound sculpting, circuit-bending, and `sk3>` REPL commands.
