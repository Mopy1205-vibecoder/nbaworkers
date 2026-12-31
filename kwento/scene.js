const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
R.setSize(1080, 1920, false); R.shadowMap.enabled = true;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1080 / 1920, .1, 100);
scene.add(new THREE.HemisphereLight(0xfff3e0, 0x6b4a3a, .75));
const sun = new THREE.DirectionalLight(0xffffff, .55); sun.position.set(3, 7, 6); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
const grad = new THREE.DataTexture(new Uint8Array([120,120,120,255, 200,200,200,255, 255,255,255,255]), 3, 1); grad.needsUpdate = true;
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const ink = new THREE.MeshBasicMaterial({ color: 0x241712, side: THREE.BackSide });
function mesh(geo, color, parent = scene, pos = [0,0,0], line = .025) {
  const m = new THREE.Mesh(geo, color.isMaterial ? color : toon(color));
  m.position.set(...pos); m.castShadow = m.receiveShadow = true; parent.add(m);
  if (line) {
    geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new THREE.Vector3());
    const o = new THREE.Mesh(geo, ink);
    o.scale.set(1 + 2*line/(s.x||1), 1 + 2*line/(s.y||1), 1 + 2*line/(s.z||1)); m.add(o);
  }
  return m;
}
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d), ball = r => new THREE.SphereGeometry(r, 28, 20);
const cyl = (a,b,h,n=32) => new THREE.CylinderGeometry(a,b,h,n), ring = (r,w) => new THREE.TorusGeometry(r,w,10,48);
const group = (x=0,y=0,z=0, parent=scene) => { const g = new THREE.Group(); g.position.set(x,y,z); parent.add(g); return g; };
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };

// Kusina: dingding, tiles, counter, istante
const wall = mesh(box(24,16,.2), 0xc4562f, scene, [0,3,-2.6], 0);
const bricks = group();
for (let r = 0; r < 22; r++) for (let k = -9; k <= 9; k++)
  mesh(box(.94,.42,.08), rnd(r*40+k) > .5 ? 0xb8472a : 0xcc5c34, bricks, [k + (r%2)*.5, -1 + r*.48, -2.46], 0);
const tiles = group();
for (let r = 0; r < 16; r++) for (let k = -8; k <= 8; k++) mesh(box(.96,.96,.08), 0xfff0cf, tiles, [k, -1 + r, -2.46], 0);
const counter = mesh(box(16,.35,3.6), 0xd9913f, scene, [0,-.18,-.4]);
mesh(box(16,3,3.2), 0x8a4b25, scene, [0,-1.85,-.55], 0);
mesh(box(9,.18,.7), 0x6e3a1c, scene, [0,3.7,-2.2]);
[[-2,0x2a9d8f],[-1.3,0xe9c46a],[1.5,0xe76f51],[2.2,0xf4f1de]].forEach(([x,c]) => mesh(cyl(.22,.22,.55), c, scene, [x,4.08,-2.2]));
const clock = group(1.7, 2.9, -2.3);
mesh(cyl(.55,.55,.12), 0xfffbe9, clock).rotation.x = Math.PI/2;
const hand = group(0,0,.1,clock); mesh(box(.07,.4,.04), 0x241712, hand, [0,.2,0], 0);

