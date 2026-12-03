import PROJECTS from './projects.js';
addEventListener('error',e=>{const h=document.querySelector('#hint');h.style.opacity=1;h.textContent='Error: '+e.message});
if(!window.THREE)document.querySelector('#hint').textContent='Three.js failed to load';


const $ = s => document.querySelector(s);
const rng = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(42);
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, ...o });
const colliders = [], lakes = []; let groundMat;
const segDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.domElement.style.cssText='position:fixed;inset:0';
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9dcef);
scene.fog = new THREE.Fog(0xb9dcef, 70, 150);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
const hemi = new THREE.HemisphereLight(0xffffff, 0x9cc4dc, 0.8); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 0.7); sun.position.set(-20, 40, 15); scene.add(sun);

addEventListener('resize', resize);
function resize() { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
resize();

const THEMES = {
  physics(g) {
    const mesh = (geo, c, x, y, z, par = g) => { const m = new THREE.Mesh(geo, toon(c)); m.position.set(x, y, z); par.add(m); return m; };
    const solid = (x, z, r) => { const v = g.localToWorld(new THREE.Vector3(x, 0, z)); colliders.push({ x: v.x, z: v.z, r }); };
    const steel = 0x5b6b7c;
    const tp = new THREE.Group(); tp.position.set(-6.2, 0.35, -1.5); g.add(tp); solid(-6.2, -1.5, 0.8);
    for (let i = 0; i < 3; i++) { const a = i * 2.094, leg = mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 6), steel, Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5, tp); leg.rotation.set(-Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25); }
    const sc = new THREE.Group(); sc.position.y = 2.1; tp.add(sc);
    mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.2, 10), 0xe8eef5, 0, 0, 0, sc).rotation.x = -0.9;
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0x7ff0ff })); lens.position.set(0, 0.68, -0.86); sc.add(lens);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
    c.fillStyle = '#0d2438'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#9fe8ff'; c.textAlign = 'center';
    c.font = '600 56px sans-serif'; c.fillText('S = k ln Ω', 256, 110); c.font = '600 42px sans-serif'; c.fillText('F Δx = T ΔS', 256, 190);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
    sign.position.set(5.8, 2.3, -2.5); g.add(sign); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6), steel, 5.8, 1.1, -2.5); solid(5.8, -2.5, 0.6);
    const R = 4.6, NR = 70, hr = 0.9, rays = [], holes = [{ x: -1.6, z: 0.4 }, { x: 1.7, z: -0.6 }];
    mesh(new THREE.CylinderGeometry(R + 0.3, R + 0.3, 0.05, 32), 0x14324a, 0, 0.38, 0);
    for (let i = 0; i < NR; i++) { const th = Math.PI * (i + Math.random() * 0.8) / NR; rays.push({ n: [Math.cos(th), Math.sin(th)], d: (Math.random() * 2 - 1) * R * 0.97, on: false }); }
    const sticks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), NR); sticks.frustumCulled = false; g.add(sticks);
    const dm = new THREE.Object3D();
    const draw = i => { const r = rays[i]; dm.position.set(r.n[0] * r.d, 0.5, r.n[1] * r.d); dm.rotation.y = Math.atan2(-r.n[0], -r.n[1]); dm.scale.set(r.on ? 2 * Math.sqrt(R * R - r.d * r.d) : 0, 1, 1); dm.updateMatrix(); sticks.setMatrixAt(i, dm.matrix); };
    const blocked = r => holes.some(h => Math.abs(h.x * r.n[0] + h.z * r.n[1] - r.d) < hr);
    const free = () => rays.filter(r => !blocked(r)).length;
    const hm = new THREE.MeshBasicMaterial({ color: 0x7ff0ff });
    holes.forEach(h => { h.m = new THREE.Mesh(new THREE.RingGeometry(hr - 0.12, hr, 24).rotateX(-Math.PI / 2), hm); h.m.position.set(h.x, 0.54, h.z); g.add(h.m); });
    rays.forEach((r, i) => { r.on = !blocked(r) && Math.random() > 0.5; draw(i); });
    const die = mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), 0xffffff, 0, 3.2, 0);
    die.add(new THREE.LineSegments(new THREE.EdgesGeometry(die.geometry), new THREE.LineBasicMaterial({ color: 0x0d2438 })));
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(18, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a5cff, map: new THREE.CanvasTexture(pc), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.position.set(0, 9, 0); g.add(glow);
    const rayMat = new THREE.MeshBasicMaterial({ color: 0xb8a8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), rayG = new THREE.Group(); g.add(rayG);
    for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.1).rotateX(-Math.PI / 2), rayMat), a = Math.PI * i / 18, d = (Math.random() * 2 - 1) * 9; m.rotation.y = a; m.position.set(Math.sin(a) * d, 0.56, Math.cos(a) * d); rayG.add(m); }
    const syms = ['Ω', 'S', 'k', 'ln', 'ΔS', 'T'].map(s => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#7a5cff'; x.font = '700 84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 64, 70); return new THREE.CanvasTexture(cv); });
    const sprites = Array.from({ length: 18 }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: syms[i % 6], transparent: true, opacity: 0, depthWrite: false })); sp.userData = { a: Math.random() * 6.283, r: 2 + Math.random() * 6, ph: Math.random() * 12 }; sp.scale.set(1.4, 1.4, 1); g.add(sp); return sp; });
    const dice = Array.from({ length: 8 }, () => { const d = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), toon(0x9b8cff)); d.add(new THREE.LineSegments(new THREE.EdgesGeometry(d.geometry), new THREE.LineBasicMaterial({ color: 0x2a1f66 }))); d.userData = { a: Math.random() * 6.283, r: 1 + Math.random() * 7, ph: Math.random() * 10, w: [Math.random() * 3, Math.random() * 3] }; d.scale.setScalar(0.001); g.add(d); return d; });
    let f = free(), acc = 0;
    function step() {
      const h = holes[Math.random() > 0.5 ? 1 : 0], o = holes[holes[0] === h ? 1 : 0], ox = h.x, oz = h.z;
      h.x += (Math.random() - 0.5) * 0.7; h.z += (Math.random() - 0.5) * 0.7;
      if (Math.hypot(h.x, h.z) > R - hr || Math.hypot(h.x - o.x, h.z - o.z) < 2 * hr) { h.x = ox; h.z = oz; return; }
      const nf = free();
      if (Math.random() < Math.exp(0.45 * (nf - f))) {
        f = nf; h.m.position.x = h.x; h.m.position.z = h.z;
        rays.forEach((r, i) => { if (r.on && blocked(r)) { r.on = false; draw(i); } });
      } else { h.x = ox; h.z = oz; }
    }
    return { update(dt, t, pr) {
      holes.forEach(h => h.m.scale.setScalar(1 + 0.25 * pr * Math.sin(t * 5)));
      if (Math.hypot(penguin.position.x - g.position.x, penguin.position.z - g.position.z) > 55) return;
      glow.material.opacity = 0.55 * pr * (0.85 + 0.15 * Math.sin(t * 2)); rayMat.opacity = 0.7 * pr; rayG.rotation.y = t * 0.1;
      sprites.forEach(s => { const u = s.userData, life = ((t * 0.5 + u.ph) % 12) / 12; s.position.set(Math.cos(u.a + t * 0.15) * u.r, 0.6 + life * 12, Math.sin(u.a + t * 0.15) * u.r); s.material.opacity = pr * Math.sin(Math.PI * life) * 0.95; });
      dice.forEach(d => { const u = d.userData, life = ((t * 0.7 + u.ph) % 10) / 10; d.position.set(Math.cos(u.a) * u.r, 0.7 + 11 * (1 - life * life), Math.sin(u.a) * u.r); d.rotation.x += dt * u.w[0] * (1 - life); d.rotation.y += dt * u.w[1] * (1 - life); d.scale.setScalar(Math.max(0.001, pr)); });
      sc.rotation.y = Math.sin(t * 0.15) * 1.2; die.rotation.x += dt * 0.7; die.rotation.y += dt * 0.9; die.position.y = 3.2 + Math.sin(t * 1.5) * 0.15;
      for (acc += dt; acc > 0.06; acc -= 0.06) step();
      for (let k = 0; k < 3; k++) { const i = (Math.random() * NR) | 0, r = rays[i]; r.on = !blocked(r) && Math.random() > 0.5; draw(i); }
      sticks.instanceMatrix.needsUpdate = true;
    } };
  },
  fusion(g) {
    const mesh = (geo, c, x, y, z, par = g) => { const m = new THREE.Mesh(geo, toon(c)); m.position.set(x, y, z); par.add(m); return m; };
    const solid = (x, z, r) => { const v = g.localToWorld(new THREE.Vector3(x, 0, z)); colliders.push({ x: v.x, z: v.z, r }); };
    const R0 = 2.6, Bt = 15, Bp = 3.75, W = 6, H = 1 / 60, M = 500;
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const field = ([x, y, z]) => {
      const Rr = Math.hypot(x, z), u = Rr - R0, r = Math.hypot(u, y) || 1e-6, bt = Bt * R0 / Rr, bp = Bp * r, rx = x / Rr, rz = z / Rr;
      return [-bt * rz - bp * y / r * rx, bp * u / r, bt * rx - bp * y / r * rz];
    };
    const boris = (P, V, h, b) => {
      const k = h / 2, t = [b[0] * k, b[1] * k, b[2] * k], s = 2 / (1 + t[0] * t[0] + t[1] * t[1] + t[2] * t[2]);
      const c1 = cross(V, t), vp = [V[0] + c1[0], V[1] + c1[1], V[2] + c1[2]], c2 = cross(vp, [t[0] * s, t[1] * s, t[2] * s]);
      for (let i = 0; i < 3; i++) { V[i] += c2[i]; P[i] += V[i] * h; }
    };
    const mk = (col, n, par) => {
      const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.85 })); line.frustumCulled = false; par.add(line);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: col })); par.add(m);
      return { pos, geo, M: n, m };
    };
    const tk = new THREE.Group(); tk.position.y = 2.4; g.add(tk); solid(0, 0, 3.7);
    mesh(new THREE.CylinderGeometry(1, 1.4, 2.2, 10), 0x4a5a6a, 0, 1.1, 0);
    const plasma = new THREE.Mesh(new THREE.TorusGeometry(R0, 0.9, 14, 56).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: 0.18, depthWrite: false })); tk.add(plasma);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7a45, map: new THREE.CanvasTexture(pc), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.position.set(0, 9, 0); g.add(glow);
    const coil = toon(0xc98b4a);
    for (let i = 0; i < 12; i++) { const pv = new THREE.Group(), c = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 6, 24), coil); pv.rotation.y = i * Math.PI / 6; c.position.x = R0; pv.add(c); tk.add(pv); }
    const spawn = o => {
      const Rr = R0 + o.r * Math.cos(o.th), par = 2.6 * o.c, pe = 2.6 * Math.sqrt(1 - o.c * o.c), ph = o.ph;
      o.P = [Rr * Math.cos(ph), o.r * Math.sin(o.th), Rr * Math.sin(ph)];
      o.V = [-Math.sin(ph) * par + Math.cos(ph) * pe, 0, Math.cos(ph) * par + Math.sin(ph) * pe];
      for (let i = 0; i < o.M; i++) o.pos.set(o.P, i * 3);
    };
    const parts = [[0.5, 0, 0, 0.95, 0xffffff], [0.5, 0, 2, 0.12, 0x7ff0ff], [0.45, 1.05, 4, 0.2, 0xffd166]].map(([r, th, ph, c, col]) => { const o = Object.assign(mk(col, M, tk), { r, th, ph, c }); spawn(o); return o; });
    const pad = new THREE.Group(); pad.position.set(-5.6, 0.4, 1.2); g.add(pad);
    mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.06, 24), 0x14324a, 0, 0, 0, pad);
    const reset = o => { o.P = [0.2, 0, 0]; o.V = [0, 0, 1.2]; for (let i = 0; i < o.M; i++) o.pos.set([0.2, 0.15, 0], i * 3); };
    const bo = mk(0x7ff0ff, 120, pad), eu = mk(0xffa24d, 120, pad); reset(bo); reset(eu);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
    c.fillStyle = '#0d2438'; c.fillRect(0, 0, 512, 256); c.textAlign = 'center'; c.font = '600 44px sans-serif';
    c.fillStyle = '#7ff0ff'; c.fillText('Boris: holds its orbit', 256, 100); c.fillStyle = '#ffa24d'; c.fillText('Euler: gains energy', 256, 180);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
    sign.position.set(-5.6, 2.3, 3.6); g.add(sign); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6), 0x5b6b7c, -5.6, 1.1, 3.6); solid(-5.6, 3.6, 0.6);
    let pacc = 0;
    return { update(dt, t, pr) {
      plasma.material.opacity = 0.18 + 0.32 * pr * (0.8 + 0.2 * Math.sin(t * 3)); glow.material.opacity = 0.6 * pr * (0.85 + 0.15 * Math.sin(t * 2.3));
      if (Math.hypot(penguin.position.x - g.position.x, penguin.position.z - g.position.z) > 55) return;
      parts.forEach(o => {
        for (let i = 0; i < 6; i++) boris(o.P, o.V, dt / 6, field(o.P));
        if (Math.hypot(Math.hypot(o.P[0], o.P[2]) - R0, o.P[1]) > 0.92) spawn(o);
        o.pos.copyWithin(0, 3); o.pos.set(o.P, (o.M - 1) * 3); o.geo.attributes.position.needsUpdate = true; o.m.position.set(o.P[0], o.P[1], o.P[2]);
      });
      for (pacc += dt; pacc > H; pacc -= H) {
        boris(bo.P, bo.V, H, [0, W, 0]);
        const k = cross(eu.V, [0, W, 0]); for (let i = 0; i < 3; i++) { eu.P[i] += eu.V[i] * H; eu.V[i] += k[i] * H; }
      }
      if (Math.hypot(eu.P[0], eu.P[2]) > 1.25) reset(eu);
      [bo, eu].forEach(o => { o.pos.copyWithin(0, 3); o.pos.set([o.P[0], 0.15, o.P[2]], (o.M - 1) * 3); o.geo.attributes.position.needsUpdate = true; o.m.position.set(o.P[0], 0.15, o.P[2]); });
    } };
  }
};

