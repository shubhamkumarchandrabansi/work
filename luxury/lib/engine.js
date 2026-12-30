// Jewelry renderer for the luxury sample pages: real-time 3D gold, diamonds, pearls and watches.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- materials ----------
export function mats(o = {}) {
  const metal = (c, r = 0.17) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 1.25 });
  const gem = (c, ior, att, dist) => new THREE.MeshPhysicalMaterial({
    color: c, metalness: 0, roughness: 0, transmission: 1, thickness: 1.1, ior,
    attenuationColor: att, attenuationDistance: dist, specularIntensity: 1, envMapIntensity: 2.6,
    iridescence: 0.35, iridescenceIOR: 1.5, flatShading: true, side: THREE.DoubleSide
  });
  return {
    gold: metal(o.gold || 0xe9b85f),
    rose: metal(0xe7aa8f),
    white: metal(0xdfe3ea, 0.12),
    steel: metal(0xc9ced6, 0.22),
    diamond: gem(0xffffff, 2.42, 0xffffff, 8),
    emerald: gem(0x47b984, 1.58, 0x0e6b45, 0.45),
    sapphire: gem(0x4b6fd6, 1.77, 0x14286e, 0.5),
    pearl: new THREE.MeshPhysicalMaterial({
      color: 0xf6efe6, roughness: 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
      sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xffdfe9),
      iridescence: 0.7, iridescenceIOR: 1.4, iridescenceThicknessRange: [180, 520], envMapIntensity: 1.1
    }),
    leather: new THREE.MeshPhysicalMaterial({ color: o.leather || 0x4a2a1a, roughness: 0.62, sheen: 0.6, sheenColor: new THREE.Color(0x8a5a3a), clearcoat: 0.15 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0, transparent: true, opacity: 0.12, clearcoat: 1, envMapIntensity: 2 })
  };
}

// ---------- geometry ----------
export function brilliant(r = 1) {
  const pts = [V2(0.0001, 0.43), V2(0.56, 0.43), V2(1, 0.11), V2(1, 0.05), V2(0.0001, -0.86)].map(p => p.multiplyScalar(r));
  return new THREE.LatheGeometry(pts, 16);
}
export function stepCut(r = 1, stretch = 0.72) {
  const pts = [V2(0.0001, 0.34), V2(0.62, 0.34), V2(0.86, 0.22), V2(1, 0.05), V2(1, -0.02), V2(0.8, -0.24), V2(0.52, -0.44), V2(0.0001, -0.56)].map(p => p.multiplyScalar(r));
  const g = new THREE.LatheGeometry(pts, 8, Math.PI / 8);
  g.scale(1, 1, stretch);
  return g;
}
function bandGeo(R = 1, w = 0.24, t = 0.1) {
  const pts = [];
  const n = 10;
  // closed rounded profile, inner flat and outer domed (comfort fit)
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; pts.push(V2(R + t * 0.35 + Math.cos(a) * t * 0.65, Math.sin(a) * w / 2)); }
  pts.push(V2(R - t * 0.35, w / 2 * 0.92), V2(R - t * 0.42, 0), V2(R - t * 0.35, -w / 2 * 0.92), pts[0].clone());
  const g = new THREE.LatheGeometry(pts, 180);
  g.rotateX(Math.PI / 2);
  return g;
}

