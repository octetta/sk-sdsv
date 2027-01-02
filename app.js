/* SK-SDSV — Simmons SDS-V Drum Synthesizer & Sequencer
 * Powered by sk3 7.4.2 AudioWorklet WASM Engine
 */

const SK_SDSV_VERSION = '0.9.1';
const SK_SDSV_BUILD = 'b17';
const STEPS = 16;
const BANKS = 4;
const MOD_VOICES = [0, 3, 6, 9, 12, 15, 21, 18];
const NOISE_VOICES = [1, 4, 7, 10, 13, 16, 22];
const CLICK_VOICES = [2, 5, 8, 11, 14, 17, 23];
const ALL_DRUM_VOICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23];

const MODULES = [
  {
    id: 'bd', code: 'BD', name: 'BASS DRUM', desc: 'SDS-V Triangle + Filtered Noise + 6ms Click',
    vTone: 0, vNoise: 1, vClick: 2, midiNoteOut: 36,
    defaults: {
      pitch: 33, bend: 1.17, decay: 0.45, toneLvl: -1, noiseLvl: -22,
      noiseTone: 700, sweep: 900, clickLvl: -18, pan: 0, chorus: 0, reverb: 5
    },
    toneWave: 4, noiseRes: 0.7, clickFreq: 1400, clickRes: 0.7, noiseRatio: 0.20
  },
  {
    id: 'sd', code: 'SD', name: 'SNARE DRUM', desc: 'Punchy SDS-V Body + Crisp Snare Noise',
    vTone: 3, vNoise: 4, vClick: 5, midiNoteOut: 38,
    defaults: {
      pitch: 54, bend: 0.58, decay: 0.18, toneLvl: -9, noiseLvl: -10,
      noiseTone: 3800, sweep: 2500, clickLvl: -16, pan: 0, chorus: 0, reverb: 18
    },
    toneWave: 4, noiseRes: 1.4, clickFreq: 7600, clickRes: 1.4, noiseRatio: 1.55
  },
  {
    id: 'ht', code: 'HT', name: 'HI TOM', desc: 'Signature Simmons Hex-Pad High Tom',
    vTone: 6, vNoise: 7, vClick: 8, midiNoteOut: 50,
    defaults: {
      pitch: 52, bend: 0.83, decay: 0.40, toneLvl: -5, noiseLvl: -18,
      noiseTone: 1600, sweep: 1800, clickLvl: -21, pan: -0.35, chorus: 8, reverb: 22
    },
    toneWave: 4, noiseRes: 1.0, clickFreq: 3200, clickRes: 1.0, noiseRatio: 0.55
  },
  {
    id: 'mt', code: 'MT', name: 'MID TOM', desc: 'Signature Simmons Hex-Pad Mid Tom',
    vTone: 9, vNoise: 10, vClick: 11, midiNoteOut: 47,
    defaults: {
      pitch: 47, bend: 0.83, decay: 0.50, toneLvl: -5, noiseLvl: -18,
      noiseTone: 1200, sweep: 1400, clickLvl: -21, pan: 0.1, chorus: 8, reverb: 22
    },
    toneWave: 4, noiseRes: 1.0, clickFreq: 2400, clickRes: 1.0, noiseRatio: 0.50
  },
  {
    id: 'lt', code: 'LT', name: 'LOW TOM', desc: 'Signature Simmons Hex-Pad Low Tom',
    vTone: 12, vNoise: 13, vClick: 14, midiNoteOut: 43,
    defaults: {
      pitch: 42, bend: 0.83, decay: 0.65, toneLvl: -5, noiseLvl: -18,
      noiseTone: 900, sweep: 1100, clickLvl: -21, pan: 0.4, chorus: 8, reverb: 24
    },
    toneWave: 4, noiseRes: 1.0, clickFreq: 1800, clickRes: 1.0, noiseRatio: 0.46
  },
  {
    id: 'cy', code: 'CY', name: 'HI-HAT', desc: 'EPROM 6-Bit High-Pass Metallic Hi-Hat',
    vTone: 15, vNoise: 16, vClick: 17, midiNoteOut: 42,
    defaults: {
      pitch: 68, bend: 0.05, decay: 0.13, toneLvl: -8, noiseLvl: -16,
      noiseTone: 7800, sweep: 1600, clickLvl: -16, pan: -0.2, chorus: 8, reverb: 16
    },
    toneWave: 6, noiseRes: 1.8, clickFreq: 9800, clickRes: 1.2, noiseRatio: 0.75
  },
  {
    id: 'cr', code: 'CR', name: 'CRASH / REV CYM', desc: 'EPROM 6-Bit Crash & Reverse Cymbal Module',
    vTone: 21, vNoise: 22, vClick: 23, midiNoteOut: 49,
    defaults: {
      pitch: 64, bend: 0.10, decay: 0.65, toneLvl: -9, noiseLvl: -14,
      noiseTone: 6400, sweep: 2200, clickLvl: -18, pan: 0.25, chorus: 14, reverb: 28
    },
    toneWave: 6, noiseRes: 2.0, clickFreq: 8600, clickRes: 1.2, noiseRatio: 0.85
  },
  {
    id: 'sy', code: 'SY', name: 'SYNTH / EFEX', desc: 'Melodic SDS-V Bassline & Efex Module (v18)',
    vTone: 18, vNoise: -1, vClick: -1, midiNoteOut: 48,
    defaults: {
      pitch: 36, bend: 0.25, decay: 0.24, toneLvl: -6, noiseLvl: -36,
      noiseTone: 1800, sweep: 1400, clickLvl: -36, res: 1.8, pan: 0, chorus: 18, reverb: 28
    },
    toneWave: 2, noiseRes: 1.8, clickFreq: 2000, clickRes: 1.0, noiseRatio: 0.5
  }
];

