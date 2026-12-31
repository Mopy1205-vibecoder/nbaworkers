// Gumagawa ng boses kada linya para saktong sabay ang eksena at subtitle
import fs from 'fs';
import { execFileSync as run } from 'child_process';
const story = JSON.parse(fs.readFileSync('story.json'));
const brain = fs.existsSync('brain.json') ? JSON.parse(fs.readFileSync('brain.json')) : {};
const rate = Math.round(Math.max(-10, Math.min(20, Number(brain.voiceRate ?? 4)))) || 0;
const silent = process.argv.includes('--silent');
// Gemini TTS muna; kapag pumalya kahit isang linya, Edge-TTS sa lahat para iisa ang boses
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const moods = [
  'very excited hook, high energy, like shocking gossip',
  'annoyed and complaining, comedic',
  'dramatic and exasperated',
  'sudden realization, curious then excited',
  'proud big reveal, enthusiastic',
  'playful explaining, lively and clear',
  'relaxed, satisfied, smiling',
  'teasing and amused, holding back a laugh',
  'upbeat friendly invitation, energetic'
];
async function geminiVoice(text, file) {
  for (let tries = 0; ; tries++) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        model: 'gemini-3.8-flash-tts',
        input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: 'warm, lively Filipino storyteller, clear diction, natural pauses' }] }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: 'Puck' }] }
      })
    });
    if (res.status === 429 && tries < 4) { await sleep(30000); continue; }
    if (!res.ok) throw new Error(`Gemini TTS ${res.status}: ${await res.text()}`);
    const audio = (await res.json()).steps?.flatMap(s => s.content || []).filter(c => c.type === 'audio').pop();
    if (!audio?.data) throw new Error('Gemini TTS: walang audio');
    return fs.writeFileSync(file, Buffer.from(audio.data, 'base64'));
  }
}
let useGemini = !silent && !!process.env.GEMINI_API_KEY;
if (useGemini) try {
  for (const [i, s] of story.entries()) await geminiVoice(s.text, `v${i}.src`);
} catch (e) { console.log(e.message); useGemini = false; }
if (!silent) console.log('Boses:', useGemini ? 'Gemini TTS' : 'Edge-TTS');
let t = 0; const parts = [];
story.forEach((s, i) => {
  let d = s.text.split(/\s+/).length / 2.6 + 0.6;
  if (!silent) {
    if (!useGemini) {
      fs.writeFileSync('line.txt', s.text);
      run('edge-tts', ['--voice', 'fil-PH-AngeloNeural', `--rate=${rate < 0 ? '' : '+'}${rate}%`, '--file', 'line.txt', '--write-media', `v${i}.src`]);
    }
    d = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `v${i}.src`]).toString() + 0.35;
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `v${i}.src`, '-af', 'apad', '-t', d.toFixed(3), '-ar', '48000', '-ac', '1', `v${i}.wav`]);
    parts.push(`file 'v${i}.wav'`);
  }
  s.start = t; s.dur = d; t += d;
});
fs.writeFileSync('timing.js', `window.MODE=${JSON.stringify(process.env.MODE || 'airfryer')};window.BRAIN=${JSON.stringify(brain).replace(/</g, '\\u003c')};window.STORY=${JSON.stringify(story)};window.DUR=${t.toFixed(3)};`);
if (!silent) {
  fs.writeFileSync('list.txt', parts.join('\n'));
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', 'list.txt', 'voice.wav']);
}
const html = fs.readFileSync('template.txt', 'utf8').replace('__PHOTO__', process.env.MODE === 'generic' && brain.usePhoto && fs.existsSync('product.jpg') ? '<img id="photo" src="product.jpg" style="display:none">' : '')
  .replaceAll('__DUR__', t.toFixed(3));
fs.writeFileSync('index.html', html);
console.log('Haba:', t.toFixed(1), 's');
