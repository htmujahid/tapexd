export type TapeType = 'normal' | 'chrome' | 'metal';
export type Repeat = 'off' | 'one' | 'all';

export interface Settings {
  // 0 to 10, like the scale around the knob.
  output: number;
  recordLevel: number;
  warmth: number;
  echo: number;
  // -5 to 5. For balance, -5 is full left.
  balance: number;
  bass: number;
  treble: number;
  // Percent faster or slower.
  pitch: number;
  tapeType: TapeType;
  repeat: Repeat;
  noiseReduction: boolean;
  lowCut: boolean;
  stereo: boolean;
  memoryStop: boolean;
}

export const DEFAULTS: Settings = {
  output: 7,
  recordLevel: 5,
  warmth: 0,
  echo: 0,
  balance: 0,
  bass: 0,
  treble: 0,
  pitch: 0,
  tapeType: 'normal',
  repeat: 'off',
  noiseReduction: true,
  lowCut: false,
  stereo: true,
  memoryStop: false,
};
