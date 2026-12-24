// The robot in MuJoCo: its body, its twelve drives with their real torque and speed limits, and the controllers that move it.
// Metres, kilograms, radians. Legs in the order front left, front right, rear left, rear right; joints turn, raise, open.
export const D = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const LEGS = ['fl', 'fr', 'rl', 'rr'], AZ = [-45 * D, -135 * D, 45 * D, 135 * D], SIDE = [1, -1, 1, -1], FORE = [1, 1, -1, -1];
const HIP = [0, 0.172], TURN = 0.110, KNEE = [0.262 - 0.110, -0.058], FOOT = [0.058 - 0.110, -0.3137], OFF = -0.015;
const L1 = Math.hypot(KNEE[0] - HIP[0], KNEE[1] - HIP[1]), L2 = Math.hypot(FOOT[0] - KNEE[0], FOOT[1] - KNEE[1]), A0 = Math.atan2(HIP[1] - KNEE[1], KNEE[0]), B0 = Math.atan2(KNEE[1] - FOOT[1], FOOT[0] - KNEE[0]);
const LEAD = [14 / 300, 45 / 900, 32 / 700], VMAX = [17.8, 10.4, 10.4], PEAK = [60, 140, 140], HI = [25 * D, 56 * D, 70 * D], LO = [-25 * D, 0, 0];
export const FOLD = new Float64Array(12), STAND = Float64Array.from({ length: 12 }, (_, i) => [0, 21.54 * D, 33.04 * D][i % 3]);

export function worldXML(robot, { geoms = '<geom class="hard" type="plane" size="60 60 1"/>', assets = '', bodies = '' } = {}, dt = 0.002, extra = '') {
  return `<mujoco model="roll-up quadruped"><compiler angle="radian" inertiafromgeom="false" balanceinertia="true" autolimits="true"/>
<option timestep="${dt}" integrator="implicitfast" cone="elliptic" impratio="3">${extra}</option><size memory="60M"/>
<default><default class="shell"><geom type="mesh" condim="6" friction="0.6 0.004 0.003" solref="0.006 1" solimp="0.95 0.99 0.001" contype="0" conaffinity="1"/></default>
<default class="foot"><geom type="sphere" size="0.030" condim="6" friction="0.9 0.004 0.0005" solref="0.006 1" solimp="0.95 0.99 0.001" contype="0" conaffinity="1"/></default>
<default class="j"><joint type="hinge" damping="0.3" limited="true" solreflimit="0.006 1" solimplimit="0.95 0.99 0.002"/></default>
<default class="h70"><general gaintype="fixed" biastype="affine" gainprm="300" biasprm="0 -300 -14" forcerange="-60 60"/></default><default class="h90r"><general gaintype="fixed" biastype="affine" gainprm="900" biasprm="0 -900 -45" forcerange="-140 140"/></default><default class="h90o"><general gaintype="fixed" biastype="affine" gainprm="700" biasprm="0 -700 -32" forcerange="-140 140"/></default>
<default class="pin"><geom contype="1" conaffinity="1" priority="1" friction="0.2 0.002 0.0003" condim="4" solref="0.006 0.6"/></default>
<default class="hard"><geom contype="1" conaffinity="0" friction="0.05 0.001 0.0001" solref="0.006 1" solimp="0.95 0.99 0.001"/></default></default>
<asset>${robot.assets}${assets}</asset><worldbody>${geoms}${robot.body}${bodies}</worldbody><actuator>${robot.actuators}</actuator></mujoco>`;
}