const SCALES = {
  minor: [36, 38, 39, 41, 43, 44, 46, 48, 50, 51, 53, 55, 56, 58, 60],
  dorian: [36, 38, 39, 41, 43, 45, 46, 48, 50, 51, 53, 55, 57, 58, 60],
  phrygian: [36, 37, 39, 41, 43, 44, 46, 48, 49, 51, 53, 55, 56, 58, 60],
  pentatonic: [36, 39, 41, 43, 46, 48, 51, 53, 55, 58, 60, 63, 65, 67, 70],
  chromatic: Array.from({ length: 25 }, (_, i) => 36 + i)
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function midiToName(n) {
  return NOTE_NAMES[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1);
}

const MOD_FX_DEFAULTS = {
  wobble: 0,
  filtChop: 0,
  noiseStutter: 0,
  clang: 0,
  sampleHold: 0,
  bitCrush: 0
};

const DEFAULT_MODS = {
  panLfo: 0,
  clangRatio: 1.41,
  humanize: 0,
  kitPitch: 0,
  reverbType: 1,
  lfoSync: 'free'
};

// 18 Curated Simmons SDS-V Presets (Grouped, each with A1-A4 banks + optional kit/mods/crMode/syWave)
const PRESETS = [
  {
    group: 'Classic New Wave & 80s Pop',
    name: '01: Rio / Duran Hex Drive (128)',
    bpm: 128, swing: 54, steps: 16,
    mods: { humanize: 12 },
    a1: {
      acc: 'x.......x.......',
      flam:'................',
      bd:  'x...x...x...x...',
      sd:  '....A.......A...',
      ht:  '..x...x.........',
      mt:  '..........x..x..',
      lt:  '..............xx',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  'x...............',
      sy:  { 0: 36, 2: 36, 4: 39, 6: 36, 8: 43, 10: 41, 12: 39, 14: 38 }
    },
    a2: {
      acc: 'x.......x.......',
      flam:'..............x.',
      bd:  'x..xx...x...x...',
      sd:  '....A.......A..x',
      ht:  '..x...x...x.....',
      mt:  '............x...',
      lt:  '..............Ax',
      cy:  'x.x.x.x.x.x.x.xx',
      sy:  { 0: 36, 2: 48, 4: 39, 6: 36, 8: 43, 10: 46, 12: 43, 14: 41 }
    },
    a3: {
      acc: 'x...x...x...x...',
      bd:  'x...x..xx...x...',
      sd:  '....A.......A...',
      ht:  'x.x.......x.....',
      mt:  '....x.x.....x...',
      lt:  '........x.x...xx',
      cy:  'x.x.x.x.x.x.x.x.',
      sy:  { 0: 41, 3: 41, 6: 44, 8: 43, 11: 39, 14: 38 }
    },
    a4: {
      acc: 'x.......x.......',
      flam:'....x...........',
      bd:  'x...x...x.......',
      sd:  '....A.......A...',
      ht:  'xx..............',
      mt:  '..xx....x.x.....',
      lt:  '............xxAA',
      cy:  'x...x...x...x...',
      cr:  '............x...',
      sy:  { 0: 43, 4: 43, 8: 46, 12: 48, 14: 46 }
    }
  },
  {
    group: 'Classic New Wave & 80s Pop',
    name: '02: Sheffield Electro / League (118)',
    bpm: 118, swing: 50, steps: 16, syActive: true, syWave: 1,
    kit: { bd: { decay: 0.35, bend: 1.45 }, sd: { noiseLvl: -6, decay: 0.28 }, sy: { res: 3.2 } },
    a1: {
      acc: 'x.......x.......',
      bd:  'x..x..x...x.....',
      sd:  '....A.......A...',
      ht:  '..x.............',
      mt:  '........x.......',
      lt:  '............x.x.',
      cy:  'x.x.x.x.x.x.x.x.',
      sy:  { 0: 36, 4: 36, 8: 39, 10: 41, 12: 43, 14: 41 }
    },
    a2: {
      acc: 'x.......x...x...',
      flam:'............x...',
      bd:  'x..x..x...x..x..',
      sd:  '....A.......A...',
      ht:  '..x...x.........',
      mt:  '..........x.....',
      lt:  '............AxA.',
      cy:  'x.x.x.x.x.x.x.xx',
      sy:  { 0: 36, 3: 36, 6: 39, 8: 43, 12: 44, 14: 43 }
    },
    a3: {
      acc: 'x...x...x...x...',
      bd:  'x...x...x...x...',
      sd:  '....A.......A...',
      ht:  '..x...x...x...x.',
      mt:  '................',
      lt:  'x.......x.......',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  'x...............',
      sy:  { 0: 41, 4: 41, 8: 43, 12: 48 }
    },
    a4: {
      acc: 'x.......x.......',
      flam:'................',
      bd:  'x..x..x...x.....',
      sd:  '....A.......A...',
      ht:  'x.x.............',
      mt:  '....x.x.........',
      lt:  '........x.x.A...',
      cy:  'x.x.x.x.x.x.x...',
      sy:  { 0: 43, 4: 46, 8: 48, 12: 46, 14: 43 }
    }
  },
  {
    group: 'Classic New Wave & 80s Pop',
    name: '03: Spandau Gold Tom Cascade (114)',
    bpm: 114, swing: 54, steps: 16, crMode: 'rev',
    mods: { humanize: 16, panLfo: 20, lfoSync: '1/8' },
    kit: { ht: { decay: 0.55, reverb: 38 }, mt: { decay: 0.62, reverb: 38 }, lt: { decay: 0.78, reverb: 40 } },
    a1: {
      acc: 'x.......x.......',
      flam:'................',
      bd:  'x.....x.x.......',
      sd:  '....A.......A...',
      ht:  '..........x.....',
      mt:  '............x...',
      lt:  '..............Ax',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '..............x.',
      sy:  { 0: 36, 6: 36, 8: 43, 12: 41 }
    },
    a2: {
      acc: 'x.......x.......',
      flam:'....x...........',
      bd:  'x.....x.x..x....',
      sd:  '....A.......A...',
      ht:  '..x.......x.....',
      mt:  '............x...',
      lt:  '..............AA',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '......x.......x.',
      sy:  { 0: 36, 6: 39, 8: 43, 12: 46 }
    }
  },
  {
    group: 'Classic New Wave & 80s Pop',
    name: '04: Synth-Pop Radio Hook (124)',
    bpm: 124, swing: 50, steps: 16, syActive: true, syWave: 1,
    kit: { sy: { res: 2.8, noiseTone: 2200 } },
    a1: {
      acc: 'x...x...x...x...',
      bd:  'x...x...x...x...',
      sd:  '....A.......A...',
      ht:  '.......x........',
      mt:  '.........x......',
      lt:  '.............x..',
      cy:  '..A...x...A...x.',
      sy:  { 0: 36, 2: 48, 4: 36, 6: 48, 8: 39, 10: 51, 12: 41, 14: 53 }
    },
    a2: {
      acc: 'x.......x.......',
      flam:'............x...',
      bd:  'x...x...x...x...',
      sd:  '....A.......A..x',
      ht:  '......x..x......',
      mt:  '...........x....',
      lt:  '.............AxA',
      cy:  'x.A.x.A.x.A.x.A.',
      cr:  'x...............',
      sy:  { 0: 36, 2: 48, 4: 39, 6: 51, 8: 43, 10: 55, 12: 46, 14: 58 }
    }
  },
  {
    group: 'Italo, Hi-NRG & Electro-Funk',
    name: '05: Italo Laser Toms (126)',
    bpm: 126, swing: 50, steps: 16, syActive: true, syWave: 2,
    kit: { bd: { bend: 1.85, pitch: 35 }, ht: { bend: 1.25 }, mt: { bend: 1.25 }, lt: { bend: 1.25 }, sy: { res: 4.2, sweep: 2200 } },
    a1: {
      acc: 'x...x...x...x...',
      bd:  'x...x...x...x...',
      sd:  '....A.......A...',
      ht:  '..A.......A.....',
      mt:  '......x.....x...',
      lt:  '..............AA',
      cy:  'x.xAx.xAx.xAx.xx',
      sy:  { 0: 36, 2: 48, 4: 36, 6: 48, 8: 43, 10: 55, 12: 41, 14: 53 }
    },
    a2: {
      acc: 'x...x...x...x...',
      flam:'............x...',
      bd:  'x...x...x...x...',
      sd:  '....A.......A...',
      ht:  'Ax..Ax..........',
      mt:  '......Ax..Ax....',
      lt:  '............AAAA',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  'x...............',
      sy:  { 0: 39, 2: 51, 4: 39, 6: 51, 8: 41, 10: 53, 12: 43, 14: 55 }
    }
  },
  {
    group: 'Italo, Hi-NRG & Electro-Funk',
    name: '06: Planet Simmons Electro (125)',
    bpm: 125, swing: 54, steps: 16, syActive: true,
    mods: { humanize: 10 },
    kit: { sd: { noiseTone: 4600, decay: 0.30 }, bd: { decay: 0.55, pitch: 31 } },
    a1: {
      acc: 'x.....x...x.....',
      bd:  'x..x..A...x.....',
      sd:  '....A.......A...',
      ht:  '........x.......',
      mt:  '..........x.....',
      lt:  '..............x.',
      cy:  'x.A.x.A.x.A.x.A.',
      sy:  { 0: 36, 3: 36, 6: 39, 8: 36, 12: 43, 14: 41 }
    },
    a2: {
      acc: 'x.....x...x...x.',
      flam:'..............x.',
      bd:  'x..x..A...x..x..',
      sd:  '....A.......A..x',
      ht:  '..x.....x.......',
      mt:  '..........x.....',
      lt:  '............x.A.',
      cy:  'x.xxx.xxx.xxx.xx',
      sy:  { 0: 36, 3: 48, 6: 39, 10: 41, 12: 43, 14: 46 }
    }
  },
  {
    group: 'Italo, Hi-NRG & Electro-Funk',
    name: '07: Boogie Hex Slap (112)',
    bpm: 112, swing: 62, steps: 16,
    mods: { humanize: 18 },
    a1: {
      acc: 'x...x...x...x...',
      bd:  'x..x..x...x.....',
      sd:  '....A.......A...',
      ht:  '.......x........',
      mt:  '.........x......',
      lt:  '............x.A.',
      cy:  'x.x.x.x.x.x.x.x.',
      sy:  { 0: 36, 2: 39, 4: 41, 7: 43, 8: 36, 11: 46, 14: 43 }
    },
    a2: {
      acc: 'x...x...x...x...',
      flam:'............x...',
      bd:  'x..x..x...x..x..',
      sd:  '....A.......A...',
      ht:  '..x....x........',
      mt:  '.........x.x....',
      lt:  '............A.AA',
      cy:  'x.A.x.A.x.A.x.A.',
      cr:  'x...............',
      sy:  { 0: 36, 2: 39, 4: 41, 7: 43, 8: 48, 11: 46, 14: 43 }
    }
  },
  {
    group: 'Prog, Odd-Time & Rock',
    name: '08: Bruford 7/8 Hex Matrix (134)',
    bpm: 134, swing: 50, steps: 7,
    mods: { humanize: 22 },
    a1: {
      acc: 'x..x.x..........',
      bd:  'x..x............',
      sd:  '..A..A..........',
      ht:  '.x..............',
      mt:  '....x...........',
      lt:  '......A.........',
      cy:  'xAxAxAx.........',
      cr:  'x...............',
      sy:  { 0: 36, 2: 43, 4: 41, 6: 39 }
    },
    a2: {
      acc: 'x..x.x..........',
      flam:'..x.............',
      bd:  'x...x...........',
      sd:  '..A...A.........',
      ht:  '.x..x...........',
      mt:  '.....x..........',
      lt:  '......A.........',
      cy:  'x.x.x.x.........',
      sy:  { 0: 36, 2: 48, 3: 46, 5: 43 }
    }
  },
  {
    group: 'Prog, Odd-Time & Rock',
    name: '09: Arena 5/4 Simmons Chase (138)',
    bpm: 138, swing: 50, steps: 5,
    mods: { humanize: 20 },
    a1: {
      acc: 'x..x............',
      bd:  'x..x............',
      sd:  '..A.x...........',
      ht:  '.x..............',
      mt:  '...x............',
      lt:  '....A...........',
      cy:  'xAxAx...........',
      sy:  { 0: 36, 2: 43, 4: 46 }
    },
    a2: {
      acc: 'x..x............',
      flam:'....x...........',
      bd:  'x..x............',
      sd:  '..A.............',
      ht:  '.Ax.............',
      mt:  '...x............',
      lt:  '....A...........',
      cy:  'x.x.x...........',
      cr:  'x...............',
      sy:  { 0: 36, 2: 48, 4: 43 }
    }
  },
  {
    group: 'Prog, Odd-Time & Rock',
    name: '10: 12/8 Power Ballad Fill (96)',
    bpm: 96, swing: 50, steps: 12,
    mods: { humanize: 16 },
    kit: { sd: { decay: 0.34, reverb: 42 }, lt: { decay: 0.85, reverb: 38 } },
    a1: {
      acc: 'x.....x.........',
      flam:'......x.........',
      bd:  'x..x..x..x......',
      sd:  '......A.........',
      ht:  '........x.......',
      mt:  '.........xx.....',
      lt:  '...........A....',
      cy:  'x..x..x..x......',
      cr:  'x...............',
      sy:  { 0: 36, 6: 41, 9: 43 }
    },
    a2: {
      acc: 'x.....x.........',
      flam:'......x...x.....',
      bd:  'x..x..x.........',
      sd:  '......A.........',
      ht:  '.......AA.......',
      mt:  '.........AA.....',
      lt:  '...........A....',
      cy:  'x.xx.xx.xx.x....',
      sy:  { 0: 36, 6: 43, 9: 46 }
    }
  },
  {
    group: 'Industrial, EBM & Darkwave',
    name: '11: EBM Body Hammer (130)',
    bpm: 130, swing: 50, steps: 16, syActive: true, syWave: 1,
    mods: { clang: 120, clangRatio: 1.41, bitCrush: 15 },
    kit: { bd: { pitch: 31, bend: 1.5 }, sd: { noiseTone: 2900, decay: 0.22 }, sy: { res: 4.8, sweep: 2400 } },
    a1: {
      acc: 'x...x...x...x...',
      bd:  'A...x...A...x...',
      sd:  '....A.......A...',
      ht:  '..x.......x.....',
      mt:  '......x.........',
      lt:  '............x.A.',
      cy:  '..x...x...x...x.',
      sy:  { 0: 36, 2: 36, 4: 37, 6: 36, 8: 36, 10: 39, 12: 37, 14: 36 }
    },
    a2: {
      acc: 'x...x...x...x...',
      flam:'............x...',
      bd:  'A..xx...A..xx...',
      sd:  '....A.......A..x',
      ht:  '..x...x.........',
      mt:  '........x.x.....',
      lt:  '............x.A.',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  'x...............',
      sy:  { 0: 36, 2: 37, 4: 39, 6: 37, 8: 36, 10: 43, 12: 41, 14: 37 }
    }
  },
  {
    group: 'Industrial, EBM & Darkwave',
    name: '12: Metallic Factory Stomp (122)',
    bpm: 122, swing: 50, steps: 16,
    mods: { clang: 260, clangRatio: 2.35, wobble: 8, filtChop: 1200, lfoSync: '1/8' },
    a1: {
      acc: 'x...x...x...x...',
      bd:  'A.....x.A.......',
      sd:  '....A.......A...',
      ht:  '..x.......x.....',
      mt:  '........x.......',
      lt:  '............x.A.',
      cy:  'x...x...x...x...',
      cr:  'x...............',
      sy:  { 0: 36, 4: 36, 8: 42, 12: 37 }
    },
    a2: {
      acc: 'x...x...x...x...',
      flam:'....x.......x...',
      bd:  'A..x..x.A..x....',
      sd:  '....A.......A...',
      ht:  '..x...x.........',
      mt:  '........x.x.....',
      lt:  '............AA..',
      cy:  'x.x.x.x.x.x.x.x.',
      sy:  { 0: 36, 4: 42, 8: 43, 12: 37 }
    }
  },
  {
    group: 'Industrial, EBM & Darkwave',
    name: '13: Goth Cavern Toms (116)',
    bpm: 116, swing: 50, steps: 16, crMode: 'rev',
    mods: { reverbType: 3, panLfo: 25, lfoSync: '1/4' },
    kit: { ht: { reverb: 55 }, mt: { reverb: 55 }, lt: { reverb: 60 }, sd: { reverb: 50 } },
    a1: {
      acc: 'x.......x.......',
      bd:  'x..x....x..x....',
      sd:  '....A.......A...',
      ht:  '.......x........',
      mt:  '..........x.....',
      lt:  '............AA..',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '..............x.',
      sy:  { 0: 36, 4: 43, 8: 44, 12: 43 }
    },
    a2: {
      acc: 'x.......x.......',
      flam:'............x...',
      bd:  'x..x....x..x..x.',
      sd:  '....A.......A...',
      ht:  '..x....x........',
      mt:  '..........x.....',
      lt:  '............AA..',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '......x.......x.',
      sy:  { 0: 36, 4: 44, 8: 48, 12: 43 }
    }
  },
  {
    group: 'Experimental & Circuit-Bent',
    name: '14: Wobble & Noise Stutter (124)',
    bpm: 124, swing: 58, steps: 16, syActive: true, crMode: 'rev',
    mods: { wobble: 12, filtChop: 1800, noiseStutter: 16, panLfo: 45, lfoSync: '1/16' },
    a1: {
      acc: 'x...x...x...x...',
      bd:  'x...x...x...x...',
      sd:  '....A.......A...',
      ht:  '..x...x.........',
      mt:  '..........x.....',
      lt:  '............x.x.',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '..............x.',
      sy:  { 0: 36, 3: 48, 6: 43, 8: 39, 11: 46, 14: 41 }
    },
    a2: {
      acc: 'x...x...x...x...',
      flam:'........x.......',
      bd:  'x..x..x.x..x..x.',
      sd:  '....A.......A...',
      ht:  '..A...x...A.....',
      mt:  '..........x.x...',
      lt:  '..............AA',
      cy:  'x.xxx.xxx.xxx.xx',
      sy:  { 0: 36, 3: 51, 6: 43, 8: 41, 11: 48, 14: 43 }
    }
  },
  {
    group: 'Experimental & Circuit-Bent',
    name: '15: Starved Clock Glitch (132)',
    bpm: 132, swing: 50, steps: 16,
    mods: { sampleHold: 0.35, bitCrush: 42, wobble: 18, clang: 190, clangRatio: 2.75, humanize: 30 },
    kit: { bd: { bend: 3.5 }, ht: { bend: 2.8 }, lt: { bend: -2.2 } },
    a1: {
      acc: 'x..x..x...x..x..',
      bd:  'x..x..x...x.....',
      sd:  '....A....x..A...',
      ht:  '.x......x.....x.',
      mt:  '...x......x.....',
      lt:  '......x......A..',
      cy:  'x.xx.xx.x.xx.xx.',
      sy:  { 0: 36, 2: 50, 5: 37, 8: 48, 10: 39, 13: 55 }
    },
    a2: {
      acc: 'x..x..x...x..x..',
      flam:'..x......x......',
      bd:  'x..A..x...x..x..',
      sd:  '....A....x..A...',
      ht:  '.Ax.....x.....x.',
      mt:  '...x..x...x.....',
      lt:  '......A......Ax.',
      cy:  'xxxxxxxxxxxxxxxx',
      cr:  'x...............',
      sy:  { 0: 36, 2: 55, 5: 39, 8: 50, 10: 37, 13: 48 }
    }
  },
  {
    group: 'Experimental & Circuit-Bent',
    name: '16: 8-Octave Laser Meltdown (140)',
    bpm: 140, swing: 50, steps: 16,
    mods: { wobble: 28, filtChop: 2800, clang: 340, clangRatio: 3.25, sampleHold: 0.22, panLfo: 65, lfoSync: '1/16' },
    kit: { bd: { bend: 7.5, decay: 0.55 }, ht: { bend: -3.5 }, mt: { bend: 5.5 }, lt: { bend: 5.0 } },
    a1: {
      acc: 'x.x.x.x.x.x.x.x.',
      bd:  'x...x...x...x...',
      sd:  '..A...x...A...x.',
      ht:  'x..x..x..x..x...',
      mt:  '.x..x..x..x..x..',
      lt:  '..x..x..x..x..AA',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  'x...............',
      sy:  { 0: 36, 4: 48, 8: 60, 12: 43 }
    },
    a2: {
      acc: 'x.x.x.x.x.x.x.x.',
      flam:'................',
      bd:  'A...A...A...A...',
      sd:  '..A...A...A...A.',
      ht:  'Ax.Ax.Ax.Ax.....',
      mt:  '.Ax.Ax.Ax.Ax....',
      lt:  '............x.AA',
      cy:  'xxxxxxxxxxxxxxxx',
      sy:  { 0: 48, 4: 60, 8: 43, 12: 36 }
    }
  },
  {
    group: 'Experimental & Circuit-Bent',
    name: '17: Ambient Simmons Dub (92)',
    bpm: 92, swing: 62, steps: 16, crMode: 'rev', syWave: 0,
    mods: { reverbType: 3, filtChop: 900, panLfo: 55, lfoSync: '1/8', humanize: 20 },
    kit: {
      bd: { decay: 0.65, reverb: 30 },
      ht: { decay: 0.72, reverb: 62, chorus: 35 },
      mt: { decay: 0.80, reverb: 62, chorus: 35 },
      lt: { decay: 0.95, reverb: 65, chorus: 35 },
      sy: { res: 1.4, decay: 0.55, reverb: 45 }
    },
    a1: {
      acc: 'x.......x.......',
      flam:'....x...........',
      bd:  'x.........x.....',
      sd:  '....A.......x...',
      ht:  '..x.............',
      mt:  '........x.......',
      lt:  '..............A.',
      cy:  'x...x...x...x...',
      cr:  '..............x.',
      sy:  { 0: 36, 6: 43, 8: 41, 14: 39 }
    },
    a2: {
      acc: 'x.......x.......',
      flam:'............x...',
      bd:  'x.....x...x.....',
      sd:  '....A.......A...',
      ht:  '..x.....x.......',
      mt:  '..........x.....',
      lt:  '..............AA',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '......x.......x.',
      sy:  { 0: 36, 6: 41, 8: 39, 14: 43 }
    }
  },
  {
    group: 'Experimental & Circuit-Bent',
    name: '18: Blank Canvas (Init)',
    bpm: 120, swing: 50, steps: 16,
    a1: {
      acc: '................',
      bd:  'x...x...x...x...',
      sd:  '....x.......x...',
      ht:  '................',
      mt:  '................',
      lt:  '................',
      cy:  'x.x.x.x.x.x.x.x.',
      cr:  '................',
      sy:  {}
    }
  }
];

function createBlankBank() {
  const bank = {
    acc: Array(STEPS).fill(false),
    flam: Array(STEPS).fill(false),
    tracks: {},
    syNotes: Array(STEPS).fill(null)
  };
  for (const m of MODULES) bank.tracks[m.id] = Array(STEPS).fill(0);
  return bank;
}

function parseStr16(str, asLevel = false) {
  const arr = Array(STEPS).fill(asLevel ? 0 : false);
  if (!str) return arr;
  for (let i = 0; i < Math.min(STEPS, str.length); i++) {
    const ch = str[i];
    if (asLevel) {
      arr[i] = (ch === 'A' || ch === '2') ? 2 : (ch === 'x' || ch === 'X' || ch === '1') ? 1 : 0;
    } else {
      arr[i] = ch === 'x' || ch === 'X' || ch === '1';
    }
  }
  return arr;
}

function encodeBank(bank) {
  const acc = bank.acc.map(v => (v ? 'x' : '.')).join('');
  const flam = bank.flam.map(v => (v ? 'x' : '.')).join('');
  const tracks = {};
  for (const m of MODULES) {
    tracks[m.id] = bank.tracks[m.id].map(v => (v === 2 ? 'A' : v ? 'x' : '.')).join('');
  }
  const sy = {};
  bank.syNotes.forEach((n, i) => { if (n !== null) sy[i] = n; });
  return { acc, flam, tracks, sy };
}

function decodeBank(raw) {
  const b = createBlankBank();
  if (!raw) return b;
  b.acc = parseStr16(raw.acc, false);
  b.flam = parseStr16(raw.flam, false);
  for (const m of MODULES) {
    const str = raw.tracks ? raw.tracks[m.id] : raw[m.id];
    b.tracks[m.id] = parseStr16(str, true);
  }
  if (raw.sy) {
    for (const [k, v] of Object.entries(raw.sy)) {
      const idx = parseInt(k, 10);
      if (idx >= 0 && idx < STEPS && Number.isFinite(v)) {
        b.syNotes[idx] = v;
        b.tracks.sy[idx] = 1;
      }
    }
  }
  return b;
}

function defaultKit() {
  const k = {};
  for (const m of MODULES) {
    k[m.id] = {
      ...m.defaults,
      ...MOD_FX_DEFAULTS,
      res: m.defaults.res ?? m.noiseRes ?? 1.0,
      filtMode: (m.id === 'cy' || m.id === 'cr') ? '2,1' : '1,1'
    };
  }
  return k;
}

const state = {
  playing: false,
  recording: false,
  bpm: 122,
  steps: 16,
  swing: 54,
  accentGain: 3.5,
  masterDb: -2.0,
  activeBank: 0,
  cuedBank: null,
  chainMode: false,
  chainOrder: [0, 1, 2, 3],
  chainPos: 0,
  selectedMod: 0,
  accentMode: false,
  flamMode: false,
  syScale: 'minor',
  syWave: 2,
  cyMode: 'hat',
  crMode: 'crash',
  lockKit: false,
  presetIndex: 0,
  playStep: -1,
  kit: defaultKit(),
  mods: { ...DEFAULT_MODS },
  mutes: Object.fromEntries(MODULES.map(m => [m.id, false])),
  solos: Object.fromEntries(MODULES.map(m => [m.id, false])),
  banks: Array.from({ length: BANKS }, createBlankBank),
  undoClearSnapshot: null,
  undoBendSnapshot: null,
  midiOutId: '',
  midiOutPort: null,
  midiCh: 9,
  midiInId: 'all',
  midiInCh: -1
};

let audioCtx = null;
let workletNode = null;
let analyserNode = null;
let workletReady = false;
let engineBooting = null;
let schedTimer = null;
let nextStepTime = 0;
let currentStep = 0;
let scopeTimer = null;

// DOM refs
const $ = (id) => document.getElementById(id);
const toastEl = $('statusToast');
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
}

