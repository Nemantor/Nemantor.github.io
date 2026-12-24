// The test hall: every solid thing once, used both by the physics and by the picture. Metres, z up. The robot starts at (0, 0) facing -y.
const D = Math.PI / 180;
export const TOP = 0.5, C = [3.1, -10.4], RING = [6.2, -0.4, 1.15], HALL = [-3.4, -16.4, 10.2, 3.4];
export const PINS = []; for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) PINS.push([RING[0] + (i - row / 2) * 0.37, -4.9 + row * 0.32]);
export const solids = [];
const box = (mat, x, y, z, a, b, c, o = {}) => solids.push({ kind: 'box', mat, p: [x, y, z], s: [a, b, c], rx: 0, rz: 0, ...o });                                      // middle, full sizes
const prism = (mat, top, depth, o = {}) => solids.push({ kind: 'prism', mat, top, depth, ...o });                                                                 // four corners of its top face
// start deck, three slats to step over, a wall round it that leads into the ramp
box('ply', 0, -1.95, TOP / 2, 3.6, 6.9, TOP, { deck: true });
for (const y of [-1.35, -1.95, -2.55]) box('slat', 0, y, TOP + 0.011, 2.7, 0.09, 0.022);
box('ply', 0, 1.47, TOP + 0.14, 3.6, 0.05, 0.28, { edge: true });
const RW = 1.25, L = 2.7, y0 = -5.4, y1 = y0 - L, WH = 0.3;           // half the ramp's width, its length, its ends, the height of the walls
for (const s of [1, -1]) {
  box('ply', s * 1.775, -1.5, TOP + WH / 2, 0.05, 5.9, WH, { edge: true });
  const a = [s * 1.775, -4.44], b = [s * (RW + 0.025), y0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); box('ply', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, TOP + WH / 2, l + 0.03, 0.05, WH, { edge: true, rz: Math.atan2(b[1] - a[1], b[0] - a[0]) });
}
// the ramp
prism('ply', [[RW, y0, TOP], [-RW, y0, TOP], [-RW, y1, 0.004], [RW, y1, 0.004]], 0.5);
for (const s of [1, -1]) prism('ply', [[s * RW + 0.05 * (s > 0), y0, TOP + WH], [s * RW - 0.05 * (s < 0), y0, TOP + WH], [s * RW - 0.05 * (s < 0), y1, WH], [s * RW + 0.05 * (s > 0), y1, WH]], 0.6, { edge: true });
// the banked turn: flat plywood panels round half a circle, in two tiers
const M = 24, ring = [[3.45, 0], [4.15, 0.22], [4.95, 0.86]];
for (let i = 0; i < M; i++) for (let t = 0; t < 2; t++) { const a0 = Math.PI + (Math.PI + 0.0) * i / M, a1 = Math.PI + Math.PI * (i + 1) / M, q = (k, a) => [C[0] + ring[k][0] * Math.cos(a), C[1] + ring[k][0] * Math.sin(a), ring[k][1] + 0.002]; prism('ply', [q(t, a0), q(t, a1), q(t + 1, a1), q(t + 1, a0)], 0.9, { bank: t, i }); }
// the island inside the turn: a workbench and a tool trolley
box('bench', 3.1, -6.6, 0.45, 2.0, 0.75, 0.9); box('trolley', 2.05, -4.9, 0.45, 0.62, 0.46, 0.9);
export const CONES = [[1.75, -8.3], [4.55, -8.6], [1.95, -11.0], [4.35, -11.0], [4.55, -3.9], [4.55, -1.5]];
// crash mats round the hall
const [X0, Y0, X1, Y1] = HALL; for (const [x, y, a, b] of [[(X0 + X1) / 2, Y0, X1 - X0, 0.24], [(X0 + X1) / 2, Y1, X1 - X0, 0.24], [X0, (Y0 + Y1) / 2, 0.24, Y1 - Y0], [X1, (Y0 + Y1) / 2, 0.24, Y1 - Y0]]) box('mat', x, y, 0.5, a, b, 1.0);

const f = v => v.toFixed(5);
export function world() {
  let geoms = '<geom class="hard" type="plane" size="60 60 1"/>', assets = '', bodies = '';
  solids.forEach((s, n) => {
    if (s.kind === 'box') geoms += `<geom class="hard" type="box" pos="${s.p.map(f).join(' ')}" size="${s.s.map(v => f(v / 2)).join(' ')}" euler="0 0 ${f(s.rz)}"/>`;
    else { assets += `<mesh name="w${n}" vertex="${[...s.top, ...s.top.map(p => [p[0], p[1], Math.min(p[2] - 0.05, 0) - 0.12])].flat().map(f).join(' ')}"/>`; geoms += `<geom class="hard" type="mesh" mesh="w${n}"/>`; }
  });
  PINS.forEach(([x, y], i) => { bodies += `<body name="pin${i}" pos="${x} ${y} 0"><freejoint/><inertial pos="0 0 0.145" mass="1.4" diaginertia="0.0125 0.0125 0.0018"/><geom class="pin" type="cylinder" size="0.048 0.05" pos="0 0 0.05"/><geom class="pin" type="ellipsoid" size="0.062 0.062 0.105" pos="0 0 0.125"/><geom class="pin" type="capsule" size="0.03" fromto="0 0 0.2 0 0 0.345"/></body>`; });
  CONES.forEach(([x, y], i) => { bodies += `<body name="cone${i}" pos="${x} ${y} 0"><freejoint/><inertial pos="0 0 0.09" mass="0.9" diaginertia="0.014 0.014 0.009"/><geom class="pin" type="box" size="0.135 0.135 0.0125" pos="0 0 0.0125"/><geom class="pin" type="capsule" size="0.06" fromto="0 0 0.09 0 0 0.2"/><geom class="pin" type="capsule" size="0.032" fromto="0 0 0.2 0 0 0.4"/></body>`; });
  return { geoms, assets, bodies };
}

// Is there room to stand at (x, y)? Clear of every wall, ramp and bank by r.
export function clear(x, y, r = 0.7) {
  for (const s of solids) {
    if (s.deck) { const a = Math.abs(x), b = Math.abs(y + 1.95); if (Math.max(a - 1.8, b - 3.45) < r && Math.max(a - 1.8, b - 3.45) > -r) return false; }
    else if (s.kind === 'box' && s.mat !== 'slat') { const u = Math.cos(s.rz), v = Math.sin(s.rz), dx = x - s.p[0], dy = y - s.p[1], a = Math.abs(u * dx + v * dy) - s.s[0] / 2, b = Math.abs(-v * dx + u * dy) - s.s[1] / 2; if (Math.hypot(Math.max(a, 0), Math.max(b, 0)) < r) return false; }
  }
  if (Math.abs(x) < 1.3 + r && y < -5.4 + r && y > -8.1 - r) return false;
  return !(y < C[1] + r && Math.hypot(x - C[0], y - C[1]) > 3.45 - r && Math.hypot(x - C[0], y - C[1]) < 4.95 + r);
}