function buildWorld(projects) {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 48).rotateX(-Math.PI / 2), (groundMat = toon(0xf4fbff)));
  scene.add(ground);
  const zones = [];
  const list = projects.length ? projects : [{ id: 'welcome', title: 'Welcome', color: 0xffc46b, overview: 'Add entries to projects.js and islands appear.', home: true }];

  list.forEach((p, i) => {
    const g = new THREE.Group();
    const r = projects.length ? 26 + 10 * Math.sqrt(i) : 0, a = i * 2.39996;
    g.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r);
    const island = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 0.6, 8), toon(0xbfe4f7));
    island.position.y = 0.05; g.add(island);
    const glow = new THREE.MeshBasicMaterial({ color: p.color });
    let ring, fx;
    if (p.home) {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xffffff));
      const door = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.6, 12).rotateX(Math.PI / 2), toon(0xf4fbff));
      door.position.set(0, 0.9, 3.4);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.9, 12), new THREE.MeshBasicMaterial({ color: 0x1b3550 }));
      hole.position.set(0, 0.9, 4.72);
      g.add(dome, door, hole);
      ring = new THREE.Mesh(new THREE.TorusGeometry(7, 0.12, 6, 40).rotateX(Math.PI / 2), glow);
    } else if (THEMES[p.theme]) {
      ring = new THREE.Mesh(new THREE.TorusGeometry(7, 0.12, 6, 40).rotateX(Math.PI / 2), glow);
      g.lookAt(0, 0, 0); g.updateMatrixWorld(true); fx = THEMES[p.theme](g, p);
    } else {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3, 0.35, 8, 24, Math.PI), glow);
      arch.position.y = 3.2;
      const pillar = new THREE.CylinderGeometry(0.35, 0.35, 3.2, 8);
      [-3, 3].forEach(x => { const m = new THREE.Mesh(pillar, glow); m.position.set(x, 1.6, 0); g.add(m); });
      g.add(arch);
      ring = new THREE.Mesh(new THREE.TorusGeometry(7, 0.12, 6, 40).rotateX(Math.PI / 2), glow);
      g.lookAt(0, 0, 0);
    }
    ring.position.y = 0.4; g.add(ring);
    const light = new THREE.PointLight(p.color, 1.2, 18); light.position.y = 4; g.add(light);
    scene.add(g);
    zones.push({ data: p, pos: g.position, radius: 7, ring, glow, fx, active: false });
  });

  const hubs = zones.filter(z => !z.data.home).map(z => z.pos);
  const clear = (x, z, r) => !zones.some(zn => Math.hypot(x - zn.pos.x, z - zn.pos.z) < r + 10) && Math.hypot(x, z - 10) > r + 6 && !hubs.some(h => segDist(x, z, 0, 10, h.x, h.z) < r + 3);
  const pathMat = toon(0x86c9ec);
  hubs.forEach(h => {
    const dx = h.x, dz = h.z - 10, m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, Math.hypot(dx, dz)).rotateX(-Math.PI / 2), pathMat);
    m.position.set(h.x / 2, 0.04, (h.z + 10) / 2); m.rotation.y = Math.atan2(dx, dz); scene.add(m);
  });
  for (let i = 0, tries = 0; i < 5 && tries < 80; tries++) {
    const a = rng() * 6.283, d = 18 + rng() * 80, r = 6 + rng() * 6, x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (!clear(x, z, r) || lakes.some(l => Math.hypot(x - l.x, z - l.z) < l.r + r + 2)) continue;
    const lk = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 14), toon(0x7cc4ea)), sh = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.07, 9), toon(0xa4dcf4));
    lk.position.set(x, 0.03, z); sh.position.set(x, 0.035, z); sh.rotation.y = rng() * 3;
    scene.add(lk, sh); lakes.push({ x, z, r }); i++;
  }
  const ice = new THREE.IcosahedronGeometry(1, 0), drift = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0, n = 0; i < 200 && n < 70; i++) {
    const a = rng() * 6.283, d = 14 + rng() * 120, x = Math.sin(a) * d, z = Math.cos(a) * d, berg = rng() > 0.45, s = 1 + rng() * (berg ? 3 : 2.5);
    if (!clear(x, z, s) || lakes.some(l => Math.hypot(x - l.x, z - l.z) < l.r + s)) continue;
    n++;
    const m = new THREE.Mesh(berg ? ice : drift, toon(berg ? (rng() > 0.5 ? 0x4aa3d4 : 0x6dbbe3) : 0xe2f2fb));
    m.scale.set(s, berg ? s * 1.4 : s * 0.4, s); m.position.set(x, berg ? s * 0.7 : 0.1, z); m.rotation.y = rng() * 6;
    scene.add(m); if (berg) colliders.push({ x, z, r: s * 0.9 });
  }
  return zones;
}