function appendRepl(line) {
  const out = $('replOutput');
  if (!out) return;
  out.textContent += (out.textContent ? '\n' : '') + line;
  out.scrollTop = out.scrollHeight;
}

// SKODE GENERATION
function modConfigLines(mod, params, kitPitch = 0) {
  const lines = [];
  const pitch = Math.max(12, Math.min(108, params.pitch + kitPitch));
  const dec = Math.max(0.03, params.decay);
  const pDec = Math.max(0.025, dec * 0.71);
  const nDec = Math.max(0.03, dec * (mod.noiseRatio || 0.55));
  const fDec = Math.max(0.02, nDec * 0.58);

  if (mod.id === 'sy') {
    const syW = state.syWave ?? mod.toneWave;
    const syRes = params.res ?? 1.8;
    const syFm = params.filtMode || '1,1';
    lines.push(
      `voice ${mod.vTone} wave ${syW} midi_note ${pitch} amp ${params.toneLvl.toFixed(1)} ` +
      `env 0 0.002 ${dec.toFixed(3)} 0 0.03 env 2 0.001 ${pDec.toFixed(3)} 0 0.02 pitch_env_depth ${params.bend.toFixed(2)} ` +
      `filter_mode ${syFm} filter_freq ${Math.round(params.noiseTone)} filter_res ${syRes.toFixed(2)} filter_env_depth ${Math.round(params.sweep)} ` +
      `env 1 0.001 ${fDec.toFixed(3)} 0 0.02 pan ${params.pan.toFixed(2)} chorus ${(params.chorus / 100).toFixed(2)} reverb ${(params.reverb / 100).toFixed(2)}`,
      `voice ${mod.vTone} [${mod.code} ${mod.name}] vt`
    );
    return lines;
  }

  if (mod.id === 'cy' || mod.id === 'cr') {
    const mode = mod.id === 'cr' ? state.crMode : 'hat';
    const revAtk = Math.min(1.25, Math.max(0.09, dec * 0.85));
    const cyEnv = mode === 'rev'
      ? `env 0 ${revAtk.toFixed(3)} 0.015 0 0.015 env 1 ${revAtk.toFixed(3)} 0.015 0 0.015`
      : mode === 'crash'
        ? `env 0 0.002 ${Math.max(0.35, dec).toFixed(3)} 0 0.050 env 1 0.002 ${Math.max(0.20, fDec).toFixed(3)} 0 0.04`
        : `env 0 0.001 ${dec.toFixed(3)} 0 0.018 env 1 0.001 ${fDec.toFixed(3)} 0 0.015`;
    const metalEnv = mode === 'rev'
      ? `env 0 ${revAtk.toFixed(3)} 0.015 0 0.015`
      : mode === 'crash'
        ? `env 0 0.002 ${Math.max(0.28, nDec).toFixed(3)} 0 0.04`
        : `env 0 0.001 ${nDec.toFixed(3)} 0 0.015`;
    const cyFm = mode === 'rev' ? '1,1' : (params.filtMode || '2,1');
    const cyRes = mode === 'rev' ? Math.max(2.4, params.res ?? mod.noiseRes) : (params.res ?? mod.noiseRes);
    const cyFilt = mode === 'rev'
      ? `filter_mode ${cyFm} filter_freq ${Math.min(5800, Math.round(params.noiseTone))} filter_res ${cyRes.toFixed(2)} filter_env_depth ${Math.max(2400, Math.round(params.sweep))}`
      : `filter_mode ${cyFm} filter_freq ${Math.round(params.noiseTone)} filter_res ${cyRes.toFixed(2)} filter_env_depth ${Math.round(params.sweep)}`;
    const revFm = mode === 'rev' ? ` freq_mod_mode 2 freq_mod ${mod.vNoise},320,0` : ' freq_mod_mode 0';
    const revClick = mode === 'rev' ? -36 : params.clickLvl;
    lines.push(
      `voice ${mod.vTone} wave 6 amp ${params.toneLvl.toFixed(1)} ${cyFilt} ` +
      `${cyEnv}${revFm} ` +
      `pan ${params.pan.toFixed(2)} chorus ${(params.chorus / 100).toFixed(2)} reverb ${(params.reverb / 100).toFixed(2)} crush 6 ` +
      `voice_link_gate ${mod.vNoise},${mod.vClick} voice_link_sync ${mod.vNoise},${mod.vClick}`,
      `voice ${mod.vTone} [${mod.code}_CYM] vt`,
      `voice ${mod.vNoise} wave 1 midi_note ${pitch} freq_ratio 1.47 amp ${(params.noiseLvl - 4).toFixed(1)} ` +
      `filter_mode 2,1 filter_freq 5400 filter_res 2.2 ` +
      `${metalEnv} env 2 0.001 ${pDec.toFixed(3)} 0 0.02 pitch_env_depth ${params.bend.toFixed(2)} pan ${params.pan.toFixed(2)} crush 6`,
      `voice ${mod.vNoise} [${mod.code}_METAL] vt`,
      `voice ${mod.vClick} wave 6 amp ${revClick.toFixed(1)} ` +
      `filter_mode 1,1 filter_freq ${mod.clickFreq} filter_res ${mod.clickRes} env 0 0.0005 0.006 0 0.002 ` +
      `pan ${params.pan.toFixed(2)}`,
      `voice ${mod.vClick} [${mod.code}_CLICK] vt`
    );
    return lines;
  }
  lines.push(
    `voice ${mod.vTone} wave ${mod.toneWave} midi_note ${pitch} amp ${params.toneLvl.toFixed(1)} ` +
    `env 0 0.001 ${dec.toFixed(3)} 0 0.02 env 2 0.001 ${pDec.toFixed(3)} 0 0.02 pitch_env_depth ${params.bend.toFixed(2)} ` +
    `pan ${params.pan.toFixed(2)} chorus ${(params.chorus / 100).toFixed(2)} reverb ${(params.reverb / 100).toFixed(2)} ` +
    `voice_link_gate ${mod.vNoise},${mod.vClick} voice_link_sync ${mod.vNoise},${mod.vClick}`,
    `voice ${mod.vTone} [${mod.code}_TONE] vt`
  );

  // Noise voice
  const noiseMode = params.filtMode || '1,1';
  const noiseRes = params.res ?? mod.noiseRes;
  lines.push(
    `voice ${mod.vNoise} wave 6 amp ${params.noiseLvl.toFixed(1)} ` +
    `filter_mode ${noiseMode} filter_freq ${Math.round(params.noiseTone)} filter_res ${noiseRes.toFixed(2)} ` +
    `env 0 0.001 ${nDec.toFixed(3)} 0 0.02 env 1 0.001 ${fDec.toFixed(3)} 0 0.02 filter_env_depth ${Math.round(params.sweep)} ` +
    `pan ${params.pan.toFixed(2)} chorus ${(params.chorus / 100).toFixed(2)} reverb ${(params.reverb / 100).toFixed(2)}`,
    `voice ${mod.vNoise} [${mod.code}_NOISE] vt`
  );

  // Click transient voice (6ms SDS-V impact click)
  lines.push(
    `voice ${mod.vClick} wave 6 amp ${params.clickLvl.toFixed(1)} ` +
    `filter_mode 1,1 filter_freq ${mod.clickFreq} filter_res ${mod.clickRes} env 0 0.0005 0.006 0 0.002 ` +
    `pan ${params.pan.toFixed(2)}`,
    `voice ${mod.vClick} [${mod.code}_CLICK] vt`
  );

  return lines;
}

function syncedLfoHz(freeHz) {
  const sync = state.mods.lfoSync || 'free';
  if (sync === 'free') return freeHz;
  const bps = state.bpm / 60;
  if (sync === '1/4') return bps;
  if (sync === '1/8') return bps * 2;
  if (sync === '1/16') return bps * 4;
  if (sync === '1/8T') return bps * 3;
  return freeHz;
}

function modFxLines(mod, params) {
  const m = state.mods;
  const lines = [];
  const filtHz = syncedLfoHz(40).toFixed(2);
  const ampHz = syncedLfoHz(35).toFixed(2);
  const panHz = syncedLfoHz(2.4).toFixed(2);
  const panDepth = (m.panLfo / 100).toFixed(2);
  const wobble = Number(params.wobble || 0);
  const clang = Math.round(params.clang || 0);
  const filtChop = Math.round(params.filtChop || 0);
  const stutter = Math.round(params.noiseStutter || 0);
  const crush = Number(params.bitCrush || 0);

  const pitchTarget = (mod.id === 'cy' || mod.id === 'cr') ? mod.vNoise : mod.vTone;
  lines.push(`voice ${pitchTarget} lfo PITCH 27.5 ${wobble.toFixed(2)} SIN`);
  lines.push(`voice ${mod.vTone} lfo PAN ${panHz} ${panDepth} SIN`);

  if (mod.id === 'sy') {
    if (clang > 0) {
      lines.push(`voice ${mod.vTone} freq_mod_mode 2 freq_mod 20,${clang},0 voice_link_gate 20 voice_link_sync 20`);
    } else {
      lines.push(`voice ${mod.vTone} freq_mod_mode 0 voice_link_gate -1 voice_link_sync -1`);
    }
  } else {
    if (clang > 0) {
      lines.push(`voice ${pitchTarget} freq_mod_mode 2 freq_mod 20,${clang},0`);
      lines.push(`voice ${mod.vTone} voice_link_gate ${mod.vNoise},${mod.vClick},20 voice_link_sync ${mod.vNoise},${mod.vClick},20`);
    } else {
      lines.push(`voice ${pitchTarget} freq_mod_mode 0`);
      lines.push(`voice ${mod.vTone} voice_link_gate ${mod.vNoise},${mod.vClick} voice_link_sync ${mod.vNoise},${mod.vClick}`);
    }
  }

  const fxTarget = (mod.vNoise >= 0 && mod.id !== 'cy' && mod.id !== 'cr') ? mod.vNoise : mod.vTone;
  lines.push(`voice ${fxTarget} lfo FILT ${filtHz} ${filtChop} SQR lfo AMP ${ampHz} ${stutter} SQR`);

  const sh = Number(params.sampleHold || 0).toFixed(3);
  const bcBits = crush > 0 ? Math.max(1, Math.round(9 - crush / 12)) : 0;
  for (const v of [mod.vTone, mod.vNoise, mod.vClick]) {
    if (v < 0) continue;
    const vBc = (mod.id === 'cy' || mod.id === 'cr') && bcBits === 0 ? 6 : bcBits;
    const crushCmd = vBc > 0 ? `crush ${vBc},1` : 'crush 0';
    lines.push(`voice ${v} sample_hold ${sh} ${crushCmd}`);
  }
  return lines;
}

let lastReverbType = -1;
function buildModsLines() {
  const m = state.mods;
  const lines = [];
  // Silent FM metallic clang source (v20 from sdsv_mod_demo.sk)
  lines.push(`voice 20 wave 0 mute 1 amp 0 freq_ratio ${(m.clangRatio || 1.41).toFixed(2)} env 0 0.001 0.15 0 0.02`);
  lines.push('voice 20 [CLANG_MOD] vt');
  if (m.reverbType !== lastReverbType) {
    lastReverbType = m.reverbType;
    lines.push(`reverb ${m.reverbType} 0.22 0.35 0.42`);
  }
  lines.push(`V ${state.masterDb.toFixed(1)}`);

  const humAmt = ((m.humanize || 0) / 100).toFixed(2);
  for (const v of [0, 3, 6, 9, 12, 15, 21]) {
    lines.push(`voice ${v} humanize ${humAmt}`);
  }
  lines.push('voice 18 humanize 0');

  for (const mod of MODULES) {
    lines.push(...modFxLines(mod, state.kit[mod.id]));
  }
  return lines;
}

function buildMuteLines() {
  const lines = [];
  for (const m of MODULES) {
    const muted = isModuleAudible(m.id) ? 0 : 1;
    lines.push(`voice ${m.vTone} mute ${muted}`);
    if (m.vNoise >= 0) lines.push(`voice ${m.vNoise} mute ${muted}`);
    if (m.vClick >= 0) lines.push(`voice ${m.vClick} mute ${muted}`);
  }
  return lines;
}

function buildStepProgram(bankIdx, stepIdx) {
  const bank = state.banks[bankIdx];
  if (!bank) return '';
  const isGlobalAcc = bank.acc[stepIdx];
  const isFlam = bank.flam[stepIdx];
  const toks = [];
  const flamToks = [];
  for (const mod of MODULES) {
    const st = bank.tracks[mod.id][stepIdx];
    if (!st) continue;
    const isAcc = isGlobalAcc || st === 2;
    const vel = isAcc ? Math.min(1.25, 0.8 + state.accentGain * 0.07) : 0.78;
    if (mod.id === 'sy') {
      const note = Math.max(12, Math.min(108, (bank.syNotes[stepIdx] ?? state.kit.sy.pitch) + state.mods.kitPitch));
      toks.push(`v${mod.vTone} n${note} l${vel.toFixed(2)}`);
    } else {
      toks.push(`v${mod.vTone} l${vel.toFixed(2)}`);
      if (isFlam && (mod.id === 'sd' || mod.id === 'ht' || mod.id === 'mt' || mod.id === 'lt')) {
        flamToks.push(`v${mod.vTone} l${(vel * 0.62).toFixed(2)}`);
      }
    }
  }
  if (flamToks.length) {
    toks.push('~0.026', ...flamToks);
  }
  return toks.join(' ');
}

function buildBankPatternLines(bankIdx) {
  const patId = bankIdx + 1;
  const lines = [
    `y ${patId}`,
    `yl ${state.steps}`,
    `pat/swing ${state.swing}`,
    'pattern_events 1'
  ];
  for (let s = 0; s < state.steps; s++) {
    const prog = buildStepProgram(bankIdx, s);
    lines.push(`[${prog}] ${s} x`);
  }
  return lines;
}

