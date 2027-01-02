// Original na masayang background music (ginagawa ng code, walang copyright na kanta)
import fs from 'fs';
const SR = 48000, dur = +process.argv[2] || 45, n = Math.ceil(dur * SR), out = new Float32Array(n);
const beat = 60 / 112, f = m => 440 * 2 ** ((m - 69) / 12);
const chords = [[48,52,55],[45,48,52],[41,45,48],[43,47,50]], tune = [0,2,1,2,0,1,2,1];
const note = (t, freq, len, vol) => {
  for (let i = 0; i < len * SR; i++) {
    const k = Math.round(t * SR) + i; if (k >= n) return;
    const x = i / SR, env = Math.min(1, x * 200) * Math.exp(-5 * x / len);
    out[k] += vol * env * (Math.sin(6.283 * freq * x) + .3 * Math.sin(12.566 * freq * x));
  }
};
for (let b = 0; b * beat < dur; b++) {
  const c = chords[Math.floor(b / 4) % 4], t = b * beat;
  note(t, f(c[0] - 12 + (b % 2 ? 7 : 0)), beat * .8, .35);
  c.forEach(m => note(t + beat / 2, f(m + 12), beat * .35, .1));
  note(t, f(c[tune[b % 8]] + 24), beat * .6, .14);
}
const pcm = Buffer.alloc(44 + n * 2);
pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28);
pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 2, 40);
out.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * Math.min(1, (n - i) / SR))) * 32767), 44 + i * 2));
fs.writeFileSync('music.wav', pcm);
