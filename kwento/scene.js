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
function person(shirt, hairColor, o = {}) {
  const skin = o.skin || 0xf2b98a;
  const g = group(), head = group(0,1.75,0,g);
    head.scale.setScalar(1.3); head.position.y = 1.95;
  mesh(cyl(.42,.62,1.25), shirt, g, [0,.62,0]);
  if (o.apron !== false) mesh(box(.66,.8,.1), 0xf4a261, g, [0,.55,.56]);
  mesh(ball(.68), skin, head).receiveShadow = false;
  mesh(new THREE.SphereGeometry(.71, 28, 16, 0, Math.PI*2, 0, Math.PI*.36), hairColor, head, [0,.03,-.03]).rotation.x = -.25;
  if (o.hairStyle === 'bald') head.children[head.children.length - 1].visible = false;
  if (o.hairStyle === 'long') [-.6,.6].forEach(x => mesh(cyl(.17,.22,.95), hairColor, head, [x,-.2,-.15]));
  if (o.hairStyle === 'bun') mesh(ball(.28), hairColor, head, [0,.8,-.1]);
  if (o.glasses) { [-.23,.23].forEach(x => mesh(ring(.2,.025), 0x241712, head, [x,.04,.72], 0)); mesh(box(.08,.03,.03), 0x241712, head, [0,.04,.74], 0); }
  const eyes = [-.23,.23].map(x => {
    const e = group(x,.04,.63,head);
    mesh(ball(.15), 0xffffff, e, [0,0,0], .015).scale.z = .45;
    mesh(ball(.065), 0x241712, e, [0,0,.08], 0); return e;
  });
  const brows = [-.23,.23].map(x => mesh(box(.27,.055,.05), 0x3b2314, head, [x,.27,.66], 0));
  const mouth = mesh(ball(.11), 0x7a1f1f, head, [0,-.29,.63], .01);
  const arms = [-1,1].map(s => {
    const a = group(s*.45,1.05,0,g);
    mesh(cyl(.11,.1,.75), shirt, a, [0,-.35,0]); mesh(ball(.14), skin, a, [0,-.78,0]); return a;
  });
  const smile = mesh(new THREE.TorusGeometry(.17,.035,10,24,Math.PI), 0x7a1f1f, head, [0,-.22,.65], 0); smile.rotation.z = Math.PI;
  return { g, head, eyes, brows, mouth, arms, smile };
}
// Cast galing sa Brain
const color = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
const actor = (c, shirt, hair) => {
  const p = person(color(c?.shirt, shirt), color(c?.hair, hair), { ...c, skin: color(c?.skin, 0xf2b98a) });
  p.size = Number.isFinite(+c?.size) && c?.size !== null ? Math.max(.65, Math.min(1.1, +c.size)) : 1;
  p.g.scale.setScalar(p.size); return p;
};
const CAST = window.BRAIN?.cast || {};
const jun = actor(CAST.main, '#2f80c2', '#2b1a12');
const mate = CAST.sub ? actor(CAST.sub, '#e76f51', '#3b2314') : null;
const sweat = mesh(ball(.09), 0x6fd3ff, jun.head, [.56,.3,.5], .012); sweat.scale.set(.8,1.4,.6);
const teeth = group(0,-.29,.69,jun.head);
mesh(box(.36,.16,.05), 0xffffff, teeth, [0,0,0], .02);
[-.09,0,.09].forEach(x => mesh(box(.012,.16,.01), 0x241712, teeth, [x,0,.035], 0));
mesh(box(.36,.012,.01), 0x241712, teeth, [0,0,.035], 0);
function face(mood, t) {
  const tilt = { happy: -.12, angry: .38, sad: -.35, wow: -.2 }[mood];
  jun.brows[0].rotation.z = -tilt; jun.brows[1].rotation.z = tilt;
  jun.brows.forEach(b => b.position.y = mood === 'wow' ? .37 : .27);
  const open = mood === 'wow' ? 1.3 : .35 + Math.abs(Math.sin(t*11))*.55;
  jun.mouth.scale.set(mood === 'sad' ? .9 : 1.3, mood === 'sad' ? .3 : open, .35);
  jun.smile.visible = mood === 'happy';
  teeth.visible = mood === 'angry';
  jun.mouth.visible = mood !== 'happy' && mood !== 'angry';
  sweat.visible = mood === 'sad' || mood === 'angry';
  sweat.position.y = .35 - (t % 1)*.2;
  const blink = (t % 3.1) < .12 ? .12 : 1, size = mood === 'wow' ? 1.4 : 1;
  jun.eyes.forEach(e => e.scale.set(size, size*blink, 1));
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
function parts(list, parent) {
  (Array.isArray(list) ? list : []).slice(0, 30).forEach(q => {
    const v = (a, i, lo, hi, d) => Number.isFinite(+a?.[i]) ? Math.max(lo, Math.min(hi, +a[i])) : d;
    const [x, y, z] = [0,1,2].map(i => v(q.size, i, .04, 2, .4));
    const geo = q.shape === 'cylinder' ? cyl(x/2, x/2, y) : q.shape === 'cone' ? cyl(0, x/2, y) : q.shape === 'sphere' ? ball(x/2) : q.shape === 'torus' ? ring(x/2, Math.min(y, x/4)) : box(x, y, z);
    const m = mesh(geo, /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : '#8d99ae', parent, [v(q.pos,0,-1.2,1.2,0), v(q.pos,1,0,2.4,.5), v(q.pos,2,-1,1,0)]);
    m.rotation.set(...[0,1,2].map(i => v(q.rot, i, -6.3, 6.3, 0)));
  });
}
const design = window.BRAIN?.model?.length && !window.BRAIN.usePhoto;
if (G) {
  if (design) parts(BRAIN.model, stand);
  if (window.BRAIN?.problem?.length) parts(BRAIN.problem, heap);
}
if (false) { // hindi na ipinapakita ang picture mismo
  mesh(box(1.75,1.75,.12), 0xffd23f, stand, [0,1.05,0]);
  const img = document.getElementById('photo'), tex = new THREE.Texture(img);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6), new THREE.MeshBasicMaterial({ map: tex })); card.position.set(0,1.05,.08); stand.add(card);
  const ready = () => { tex.needsUpdate = true; if (window.__timelines?.main) renderAt(clockProxy.t); };
  img.complete ? ready() : img.onload = ready;
}
if (G) {
  if (false) [[-.5,.3],[.35,.28],[-.05,.82],[.15,1.3]].forEach(([x,y],n) => mesh(box(.7,.5,.6), [0xb08968,0x9c6644,0xddb892,0x7f5539][n], heap, [x,y,0]).rotation.y = n*.5 - .7);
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
const card = document.createElement('style');
card.textContent = `
#sign{position:absolute!important;top:150px!important;left:80px!important;right:80px!important;width:auto!important;background:#fffaf0!important;border:6px solid #241712!important;border-radius:28px!important;padding:24px!important;text-align:center!important;box-shadow:0 10px 0 #0004}
#sign>:first-child{display:inline-block;background:#e63946;color:#fff!important;font-size:30px!important;padding:4px 18px;border-radius:12px}
#sign>:first-child:empty{display:none}
#sign>:last-child{display:block;color:#241712!important;font-size:52px!important;line-height:1.15}
#cap{font-size:72px!important;font-weight:900!important;-webkit-text-stroke:12px #111;paint-order:stroke fill}
#cap span{color:#ffd60a!important}`;
document.head.appendChild(card);
// Camera bawat eksena: [mula posisyon, mula tingin, hanggang posisyon, hanggang tingin]
const shots = {
  hook:  [[1,2.6,3],[.55,.5,.3],     [0,2.7,9],[0,1.4,0]],
  splat: [[-.6,2,7],[0,1.3,0],       [.8,1.7,5.6],[.2,1.2,0]],
  soggy: [[.4,2.8,4],[.3,.4,.5],     [0,2.6,7.6],[-.2,1.2,0]],
  idea:  [[-1.2,1.9,5.5],[-1,1.6,0], [-1,1.9,3.8],[-1.1,1.8,0]],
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
  const [a, la, b, lb] = shots[id], e = p*p*p*(p*(p*6 - 15) + 10), mix = (x, y) => x.map((v, k) => v + (y[k]-v)*e);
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
  if (mate) {
    mate.g.visible = is('splat','soggy','relax','cta');
    is('relax','cta') ? mate.g.position.set(1.25, -.1, 1.25) : mate.g.position.set(1.5, 0, -1.25);
    mate.g.scale.setScalar(mate.size * (is('relax','cta') ? .8 : 1)); mate.g.rotation.y = -.35;
    mate.smile.visible = !is('splat','soggy'); mate.mouth.visible = !mate.smile.visible; mate.mouth.scale.set(1.1,.7,.35);
    mate.head.rotation.z = Math.sin(t*1.7)*.07;
    mate.arms[0].rotation.z = -.4; mate.arms[1].rotation.z = is('cta') ? 2.4 + Math.sin(t*6)*.25 : .4;
  }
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
  // Laging dahan-dahang lumalapit, tumatagilid sa impact, at flash pagkatapos ng hook
  cam.zoom *= 1 + .06*p; cam.updateProjectionMatrix();
  if (id === 'splat' && u < .35) cam.rotateZ((Math.floor(t*30) % 2 ? .07 : -.07) * (1 - u/.35));
  if (id === 'idea') cam.rotateZ(-.07*ease(u*2));
  R.domElement.style.filter = i === 1 && u < .2 ? `brightness(${1 + 2*(1 - u/.2)})` : '';
  stage(id, u, p, t, s);
  R.render(scene, cam);
}
// ===== DESK SET: para sa gadget / keyboard na product =====
const DESK = (window.BRAIN?.set || (/keyboard|keys|gadget|earbud|headphone|laptop/i.test(STORY.map(s => s.text + s.sign.join(' ')).join(' ')) ? 'desk' : '')) === 'desk';
let stage = () => {};
if (DESK) {
  const glow = c => new THREE.MeshBasicMaterial({ color: c });
  const room = group(), kb = group(.35,.06,.75), kit = group(), buds = group(.4,.1,.8);
  mesh(box(24,16,.1), 0x3d5a80, room, [0,3,-2.38], 0);
  mesh(box(2.2,1.7,.08), 0x98c1d9, room, [-1.5,3.1,-2.28]); mesh(box(.07,1.7,.1), 0xffffff, room, [-1.5,3.1,-2.22], 0); mesh(ball(.25), glow(0xfff3b0), room, [-1.1,3.5,-2.22], 0);
  mesh(box(2,.12,.5), 0x8a5a3b, room, [1.4,3.2,-2.1]);
  [0xee6c4d,0xffd166,0x06d6a0,0xf4f1de,0xef476f].forEach((c,i) => mesh(box(.18,.6 + (i%3)*.12,.4), c, room, [.7 + i*.24,3.58,-2.1]));
  mesh(box(2.1,1.35,.12), 0x22223b, room, [.6,1.55,-1.2]); const screen = mesh(box(1.9,1.15,.04), glow(0x48cae4), room, [.6,1.55,-1.11], 0);
  mesh(box(.18,.8,.15), 0x4a4e69, room, [.6,.45,-1.25]); mesh(box(.9,.07,.5), 0x4a4e69, room, [.6,.05,-1.2]);
  mesh(cyl(.22,.22,.45), 0xef476f, room, [2.05,.25,.1]); mesh(ring(.13,.035), 0xef476f, room, [2.29,.25,.1]);
  mesh(cyl(.04,.04,1.6), 0xffb703, room, [-2.2,.8,-.9]); mesh(cyl(.12,.42,.45), 0xffb703, room, [-2,1.65,-.9]).rotation.z = .5;

  // Keyboard na may bawat key, at mga dumi sa ibabaw
  mesh(box(2.15,.14,.95), 0x2b2d42, kb);
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) keys.push(mesh(box(.17,.1,.17), (r + c) % 9 ? 0xf1faee : 0xff9f1c, kb, [-.9 + c*.2, .12, -.31 + r*.21], .008));
  const dirt = Array.from({length:45}, (_, k) => mesh(ball(.022 + rnd(k)*.028), [0x8d6e63,0xbcaaa4,0x6d4c41,0xffd166][k%4], kb, [0,0,0], .006));
  const sparks = Array.from({length:9}, () => { const g = group(0,0,0,kb); mesh(box(.2,.035,.035), glow(0xffffff), g, [0,0,0], 0); mesh(box(.035,.2,.035), glow(0xffffff), g, [0,0,0], 0); return g; });

  // Cleaning kit (walang brand): brush, panlinis ng earbuds, spray, key puller
  const brush = group(0,0,0,kit), pen = group(0,0,0,kit), spray = group(0,0,0,kit), puller = group(0,0,0,kit);
  mesh(box(.34,.9,.2), 0xf8f9fa, brush, [0,.75,0]); mesh(box(.12,.18,.23), 0xff8fab, brush, [0,.85,0], .01);
  for (let i = 0; i < 9; i++) mesh(box(.028,.3,.15), 0xadb5bd, brush, [-.14 + i*.035,.15,0], .006);
  mesh(cyl(.085,.085,.9), 0x8ecae6, pen, [0,.65,0]); mesh(cyl(.01,.075,.25), 0xf8f9fa, pen, [0,.07,0]); mesh(ball(.09), 0xf8f9fa, pen, [0,1.12,0]);
  mesh(cyl(.2,.2,.55), 0xbde0fe, spray, [0,.3,0]); mesh(cyl(.09,.09,.16), 0xf8f9fa, spray, [0,.66,0]); mesh(box(.22,.09,.1), 0xf8f9fa, spray, [.06,.78,0]);
  mesh(ring(.16,.04), 0xff8fab, puller, [0,.55,0]); [-.09,.09].forEach(x => mesh(box(.04,.42,.04), 0xdee2e6, puller, [x,.2,0], .008));

  const drawn = (window.BRAIN?.tools || []).filter(q => q?.parts?.length).slice(0, 4);
  if (drawn.length) [brush, pen, spray, puller].forEach((g, n) => { g.clear(); parts(drawn[n]?.parts, g); });

  // Earbuds na may dumi
  [-.4,.4].forEach(x => { mesh(ball(.27), 0xf8f9fa, buds, [x,.28,0]); mesh(cyl(.08,.07,.6), 0xf8f9fa, buds, [x,.05,.3]).rotation.x = 1.2;
    for (let k = 0; k < 7; k++) mesh(ball(.035), 0xa1887f, buds, [x + Math.cos(k)*.09, .3 + Math.sin(k*2)*.09, .26], .006); });

  const views = { hook:[[-.5,1.5,3],[.2,.15,.75], [.9,2,3.8],[.35,.15,.6]], splat:[[-.6,2.2,6.5],[-.1,.9,0], [.6,1.9,5.6],[0,.8,.2]],
    soggy:[[1.5,1.2,3.4],[.4,.35,.8], [.2,1,2.8],[.4,.35,.8]], idea:[[-.9,1.9,6],[-.4,1.3,0], [0,2,6.6],[-.1,1.1,0]],
    inside:[[-.4,1.8,5.6],[.2,1.1,.3], [.9,1.7,5],[.2,1.05,.3]], swirl:[[-.9,2.1,3.4],[0,.2,.7], [1.6,2,3.6],[.4,.2,.7]],
    relax:[[-1.5,2.6,7.4],[0,.9,0], [.7,2.3,6.8],[0,.9,0]], cat:[[1.2,2,4.6],[.2,.55,.7], [0,1.7,4.2],[.1,.55,.7]], cta:[[0,2.4,8.2],[0,1.2,0], [0,2.5,9],[0,1.2,0]] };

  stage = (id, u, p, t, s) => {
    const is = (...a) => a.includes(id), e = ease(p), [a, la, b, lb] = views[id], mix = (x, y) => x.map((v, k) => v + (y[k]-v)*e);
    bricks.visible = tiles.visible = wall.visible = clock.visible = false; room.visible = true;
    scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.5) o.visible = false; });
    pan.visible = plate.visible = fryer.visible = stand.visible = heap.visible = orbit.visible = false;
    drops.concat(steam).forEach(m => m.visible = false);
    const at = mix(la,lb), far = is('hook','soggy','inside','swirl','cat') ? 1.35 : 1.08;
    cam.position.set(...mix(a,b).map((v,k) => at[k] + (v-at[k])*far)); cam.lookAt(...at); counter.material.color.set('#a8754c'); cam.zoom = 1 + .05*p; cam.updateProjectionMatrix();
    jun.g.visible = is('splat','idea','relax','cta'); jun.g.position.set(is('idea') ? -.8 : -1.15, 0, is('idea') ? .3 : -.15);
    if (mate) mate.g.visible = is('splat','relax','cta');
    cat.visible = is('cat','cta'); cat.position.set(is('cat') ? -.9 + e*1.1 : -.75, is('cat') ? .2 : 0, is('cat') ? .75 : 1.1);
    screen.material.color.set(is('hook','splat','soggy') ? 0xef476f : 0x48cae4);

    const clean = id === 'swirl' ? e : is('relax','cat','cta') ? 1 : 0;
    kb.visible = !is('soggy','inside'); kb.position.z = is('cta') ? .2 : .75; buds.visible = id === 'soggy'; buds.rotation.y = -.3 + p*.6;
    keys.forEach((k, n) => k.position.y = .12 - ((id === 'hook' && n === 14) || (id === 'splat' && Math.sin(t*22 + n*7) > .8) || (is('relax','cat') && Math.sin(t*13 + n*5) > .92) ? .055 : 0));
    dirt.forEach((d, k) => {
      const x = -.95 + rnd(k+1)*1.9, z = -.35 + rnd(k+2)*.7, swept = clamp((clean*2.4 - 1.2 - x) * 3);
      d.visible = clean < 1 && swept < 1;
      const jump = id === 'splat' ? Math.abs(Math.sin(t*6 + k))*.5*rnd(k+3) : 0;
      d.position.set(x + swept*.7, .19 + jump + Math.sin(swept*3.14)*.9, z + swept*(rnd(k)-.5));
    });
    sparks.forEach((m, k) => { m.visible = clean === 1 || (id === 'swirl' && p > .7); m.position.set(-.9 + rnd(k+7)*1.8, .35 + rnd(k)*.35, -.3 + rnd(k+4)*.6); m.scale.setScalar(Math.abs(Math.sin(t*4 + k*1.7))); m.rotation.z = t; });

    kit.visible = is('idea','inside','swirl','cta');
    [brush, pen, spray, puller].forEach((g, n) => {
      g.visible = true; g.rotation.set(0,0,0); g.scale.setScalar(1);
      if (id === 'idea') { g.position.set(.25 + n*.42, .05, .5); g.scale.setScalar(Math.max(.001, pop((u - .4 - n*.18)*2.5))); }
      if (id === 'inside') { g.position.set(-.75 + n*.62, .5 + Math.sin(t*2.5 + n*1.6)*.1, .4); g.rotation.y = t*1.4 + n; g.scale.setScalar(.55 + .55*pop((u - n*s.dur*.2)*3)); }
      if (id === 'cta') g.position.set(.55 + n*.38, .02, .95 - n*.05), g.scale.setScalar(.75);
    });
    if (id === 'swirl') { spray.visible = puller.visible = pen.visible = false; const x = Math.sin(p*9.4)*.75; brush.position.set(.35 + x, .16, .75 + Math.sin(t*14)*.2); brush.rotation.z = Math.sin(t*14)*.25 - .3; }
  };
}

