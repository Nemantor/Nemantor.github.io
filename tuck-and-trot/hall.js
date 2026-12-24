// The picture of the test hall. Every solid thing comes from course.js, so what you see is what the robot hits.
import { solids, PINS, CONES, HALL, RING, C, TOP } from './course.js';
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), [X0, Y0, X1, Y1] = HALL;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const tex = (c, wrap = true) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const speckle = (g, w, h, n, dark, light, max) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? dark : light; const r = 0.4 + rnd() * max; g.fillRect(rnd() * w, rnd() * h, r, r); } };

export class Hall {
  constructor() { this.group = new T.Group(); this.pins = []; this.cones = []; this.mats(); this.floor(); this.build(); this.room(); }

  mats() {
    const wood = canvas(1024, 512, (g, w, h) => {                      // birch plywood: long soft grain
      g.fillStyle = '#dcc095'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const y = rnd() * h, a = 0.03 + rnd() * 0.09, k = 4 + rnd() * 16; g.strokeStyle = rnd() < 0.6 ? `rgba(150,104,56,${a})` : `rgba(255,240,210,${a})`; g.lineWidth = 0.6 + rnd() * 2.4; g.beginPath(); g.moveTo(-10, y); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.006 + i) * k + Math.sin(x * 0.017 + i * 2) * k * 0.25); g.stroke(); }
      for (let i = 0; i < 5; i++) { const x = rnd() * w, y = rnd() * h; for (let k = 5; k > 0; k--) { g.strokeStyle = 'rgba(128,82,40,.12)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, k * 9, k * 3.2, 0, 0, 7); g.stroke(); } }
      speckle(g, w, h, 5000, 'rgba(110,70,30,.10)', 'rgba(255,250,235,.12)', 1.6);
    });
    const ply = canvas(256, 64, (g, w, h) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#a9784a' : '#e0c398'; g.fillRect(0, i * h / 9, w, h / 9 + 1); } speckle(g, w, h, 900, 'rgba(80,45,20,.25)', 'rgba(255,240,215,.2)', 2); });
    const deck = canvas(512, 512, (g, w, h) => { g.fillStyle = '#4a4f55'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, 'rgba(20,22,26,.35)', 'rgba(190,200,210,.16)', 2.2); });
    const vinyl = canvas(256, 256, (g, w, h) => { g.fillStyle = '#21508f'; g.fillRect(0, 0, w, h); speckle(g, w, h, 4000, 'rgba(8,20,48,.18)', 'rgba(150,190,240,.10)', 2); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(255,255,255,.10)'); k.addColorStop(0.5, 'rgba(255,255,255,0)'); k.addColorStop(1, 'rgba(0,0,20,.28)'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
    this.woodTex = tex(wood); this.m = {
      ply: new T.MeshStandardMaterial({ map: this.woodTex, roughness: 0.58, envMapIntensity: 0.55 }), edge: new T.MeshStandardMaterial({ map: tex(ply), roughness: 0.8, envMapIntensity: 0.4 }), deck: new T.MeshStandardMaterial({ map: tex(deck), roughness: 0.9, envMapIntensity: 0.35 }),
      slat: new T.MeshStandardMaterial({ color: '#f0b429', roughness: 0.6, envMapIntensity: 0.6 }), mat: new T.MeshPhysicalMaterial({ map: tex(vinyl), roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.5 }),
      steel: new T.MeshStandardMaterial({ color: '#9aa2aa', roughness: 0.35, metalness: 0.9 }), black: new T.MeshStandardMaterial({ color: '#17191c', roughness: 0.6, metalness: 0.3 }) };
  }
  add(g, m, x = 0, y = 0, z = 0, shadow = true) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; this.group.add(o); return o; }