function buildPenguin() {
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const add = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); tilt.add(m); return m; };
  const black = toon(0x1c2a3a), white = toon(0xffffff), orange = toon(0xff9a2e);
  add(new THREE.CapsuleGeometry(0.55, 0.9, 4, 10).rotateX(Math.PI / 2), black, 0, 0.5, 0).scale.set(1, 0.75, 1);
  add(new THREE.CapsuleGeometry(0.45, 0.8, 4, 10).rotateX(Math.PI / 2), white, 0, 0.3, 0.05).scale.set(1, 0.6, 1);
  add(new THREE.SphereGeometry(0.42, 12, 10), black, 0, 0.6, 1.05);
  add(new THREE.ConeGeometry(0.16, 0.45, 8).rotateX(Math.PI / 2), orange, 0, 0.52, 1.5);
  [-1, 1].forEach(s => {
    add(new THREE.SphereGeometry(0.08, 6, 6), white, s * 0.18, 0.72, 1.38);
    add(new THREE.CapsuleGeometry(0.1, 0.55, 3, 6), black, s * 0.68, 0.45, 0.35, 0, s * 1.2);
    add(new THREE.BoxGeometry(0.28, 0.06, 0.4), orange, s * 0.25, 0.12, -1.15);
  });
  root.position.y = 0.4; scene.add(root);
  return root;
}

