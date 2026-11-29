export class ProceduralAudio {
  constructor() {
    this.context = null;
    this.enabled = true;
    this.master = null;
  }

  unlock() {
    if (!this.enabled || this.context) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0.18;
    this.master.connect(this.context.destination);
  }

  tone(frequency, duration, type = 'sine', gain = 0.2, slide = 0) {
    if (!this.context || this.context.state === 'closed') return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), now + duration);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration, gain = 0.18, filterFrequency = 900) {
    if (!this.context || this.context.state === 'closed') return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const amp = this.context.createGain();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    filter.Q.value = 0.8;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(amp);
    amp.connect(this.master);
    source.start(now);
  }

  impact(power = 1) {
    this.noise(0.1 + power * 0.025, 0.22 + power * 0.06, 420 + power * 120);
    this.tone(82 + power * 16, 0.12, 'triangle', 0.18, -38);
  }

  block() {
    this.noise(0.07, 0.14, 760);
    this.tone(138, 0.08, 'square', 0.08, -20);
  }

  parry() {
    this.tone(640, 0.12, 'sine', 0.16, 380);
    this.tone(1280, 0.08, 'triangle', 0.08, -120);
  }

  throwHit() {
    this.noise(0.16, 0.23, 250);
    this.tone(72, 0.16, 'sawtooth', 0.1, -28);
  }

  whiff() {
    this.noise(0.05, 0.05, 1400);
  }

  ui() {
    this.tone(380, 0.045, 'triangle', 0.07, 70);
  }

  confirm() {
    this.tone(300, 0.07, 'triangle', 0.08, 160);
    this.tone(600, 0.08, 'sine', 0.05, 100);
  }

  superFlash() {
    this.tone(98, 0.28, 'sawtooth', 0.13, 90);
    this.noise(0.26, 0.13, 1800);
  }

  roundCall() {
    this.tone(210, 0.12, 'triangle', 0.11, 80);
    this.tone(315, 0.14, 'triangle', 0.09, 110);
  }
}