  // ---------- the floor: concrete, joints, tape and stencilled words, all on one picture ----------
  floor() {
    const S = 92, w = Math.round((X1 - X0) * S), h = Math.round((Y1 - Y0) * S);
    const c = this.paint = canvas(w, h, g => {
      g.fillStyle = '#9d9e9b'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 260, k = g.createRadialGradient(x, y, 0, x, y, r), a = 0.02 + rnd() * 0.05; k.addColorStop(0, i % 2 ? `rgba(70,72,74,${a})` : `rgba(222,220,212,${a})`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      speckle(g, w, h, 60000, 'rgba(50,52,56,.13)', 'rgba(240,238,230,.12)', 1.7);
      g.setTransform(S, 0, 0, -S, -X0 * S, Y1 * S);
      g.strokeStyle = 'rgba(46,48,52,.55)'; g.lineWidth = 0.012; g.beginPath(); for (let x = X0 + 2.2; x < X1; x += 3.4) { g.moveTo(x, Y0); g.lineTo(x, Y1); } for (let y = Y0 + 1.6; y < Y1; y += 3.4) { g.moveTo(X0, y); g.lineTo(X1, y); } g.stroke();
      const tape = '#1f6fd6', lane = (f) => { g.strokeStyle = tape; g.lineWidth = 0.055; g.beginPath(); f(); g.stroke(); }, x0 = 0, r = C[0];
      lane(() => { g.moveTo(1.12, -8.1); g.lineTo(1.12, C[1]); g.arc(C[0], C[1], C[0] - 1.12, Math.PI, 2 * Math.PI); g.lineTo(2 * r - 1.12, RING[1]); }); lane(() => { g.moveTo(-1.12, -8.1); g.lineTo(-1.12, C[1] + 0.4); }); lane(() => { g.moveTo(2 * r + 1.12, C[1] + 0.4); g.lineTo(2 * r + 1.12, RING[1]); });
      const arrow = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(240,242,240,.92)'; g.lineWidth = 0.1; g.beginPath(); g.moveTo(-0.22, -0.3); g.lineTo(0.1, 0); g.lineTo(-0.22, 0.3); g.stroke(); g.restore(); };
      for (const a of [3.55, 4.1, 4.71, 5.3, 5.85]) arrow(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), a + Math.PI / 2); for (const y of [-9.4, -7.9, -6.4]) arrow(2 * r, y, Math.PI / 2);
      // the finish ring and the pin deck
      const [rx, ry, rr] = RING; g.strokeStyle = '#f08a1c'; g.lineWidth = 0.12; g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.stroke(); g.lineWidth = 0.035; g.beginPath(); g.arc(rx, ry, rr - 0.16, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(240,242,240,.9)'; g.lineWidth = 0.05; g.strokeRect(rx - 1.0, -5.2, 2.0, 1.75);
      const word = (s, x, y, size, turn, f = 'rgba(238,240,238,.9)') => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, -1); g.font = `${size}px "Saira Stencil One"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(s, 0, 0); g.restore(); };
      word('ROLL', 0, -9.05, 0.92, Math.PI); word('STAND', rx, ry + 0.02, 0.5, 0, 'rgba(240,138,28,.95)');
      // scuffs from earlier runs, and the soft dark where things meet the floor
      for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(30,32,36,${0.03 + rnd() * 0.05})`; g.lineWidth = 0.02 + rnd() * 0.05; g.beginPath(); g.arc(C[0] + rnd() * 0.5, C[1] + rnd() * 0.6, 2.5 + rnd() * 1.3, Math.PI * (1 + rnd() * 0.7), Math.PI * (1.3 + rnd() * 0.7)); g.stroke(); }
      const dark = (x, y, a, b, k = 0.34, e = 0.5) => { for (let i = 0; i < 10; i++) { const d = e * (1 - i / 10); g.fillStyle = `rgba(18,20,26,${k / 10})`; g.beginPath(); g.roundRect(x - a / 2 - d, y - b / 2 - d, a + 2 * d, b + 2 * d, d); g.fill(); } };
      dark(0, -1.95, 3.6, 6.9, 0.6, 0.6); dark(0, -6.7, 2.6, 2.6, 0.45, 0.4); dark(3.1, -6.6, 2.0, 0.75, 0.55, 0.4); dark(2.05, -4.9, 0.6, 0.44, 0.5, 0.3); for (const y of [Y0, Y1]) dark((X0 + X1) / 2, y, X1 - X0, 0.24, 0.5, 0.7); for (const x of [X0, X1]) dark(x, (Y0 + Y1) / 2, 0.24, Y1 - Y0, 0.5, 0.7);
      g.strokeStyle = 'rgba(18,20,26,.05)'; for (let i = 0; i < 12; i++) { g.lineWidth = 0.04 + i * 0.09; g.beginPath(); g.arc(C[0], C[1], 4.3, Math.PI, 2 * Math.PI); g.stroke(); }
    });
    const t = tex(c, false), rough = tex(canvas(256, 256, (g, w, h) => { g.fillStyle = 'rgb(0,150,0)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 50, k = g.createRadialGradient(x, y, 0, x, y, r), v = Math.round(100 + rnd() * 110); k.addColorStop(0, `rgba(0,${v},0,.5)`); k.addColorStop(1, `rgba(0,${v},0,0)`); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); } })); rough.colorSpace = T.NoColorSpace; rough.repeat.set(3, 4);
    const m = new T.MeshStandardMaterial({ map: t, roughness: 0.95, roughnessMap: rough, envMapIntensity: 0.6 }), o = this.add(new T.PlaneGeometry(X1 - X0, Y1 - Y0), m, (X0 + X1) / 2, (Y0 + Y1) / 2, 0, false); this.floorTex = t; return o;
  }

  build() {
    const uv = (g, a, b, c) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, thin = Math.min(a, b, c), k = v => v / thin + 0.5; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(n.getX(i)) > 0.6, ay = Math.abs(n.getY(i)) > 0.6; if (ax) b === thin ? u.setXY(i, z * 1.6, k(y)) : u.setXY(i, y * 0.62, c === thin ? k(z) : z * 1.2); else if (ay) a === thin ? u.setXY(i, z * 1.6, k(x)) : u.setXY(i, x * 0.62, c === thin ? k(z) : z * 1.2); else a === thin ? u.setXY(i, y * 1.6, k(x)) : b === thin ? u.setXY(i, x * 1.6, k(y)) : u.setXY(i, y * 0.62, x * 1.2); } return g; };
    const line = new T.LineBasicMaterial({ color: '#7d5a34', transparent: true, opacity: 0.4 });
    const all = { P: [], N: [], U: [], K: [] }, seams = [];
    for (const s of solids) {
      if (s.mat === 'bench' || s.mat === 'trolley') continue;
      if (s.kind === 'box') {
        const [a, b, c] = s.s, g = uv(new T.BoxGeometry(a, b, c), a, b, c), W = this.m.ply, E = this.m.edge; let m = this.m[s.mat];
        if (s.deck) m = [W, W, W, W, this.m.deck, W]; else if (s.mat === 'ply') { const thin = a < b ? 'x' : 'y'; m = thin === 'x' ? [W, W, E, E, E, E] : [E, E, W, W, E, E]; }
        const o = this.add(g, m, ...s.p); o.rotation.z = s.rz; if (s.mat === 'mat') o.castShadow = false;
      }
      else {                                                          // ramps and bank panels: a top face and four sides down to the floor, all in one mesh
        const [p, q, r, t] = s.top, k = s.bank === undefined ? 0 : rnd(), W = Math.hypot(q[0] - p[0], q[1] - p[1]), H = Math.hypot(r[0] - q[0], r[1] - q[1], r[2] - q[2]), mid = [0, 1, 2].map(i => (p[i] + q[i] + r[i] + t[i]) / 4), tint = s.bank === undefined ? 1 : 0.9 + 0.12 * k;
        const face = (a, b, c, d, w, h, up) => {
          let n = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(V(d[0] - a[0], d[1] - a[1], d[2] - a[2])); if (n.lengthSq() < 1e-9) n = V(c[0] - b[0], c[1] - b[1], c[2] - b[2]).cross(V(a[0] - b[0], a[1] - b[1], a[2] - b[2])); n.normalize();
          const out = up ? n.z > 0 : n.x * (a[0] + b[0] - 2 * mid[0]) + n.y * (a[1] + b[1] - 2 * mid[1]) > 0, q = [a, b, c, d], uv = [[0, 0], [w, 0], [w, h], [0, h]]; if (!out) n.negate();
          for (const i of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { all.P.push(...q[i]); all.N.push(n.x, n.y, n.z); all.U.push(uv[i][0] + k * 7.7, uv[i][1] + k * 3.1); all.K.push(tint, tint, tint); }
        }, low = v => [v[0], v[1], 0];
        face(p, q, r, t, W * 0.6, H * 1.1, true); for (const [a, b] of [[p, q], [q, r], [r, t], [t, p]]) face(low(a), low(b), b, a, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.6, 0.4, false);
        if (s.bank !== undefined) for (const [a, b] of [[p, q], [q, r]]) seams.push(a[0], a[1], a[2] + 0.002, b[0], b[1], b[2] + 0.002);
      }
    }
    { const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', all.P, 3], ['normal', all.N, 3], ['uv', all.U, 2], ['color', all.K, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k)); const m = this.m.ply.clone(); m.vertexColors = true; this.add(g, m); const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(seams, 3)); this.group.add(new T.LineSegments(e, line)); }
    // stencils on the deck
    const sign = (text, w, h, size, f, bg) => { const t = tex(canvas(1024, Math.round(1024 * h / w), (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.font = `${size}px "Saira Stencil One"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(text, W / 2, H / 2 + size * 0.04); }), false); return new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }); };
    const put = (text, w, h, size, f, x, y, z, rx, rz) => { const o = this.add(new T.PlaneGeometry(w, h), sign(text, w, h, size, f), x, y, z, false); o.rotation.set(rx, 0, rz, 'ZXY'); return o; };
    put('TROT', 2.3, 0.75, 380, '#f1f2ee', 0, -0.62, TOP + 0.004, 0, Math.PI); put('TUCK', 1.7, 0.56, 380, '#f1f2ee', 0, -3.12, TOP + 0.004, 0, Math.PI);
    put('TEST HALL 2', 7.2, 1.1, 118, 'rgba(48,54,62,.6)', (X0 + X1) / 2, Y0 - 1.57, 3.7, Math.PI / 2, Math.PI); put('TEST HALL 2', 7.2, 1.1, 118, 'rgba(48,54,62,.6)', (X0 + X1) / 2, Y1 + 1.77, 3.7, Math.PI / 2, 0);
    // the pins
    const prof = [[0, 0], [0.046, 0], [0.05, 0.012], [0.054, 0.05], [0.0605, 0.1], [0.062, 0.13], [0.057, 0.175], [0.043, 0.215], [0.031, 0.245], [0.0265, 0.27], [0.0285, 0.3], [0.033, 0.325], [0.0325, 0.35], [0.024, 0.368], [0, 0.375]].map(p => new T.Vector2(...p)), pg = new T.LatheGeometry(prof, 28); pg.rotateX(Math.PI / 2);
    const pm = new T.MeshPhysicalMaterial({ color: '#f47b20', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.9 }), band = new T.LatheGeometry([[0.0300, 0.246], [0.0275, 0.262], [0.0272, 0.274], [0.0288, 0.29]].map(p => new T.Vector2(...p)), 28); band.rotateX(Math.PI / 2); const bm = new T.MeshStandardMaterial({ color: '#f5f5f0', roughness: 0.5 });
    for (const [x, y] of PINS) { const o = new T.Group(), a = new T.Mesh(pg, pm), b = new T.Mesh(band, bm); a.castShadow = true; a.receiveShadow = true; o.add(a, b); o.position.set(x, y, 0); this.group.add(o); this.pins.push(o); }
  }

  // ---------- walls, windows, roof, and the things that stand about ----------
  room() {
    const H = 6.2, x0 = X0 - 1.6, x1 = X1 + 1.6, y0 = Y0 - 1.6, y1 = Y1 + 1.8, wall = new T.MeshStandardMaterial({ map: tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#c9ccce'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, 'rgba(60,64,70,.06)', 'rgba(255,255,255,.10)', 2); g.fillStyle = 'rgba(40,44,50,.22)'; g.fillRect(0, 0, 3, h); g.fillRect(0, 0, w, 3); })), roughness: 0.95, envMapIntensity: 0.45 });
    const slab = (w, h, x, y, z, rx, rz, m) => { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 3, u.getY(i) * h / 3); const o = this.add(g, m, x, y, z, false); o.rotation.set(rx, 0, rz, 'ZXY'); return o; };
    slab(x1 - x0, H, (x0 + x1) / 2, y0, H / 2, Math.PI / 2, Math.PI, wall); slab(x1 - x0, H, (x0 + x1) / 2, y1, H / 2, Math.PI / 2, 0, wall); slab(y1 - y0, H, x0, (y0 + y1) / 2, H / 2, Math.PI / 2, Math.PI / 2, wall); slab(y1 - y0, H, x1, (y0 + y1) / 2, H / 2, Math.PI / 2, -Math.PI / 2, wall);
    // a floor outside the mats
    const out = new T.MeshStandardMaterial({ color: '#83868a', roughness: 0.9, envMapIntensity: 0.4 }); for (const [a, b, c, d] of [[x0, y0, x1, Y0], [x0, Y1, x1, y1], [x0, Y0, X0, Y1], [X1, Y0, x1, Y1]]) this.add(new T.PlaneGeometry(c - a, d - b), out, (a + c) / 2, (b + d) / 2, 0, false);
    // a stripe of blue along the wall, tall windows on the sun's side, lamps under the roof
    const day = new T.MeshBasicMaterial({ map: tex(canvas(64, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#dcecff'); k.addColorStop(0.55, '#f3f8ff'); k.addColorStop(0.8, '#cfdcd2'); k.addColorStop(1, '#8fa08c'); g.fillStyle = k; g.fillRect(0, 0, w, h); }), false), toneMapped: false }), frame = this.m.black, blue = new T.MeshStandardMaterial({ color: '#2a5d9e', roughness: 0.8 });
    for (const [x, rz] of [[x0 + 0.02, Math.PI / 2], [x1 - 0.02, -Math.PI / 2]]) { const o = this.add(new T.PlaneGeometry(y1 - y0, 0.34), blue, x, (y0 + y1) / 2, 1.5, false); o.rotation.set(Math.PI / 2, 0, rz, 'ZXY'); } { const o = this.add(new T.PlaneGeometry(x1 - x0, 0.34), blue, (x0 + x1) / 2, y0 + 0.02, 1.5, false); o.rotation.set(Math.PI / 2, 0, Math.PI, 'ZXY'); }
    for (let y = y0 + 2.4; y < y1 - 1; y += 3.4) { const o = this.add(new T.PlaneGeometry(2.5, 3.2), day, x0 + 0.05, y, 3.9, false); o.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZXY'); for (const d of [-1.27, -0.42, 0.42, 1.27]) this.add(new T.BoxGeometry(0.09, 0.06, 3.3), frame, x0 + 0.08, y + d, 3.9, false); for (const z of [2.27, 3.9, 5.53]) this.add(new T.BoxGeometry(0.09, 2.6, 0.06), frame, x0 + 0.08, y, z, false); }
    const roof = this.add(new T.PlaneGeometry(x1 - x0, y1 - y0), new T.MeshStandardMaterial({ color: '#5d6166', roughness: 1, side: T.DoubleSide, envMapIntensity: 0.2 }), (x0 + x1) / 2, (y0 + y1) / 2, H, false); roof.rotation.x = Math.PI; const lamp = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    for (const x of [-0.6, 3.4, 7.4]) for (let y = y0 + 2.2; y < y1; y += 4.2) { this.add(new T.BoxGeometry(0.34, 2.6, 0.1), frame, x, y, H - 0.72, false); const o = this.add(new T.PlaneGeometry(0.28, 2.5), lamp, x, y, H - 0.775, false); o.rotation.x = Math.PI; }
    for (let y = y0 + 0.6; y < y1; y += 4.2) this.add(new T.BoxGeometry(x1 - x0, 0.16, 0.34), this.m.steel, (x0 + x1) / 2, y, H - 0.24, false);
    // the island inside the turn: a workbench with two screens, a tool trolley, and cones that fall over
    const B = (a, b, c, x, y, z, m) => this.add(new T.BoxGeometry(a, b, c), m, x, y, z), red = new T.MeshPhysicalMaterial({ color: '#b3262b', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 }), grey = new T.MeshStandardMaterial({ color: '#4b5258', roughness: 0.55, metalness: 0.4 });
    const screen = new T.MeshBasicMaterial({ map: tex(canvas(256, 144, (g, w, h) => { g.fillStyle = '#0c1420'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,160,200,.25)'; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 24); g.lineTo(w, i * 24); g.stroke(); } ['#38d6ff', '#ffb01f', '#7be07b'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < w; x += 3) g.lineTo(x, 36 + k * 36 + 14 * Math.sin(x * 0.07 + k) * Math.sin(x * 0.021 + k * 2)); g.stroke(); }); }), false), toneMapped: false });
    { const [bx, by] = [3.1, -6.6]; B(1.94, 0.69, 0.82, bx, by, 0.45, grey); B(1.98, 0.73, 0.05, bx, by, 0.025, this.m.black); B(2.04, 0.79, 0.045, bx, by, 0.88, this.m.ply);
      for (const f of [1, -1]) for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const z = 0.17 + i * 0.185, x = bx + (k - 1) * 0.64; B(0.6, 0.012, 0.165, x, by + f * 0.348, z, this.m.steel).material = k === 1 ? red : grey; B(0.34, 0.02, 0.018, x, by + f * 0.362, z + 0.055, this.m.steel); }
      for (const d of [-0.42, 0.42]) { B(0.74, 0.035, 0.44, bx + d, by - 0.02, 1.27, this.m.black); for (const f of [1, -1]) { const o = this.add(new T.PlaneGeometry(0.7, 0.4), screen, bx + d, by - 0.02 + f * 0.0185, 1.27, false); o.rotation.set(Math.PI / 2, 0, f > 0 ? Math.PI : 0, 'ZXY'); } B(0.05, 0.05, 0.16, bx + d, by - 0.02, 0.98, this.m.black); B(0.26, 0.18, 0.015, bx + d, by - 0.02, 0.91, this.m.black); }
      B(0.42, 0.24, 0.2, bx - 0.02, by + 0.24, 1.0, this.m.slat); }
    { const [x, y] = [2.05, -4.9]; B(0.6, 0.44, 0.74, x, y, 0.47, red); B(0.64, 0.48, 0.03, x, y, 0.86, this.m.black); for (const f of [1, -1]) for (let i = 0; i < 5; i++) B(0.52, 0.014, 0.018, x, y + f * 0.226, 0.2 + i * 0.135, this.m.steel); for (const a of [-0.24, 0.24]) for (const b of [-0.16, 0.16]) { const w = this.add(new T.CylinderGeometry(0.05, 0.05, 0.03, 20), this.m.black, x + a, y + b, 0.05); w.rotation.z = Math.PI / 2; } }
    const cone = new T.MeshStandardMaterial({ color: '#f2601d', roughness: 0.55 }), white = new T.MeshStandardMaterial({ color: '#f4f4ef', roughness: 0.5 }), foot = new T.BoxGeometry(0.27, 0.27, 0.025), body = new T.CylinderGeometry(0.022, 0.105, 0.42, 28), ring = new T.CylinderGeometry(0.0535, 0.0735, 0.1, 28, 1, true); foot.translate(0, 0, 0.0125); body.rotateX(Math.PI / 2); body.translate(0, 0, 0.235); ring.rotateX(Math.PI / 2); ring.translate(0, 0, 0.275);
    for (const [x, y] of CONES) { const o = new T.Group(); for (const [g, m] of [[foot, cone], [body, cone], [ring, white]]) { const e = new T.Mesh(g, m); e.castShadow = e.receiveShadow = true; o.add(e); } o.position.set(x, y, 0); this.group.add(o); this.cones.push(o); }
    // crates and shelving behind the mats
    for (const [x, y, a, b, c] of [[X0 - 0.9, -1.2, 0.9, 1.3, 0.85], [X0 - 0.95, -2.7, 0.8, 1.1, 1.25], [X1 + 0.9, -13.1, 0.9, 1.5, 1.1], [X1 + 0.9, -9.6, 0.8, 1.2, 0.7], [2.2, Y0 - 0.85, 1.4, 0.8, 0.95], [6.6, Y0 - 0.85, 1.2, 0.8, 1.35], [8.1, Y0 - 0.85, 0.9, 0.8, 0.8]]) { B(a, b, c, x, y, c / 2, this.m.ply); B(a + 0.02, b + 0.02, 0.07, x, y, c - 0.1, this.m.edge); B(a + 0.02, b + 0.02, 0.07, x, y, 0.12, this.m.edge); }
  }
  // light for the reflections: the hall's own windows and lamps, seen from the floor
  env(r) {
    const s = new T.Scene(), b = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }), box = new T.Mesh(new T.BoxGeometry(17, 23, 6.2), new T.MeshBasicMaterial({ color: '#8f9498', side: T.BackSide })); box.position.z = 2.6; s.add(box);
    const p = (w, h, x, y, z, rx, ry, m) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); s.add(o); }; p(17, 23, 0, 0, -0.45, 0, 0, b('#85827c', 0.9)); p(17, 23, 0, 0, 5.6, 0, 0, b('#4c5054', 0.8));
    for (const x of [-4, 0, 4]) for (const y of [-8.4, -4.2, 0, 4.2, 8.4]) p(0.4, 2.6, x, y, 5.1, 0, 0, b('#ffffff', 9)); for (const y of [-8, -4.6, -1.2, 2.2, 5.6]) p(3.2, 2.5, -8.3, y, 3.6, 0, Math.PI / 2, b('#e6f1ff', 5.5));
    const g = new T.PMREMGenerator(r), t = g.fromScene(s, 0.02, 0.1, 60).texture; g.dispose(); return t;
  }
}