function parseChainOrder(str) {
  const out = [];
  const re = /[Aa]?([1-4])/g;
  let m;
  while ((m = re.exec(String(str || ''))) !== null && out.length < 16) {
    out.push(Number(m[1]) - 1);
  }
  return out.length ? out : [0, 1, 2, 3];
}

function formatChainOrder(arr) {
  return (Array.isArray(arr) && arr.length ? arr : [0, 1, 2, 3])
    .map(i => `A${i + 1}`)
    .join(' ');
}

function buildSceneChainLines() {
  const lines = [
    '(1) scene/def 0',
    '(2) scene/def 1',
    '(3) scene/def 2',
    '(4) scene/def 3'
  ];
  const order = state.chainOrder && state.chainOrder.length ? state.chainOrder : [0, 1, 2, 3];
  const curPos = state.chainPos % order.length;
  const curScene = order[curPos];
  const nextScene = order[(curPos + 1) % order.length];
  for (let i = 0; i < BANKS; i++) {
    let next = i;
    if (state.chainMode) {
      if (i === curScene) {
        next = nextScene;
      } else {
        const idx = order.indexOf(i);
        next = idx >= 0 ? order[(idx + 1) % order.length] : (i + 1) % BANKS;
      }
    }
    lines.push(`scene/chain ${i} ${state.chainMode ? 1 : 0} ${next}`);
  }
  return lines;
}

function buildFullSkScript(includePatterns = false, forExport = false) {
  const lines = [
    `// SK-SDSV v${SK_SDSV_VERSION} — Simmons SDS-V Skode Patch`,
    `tempo ${state.bpm}`,
    `V ${state.masterDb.toFixed(1)}`
  ];
  for (let v = 0; v <= 23; v++) {
    lines.push(`voice_reset ${v}`);
  }
  for (const mod of MODULES) {
    lines.push(...modConfigLines(mod, state.kit[mod.id], state.mods.kitPitch));
  }
  lines.push(...buildModsLines());
  lines.push(...buildMuteLines());
  if (includePatterns) {
    lines.push('// --- A1-A4 PATTERNS & SCENES ---');
    for (let b = 0; b < BANKS; b++) lines.push(...buildBankPatternLines(b));
    lines.push(...buildSceneChainLines());
    lines.push(`y ${state.activeBank + 1}`);
    if (forExport) lines.push(`scene/now ${state.activeBank}`);
  }
  return lines.join('\n');
}

function sendSkode(code, silent = false) {
  if (!workletReady || !workletNode) return;
  const type = silent ? 'ui_cmd' : 'cmd';
  for (const raw of code.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('//')) continue;
    workletNode.port.postMessage({ type, text: line });
  }
}

function sendAtomicScript(script) {
  if (!workletReady || !workletNode) return;
  workletNode.port.postMessage({ type: 'script', script, cmd: '[/song.sk] /ls' });
}

// ENGINE INIT (AudioWorklet, zero SharedArrayBuffer)
async function ensureEngine() {
  if (workletReady) {
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    return;
  }
  if (engineBooting) return engineBooting;
  engineBooting = (async () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC({ latencyHint: 'interactive' });
    await audioCtx.audioWorklet.addModule('skred_worklet_processor.js');
    const wasmResp = await fetch('skred_worklet_engine.wasm');
    const wasmBinary = await wasmResp.arrayBuffer();

    workletNode = new AudioWorkletNode(audioCtx, 'skred-worklet-processor', {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: {
        wasmBinary,
        sampleRate: audioCtx.sampleRate
      }
    });
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 256;
    workletNode.connect(analyserNode);
    analyserNode.connect(audioCtx.destination);

    await new Promise((resolve, reject) => {
      workletNode.port.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg) return;
        if (msg.type === 'ready') {
          workletReady = true;
          resolve();
        } else if (msg.type === 'error') {
          appendRepl(`[err] ${msg.error || msg.message}`);
          reject(new Error(msg.error || 'Worklet error'));
        } else if (msg.type === 'log_lines' && Array.isArray(msg.lines)) {
          msg.lines.forEach(l => appendRepl(typeof l === 'string' ? l : (l.text ?? JSON.stringify(l))));
        } else if (msg.type === 'log' && (msg.text || msg.line)) {
          appendRepl(msg.text || msg.line);
        } else if (msg.type === 'events' && Array.isArray(msg.events)) {
          for (const evt of msg.events) {
            if (evt.t === 5) { // PATTERN_START (step 0)
              if (state.playing) {
                state.playStep = 0;
                updatePlayheadUI(0);
                flashPadLedsForStep(0);
                sendStepMidiOut(0);
                if (state.chainMode && state.chainOrder.length) {
                  const curPos = state.chainPos % state.chainOrder.length;
                  const curScene = state.chainOrder[curPos];
                  const nextPos = (curPos + 1) % state.chainOrder.length;
                  const nextScene = state.chainOrder[nextPos];
                  sendSkode(`scene/chain ${curScene} 1 ${nextScene}`, true);
                  state.chainPos = nextPos;
                  state.cuedBank = nextScene !== curScene ? nextScene : null;
                  updateBankButtons();
                }
              }
            } else if (evt.t === 9) { // PATTERN_STEP
              if (state.playing) {
                state.playStep = evt.s;
                updatePlayheadUI(evt.s);
                flashPadLedsForStep(evt.s);
                sendStepMidiOut(evt.s);
              }
            } else if (evt.t === 17 && evt.p >= 0 && evt.p < BANKS) { // SCENE_CHANGE
              state.cuedBank = null;
              if (state.activeBank !== evt.p) {
                state.activeBank = evt.p;
                renderGrid();
                renderStepKeys();
              }
              updateBankButtons();
            }
          }
        }
      };
    });

    sendAtomicScript(buildFullSkScript(true, false));
    startScope();
  })();
  return engineBooting;
}

// VOICE AUDITION & STEP TRIGGERING
function isModuleAudible(modId) {
  const anySolo = Object.values(state.solos).some(Boolean);
  if (anySolo) return !!state.solos[modId];
  return !state.mutes[modId];
}

function triggerModule(mod, velocity = 0.82, midiNoteOverride = null, delaySec = 0) {
  if (!workletReady) return;
  const v = mod.vTone;
  const vel = Math.max(0.05, Math.min(1.25, velocity));
  const prefix = delaySec > 0 ? `~${delaySec.toFixed(4)} ` : '';
  if (midiNoteOverride !== null && mod.id === 'sy') {
    const note = Math.max(12, Math.min(108, midiNoteOverride + state.mods.kitPitch));
    sendSkode(`${prefix}voice ${v} midi_note ${note} l${vel.toFixed(2)}`);
  } else {
    sendSkode(`${prefix}voice ${v} l${vel.toFixed(2)}`);
  }
  sendMidiTrigger(mod, vel, midiNoteOverride);
}

function sendMidiTrigger(mod, velocity, midiNoteOverride) {
  if (!state.midiOutPort) return;
  const note = midiNoteOverride !== null ? midiNoteOverride : mod.midiNoteOut;
  const vel = Math.max(1, Math.min(127, Math.round(velocity * 127)));
  const ch = state.midiCh & 0x0f;
  try {
    state.midiOutPort.send([0x90 | ch, note & 0x7f, vel]);
    setTimeout(() => {
      try { state.midiOutPort.send([0x80 | ch, note & 0x7f, 0]); } catch (_) {}
    }, 90);
  } catch (_) {}
}

// LOOKAHEAD SEQUENCER
function stepDurationSec(stepIdx) {
  const base = 60 / state.bpm / 4;
  const sw = (state.swing - 50) / 100;
  return stepIdx % 2 === 0 ? base * (1 + sw * 2) : base * (1 - sw * 2);
}

function syncStepToEngine(bankIdx, stepIdx) {
  if (!workletReady) return;
  const prog = buildStepProgram(bankIdx, stepIdx);
  sendSkode(`y ${bankIdx + 1}\n[${prog}] ${stepIdx} x`, true);
}

function syncBankToEngine(bankIdx) {
  if (!workletReady) return;
  sendSkode(buildBankPatternLines(bankIdx).join('\n'), true);
}

function syncAllPatternsToEngine() {
  if (!workletReady) return;
  const lines = [];
  for (let b = 0; b < BANKS; b++) lines.push(...buildBankPatternLines(b));
  lines.push(...buildSceneChainLines());
  sendSkode(lines.join('\n'), true);
}

function flashPadLedsForStep(stepIdx) {
  const bank = state.banks[state.activeBank];
  if (!bank) return;
  const activeId = MODULES[state.selectedMod].id;
  for (const mod of MODULES) {
    if (!bank.tracks[mod.id][stepIdx] || !isModuleAudible(mod.id)) continue;
    const led = document.querySelector(`[data-pad-led="${mod.id}"]`);
    if (led) {
      led.classList.add('lit');
      setTimeout(() => led.classList.remove('lit'), 85);
    }
    if (mod.id === activeId) {
      const aLed = $('activePadLed');
      if (aLed) {
        aLed.classList.add('lit');
        setTimeout(() => aLed.classList.remove('lit'), 85);
      }
    }
  }
}

function sendStepMidiOut(stepIdx) {
  if (!state.midiOutPort) return;
  const bank = state.banks[state.activeBank];
  const isGlobalAcc = bank.acc[stepIdx];
  for (const mod of MODULES) {
    const st = bank.tracks[mod.id][stepIdx];
    if (!st || !isModuleAudible(mod.id)) continue;
    const isAcc = isGlobalAcc || st === 2;
    const vel = isAcc ? Math.min(1.25, 0.8 + state.accentGain * 0.07) : 0.78;
    const noteOverride = mod.id === 'sy' ? bank.syNotes[stepIdx] : null;
    sendMidiTrigger(mod, vel, noteOverride);
  }
}

async function togglePlay() {
  await ensureEngine();
  state.playing = !state.playing;
  const btn = $('startStopBtn');
  if (state.playing) {
    btn.textContent = 'STOP';
    btn.classList.add('playing');
    const idx = state.chainOrder.indexOf(state.activeBank);
    state.chainPos = idx >= 0 ? idx : 0;
    syncAllPatternsToEngine();
    sendSkode(`tempo ${state.bpm}\nZ!\nscene/now ${state.activeBank}\n/z ${state.activeBank + 1} 1`, true);
  } else {
    btn.textContent = 'START';
    btn.classList.remove('playing');
    sendSkode('/z 1 0\n/z 2 0\n/z 3 0\n/z 4 0', true);
    state.cuedBank = null;
    updateBankButtons();
    state.playStep = -1;
    updatePlayheadUI(-1);
  }
}

// KNOB FACTORY (with 55ms delta-only throttled updates, optional release-only, + dblclick reset)
function createKnob({ label, min, max, step = 1, value, defaultVal, format, onReleaseOnly = false, skMod = false, onInput }) {
  const wrap = document.createElement('div');
  wrap.className = skMod ? 'knob-wrap knob-sk' : 'knob-wrap';

  const lbl = document.createElement('div');
  lbl.className = 'knob-lbl';
  lbl.textContent = label;

  const dial = document.createElement('div');
  dial.className = 'knob-dial';

  const valEl = document.createElement('div');
  valEl.className = 'knob-val';

  let cur = value;
  let lastEmit = 0;
  let pendingTimer = null;

  function setVisual(v) {
    cur = Math.max(min, Math.min(max, v));
    const norm = (cur - min) / (max - min || 1);
    const deg = -135 + norm * 270;
    dial.style.setProperty('--knob-deg', `${deg.toFixed(1)}deg`);
    valEl.textContent = format(cur);
  }

  function emit(v, flush = false) {
    setVisual(v);
    if (onReleaseOnly && !flush) return;
    const now = performance.now();
    if (flush || now - lastEmit >= 55) {
      lastEmit = now;
      clearTimeout(pendingTimer);
      onInput(cur);
    } else {
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => {
        lastEmit = performance.now();
        onInput(cur);
      }, 55);
    }
  }

  setVisual(cur);

  let startY = 0;
  let startVal = cur;
  dial.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dial.setPointerCapture(e.pointerId);
    startY = e.clientY;
    startVal = cur;
    const onMove = (ev) => {
      const dy = startY - ev.clientY;
      const range = max - min;
      let next = startVal + (dy / 130) * range;
      next = Math.round(next / step) * step;
      emit(next, false);
    };
    const onUp = () => {
      dial.removeEventListener('pointermove', onMove);
      dial.removeEventListener('pointerup', onUp);
      emit(cur, true);
    };
    dial.addEventListener('pointermove', onMove);
    dial.addEventListener('pointerup', onUp);
  });

  dial.addEventListener('dblclick', () => {
    emit(defaultVal, true);
  });

  wrap.append(lbl, dial, valEl);
  return wrap;
}

// DELTA-ONLY MODULE PARAM SYNC (eliminates audio glitches)
function syncModuleParam(mod, key, val) {
  state.kit[mod.id][key] = val;
  if (!workletReady) return;
  const kp = state.mods.kitPitch;
  if (key === 'pitch') {
    const p = Math.max(12, Math.min(108, val + kp));
    const target = (mod.id === 'cy' || mod.id === 'cr') ? mod.vNoise : mod.vTone;
    sendSkode(`voice ${target} midi_note ${p}`);
  } else if (key === 'bend') {
    const target = (mod.id === 'cy' || mod.id === 'cr') ? mod.vNoise : mod.vTone;
    sendSkode(`voice ${target} pitch_env_depth ${val.toFixed(2)}`);
  } else if (key === 'decay') {
    if (mod.id === 'cy' || mod.id === 'cr') {
      sendSkode(modConfigLines(mod, state.kit[mod.id], state.mods.kitPitch).join('\n'));
      return;
    }
    const dec = Math.max(0.03, val);
    const pDec = Math.max(0.025, dec * 0.71);
    const nDec = Math.max(0.03, dec * (mod.noiseRatio || 0.55));
    const fDec = Math.max(0.02, nDec * 0.58);
    let code = `voice ${mod.vTone} env 0 0.001 ${dec.toFixed(3)} 0 0.02 env 2 0.001 ${pDec.toFixed(3)} 0 0.02`;
    if (mod.id === 'sy') {
      code += ` env 1 0.001 ${fDec.toFixed(3)} 0 0.02`;
    } else if (mod.vNoise >= 0) {
      code += `\nvoice ${mod.vNoise} env 0 0.001 ${nDec.toFixed(3)} 0 0.02 env 1 0.001 ${fDec.toFixed(3)} 0 0.02`;
    }
    sendSkode(code);
  } else if (key === 'toneLvl') {
    sendSkode(`voice ${mod.vTone} amp ${val.toFixed(1)}`);
  } else if (key === 'noiseLvl' && mod.vNoise >= 0) {
    const db = (mod.id === 'cy' || mod.id === 'cr') ? val - 4 : val;
    sendSkode(`voice ${mod.vNoise} amp ${db.toFixed(1)}`);
  } else if (key === 'noiseTone') {
    const target = (mod.id === 'cy' || mod.id === 'cr' || mod.vNoise < 0) ? mod.vTone : mod.vNoise;
    sendSkode(`voice ${target} filter_freq ${Math.round(val)}`);
  } else if (key === 'sweep') {
    const target = (mod.id === 'cy' || mod.id === 'cr' || mod.vNoise < 0) ? mod.vTone : mod.vNoise;
    sendSkode(`voice ${target} filter_env_depth ${Math.round(val)}`);
  } else if (key === 'res') {
    const target = (mod.id === 'cy' || mod.id === 'cr' || mod.vNoise < 0) ? mod.vTone : mod.vNoise;
    sendSkode(`voice ${target} filter_res ${val.toFixed(2)}`);
  } else if (key === 'filtMode') {
    const target = (mod.id === 'cy' || mod.id === 'cr' || mod.vNoise < 0) ? mod.vTone : mod.vNoise;
    sendSkode(`voice ${target} filter_mode ${val}`);
  } else if (key === 'clickLvl' && mod.vClick >= 0) {
    sendSkode(`voice ${mod.vClick} amp ${val.toFixed(1)}`);
  } else if (key === 'pan') {
    let code = `voice ${mod.vTone} pan ${val.toFixed(2)}`;
    if (mod.vNoise >= 0) code += ` voice ${mod.vNoise} pan ${val.toFixed(2)}`;
    if (mod.vClick >= 0) code += ` voice ${mod.vClick} pan ${val.toFixed(2)}`;
    sendSkode(code);
  } else if (key === 'chorus') {
    const c = (val / 100).toFixed(2);
    let code = `voice ${mod.vTone} chorus ${c}`;
    if (mod.vNoise >= 0) code += ` voice ${mod.vNoise} chorus ${c}`;
    sendSkode(code);
  } else if (key === 'reverb') {
    const r = (val / 100).toFixed(2);
    let code = `voice ${mod.vTone} reverb ${r}`;
    if (mod.vNoise >= 0) code += ` voice ${mod.vNoise} reverb ${r}`;
    sendSkode(code);
  } else if (key === 'wobble' || key === 'filtChop' || key === 'noiseStutter' || key === 'clang' || key === 'sampleHold' || key === 'bitCrush') {
    sendSkode(modFxLines(mod, state.kit[mod.id]).join('\n'));
  }
}