// ---------- objects ----------
export function ring(M, o = {}) {
  const g = new THREE.Group();
  const metal = M[o.metal || 'gold'];
  g.add(new THREE.Mesh(bandGeo(1, o.w || 0.22, 0.1), metal));
  const gr = o.gem || 0.34;
  const stone = new THREE.Mesh(o.cut === 'step' ? stepCut(gr * 1.05) : brilliant(gr), M[o.stone || 'diamond']);
  stone.position.y = 1.1 + gr * 0.82;
  g.add(stone);
  const prongGeo = new THREE.CylinderGeometry(0.016, 0.024, gr * 1.15, 10);
  const head = o.cut === 'step' ? [[0.7, 0.5], [-0.7, 0.5], [0.7, -0.5], [-0.7, -0.5]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [x, z] of head) {
    const p = new THREE.Mesh(prongGeo, M[o.prong || 'white']);
    p.position.set(x * gr * 0.93, 1.05 + gr * 0.62, z * gr * 0.93 * (o.cut === 'step' ? 1.3 : 1));
    p.rotation.z = -x * 0.22; p.rotation.x = z * 0.22;
    g.add(p);
  }
  const basket = new THREE.Mesh(new THREE.TorusGeometry(gr * 0.72, 0.018, 10, 48), M[o.prong || 'white']);
  basket.rotation.x = Math.PI / 2; basket.position.y = 1.12;
  g.add(basket);
  if (o.pave) {
    const small = brilliant(0.05);
    for (let i = -7; i <= 7; i++) {
      if (Math.abs(i) < 2) continue;
      const a = Math.PI / 2 + i * 0.085;
      const s = new THREE.Mesh(small, M.diamond);
      s.position.set(Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0);
      s.rotation.z = a - Math.PI / 2; s.rotateX(0);
      g.add(s);
    }
  }
  g.userData.sparkle = [V3(0.12, 1.42, 0.2), V3(-0.18, 1.3, 0.25), V3(0.85, 0.3, 0.2), V3(-0.6, -0.7, 0.2)];
  return g;
}

export function loose(M, o = {}) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(o.cut === 'step' ? stepCut(1.15) : brilliant(1.15), M[o.stone || 'diamond']);
  s.rotation.x = o.tilt ?? 0.42;
  g.add(s);
  g.userData.sparkle = [V3(0.3, 0.45, 0.5), V3(-0.6, 0.2, 0.4), V3(0.8, -0.2, 0.3), V3(0, -0.6, 0.4)];
  return g;
}

function uCurve(w = 1.6, d = 1.9, n = 9) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; pts.push(V3(t * w, 1.25 - d * (1 - t * t) - 0.1 * Math.cos(t * 3), -0.35 * (1 - t * t))); }
  return new THREE.CatmullRomCurve3(pts);
}

export function pearls(M, o = {}) {
  const g = new THREE.Group();
  const c = uCurve(1.7, 2.0);
  const N = o.n || 41;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const r = 0.085 + 0.06 * Math.sin(Math.PI * t);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), M.pearl);
    m.position.copy(c.getPointAt(t));
    g.add(m);
  }
  if (o.pendant !== false) {
    const bottom = c.getPointAt(0.5);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 48, 32), M.pearl);
    drop.scale.set(1, 1.25, 1);
    drop.position.copy(bottom).add(V3(0, -0.5, 0.05));
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 24), M.gold);
    cap.position.copy(bottom).add(V3(0, -0.22, 0.05)); cap.rotation.x = Math.PI;
    g.add(drop, cap);
  }
  g.position.y = 0.35;
  g.userData.sparkle = [V3(-0.6, 0.2, 0.3), V3(0.5, -0.3, 0.3), V3(0.05, -0.75, 0.4)];
  return g;
}

export function chain(M, o = {}) {
  const g = new THREE.Group();
  const c = uCurve(1.6, 2.1, 11);
  const L = c.getLength();
  const step = o.step || 0.075;
  const link = new THREE.TorusGeometry(0.055, 0.017, 12, 36);
  link.scale(1.55, 1, 1);
  const X = V3(1, 0, 0);
  const n = Math.floor(L / step);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const m = new THREE.Mesh(link, M[o.metal || 'gold']);
    m.position.copy(c.getPointAt(t));
    m.quaternion.setFromUnitVectors(X, c.getTangentAt(t).normalize());
    m.rotateX((i % 2) * Math.PI / 2);
    g.add(m);
  }
  if (o.pendant) {
    const b = c.getPointAt(0.5);
    const bail = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 12, 32), M[o.metal || 'gold']);
    bail.position.copy(b).add(V3(0, -0.09, 0));
    const p = o.pendant === 'pearl' ? new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 32), M.pearl) : new THREE.Mesh(brilliant(0.26), M[o.stone || 'diamond']);
    p.position.copy(b).add(V3(0, o.pendant === 'pearl' ? -0.36 : -0.32, 0.02));
    if (o.pendant !== 'pearl') p.rotation.x = 0.4;
    g.add(bail, p);
  }
  g.position.y = 0.35;
  g.userData.sparkle = [V3(0.02, -0.7, 0.35), V3(-0.7, 0.3, 0.3), V3(0.9, 0.5, 0.3)];
  return g;
}

