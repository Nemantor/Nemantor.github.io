// Every sound is made here, from noise and a few oscillators. Nothing plays before the first tap.
export class Sound {
  constructor() { this.on = true; try { this.on = localStorage.getItem('tuck-trot-sound') !== 'off'; } catch { } }
  start() {
    if (this.c) { this.c.resume(); return; }
    const A = self.AudioContext || self.webkitAudioContext; if (!A) return;
    const c = this.c = new A(), n = c.sampleRate * 2, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { l = l * 0.96 + (Math.random() * 2 - 1) * 0.28; d[i] = l; }
    this.out = c.createGain(); this.out.gain.value = this.on ? 0.55 : 0; const k = c.createDynamicsCompressor(); this.out.connect(k); k.connect(c.destination);
    const loop = (type, f, q) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.out); s.start(); return { fl, g }; };
    this.roll = loop('bandpass', 220, 0.7); this.wind = loop('bandpass', 700, 0.5);
    const o = c.createOscillator(), og = c.createGain(), of = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 140; of.type = 'lowpass'; of.frequency.value = 900; og.gain.value = 0; o.connect(of); of.connect(og); og.connect(this.out); o.start(); this.servo = { o, g: og };
  }
  toggle() { this.on = !this.on; try { localStorage.setItem('tuck-trot-sound', this.on ? 'on' : 'off'); } catch { } if (this.out) this.out.gain.setTargetAtTime(this.on ? 0.55 : 0, this.c.currentTime, 0.03); return this.on; }
  // steady sounds, every frame: how fast it rolls, how hard its drives work
  hum(roll, wind, work, pitch) {
    if (!this.c) return; const t = this.c.currentTime, s = (p, v) => p.setTargetAtTime(v, t, 0.06);
    s(this.roll.g.gain, Math.min(0.9, roll * 0.26)); s(this.roll.fl.frequency, 120 + roll * 70); s(this.wind.g.gain, Math.min(0.12, wind * 0.012)); s(this.servo.g.gain, work * 0.03); s(this.servo.o.frequency, 95 + pitch * 190);
  }
  hit(f, len, vol, type = 'lowpass') {
    if (!this.c) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(fl); fl.connect(g); g.connect(this.out); s.start(t, Math.random() * 1.5, len + 0.05);
  }
  tone(f, at, len, vol, type = 'triangle', to = f) {
    if (!this.c) return; const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len + 0.05);
  }
  step(v) { this.hit(620, 0.05, Math.min(0.9, 0.18 + v * 0.5)); this.tone(135, 0, 0.05, 0.16, 'sine', 75); }
  clack(i) { this.hit(1500 + i * 240, 0.04, 0.4, 'bandpass'); this.tone(210 + i * 30, 0, 0.045, 0.08, 'square', 120); }
  bump(v) { this.hit(240 + v * 60, 0.15, Math.min(1.5, v * 0.7)); this.tone(98, 0, 0.13, Math.min(0.6, v * 0.35), 'sine', 48); }
  knock(v) { const f = 820 + Math.random() * 520; this.tone(f, 0, 0.09, Math.min(0.32, 0.05 + v * 0.07), 'triangle', f * 0.93); this.tone(f * 2.41, 0, 0.05, Math.min(0.16, v * 0.04), 'sine'); this.hit(2300, 0.03, Math.min(0.9, v * 0.25), 'bandpass'); }
  no() { this.tone(170, 0, 0.12, 0.2, 'square', 130); }
  win() { [0, 4, 7, 12, 16].forEach((s, i) => this.tone(392 * 2 ** (s / 12), i * 0.1, 0.5, 0.16)); }
}
