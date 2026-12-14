import captureUrl from './capture-worklet.js?url';

export interface Microphone {
  close: () => void;
}

const loaded = new WeakMap<AudioContext, Promise<void>>();

function loadWorklet(context: AudioContext) {
  let load = loaded.get(context);
  if (!load) {
    load = context.audioWorklet.addModule(captureUrl);
    loaded.set(context, load);
  }
  return load;
}

export async function openMicrophone(
  context: AudioContext,
  input: AudioNode,
  level: AudioNode,
  onSamples: (samples: Float32Array<ArrayBuffer>) => void,
): Promise<Microphone> {
  await loadWorklet(context);
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });

  const source = context.createMediaStreamSource(stream);
  const capture = new AudioWorkletNode(context, 'capture', {
    channelCount: 1,
    channelCountMode: 'explicit',
  });
  capture.port.onmessage = (event) => onSamples(event.data);
  source.connect(input);
  level.connect(capture);
  // The capture node stays silent, but only runs while it has a destination.
  capture.connect(context.destination);

  return {
    close() {
      capture.port.onmessage = null;
      source.disconnect();
      level.disconnect(capture);
      capture.disconnect();
      for (const track of stream.getTracks()) track.stop();
    },
  };
}