function dialTexture(o) {
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d'); const c = S / 2;
  const grd = x.createRadialGradient(c * 0.8, c * 0.7, 20, c, c, c);
  grd.addColorStop(0, o.dial1 || '#2b3a4a'); grd.addColorStop(1, o.dial2 || '#0c1219');
  x.fillStyle = grd; x.fillRect(0, 0, S, S);
  // sunburst
  x.globalAlpha = 0.07; x.strokeStyle = '#fff';
  for (let i = 0; i < 360; i += 1.5) { const a = i * Math.PI / 180; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.cos(a) * c, c + Math.sin(a) * c); x.lineWidth = i % 3 ? 1 : 2; x.stroke(); }
  x.globalAlpha = 1;
  const ink = o.ink || '#e9cf98';
  x.fillStyle = ink; x.strokeStyle = ink;
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30 - Math.PI / 2; const big = i % 5 === 0;
    x.save(); x.translate(c + Math.cos(a) * c * 0.86, c + Math.sin(a) * c * 0.86); x.rotate(a + Math.PI / 2);
    if (big) x.fillRect(-7, -34, 14, 62); else x.fillRect(-2, -6, 4, 16);
    x.restore();
  }
  x.textAlign = 'center';
  x.font = `500 ${S * 0.042}px ${o.font || 'Georgia, serif'}`;
  x.fillText(o.name || '', c, c * 0.62);
  x.font = `400 ${S * 0.026}px ${o.font || 'Georgia, serif'}`;
  x.globalAlpha = 0.8; x.fillText(o.sub || '', c, c * 0.62 + S * 0.05);
  x.globalAlpha = 0.85; x.font = `400 ${S * 0.022}px ${o.font || 'Georgia, serif'}`; x.fillText(o.sub2 || '', c, c * 1.5);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function watch(M, o = {}) {
  const g = new THREE.Group();
  const metal = M[o.metal || 'gold'];
  const caseM = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.3, 128), metal);
  caseM.rotation.x = Math.PI / 2; g.add(caseM);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.07, 32, 160), metal);
  bezel.position.z = 0.15; g.add(bezel);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.92, 128), new THREE.MeshPhysicalMaterial({ map: dialTexture(o), roughness: 0.35, metalness: 0.2, clearcoat: 0.6 }));
  dial.position.z = 0.152; g.add(dial);
  const handM = M[o.hands || 'gold'];
  const mk = (len, w) => { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.012), handM); b.position.y = len / 2 - 0.06; p.add(b); return p; };
  const hh = mk(0.48, 0.055), mh = mk(0.72, 0.038), sh = mk(0.8, 0.012);
  hh.position.z = 0.17; mh.position.z = 0.18; sh.position.z = 0.19;
  g.add(hh, mh, sh);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 24), handM); pin.rotation.x = Math.PI / 2; pin.position.z = 0.2; g.add(pin);
  const crystal = new THREE.Mesh(new THREE.SphereGeometry(1.6, 64, 32, 0, Math.PI * 2, 0, 0.6), M.glass);
  crystal.rotation.x = Math.PI / 2; crystal.position.z = -1.12; g.add(crystal);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 24), metal);
  crown.rotation.z = Math.PI / 2; crown.position.x = 1.1; g.add(crown);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.18), metal);
    lug.position.set(sx * 0.5, sy * 0.98, -0.02); lug.rotation.z = sx * sy * -0.08; g.add(lug);
  }
  for (const sy of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.6, 0.12), M.leather);
    strap.position.set(0, sy * 1.95, -0.08); strap.rotation.x = sy * 0.18; g.add(strap);
  }
  g.userData.hands = { hh, mh, sh };
  g.userData.sparkle = [V3(-0.55, 0.62, 0.35), V3(0.7, -0.4, 0.3)];
  return g;
}
function setHands(g) {
  const h = g.userData.hands; if (!h) return;
  const d = new Date(); const s = d.getSeconds() + d.getMilliseconds() / 1000; const m = d.getMinutes() + s / 60; const hr = (d.getHours() % 12) + m / 60;
  h.sh.rotation.z = -s * Math.PI / 30; h.mh.rotation.z = -m * Math.PI / 30; h.hh.rotation.z = -hr * Math.PI / 6;
}