// ===== STORY SCENES: sariling sitwasyon bawat item, galing sa Director =====
if (window.BRAIN?.scenes?.length === 9) {
  const built = window.BRAIN.scenes.map(sc => {
    const root = group();
    mesh(box(24,16,.1), color(sc.bg, '#3d5a80'), root, [0,3,-2.4], 0);
    mesh(box(16,.3,6), color(sc.floor, '#a8754c'), root, [0,-.16,0]);
    const props = (Array.isArray(sc.props) ? sc.props : []).slice(0, 4).map(q => {
      const g = group(num(q.x,-1.2,1.2,0), 0, num(q.z,-1,1.5,.7), root);
      parts(q.product ? BRAIN.model : (q.parts || []).slice(0, 12), g);
      return { g, anim: q.anim, x: g.position.x };
    });
    return { sc, root, props };
  });
  const views = { close: [[.5,1.5,3.6],[0,.6,.6]], mid: [[0,2.2,6.5],[0,1,0]], wide: [[0,2.8,9.5],[0,1.2,0]], top: [[0,5.5,4],[0,.3,.4]] };
  stage = (id, u, p, t) => {
    const i = STORY.findIndex(s => s.id === id), { sc, root, props } = built[i];
    scene.children.forEach(o => { if (!o.isLight) o.visible = false; });
    root.visible = true;     sign.children[0].textContent = i === 0 && window.BRAIN.episode ? 'EPISODE ' + window.BRAIN.episode : ({ angry: 'PROBLEMA', sad: 'HAY NAKU', wow: 'GRABE!', happy: 'AYOS!' }[sc.mood] || '');
    const [pos, look] = views[sc.shot] || views.mid, k = 1.08 - .12*ease(p);
    cam.position.set(...pos.map((v, n) => look[n] + (v - look[n])*k)); cam.lookAt(...look);
    const act = sc.act, side = sc.shot === 'close' ? -1.1 : -1.3;
    jun.g.visible = act !== 'wala';
    jun.g.position.set(act === 'walk' ? -2.4 + ease(p)*1.4 : side, act === 'cheer' ? Math.abs(Math.sin(t*7))*.25 : 0, -.3);
    jun.g.rotation.y = .3; face(sc.mood || 'happy', t);
    jun.arms[0].rotation.z = act === 'panic' ? -2.3 + Math.sin(t*14)*.3 : act === 'cheer' ? -2.6 : -.35;
    jun.arms[1].rotation.z = act === 'panic' ? 2.3 - Math.sin(t*16)*.3 : act === 'cheer' ? 2.6 : act === 'point' ? 1.6 : act === 'reach' ? .8 + Math.sin(t*5)*.4 : .4;
    if (mate) { mate.g.visible = !!sc.sub && act !== 'wala'; mate.g.position.set(1.4, 0, -1.1); mate.g.rotation.y = -.35; }
    props.forEach(({ g, anim, x }, n) => {
      g.position.x = x; g.position.y = 0; g.rotation.set(0,0,0); g.scale.setScalar(1);
      if (anim === 'shake') g.rotation.z = Math.sin(t*22 + n)*.09;
      if (anim === 'bounce') g.position.y = Math.abs(Math.sin(t*5 + n))*.35;
      if (anim === 'spin') g.rotation.y = t*2;
      if (anim === 'drop') g.position.y = 2.5*(1 - ease(u/.7));
      if (anim === 'fly') { g.position.y = ease(p)*1.6; g.rotation.z = t*3; }
      if (anim === 'pop') g.scale.setScalar(Math.max(.001, pop((u - .3)*2)));
      if (anim === 'slide') g.position.x = x - 2.5*(1 - ease(u/.9));
    });
  };
}

const clockProxy = { t: 0 };
const tl = gsap.timeline({ paused: true });
tl.to(clockProxy, { t: DUR, duration: DUR, ease: 'none', onUpdate: () => renderAt(clockProxy.t) });
window.__timelines = window.__timelines || {}; window.__timelines.main = tl;
window.renderAt = renderAt; renderAt(0);