// UI RENDERING
function renderModuleTabs() {
  const wrap = $('moduleTabs');
  wrap.innerHTML = '';
  MODULES.forEach((m, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mod-tab';
    if (idx === state.selectedMod) btn.classList.add('active');
    if (state.mutes[m.id]) btn.classList.add('muted');
    if (state.solos[m.id]) btn.classList.add('soloed');
    btn.textContent = m.code;
    btn.onclick = () => selectModule(idx);
    wrap.appendChild(btn);
  });
}

function padVelocityFromPointer(pad, clientY) {
  const rect = pad.getBoundingClientRect();
  const relY = Math.max(0, Math.min(1, (clientY - rect.top) / (rect.height || 1)));
  return +(0.22 + relY * 0.78).toFixed(2);
}

function renderHexPads() {
  const grid = $('hexPadsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  MODULES.forEach((mod, idx) => {
    const slot = document.createElement('div');
    slot.className = 'perf-hex-slot';
    const led = document.createElement('span');
    led.className = 'pad-led';
    led.dataset.padLed = mod.id;

    const pad = document.createElement('button');
    pad.type = 'button';
    pad.className = `perf-hex-pad mod-${mod.id}`;
    pad.dataset.modId = mod.id;

    const inner = document.createElement('span');
    inner.className = 'perf-hex-inner';

    const code = document.createElement('span');
    code.className = 'perf-hex-code';
    code.textContent = mod.code;

    const name = document.createElement('span');
    name.className = 'perf-hex-name';
    name.textContent = mod.id === 'sy' ? midiToName(state.kit.sy.pitch) : mod.name.split(' ')[0];

    inner.append(code, name);
    pad.appendChild(inner);

    pad.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      await ensureEngine();
      const vel = padVelocityFromPointer(pad, e.clientY);

      pad.classList.add('hit');
      setTimeout(() => pad.classList.remove('hit'), 95);
      triggerModule(mod, vel, mod.id === 'sy' ? state.kit.sy.pitch : null, 0);

      if (state.recording && state.playing && state.playStep >= 0) {
        const bank = state.banks[state.activeBank];
        bank.tracks[mod.id][state.playStep] = 1;
        if (vel > 0.85) bank.tracks[mod.id][state.playStep] = 2;
        if (mod.id === 'sy' && bank.syNotes[state.playStep] === null) {
          bank.syNotes[state.playStep] = state.kit.sy.pitch;
        }
        syncStepToEngine(state.activeBank, state.playStep);
        renderGrid();
        renderStepKeys();
      }
    });

    slot.append(led, pad);
    grid.appendChild(slot);
  });
}

function renderMixer() {
  const grid = $('mixerGrid');
  grid.innerHTML = '';
  MODULES.forEach((m, idx) => {
    const strip = document.createElement('div');
    strip.className = 'mixer-strip';
    const name = document.createElement('div');
    name.className = 'mixer-strip-name';
    name.textContent = m.code;

    const knob = createKnob({
      label: 'LVL',
      min: -36, max: 6, step: 0.5,
      value: state.kit[m.id].toneLvl,
      defaultVal: m.defaults.toneLvl,
      format: (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}`,
      onInput: (v) => {
        syncModuleParam(m, 'toneLvl', v);
        if (idx === state.selectedMod) renderSoundKnobs();
      }
    });

    const btns = document.createElement('div');
    btns.className = 'mixer-strip-btns';
    const mBtn = document.createElement('button');
    mBtn.type = 'button';
    mBtn.className = `mini-ms${state.mutes[m.id] ? ' m-on' : ''}`;
    mBtn.textContent = 'M';
    mBtn.onclick = () => toggleMute(m.id);

    const sBtn = document.createElement('button');
    sBtn.type = 'button';
    sBtn.className = `mini-ms${state.solos[m.id] ? ' s-on' : ''}`;
    sBtn.textContent = 'S';
    sBtn.onclick = () => toggleSolo(m.id);

    btns.append(mBtn, sBtn);
    strip.append(name, knob, btns);
    grid.appendChild(strip);
  });
}

function renderSoundKnobs() {
  const mod = MODULES[state.selectedMod];
  const p = state.kit[mod.id];
  const d = mod.defaults;
  const bank = $('soundKnobBank');
  bank.innerHTML = '';

  const defs = [
    { key: 'pitch', label: 'PITCH', min: 18, max: 88, step: 1, fmt: v => midiToName(v) },
    { key: 'bend', label: 'BEND', min: -4, max: 8, step: 0.05, releaseOnly: true, fmt: v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}o` },
    { key: 'decay', label: (mod.id === 'cr' && state.crMode === 'rev') ? 'SWELL' : 'DECAY', min: 0.04, max: 1.4, step: 0.01, releaseOnly: true, fmt: v => `${v.toFixed(2)}s` },
    { key: 'toneLvl', label: 'TONE LVL', min: -36, max: 6, step: 0.5, fmt: v => `${v.toFixed(1)}dB` },
    { key: 'noiseLvl', label: 'NOISE LVL', min: -36, max: 6, step: 0.5, fmt: v => `${v.toFixed(1)}dB` },
    { key: 'noiseTone', label: 'NOISE HZ', min: 180, max: 11000, step: 20, fmt: v => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}` },
    { key: 'sweep', label: 'SWEEP', min: 0, max: 5000, step: 25, releaseOnly: true, fmt: v => `${Math.round(v)}` },
    { key: 'clickLvl', label: 'CLICK LVL', min: -36, max: 0, step: 0.5, fmt: v => `${v.toFixed(1)}dB` },
    { key: 'pan', label: 'PAN', min: -1, max: 1, step: 0.05, fmt: v => Math.abs(v) < 0.04 ? 'C' : (v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`) },
    { key: 'chorus', label: 'CHORUS', min: 0, max: 100, step: 1, skMod: true, fmt: v => `${Math.round(v)}%` },
    { key: 'reverb', label: 'REVERB', min: 0, max: 100, step: 1, skMod: true, fmt: v => `${Math.round(v)}%` },
    { key: 'clang', label: 'FM CLANG', min: 0, max: 450, step: 5, skMod: true, fmt: v => `${Math.round(v)}` },
    { key: 'sampleHold', label: 'STARVE S&H', min: 0, max: 0.8, step: 0.01, skMod: true, fmt: v => `${v.toFixed(2)}` },
    { key: 'bitCrush', label: 'BIT CRUSH', min: 0, max: 90, step: 1, skMod: true, fmt: v => `${Math.round(v)}%` },
    { key: 'wobble', label: 'LFO WOBBLE', min: 0, max: 36, step: 0.5, skMod: true, fmt: v => `${v.toFixed(1)}` },
    { key: 'filtChop', label: 'FILT CHOP', min: 0, max: 3200, step: 25, skMod: true, fmt: v => `${Math.round(v)}` },
    { key: 'noiseStutter', label: 'STUTTER', min: 0, max: 24, step: 0.5, skMod: true, fmt: v => `${v.toFixed(1)}dB` }
  ];

  for (const def of defs) {
    if (mod.id === 'sy' && (def.key === 'noiseLvl' || def.key === 'clickLvl')) continue;
    if (mod.id === 'cr' && state.crMode === 'rev' && def.key === 'clickLvl') continue;
    const lbl = (mod.id === 'sy' && def.key === 'noiseTone') ? 'CUTOFF HZ' : def.label;
    const val = p[def.key] ?? d[def.key] ?? 0;
    const defVal = d[def.key] ?? 0;
    bank.appendChild(createKnob({
      label: lbl,
      min: def.min, max: def.max, step: def.step,
      value: val,
      defaultVal: defVal,
      format: def.fmt,
      onReleaseOnly: !!def.releaseOnly,
      skMod: !!def.skMod,
      onInput: (v) => {
        syncModuleParam(mod, def.key, v);
        if (def.key === 'toneLvl') renderMixer();
        if (mod.id === 'sy' && def.key === 'pitch') renderHexPads();
      }
    }));
  }

  bank.appendChild(createKnob({
    label: 'RESO',
    min: 0.5, max: 8.0, step: 0.1,
    value: p.res ?? mod.noiseRes ?? 1.0,
    defaultVal: d.res ?? mod.noiseRes ?? 1.0,
    skMod: true,
    format: v => v.toFixed(1),
    onInput: (v) => syncModuleParam(mod, 'res', v)
  }));

  const fmWrap = document.createElement('div');
  fmWrap.className = 'knob-wrap knob-sk';
  const fmLbl = document.createElement('div');
  fmLbl.className = 'knob-lbl';
  fmLbl.textContent = 'FILT MODE';
  const fmSel = document.createElement('select');
  fmSel.className = 'sy-scale-select';
  fmSel.style.marginTop = '10px';
  fmSel.innerHTML =
    '<option value="1,1">LP Driven</option>' +
    '<option value="2,1">HP Driven</option>' +
    '<option value="3,1">BP Driven</option>' +
    '<option value="4,1">Notch</option>' +
    '<option value="1,2">LP Scream</option>' +
    '<option value="3,2">BP Scream</option>';
  fmSel.value = p.filtMode || ((mod.id === 'cy' || mod.id === 'cr') ? '2,1' : '1,1');
  fmSel.onchange = () => syncModuleParam(mod, 'filtMode', fmSel.value);
  fmWrap.append(fmLbl, fmSel);
  bank.appendChild(fmWrap);

  if (mod.id === 'sy') {
    const wWrap = document.createElement('div');
    wWrap.className = 'knob-wrap';
    const wLbl = document.createElement('div');
    wLbl.className = 'knob-lbl';
    wLbl.textContent = 'SY WAVE';
    const wSel = document.createElement('select');
    wSel.className = 'sy-scale-select';
    wSel.style.marginTop = '10px';
    wSel.innerHTML = '<option value="2">Saw</option><option value="1">Square</option><option value="4">Tri</option><option value="0">Sine</option>';
    wSel.value = String(state.syWave);
    wSel.onchange = () => {
      state.syWave = Number(wSel.value);
      if (workletReady) sendSkode(`voice ${mod.vTone} wave ${state.syWave}`);
      showToast(`SY wave: ${wSel.options[wSel.selectedIndex].text}`);
    };
    wWrap.append(wLbl, wSel);
    bank.appendChild(wWrap);
  }

  if (mod.id === 'cr') {
    const modeWrap = document.createElement('div');
    modeWrap.className = 'knob-wrap';
    const lbl = document.createElement('div');
    lbl.className = 'knob-lbl';
    lbl.textContent = 'CR MODE';
    const sel = document.createElement('select');
    sel.className = 'sy-scale-select';
    sel.style.marginTop = '10px';
    sel.innerHTML = '<option value="crash">Crash</option><option value="rev">Rev Cym</option>';
    sel.value = state.crMode;
    sel.onchange = () => {
      state.crMode = sel.value;
      if (workletReady) sendSkode(modConfigLines(mod, state.kit.cr, state.mods.kitPitch).join('\n'));
      renderSoundKnobs();
      showToast(`CR mode: ${sel.options[sel.selectedIndex].text}`);
    };
    modeWrap.append(lbl, sel);
    bank.appendChild(modeWrap);
  }
}

function renderVoiceHeader() {
  const mod = MODULES[state.selectedMod];
  $('triggerPadLabel').textContent = mod.code;
  $('voiceTitle').textContent = `${mod.code} — ${mod.name}`;
  $('voiceSub').textContent = mod.desc;
  $('editingLabel').textContent = `EDITING: ${mod.code} (${mod.name})`;
  $('syScaleSelect').style.display = mod.id === 'sy' ? '' : 'none';
  $('muteBtn').classList.toggle('m-on', !!state.mutes[mod.id]);
  $('soloBtn').classList.toggle('s-on', !!state.solos[mod.id]);
}

function renderGrid() {
  const grid = $('seqGrid');
  grid.innerHTML = '';
  const bank = state.banks[state.activeBank];

  // Header numbers
  const hRow = document.createElement('div');
  hRow.className = 'seq-row';
  const corner = document.createElement('div');
  corner.className = 'seq-header-cell';
  corner.textContent = 'MODULES';
  hRow.appendChild(corner);
  for (let s = 0; s < STEPS; s++) {
    const c = document.createElement('div');
    c.className = 'seq-header-cell';
    c.dataset.stepHead = s;
    c.textContent = String(s + 1);
    hRow.appendChild(c);
  }
  grid.appendChild(hRow);

  // Accent + Flam rows
  const metaRows = [
    { id: 'acc', label: 'ACCENT', cls: 'accent-row', onCls: 'acc-on', arr: bank.acc },
    { id: 'flam', label: 'FLAM', cls: 'flam-row', onCls: 'flam-on', arr: bank.flam }
  ];
  for (const mr of metaRows) {
    const row = document.createElement('div');
    row.className = 'seq-row';
    const lbl = document.createElement('button');
    lbl.type = 'button';
    lbl.className = `row-label ${mr.cls}`;
    lbl.textContent = mr.label;
    row.appendChild(lbl);

    for (let s = 0; s < STEPS; s++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'step-cell';
      if (Math.floor(s / 4) % 2 === 1) cell.classList.add('beat-group-b');
      if (s >= state.steps) cell.classList.add('off-range');
      if (mr.arr[s]) cell.classList.add(mr.onCls);
      cell.dataset.step = s;
      cell.onclick = () => {
        mr.arr[s] = !mr.arr[s];
        syncStepToEngine(state.activeBank, s);
        renderGrid();
        renderStepKeys();
      };
      row.appendChild(cell);
    }
    grid.appendChild(row);
  }

  // 7 Module rows
  MODULES.forEach((mod, mIdx) => {
    const row = document.createElement('div');
    row.className = 'seq-row';
    const lbl = document.createElement('button');
    lbl.type = 'button';
    lbl.className = 'row-label';
    if (mIdx === state.selectedMod) lbl.classList.add('selected');
    if (state.mutes[mod.id]) lbl.classList.add('muted');
    lbl.textContent = mod.code;
    lbl.onclick = () => selectModule(mIdx);
    row.appendChild(lbl);

    for (let s = 0; s < STEPS; s++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'step-cell';
      if (Math.floor(s / 4) % 2 === 1) cell.classList.add('beat-group-b');
      if (s >= state.steps) cell.classList.add('off-range');
      const isOn = bank.tracks[mod.id][s];
      if (isOn) {
        if (mod.id === 'sy') {
          cell.classList.add('sy-on');
          if (isOn === 2) cell.classList.add('inst-acc');
          if (bank.acc[s]) cell.classList.add('accented');
          const nName = midiToName(bank.syNotes[s] ?? state.kit.sy.pitch);
          if (nName.includes('#')) cell.classList.add('sy-sharp');
          cell.textContent = nName;
        } else {
          cell.classList.add('on');
          if (isOn === 2) cell.classList.add('inst-acc');
          if (bank.acc[s]) cell.classList.add('accented');
          if (bank.flam[s]) cell.classList.add('flammed');
        }
      }
      cell.dataset.step = s;
      cell.onclick = (ev) => handleCellClick(mod, mIdx, s, ev);
      row.appendChild(cell);
    }
    grid.appendChild(row);
  });
}