export function brooch(M, o = {}) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(stepCut(0.62, 1.3), M[o.stone || 'emerald']);
  c.rotation.x = Math.PI / 2; c.position.z = 0.12; g.add(c);
  const mount = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.045, 16, 120), M.gold);
  mount.scale.set(1, 1.28, 1); g.add(mount);
  const outer = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.05, 16, 160), M.gold);
  outer.scale.set(1, 1.24, 1); g.add(outer);
  const s = brilliant(0.1);
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2;
    const d = new THREE.Mesh(s, M.diamond);
    d.position.set(Math.cos(a) * 0.84, Math.sin(a) * 0.84 * 1.26, 0.06); d.rotation.x = Math.PI / 2;
    g.add(d);
  }
  const bead = new THREE.SphereGeometry(0.022, 12, 8);
  for (let i = 0; i < 90; i++) {
    const a = i / 90 * Math.PI * 2;
    const b = new THREE.Mesh(bead, M.gold); b.position.set(Math.cos(a) * 1.1, Math.sin(a) * 1.1 * 1.24, 0.03); g.add(b);
  }
  const back = new THREE.Mesh(new THREE.CircleGeometry(1.04, 96), M.gold); back.scale.set(1, 1.24, 1); back.position.z = -0.05; g.add(back);
  g.userData.sparkle = [V3(0.2, 0.35, 0.5), V3(-0.7, 0.8, 0.3), V3(0.8, -0.6, 0.3)];
  return g;
}

export function earrings(M, o = {}) {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) {
    const e = new THREE.Group();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 12, 48, Math.PI * 1.3), M[o.metal || 'gold']);
    hook.position.y = 1.05; hook.rotation.z = Math.PI * 0.85; e.add(hook);
    const top = new THREE.Mesh(brilliant(0.13), M.diamond); top.position.y = 0.78; top.rotation.x = Math.PI / 2; e.add(top);
    const dropG = o.stone === 'pearl' ? new THREE.SphereGeometry(0.28, 48, 32) : brilliant(0.34);
    const drop = new THREE.Mesh(dropG, M[o.stone || 'diamond']);
    drop.position.y = 0.25; if (o.stone !== 'pearl') drop.rotation.x = Math.PI / 2; else drop.scale.set(1, 1.2, 1);
    e.add(drop);
    e.position.x = sx * 0.72; e.rotation.y = sx * -0.35; g.add(e);
  }
  g.position.y = -0.3;
  g.userData.sparkle = [V3(-0.7, 0.3, 0.4), V3(0.75, 0.1, 0.4)];
  return g;
}

export const MAKERS = { ring, loose, pearls, chain, watch, brooch, earrings };