const N = 360, tPos = new Float32Array(N * 3).fill(-100), tLife = new Float32Array(N), tVel = new Float32Array(N * 2);
const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
const pc = document.createElement('canvas'); pc.width = pc.height = 32;
const px = pc.getContext('2d'), pg = px.createRadialGradient(16, 16, 0, 16, 16, 16);
pg.addColorStop(0, '#fff'); pg.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = pg; px.fillRect(0, 0, 32, 32);
const trailMat = new THREE.PointsMaterial({ color: 0x7fc4ee, size: 1.2, map: new THREE.CanvasTexture(pc), transparent: true, opacity: 0.9, depthWrite: false });
scene.add(Object.assign(new THREE.Points(tGeo, trailMat), { frustumCulled: false }));
let tIdx = 0;
function emit(x, z) {
  const i = tIdx++ % N, a = rng() * 6.283, v = 0.6 + rng() * 1.2;
  tPos.set([x + (rng() - .5) * .8, 0.2, z + (rng() - .5) * .8], i * 3);
  tVel[i * 2] = Math.cos(a) * v - vel.x * 0.12; tVel[i * 2 + 1] = Math.sin(a) * v - vel.z * 0.12; tLife[i] = 1;
}
function updateTrail(dt) {
  for (let i = 0; i < N; i++) if (tLife[i] > 0) {
    tLife[i] -= dt * 1.2; tPos[i * 3] += tVel[i * 2] * dt; tPos[i * 3 + 2] += tVel[i * 2 + 1] * dt; tPos[i * 3 + 1] += dt * 0.5;
    if (tLife[i] <= 0) tPos[i * 3 + 1] = -100;
  }
  tGeo.attributes.position.needsUpdate = true;
}