function handleCellClick(mod, mIdx, step, ev) {
  const bank = state.banks[state.activeBank];
  if (ev.shiftKey || state.accentMode) {
    const cur = bank.tracks[mod.id][step];
    bank.tracks[mod.id][step] = cur === 2 ? 1 : 2;
    if (mod.id === 'sy' && bank.syNotes[step] === null) bank.syNotes[step] = state.kit.sy.pitch;
    if (state.flamMode && bank.tracks[mod.id][step]) bank.flam[step] = true;
  } else if (ev.altKey) {
    bank.flam[step] = !bank.flam[step];
  } else if (state.flamMode && mod.id !== 'sy' && bank.tracks[mod.id][step]) {
    bank.flam[step] = !bank.flam[step];
  } else if (mod.id === 'sy') {
    const scale = SCALES[state.syScale] || SCALES.minor;
    if (!bank.tracks.sy[step]) {
      bank.tracks.sy[step] = 1;
      if (bank.syNotes[step] === null) bank.syNotes[step] = state.kit.sy.pitch;
    } else {
      const cur = bank.syNotes[step] ?? scale[0];
      const idx = scale.indexOf(cur);
      if (idx === -1) {
        bank.syNotes[step] = scale[0];
      } else if (idx + 1 < scale.length) {
        bank.syNotes[step] = scale[idx + 1];
      } else {
        bank.tracks.sy[step] = 0;
        bank.syNotes[step] = null;
      }
    }
  } else {
    bank.tracks[mod.id][step] = bank.tracks[mod.id][step] ? 0 : 1;
    if (state.flamMode && bank.tracks[mod.id][step]) bank.flam[step] = true;
  }
  selectModule(mIdx, false);
  syncStepToEngine(state.activeBank, step);
  renderGrid();
  renderStepKeys();
}

function renderStepKeys() {
  const row = $('stepKeysRow');
  row.innerHTML = '';
  const spacer = document.createElement('div');
  spacer.className = 'step-key-spacer';
  spacer.textContent = 'STEP';
  row.appendChild(spacer);

  const mod = MODULES[state.selectedMod];
  const bank = state.banks[state.activeBank];

  for (let s = 0; s < STEPS; s++) {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = `step-key group-${Math.floor(s / 4) + 1}`;
    const st = bank.tracks[mod.id][s];
    if (st) {
      key.classList.add('on');
      if (bank.acc[s]) key.classList.add('accented');
      if (st === 2) key.classList.add('inst-acc');
      if (mod.id !== 'sy' && bank.flam[s]) key.classList.add('flammed');
    }
    key.dataset.stepKey = s;

    const led = document.createElement('span');
    led.className = 'step-key-led';
    const num = document.createElement('span');
    num.textContent = String(s + 1);
    key.append(led, num);

    key.onclick = (ev) => handleCellClick(mod, state.selectedMod, s, ev);
    row.appendChild(key);
  }
}

function updatePlayheadUI(step) {
  document.querySelectorAll('.playhead').forEach(el => el.classList.remove('playhead'));
  document.querySelectorAll('.playhead-head').forEach(el => el.classList.remove('playhead-head'));
  if (step < 0) return;
  document.querySelectorAll(`[data-step="${step}"]`).forEach(el => el.classList.add('playhead'));
  document.querySelectorAll(`[data-step-key="${step}"]`).forEach(el => el.classList.add('playhead'));
  const head = document.querySelector(`[data-step-head="${step}"]`);
  if (head) head.classList.add('playhead-head');
}

function renderHackKnobs() {
  const row = $('hackKnobsRow');
  row.innerHTML = '';
  const defs = [
    { key: 'panLfo', label: 'PAN LFO', min: 0, max: 100, step: 1, fmt: v => `${Math.round(v)}%` },
    { key: 'clangRatio', label: 'CLANG RATIO', min: 0.5, max: 4.0, step: 0.05, fmt: v => `${v.toFixed(2)}x` },
    { key: 'humanize', label: 'HUMANIZE', min: 0, max: 100, step: 1, fmt: v => `${Math.round(v)}%` },
    { key: 'kitPitch', label: 'KIT PITCH', min: -12, max: 12, step: 1, fmt: v => `${v >= 0 ? '+' : ''}${v}st` }
  ];

  for (const def of defs) {
    row.appendChild(createKnob({
      label: def.label,
      min: def.min, max: def.max, step: def.step,
      value: state.mods[def.key],
      defaultVal: DEFAULT_MODS[def.key],
      skMod: true,
      format: def.fmt,
      onInput: (v) => {
        state.mods[def.key] = v;
        if (!workletReady) return;
        if (def.key === 'kitPitch') {
          const lines = MODULES.map(m => {
            const target = (m.id === 'cy' || m.id === 'cr') ? m.vNoise : m.vTone;
            return `voice ${target} midi_note ${Math.max(12, Math.min(108, state.kit[m.id].pitch + v))}`;
          });
          sendSkode(lines.join('\n'));
        } else {
          sendSkode(buildModsLines().join('\n'));
        }
      }
    }));
  }
}

// MODULE SELECTION / MUTE / SOLO
function selectModule(idx, rerender = true) {
  state.selectedMod = idx;
  renderModuleTabs();
  renderVoiceHeader();
  renderSoundKnobs();
  if (rerender) {
    renderGrid();
    renderStepKeys();
  }
}

function toggleMute(modId) {
  state.mutes[modId] = !state.mutes[modId];
  if (state.mutes[modId]) state.solos[modId] = false;
  if (workletReady) sendSkode(buildMuteLines().join('\n'), true);
  renderModuleTabs();
  renderVoiceHeader();
  renderMixer();
  renderGrid();
}

function toggleSolo(modId) {
  state.solos[modId] = !state.solos[modId];
  if (state.solos[modId]) state.mutes[modId] = false;
  if (workletReady) sendSkode(buildMuteLines().join('\n'), true);
  renderModuleTabs();
  renderVoiceHeader();
  renderMixer();
  renderGrid();
}

// PRESETS & STORAGE
const USER_STORAGE_KEY = 'sk-sdsv-user-patterns-v1';
function getUserPatterns() {
  try { return JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || '[]'); } catch { return []; }
}
function saveUserPatterns(list) {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(list));
}

function populatePresets() {
  const sel = $('presetSelect');
  sel.innerHTML = '';
  const groups = new Map();
  PRESETS.forEach((p, idx) => {
    if (!groups.has(p.group)) groups.set(p.group, []);
    groups.get(p.group).push({ p, idx });
  });
  for (const [gName, items] of groups.entries()) {
    const og = document.createElement('optgroup');
    og.label = gName;
    for (const { p, idx } of items) {
      const opt = document.createElement('option');
      opt.value = `factory:${idx}`;
      opt.textContent = p.name;
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
  const userPats = getUserPatterns();
  if (userPats.length) {
    const og = document.createElement('optgroup');
    og.label = 'User Saved';
    userPats.forEach((up, idx) => {
      const opt = document.createElement('option');
      opt.value = `user:${idx}`;
      opt.textContent = up.name;
      og.appendChild(opt);
    });
    sel.appendChild(og);
  }
}

function applyPresetData(p) {
  state.bpm = p.bpm || 122;
  state.swing = p.swing || 50;
  state.steps = p.steps || 16;
  if (currentStep >= state.steps) currentStep = 0;
  $('tempoSlider').value = state.bpm;
  $('tempoVal').textContent = String(state.bpm);
  $('stepsSelect').value = String(state.steps);
  $('shuffleSelect').value = String(state.swing);

  if (!state.lockKit) {
    state.kit = defaultKit();
    if (p.mods) {
      for (const m of MODULES) {
        for (const fxKey of Object.keys(MOD_FX_DEFAULTS)) {
          if (p.mods[fxKey] !== undefined) state.kit[m.id][fxKey] = p.mods[fxKey];
        }
      }
    }
    if (p.kit) {
      for (const [mid, overrides] of Object.entries(p.kit)) {
        if (state.kit[mid]) Object.assign(state.kit[mid], overrides);
      }
    }
    state.mods = { ...DEFAULT_MODS };
    for (const k of Object.keys(DEFAULT_MODS)) {
      if (p.mods && p.mods[k] !== undefined) state.mods[k] = p.mods[k];
    }
    $('reverbTypeSelect').value = String(state.mods.reverbType);
    $('lfoSyncSelect').value = state.mods.lfoSync || 'free';
    state.crMode = p.crMode || 'crash';
    state.syWave = p.syWave ?? 2;
    for (const m of MODULES) {
      state.mutes[m.id] = false;
      state.solos[m.id] = false;
    }
    state.mutes.sy = !p.syActive;
  }

  state.activeBank = 0;
  state.cuedBank = null;
  state.chainOrder = Array.isArray(p.chainOrder) && p.chainOrder.length ? p.chainOrder : [0, 1, 2, 3];
  state.chainPos = 0;
  if ($('chainOrderInput')) $('chainOrderInput').value = formatChainOrder(state.chainOrder);
  state.playStep = -1;
  updatePlayheadUI(-1);
  updateBankButtons();
  state.undoClearSnapshot = null;
  $('undoClearBtn').style.display = 'none';
  state.undoBendSnapshot = null;
  $('undoBendBtn').style.display = 'none';

  state.banks[0] = decodeBank(p.a1);
  state.banks[1] = decodeBank(p.a2 || p.a1);
  state.banks[2] = decodeBank(p.a3 || p.a2 || p.a1);
  state.banks[3] = decodeBank(p.a4 || p.a1);

  if (workletReady) {
    const stopPrefix = `/z 1 0\n/z 2 0\n/z 3 0\n/z 4 0\ntempo ${state.bpm}\nZ!\n`;
    const restartSuffix = state.playing ? `\n/z ${state.activeBank + 1} 1` : '';
    sendAtomicScript(stopPrefix + buildFullSkScript(true, state.playing) + restartSuffix);
  }
  renderModuleTabs();
  renderVoiceHeader();
  renderSoundKnobs();
  renderMixer();
  renderHackKnobs();
  renderGrid();
  renderStepKeys();
}

function updateBankButtons() {
  document.querySelectorAll('#bankGroup .btn-bank').forEach(btn => {
    const b = Number(btn.dataset.bank);
    btn.classList.toggle('active', b === state.activeBank);
    btn.classList.toggle('cued', state.cuedBank !== null && b === state.cuedBank && b !== state.activeBank);
  });
}

// WAV EXPORT (Offline stereo render using current pattern & WebAudio fallback or Skode)
function exportSkFile() {
  const blob = new Blob([buildFullSkScript(true, true)], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sk-sdsv-kit-${Date.now()}.sk`;
  a.click();
}

async function exportWavFile() {
  await ensureEngine();
  showToast('Rendering 1-bar stereo WAV...');
  const dest = audioCtx.createMediaStreamDestination();
  workletNode.connect(dest);
  const rec = new MediaRecorder(dest.stream);
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    workletNode.disconnect(dest);
    const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sk-sdsv-loop-${state.bpm}bpm.webm`;
    a.click();
    showToast('Loop audio exported!');
  };
  rec.start();
  let t = 0;
  for (let s = 0; s < state.steps; s++) {
    const bank = state.banks[state.activeBank];
    for (const mod of MODULES) {
      if (bank.tracks[mod.id][s] && isModuleAudible(mod.id)) {
        const vel = bank.acc[s] ? 1.0 : 0.78;
        triggerModule(mod, vel, mod.id === 'sy' ? bank.syNotes[s] : null, t);
      }
    }
    t += stepDurationSec(s);
  }
  setTimeout(() => rec.stop(), (t + 0.6) * 1000);
}

// CIRCUIT BEND & UNDO
function bendSingleModule(mod) {
  const k = state.kit[mod.id];
  k.pitch = Math.max(20, Math.min(82, k.pitch + Math.round((Math.random() - 0.5) * 18)));
  k.bend = +(Math.random() * 5.5 + 0.4).toFixed(2);
  k.decay = +(0.08 + Math.random() * 0.72).toFixed(2);
  k.toneLvl = Math.max(-10, Math.min(2, +(k.toneLvl + (Math.random() - 0.5) * 4).toFixed(1)));
  k.noiseTone = Math.round(300 + Math.random() * 7500);
  k.sweep = Math.round(Math.random() * 4200);
  k.wobble = Math.random() < 0.55 ? +(Math.random() * 20).toFixed(1) : 0;
  k.filtChop = Math.random() < 0.5 ? Math.round(Math.random() * 2200) : 0;
  k.noiseStutter = Math.random() < 0.45 ? +(Math.random() * 14).toFixed(1) : 0;
  k.clang = Math.random() < 0.55 ? Math.round(Math.random() * 320) : 0;
  k.sampleHold = Math.random() < 0.45 ? +(Math.random() * 0.35).toFixed(2) : 0;
  k.bitCrush = Math.random() < 0.45 ? Math.round(Math.random() * 55) : 0;
  k.res = +(0.8 + Math.random() * 5.2).toFixed(1);
  const fms = ['1,1', '2,1', '3,1', '1,2', '3,2'];
  k.filtMode = fms[Math.floor(Math.random() * fms.length)];
}

function bendKit() {
  state.undoBendSnapshot = {
    kit: JSON.parse(JSON.stringify(state.kit)),
    mods: { ...state.mods }
  };
  $('undoBendBtn').style.display = '';
  const target = $('bendTargetSelect')?.value || 'all';

  if (target === 'all' || target === 'mods') {
    state.mods.panLfo = Math.round(Math.random() * 60);
  }
  if (target === 'all') {
    MODULES.forEach(bendSingleModule);
  } else if (target === 'active') {
    bendSingleModule(MODULES[state.selectedMod]);
  } else if (target !== 'mods') {
    const mod = MODULES.find(m => m.id === target);
    if (mod) bendSingleModule(mod);
  }

  if (workletReady) {
    sendSkode(buildFullSkScript(true, state.playing), true);
    if (state.playing) sendSkode(`/z ${state.activeBank + 1} 1`, true);
    else sendSkode('/z 1 0\n/z 2 0\n/z 3 0\n/z 4 0', true);
  }
  renderSoundKnobs();
  renderHackKnobs();
  showToast(`Bent (${target})! Click UNDO BEND to revert.`);
}

// OSCILLOSCOPE
function startScope() {
  if (scopeTimer || !analyserNode) return;
  const canvas = $('scopeCanvas');
  const ctx = canvas.getContext('2d');
  const buf = new Uint8Array(analyserNode.frequencyBinCount);
  const draw = () => {
    analyserNode.getByteTimeDomainData(buf);
    ctx.fillStyle = '#0d0f12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const slice = canvas.width / buf.length;
    for (let i = 0; i < buf.length; i++) {
      const y = (buf[i] / 128) * (canvas.height / 2);
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * slice, y);
    }
    ctx.stroke();
    scopeTimer = requestAnimationFrame(draw);
  };
  scopeTimer = requestAnimationFrame(draw);
}

// SHARE HASH
function encodeShareHash() {
  const payload = {
    v: 1,
    bpm: state.bpm,
    steps: state.steps,
    swing: state.swing,
    chainOrder: state.chainOrder,
    kit: state.kit,
    mods: state.mods,
    banks: state.banks.map(encodeBank)
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  location.hash = `p=${b64}`;
  navigator.clipboard?.writeText(location.href).catch(() => {});
  showToast('Pattern & kit link copied to clipboard!');
}

function tryLoadFromHash() {
  if (!location.hash.startsWith('#p=')) return false;
  try {
    const raw = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3)))));
    state.bpm = raw.bpm || 122;
    state.steps = raw.steps || 16;
    state.swing = raw.swing || 54;
    if (raw.kit) {
      state.kit = defaultKit();
      for (const [mid, overrides] of Object.entries(raw.kit)) {
        if (state.kit[mid]) Object.assign(state.kit[mid], overrides);
      }
    }
    if (raw.mods) state.mods = { ...DEFAULT_MODS, ...raw.mods };
    if (Array.isArray(raw.chainOrder) && raw.chainOrder.length) state.chainOrder = raw.chainOrder;
    if (Array.isArray(raw.banks)) state.banks = raw.banks.map(decodeBank);
    return true;
  } catch {
    return false;
  }
}