// Tao
function person(shirt, hairColor) {
  const g = group(), head = group(0,1.75,0,g);
  mesh(cyl(.42,.62,1.25), shirt, g, [0,.62,0]);
  mesh(box(.66,.8,.1), 0xf4a261, g, [0,.55,.56]);
    mesh(box(1.18,1.12,1.18), 0xf2b98a, head);
  mesh(box(1.24,.3,1.24), hairColor, head, [0,.52,-.02]);
  const eyes = [-.23,.23].map(x => {
    const e = group(x,.04,.63,head);
    mesh(ball(.15), 0xffffff, e, [0,0,0], .015).scale.z = .45;
    mesh(ball(.065), 0x241712, e, [0,0,.08], 0); return e;
  });
  const brows = [-.23,.23].map(x => mesh(box(.27,.055,.05), 0x3b2314, head, [x,.27,.66], 0));
  const mouth = mesh(ball(.11), 0x7a1f1f, head, [0,-.29,.63], .01);
  const arms = [-1,1].map(s => {
    const a = group(s*.45,1.05,0,g);
    mesh(cyl(.11,.1,.75), shirt, a, [0,-.35,0]); mesh(ball(.14), 0xf2b98a, a, [0,-.78,0]); return a;
  });
  const smile = mesh(new THREE.TorusGeometry(.17,.035,10,24,Math.PI), 0x7a1f1f, head, [0,-.22,.65], 0); smile.rotation.z = Math.PI;
  return { g, head, eyes, brows, mouth, arms, smile };
}
const jun = person(0xff7b29, 0x2b1a12); mesh(box(1.26,.1,1.26), 0xffffff, jun.head, [0,.36,0]); const jersey = document.createElement('canvas'); jersey.width = jersey.height = 128; const nx = jersey.getContext('2d'); nx.fillStyle = '#1b1035'; nx.font = 'bold 100px sans-serif'; nx.textAlign = 'center'; nx.fillText('7', 64, 100); const tag = new THREE.Mesh(new THREE.PlaneGeometry(.55,.55), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(jersey), transparent: true })); tag.position.set(0,.55,.63); jun.g.add(tag);
function face(mood, t) {
  const tilt = { happy: -.12, angry: .38, sad: -.35, wow: -.2 }[mood];
  jun.brows[0].rotation.z = -tilt; jun.brows[1].rotation.z = tilt;
    const open = mood === 'wow' ? .7 : .35 + Math.abs(Math.sin(t*11))*.55;
  jun.mouth.scale.set(mood === 'sad' ? .9 : 1.3, mood === 'sad' ? .3 : open, .35);
  jun.smile.visible = mood === 'happy'; jun.mouth.visible = mood !== 'happy';
  const blink = (t % 3.1) < .12 ? .12 : 1;
  jun.eyes.forEach(e => e.scale.y = blink * (mood === 'wow' ? 1.05 : 1));
}

// Manok
function chicken(parent, pos, color) {
  const c = group(...pos, parent), m = toon(color);
  mesh(ball(.2), m, c).scale.set(1.25,.85,1);
  mesh(cyl(.06,.06,.28,10), 0xfff4d6, c, [.3,0,0], .012).rotation.z = Math.PI/2;
  mesh(ball(.08), 0xfff4d6, c, [.45,0,0], .012);
  return { c, m };
}
const pan = group(.55,.2,.35);
mesh(cyl(.9,.7,.25), 0x33333b, pan); mesh(cyl(.8,.8,.03), 0xf6c445, pan, [0,.14,0], 0);
mesh(box(.9,.1,.16), 0x22222a, pan, [1.25,.08,0]);
[[-.3,-.1],[.25,-.2],[0,.3]].forEach(([x,z],i) => chicken(pan, [x,.3,z], 0xe0952f).c.rotation.y = i*2);
const drops = Array.from({length:70}, () => mesh(ball(.045), 0xffd23f, scene, [0,0,0], .008));
const steam = Array.from({length:14}, () => mesh(ball(.16), toon(0xffffff, {transparent:true, opacity:.35}), scene, [0,0,0], 0));
const plate = group(.35,.1,.55);
mesh(cyl(.95,.75,.14), 0xffffff, plate);
const cold = [[-.35,0],[.2,-.2],[.1,.3]].map(([x,z],i) => { const k = chicken(plate, [x,.24,z], 0xa9834f); k.c.rotation.y = i*2; k.c.scale.y = .7; return k; });

// Air fryer (walang brand)
const fryer = group(.6,0,.1);
const shell = toon(0x2d2f36, { transparent: true });
const body = mesh(cyl(.78,.86,1.75), shell, fryer, [0,.9,0]);
const lid = mesh(cyl(.55,.76,.22), 0x454852, fryer, [0,1.87,0]);
const knob = group(0,1.33,.82,fryer);
mesh(cyl(.24,.24,.14), 0xf4a261, knob).rotation.x = Math.PI/2; mesh(box(.05,.18,.04), 0x241712, knob, [0,.1,.09], 0);
const drawer = group(0,.58,.55,fryer);
const front = mesh(box(.95,.66,.34), 0x3a3d46, drawer, [0,0,.18]);
mesh(box(.22,.48,.28), 0x15161a, drawer, [0,-.02,.48]);
const tray = group(0,-.2,-.35,drawer);
mesh(box(.9,.12,.9), 0x555a66, tray);
[[-.25,0],[.22,-.18],[.12,.25]].forEach(([x,z],i) => chicken(tray, [x,.22,z], 0xe0952f).c.rotation.y = i*2.3);
const inside = group(0,0,0,fryer);
const heater = [.5,.34,.18].map(r => { const h = mesh(ring(r,.04), new THREE.MeshBasicMaterial({color:0xff4d1f}), inside, [0,1.55,0], 0); h.rotation.x = Math.PI/2; return h; });
const fan = group(0,1.72,0,inside);
for (let i = 0; i < 4; i++) { const a = group(0,0,0,fan); a.rotation.y = i*Math.PI/2; mesh(box(.42,.04,.17), 0xdfe6ee, a, [.25,0,0], .012).rotation.x = .4; }
mesh(box(1.1,.05,1.1), 0x8d939f, inside, [0,.55,0]);
const food = [[-.25,.1],[.25,-.15],[.1,.3]].map(([x,z]) => chicken(inside, [x,.75,z], 0xe0952f));
const winds = [0,1,2,3].map(i => { const w = mesh(new THREE.TorusGeometry(.56,.028,8,48,Math.PI*1.4), new THREE.MeshBasicMaterial({color: i%2 ? 0xffb703 : 0xff6b1a}), inside, [0,.7+i*.22,0], 0); w.rotation.x = Math.PI/2; return w; });

