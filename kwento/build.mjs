// Gumagawa ng boses kada linya para saktong sabay ang eksena at subtitle
import fs from 'fs';
import { execFileSync as run } from 'child_process';
const story = JSON.parse(fs.readFileSync('story.json'));
const brain = fs.existsSync('brain.json') ? JSON.parse(fs.readFileSync('brain.json')) : {};
const rate = Math.round(Math.max(-10, Math.min(20, Number(brain.voiceRate ?? 4))));
const silent = process.argv.includes('--silent');
let t = 0; const parts = [];
story.forEach((s, i) => {
  let d = s.text.split(/\s+/).length / 2.6 + 0.6;
  if (!silent) {
    fs.writeFileSync('line.txt', s.text);
    run('edge-tts', ['--voice', 'fil-PH-AngeloNeural', `--rate=${rate < 0 ? '' : '+'}${rate}%`, '--file', 'line.txt', '--write-media', `v${i}.mp3`]);
    d = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `v${i}.mp3`]).toString() + 0.35;
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `v${i}.mp3`, '-af', 'apad', '-t', d.toFixed(3), '-ar', '48000', '-ac', '1', `v${i}.wav`]);
    parts.push(`file 'v${i}.wav'`);
  }
  s.start = t; s.dur = d; t += d;
});
fs.writeFileSync('timing.js', `window.MODE=${JSON.stringify(process.env.MODE || 'airfryer')};window.BRAIN=${JSON.stringify(brain).replace(/</g, '\\u003c')};window.STORY=${JSON.stringify(story)};window.DUR=${t.toFixed(3)};`);
if (!silent) {
  fs.writeFileSync('list.txt', parts.join('\n'));
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', 'list.txt', 'voice.wav']);
}
const html = fs.readFileSync('template.txt', 'utf8').replace('__PHOTO__', process.env.MODE === 'generic' ? '<img id="photo" src="product.jpg" style="display:none">' : '')
  .replaceAll('__DUR__', t.toFixed(3));
fs.writeFileSync('index.html', html);
console.log('Haba:', t.toFixed(1), 's');
