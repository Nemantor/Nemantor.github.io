// The game: input, the simulated robot, the rules, the camera and the clock.
import loadMujoco from './mujoco.js';
import { Sim, Pilot, worldXML, command, STAND } from './phys.js';
import { world, clear, PINS, TOP, RING, HALL } from './course.js';
import { Robot } from './robot.js';
import { Hall } from './hall.js';
import { Sound } from './sound.js';
const T = THREE, $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor(t * 10 % 10)}`, PEAK = [60, 140, 140], HINT = 2, SLOW = 0.12;   // seconds added for each pin left standing; how slow slow motion is
const BALL = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="19.5"/><path d="M8.500 13.500Q24 21.500 39.500 13.500M16.500 17 14.500 27.500 24 35.500 33.500 27.500 31.500 17M24 35.500V43M14.500 27.500 5 26.500M33.500 27.500 43 26.500"/></svg>';
const DOG = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 24a13 13 0 0 1 26 0z" fill="currentColor"/><path d="M12 24 5.500 30 8 41M36 24l6.500 6L40 41M19 26v10M29 26v10"/></svg>';

class Game {
  constructor(sim, data) {
    const r = this.r = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
    this.scene = new T.Scene(); this.scene.background = new T.Color('#8c9196'); this.scene.fog = new T.Fog('#a9adb0', 14, 46); this.cam = new T.PerspectiveCamera(50, 1, 0.05, 80); this.cam.up.set(0, 0, 1);
    this.hall = new Hall(); this.scene.add(this.hall.group); this.things = [...this.hall.pins, ...this.hall.cones]; this.scene.environment = this.hall.env(r);
    this.scene.add(new T.HemisphereLight('#eef4ff', '#8f8a80', 0.75)); const s = this.sun = new T.DirectionalLight('#fff3df', 2.5); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0003; s.shadow.normalBias = 0.012; s.shadow.radius = 4; Object.assign(s.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: 1, far: 22 }); this.scene.add(s, s.target);
    this.bot = new Robot(data); this.scene.add(this.bot.root); this.shade(); this.arrows(); this.S = sim; this.P = new Pilot(sim); this.sound = new Sound(); this.glow = new T.Color('#38d6ff'); this.glowTo = new T.Color('#38d6ff');
    this.cmd = { ahead: 0, left: 0, turn: 0, x: 0, y: 0, power: 0 }; this.stick = { x: 0, y: 0 }; this.keys = {}; this.look = { yaw: 0, pitch: 0.3, free: 0, d: 2.8, at: V() }; this.over = 0; this.state = 'title'; this.best = null; try { this.best = +localStorage.getItem('tuck-trot-real') || null; } catch { }
    $('dots').innerHTML = '<b></b>'.repeat(10); $('drives').innerHTML = Array.from({ length: 12 }, (_, i) => `<i class="${i % 3 ? 'big' : ''}"><u></u></i>`).join(''); this.bars = [...$('drives').querySelectorAll('u')]; this.input(); this.size(); addEventListener('resize', () => this.size()); this.reset(); this.pace = 0; const M = sim.m, own = [...Array(M.ngeom).keys()].filter(g => M.body_weldid[M.geom_bodyid[g]] > 0 && M.body_rootid[M.geom_bodyid[g]] === 1); this.own = [own[0], own[own.length - 1] + 1];
  }
  shade() {                                                           // a soft dark patch under the robot, darkest where it touches
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), k = g.createRadialGradient(64, 64, 4, 64, 64, 64); k.addColorStop(0, 'rgba(10,12,16,.75)'); k.addColorStop(0.45, 'rgba(10,12,16,.38)'); k.addColorStop(1, 'rgba(10,12,16,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128);
    const o = this.blob = new T.Mesh(new T.PlaneGeometry(1.25, 1.25), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); this.scene.add(o);
  }
  // the floor's push at every point the robot touches, shown in slow motion
  arrows() {
    const m = new T.MeshBasicMaterial({ color: '#ff5a0a', toneMapped: false, depthTest: false, transparent: true, opacity: 0.92 }), a = new T.CylinderGeometry(0.011, 0.011, 1, 12), b = new T.ConeGeometry(0.034, 0.09, 20); a.translate(0, 0.5, 0); b.translate(0, 0.045, 0); this.arrow = Array.from({ length: 10 }, () => { const g = new T.Group(), s = new T.Mesh(a, m), h = new T.Mesh(b, m); s.renderOrder = h.renderOrder = 9; g.add(s, h); g.visible = false; g.len = 0; this.scene.add(g); return g; });
  }
  forces() {
    const L = [], S = this.S; if (this.slow > 0.5) {
      const d = S.d, c = d.contact, f = d.efc_force, mine = g => g >= this.own[0] && g < this.own[1];
      for (let i = 0, n = d.ncon; i < n; i++) {
        const k = c.get(i), at = k.efc_address, one = mine(k.geom1), two = mine(k.geom2);
        if (at >= 0 && one !== two) { const F = k.frame, p = k.pos, s = two ? 1 : -1, x = [0, 1, 2].map(j => s * (F[j] * f[at] + F[3 + j] * f[at + 1] + F[6 + j] * f[at + 2])); if (Math.hypot(...x) > 8) { const near = L.find(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) < 0.06); if (near) for (let j = 0; j < 3; j++) near.f[j] += x[j]; else L.push({ p: [...p], f: x }); } }
        k.delete();
      }
      c.delete && c.delete(); L.sort((a, b) => Math.hypot(...b.f) - Math.hypot(...a.f));
    }
    const y1 = this.y1 || (this.y1 = V(0, 1, 0)); this.arrow.forEach((g, i) => { const q = L[i]; g.visible = !!q; if (!q) return; const l = Math.hypot(...q.f), len = Math.min(0.8, l / 1600); g.position.set(...q.p); g.quaternion.setFromUnitVectors(y1, V(...q.f).multiplyScalar(1 / l)); g.children[0].scale.y = Math.max(0.001, len); g.children[1].position.y = len; });
  }
  size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.tall = w / h < 0.9; this.cam.aspect = w / h; this.cam.fov = this.tall ? 62 : 46; this.cam.updateProjectionMatrix(); }

  // ---------- starting over ----------
  reset() {
    const S = this.S; S.mj.mj_resetData(S.m, S.d); S.view(); S.place(0, 0, TOP + 0.331, 0, STAND); this.P.start(); this.P.trot.q.set(STAND); this.down = new Array(10).fill(false); this.fast = new Float64Array(this.things.length); this.over = 0; this.look.yaw = 0; this.last = [0, 0, 0]; this.mark = { x: 0, y: 0, t: 0 }; this.good = [0, 0]; this.hold = 0; this.label();
    for (let i = 0; i < 60; i++) this.P.step(this.cmd);
  }
  begin() {
    this.reset(); this.got = 0; this.time = 0; this.running = false; this.told = {}; this.state = 'play'; this.cheer = 0; this.slowOn = false; this.slow = 0; $('slow').setAttribute('aria-pressed', false); [...$('dots').children].forEach(b => b.className = ''); $('title').hidden = true; $('end').hidden = true; $('hud').hidden = false; this.look.pitch = this.tall ? 0.42 : 0.3; this.look.free = 0; const q = this.S.qpos; this.look.at.set(q[0], q[1], q[2] + 0.2);
    this.say(this.coarse ? 'Drag on the left to trot' : 'W A S D to trot, Space to tuck in', 4.5);
  }
  input() {
    const c = $('view'), k = $('knob'), base = $('stick'); this.coarse = matchMedia('(pointer: coarse)').matches; let sid = null, lid = null, sx = 0, sy = 0, lx = 0, ly = 0;
    $('keys').textContent = this.coarse ? 'Left thumb moves, right thumb looks round. The orange button tucks in and stands up.' : 'W A S D or the arrow keys move. Space tucks in and stands up. Drag to look round.';
    const home = () => { base.style.transform = ''; k.style.transform = ''; this.stick.x = this.stick.y = 0; };
    c.addEventListener('pointerdown', e => {
      if (this.state === 'title') return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { }
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.5 && sid === null) { sid = e.pointerId; const b = base.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; if (Math.hypot(sx - b.left - b.width / 2, sy - b.top - b.height / 2) < 75) { sx = b.left + b.width / 2; sy = b.top + b.height / 2; } else base.style.transform = `translate(${sx - b.left - b.width / 2}px,${sy - b.top - b.height / 2}px)`; move(e); }
      else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; }
    });
    const move = e => { const R = 50; let x = e.clientX - sx, y = e.clientY - sy; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } k.style.transform = `translate(${x}px,${y}px)`; const m = Math.min(1, l / R), g = m < 0.12 ? 0 : (m - 0.12) / 0.88; this.stick.x = l ? x / Math.min(l, R) * g : 0; this.stick.y = l ? -y / Math.min(l, R) * g : 0; };
    c.addEventListener('pointermove', e => { if (e.pointerId === sid) move(e); else if (e.pointerId === lid) { this.look.yaw -= (e.clientX - lx) * 0.0062; this.look.pitch = clamp(this.look.pitch + (e.clientY - ly) * 0.0045, 0.02, 1.15); lx = e.clientX; ly = e.clientY; this.look.free = 1.6; } });
    const up = e => { if (e.pointerId === sid) { sid = null; home(); } if (e.pointerId === lid) lid = null; }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, up);
    const act = $('act'); act.addEventListener('pointerdown', e => { e.preventDefault(); act.classList.add('down'); this.act(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) act.addEventListener(n, () => act.classList.remove('down')); act.addEventListener('click', e => { if (e.detail === 0) this.act(); });
    const name = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' };
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const n = name[e.key] || e.key.toLowerCase(); if (/^[wasd]$/.test(n)) { this.keys[n] = 1; e.preventDefault(); } if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; if (this.state === 'title') { if (!$('play').disabled) $('play').click(); } else this.act(); } if (n === 'r' && this.state !== 'title') this.begin(); if (n === 'e' && this.state !== 'title') $('slow').click(); });
    addEventListener('keyup', e => { delete this.keys[name[e.key] || e.key.toLowerCase()]; }); addEventListener('blur', () => { this.keys = {}; });
    $('play').addEventListener('click', () => { this.sound.start(); this.begin(); }); $('retry').addEventListener('click', () => this.begin()); $('again').addEventListener('click', () => this.begin()); $('roam').addEventListener('click', () => { $('end').hidden = true; $('hud').hidden = false; this.state = 'roam'; this.cheer = 0; });
    $('slow').addEventListener('click', () => { this.slowOn = !this.slowOn; $('slow').setAttribute('aria-pressed', this.slowOn); if (this.slowOn) this.say('Arrows show the floor pushing back', 2.6); });
    const wave = () => { $('mute').querySelector('.wave').toggleAttribute('hidden', !this.sound.on); $('mute').querySelector('.off').toggleAttribute('hidden', this.sound.on); }; wave(); $('mute').addEventListener('click', () => { this.sound.start(); this.sound.toggle(); wave(); });
    document.addEventListener('visibilitychange', () => { if (this.sound.c) document.hidden ? this.sound.c.suspend() : this.sound.c.resume(); });
  }
  say(s, t = 3) { const e = $('tip'); e.textContent = s; e.classList.add('on'); this.tip = t; }
  once(k, s, call = false, t = 3.5) { if (this.told[k]) return; this.told[k] = 1; this.say(s, t); if (call) $('act').classList.add('call'); }
  label() { const P = this.P, trot = P.mode === 'trot', wait = !trot && (P.ask || P.mode === 'settle' || P.mode === 'open' && !P.park), k = trot ? 'Tuck in' : wait ? 'Opening' : 'Stand up'; if (k === this.word) return; this.word = k; $('icon').innerHTML = trot ? BALL : DOG; $('word').textContent = k; $('act').setAttribute('aria-label', k); $('act').classList.toggle('busy', wait); this.glowTo.set(trot ? '#38d6ff' : '#ffa21f'); }
  act() { if (this.state === 'title' || this.state === 'done') return; $('act').classList.remove('call'); const P = this.P; if (P.mode === 'trot') P.tuck(); else if (P.ask) P.ask = false; else P.stand(); this.label(); }
  push() { const k = this.keys; let x = this.stick.x + (k.d ? 1 : 0) - (k.a ? 1 : 0), y = this.stick.y + (k.w ? 1 : 0) - (k.s ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const a = this.look.yaw, s = Math.sin(a), c = Math.cos(a); return { x: s * y - c * x, y: -c * y - s * x, m: Math.min(1, l) }; }

  // ---------- the robot: the same controller steps whatever the frame rate ----------
  drive(dt) {
    this.slow = clamp((this.slow || 0) + (this.slowOn ? dt : -dt) * 4, 0, 1); dt *= lerp(1, SLOW, this.slow); this.rate = lerp(1, SLOW, this.slow);
    const S = this.S, P = this.P, v = S.qvel, cmd = this.cmd, d = this.state === 'title' || this.state === 'done' ? { x: 0, y: 0, m: 0 } : this.push(); command(S, cmd, d.x, d.y, d.m);
    if (this.state === 'done') { cmd.ahead = cmd.left = 0; cmd.turn = this.cheer > 0.6 ? 1.3 : 0; }
    this.over += Math.min(dt, 0.05); let n = 0, hit = 0; const mode = P.mode; while (this.over >= 0.002) {
      this.over -= 0.002; const a = v[0], b = v[1], c = v[2], ph = P.trot.ph; P.step(cmd); n++; const j = Math.hypot(S.qvel[0] - a, S.qvel[1] - b, S.qvel[2] - c); if (j > hit) hit = j;
      if (P.mode === 'trot' && P.trot.go > 0.5 && Math.floor(ph * 2) !== Math.floor(P.trot.ph * 2)) this.foot = 1;
      if (P.mode !== this.was) { if (this.was && this.state !== 'title') { if (P.mode === 'tuck') this.sound.clack(1); if (P.mode === 'open') { this.sound.clack(2); this.sound.clack(4); } if (P.mode === 'ball') this.sound.clack(3); } this.was = P.mode; this.label(); }
    }
    if (this.state === 'title') return; if (this.foot) { this.sound.step(S.speed); this.foot = 0; }
    if (hit > 0.10 && P.mode !== 'trot') this.sound.bump(Math.min(2.4, hit * 5));
    const Q = S.qpos, W = S.qvel; for (let i = 0; i < this.things.length; i++) { const o = 18 + 6 * i, sp = Math.hypot(W[o], W[o + 1], W[o + 2]); if (Math.abs(sp - this.fast[i]) > 0.35) this.sound.knock(Math.abs(sp - this.fast[i])); this.fast[i] = sp; }
  }
  // ---------- rules ----------
  rules(dt) {
    const S = this.S, q = S.qpos, x = q[0], y = q[1], m = this.P.mode, d = this.push();
    if (this.state === 'play') {
      if (!this.running && (d.m > 0.1 || m !== 'trot')) this.running = true; if (this.running) this.time += dt * this.rate;
      for (let i = 0; i < 10; i++) if (!this.down[i]) { const o = 19 + 7 * i, a = q[o + 4], b = q[o + 5], up = 1 - 2 * (a * a + b * b); if (up < 0.75 || Math.hypot(q[o] - PINS[i][0], q[o + 1] - PINS[i][1]) > 0.35) { this.down[i] = true; $('dots').children[this.got++].className = 'on'; if (this.got === 10) this.say('All ten pins', 2.4); } }
      if (m === 'trot' && y < -2.3 && Math.abs(x) < 1.8) this.once('gate', 'Tuck in here. Rolling is three times as fast.', true); if (m === 'ball' && y < -5.6 && Math.abs(x) < 1.3 && y > -9) this.once('ramp', 'Steer left into the banked turn', false, 3);
      if (x > 4.6 && y > -9.4 && y < -6) this.once('pins', 'Aim for the pins', false, 2.6); if (this.got > 0 && m === 'ball' && x > 4.4 && y > -4.6) this.once('ring', 'Now stand up, then step into the ring', true, 4.5);
      if (m === 'trot' && Math.hypot(x - RING[0], y - RING[1]) < RING[2] - 0.05 && S.R[8] > 0.9) { this.hold += dt; if (this.hold > 0.5) this.finish(); } else this.hold = 0;
    }
    // wedged somewhere and going nowhere for a while: someone puts it back on its feet
    const k = this.mark; if (Math.hypot(x - k.x, y - k.y) > 0.6 || m === 'trot' || m === 'park') { k.x = x; k.y = y; k.t = 0; } else k.t += dt * this.rate;
    if (clear(x, y)) this.good = [x, y];
    if (k.t > 8 || q[2] < -1) {
      let [a, b] = this.good; for (let i = 0; i < this.things.length; i++) if (Math.hypot(q[19 + 7 * i] - a, q[20 + 7 * i] - b) < 0.65) { a = b = 0; break; }
      S.place(a, b, (b > -5.4 && Math.abs(a) < 1.8 ? TOP : 0) + 0.34, Math.atan2(S.R[3], S.R[0]), STAND); this.P.start(); k.t = 0; k.x = a; k.y = b; this.say('Set back on its feet', 2); this.label();
    }
    if (this.tip > 0 && (this.tip -= dt) <= 0) $('tip').classList.remove('on');
  }
  finish() {
    this.state = 'done'; this.cheer = 0; const miss = 10 - this.got, t = this.time + miss * HINT, best = !this.best || t < this.best; if (best) { this.best = t; try { localStorage.setItem('tuck-trot-real', t); } catch { } } this.sound.win();
    $('verdict').textContent = miss === 0 ? (best ? 'All ten, best run' : 'All ten pins') : best ? 'Best run so far' : miss === 10 ? 'You made it' : `${this.got} pins down`; $('eTime').textContent = fmt(t); $('ePins').textContent = miss ? `${this.got}, +${miss * HINT} s` : '10'; $('eBest').textContent = fmt(this.best); $('tip').classList.remove('on'); setTimeout(() => { if (this.state === 'done') { $('end').hidden = false; $('hud').hidden = true; } }, self.TEST ? 0 : 1100);
  }

  // ---------- camera ----------
  view(dt) {
    const L = this.look, S = this.S, q = S.qpos, v = S.qvel, ball = this.P.mode !== 'trot' && this.P.mode !== 'settle', sp = S.speed;
    if (this.state === 'title') { this.orbit = (this.orbit ?? 0.5) + dt * 0.12; const a = Math.sin(this.orbit) * 0.6 + 0.35, d = this.tall ? 2.35 : 2.2, fx = Math.sin(a), fy = -Math.cos(a), side = this.tall ? 0 : -0.6; this.cam.position.set(q[0] + fx * d, q[1] + fy * d, TOP + 0.62); this.cam.lookAt(q[0] - fy * side, q[1] + fx * side, TOP + (this.tall ? 0.33 : 0.38)); this.light(q[0], q[1], TOP); return; }
    const to = this.to || (this.to = V()); to.set(q[0] + v[0] * 0.12, q[1] + v[1] * 0.12, q[2] + 0.2); const k = 1 - Math.exp(-9 * dt); L.at.x += (to.x - L.at.x) * k; L.at.y += (to.y - L.at.y) * k; L.at.z += (to.z - L.at.z) * (1 - Math.exp(-4 * dt));
    L.free -= dt; const yaw = Math.atan2(S.R[3], S.R[0]), head = sp > 0.45 ? Math.atan2(v[0], -v[1]) : yaw; if (this.state === 'done') L.yaw += wrap(yaw + 2.6 - L.yaw) * (1 - Math.exp(-1.2 * dt)) * 0.6; else if (L.free <= 0 && (sp > 0.45 || !ball && Math.abs(this.cmd.turn) > 0.1)) { const e = wrap(head - L.yaw); L.yaw = wrap(L.yaw + e * (Math.abs(e) > 2.3 ? 0.2 : 1) * (1 - Math.exp(-1.35 * Math.min(1.3, 0.5 + sp * 0.5) * dt))); }
    const base = this.state === 'done' ? 0.2 : ball ? (this.tall ? 0.5 : 0.36) : (this.tall ? 0.44 : 0.32); if (L.free <= 0) L.pitch += (base - L.pitch) * (1 - Math.exp(-1.5 * dt)); let d = this.tall ? 3.2 : 2.9; if (ball) d += 0.5 + sp * 0.18; if (this.state === 'done') d = 2.6; L.d += (d - L.d) * (1 - Math.exp(-3 * dt));
    if (this.slow > 0) {                                                // low and from the side, so the pushes can be seen
      const s = this.slow, a = this.side = this.side ?? head, h = sp > 0.3 ? Math.atan2(v[0], -v[1]) : a; this.side += wrap(h - a) * (1 - Math.exp(-1.6 * dt)); const e = ease(s), inn = Math.sign((3.1 - q[0]) * Math.cos(this.side) + (q[1] > -10.4 ? 0 : (-10.4 - q[1])) * Math.sin(this.side)) || 1; this.inn = this.slowWas ? this.inn : inn; this.slowWas = true; const g = V(Math.sin(this.side + this.inn * 1.35), -Math.cos(this.side + this.inn * 1.35), 0); this.sideAt = V(q[0], q[1], q[2] + 0.02).addScaledVector(g, this.tall ? 2.25 : 1.9); this.sideAt.z = Math.max(q[2] + 0.12, 0.3); this.sideK = e;
    } else { this.side = undefined; this.slowWas = false; this.sideK = 0; }
    const f = V(Math.sin(L.yaw) * Math.cos(L.pitch), -Math.cos(L.yaw) * Math.cos(L.pitch), -Math.sin(L.pitch)), c = this.cam.position; c.copy(L.at).addScaledVector(f, -L.d); c.x = clamp(c.x, HALL[0] - 1.3, HALL[2] + 1.3); c.y = clamp(c.y, HALL[1] - 1.3, HALL[3] + 1.5); c.z = Math.max(c.z, 0.25); const see = L.at.clone(); if (this.state === 'done') see.z -= (this.tall ? 0.62 : 0.3) * ease(this.cheer / 1.4); if (this.sideK) { c.lerp(this.sideAt, this.sideK); see.lerp(V(q[0], q[1], q[2] + 0.05), this.sideK); } this.cam.lookAt(see); this.light(L.at.x, L.at.y, q[2] - 0.35);
  }
  light(x, y, z) { const s = this.sun, g = 8.4 / 2048 * 4; x = Math.round(x / g) * g; y = Math.round(y / g) * g; s.target.position.set(x, y, z); s.position.set(x - 5.2, y - 3.1, z + 8.6); }

  frame(dt) {
    this.drive(dt); if (this.state !== 'title') this.rules(dt); if (this.state === 'done') { this.cheer += dt; this.glowTo.setHSL(this.cheer * 0.4 % 1, 0.95, 0.6); }
    const S = this.S, q = S.qpos; this.bot.set(q); for (let i = 0; i < this.things.length; i++) { const o = 19 + 7 * i, p = this.things[i]; p.position.set(q[o], q[o + 1], q[o + 2]); p.quaternion.set(q[o + 4], q[o + 5], q[o + 6], q[o + 3]); }
    this.glow.lerp(this.glowTo, Math.min(1, dt * 6)); this.bot.light.color.copy(this.glow); const deck = q[1] > -5.4 && q[1] < 1.5 && Math.abs(q[0]) < 1.8 && q[2] > 0.6, z = deck ? TOP : 0, ramp = q[1] <= -5.4 && q[1] > -8.1 && Math.abs(q[0]) < 1; this.blob.position.set(q[0], q[1], z + 0.005); this.blob.material.opacity = ramp ? 0 : clamp(1.25 - (q[2] - z - 0.33) * 3, 0, 1); this.blob.visible = Math.hypot(q[0] - 3.1, q[1] + 10.4) < 3.5 || q[1] > -10.4;
    this.forces(); this.view(dt); this.ease(dt); let work = 0; for (let i = 0; i < 12; i++) { const k = Math.min(1, Math.abs(S.tau[i]) / PEAK[i % 3]); this.bar = this.bar || new Float64Array(12); this.bar[i] = Math.max(k, this.bar[i] - dt * 3); work += k; if (this.state !== 'title') this.bars[i].style.transform = `scaleY(${this.bar[i].toFixed(3)})`; }
    const ball = this.P.mode === 'ball'; this.sound.hum(ball && q[2] < 1 ? S.speed : 0, ball ? S.speed : 0, Math.min(1, work / 5), 0.35 + 0.3 * Math.min(1, S.speed / 2));
    this.shownSpeed = lerp(this.shownSpeed || 0, S.speed, Math.min(1, dt * this.rate * 5)); if (!$('hud').hidden) { const s = fmt(this.time || 0); if (s !== this.shown) { this.shown = s; $('time').innerHTML = [...s].map(c => `<i${/\d/.test(c) ? '' : ' class="s"'}>${c}</i>`).join(''); $('speed').textContent = this.shownSpeed.toFixed(1); } }
  }
  ease(dt) { if (self.TEST) return; this.pace += (dt - this.pace) * 0.04; this.wait = (this.wait || 0) + dt; if (this.wait < 2.5) return; const q = this.r.getPixelRatio(); if (this.pace > 0.026 && q > 0.9) { this.r.setPixelRatio(Math.max(0.85, q * 0.8)); this.wait = 0; } }
  draw() { this.r.render(this.scene, this.cam); }
}

// ---------- load, then play ----------
(async () => {
  const play = $('play'), say = s => { play.textContent = s; };
  try {
    let got = 0; const need = 7.28e6, get = async (u, bin) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); if (!r.body || !r.body.getReader) return bin ? r.arrayBuffer() : r.json(); const rd = r.body.getReader(), parts = []; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; say(`Loading ${Math.min(99, Math.round(got / need * 100))}%`); } const b = new Blob(parts); return bin ? b.arrayBuffer() : JSON.parse(await b.text()); };
    const fonts = Promise.race([Promise.all(['80px "Saira Stencil One"', '600 16px Saira'].map(f => document.fonts.load(f, 'TROTROLL09'))), new Promise(r => setTimeout(r, 3000))]).catch(() => { });
    const [data, body, wasm] = await Promise.all([get('robot.json'), get('robot_mj.json'), get('mujoco.wasm', true)]); say('Starting'); await new Promise(r => setTimeout(r, 30));
    const mj = await loadMujoco({ wasmBinary: wasm, locateFile: f => new URL(f, import.meta.url).href }), S = new Sim(mj, worldXML(body, world(), 0.002, '<flag sleep="enable"/>')); await fonts;
    const g = self.GAME = new Game(S, data); play.disabled = false; say('Play'); if (self.TEST) return; let last = performance.now(); const loop = t => { requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt > 0) { g.frame(Math.min(dt, 0.1)); g.draw(); } }; requestAnimationFrame(loop);
  } catch (e) { console.error(e); say('Could not start'); $('keys').textContent = !self.THREE ? 'The 3D library did not load. Check the connection and open the page again.' : 'This device could not start the simulator or the 3D view. Try a newer browser.'; }
})();
