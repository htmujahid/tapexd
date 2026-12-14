import { audioContext, whiteNoise } from './context';

export type Click = 'key' | 'switch' | 'door' | 'stop';

interface Knock {
  delay: number;
  frequency: number;
  level: number;
  decay: number;
}

const CLICKS: Record<Click, readonly Knock[]> = {
  key: [
    { delay: 0, frequency: 1900, level: 0.35, decay: 0.03 },
    { delay: 0.025, frequency: 420, level: 0.6, decay: 0.06 },
  ],
  switch: [{ delay: 0, frequency: 2600, level: 0.3, decay: 0.02 }],
  door: [
    { delay: 0, frequency: 900, level: 0.4, decay: 0.05 },
    { delay: 0.14, frequency: 260, level: 0.9, decay: 0.11 },
  ],
  stop: [
    { delay: 0, frequency: 1300, level: 0.4, decay: 0.03 },
    { delay: 0.03, frequency: 300, level: 0.8, decay: 0.08 },
  ],
};

let noise: AudioBuffer | undefined;

export function playClick(click: Click) {
  const context = audioContext();
  noise ??= whiteNoise(context, 1);

  for (const { delay, frequency, level, decay } of CLICKS[click]) {
    const at = context.currentTime + delay;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 2;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(at, Math.random() * 0.5, decay + 0.02);
  }
}