export class Sim {
  constructor(mj, xml) {
    this.mj = mj; this.m = mj.MjModel.from_xml_string(xml); this.d = new mj.MjData(this.m); this.dt = this.m.opt.timestep; this.cmd = new Float64Array(12); this.ff = new Float64Array(12); this.tau = new Float64Array(12);
    this.view(); this.R = new Float64Array(9); this.t = 0;
  }
  view() { const d = this.d; this.qpos = d.qpos; this.qvel = d.qvel; this.ctrl = d.ctrl; this.af = d.actuator_force; this.fr = this.m.actuator_forcerange; }   // live views into the simulator
  forward() { this.mj.mj_forward(this.m, this.d); this.turned(); }
  turned() { const [w, x, y, z] = [this.qpos[3], this.qpos[4], this.qpos[5], this.qpos[6]], R = this.R; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y); R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x); R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y); }
  place(x, y, z, yaw, q = STAND) { const p = this.qpos, v = this.qvel; p[0] = x; p[1] = y; p[2] = z; p[3] = Math.cos(yaw / 2); p[4] = p[5] = 0; p[6] = Math.sin(yaw / 2); for (let i = 0; i < 12; i++) { p[7 + i] = q[i]; this.cmd[i] = q[i]; this.ff[i] = 0; } for (let i = 0; i < 18; i++) v[i] = 0; this.forward(); }
  // move the command toward the target no faster than the drives can turn, then step n times
  step(target, n = 1, rate = 1, lead = 1) {
    if (!this.qpos.length) this.view();                               // the simulator's memory moved
    const lim = this.dt * n * rate, v = this.qvel;
    for (let i = 0; i < 12; i++) {
      const j = i % 3, t = clamp(target[i], LO[j], HI[j]); const go = clamp(t - this.cmd[i], -VMAX[j] * lim, VMAX[j] * lim); this.cmd[i] += go; this.ff[i] += (go / (this.dt * n) - this.ff[i]) * 0.35; this.ctrl[i] = this.cmd[i] + lead * LEAD[j] * this.ff[i];   // the servo damps the speed error, not the speed itself
      const w = v[6 + i], k = clamp((VMAX[j] - Math.abs(w)) / (0.2 * VMAX[j]), 0, 1) * PEAK[j]; this.fr[2 * i] = w < 0 ? -k : -PEAK[j]; this.fr[2 * i + 1] = w > 0 ? k : PEAK[j];   // torque fades out near top speed
    }
    for (let i = 0; i < n; i++) this.mj.mj_step(this.m, this.d); this.t += this.dt * n; this.turned();
    for (let i = 0; i < 12; i++) this.tau[i] = this.af[i];
  }
  get speed() { return Math.hypot(this.qvel[0], this.qvel[1]); }
}

// joint angles that put leg i's foot at (x, y, z) in the trunk's own axes
export function ik(i, x, y, z, out, o = i * 3) {
  const c = Math.cos(AZ[i]), s = Math.sin(AZ[i]), dx = c * x + s * y - TURN, dy = -s * x + c * y, r = Math.max(0.03, Math.hypot(dx, dy)), rho = Math.sqrt(Math.max(1e-6, r * r - OFF * OFF)), Z = HIP[1] - z, d = clamp(Math.hypot(rho, Z), 0.08, L1 + L2 - 0.002), k = d / Math.hypot(rho, Z);
  const t1 = Math.atan2(Z, rho) - Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), t2 = Math.atan2(Z * k - L1 * Math.sin(t1), rho * k - L1 * Math.cos(t1));
  out[o] = clamp(wrap(Math.atan2(dy, dx) - Math.asin(clamp(OFF / r, -1, 1))), LO[0], HI[0]); out[o + 1] = clamp(A0 - t1, 0, HI[1]); out[o + 2] = clamp(wrap(B0 - out[o + 1] - t2), 0, HI[2]); return out;
}