// ---------- fabric, petals, shears, combos ----------
let _seed = 7;
const rnd = () => { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; };
function fabricTex(o) {
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  x.fillStyle = o.base || '#1b2333'; x.fillRect(0, 0, S, S);
  if (o.kind === 'pin') {
    x.globalAlpha = 0.07; for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() > 0.5 ? '#fff' : '#000'; x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1); }
    x.globalAlpha = 0.55; x.fillStyle = o.line || '#c9c2b0';
    for (let i = 0; i < S; i += o.gap || 64) for (let y = 0; y < S; y += 6) x.fillRect(i, y, 2, 3);
  } else if (o.kind === 'zari') {
    x.globalAlpha = 0.08; for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() > 0.5 ? '#fff' : '#000'; x.fillRect(rnd() * S, rnd() * S, 2, 1); }
    x.globalAlpha = 1; x.fillStyle = o.line || '#d9a94a';
    for (const by of [S * 0.08, S * 0.84]) {
      x.fillRect(0, by, S, 8); x.fillRect(0, by + 70, S, 8);
      for (let i = 0; i < S; i += 48) { x.beginPath(); x.arc(i + 24, by + 39, 14, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(i, by + 39); x.lineTo(i + 24, by + 18); x.lineTo(i + 48, by + 39); x.lineTo(i + 24, by + 60); x.closePath(); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; }
    }
    for (let yy = S * 0.25; yy < S * 0.78; yy += 96) for (let i = (yy / 96 % 2) * 48; i < S; i += 96) { x.beginPath(); x.arc(i, yy, 6, 0, Math.PI * 2); x.fill(); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.rep || 2, o.rep || 2); t.anisotropy = 8;
  return t;
}
export function silk(M, o = {}) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(o.w || 11, o.h || 7.5, 150, 104);
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(o.color ?? 0xf4ede3), roughness: o.rough ?? 0.42, metalness: 0,
    sheen: o.sheenAmt ?? 1, sheenRoughness: o.sheenRough ?? 0.28, sheenColor: new THREE.Color(o.sheen ?? 0xffffff),
    clearcoat: o.clear ?? 0.15, clearcoatRoughness: 0.4, side: THREE.DoubleSide, envMapIntensity: o.env ?? 0.9
  });
  if (o.tex) { mat.map = fabricTex(o.tex); mat.color.set(0xffffff); }
  const m = new THREE.Mesh(geo, mat);
  m.userData.base = Float32Array.from(geo.attributes.position.array); m.userData.amp = o.amp ?? 1; m.userData.sp = o.speed ?? 1;
  m.rotation.x = o.tiltX ?? -0.45;
  g.add(m); g.userData.silk = m;
  g.userData.tick = (t) => waveSilk(m, t);
  waveSilk(m, o.t0 ?? 3);
  g.userData.sparkle = [];
  return g;
}
function waveSilk(m, t) {
  t *= m.userData.sp;
  const p = m.geometry.attributes.position, b = m.userData.base, A = m.userData.amp;
  for (let i = 0; i < p.count; i++) {
    const x = b[i * 3], y = b[i * 3 + 1];
    const z = A * (0.42 * Math.sin(x * 0.75 + t * 0.42 + Math.sin(y * 0.5 + t * 0.2)) * Math.cos(y * 0.55 - t * 0.3)
      + 0.16 * Math.sin(x * 1.3 + y * 0.9 + t * 0.7)
      + 0.55 * Math.exp(-((x - 0.8) ** 2) * 0.6) * Math.sin(y * 1.6 + t * 0.35)
      + 0.3 * Math.exp(-((x + 2.6) ** 2) * 0.5) * Math.sin(y * 2.1 - t * 0.28));
    p.setZ(i, z);
  }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
}
function petalGeo() {
  const s = new THREE.Shape(); s.moveTo(0, 0);
  s.bezierCurveTo(0.24, 0.06, 0.28, 0.4, 0.02, 0.52); s.bezierCurveTo(-0.26, 0.42, -0.24, 0.06, 0, 0);
  const g = new THREE.ShapeGeometry(s, 18); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 1.4 * x * x + 0.35 * (y - 0.25) ** 2); }
  g.translate(0, -0.26, 0); g.computeVertexNormals(); return g;
}
export function petals(M, o = {}) {
  _seed = o.seed || 11;
  const g = new THREE.Group(); const geo = petalGeo();
  const cols = o.colors || [0xf7c3cd, 0xf2a2b4, 0xfde4e8, 0xe98aa2];
  const mats = cols.map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.45, side: THREE.DoubleSide, envMapIntensity: 0.8 }));
  const leaf = new THREE.MeshPhysicalMaterial({ color: o.leaf || 0x5d8a5a, roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color(0xd6f0c8), side: THREE.DoubleSide });
  const list = [];
  const N = o.n || 90, B = o.box || [9, 7, 4];
  for (let i = 0; i < N; i++) {
    const isLeaf = o.leaves && i % 9 === 0;
    const m = new THREE.Mesh(geo, isLeaf ? leaf : mats[i % mats.length]);
    m.position.set((rnd() - 0.5) * B[0], (rnd() - 0.5) * B[1], (rnd() - 0.65) * B[2]);
    m.rotation.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3);
    m.scale.setScalar((0.6 + rnd() * 0.8) * (isLeaf ? 1.3 : 1) * (o.size || 1));
    if (isLeaf) m.scale.x *= 0.55;
    m.userData.v = 0.12 + rnd() * 0.25; m.userData.r = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]; m.userData.ph = rnd() * 6.3;
    g.add(m); list.push(m);
  }
  const H = B[1] / 2 + 0.5;
  g.userData.tick = (t, dt) => {
    if (!dt) return;
    for (const m of list) {
      m.position.y -= m.userData.v * dt; m.position.x += Math.sin(t * 0.6 + m.userData.ph) * 0.12 * dt;
      m.rotation.x += m.userData.r[0] * dt; m.rotation.y += m.userData.r[1] * dt; m.rotation.z += m.userData.r[2] * dt * 0.5;
      if (m.position.y < -H) m.position.y = H;
    }
  };
  g.userData.sparkle = [];
  return g;
}
export function shears(M, o = {}) {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.moveTo(0, 0.1); s.lineTo(3.1, 0.035); s.quadraticCurveTo(3.25, 0, 3.1, -0.03); s.lineTo(0.2, -0.2); s.quadraticCurveTo(-0.1, -0.12, 0, 0.1);
  const bg = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  const metal = M[o.metal || 'steel'], hm = M[o.handle || 'gold'];
  for (const sg of [-1, 1]) {
    const b = new THREE.Group();
    const blade = new THREE.Mesh(bg, metal); blade.position.z = sg * 0.03; b.add(blade);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.9, 16), hm); arm.rotation.z = Math.PI / 2 + sg * 0.5; arm.position.set(-0.38, sg * 0.2, 0); b.add(arm);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 18, 64), hm); ring.scale.set(1.35, 1, 1); ring.position.set(-1.05, sg * 0.55, 0); b.add(ring);
    b.rotation.z = sg * 0.16; g.add(b);
  }
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 24), hm); screw.rotation.x = Math.PI / 2; g.add(screw);
  g.position.x = -0.9;
  g.userData.sparkle = [V3(2.2, 0.1, 0.2), V3(-1, 0.9, 0.2)];
  return g;
}
export function combo(M, o = {}) {
  const g = new THREE.Group(); const ticks = []; const sp = [];
  for (const it of o.items || []) {
    const c = MAKERS[it.kind](M, it.opts || {});
    if (it.pos) c.position.set(...it.pos); if (it.rot) c.rotation.set(...it.rot); if (it.scale) c.scale.setScalar(it.scale);
    if (c.userData.tick) ticks.push(c.userData.tick);
    g.add(c);
  }
  g.userData.tick = (t, dt) => ticks.forEach(f => f(t, dt));
  g.userData.sparkle = sp;
  return g;
}
Object.assign(MAKERS, { silk, petals, shears, combo });