let pres = 0, vigZ = null;
const tint = new THREE.Color(), vig = $('#vig');
const DAY = { bg: new THREE.Color(0xb9dcef), gr: new THREE.Color(0xf4fbff), fl: new THREE.Color(0x9fcfea) }, NIGHT = { bg: new THREE.Color(0x0b1a33), gr: new THREE.Color(0x5d86ad), fl: new THREE.Color(0xffffff) };
const aur = [0x3dffb0, 0x45c8ff, 0xa078ff].map((c, k) => {
  const geo = new THREE.PlaneGeometry(220, 16, 70, 5).rotateX(-Math.PI / 2), p = geo.attributes.position, col = new Float32Array(p.count * 3), cc = new THREE.Color(c);
  for (let i = 0; i < p.count; i++) { const v = Math.pow(Math.sin((p.getZ(i) + 8) / 16 * Math.PI), 1.5); col.set([cc.r * v, cc.g * v, cc.b * v], i * 3); p.setY(i, 20 + k * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.userData.base = Float32Array.from(p.array); scene.add(m); return m;
});
const SN = 450, sPos = new Float32Array(SN * 3), sGeo = new THREE.BufferGeometry();
for (let i = 0; i < SN; i++) sPos.set([Math.random() * 90, Math.random() * 22, Math.random() * 90], i * 3);
sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
const snow = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0x9fcfea, size: 0.35, map: new THREE.CanvasTexture(pc), transparent: true, opacity: 0.85, depthWrite: false }));
snow.frustumCulled = false; scene.add(snow);
function atmos(t, dt, sp) {
  const n = THREE.MathUtils.smoothstep(-Math.cos(t / 110 * 6.283), -0.3, 0.4);
  let pz = null, pm = 0, nz = null, nd = 1e9; const tp = {};
  for (const z of zones) {
    const pr = z.pr || 0, d = Math.hypot(penguin.position.x - z.pos.x, penguin.position.z - z.pos.z);
    if (pr > pm) { pm = pr; pz = z; } if (d < nd) { nd = d; nz = z; }
    if (z.data.theme) tp[z.data.theme] = Math.max(tp[z.data.theme] || 0, pr);
  }
  pres = pm; tint.setHex(pz ? (pz.data.tint ?? pz.data.color) : 0xffffff);
  const th = nz && nz.data.theme, npr = nz ? nz.pr || 0 : 0, appr = THREE.MathUtils.clamp((32 - nd) / 22, 0, 1);
  const order = th === 'physics' ? appr * (1 - npr) : 0, spark = th === 'fusion' ? npr : 0;
  scene.background.lerpColors(DAY.bg, NIGHT.bg, n).lerp(tint, pm * 0.28); scene.fog.color.copy(scene.background);
  groundMat.color.lerpColors(DAY.gr, NIGHT.gr, n).lerp(tint, pm * 0.18);
  snow.material.color.lerpColors(DAY.fl, NIGHT.fl, n).lerp(tint, Math.max(spark, order * 0.6, pm * (th === 'physics' ? 0.85 : 0.4))); snow.material.size = 0.35 + 0.3 * spark + 0.3 * order + 0.4 * (th === 'physics' ? npr : 0);
  hemi.intensity = 0.8 - 0.4 * n; sun.intensity = 0.7 - 0.5 * n; hemi.color.setHex(0xffffff).lerp(tint, pm * 0.35);
  trailMat.color.setHex(0x7fc4ee).lerp(tint, pm * 0.85);
  vig.style.opacity = pm * 0.9;
  if (pz && pz !== vigZ) { vigZ = pz; vig.style.background = `radial-gradient(ellipse at center, transparent 40%, rgba(${tint.r * 255 | 0},${tint.g * 255 | 0},${tint.b * 255 | 0},0.7) 130%)`; }
  if (ac && lay) { const a = ac.currentTime, f = tp.fusion || 0; lay.mikG.gain.setTargetAtTime((tp.physics || 0) * 1.2, a, 0.3); lay.fusG.gain.setTargetAtTime(f * 0.55, a, 0.3); lay.hum.o.frequency.setTargetAtTime(55 + 35 * f, a, 0.4); lay.lp.frequency.setTargetAtTime(300 + 900 * f, a, 0.4); }
  aur.forEach((m, j) => {
    m.visible = n > 0.03; if (!m.visible) return;
    m.material.opacity = n * 0.6; m.position.set(camTarget.x * 0.6, 0, camTarget.z * 0.6 + (j - 1) * 34);
    const p = m.geometry.attributes.position, b = m.userData.base;
    for (let i = 0; i < p.count; i++) p.setZ(i, b[i * 3 + 2] + Math.sin((b[i * 3] + m.position.x) * 0.06 + t * 0.3 + j * 2) * 9);
    p.needsUpdate = true;
  });
  snow.position.set(camTarget.x - 45, 0, camTarget.z - 45);
  const fall = (2 + sp / MAX * 4) * dt * (1 - 2.2 * spark), wx = snow.position.x, wz = snow.position.z, cx = nz ? nz.pos.x : 0, cz = nz ? nz.pos.z : 0;
  for (let i = 0; i < SN; i++) {
    const i3 = i * 3;
    let y = sPos[i3 + 1] - fall * (0.7 + (i % 5) * 0.15), x = sPos[i3] + Math.sin(t + i) * 0.4 * dt, z = sPos[i3 + 2];
    if (order > 0) { const k = Math.min(1, 2.5 * order * dt); x += ((i % 30) * 3 + 1.5 - x) * k; z += ((i / 30 | 0) * 6 + 3 - z) * k; }
    else if (th === 'physics' && npr > 0) { x += (Math.random() - 0.5) * 70 * npr * dt; z += (Math.random() - 0.5) * 70 * npr * dt; }
    if (spark > 0.01) { const dx = wx + x - cx, dz = wz + z - cz, r = Math.max(Math.hypot(dx, dz), 1.5); x += -dz / r * 5 * spark * dt; z += dx / r * 5 * spark * dt; }
    sPos[i3] = (x + 90) % 90; sPos[i3 + 2] = (z + 90) % 90; sPos[i3 + 1] = y < 0 ? y + 22 : y > 22 ? y - 22 : y;
  }
  sGeo.attributes.position.needsUpdate = true;
}