// Pusa
const cat = group(-.7,0,.9);
mesh(ball(.34), 0xf08a3c, cat, [0,.32,0]).scale.set(1,1.1,.9);
const ch = group(0,.82,.05,cat);
mesh(ball(.29), 0xf08a3c, ch);
[-.18,.18].forEach(x => { mesh(cyl(0,.12,.22,4), 0xf08a3c, ch, [x,.28,0]); mesh(ball(.055), 0x241712, ch, [x*.6,.04,.27], 0); });
mesh(ball(.035), 0xff8fa3, ch, [0,-.05,.29], 0);
const tail = group(.28,.12,0,cat); mesh(cyl(.06,.08,.65,10), 0xf08a3c, tail, [.25,.18,0]).rotation.z = -1;

// Ibang product: totoong photo na nakatayo sa counter, at mga kahon bilang "hassle"
const G = window.MODE === 'generic';
const stand = group(.75,0,.1), heap = group(.55,0,.35), orbit = group(.75,1.15,.1);
if (G) {
  mesh(box(1.75,1.75,.12), 0xffd23f, stand, [0,1.05,0]);
  const img = document.getElementById('photo'), tex = new THREE.Texture(img);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6), new THREE.MeshBasicMaterial({ map: tex })); card.position.set(0,1.05,.08); stand.add(card);
  const ready = () => { tex.needsUpdate = true; if (window.__timelines?.main) renderAt(clockProxy.t); };
  img.complete ? ready() : img.onload = ready;
  [[-.5,.3],[.35,.28],[-.05,.82],[.15,1.3]].forEach(([x,y],n) => mesh(box(.7,.5,.6), [0xb08968,0x9c6644,0xddb892,0x7f5539][n], heap, [x,y,0]).rotation.y = n*.5 - .7);
  [0,1,2].forEach(n => { const w = mesh(new THREE.TorusGeometry(1.15,.03,8,48,Math.PI*1.3), new THREE.MeshBasicMaterial({color: 0xffb703}), orbit, [0,n*.45-.45,0], 0); w.rotation.x = Math.PI/2; });
}
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v*v*(3-2*v); };
const pop = v => { v = clamp(v); return 1 + 2.7*(v-1)**3 + 1.7*(v-1)**2; };
// ===== Brain: mga natutunan mula sa sample video =====
const BR = window.BRAIN || {};
const num = (v, lo, hi, d) => Number.isFinite(+v) && v !== null && v !== '' ? Math.max(lo, Math.min(hi, +v)) : d;
const hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v : null;
const ZOOM = num(BR.zoom, 0, 1, 0), SHAKE = num(BR.shake, 0, 1, 0), BOUNCE = num(BR.bounce, 0, 1, 0), WORDS = Math.round(num(BR.words, 1, 4, 3));
if (hex(BR.wall)) bricks.children.forEach((m, i) => m.material.color.set(BR.wall).multiplyScalar(i % 2 ? 1 : .88));
if (hex(BR.counter)) counter.material.color.set(BR.counter);
const look = document.createElement('style');
look.textContent = (hex(BR.highlight) ? `#cap span{color:${BR.highlight}}` : '') + (hex(BR.signBg) ? `#sign{background:${BR.signBg}}` : '') + (hex(BR.accent) ? `#sign{border-color:${BR.accent}}#sign b{color:${BR.accent}}` : '');
document.head.appendChild(look);