// ---------- sparkle sprite ----------
function starTex() {
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); const c = S / 2;
  const g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,250,235,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,255,255,.9)';
  x.beginPath(); x.moveTo(c, 0); x.lineTo(c + 3, c); x.lineTo(c, S); x.lineTo(c - 3, c); x.fill();
  x.beginPath(); x.moveTo(0, c); x.lineTo(c, c - 3); x.lineTo(S, c); x.lineTo(c, c + 3); x.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function shadowTex() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S); return new THREE.CanvasTexture(cv);
}

function stage(renderer, cfg) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.03).texture;
  const key = new THREE.DirectionalLight(cfg.key || 0xfff1dc, 2.2); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(cfg.rim || 0xbfd7ff, 1.4); rim.position.set(-5, 2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));
  return scene;
}
function addSparkles(obj, tex, scale = 0.5) {
  const list = [];
  for (const [i, p] of (obj.userData.sparkle || []).entries()) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 }));
    s.position.copy(p); s.scale.setScalar(scale); s.userData.ph = i * 1.7; obj.add(s); list.push(s);
  }
  return list;
}

// ---------- public: hero ----------
export function hero(canvas, cfg) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('nogl'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = cfg.exposure || 1.05;
  const scene = stage(renderer, cfg);
  const M = mats(cfg.mats || {});
  const obj = MAKERS[cfg.kind](M, cfg.opts || {});
  const pivot = new THREE.Group(); pivot.add(obj); scene.add(pivot);
  obj.scale.setScalar(cfg.scale || 1);
  if (cfg.shadow !== false) {
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: cfg.shadowOpacity ?? 0.5 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = cfg.floor ?? -1.75; scene.add(sh);
  }
  const sp = addSparkles(obj, starTex(), cfg.sparkSize || 0.55);
  const cam = new THREE.PerspectiveCamera(cfg.fov || 28, 1, 0.1, 100);
  const base = V3(...(cfg.cam || [0, 0.2, 7.5]));
  const look = V3(...(cfg.look || [0, 0.1, 0]));
  const off = V2(...(cfg.offset || [0, 0]));
  let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0, vis = true, scrollY = 0;
  function size() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); cam.aspect = W / H;
    const narrow = W < 720;
    cam.setViewOffset(W, H, narrow ? 0 : -off.x * W, narrow ? H * 0.1 : -off.y * H, W, H);
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(canvas); size();
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('scroll', () => { scrollY = scrollY = window.scrollY; }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  let first = true;
  renderer.setAnimationLoop(() => {
    if (!vis && !first) return;
    const t = clock.getElapsedTime();
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    const spin = reduce ? 0 : t * (cfg.spin ?? 0.25);
    pivot.rotation.y = (cfg.yaw || 0) + (cfg.swing ? Math.sin(t * 0.35) * cfg.swing : spin) + mx * 0.5;
    pivot.rotation.x = (cfg.pitch || 0) + my * 0.25 + (reduce ? 0 : Math.sin(t * 0.6) * 0.03);
    pivot.position.y = reduce ? 0 : Math.sin(t * 0.8) * 0.06;
    const k = Math.min(1, scrollY / (H || 1));
    cam.position.copy(base).add(V3(mx * 0.4, -my * 0.3 + k * 0.6, k * 1.6));
    cam.lookAt(look);
    const dt = Math.min(0.05, t - (obj.userData._lt ?? t)); obj.userData._lt = t;
    if (obj.userData.tick && !reduce) obj.userData.tick(t, dt);
    setHands(obj);
    for (const s of sp) s.material.opacity = Math.max(0, Math.sin(t * 1.6 + s.userData.ph)) ** 6 * 0.95;
    renderer.render(scene, cam);
    if (first) { first = false; canvas.classList.add('on'); document.dispatchEvent(new Event('glready')); }
  });
  return renderer;
}

