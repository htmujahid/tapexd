const FRAMES = 1024;

class Capture extends AudioWorkletProcessor {
  samples = new Float32Array(FRAMES);
  filled = 0;

  process([[channel]]) {
    if (!channel) return true;
    this.samples.set(channel, this.filled);
    this.filled += channel.length;
    if (this.filled === FRAMES) {
      this.port.postMessage(this.samples);
      this.filled = 0;
    }
    return true;
  }
}

registerProcessor('capture', Capture);