// Rolling: four pushes a turn. Seen along the way it should go, the legs ahead open once they pass behind the contact point, the legs behind open just before the feet come down.
// p 0-11: for the leading shanks, leading thighs, trailing thighs and trailing shanks how far (deg), at which roll angle and over how many degrees; 12-16: lean, lean rate, side error, lead time, soft edge;
// 17: the sharpest course change it asks for (deg); 18-27: kicking itself off its back: below which height of the cap and which speed; thigh, how much it folds per degree of tilt, shank; the tilt it kicks from, thigh, shank, how long, slowest speed;
// 28-31: rolling on its side: thigh, where behind the contact point, over how many degrees, from which lean; 32-36: while it swings itself up from its back the four pushes come so much later (deg) and grow by this share; 37: until it is this fast; 38: speed feed-forward of the servos; 39-41: from which tilt of the cap, and over how much more, it holds the plane of its swing, and how firmly; 42-44: how much of a course change it makes by aiming its pushes, how much by pushing harder on the outside, and how much of that it leaves out while the cap is to the front or back.
export class Ball {
  constructor(p) { this.p = p || Ball.P; this.q = new Float64Array(12); this.al = 0; this.lean = 0; this.kick = 0; this.lead = 0; this.climb = false; this.idle = 0; this.wait = 0; this.skip = 0; this.k = new Float64Array(12); for (let i = 0; i < 4; i++) { this.k[3 * i] = Math.cos(AZ[i]) * 0.262; this.k[3 * i + 1] = Math.sin(AZ[i]) * 0.262; this.k[3 * i + 2] = -0.058; } }
  // (vx, vy): where to roll. power 0..1. One call every 2 ms
  target(S, vx, vy, power = 1) {
    const p = this.p, q = this.q.fill(0), R = S.R, V = Math.hypot(vx, vy); if (V < 1e-3 || power <= 0) { this.kick = this.idle = 0; return q; }
    this.lead = this.climb ? 1 : p[38]; let dx = vx / V, dy = vy / V; const cx = S.qvel[0], cy = S.qvel[1], sp = Math.hypot(cx, cy), ux = R[2], uy = R[5], uz = R[8];
    this.idle = sp < 0.14 ? this.idle + 0.002 : Math.max(0, this.idle - 0.006);                                      // wedged and going nowhere: it kicks about until it is free
    if (this.kick > 0 || (uz < p[18] || this.idle > 0.7 && uz < 0.5) && sp < p[19]) return this.back(S, dx, dy, sp);
    if (this.idle > 0.7 && this.idle % 0.4 > 0.26) return q;
    if (this.climb && (uz > 0.45 || sp > p[37])) { this.climb = false; this.skip = 0; }
    // It can only change course freely while the cap points up or down. With the cap to the front or back it holds the plane the cap swings in, or it would end up rolling on its side.
    const up = this.climb ? 1 : 0, to = Math.atan2(dy, dx), own = sp > (up ? 0.12 : 0.5) ? Math.atan2(cy, cx) : to, lim = up ? 10 * D : p[17] * D * Math.max(1, 1.2 / Math.max(sp, 0.5)), h = Math.hypot(ux, uy), w = clamp((h - p[39]) / p[40], 0, 1);
    let plane = Math.atan2(uy, ux) - own; plane = Math.atan(Math.tan(plane)); const err = clamp(wrap(to - own), -lim, lim), head = own + lerp((up ? 1 : p[42]) * err, p[41] * plane, w); dx = Math.cos(head); dy = Math.sin(head);
    const side = -cx * dy + cy * dx; dx += p[14] * side * dy; dy -= p[14] * side * dx; const l = Math.hypot(dx, dy); dx /= l; dy /= l;   // aim a little across to cancel a sideways drift
    const ax = -dy, ay = dx;                                          // the roll axis' left end: (-dy, dx, 0)
    const lean = ux * ax + uy * ay;                                   // how far the cap leans to the left
    const wx = R[0] * S.qvel[3] + R[1] * S.qvel[4] + R[2] * S.qvel[5], wy = R[3] * S.qvel[3] + R[4] * S.qvel[4] + R[5] * S.qvel[5], wz = R[6] * S.qvel[3] + R[7] * S.qvel[4] + R[8] * S.qvel[5];
    const rate = (wy * uz - wz * uy) * ax + (wz * ux - wx * uz) * ay, spin = wx * ax + wy * ay;                      // turning speed forward about that axis
    const al = (Math.atan2(ux * dx + uy * dy, uz) + spin * p[15]) / D; this.al = al; this.lean = lean;
    // the way it goes, seen in the ball's own axes: azimuth of the roll axis less a quarter turn
    const bx = R[0] * ax + R[3] * ay, by = R[1] * ax + R[4] * ay, az = Math.atan2(by, bx) - Math.PI / 2, soft = p[16];
    const bump = (x, c, w) => { const d = Math.abs((((x - c) % 360) + 540) % 360 - 180); return clamp((w / 2 + soft - d) / soft, 0, 1); }, more = 1 + p[36] * up;
    const LS = p[0] * more * bump(al, p[1] + p[32] * up, p[2]), LT = p[3] * more * bump(al, p[4] + p[33] * up, p[5]), RT = p[6] * more * bump(al, p[7] + p[34] * up, p[8]), RS = p[9] * more * bump(al, p[10] + p[35] * up, p[11]), c = p[12] * lean + p[13] * rate + (up ? 0 : p[43] * err * (1 - p[44] * w)), tip = clamp((Math.abs(lean) - p[31]) / 0.25, 0, 1);
    for (let k = 0; k < 4; k++) {
      const a = AZ[k] - az, w = clamp((1 + Math.cos(a) * Math.SQRT2) / 2, 0, 1), g = clamp(1 - Math.sin(a) * Math.SQRT2 * c, 0, 2) * power * D; let t = g * lerp(RT, LT, w);
      if (tip > 0) {                                                  // on its side the knees themselves run round the floor: each thigh pushes once it has passed under
        const o = 3 * k, K = this.k, x = R[0] * K[o] + R[1] * K[o + 1] + R[2] * K[o + 2], y = R[3] * K[o] + R[4] * K[o + 1] + R[5] * K[o + 2], z = R[6] * K[o] + R[7] * K[o + 1] + R[8] * K[o + 2], ph = (Math.atan2(x * dx + y * dy, -z) - spin * p[15]) / D;
        t = lerp(t, p[28] * power * D * bump(ph, -p[29], p[30]), tip);
      }
      q[3 * k + 1] = Math.min(HI[1], t); q[3 * k + 2] = Math.min(HI[2], g * lerp(RS, LS, w)) * (1 - tip);
    }
    return q;
  }
  // Still, on its back: two neighbouring legs go out, their weight tips it over to that side, then the same two shove it off the floor the other way.
  back(S, dx, dy, v) {
    const p = this.p, q = this.q, R = S.R; this.al = 180; this.lead = 1; this.climb = true; let t = p[24], s = p[25];
    if (this.kick > 0) this.kick -= 0.002;
    else {
      let ex = -dx, ey = -dy; if (v > 0.1) { ex = S.qvel[0] / v; ey = S.qvel[1] / v; }
      const a = R[0] * ex + R[3] * ey, b = R[1] * ex + R[4] * ey; this.pair = ((Math.abs(a) > Math.abs(b) ? (a > 0 ? 0 : 1) : b > 0 ? 2 : 3) + this.skip) % 4; this.wait += 0.002;
      const j = this.pair >> 1, g = this.pair & 1 ? -1 : 1, gx = g * R[j], gy = g * R[3 + j], l = Math.hypot(gx, gy) || 1, tilt = Math.atan2(-(R[2] * gx + R[5] * gy) / l, -R[8]) / D, to = (S.qvel[0] * gx + S.qvel[1] * gy) / l;
      if (tilt > p[23] && to < p[27]) { this.kick = p[26]; this.wait = 0; } else if (this.wait > 1.6) { this.kick = p[26]; this.wait = 0; this.skip++; }   // it will not tip over to this side: kick anyway, then try the next one
      else { t = clamp(p[20] - p[21] * Math.max(0, tilt), 12, 56); s = p[22]; }
    }
    for (let k = 0; k < 4; k++) if ((this.pair < 2 ? Math.cos(AZ[k]) : Math.sin(AZ[k])) * (this.pair & 1 ? -1 : 1) > 0) { q[3 * k + 1] = Math.min(HI[1], t * D); q[3 * k + 2] = Math.min(HI[2], s * D); }
    return q;
  }
}
Ball.P = [39.85, 64.479, 64.172, 34.283, 124.963, 65.865, 26.23, 305.653, 57.952, 51.307, 368.063, 32.297, 0.211, -0.039, 0.44, 0.014, 18.018, 69.115, -0.691, 1.015, 51.796, 1.28, 64.524, 39.327, 54.243, 32.303, 0.278, 0.311, 23.379, 32.216, 84.59, 0.759, -6.239, 11.329, 47.819, -27.676, 0.757, 1.4, 0.091, 0.473, 0.336, 1.123, 0.922, 0.846, 0.309];

