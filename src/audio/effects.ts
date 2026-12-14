import { whiteNoise } from './context';

const HALL_SECONDS = 2.4;
const LOUDNESS = 0.18;

// What a large hall gives back after one clap: noise that dies away.
export function hallImpulse(context: AudioContext) {
  const length = context.sampleRate * HALL_SECONDS;
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (const channel of [0, 1]) {
    const noise = whiteNoise(context, HALL_SECONDS).getChannelData(0);
    impulse.copyToChannel(
      noise.map((sample, index) => sample * (1 - index / length) ** 4),
      channel,
    );
  }
  return impulse;
}

// Rounds off the peaks, as tape does when it is driven hard.
export function warmthCurve(warmth: number) {
  if (!warmth) return null;
  const drive = 1 + warmth * 0.35;
  return Float32Array.from({ length: 2049 }, (_, index) => {
    const sample = index / 1024 - 1;
    return Math.tanh(drive * sample) / Math.sqrt(drive);
  });
}

// The recordings come from different places, so bring them to one loudness.
export function levelled(buffer: AudioBuffer) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
    buffer.getChannelData(index),
  );
  const power =
    channels.reduce(
      (total, samples) =>
        total + samples.reduce((sum, value) => sum + value * value, 0),
      0,
    ) /
    (buffer.length * channels.length);
  const gain = LOUDNESS / Math.sqrt(power);
  for (const samples of channels) {
    for (let index = 0; index < samples.length; index++) {
      samples[index] *= gain;
    }
  }
  return buffer;
}
