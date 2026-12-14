import type { Settings, TapeType } from '../deck/settings';
import { audioContext, whiteNoise } from './context';
import { hallImpulse, levelled, warmthCurve } from './effects';
import { openMicrophone, type Microphone } from './microphone';

const TREBLE: Record<TapeType, number> = { normal: 0, chrome: 3, metal: 6 };
const HISS = { reduced: 0.0004, full: 0.006 };
const LOW_CUT = { off: 10, on: 120 };
const GLIDE = 0.02;

interface Playing {
  source: AudioBufferSourceNode;
  from: number;
  since: number;
  rate: number;
}

interface Recording {
  buffer: AudioBuffer;
  frame: number;
  onFull: () => void;
}

const curve = (level: number) => (level / 10) ** 2;

function createGraph(context: AudioContext) {
  const tapeTone = new BiquadFilterNode(context, {
    type: 'highshelf',
    frequency: 5000,
  });

  const hiss = context.createGain();
  const program = context.createGain();
  tapeTone.connect(program);
  hiss.connect(program);

  const bass = new BiquadFilterNode(context, {
    type: 'lowshelf',
    frequency: 220,
  });
  const treble = new BiquadFilterNode(context, {
    type: 'highshelf',
    frequency: 3500,
  });
  const warmth = new WaveShaperNode(context, { oversample: '2x' });
  const hall = new ConvolverNode(context, { buffer: hallImpulse(context) });
  const echo = context.createGain();
  const width = new GainNode(context, { channelCountMode: 'explicit' });
  const balance = context.createStereoPanner();
  const limiter = new DynamicsCompressorNode(context, {
    threshold: -4,
    knee: 4,
    ratio: 20,
    attack: 0.002,
    release: 0.15,
  });
  const output = context.createGain();
  program.connect(bass).connect(treble).connect(warmth).connect(width);
  warmth.connect(hall).connect(echo).connect(width);
  width
    .connect(balance)
    .connect(limiter)
    .connect(output)
    .connect(context.destination);

  const lowCut = new BiquadFilterNode(context, {
    type: 'highpass',
    frequency: LOW_CUT.off,
  });

  const recordLevel = context.createGain();
  const metered = new GainNode(context, {
    channelCount: 2,
    channelCountMode: 'explicit',
  });
  const splitter = context.createChannelSplitter(2);
  lowCut.connect(recordLevel);
  program.connect(metered);
  recordLevel.connect(metered);
  metered.connect(splitter);
  const analysers = [0, 1].map((channel) => {
    const analyser = new AnalyserNode(context, { fftSize: 2048 });
    splitter.connect(analyser, channel);
    return analyser;
  });

  return {
    context,
    tapeTone,
    hiss,
    bass,
    treble,
    warmth,
    echo,
    width,
    balance,
    output,
    lowCut,
    recordLevel,
    analysers,
    noise: whiteNoise(context, 2),
    samples: new Float32Array(2048),
  };
}

export function createEngine(settings: () => Settings) {
  let graph: ReturnType<typeof createGraph> | undefined;
  let playing: Playing | undefined;
  let recording: Recording | undefined;
  let microphone: Microphone | undefined;
  let hissing: AudioBufferSourceNode | undefined;
  let warmed = 0;

  const playedTo = ({ from, since, rate }: Playing, now: number) =>
    from + (now - since) * rate;

  const apply = (next: Settings) => {
    if (!graph) return;
    const { context, warmth, width } = graph;
    const now = context.currentTime;
    const glide = (param: AudioParam, value: number) =>
      param.setTargetAtTime(value, now, GLIDE);

    glide(graph.tapeTone.gain, TREBLE[next.tapeType]);
    glide(graph.bass.gain, next.bass * 2.4);
    glide(graph.treble.gain, next.treble * 2.4);
    glide(graph.echo.gain, curve(next.echo) * 1.2);
    glide(graph.hiss.gain, next.noiseReduction ? HISS.reduced : HISS.full);
    glide(graph.balance.pan, next.balance / 5);
    glide(graph.output.gain, curve(next.output));
    glide(graph.recordLevel.gain, curve(next.recordLevel) * 4);
    glide(graph.lowCut.frequency, next.lowCut ? LOW_CUT.on : LOW_CUT.off);
    width.channelCount = next.stereo ? 2 : 1;
    if (next.warmth !== warmed) {
      warmed = next.warmth;
      warmth.curve = warmthCurve(next.warmth);
    }

    const rate = 1 + next.pitch / 100;
    if (playing && playing.rate !== rate) {
      playing.from = playedTo(playing, now);
      playing.since = now;
      playing.rate = rate;
      playing.source.playbackRate.value = rate;
    }
  };

  const connect = () => {
    const context = audioContext();
    if (!graph) {
      graph = createGraph(context);
      apply(settings());
    }
    return graph;
  };

  const write = (samples: Float32Array<ArrayBuffer>) => {
    if (!recording) return;
    const { buffer, frame, onFull } = recording;
    buffer.copyToChannel(samples, 0, frame);
    recording.frame = Math.min(frame + samples.length, buffer.length);
    if (recording.frame === buffer.length) onFull();
  };

  const stop = () => {
    if (playing) {
      playing.source.onended = null;
      playing.source.stop();
      playing = undefined;
    }
    hissing?.stop();
    hissing = undefined;
    recording = undefined;
  };

  return {
    apply,
    stop,

    blank(seconds: number) {
      const { context } = connect();
      return context.createBuffer(
        1,
        seconds * context.sampleRate,
        context.sampleRate,
      );
    },

    decode: async (data: ArrayBuffer) =>
      levelled(await connect().context.decodeAudioData(data)),

    play(buffer: AudioBuffer, from: number, onEnd: () => void) {
      const { context, tapeTone, hiss, noise } = connect();
      const rate = 1 + settings().pitch / 100;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.onended = onEnd;
      source.connect(tapeTone);
      source.start(0, from);
      playing = { source, from, since: context.currentTime, rate };

      hissing = context.createBufferSource();
      hissing.buffer = noise;
      hissing.loop = true;
      hissing.connect(hiss);
      hissing.start();
    },

    async openMicrophone() {
      if (microphone) return;
      const { context, lowCut, recordLevel } = connect();
      microphone = await openMicrophone(context, lowCut, recordLevel, write);
    },

    closeMicrophone() {
      microphone?.close();
      microphone = undefined;
    },

    record(buffer: AudioBuffer, from: number, onFull: () => void) {
      const frame = Math.round(from * buffer.sampleRate);
      recording = { buffer, frame, onFull };
    },

    position() {
      if (recording) return recording.frame / recording.buffer.sampleRate;
      if (playing && graph) return playedTo(playing, graph.context.currentTime);
    },

    // Average level of the left and right channel, 0 to 1.
    levels(): [number, number] {
      if (!graph) return [0, 0];
      const { analysers, samples } = graph;
      const [left, right] = analysers.map((analyser) => {
        analyser.getFloatTimeDomainData(samples);
        const power = samples.reduce((sum, value) => sum + value * value, 0);
        return Math.sqrt(power / samples.length);
      });
      return [left, right];
    },
  };
}
