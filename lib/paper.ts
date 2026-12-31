import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const EDGES = ["top", "right", "bottom", "left"] as const;
export type Edge = (typeof EDGES)[number];
export type Levels = Record<Edge, number>;
export interface Box { x: number; y: number; w: number; h: number }
export interface Plan { s: number; pad: Box; edge: Record<Edge, Box>; corner: Box[]; mac: Box; screen: Box; words: Box; aside: Box | null; tall: boolean; unit: number; keys: Box; rows: number }

type P = [number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = (x: number) => 1 - Math.pow(1 - clamp(x), 4);

/**
 * Where everything lies, in CSS pixels, so that the page's own words and controls line up with the paper.
 * A row and a half of keys, then a large trackpad with the Mac in its middle. On a small screen the words go on top.
 */
export function plan(W: number, H: number): Plan {
  // Whole pixels, so that what is printed on the paper stays sharp.
  const whole = Math.round, tall = W < 960 || W / H < 1.05, s = tall ? clamp(W / 560, 0.62, 1.25) : clamp(Math.min(W / 1440, H / 900), 0.58, 1.7);
  const m = tall ? 10 : whole(28 * s), foot = tall ? 12 : m, ww = Math.min(W - 40, 560), unit = tall ? Math.min((W - 20) / 6.8, H * 0.085) : W / 14.9, rows = 2;
  const under = whole(tall ? Math.min(0.14 * ww, 72) * 2.05 + 222 + rows * unit : Math.min(1.57 * unit, H * 0.24)), y = under + whole(tall ? unit * 0.24 : 30 * s);
  const pad = { x: m, y, w: W - 2 * m, h: H - foot - y };
  const t = whole(tall ? Math.max(44, 58 * s) : Math.max(46, 70 * s)), g = whole(tall ? 6 : 12 * s), q = whole(tall ? 5 : 10 * s), c = t + whole(tall ? 6 : 18 * s);
  const [l, r, u, d] = [pad.x + g, pad.x + pad.w - g, pad.y + g, pad.y + pad.h - g];
  const edge = {
    top: { x: l + c + q, y: u, w: r - l - 2 * (c + q), h: t }, bottom: { x: l + c + q, y: d - t, w: r - l - 2 * (c + q), h: t },
    left: { x: l, y: u + c + q, w: t, h: d - u - 2 * (c + q) }, right: { x: r - t, y: u + c + q, w: t, h: d - u - 2 * (c + q) },
  };
  const corner = [[l, u], [r - c, u], [l, d - c], [r - c, d - c]].map(([x, y]) => ({ x, y, w: c, h: c }));
  const inner = { x: l + t, y: u + t, w: r - l - 2 * t, h: d - u - 2 * t };
  const mw = Math.min(inner.w * (tall ? 0.84 : 0.43), (inner.h - (tall ? 22 : 56 * s)) / 0.745), mh = mw * 0.7, f = mw * 0.042;
  const mac = { x: W / 2 - mw / 2, y: inner.y + (inner.h - mw * 0.745) / 2, w: mw, h: mh };
  const edgeGap = 40 * s, col = mac.x - mw * 0.055 - inner.x - edgeGap - 30 * s, words = tall ? { x: (W - ww) / 2, y: 0, w: ww, h: under - rows * unit - unit * 0.15 } : { x: inner.x + edgeGap, y: inner.y, w: col, h: inner.h };
  const aside = tall ? null : { ...words, x: mac.x + mw * 1.055 + 38 * s };
  return { s, pad, edge, corner, mac, screen: { x: mac.x + f, y: mac.y + f, w: mac.w - 2 * f, h: mac.h - 2 * f }, words, aside, tall, unit, rows, keys: { x: W / 2 - 7.25 * unit + unit * 0.05, y: under + unit * 0.1 - rows * unit, w: 14.5 * unit, h: rows * unit } };
}

const circle = (x: number, y: number, r: number, n = 72): P[] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((6.28319 * i) / n), y + r * Math.sin((6.28319 * i) / n)]);
function round(x: number, y: number, w: number, h: number, r: number, n = 9): P[] {
  r = Math.min(r, w / 2, h / 2);
  return ([[x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180], [x + w - r, y + r, 270]] as const).flatMap(([cx, cy, a]) => Array.from({ length: n + 1 }, (_, i) => { const q = ((a + (90 * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(q), cy + r * Math.sin(q)] as P; }));
}
function finger(a: P, b: P, r0: number, r1: number, n = 18): P[] {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), arc = (c: P, r: number, from: number) => Array.from({ length: n + 1 }, (_, i) => { const q = t + from + (Math.PI * i) / n; return [c[0] + r * Math.cos(q), c[1] + r * Math.sin(q)] as P; });
  return [...arc(a, r0, Math.PI / 2), ...arc(b, r1, -Math.PI / 2)];
}

/** A Mac keyboard, from the lowest row up. A key is a width, what is printed on it, and for some a symbol. */
type Key = [number, string, string?];
const even = (row: string): Key[] => row.split(" ").map((k) => [1, k]);
const KEYS: Key[][] = [
  [[1, "fn", "globe"], [1, "control", "control"], [1, "option", "option"], [1.25, "command", "command"], [5, ""], [1.25, "command", "command"], [1, "option", "option"], [1, "", "left"], [1, "", "updown"], [1, "", "right"]],
  [[2.25, "shift"], ...even("Z X C V B N M <, >. ?/"), [2.25, "shift"]],
  [[1.75, "caps lock"], ...even("A S D F G H J K L :; \"'"), [1.75, "return"]],
  [[1.5, "tab"], ...even("Q W E R T Y U I O P {[ }] |\\")],
  [...even("~` !1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- +="), [1.5, "delete"]],
  [[1.5, "esc"], ...even("F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12"), [1, ""]],
];
/** Symbols are drawn, as many fonts lack them. Those for the edges and corners are Lucide's. */
const GLYPH: Record<string, string> = {
  globe: "M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20", control: "m5 14 7-7 7 7", option: "M3 4h6l6 16h6M14 4h7",
  command: "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3", left: "M17 5v14L6 12z", right: "M7 5v14l11-7z", up: "M5 17h14L12 6z", down: "M5 7h14l-7 11z",
  apps: "M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zM15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zM15 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z",
  volume: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6M19.364 18.364a9 9 0 0 0 0-12.728",
  skip: "M12 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 12 18zM2 6a2 2 0 0 1 3.414-1.414l6 6a2 2 0 0 1 0 2.828l-6 6A2 2 0 0 1 2 18z",
  sun: "M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41",
  notes: "M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4M2 6h4M2 10h4M2 14h4M2 18h4M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z",
  mute: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zM16.5 14.5l5-5M16.5 9.5l5 5",
  camera: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4zM9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  lock: "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4",
};
const LABEL: Record<Edge, [string, string]> = { top: ["apps", "Open an app"], right: ["volume", "Volume"], bottom: ["skip", "Skip video"], left: ["sun", "Brightness"] };

/** The fibres of the paper. */
function fibre() {
  const n = 256, d = new Uint8Array(n * n * 4); let v = 9;
  const rnd = () => (v = (v * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n * n; i++) { const g = 118 + rnd() * 20; d.set([g, g, g, 255], i * 4); }
  for (let k = 0; k < 900; k++) { let x = rnd() * n, y = rnd() * n; const a = rnd() * 6.3, g = 96 + rnd() * 70; for (let j = 0; j < 12; j++) { x += Math.cos(a); y += Math.sin(a); d.fill(g, ((Math.floor(y + n) % n) * n + (Math.floor(x + n) % n)) * 4, ((Math.floor(y + n) % n) * n + (Math.floor(x + n) % n)) * 4 + 3); } }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 260, 1 / 260); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

/** Graphite paper throughout. The one colour, copper, marks the edge in use. */
const INK = "#3b3c41", IDLE = new THREE.Color("#46474d"), ACCENT = new THREE.Color("#c08457");
const NIGHT = ["#3d4149", "#474c55", "#525862"].map((c) => new THREE.Color(c)), LATE = ["#24262b", "#2b2d33", "#33363d"].map((c) => new THREE.Color(c)), DAWN = ["#5a606b", "#666d78", "#737a86"].map((c) => new THREE.Color(c));

export function mountPaper(canvas: HTMLCanvasElement, on: { plan: (p: Plan) => void; ready: () => void; settled: () => void }) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 4000), grain = fibre();
  camera.position.z = 2000;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf4f5f7, 1.8));
  // One lamp, up and to the left. Several rays from it give a shadow a soft edge that widens with height.
  const rays = [[-0.62, 0.8], [-0.44, 0.92], [-0.8, 0.66], [-0.5, 0.7], [-0.72, 0.98], [-0.62, 0.62], [-0.56, 1.04]].map(([x, y]) => { const l = new THREE.DirectionalLight(0xfff4e6, 0.27); l.castShadow = true; l.shadow.radius = 5; l.shadow.bias = -0.0006; l.userData = { x, y }; scene.add(l, l.target); return l; });

  let W = 0, H = 0, L = plan(1440, 900), frame = 0, then = 0, clock = calm ? 99 : 0, alive = true, dead: THREE.BufferGeometry[] = [];
  const level: Levels = { top: 0.1, right: 0.55, bottom: 0.3, left: 1 }, seen: Levels = { ...level };
  let edge: Edge = "right", held: Edge = "right", reach = 0, press = 0, sea = 0, ended = calm;
  const root = new THREE.Group(); scene.add(root);
  type Part = { o: THREE.Object3D; at: number; from: P; pop?: boolean };
  let strips = {} as Record<Edge, THREE.MeshLambertMaterial>; const warm: Levels = { top: 0, right: 0, bottom: 0, left: 0 };
  let parts: Part[] = [], hand = new THREE.Group(), film: { sun: THREE.Object3D; boat: THREE.Object3D; waves: THREE.Mesh[]; sky: THREE.MeshLambertMaterial[]; all: THREE.MeshLambertMaterial[]; base: THREE.Color[] } | null = null;

  const paper = (color: string) => new THREE.MeshLambertMaterial({ color, bumpMap: grain, bumpScale: 0.9 });
  const solid = (pts: P[], thick: number, hole?: P[]) => {
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, -y)));
    if (hole) shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, -y))));
    const g = new THREE.ExtrudeGeometry(shape, { depth: thick * L.s, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 1, curveSegments: 1 });
    dead.push(g); return g;
  };
  const sheet = (into: THREE.Object3D, pts: P[], z: number, color: string | THREE.MeshLambertMaterial, thick = 5, hole?: P[]) => {
    const g = solid(pts, thick, hole);
    const o = new THREE.Mesh(g, typeof color === "string" ? paper(color) : color);
    o.position.z = z * L.s; o.castShadow = o.receiveShadow = true; into.add(o);
    return o;
  };
  const group = (at: number, from: P, pop = false) => { const o = new THREE.Group(); root.add(o); parts.push({ o, at, from, pop }); return o; };

  const wavePts = (b: Box, y: number, amp: number, len: number, shift: number): P[] => {
    const n = 90, p: P[] = Array.from({ length: n + 1 }, (_, i) => { const x = b.x - 4 + ((b.w + 8) * i) / n; return [x, y - amp * Math.pow(Math.abs(Math.sin((Math.PI * (x + shift)) / len)), 0.75)] as P; });
    return [...p, [b.x + b.w + 4, b.y + b.h + 4], [b.x - 4, b.y + b.h + 4]];
  };

  /** Prints on the paper itself, not on the page above it, so that the hand and its shadow pass over the words. */
  type Pen = CanvasRenderingContext2D;
  let inks: THREE.CanvasTexture[] = [], labels = {} as Record<Edge, THREE.MeshLambertMaterial>;
  const print = (into: THREE.Object3D, b: Box, z: number, write: (q: Pen) => void) => {
    const dpr = renderer.getPixelRatio(), c = document.createElement("canvas"), q = c.getContext("2d")!; c.width = Math.ceil(b.w * dpr); c.height = Math.ceil(b.h * dpr);
    const go = () => { q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, b.w, b.h); q.fillStyle = q.strokeStyle = "#ebe7e0"; q.lineCap = q.lineJoin = "round"; write(q); };
    go(); const t = new THREE.CanvasTexture(c); inks.push(t); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const g = new THREE.PlaneGeometry(c.width / dpr, c.height / dpr), m = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false }); dead.push(g);
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.position.set(b.x + c.width / dpr / 2, -b.y - c.height / dpr / 2, z); into.add(o);
    document.fonts.load("500 13px Rubik").then(() => { if (alive && inks.includes(t)) { go(); t.needsUpdate = true; wake(); } }).catch(() => {});
    return m;
  };
  const sign = (q: Pen, name: string, x: number, y: number, size: number, line = 2.2) => { q.save(); q.translate(x, y); q.scale(size / 24, size / 24); q.lineWidth = line; const path = new Path2D(GLYPH[name]); if (["left", "right", "up", "down"].includes(name)) q.fill(path); else q.stroke(path); q.restore(); };
  const font = (q: Pen, size: number, weight = 500) => { q.font = `${weight} ${size}px Rubik, system-ui, sans-serif`; };

  /** What is printed on one key. */
  const legend = (q: Pen, b: Box, text: string, symbol?: string) => {
    const h = L.unit * 0.9, pad = h * 0.13, right = b.x + b.w / 2 > W / 2, mid = b.x + b.w / 2; q.textBaseline = "alphabetic"; q.textAlign = "center";
    if (symbol && !text) { const z = Math.max(8, h * 0.16); return sign(q, symbol, mid - z / 2, b.y + (b.h - z) / 2, z); }
    if (symbol) {
      if (h < 58) { const z = h * 0.36; return sign(q, symbol, mid - z / 2, b.y + (b.h - z) / 2, z); }
      const z = h * 0.2, x = right ? b.x + pad : b.x + b.w - pad; sign(q, symbol, right ? x : x - z, b.y + pad, z); font(q, h * 0.165); q.textAlign = right ? "left" : "right"; return q.fillText(text, x, b.y + b.h - pad);
    }
    if (/^F\d/.test(text)) { font(q, h * 0.17); return q.fillText(text, mid, b.y + b.h - pad); }
    if (text.length > 2) { font(q, Math.max(9, h * 0.165)); q.textAlign = right ? "right" : "left"; return q.fillText(text, right ? b.x + b.w - pad : b.x + pad, b.y + b.h - pad); }
    if (text.length === 2) { font(q, h * 0.25); q.fillText(text[0], mid, b.y + h * 0.38); return q.fillText(text[1], mid, b.y + h * 0.78); }
    font(q, h * 0.32); q.fillText(text, mid, b.y + h * 0.61);
  };

  const build = () => {
    root.clear(); dead.forEach((g) => g.dispose()); inks.forEach((t) => t.dispose()); dead = []; inks = []; parts = []; labels = {} as typeof labels;
    const { s, pad, mac } = L;
    sheet(root, [[-200, -200], [W + 200, -200], [W + 200, H + 200], [-200, H + 200]], 0, "#2a2b2f");
    // The keyboard, cut as one piece so that it costs little to draw.
    const { unit, keys: kb } = L, gap = unit * 0.1, board = L.tall ? group(0.05, [0, 0], true) : group(0.05, [0, -kb.h * 0.5]), blocks: THREE.BufferGeometry[] = [], marks: [Box, string, string?][] = [];
    sheet(board, round(kb.x - gap * 1.6, kb.y - gap * 1.6, kb.w + gap * 2.2, kb.h + gap * 2.2, 18 * s), 10, "#212226");
    const cap = (b: Box, text: string, symbol?: string) => { if (b.x > W || b.x + b.w < 0 || b.y + b.h < 0) return; blocks.push(solid(round(b.x, b.y, b.w, b.h, unit * 0.13), 9)); if (text || symbol) marks.push([b, text, symbol]); };
    KEYS.slice(0, L.rows).forEach((row, i) => {
      let x = kb.x; const y = kb.y + kb.h - (i + 1) * unit, h = unit - gap, half = (h - gap * 0.6) / 2;
      for (const [w, text, symbol] of row) {
        const b = { x, y, w: w * unit - gap, h };
        if (symbol === "updown") { cap({ ...b, h: half }, "", "up"); cap({ ...b, y: y + h - half, h: half }, "", "down"); }
        else if (symbol === "left" || symbol === "right") cap({ ...b, y: y + h - half, h: half }, "", symbol);
        else cap(b, text, symbol);
        x += w * unit;
      }
    });
    if (blocks.length) { const all = mergeGeometries(blocks); dead.push(all); const o = new THREE.Mesh(all, paper(INK)); o.position.z = 26 * s; o.castShadow = o.receiveShadow = true; board.add(o); }
    const seenTop = Math.max(0, kb.y);
    print(board, { x: 0, y: seenTop, w: W, h: kb.y + kb.h - seenTop }, 35 * s + 3, (q) => { q.globalAlpha = 0.86; q.translate(0, -seenTop); marks.forEach(([b, text, symbol]) => legend(q, b, text, symbol)); q.globalAlpha = 1; });
    const p = group(0.18, [0, 0], true);
    sheet(p, round(pad.x, pad.y, pad.w, pad.h, 24 * s + L.edge.left.x - pad.x), 14, "#212226"); sheet(p, round(pad.x + 7 * s, pad.y + 7 * s, pad.w - 14 * s, pad.h - 14 * s, 17 * s + L.edge.left.x - pad.x), 22, "#36373c");
    strips = {} as typeof strips;
    const from: Record<Edge, P> = { top: [0, -260], right: [260, 0], bottom: [0, 260], left: [-260, 0] };
    EDGES.forEach((e, i) => {
      const b = L.edge[e], o = group(0.62 + i * 0.11, from[e]); strips[e] = paper("#46474d"); sheet(o, round(b.x, b.y, b.w, b.h, 20 * s), 44, strips[e], 7);
      labels[e] = print(o, b, 51 * s + 3, (q) => {
        const up = b.h > b.w, [long, wide] = up ? [b.h, b.w] : [b.w, b.h], size = clamp(wide * 0.42, 19, 34), type = clamp(wide * 0.31, 14, 24), at = Math.max(13, wide * 0.3); font(q, type, 600); q.textBaseline = "middle"; q.textAlign = "left";
        sign(q, LABEL[e][0], up ? (wide - size) / 2 : at, up ? at : (wide - size) / 2, size, 2.4);
        if (at * 1.6 + size + type * 0.6 + q.measureText(LABEL[e][1]).width > long) return;
        const x = at + size + type * 0.6; if (up) { q.translate(wide / 2, x); q.rotate(Math.PI / 2); q.fillText(LABEL[e][1], 0, 0); } else q.fillText(LABEL[e][1], x, wide / 2 + 1);
      });
    });
    L.corner.forEach((b, i) => { const o = group(0.95 + i * 0.05, [0, 0], true), z = clamp(b.w * 0.34, 18, 34); sheet(o, round(b.x, b.y, b.w, b.h, 23 * s), 34, "#404147"); print(o, b, 39 * s + 3, (q) => sign(q, ["notes", "mute", "camera", "lock"][i], (b.w - z) / 2, (b.h - z) / 2, z)); });

    // The Mac, and the film it plays.
    const g = group(1.15, [0, 0], true), view = L.screen, bend = mac.w * 0.05, cut = (q: P[]): P[] => q.map(([a, b]) => [clamp(a, view.x - 5, view.x + view.w + 5), clamp(b, view.y - 5, view.y + view.h + 5)]);
    sheet(g, round(mac.x, mac.y, mac.w, mac.h, bend), 62, INK, 8);
    const sky = NIGHT.map((c) => paper(`#${c.getHexString()}`)), sun = new THREE.Group(), boat = new THREE.Group(), u = view.w / 468, cx = view.x + view.w * 0.62, cy = view.y + view.h * 0.5;
    sheet(g, cut(round(view.x - 5, view.y - 5, view.w + 10, view.h + 10, 4)), 72, sky[0]);
    sheet(g, cut(circle(cx, cy, 236 * u)), 79, sky[1]); sheet(g, cut(circle(cx, cy, 152 * u)), 86, sky[2]);
    g.add(sun); sheet(sun, circle(0, 0, 46 * u), 94, "#e6dccb");
    const tones = ["#343840", "#2c2f36", "#24272d"], waves = tones.map((c, i) => sheet(g, wavePts(view, view.y + view.h * (0.66 + i * 0.12), 6 * u, (118 + i * 30) * u, i * 23), 102 + i * 14, c));
    sheet(g, round(mac.x, mac.y, mac.w, mac.h, bend), 146, INK, 7, round(view.x, view.y, view.w, view.h, bend * 0.45).reverse());
    const o = mac.w * 0.055, lip = mac.w * 0.045; sheet(g, [[mac.x - o, mac.y + mac.h], [mac.x + mac.w + o, mac.y + mac.h], [mac.x + mac.w + o * 0.75, mac.y + mac.h + lip], [mac.x - o * 0.75, mac.y + mac.h + lip]], 90, "#4a4b51", 9);
    // A small dark sailboat, so skipping the video visibly moves something.
    g.add(boat); const bs = 0.68 * u, sail = (pts: P[], c: string) => sheet(boat, pts.map(([a, b]) => [a * bs, b * bs] as P), 109, c);
    sail([[-44, -15], [44, -15], [29, 17], [-29, 17]], "#17181b"); sail([[3, -22], [3, -94], [44, -22]], "#25272c"); sail([[-3, -22], [-3, -78], [-35, -22]], "#1f2125");
    const all: THREE.MeshLambertMaterial[] = [...sky]; for (const n of [sun, boat, ...waves]) n.traverse((q) => { if (q instanceof THREE.Mesh) all.push(q.material); });
    film = { sun, boat, waves, sky, all, base: all.map((m) => m.color.clone()) }; film.sun.userData = { x: cx, y: cy, u, view };

    // The hand, drawn from its fingertip.
    hand = new THREE.Group(); root.add(hand);
    const k = 90 * Math.max(s, 0.66), h = (a: P, b: P, r0: number, r1: number, z: number, c: string, t = 9) => sheet(hand, finger([a[0] * k, -a[1] * k], [b[0] * k, -b[1] * k], r0 * k, r1 * k), z, c, t);
    h([4.6, -9.5], [1.29, -3.35], 1.6, 1.12, 200, "#55565d"); h([1.84, -4.45], [1.09, -2.85], 0.86, 0.82, 212, "#b9b3aa");
    h([1.49, -2.45], [1.24, -1.6], 0.38, 0.38, 226, "#a39d94"); h([1.99, -2.65], [1.89, -1.9], 0.36, 0.36, 220, "#a39d94"); h([0.69, -3.5], [-0.11, -2.6], 0.36, 0.29, 219, "#a39d94");
    h([0.94, -2.7], [0, 0], 0.42, 0.34, 232, "#b9b3aa"); h([0.03, -0.13], [-0.03, -0.03], 0.19, 0.19, 243, "#d2ccc3", 3);
  };

  const spot = (e: Edge, v: number): P => { const b = L.edge[e], r = 26 * L.s; return e === "left" || e === "right" ? [b.x + b.w / 2, b.y + b.h - r - (b.h - 2 * r) * v] : [b.x + r + (b.w - 2 * r) * v, b.y + b.h / 2]; };
  const tint = new THREE.Color();
  const draw = (t: number) => {
    frame = 0; const dt = Math.min((t - then) / 1000, 0.05); then = t; clock += dt; let busy = false;
    const near = (a: number, b: number, rate: number) => { if (calm || Math.abs(a - b) < 0.0008) return b; busy = true; return a + (b - a) * (1 - Math.exp(-dt * rate)); };
    for (const q of parts) {
      const k = (clock - q.at) / 0.75, e = out(k); if (k < 1) busy = true;
      q.o.visible = k > 0; q.o.position.set(q.from[0] * (1 - e), -q.from[1] * (1 - e), 0);
      if (q.pop) { const b = q.o.userData as { x?: number; y?: number }; if (b.x === undefined) { const c = new THREE.Box3().setFromObject(q.o); b.x = (c.min.x + c.max.x) / 2; b.y = c.min.y; } const z = 0.72 + 0.28 * e; q.o.scale.set(z, z, 1); q.o.position.set(b.x! * (1 - z), (b.y! - 60) * (1 - z), 0); }
    }
    for (const e of EDGES) { seen[e] = near(seen[e], level[e], 14); warm[e] = near(warm[e], edge === e && clock > 1.75 ? 1 : 0, 10); strips[e].color.lerpColors(IDLE, ACCENT, warm[e]); labels[e].opacity = 1 - warm[e]; }
    // The hand draws back before it comes in at another edge.
    const here = clock > 1.75;
    if (!here) busy = true;
    reach = near(reach, here && held === edge ? 1 : 0, 11); if (held !== edge && reach < 0.06) held = edge;
    press = near(press, 0, 9);
    // It comes in from outside the trackpad, so that it stays off the words and the Mac.
    const [hx, hy] = spot(held, seen[held]), away = (1 - reach) * 620 * Math.max(L.s, 0.7), flip = held === "left" ? -1 : 1, over = held === "top" && !L.tall ? -1 : 1;
    const turn = held === "top" && L.tall ? 1.15 : 0, cos = Math.cos(turn), sin = Math.sin(turn);
    hand.scale.set(flip, over, 1); hand.rotation.z = turn; hand.position.set(hx + flip * away * (0.42 * cos + sin), -hy + over * away * (0.42 * sin - cos), (18 - press * 14) * L.s); hand.visible = reach > 0.02;
    if (film) {
      const { view, u, x, y } = film.sun.userData as { view: Box; u: number; x: number; y: number }, at = seen.bottom, loud = 0.25 + seen.right * 1.35, rise = Math.sin(Math.PI * clamp(at * 0.92 + 0.04));
      film.sun.position.set(x + (at - 0.5) * view.w * 0.55, -(y + (0.36 - rise * 0.5) * view.h), 0);
      if (!calm && sea > 0.001) { film.sun.userData.t = (film.sun.userData.t ?? 0) + dt * sea; busy = true; } sea = near(sea, 0, 0.7);
      const time = film.sun.userData.t ?? 0;
      film.waves.forEach((w, i) => { const base = view.y + view.h; w.scale.y = 0.84 + 0.2 * loud; w.position.y = -(base * (1 - w.scale.y)); w.position.x = Math.sin(time * (1.5 + i * 0.4) + i * 2 + at * 5) * 3.6 * u * loud; });
      film.boat.position.set(view.x + view.w * (0.16 + at * 0.68), -(view.y + view.h * 0.665 - seen.right * 3 * u + Math.sin(time * 1.6 + at * 22) * 2 * u * loud), 0); film.boat.rotation.z = Math.sin(time * 1.3 + at * 17) * 0.045 * loud;
      const light = 0.2 + 0.8 * Math.pow(seen.left, 1.3), late = clamp((at - 0.72) / 0.28), dawn = clamp((0.3 - at) / 0.3);
      film.all.forEach((m, i) => { tint.copy(film!.base[i]); if (i < 3) tint.lerp(LATE[i], late).lerp(DAWN[i], dawn); m.color.copy(tint).multiplyScalar(light); });
    }
    renderer.render(scene, camera);
    if (!ended && clock > 2.5) { ended = true; on.settled(); }
    if (!ended) busy = true;
    if (busy && alive && !document.hidden) frame = requestAnimationFrame(draw);
  };
  const wake = () => { if (!frame && alive && !document.hidden) { then = performance.now(); frame = requestAnimationFrame(draw); } };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; L = plan(W, H); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
    camera.right = W; camera.bottom = -H; camera.updateProjectionMatrix();
    const r = Math.hypot(W, H) / 2 + 60, big = W > 700 ? 2048 : 1024;
    for (const l of rays) { l.target.position.set(W / 2, -H / 2, 0); l.position.set(W / 2 + l.userData.x * 1000, -H / 2 + l.userData.y * 1000, 1500); const c = l.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 200; c.far = 3600; c.updateProjectionMatrix(); l.shadow.mapSize.set(big, big); l.shadow.map?.dispose(); l.shadow.map = null; }
    build(); on.plan(L); wake();
  };
  const watch = new ResizeObserver(size); watch.observe(canvas); document.addEventListener("visibilitychange", wake); size(); on.ready();
  if (calm) on.settled();
  return {
    set(e: Edge, v: number) { edge = e; level[e] = clamp(v); sea = 1; wake(); },
    press() { press = 1; wake(); },
    hurry() { if (clock < 2.2) { clock = 2.2; wake(); } },
    dispose() { alive = false; cancelAnimationFrame(frame); watch.disconnect(); document.removeEventListener("visibilitychange", wake); dead.forEach((g) => g.dispose()); inks.forEach((t) => t.dispose()); renderer.dispose(); },
  };
}