const zones = buildWorld(PROJECTS), penguin = buildPenguin(), tilt = penguin.children[0];
penguin.position.set(0, 0.4, 10);
const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; if (e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k] = false));

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const marker = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 6, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff9a2e }));
marker.visible = false; scene.add(marker);
let target = null, down = false;
function aim(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(plane, p)) target = p; }
renderer.domElement.style.touchAction = 'none';
renderer.domElement.addEventListener('pointerdown', e => { down = true; aim(e); });
addEventListener('pointermove', e => { if (down) aim(e); });
addEventListener('pointerup', () => down = false);
const ACC = 38, MAX = 15, vel = new THREE.Vector3(), camTarget = new THREE.Vector3(0, 0, 10);
let heading = Math.PI, roll = 0, trailT = 0, clock = new THREE.Clock(), hideHint = false;
camera.position.set(0, 30, 32);

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const card = $('#card'), menu = $('#menu'), btn = $('#menuBtn');
let shown = null, dismissed = null;
function renderCard(d) {
  const L = d.links || {}, tags = d.tags || [], imgs = (d.images || []).map(u => `<img src="${esc(u)}" alt="${esc(d.title)}" loading="lazy">`).join('');
  const a = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>` : '';
  card.innerHTML = `<button class="x" aria-label="Close">×</button><h2>${esc(d.title)}</h2>`
    + (tags.length ? `<div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '')
    + `<p>${esc(d.overview)}</p>` + (imgs ? `<div class="gal">${imgs}</div>` : '')
    + (L.live || L.github ? `<div class="links">${a(L.live, 'Live')}${a(L.github, 'GitHub')}</div>` : '');
  card.querySelector('.x').onclick = () => { dismissed = d.id; card.classList.remove('on'); };
}
function showZone(z) {
  const d = z && z.data;
  if (!d) dismissed = null; else if (d.id !== shown) renderCard(d);
  shown = d ? d.id : null;
  card.classList.toggle('on', !!d && dismissed !== d.id);
  dispatchEvent(new CustomEvent(z ? 'zone:enter' : 'zone:leave', { detail: d }));
}
function teleport(z) {
  const dx = -z.pos.x, dz = 10 - z.pos.z, l = Math.hypot(dx, dz) || 1;
  penguin.position.x = z.pos.x + dx / l * 5.5; penguin.position.z = z.pos.z + dz / l * 5.5;
  vel.set(0, 0, 0); target = null; dismissed = null; heading = Math.atan2(-dx, -dz);
  if (shown === z.data.id) card.classList.add('on');
}
const closeMenu = () => { menu.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); };
zones.forEach(z => {
  const b = document.createElement('button'), c = '#' + (z.data.color ?? 0x4fd0ff).toString(16).padStart(6, '0');
  b.innerHTML = `<i style="background:${c}"></i>${esc(z.data.title)}`;
  b.onclick = () => { teleport(z); closeMenu(); };
  menu.append(b);
});
btn.onclick = () => btn.setAttribute('aria-expanded', menu.classList.toggle('on'));
addEventListener('keydown', e => { if (e.code === 'Escape') closeMenu(); });