// Trotting: diagonal pairs step in turn. Feet land where they catch the body, and the legs on the low side push harder.
// p: period, share of time on the floor, body height, reach of the feet, lift, foot placement gain, levelling, levelling rate, speed scale, servo lead, press, sideways damping, speed feed-forward
export class Trot {
  constructor(p) { this.p = p || Trot.P; this.q = Float64Array.from(STAND); this.ph = 0; this.go = 0; this.vx = this.vy = this.w = 0; this.f = [0, 0]; }
  reset(ph = 0) { this.ph = ph; this.go = 0; this.vx = this.vy = this.w = 0; this.f = [0, 0]; }
  // va, vl: wanted speed ahead and to the left; w: wanted turning speed, all in the robot's own heading
  target(S, dt, va, vl, w) {
    const p = this.p, R = S.R, q = this.q, T = p[0], du = p[1], h = p[2] - 0.03, r = p[3] * Math.SQRT1_2, v = S.qvel;
    const hx = -R[1], hy = -R[4], hl = Math.hypot(hx, hy) || 1, ax = hx / hl, ay = hy / hl, lx = -ay, ly = ax;                       // ahead, and left
    const ma = v[0] * ax + v[1] * ay, ml = v[0] * lx + v[1] * ly, up = Math.min(1, dt * 5); this.vx += (vl - this.vx) * up; this.vy += (va - this.vy) * up; this.w += (w - this.w) * Math.min(1, dt * 7);
    this.f[0] += (ml - this.f[0]) * Math.min(1, dt * 8); this.f[1] += (ma - this.f[1]) * Math.min(1, dt * 8);                       // measured speed, smoothed over a step
    const busy = Math.hypot(va, vl) > 0.04 || Math.abs(w) > 0.08 || Math.hypot(this.f[0], this.f[1]) > 0.16; this.go = clamp(this.go + (busy ? dt * 6 : -dt * 3.5), 0, 1);
    const g = this.go; if (g > 0 || this.ph % 0.5 > 0.03) this.ph = (this.ph + dt / T) % 1;
    const tl = R[6] * lx * 0 + (R[2] * lx + R[5] * ly), ta = R[2] * ax + R[5] * ay, rl = v[3], ra = v[4];                             // how far it leans left and ahead; body rates
    const cl = p[6] * tl + p[7] * ra * 0 + p[7] * (v[4]), ca = p[6] * ta + p[7] * (v[3]);
    const cvl = this.vx * p[8] + p[11] * (this.vx - this.f[0]), cva = this.vy * p[8] + p[11] * (this.vy - this.f[1]), cw = this.w * p[8], st = T * du;
    for (let i = 0; i < 4; i++) {
      const ph = (this.ph + (i === 0 || i === 3 ? 0 : 0.5) + p[9] / T) % 1, x0 = SIDE[i] * r, y0 = -FORE[i] * r, fx = cvl + cw * -y0, fy = -cva + cw * x0;       // ground speed the foot must cancel
      let x = x0, y = y0, z = 0; const lv = clamp(SIDE[i] * cl + FORE[i] * ca, -0.07, 0.07);
      if (ph < du) { const u = ph / du; x += fx * st * (0.5 - u); y += fy * st * (0.5 - u); z = -(lv + p[10]) * Math.sin(Math.PI * Math.min(1, u * 3) / 2); }
      else { const u = (ph - du) / (1 - du), m = (1 - Math.cos(Math.PI * u)) / 2, k = Math.sin(Math.PI * Math.min(u * 1.25, 1) / 2); x += fx * st * (m - 0.5) + p[5] * (this.f[0] - this.vx) * k; y += fy * st * (m - 0.5) - p[5] * (this.f[1] - this.vy) * k; z = p[4] * Math.sin(Math.PI * u); }
      ik(i, lerp(x0, x, g), lerp(y0, y, g), -h + z * g - (1 - g) * lv, q);
    }
    return q;
  }
}
Trot.P = [0.3776, 0.5431, 0.3095, 0.3805, 0.0402, 0.1097, 0.494, 0.0059, 1.1359, 0.0162, 0.0221, 0.5999, 0.6591];