// WEBMIDI SETUP
const VMPK_DRUM_MAP = {
  36: 'bd', 60: 'bd',
  38: 'sd', 62: 'sd',
  50: 'ht', 64: 'ht',
  47: 'mt', 65: 'mt',
  43: 'lt', 67: 'lt',
  42: 'cy', 46: 'cy', 69: 'cy',
  49: 'cr', 71: 'cr'
};

let saveUiPrefsFn = null;
function initWebMidi() {
  if (!navigator.requestMIDIAccess) return;
  navigator.requestMIDIAccess().then((access) => {
    const outSel = $('midiOutSelect');
    const inSel = $('midiInSelect');
    const inChSel = $('midiInChSelect');

    const handleMidiMsg = async (inp, msg) => {
      if (state.midiInId === 'off') return;
      if (state.midiInId !== 'all' && inp.id !== state.midiInId) return;
      const [status, note, vel] = msg.data;
      if ((status & 0xf0) === 0x90 && vel > 0) {
        const ch = status & 0x0f;
        if (state.midiInCh >= 0 && ch !== state.midiInCh) return;
        await ensureEngine();
        const mappedId = VMPK_DRUM_MAP[note];
        const mod = mappedId ? MODULES.find(m => m.id === mappedId) : MODULES.find(m => m.id === 'sy');
        const vNorm = vel / 127;
        triggerModule(mod, vNorm, mod.id === 'sy' ? note : null, 0);

        const pad = document.querySelector(`.perf-hex-pad[data-mod-id="${mod.id}"]`);
        if (pad) { pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 85); }
        const led = document.querySelector(`[data-pad-led="${mod.id}"]`);
        if (led) { led.classList.add('lit'); setTimeout(() => led.classList.remove('lit'), 85); }
        if (MODULES[state.selectedMod].id === mod.id) {
          $('triggerPadBtn')?.classList.add('hit');
          setTimeout(() => $('triggerPadBtn')?.classList.remove('hit'), 85);
          $('activePadLed')?.classList.add('lit');
          setTimeout(() => $('activePadLed')?.classList.remove('lit'), 85);
        }

        if (state.recording && state.playing && state.playStep >= 0) {
          const bank = state.banks[state.activeBank];
          bank.tracks[mod.id][state.playStep] = vNorm > 0.85 ? 2 : 1;
          if (mod.id === 'sy') bank.syNotes[state.playStep] = note;
          syncStepToEngine(state.activeBank, state.playStep);
          renderGrid();
          renderStepKeys();
        }
      }
    };

    const refreshDevices = () => {
      if (inSel) {
        inSel.innerHTML = '<option value="all">All Inputs</option><option value="off">Off</option>';
        for (const inp of access.inputs.values()) {
          const opt = document.createElement('option');
          opt.value = inp.id;
          opt.textContent = inp.name || inp.id;
          inSel.appendChild(opt);
          inp.onmidimessage = (msg) => handleMidiMsg(inp, msg);
        }
        inSel.value = state.midiInId || 'all';
        if (!inSel.value) inSel.value = 'all';
      }
      if (inChSel) inChSel.value = String(state.midiInCh ?? -1);

      outSel.innerHTML = '<option value="">Off</option>';
      for (const out of access.outputs.values()) {
        const opt = document.createElement('option');
        opt.value = out.id;
        opt.textContent = out.name || out.id;
        outSel.appendChild(opt);
      }
      if (state.midiOutId) outSel.value = state.midiOutId;
    };

    refreshDevices();
    access.onstatechange = refreshDevices;
    if (inSel) {
      inSel.onchange = () => {
        state.midiInId = inSel.value;
        inSel.blur();
        if (saveUiPrefsFn) saveUiPrefsFn();
      };
    }
    if (inChSel) {
      inChSel.onchange = () => {
        state.midiInCh = Number(inChSel.value);
        if (saveUiPrefsFn) saveUiPrefsFn();
      };
    }
    outSel.onchange = () => {
      state.midiOutId = outSel.value;
      state.midiOutPort = outSel.value ? access.outputs.get(outSel.value) : null;
    };
  }).catch(() => {});
}

