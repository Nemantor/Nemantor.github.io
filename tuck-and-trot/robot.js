// The robot's picture: the design's own parts, one mesh per moving link. The physics sets every joint.
const T = THREE, LINKS = ['turn', 'lift', 'knee'], LEGS = ['fl', 'fr', 'rl', 'rr'];
export class Robot {
  constructor(data) {
    this.root = new T.Group(); this.node = {}; this.meshes = []; this.drives = [];
    this.light = new T.MeshBasicMaterial({ color: 0x38d6ff, toneMapped: false }); this.light.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.0025;'); };
    this.shell = new T.MeshPhysicalMaterial({ color: 0xf4f1ea, vertexColors: false, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.18, envMapIntensity: 1, side: T.DoubleSide });
    this.metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.78, envMapIntensity: 1.15 }); this.dull = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1, envMapIntensity: 0.9 }); this.glass = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
    const drive = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.55, envMapIntensity: 1.1 });
    const pick = { shell: this.shell, cream: this.dull, light: this.light, metal: this.metal, screw: this.metal, eye: this.dull, lens: this.glass, visor: this.glass };
    const raw = Uint8Array.from(atob(data.bin), c => c.charCodeAt(0)), pal = data.palette.map(h => new T.Color(h)), origin = {}; let at = 0;
    for (const l of data.links) {
      const pos = new Int16Array(raw.buffer.slice(at, at += l.nv * 6)), nor = new Int8Array(raw.buffer.slice(at, at += l.nv * 4)), idx = new Uint32Array(raw.buffer.slice(at, at += l.ni * 4)), P = new Float32Array(l.nv * 3), N = new Float32Array(l.nv * 3), K = new Float32Array(l.nv * 3);
      for (let i = 0; i < l.nv; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = pos[i * 3 + k] / 10000; N[i * 3 + k] = nor[i * 4 + k] / 127; } const c = pal[nor[i * 4 + 3]]; K[i * 3] = c.r; K[i * 3 + 1] = c.g; K[i * 3 + 2] = c.b; }
      const node = this.node[l.name] = new T.Group(); node.axis = l.d && new T.Vector3(...l.d).normalize(); origin[l.name] = l.o; const ap = new T.BufferAttribute(P, 3), an = new T.BufferAttribute(N, 3), ac = new T.BufferAttribute(K, 3);
      for (const [kind, a, n, id] of l.groups) {
        const g = new T.BufferGeometry(); g.setAttribute('position', ap); g.setAttribute('normal', an); g.setAttribute('color', ac); g.setIndex(new T.BufferAttribute(idx.slice(a, a + n), 1));
        const m = new T.Mesh(g, kind === 'drive' ? (this.drives[id] = drive.clone()) : pick[kind] || this.dull); m.castShadow = kind !== 'light'; m.receiveShadow = kind !== 'light'; m.frustumCulled = false; m.kind = kind; this.meshes.push(m); node.add(m);
      }
      const p = l.parent ? origin[l.parent] : [0, 0, 0]; node.position.set(l.o[0] - p[0], l.o[1] - p[1], l.o[2] - p[2]); (l.parent ? this.node[l.parent] : this.root).add(node);
    }
  }
  // q: the simulator's own state: position, rotation (w, x, y, z), then turn, raise and open of each leg
  set(q) {
    this.root.position.set(q[0], q[1], q[2]); this.root.quaternion.set(q[4], q[5], q[6], q[3]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const n = this.node[LEGS[i] + '.' + LINKS[j]]; n.quaternion.setFromAxisAngle(n.axis, j === 1 ? -q[7 + i * 3 + j] : q[7 + i * 3 + j]); }
  }
}