// Camera bawat eksena: [mula posisyon, mula tingin, hanggang posisyon, hanggang tingin]
const shots = {
  hook:  [[1,2.6,3],[.55,.5,.3],     [0,2.7,9],[0,1.4,0]],
  splat: [[-.6,2,7],[0,1.3,0],       [.8,1.7,5.6],[.2,1.2,0]],
  soggy: [[.4,2.8,4],[.3,.4,.5],     [0,2.6,7.6],[-.2,1.2,0]],
   idea:  [[-.4,2,9],[-.1,1.4,0],     [-.3,1.9,7.5],[-.2,1.5,0]],
  inside:[[.6,2.2,7.5],[.4,1.3,0],   [.6,2,4.8],[.6,1.2,0]],
  swirl: [[-1,2.8,5],[.6,1.1,0],     [2.2,2,5],[.6,1.1,0]],
  relax: [[-1.4,2.2,9],[-.3,1.3,0],  [1,2.2,8],[0,1.2,0]],
  cat:   [[1.6,3.6,6],[.4,.7,.9],       [.4,3.2,7],[0,.8,.8]],
  cta:   [[0,2.3,8.4],[0,1.35,0],    [0,2.4,9.4],[0,1.35,0]]
};
const sign = document.getElementById('sign'), cap = document.getElementById('cap');
function renderAt(t) {
  let i = STORY.findIndex(s => t < s.start + s.dur); if (i < 0) i = STORY.length - 1;
  const s = STORY[i], u = t - s.start, p = clamp(u / s.dur), id = s.id, is = (...a) => a.includes(id);
  const [a, la, b, lb] = shots[id], e = ease(p), mix = (x, y) => x.map((v, k) => v + (y[k]-v)*e);
  const to = mix(la,lb), back = is('hook','soggy','relax','cta') ? 1.14 : 1;
  cam.position.set(...mix(a,b).map((v,k) => to[k] + (v-to[k])*back)); cam.lookAt(...to);
  // Galaw ng camera ayon sa brain: in, out, orbit, o still
  const move = BR.camera?.[id];
  if (move) {
    const tgt = new THREE.Vector3(...lb), off = new THREE.Vector3(...b).sub(tgt);
    if (move === 'in') off.multiplyScalar(1.35 - .35*e);
    if (move === 'out') off.multiplyScalar(.8 + .2*e);
    if (move === 'orbit') off.applyAxisAngle(new THREE.Vector3(0,1,0), (e - .5)*.7);
    cam.position.copy(tgt).add(off); cam.lookAt(tgt);
  }
  // Punch-in sa simula ng eksena, at kaunting uga
  cam.zoom = 1 + ZOOM*.25*(1 - ease(u/.35)); cam.updateProjectionMatrix();
  cam.position.x += Math.sin(t*47)*.02*SHAKE;
  if (id === 'splat') cam.position.x += Math.sin(t*47) * .035;

  const warm = is('hook','splat','soggy','idea','inside','swirl');
  bricks.visible = warm; tiles.visible = !warm; wall.material.color.set(warm ? 0x8f3b22 : 0xe8d2a6);
  scene.background = new THREE.Color(0x3a1d12);

  jun.g.visible = !is('inside','swirl','cat');
  jun.g.position.set(id === 'splat' ? -.85 - ease(u/.4)*.25 : -.92, is('relax') ? -.15 : 0, is('idea') ? .5 : -.2);
  jun.g.position.y = Math.abs(Math.sin(t*6))*.14*BOUNCE;
  jun.g.rotation.y = is('idea') ? 0 : .25;
  face(is('splat') ? 'angry' : is('soggy') ? 'sad' : is('idea') ? 'wow' : 'happy', t);
  jun.head.rotation.z = is('idea') ? -.12*ease(u) : is('relax') ? Math.sin(t*2)*.08 : Math.sin(t*1.3)*.03;
  jun.arms[0].rotation.z = is('splat') ? -2.3 + Math.sin(t*14)*.3 : is('relax') ? -2.7 : -.35;
  jun.arms[1].rotation.z = is('splat') ? 2.3 - Math.sin(t*16)*.3 : is('relax') ? 2.7 : is('idea') ? 2.5*ease(u*2) : is('cta') ? 1.45 + Math.sin(t*4)*.12 : .6;

  pan.visible = is('hook','splat');
  drops.forEach((d, k) => {
    d.visible = pan.visible;
    const q = (t*(.9 + rnd(k)) + rnd(k+9)) % 1, ang = rnd(k+3)*6.28, far = (id === 'splat' ? 2.2 : .5) * q;
    d.position.set(pan.position.x + Math.cos(ang)*(rnd(k+5)*.6 + far), .42 + (id === 'splat' ? 3.6 : 1)*q*(1-q)*(.5+rnd(k+1)), pan.position.z + Math.sin(ang)*(.4 + far*.4));
  });
  steam.forEach((m, k) => {
    m.visible = is('hook','splat','cat'); const q = (t*.45 + k/14) % 1;
    m.position.set((id === 'cat' ? .6 : .55) + Math.sin(k*3 + t)*.3, (id === 'cat' ? .8 : .6) + q*1.7, .4); m.scale.setScalar(.4 + q); m.material.opacity = .4*(1-q);
  });
  plate.visible = id === 'soggy';
  cold.forEach((k, n) => { k.c.position.y = .24 - ease(u - 1.2)*.06; k.m.color.set(0xe0952f).lerp(new THREE.Color(0x8f7a58), ease((u-.8)/1.5)); });
  clock.visible = is('hook','splat','soggy'); hand.rotation.z = id === 'soggy' ? -ease(u/1.2)*12.5 : -3.67;

  fryer.visible = is('idea','inside','swirl','relax','cat','cta');
  fryer.position.x = is('inside','swirl') ? .6 : .75;
  fryer.scale.setScalar(id === 'idea' ? Math.max(.001, pop((u - 1.3)*2)) : id === 'cta' ? 1 + Math.sin(t*5)*.015 : 1);
  const xray = is('inside','swirl'), k = xray ? (id === 'inside' ? ease((u-.3)/.9) : 1) : 0;
  shell.opacity = 1 - k*.86; shell.depthWrite = k < .1; body.children[0].visible = k < .1; lid.visible = k < .5;
  drawer.visible = k < .5; inside.visible = k > .05; knob.visible = k < .5; knob.rotation.z = -t*(id === 'relax' ? .8 : 0);
  drawer.position.z = .55 + (id === 'cat' ? ease(u/.6)*1.2 : 0); tray.visible = id === 'cat';
  fan.rotation.y = t*16;
  heater.forEach((h, n) => h.scale.setScalar(1 + Math.sin(t*8 + n)*.05));
  winds.forEach((w, n) => { w.visible = id === 'swirl' || u > s.dur*.6; w.rotation.z = -t*(5 + n*.7) - n*1.6; w.scale.setScalar(1 + Math.sin(t*3+n)*.07); });
  food.forEach((f, n) => { f.c.rotation.y = n*2 + t*.6; f.c.position.y = .75 + Math.abs(Math.sin(t*5 + n*2))*.07;
    f.m.color.set(0xf3c07a).lerp(new THREE.Color(0xc76a16), id === 'swirl' ? p : 0); });

  cat.visible = is('soggy','relax','cat','cta');
  cat.position.set(id === 'cat' ? -.55 : id === 'relax' ? -.3 : -.45, 0, .95);
  if (id === 'cat') cat.position.x = -2 + pop(u/.9)*1.5;
  ch.rotation.z = Math.sin(t*2.2)*.15; tail.rotation.z = Math.sin(t*4)*.35;

  stand.visible = heap.visible = orbit.visible = false;
  if (G) {
    stand.visible = fryer.visible; fryer.visible = false;
    pan.visible = plate.visible = false; drops.concat(steam).forEach(m => m.visible = false);
    heap.visible = is('hook','splat','soggy'); heap.rotation.z = id === 'splat' ? Math.sin(t*25)*.06 : 0;
    orbit.visible = is('inside','swirl'); orbit.children.forEach((w,n) => w.rotation.z = -t*3 - n*2);
    stand.scale.setScalar(id === 'idea' ? Math.max(.001, pop((u - 1.3)*2)) : 1);
    stand.rotation.y = id === 'swirl' ? Math.sin(u*1.5)*.4 : 0;
  }
  sign.children[0].textContent = s.sign[0]; sign.children[1].textContent = s.sign[1];
  sign.style.transform = `scale(${pop(u/.45)})`;
  const words = s.text.split(/\s+/), total = words.reduce((n, w) => n + w.length + 2, 0);
  let acc = 0, cur = 0; const at = clamp(u / Math.max(.1, s.dur - .35)) * total;
  words.forEach((w, n) => { if (at >= acc) cur = n; acc += w.length + 2; });
  const g = Math.floor(cur/WORDS)*WORDS;
  cap.innerHTML = words.slice(g, g+WORDS).map((w, n) => g+n === cur ? `<span>${w}</span>` : w).join(' ');
  R.render(scene, cam);
}
const clockProxy = { t: 0 };
const tl = gsap.timeline({ paused: true });
tl.to(clockProxy, { t: DUR, duration: DUR, ease: 'none', onUpdate: () => renderAt(clockProxy.t) });
window.__timelines = window.__timelines || {}; window.__timelines.main = tl;
window.renderAt = renderAt; renderAt(0);