// BIND EVENTS & INIT
function bindEvents() {
  $('startStopBtn').onclick = togglePlay;
  $('recBtn').onclick = () => {
    state.recording = !state.recording;
    $('recBtn').classList.toggle('active', state.recording);
  };

  $('tempoSlider').oninput = (e) => {
    state.bpm = Number(e.target.value);
    $('tempoVal').textContent = String(state.bpm);
    if (workletReady) {
      sendSkode(`tempo ${state.bpm}`);
      if (state.mods.lfoSync !== 'free') sendSkode(buildModsLines().join('\n'));
    }
  };
  $('stepsSelect').onchange = (e) => {
    state.steps = Number(e.target.value);
    if (workletReady) sendSkode(`y 1 yl ${state.steps} y 2 yl ${state.steps} y 3 yl ${state.steps} y 4 yl ${state.steps}`, true);
    renderGrid();
  };
  $('shuffleSelect').onchange = (e) => {
    state.swing = Number(e.target.value);
    if (workletReady) sendSkode(`y 1 pat/swing ${state.swing} y 2 pat/swing ${state.swing} y 3 pat/swing ${state.swing} y 4 pat/swing ${state.swing}`, true);
  };
  $('accentSlider').oninput = (e) => {
    state.accentGain = Number(e.target.value);
    $('accentVal').textContent = `+${state.accentGain.toFixed(1)}`;
    syncBankToEngine(state.activeBank);
  };
  $('masterSlider').oninput = (e) => {
    state.masterDb = Number(e.target.value);
    $('masterVal').textContent = `${state.masterDb.toFixed(1)} dB`;
    if (workletReady) sendSkode(`V ${state.masterDb.toFixed(1)}`, true);
  };

  document.querySelectorAll('#bankGroup .btn-bank').forEach(btn => {
    btn.onclick = () => {
      const target = Number(btn.dataset.bank);
      if (workletReady && state.playing && target !== state.activeBank) {
        state.cuedBank = target;
        updateBankButtons();
        sendSkode(`scene/cue ${target}`, true);
        return;
      }
      state.cuedBank = null;
      state.activeBank = target;
      updateBankButtons();
      renderGrid();
      renderStepKeys();
    };
  });
  $('chainBtn').onclick = () => {
    state.chainMode = !state.chainMode;
    $('chainBtn').classList.toggle('active', state.chainMode);
    if (state.chainMode) {
      const idx = state.chainOrder.indexOf(state.activeBank);
      state.chainPos = idx >= 0 ? idx : 0;
    }
    if (workletReady) sendSkode(buildSceneChainLines().join('\n'), true);
  };
  $('chainOrderInput').onchange = () => {
    state.chainOrder = parseChainOrder($('chainOrderInput').value);
    $('chainOrderInput').value = formatChainOrder(state.chainOrder);
    state.chainPos = 0;
    if (state.chainMode && workletReady) sendSkode(buildSceneChainLines().join('\n'), true);
    showToast(`Chain: ${$('chainOrderInput').value}`);
  };

  let presetDebounce = null;
  $('presetSelect').onchange = (e) => {
    const val = e.target.value;
    clearTimeout(presetDebounce);
    presetDebounce = setTimeout(() => {
      const [kind, idxStr] = val.split(':');
      const idx = Number(idxStr);
      if (kind === 'factory') {
        $('delPatBtn').style.display = 'none';
        applyPresetData(PRESETS[idx]);
      } else {
        const list = getUserPatterns();
        if (list[idx]) {
          $('delPatBtn').style.display = '';
          applyPresetData(list[idx]);
        }
      }
    }, 55);
  };

  $('lockKitBtn').onclick = () => {
    state.lockKit = !state.lockKit;
    $('lockKitBtn').classList.toggle('active-amber', state.lockKit);
  };

  $('savePatBtn').onclick = () => {
    const curVal = $('presetSelect').value || '';
    const [kind, idxStr] = curVal.split(':');
    const curIdx = Number(idxStr);
    const list = getUserPatterns();
    const editingUser = kind === 'user' && list[curIdx];
    const defaultName = editingUser
      ? list[curIdx].name
      : (kind === 'factory' && PRESETS[curIdx] ? `${PRESETS[curIdx].name} Mod` : `Custom SDS-V ${new Date().toLocaleTimeString()}`);
    const rawName = prompt('Pattern name (keep name to update, or enter a new name):', defaultName);
    const name = rawName ? rawName.trim() : '';
    if (!name) return;

    const entry = {
      name,
      bpm: state.bpm,
      swing: state.swing,
      steps: state.steps,
      chainOrder: [...state.chainOrder],
      crMode: state.crMode,
      syWave: state.syWave,
      syActive: !state.mutes.sy,
      kit: JSON.parse(JSON.stringify(state.kit)),
      mods: { ...state.mods },
      a1: encodeBank(state.banks[0]),
      a2: encodeBank(state.banks[1]),
      a3: encodeBank(state.banks[2]),
      a4: encodeBank(state.banks[3])
    };

    let targetIdx;
    if (editingUser && name === list[curIdx].name) {
      list[curIdx] = entry;
      targetIdx = curIdx;
    } else {
      list.push(entry);
      targetIdx = list.length - 1;
    }
    saveUserPatterns(list);
    populatePresets();
    $('presetSelect').value = `user:${targetIdx}`;
    $('delPatBtn').style.display = '';
    showToast(editingUser && targetIdx === curIdx ? `Updated "${name}"` : `Saved "${name}"`);
  };

  $('delPatBtn').onclick = () => {
    const [kind, idxStr] = $('presetSelect').value.split(':');
    if (kind !== 'user') return;
    const list = getUserPatterns();
    list.splice(Number(idxStr), 1);
    saveUserPatterns(list);
    populatePresets();
    $('delPatBtn').style.display = 'none';
    showToast('Deleted user pattern');
  };

  $('shareBtn').onclick = encodeShareHash;
  $('exportSkBtn').onclick = exportSkFile;
  $('exportWavBtn').onclick = exportWavFile;

  $('clearBtn').onclick = () => {
    state.undoClearSnapshot = JSON.parse(JSON.stringify(state.banks[state.activeBank]));
    state.banks[state.activeBank] = createBlankBank();
    $('undoClearBtn').style.display = '';
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
    showToast('Bank cleared (UNDO available)');
  };
  $('undoClearBtn').onclick = () => {
    if (!state.undoClearSnapshot) return;
    state.banks[state.activeBank] = state.undoClearSnapshot;
    state.undoClearSnapshot = null;
    $('undoClearBtn').style.display = 'none';
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
    showToast('Bank restored');
  };

  $('fillBtn').onclick = () => {
    const bank = state.banks[state.activeBank];
    for (let s = 0; s < state.steps; s++) {
      if (s % 4 === 0) bank.tracks.bd[s] = 1;
      if (s % 8 === 4) bank.tracks.sd[s] = 1;
      if (s % 2 === 0) bank.tracks.cy[s] = 1;
    }
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
  };

  // Drawers & UI preferences
  const UI_PREFS_KEY = 'sk-sdsv-ui-prefs-v1';
  let padOnly = false;
  const saveUiPrefs = () => {
    try {
      localStorage.setItem(UI_PREFS_KEY, JSON.stringify({
        padsOpen: !$('padsDrawer').hidden,
        padOnly,
        soundOpen: !$('soundDrawer').hidden,
        mixerOpen: !$('mixerDrawer').hidden,
        hackOpen: !$('hackDrawer').hidden,
        lockKit: state.lockKit,
        selectedMod: state.selectedMod,
        midiInId: state.midiInId,
        midiInCh: state.midiInCh
      }));
    } catch (_) {}
  };
  saveUiPrefsFn = saveUiPrefs;
  const applyUiPrefs = (prefs) => {
    const p = prefs || {};
    const pOpen = !!p.padsOpen;
    $('padsDrawer').hidden = !pOpen;
    $('padsToggleBtn').setAttribute('aria-expanded', String(pOpen));
    $('padsToggleBtn').textContent = pOpen ? 'PADS ▾' : 'PADS ▸';

    padOnly = pOpen && !!p.padOnly;
    $('padOnlyBtn').classList.toggle('active', padOnly);
    document.querySelector('.sequencer-deck').hidden = padOnly;
    document.querySelector('.step-keys-deck').hidden = padOnly;

    const sOpen = !!p.soundOpen;
    $('soundDrawer').hidden = !sOpen;
    $('soundToggleBtn').setAttribute('aria-expanded', String(sOpen));
    $('soundToggleBtn').textContent = sOpen ? 'SOUND ▾' : 'SOUND ▸';

    const mOpen = !!p.mixerOpen;
    $('mixerDrawer').hidden = !mOpen;
    $('mixerToggleBtn').setAttribute('aria-expanded', String(mOpen));
    $('mixerToggleBtn').textContent = mOpen ? 'MIXER ▾' : 'MIXER ▸';

    const hOpen = !!p.hackOpen;
    $('hackDrawer').hidden = !hOpen;
    $('hackToggleBtn').setAttribute('aria-expanded', String(hOpen));
    $('hackToggleBtn').textContent = hOpen ? 'GLOBAL / MIDI / KIT ▾' : 'GLOBAL / MIDI / KIT ▸';

    state.lockKit = !!p.lockKit;
    $('lockKitBtn').classList.toggle('active-amber', state.lockKit);
    if (p.midiInId !== undefined) {
      state.midiInId = p.midiInId;
      if ($('midiInSelect')) $('midiInSelect').value = state.midiInId;
    }
    if (p.midiInCh !== undefined) {
      state.midiInCh = Number(p.midiInCh);
      if ($('midiInChSelect')) $('midiInChSelect').value = String(state.midiInCh);
    }
    if (Number.isInteger(p.selectedMod) && p.selectedMod >= 0 && p.selectedMod < MODULES.length) {
      selectModule(p.selectedMod, true);
    }
  };
  try {
    const saved = JSON.parse(localStorage.getItem(UI_PREFS_KEY) || 'null');
    if (saved) applyUiPrefs(saved);
  } catch (_) {}

  const setPadOnly = (on) => {
    padOnly = on;
    $('padOnlyBtn').classList.toggle('active', padOnly);
    document.querySelector('.sequencer-deck').hidden = padOnly;
    document.querySelector('.step-keys-deck').hidden = padOnly;
    saveUiPrefs();
  };
  $('padOnlyBtn').onclick = () => setPadOnly(!padOnly);

  $('padsToggleBtn').onclick = () => {
    const open = $('padsDrawer').hidden;
    $('padsDrawer').hidden = !open;
    $('padsToggleBtn').setAttribute('aria-expanded', String(open));
    $('padsToggleBtn').textContent = open ? 'PADS ▾' : 'PADS ▸';
    if (!open && padOnly) setPadOnly(false);
    saveUiPrefs();
  };
  $('soundToggleBtn').onclick = () => {
    const open = $('soundDrawer').hidden;
    $('soundDrawer').hidden = !open;
    $('soundToggleBtn').setAttribute('aria-expanded', String(open));
    $('soundToggleBtn').textContent = open ? 'SOUND ▾' : 'SOUND ▸';
    saveUiPrefs();
  };
  $('mixerToggleBtn').onclick = () => {
    const open = $('mixerDrawer').hidden;
    $('mixerDrawer').hidden = !open;
    $('mixerToggleBtn').setAttribute('aria-expanded', String(open));
    $('mixerToggleBtn').textContent = open ? 'MIXER ▾' : 'MIXER ▸';
    saveUiPrefs();
  };
  $('hackToggleBar').onclick = () => {
    const open = $('hackDrawer').hidden;
    $('hackDrawer').hidden = !open;
    $('hackToggleBtn').setAttribute('aria-expanded', String(open));
    $('hackToggleBtn').textContent = open ? 'GLOBAL / MIDI / KIT ▾' : 'GLOBAL / MIDI / KIT ▸';
    saveUiPrefs();
  };
  $('resetUiBtn').onclick = () => {
    localStorage.removeItem(UI_PREFS_KEY);
    applyUiPrefs({ selectedMod: 0 });
    showToast('UI layout restored to factory defaults');
  };

  // Pad & Voice actions
  async function fireActivePad(vel) {
    await ensureEngine();
    const mod = MODULES[state.selectedMod];
    $('triggerPadBtn').classList.add('hit');
    setTimeout(() => $('triggerPadBtn').classList.remove('hit'), 90);
    triggerModule(mod, vel, mod.id === 'sy' ? state.kit.sy.pitch : null, 0);
    if (state.recording && state.playing && state.playStep >= 0) {
      state.banks[state.activeBank].tracks[mod.id][state.playStep] = vel > 0.85 ? 2 : 1;
      syncStepToEngine(state.activeBank, state.playStep);
      renderGrid();
      renderStepKeys();
    }
  }
  $('triggerPadBtn').onpointerdown = (e) => {
    e.currentTarget._ptrVel = true;
    fireActivePad(padVelocityFromPointer(e.currentTarget, e.clientY));
  };
  $('triggerPadBtn').onclick = () => {
    if ($('triggerPadBtn')._ptrVel) {
      $('triggerPadBtn')._ptrVel = false;
      return;
    }
    fireActivePad(0.85);
  };
  $('muteBtn').onclick = () => toggleMute(MODULES[state.selectedMod].id);
  $('soloBtn').onclick = () => toggleSolo(MODULES[state.selectedMod].id);
  $('clearRowBtn').onclick = () => {
    const mod = MODULES[state.selectedMod];
    state.banks[state.activeBank].tracks[mod.id].fill(0);
    if (mod.id === 'sy') state.banks[state.activeBank].syNotes.fill(null);
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
  };
  $('fill18Btn').onclick = () => {
    const mod = MODULES[state.selectedMod];
    for (let s = 0; s < state.steps; s++) state.banks[state.activeBank].tracks[mod.id][s] = s % 2 === 0 ? 1 : 0;
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
  };
  $('fill116Btn').onclick = () => {
    const mod = MODULES[state.selectedMod];
    for (let s = 0; s < state.steps; s++) state.banks[state.activeBank].tracks[mod.id][s] = 1;
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
  };
  $('euclidBtn').onclick = () => {
    const mod = MODULES[state.selectedMod];
    const k = 5;
    const n = state.steps;
    const arr = state.banks[state.activeBank].tracks[mod.id];
    for (let i = 0; i < n; i++) arr[i] = ((i * k) % n) < k ? 1 : 0;
    syncBankToEngine(state.activeBank);
    renderGrid();
    renderStepKeys();
  };

  $('accentModeBtn').onclick = () => {
    state.accentMode = !state.accentMode;
    $('accentModeBtn').classList.toggle('active', state.accentMode);
  };
  $('flamModeBtn').onclick = () => {
    state.flamMode = !state.flamMode;
    $('flamModeBtn').classList.toggle('active', state.flamMode);
  };
  $('syScaleSelect').onchange = (e) => { state.syScale = e.target.value; };

  // Hack actions
  $('lfoSyncSelect').onchange = (e) => {
    state.mods.lfoSync = e.target.value;
    if (workletReady) sendSkode(buildModsLines().join('\n'));
  };
  $('reverbTypeSelect').onchange = (e) => {
    state.mods.reverbType = Number(e.target.value);
    if (workletReady) sendSkode(`reverb ${state.mods.reverbType} 0.22 0.35 0.42`);
  };
  $('midiChSelect').onchange = (e) => { state.midiCh = Number(e.target.value); };
  $('modBendBtn').onclick = async () => {
    await ensureEngine();
    const mod = MODULES[state.selectedMod];
    state.undoBendSnapshot = {
      kit: JSON.parse(JSON.stringify(state.kit)),
      mods: { ...state.mods }
    };
    $('undoBendBtn').style.display = '';
    bendSingleModule(mod);
    if (workletReady) {
      sendSkode([
        ...modConfigLines(mod, state.kit[mod.id], state.mods.kitPitch),
        ...modFxLines(mod, state.kit[mod.id])
      ].join('\n'));
    }
    renderSoundKnobs();
    renderMixer();
    triggerModule(mod, 0.9, mod.id === 'sy' ? state.kit.sy.pitch : null, 0);
    showToast(`Bent ${mod.code}!`);
  };
  $('modResetBtn').onclick = async () => {
    await ensureEngine();
    const mod = MODULES[state.selectedMod];
    state.kit[mod.id] = { ...mod.defaults, ...MOD_FX_DEFAULTS };
    if (workletReady) {
      sendSkode([
        ...modConfigLines(mod, state.kit[mod.id], state.mods.kitPitch),
        ...modFxLines(mod, state.kit[mod.id])
      ].join('\n'));
    }
    renderSoundKnobs();
    renderMixer();
    triggerModule(mod, 0.85, mod.id === 'sy' ? state.kit.sy.pitch : null, 0);
    showToast(`${mod.code} reset to factory`);
  };
  $('bendKitBtn').onclick = bendKit;
  $('undoBendBtn').onclick = () => {
    if (!state.undoBendSnapshot) return;
    state.kit = state.undoBendSnapshot.kit;
    state.mods = state.undoBendSnapshot.mods;
    state.undoBendSnapshot = null;
    $('undoBendBtn').style.display = 'none';
    if (workletReady) {
    sendSkode(buildFullSkScript(true, state.playing), true);
    if (state.playing) sendSkode(`/z ${state.activeBank + 1} 1`, true);
    else sendSkode('/z 1 0\n/z 2 0\n/z 3 0\n/z 4 0', true);
  }
    renderSoundKnobs();
    renderHackKnobs();
    showToast('Bend undone');
  };
  $('resetModsBtn').onclick = () => {
    state.mods = { ...DEFAULT_MODS };
    $('reverbTypeSelect').value = String(state.mods.reverbType);
    $('lfoSyncSelect').value = state.mods.lfoSync;
    if (workletReady) {
    sendSkode(buildFullSkScript(true, state.playing), true);
    if (state.playing) sendSkode(`/z ${state.activeBank + 1} 1`, true);
    else sendSkode('/z 1 0\n/z 2 0\n/z 3 0\n/z 4 0', true);
  }
    renderHackKnobs();
    showToast('Circuit mods reset');
  };
  $('factoryResetBtn').onclick = () => {
    state.kit = defaultKit();
    state.mods = { ...DEFAULT_MODS };
    state.cyMode = 'hat';
    state.crMode = 'crash';
    $('reverbTypeSelect').value = String(state.mods.reverbType);
    if (workletReady) {
    sendSkode(buildFullSkScript(true, state.playing), true);
    if (state.playing) sendSkode(`/z ${state.activeBank + 1} 1`, true);
    else sendSkode('/z 1 0\n/z 2 0\n/z 3 0\n/z 4 0', true);
  }
    renderSoundKnobs();
    renderMixer();
    renderHackKnobs();
    showToast('Factory SDS-V kit restored');
  };

  // Quick Use Card
  $('quickHelpBtn').onclick = (e) => { e.stopPropagation(); $('helpModal').hidden = false; };
  $('helpCloseBtn').onclick = () => { $('helpModal').hidden = true; };
  $('helpModal').onclick = (e) => { if (e.target === $('helpModal')) $('helpModal').hidden = true; };

  // Osko REPL
  $('oskoReplBtn').onclick = async () => {
    await ensureEngine();
    $('replModal').hidden = false;
    $('replInput').focus();
  };
  $('replCloseBtn').onclick = () => { $('replModal').hidden = true; };
  $('replClearBtn').onclick = () => { $('replOutput').textContent = ''; };
  $('replVoicesBtn').onclick = () => {
    appendRepl('--- SDS-V VOICE MAP ---');
    MODULES.forEach(m => {
      const vs = [m.vTone, m.vNoise, m.vClick].filter(v => v >= 0).join(', ');
      appendRepl(`${m.code} (${m.name}): voices [${vs}]  pitch=${midiToName(state.kit[m.id].pitch)}`);
    });
    appendRepl('v20: CLANG_MOD (silent FM modulator)');
  };
  $('replPrintKitBtn').onclick = () => {
    appendRepl(`--- SK-SDSV v${SK_SDSV_VERSION} KIT SHEET (${state.bpm} BPM, ${state.steps} steps) ---`);
    MODULES.forEach(m => {
      const k = state.kit[m.id];
      const modeNote = m.id === 'cr' ? ` mode=${state.crMode}` : '';
      const muteNote = state.mutes[m.id] ? ' [MUTE]' : state.solos[m.id] ? ' [SOLO]' : '';
      appendRepl(
        `${m.code.padEnd(2)} ${m.name.padEnd(15)} pitch=${midiToName(k.pitch)}(${k.pitch}) bend=${k.bend >= 0 ? '+' : ''}${k.bend.toFixed(2)}o ` +
        `dec=${k.decay.toFixed(2)}s tone=${k.toneLvl.toFixed(1)}dB noise=${k.noiseLvl.toFixed(1)}dB@${Math.round(k.noiseTone)}Hz ` +
        `sweep=${Math.round(k.sweep)} click=${k.clickLvl.toFixed(1)}dB pan=${k.pan.toFixed(2)} cho=${k.chorus}% rev=${k.reverb}%${modeNote}${muteNote}`
      );
    });
    const m = state.mods;
    appendRepl(
      `MODS: wobble=${m.wobble} filtChop=${m.filtChop} stutter=${m.noiseStutter}dB panLfo=${m.panLfo}% ` +
      `sync=${m.lfoSync} clang=${m.clang}@${m.clangRatio}x S&H=${m.sampleHold} crush=${m.bitCrush}% hum=${m.humanize}% pitch=${m.kitPitch}st`
    );
  };
  $('replDumpSkBtn').onclick = () => {
    appendRepl('--- SKODE (.SK) FULL SONG & KIT DUMP ---');
    appendRepl(buildFullSkScript(true, true));
  };
  $('replForm').onsubmit = async (e) => {
    e.preventDefault();
    const cmd = $('replInput').value.trim();
    if (!cmd) return;
    $('replInput').value = '';
    appendRepl(`sk3> ${cmd}`);
    await ensureEngine();
    workletNode.port.postMessage({ type: 'cmd', text: cmd });
  };

  // Keyboard shortcuts
  window.addEventListener('keydown', async (e) => {
    if (e.key === 'Escape') {
      $('helpModal').hidden = true;
      $('replModal').hidden = true;
      return;
    }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 't' || e.key === 'T') {
      $('triggerPadBtn').click();
    } else if (e.key >= '1' && e.key <= '8') {
      const idx = Number(e.key) - 1;
      const mod = MODULES[idx];
      if (mod) {
        await ensureEngine();
        triggerModule(mod, 0.92, mod.id === 'sy' ? state.kit.sy.pitch : null, 0);
        const pad = document.querySelector(`.perf-hex-pad[data-mod-id="${mod.id}"]`);
        if (pad) { pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 85); }
        if (MODULES[state.selectedMod].id === mod.id) {
          $('triggerPadBtn').classList.add('hit');
          setTimeout(() => $('triggerPadBtn').classList.remove('hit'), 85);
        }
        if (state.recording && state.playing && state.playStep >= 0) {
          state.banks[state.activeBank].tracks[mod.id][state.playStep] = 1;
          syncStepToEngine(state.activeBank, state.playStep);
          renderGrid();
          renderStepKeys();
        }
      }
    } else if (e.key === 'm' || e.key === 'M') {
      toggleMute(MODULES[state.selectedMod].id);
    } else if (e.key === 's' || e.key === 'S') {
      toggleSolo(MODULES[state.selectedMod].id);
    } else if (e.key === 'a' || e.key === 'A') {
      $('accentModeBtn').click();
    } else if (e.key === 'f' || e.key === 'F') {
      $('flamModeBtn').click();
    } else if (e.key === '?') {
      $('helpModal').hidden = !$('helpModal').hidden;
    }
  });
}

// BOOTSTRAP
(function init() {
  $('versionBadge').textContent = `sk3 7.4.3 • SK-SDSV v${SK_SDSV_VERSION} (${SK_SDSV_BUILD})`;
  populatePresets();
  bindEvents();
  if (!tryLoadFromHash()) {
    applyPresetData(PRESETS[0]);
  } else {
    $('tempoSlider').value = state.bpm;
    $('tempoVal').textContent = String(state.bpm);
    $('stepsSelect').value = String(state.steps);
    $('shuffleSelect').value = String(state.swing);
    renderSoundKnobs();
    renderMixer();
    renderHackKnobs();
    renderGrid();
    renderStepKeys();
  }
  renderModuleTabs();
  renderVoiceHeader();
  renderHexPads();
  initWebMidi();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