// The whole robot: trot, tuck in, roll, open the legs again and land on them. With no way to go it brakes and parks itself on its feet, still a ball at heart: the next push of the stick rolls it on.
export class Pilot {
  constructor(S) { this.S = S; this.trot = new Trot(); this.ball = new Ball(); this.q = Float64Array.from(STAND); this.p = Pilot.P; this.start(); }
  set(m) { this.mode = m; this.t = 0; }
  start() { this.trot.reset(); this.set('trot'); this.ask = false; this.park = false; this.tries = 0; this.still = 0; this.dir = 0; }
  tuck() { if (this.mode === 'trot') { this.set('tuck'); this.ask = false; } }
  stand() { if (this.mode === 'park') { this.trot.reset(); this.trot.q.set(this.S.cmd); this.set('trot'); } else if (this.mode !== 'trot') { this.ask = true; this.park = false; this.tries = 0; } }
  // one control step of 2 ms. ahead, left, turn: for the trot. (x, y): where to roll, in the world; power 0..1
  step(cmd) {
    const S = this.S, p = this.p, B = this.ball, v = S.speed, up = S.R[8], push = Math.hypot(cmd.x, cmd.y) * cmd.power > 0.05; this.t += 0.002; let rate = 1, lead = 1, q = FOLD;
    if (this.mode === 'trot') {
      q = this.trot.target(S, 0.002, cmd.ahead, cmd.left, cmd.turn); lead = this.trot.p[12];
      if (up < 0.6) { this.set('tuck'); this.ask = true; this.tries = 0; }                                                       // it fell over: roll up and try again
    } else if (this.mode === 'tuck') { if (this.t > 0.2) this.set('ball'); }
    else if (this.mode === 'ball') {
      let x = cmd.x, y = cmd.y, w = cmd.power; const vx = S.qvel[0], vy = S.qvel[1];
      if (this.ask || !push) {                                        // slow down if it is too fast, keep turning if it is too slow, and open the legs as the feet come down
        if (v > p[0]) { x = -vx; y = -vy; w = 0.7; } else if (v * v < p[1] * p[1] + 0.34 * p[10] * (1 - up)) { const go = v > 0.15; x = go ? vx : -S.R[1] || 0.01; y = go ? vy : -S.R[4]; w = 1; } else w = 0;   // too slow to come up over its feet: push on
        const go = v > 0.12, dx = go ? vx / v : -S.R[1], dy = go ? vy / v : -S.R[4], al = Math.atan2(S.R[2] * dx + S.R[5] * dy, up) / D, lean = Math.abs(-S.R[2] * dy + S.R[5] * dx);
        if (v < p[0] * 1.08 && lean < p[2] && al > p[3] - p[4] * v && al < p[5]) { this.dir = Math.atan2(dy, dx); this.park = !this.ask; this.still = 0; this.set('open'); }
      }
      if (this.mode === 'ball') { q = B.target(S, x, y, w); lead = B.lead; }
    } else if (this.mode === 'open') {                                // legs out, wider on the side it is rolling to
      const a0 = Math.atan2(S.R[3], S.R[0]); q = this.q;
      for (let k = 0; k < 4; k++) { const f = clamp((Math.cos(AZ[k] + a0 - this.dir) * Math.SQRT2 + 1) / 2, 0, 1); q[3 * k] = 0; q[3 * k + 1] = lerp(p[8], p[6], f) * D; q[3 * k + 2] = lerp(p[9], p[7], f) * D; }
      const still = Math.hypot(S.qvel[0], S.qvel[1], S.qvel[2]) + 0.3 * Math.hypot(S.qvel[3], S.qvel[4], S.qvel[5]); this.still = still < 0.35 ? this.still + 0.002 : 0;
      if (this.t > 0.3 && up > 0.9 && this.still > 0.06) { this.ask = false; this.set(this.park ? 'park' : 'settle'); }
      else if (this.t > 0.45 && up < 0.45 || this.t > 1.6) { this.tries++; this.set('tuck'); }
      else if (this.park && push && this.t > 0.15) this.set('tuck');
    } else {                                                          // settle, or parked
      q = STAND; rate = 0.16; if (up < 0.6) { this.ask = this.mode === 'settle'; this.set('tuck'); }
      else if (this.mode === 'park') { if (push) this.set('tuck'); }
      else if (this.t > 0.45 || this.t > 0.2 && push) { this.trot.reset(); this.trot.q.set(S.cmd); this.set('trot'); }
    }
    S.step(q, Math.round(0.002 / S.dt), rate, lead); return this.mode;
  }
}
// fastest speed to open its legs at, spare speed it wants at the top, sideways lean it accepts, earliest roll angle and its lead with speed, latest roll angle, leading thigh and shank, trailing thigh and shank, how sure it wants to be of getting over the top
Pilot.P = [3.069, 0.708, 0.548, -24.482, 24.056, 1.819, 35.19, 39.35, 9.145, 5.472, 1.593];

// What the stick means: (x, y) is the way to go in the world, m how hard. On its feet it turns to face that way as it trots; as a ball it rolls there.
export const WALK = 0.95;
export function command(S, cmd, x, y, m) {
  const err = m > 0.05 ? wrap(Math.atan2(x, -y) - Math.atan2(S.R[3], S.R[0])) : 0;
  cmd.ahead = WALK * m * Math.max(-0.35, Math.cos(err)); cmd.left = WALK * 0.55 * m * Math.sin(err); cmd.turn = clamp(err * 2.6, -1.5, 1.5); cmd.x = x; cmd.y = y; cmd.power = m; return cmd;
}