// ---------- public: stills for the editorial panels ----------
export function stills(list, cfg = {}) {
  if (!list.length) return;
  let r;
  const cv = document.createElement('canvas');
  try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); }
  catch (e) { return; }
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = cfg.exposure || 1.05;
  r.setPixelRatio(1);
  const scene = stage(r, cfg);
  const M = mats(cfg.mats || {});
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const tex = starTex();
  const queue = [...list];
  const step = () => {
    const it = queue.shift(); if (!it) { r.dispose(); return; }
    const [w, h] = it.size || [900, 1100];
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const obj = MAKERS[it.kind](M, it.opts || {});
    obj.scale.setScalar(it.scale || 1);
    obj.rotation.set(...(it.rot || [0.1, -0.5, 0]));
    const sp = addSparkles(obj, tex, 0.6); sp.forEach((s, i) => s.material.opacity = i % 2 ? 0.55 : 0.95);
    if (obj.userData.tick) obj.userData.tick(it.t || 3, 0);
    setHands(obj);
    scene.add(obj);
    cam.position.set(...(it.cam || [0, 0.3, 7])); cam.lookAt(...(it.look || [0, 0, 0]));
    r.render(scene, cam);
    const url = cv.toDataURL('image/png');
    scene.remove(obj);
    obj.traverse(m => { if (m.geometry) m.geometry.dispose(); });
    for (const img of document.querySelectorAll(`img[data-still="${it.id}"]`)) { img.src = url; img.classList.add('on'); }
    setTimeout(step, 30);
  };
  step();
}