const muteBtn = $('#muteBtn');
let ac, master, slide, lay, muted = false;
try { muted = localStorage.getItem('mute') === '1'; } catch (e) {}
function setMute() {
  muteBtn.textContent = muted ? '🔇 Sound off' : '🔊 Sound on'; muteBtn.setAttribute('aria-pressed', String(muted));
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.6, ac.currentTime, 0.1);
  try { localStorage.setItem('mute', muted ? '1' : '0'); } catch (e) {}
}
function initLayers() {
  const mk = (type, f, g) => { const o = ac.createOscillator(), gn = ac.createGain(); o.type = type; o.frequency.value = f; gn.gain.value = g; o.connect(gn); o.start(); return { o, gn }; };
  const mikG = ac.createGain(); mikG.gain.value = 0; mikG.connect(master);
  [220, 220.7, 329.6, 494.2, 659.3].forEach(f => mk('sine', f, 0.09).gn.connect(mikG));
  const fusG = ac.createGain(), lp = ac.createBiquadFilter(); fusG.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 300; lp.connect(fusG); fusG.connect(master);
  const hum = mk('sawtooth', 55, 0.14); hum.gn.connect(lp); mk('square', 110.4, 0.05).gn.connect(lp);
  lay = { mikG, fusG, hum, lp };
}
function initAudio() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ac.destination);
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const band = (freq, q, gain) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(master); s.start(); return { f, g };
  };
  const wind = band(500, 0.6, 0.07), lfo = ac.createOscillator(), lg = ac.createGain();
  lfo.frequency.value = 0.08; lg.gain.value = 250; lfo.connect(lg); lg.connect(wind.f.frequency); lfo.start();
  slide = band(1800, 0.8, 0); initLayers();
}
function chime() {
  if (!ac || muted) return;
  [660, 880, 1320].forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.8);
  });
}
function thud(v) {
  if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.2);
  g.gain.setValueAtTime(Math.min(v / 15, 1) * 0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
}
addEventListener('zone:enter', chime);
$('#go').onclick = () => { initAudio(); ac.resume(); setMute(); $('#intro').classList.add('off'); };
muteBtn.onclick = () => { initAudio(); ac.resume(); muted = !muted; setMute(); };
setMute(); $('#go').focus();

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let iz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (ix || iz) target = null;
  else if (target) {
    const dx = target.x - penguin.position.x, dz = target.z - penguin.position.z, d = Math.hypot(dx, dz);
    if (d < 2.5 && !down) target = null; else if (d > 0.5) { ix = dx / d; iz = dz / d; }
  }
  marker.visible = !!target; if (target) marker.position.set(target.x, 0.1, target.z);
  const moving = ix || iz;
  const onLake = lakes.some(l => Math.hypot(penguin.position.x - l.x, penguin.position.z - l.z) < l.r);
  if (moving) {
    const l = Math.hypot(ix, iz); vel.x += ix / l * ACC * dt; vel.z += iz / l * ACC * dt;
    if (!hideHint) { hideHint = true; $('#hint').style.opacity = 0; }
  }
  vel.multiplyScalar(Math.exp(-(moving ? 1.1 : 0.45) * (onLake ? 0.35 : 1) * dt));
  const sp = Math.hypot(vel.x, vel.z);
  if (sp > MAX) vel.multiplyScalar(MAX / sp);
  penguin.position.x += vel.x * dt; penguin.position.z += vel.z * dt;
  for (const c of colliders) {
    const dx = penguin.position.x - c.x, dz = penguin.position.z - c.z, d = Math.hypot(dx, dz), m = c.r + 0.9;
    if (d < m && d > 0.001) {
      const nx = dx / d, nz = dz / d, vn = vel.x * nx + vel.z * nz;
      penguin.position.x = c.x + nx * m; penguin.position.z = c.z + nz * m;
      if (vn < 0) { vel.x -= 1.5 * vn * nx; vel.z -= 1.5 * vn * nz; if (vn < -3) thud(-vn); }
    }
  }

  let turn = 0;
  if (sp > 0.8) {
    const da = Math.atan2(Math.sin(Math.atan2(vel.x, vel.z) - heading), Math.cos(Math.atan2(vel.x, vel.z) - heading));
    const step = da * Math.min(1, 7 * dt); heading += step; turn = step / dt;
  }
  penguin.rotation.y = heading;
  roll += (THREE.MathUtils.clamp(-turn * 0.14, -0.55, 0.55) * Math.min(sp / MAX * 1.5, 1) - roll) * Math.min(1, 8 * dt);
  tilt.rotation.z = roll;
  tilt.rotation.x = -Math.min(sp / MAX, 1) * 0.08;
  tilt.position.y = Math.sin(t * 9) * 0.02 * Math.min(sp / 5, 1);

  trailT += dt; if (sp > 3 && trailT > 0.03) { trailT = 0; emit(penguin.position.x - Math.sin(heading) * 1.1, penguin.position.z - Math.cos(heading) * 1.1); }
  updateTrail(dt);
  if (ac) { slide.g.gain.setTargetAtTime(Math.min(sp / MAX, 1) * (onLake ? 0.16 : 0.1), ac.currentTime, 0.1); slide.f.frequency.value = 1200 + sp * 90; }

  atmos(t, dt, sp);
  let hit = null;
  zones.forEach(z => {
    const inside = Math.hypot(penguin.position.x - z.pos.x, penguin.position.z - z.pos.z) < z.radius;
    if (inside) hit = z;
    z.pr = (z.pr || 0) + ((inside ? 1 : 0) - (z.pr || 0)) * (1 - Math.exp(-2.5 * dt));
    if (z.fx) z.fx.update(dt, t, z.pr || 0);
    z.ring.rotation.y += dt * (inside ? 2.5 : 0.5);
    const s = 1 + (inside ? 0.06 * Math.sin(t * 6) : 0); z.ring.scale.set(s, 1, s);
  });
  const cur = zones.find(z => z.active);
  if (hit !== (cur || null)) { zones.forEach(z => z.active = z === hit); showZone(hit); }

  camTarget.lerp(penguin.position, 1 - Math.exp(-4 * dt));
  camera.position.set(camTarget.x, 30 - 3 * pres, camTarget.z + 22 - 2 * pres);
  camera.lookAt(camTarget);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();
