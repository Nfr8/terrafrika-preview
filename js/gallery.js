// Ribbon Loop — parametric gallery module.
// One elliptical chamber: vertical wall, a dome that curves up to an elliptical sky opening (oculus),
// arched openings cut cleanly into the shell, a shell thickness, frameless artwork slots, and a daylight model.
// Everything is generated from the module's parameters (config/museum.json), nothing is hand-modelled.
import * as THREE from 'three';

const TAU = Math.PI * 2, D2R = Math.PI / 180;

// ---------- small numeric helpers ----------
function lookup(xs, ys, v){ let lo = 0, hi = xs.length - 1; if (v <= xs[0]) return ys[0]; if (v >= xs[hi]) return ys[hi];
  while (hi - lo > 1){ const m = (lo + hi) >> 1; if (xs[m] <= v) lo = m; else hi = m; }
  const f = (v - xs[lo]) / ((xs[hi] - xs[lo]) || 1); return ys[lo] + (ys[hi] - ys[lo]) * f; }

// Arc length along the floor ellipse (x = a cos t, z = b sin t), both ways.
export function ellipseLUT(a, b, n = 4096){ const T = new Float64Array(n + 1), S = new Float64Array(n + 1); let acc = 0, px = a, pz = 0;
  for (let i = 1; i <= n; i++){ const t = i / n * TAU, x = a * Math.cos(t), z = b * Math.sin(t); acc += Math.hypot(x - px, z - pz); px = x; pz = z; T[i] = t; S[i] = acc; }
  return { P: acc, sAt: t => lookup(T, S, ((t % TAU) + TAU) % TAU), tAt: s => lookup(S, T, ((s % acc) + acc) % acc) }; }

// The section of the shell, from floor (p = 0) to the oculus rim (p = 1). r is a fraction of the plan ellipse.
function makeProfile(m){ const ro = m.oculus, H1 = m.wallHeight, rise = m.roofRise, R = (m.a + m.b) / 2, A = (1 - ro) * R, K = 512;
  const PH = new Float64Array(K + 1), SL = new Float64Array(K + 1); let acc = 0, px = A, py = 0;
  for (let i = 1; i <= K; i++){ const ph = i / K * Math.PI / 2, x = A * Math.cos(ph), y = rise * Math.sin(ph); acc += Math.hypot(x - px, y - py); px = x; py = y; PH[i] = ph; SL[i] = acc; }
  const L = H1 + acc;
  function at(p){ const s = p * L;
    if (s <= H1) return { r:1, h:s, dr:0, dh:L };
    const ph = lookup(SL, PH, s - H1), dsdph = Math.hypot(A * Math.sin(ph), rise * Math.cos(ph)) || 1e-6, k = L / dsdph;
    return { r: ro + (1 - ro) * Math.cos(ph), h: H1 + rise * Math.sin(ph), dr: -(1 - ro) * Math.sin(ph) * k, dh: rise * Math.cos(ph) * k }; }
  function pOfH(h){ if (h <= H1) return h / L; const ph = Math.asin(Math.min(1, (h - H1) / rise)); return (H1 + lookup(PH, SL, ph)) / L; }
  return { at, pOfH, L, top: H1 + rise }; }

// ---------- the module ----------
// F-026 (founder: yes, 5 Dec): one rule for phones on both pages. A screen whose short side is under 700 px is a phone.
//  - Sharpness: the picture is drawn at up to 1.5 device pixels per CSS pixel on a phone and 2 elsewhere (never above the screen's own),
//    and both pages start there; only a page whose frames come slowly lowers it (Gallery III's page did, and started at 1 on a phone).
//  - Pictures: on a phone the walls and cards use a copy at most 800 px long (tools/make_small.py writes <name>.sm.webp next to the
//    original); the enlarged view keeps the original. A copy that is missing falls back to the original (picFallback).
export const PHONE = Math.min(innerWidth, innerHeight) < 700 && Math.max(innerWidth, innerHeight) < 1100;   // F-009: a phone is small in both directions. A laptop browser window that is merely short (the founder's MacBook in the preview, 6 Dec: about 1290 × 610) is not a phone
export const DPR_TOP = Math.min(PHONE ? 1.5 : 2, devicePixelRatio || 1);
const SMALLDIRS = /^(assets\/gates\/gate-01\/plates|gates\/gate-02-gha-iv\/images)\//;   // keep in step with DIRS in tools/make_small.py
export const pic = src => PHONE && src && SMALLDIRS.test(src) && !/\.sm\.webp$/.test(src) ? src.replace(/\.(webp|jpe?g|png)$/i, '.sm.webp') : src;
export function picFallback(im, src){ im.addEventListener('error', () => { if (im.src.includes('.sm.webp') && pic(src) !== src) im.src = src; }, { once: true }); }
// the cards: an <img data-full> whose phone copy fails shows the original; so does a cropped sheet drawn as a background (data-bgfull),
// which cannot report an error itself, so its copy is tried once in an Image first (Codex, #158)
if (PHONE) addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.dataset.full && t.src.includes('.sm.webp')) t.src = t.dataset.full; }, true);
export function cardFallbacks(root){ if (!PHONE || !root) return; root.querySelectorAll('[data-bgfull]').forEach(el => { const full = el.dataset.bgfull, sm = pic(full); if (sm === full) return;
  const t = new Image(); t.onerror = () => { el.style.backgroundImage = `url('${full}')`; }; t.src = sm; }); }

export function buildGallery(G, light){
  const m = G.module, a = m.a, b = m.b, T = m.shell, lut = ellipseLUT(a, b), prof = makeProfile(m), P = lut.P;
  const pt = (t, r, h) => new THREE.Vector3(a * r * Math.cos(t), h, b * r * Math.sin(t));
  // inward unit normal of the inner surface at (t, profile sample)
  function normalIn(t, q){ const Pt = new THREE.Vector3(-a * q.r * Math.sin(t), 0, b * q.r * Math.cos(t)), Pp = new THREE.Vector3(a * q.dr * Math.cos(t), q.dh, b * q.dr * Math.sin(t));
    return new THREE.Vector3().crossVectors(Pt, Pp).normalize(); }
  const wallNormalOut = t => new THREE.Vector3(Math.cos(t) / a, 0, Math.sin(t) / b).normalize();

  // arches -> intervals along the floor perimeter
  const arches0 = m.arches.map(A => { const t = A.deg * D2R, sc = lut.sAt(t); return { ...A, t, sc, hw: A.width / 2 }; });
  for (const A of arches0){ if (A.height > prof.top - 0.3) throw new Error('arch taller than the shell'); if (A.width > P / 2) throw new Error('arch too wide'); }
  // perimeter origin at the start of the first arch: no arch can straddle the seam wherever it is placed
  const sO = arches0.length ? Math.min(...arches0.map(A => ((A.sc - A.hw) % P + P) % P)) : 0;
  const arches = arches0.map(A => ({ ...A, u: ((A.sc - sO) % P + P) % P })).sort((x, y) => x.u - y.u);

  // columns: s along the perimeter, with the height where the shell starts (0, or the arch soffit)
  const cols = []; let s = 0; const step = 0.16, K = 110;
  for (const A of arches){ const s0 = A.u - A.hw; while (s < s0 - 1e-6){ cols.push({ s: s + sO, edge:0, arch:null }); s += step; }
    for (let i = 0; i <= K; i++){ const ps = -Math.PI / 2 + Math.PI * i / K; cols.push({ s: sO + A.u + A.hw * Math.sin(ps), edge: A.height * Math.cos(ps), arch:A }); }
    s = A.u + A.hw + step; }
  while (s < P - step * 0.5){ cols.push({ s: s + sO, edge:0, arch:null }); s += step; }
  for (const c of cols){ c.t = lut.tAt(c.s); c.p0 = c.edge > 1e-6 ? prof.pOfH(c.edge) : 0; }
  const NC = cols.length, NR = 40, OR = 4;   // outer shell: every 4th row (it is never seen up close)

  // ----- daylight model: sky through the oculus + light through the arches + bounce -----
  const Lsky = new THREE.Vector3(...light.skyRadiance), Lent = new THREE.Vector3(...light.entranceRadiance), Lpas = new THREE.Vector3(...light.passageRadiance), bounce = new THREE.Vector3(...light.bounce);
  const emit = [];   // {p, n, w (vec3 radiance * area)}
  { const ro = m.oculus, N = 140, area = Math.PI * a * ro * b * ro, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++){ const rr = Math.sqrt((i + .5) / N), th = i * ga; emit.push({ p: new THREE.Vector3(a * ro * rr * Math.cos(th), prof.top, b * ro * rr * Math.sin(th)), n: new THREE.Vector3(0, -1, 0), w: Lsky.clone().multiplyScalar(area / N) }); } }
  for (const A of arches){ const Lr = A.role === 'entrance' || A.role === 'view' ? Lent : Lpas, N = 60, area = Math.PI * A.hw * A.height / 2;
    for (let i = 0; i < N; i++){ // stratified samples inside the half ellipse of the opening
      const u = ((i * 0.618034) % 1) * 2 - 1, v = (i + .5) / N, x = u * A.hw, hmax = A.height * Math.sqrt(Math.max(0, 1 - u * u)), y = v * hmax, t = lut.tAt(A.sc + x);
      emit.push({ p: pt(t, 1, y), n: wallNormalOut(t).negate(), w: Lr.clone().multiplyScalar(area / N * (hmax / A.height) * 1.5) }); } }
  // F-025: the emitters in one flat typed array (position, normal, radiance: 9 numbers each), read in a plain loop. The same sums as
  // before, in the same order; it was a quarter of the start-up work of Gallery IV's page (560 ms of 4.5 s, headless), run per vertex.
  const EM = new Float64Array(emit.length * 9); emit.forEach((e, i) => EM.set([e.p.x, e.p.y, e.p.z, e.n.x, e.n.y, e.n.z, e.w.x, e.w.y, e.w.z], i * 9));
  function daylight(p, n, out){ let r = 0, g = 0, bl = 0; const px = p.x, py = p.y, pz = p.z, nx = n.x, ny = n.y, nz = n.z;
    for (let i = 0; i < EM.length; i += 9){ const tx = EM[i] - px, ty = EM[i + 1] - py, tz = EM[i + 2] - pz, d2 = tx * tx + ty * ty + tz * tz + 0.35, d = Math.sqrt(d2), cp = (nx * tx + ny * ty + nz * tz) / d; if (cp <= 0) continue;
      const cq = -(EM[i + 3] * tx + EM[i + 4] * ty + EM[i + 5] * tz) / d; if (cq <= 0) continue; const k = cp * cq / (Math.PI * d2); r += EM[i + 6] * k; g += EM[i + 7] * k; bl += EM[i + 8] * k; }
    const up = Math.max(0, -n.y) * 0.22;   // roof faces see the sunlit floor
    out.set(bounce.x + r + up, bounce.y + g + up * .98, bounce.z + bl + up * .95); return out; }

  // ----- geometry builders -----
  function grid(get, nc, nr, closed, flip){ const pos = [], nor = [], sky = [], uv = [], idx = []; const pv = new THREE.Vector3(), nv = new THREE.Vector3(), sv = new THREE.Vector3();
    for (let i = 0; i < nc; i++) for (let j = 0; j <= nr; j++){ get(i, j, pv, nv, sv); pos.push(pv.x, pv.y, pv.z); nor.push(nv.x, nv.y, nv.z); sky.push(sv.x, sv.y, sv.z); uv.push(i / nc, j / nr); }
    const cw = closed ? nc : nc - 1;
    for (let i = 0; i < cw; i++){ const i2 = (i + 1) % nc; for (let j = 0; j < nr; j++){ const A = i * (nr + 1) + j, B = i2 * (nr + 1) + j, C = A + 1, D = B + 1;
      if (flip) idx.push(A, C, B, B, C, D); else idx.push(A, B, C, B, D, C); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('sky', new THREE.Float32BufferAttribute(sky, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }

  // cache per column: inner/outer points and normals per row
  const rows = cols.map(c => { const out = []; for (let j = 0; j <= NR; j++){ const p = c.p0 + (1 - c.p0) * (j / NR), q = prof.at(p), P0 = pt(c.t, q.r, q.h), N0 = normalIn(c.t, q); out.push({ P:P0, N:N0, O: P0.clone().addScaledVector(N0, -T) }); } return out; });
  // which winding faces the inside? test one triangle against its normal
  const flipInner = (() => { const A = rows[0][0].P, B = rows[1][0].P, C = rows[0][1].P, n = new THREE.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A)); return n.dot(rows[0][0].N) < 0; })();

  // soft occlusion where surfaces meet: the dome's springing, and the foot of the wall. It gives the white forms their edges.
  const occl = h => 1 - 0.16 * Math.exp(-Math.max(0, h - m.wallHeight) / 0.9) * (h >= m.wallHeight - 0.4 ? 1 : Math.exp(-(m.wallHeight - 0.4 - h) / 0.5)) - 0.12 * Math.exp(-h / 0.35);
  const inner = grid((i, j, p, n, sk) => { const v = rows[i][j]; p.copy(v.P); n.copy(v.N); daylight(v.P, v.N, sk).multiplyScalar(occl(v.P.y)); }, NC, NR, true, flipInner);
  const outer = grid((i, j, p, n, sk) => { const v = rows[i][j * OR]; p.copy(v.O); n.copy(v.N).negate(); sk.set(1.1, 1.1, 1.1); }, NC, NR / OR, true, !flipInner);

  // arch reveals (the thickness of the shell seen inside each opening) and the oculus rim
  // a rounded edge from the inner face to the outer face, bulging into the opening; its normals blend from the inner
  // surface's to the outer surface's, so the edge reads as one soft, continuous material (no hard polygonal corner)
  function roundStrip(list, closed){ const NRr = 10;
    const g = grid((i, j, p, n, sk) => { const e = list[i], th = Math.PI * j / NRr, mid = e.P.clone().add(e.O).multiplyScalar(.5), half = e.P.clone().sub(mid), r = half.length(), hn = half.clone().normalize();
      p.copy(mid).addScaledVector(half, Math.cos(th)).addScaledVector(e.R, r * 0.62 * Math.sin(th)); n.copy(hn).multiplyScalar(Math.cos(th)).addScaledVector(e.R, Math.sin(th)).normalize(); daylight(p, n, sk); }, list.length, NRr, closed, false);
    const ix = g.index.array, ps = g.attributes.position.array, nr = g.attributes.normal.array, k0 = Math.floor(ix.length / 6) * 3, A0 = new THREE.Vector3().fromArray(ps, ix[k0] * 3), B0 = new THREE.Vector3().fromArray(ps, ix[k0 + 1] * 3), C0 = new THREE.Vector3().fromArray(ps, ix[k0 + 2] * 3);
    const nn = new THREE.Vector3().crossVectors(B0.sub(A0), C0.sub(A0)); if (nn.dot(new THREE.Vector3().fromArray(nr, ix[k0] * 3)) < 0) for (let i = 0; i < ix.length; i += 3){ const t2 = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t2; }
    return g; }
  const reveals = [], archEdges = [];
  for (const A of arches){ const ids = cols.map((c, i) => c.arch === A ? i : -1).filter(i => i >= 0);
    const edge = ids.map((ci, k) => { const v = rows[ci][0], prev = rows[ids[Math.max(0, k - 1)]][0].P, next = rows[ids[Math.min(ids.length - 1, k + 1)]][0].P;
      const tan = next.clone().sub(prev).normalize(), R = new THREE.Vector3().crossVectors(tan, v.N).normalize(), centre = pt(A.t, 1, 0);
      if (R.dot(centre.clone().sub(v.P)) < 0) R.negate(); return { P:v.P, O:v.O, N:v.N, R }; });
    reveals.push(roundStrip(edge, false)); archEdges.push({ arch:A, edge }); }
  const rimEdge = rows.map((r, i) => { const v = r[NR], c = cols[i]; return { P:v.P, O:v.O, N:v.N, R: new THREE.Vector3(-Math.cos(c.t) / a, 0, -Math.sin(c.t) / b).normalize() }; });
  const rim = roundStrip(rimEdge, true);
  // the sky lid: a horizontal disc just above the oculus, drawn by the page with a sky that holds no trees, so that an oculus seen from
  // afar, at a low angle, shows sky and not the panorama's canopy cut by the opening (founder, 13 Dec 2026)
  const lid = (() => { const yTop = Math.max(...rimEdge.map(e => Math.max(e.P.y, e.O.y))) + .03, pos = [0, yTop, 0], idx = [], n = rimEdge.length;
    rimEdge.forEach(e => { const q = (Math.hypot(e.O.x, e.O.z) > Math.hypot(e.P.x, e.P.z) ? e.O : e.P).clone().multiplyScalar(1.04); pos.push(q.x, yTop, q.z); });
    for (let i = 0; i < n; i++){ const a1 = 1 + i, b1 = 1 + (i + 1) % n; idx.push(0, b1, a1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; })();

  // ----- glow lines (the references' continuous light following the curves): a bright core and a soft halo -----
  // rim: a lit band on the underside of the sky opening's lip; cove: along the wall top; arches: along each opening
  function ribbon(pts, across, w, closed){ const pos = [], uv = [], idx = [], n = pts.length;
    for (let i = 0; i < n; i++){ const p = pts[i], d = across[i]; pos.push(p.x, p.y, p.z, p.x + d.x * w, p.y + d.y * w, p.z + d.z * w); uv.push(i / n, 0, i / n, 1); }
    const nn = closed ? n : n - 1; for (let i = 0; i < nn; i++){ const k = i * 2, k2 = ((i + 1) % n) * 2; idx.push(k, k2, k + 1, k + 1, k2, k2 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
  const glows = [];
  { // halo spreading from the rim down the dome
    const pts = [], acr = []; for (let i = 0; i < NC; i++){ const top = rows[i][NR], below = rows[i][NR - 4]; pts.push(top.P.clone().addScaledVector(top.N, 0.015)); acr.push(below.P.clone().sub(top.P).normalize()); }
    glows.push({ geo: ribbon(pts, acr, 1.6, true), kind:'rim' }); }
  for (const { edge } of archEdges){ // halo on the wall face around each arch
    const pts = [], acr = []; for (const e of edge){ pts.push(e.P.clone().addScaledVector(e.N, 0.015)); acr.push(e.R.clone().negate()); }
    glows.push({ geo: ribbon(pts, acr, 0.7, false), kind:'arch' }); }

  // a fine light line where the wall meets the dome (cove), interrupted by the arches
  const cove = []; { let run = []; const pc = prof.pOfH(m.wallHeight - 0.02);
    const flush = () => { if (run.length > 1) cove.push(run); run = []; };
    for (const c of cols){ if (c.edge > m.wallHeight - 0.15){ flush(); continue; } const q = prof.at(pc), P0 = pt(c.t, q.r, q.h), N0 = normalIn(c.t, q); run.push(P0.addScaledVector(N0, 0.012)); }
    flush(); }
  { const pc2 = prof.pOfH(m.wallHeight + 0.9);   // the cove's soft wash climbing the dome
    for (const run of cove){ const acr = run.map(p => { const t = Math.atan2(p.z / b, p.x / a), q = prof.at(pc2), up = pt(t, q.r, q.h); return up.sub(p).normalize(); }); glows.push({ geo: ribbon(run, acr, 1.1, false), kind:'cove' }); } }
  const coveGeo = cove.map(run => { const pos = [], idx = []; run.forEach((p, i) => { pos.push(p.x, p.y - 0.011, p.z, p.x, p.y + 0.011, p.z); if (i){ const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; });

  // floor: inside the plan (with daylight), plaza and passages outside
  const floor = (() => { const NT = 256, rings = [0, .04, .1, .18, .27, .36, .45, .54, .62, .7, .77, .84, .9, .95, 1.0].concat(G.secondary ? [] : (m.terrace || [1.06, 1.15, 1.3, 1.55, 1.85, 2.2, 2.45]));   // a terrace round the galleries; beyond it the panorama's landscape
    return grid((i, j, p, n, sk) => { const t = i / NT * TAU, f = rings[j]; p.set(a * f * Math.cos(t), 0, b * f * Math.sin(t)); n.set(0, 1, 0);
      if (f <= 1.0){ daylight(p, n, sk); const dw = (1 - f) * Math.min(a, b); sk.multiplyScalar(1 - 0.22 * Math.exp(-dw / 0.55)); } else { const k = Math.min(1, (f - 1) / 0.25); daylight(p.clone().multiplyScalar(1 / f), n, sk); sk.lerp(new THREE.Vector3(1.25, 1.24, 1.22), k); } }, NT, rings.length - 1, true, false); })();

  // passages beyond each non-entrance arch: a short vault that ends in the light of the next gallery. An arch whose role is
  // 'view' (the Main Pavilion's park gate) opens straight on to the outside: no corridor.
  const passages = [];
  for (const A of arches.filter(x => x.role !== 'entrance' && x.role !== 'view')){ const no = wallNormalOut(A.t), L = A.length || 7.5, NK = 64, NL = Math.max(10, Math.round(L / 0.75));   // an arch may ask for a longer corridor ("length", metres)
    // the corridor starts where the opening leaves the room: each point of the vault's section begins on the inner edge of the
    // arch and runs through the thickness of the wall behind the rounded reveal (the wall curves away at the sides, so a straight
    // start left gaps there; starting on the outer edge left a slot above a tall arch, where the roof lifts the outer edge higher
    // than the vault, and the landscape showed through it); the floor begins at the inner wall
    const base0 = pt(A.t, 1, 0), side0 = new THREE.Vector3(-no.z, 0, no.x), eL = ((archEdges.find(e => e.arch === A) || {}).edge || []).map(e => { const d = e.O.clone().sub(base0), dp = e.P.clone().sub(base0); return { x: d.dot(side0), y: e.O.y, l: dp.dot(no) }; });
    const startAt = (x, y) => { if (!eL.length) return T; let best = eL[0], bd = 1e9; for (const e of eL){ const dd = (e.x - x) ** 2 + (e.y - y) ** 2; if (dd < bd){ bd = dd; best = e; } } return Math.min(T, best.l) - .03; };
    const lIn = x => { let lo = -3, hi = 3; for (let k = 0; k < 40; k++){ const mid = (lo + hi) / 2, q = base0.clone().addScaledVector(side0, x).addScaledVector(no, mid); if ((q.x / a) ** 2 + (q.z / b) ** 2 < 1) lo = mid; else hi = mid; } return lo - .03; };
    const pts = []; for (let i = 0; i <= NK; i++){ const ps = -Math.PI / 2 + Math.PI * i / NK, x = A.hw * Math.sin(ps), y = A.height * Math.cos(ps), base = base0; const side = side0; pts.push({ x, y, base, side, l0: startAt(x, y) }); }
    const g = grid((i, j, p, n, sk) => { const q = pts[i], l = q.l0 + (L - q.l0) * j / NL; p.copy(q.base).addScaledVector(q.side, q.x).addScaledVector(no, l); p.y = q.y;
      // normal towards the axis of the vault
      n.set(0, 0, 0).addScaledVector(q.side, -q.x / A.hw).setY(-q.y / A.height).normalize(); const f = j / NL; sk.set(.46 + .36 * f, .47 + .36 * f, .49 + .38 * f); }, NK + 1, NL, false, false);   // founder, 13 Dec: the corridor dazzled (its far end rose to 1.45, now .82)
    { const ix = g.index.array, ps = g.attributes.position.array, nr = g.attributes.normal.array, A0 = new THREE.Vector3().fromArray(ps, ix[0] * 3), B0 = new THREE.Vector3().fromArray(ps, ix[1] * 3), C0 = new THREE.Vector3().fromArray(ps, ix[2] * 3);
      const nn = new THREE.Vector3().crossVectors(B0.sub(A0), C0.sub(A0)); if (nn.dot(new THREE.Vector3().fromArray(nr, ix[0] * 3)) < 0) for (let i = 0; i < ix.length; i += 3){ const t2 = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t2; } }
    // glowing end: the next gallery's daylight
    const end = new THREE.Shape(); end.moveTo(-A.hw, 0); for (let i = 0; i <= 48; i++){ const ps = Math.PI * i / 48; end.lineTo(-A.hw * Math.cos(ps), A.height * Math.sin(ps)); } end.lineTo(-A.hw, 0);
    const eg = new THREE.ShapeGeometry(end, 24), c = pt(A.t, 1, 0).addScaledVector(no, L - 0.01), M = new THREE.Matrix4().lookAt(new THREE.Vector3(), no.clone().negate(), new THREE.Vector3(0, 1, 0));
    eg.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI)); eg.applyMatrix4(M); eg.translate(c.x, 0, c.z);
    // the corridor's own floor, from the wall to the glowing end, so a long corridor never shows the landscape under the visitor's feet
    const fl = grid((i, j, p, n, sk) => { const u = i / 8 * 2 - 1, l0 = lIn(u * A.hw), l = l0 + (L - l0) * j / NL; p.copy(pt(A.t, 1, 0)).addScaledVector(new THREE.Vector3(-no.z, 0, no.x), u * A.hw).addScaledVector(no, l); p.y = 0.004;
      n.set(0, 1, 0); const f = j / NL; sk.set(.56 + .3 * f, .56 + .3 * f, .58 + .32 * f); }, 9, NL, false, false);
    { const ix = fl.index.array, nr = fl.attributes.normal.array, ps = fl.attributes.position.array, A0 = new THREE.Vector3().fromArray(ps, ix[0] * 3), B0 = new THREE.Vector3().fromArray(ps, ix[1] * 3), C0 = new THREE.Vector3().fromArray(ps, ix[2] * 3);
      if (new THREE.Vector3().crossVectors(B0.sub(A0), C0.sub(A0)).y < 0) for (let i = 0; i < ix.length; i += 3){ const t2 = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t2; } }
    // two bronze lines inlaid along the corridor floor, as in the passage between the Main Pavilion and Gate 1: they lead the eye on
    const side = new THREE.Vector3(-no.z, 0, no.x), lp = [], li = [];
    for (const o of [-.62, .62]) { const c0 = pt(A.t, 1, 0).addScaledVector(side, o * A.hw), k = lp.length / 3;
      const lw = lIn(o * A.hw); for (const [w, l] of [[-.025, lw], [.025, lw], [.025, L - .05], [-.025, L - .05]]){ const q = c0.clone().addScaledVector(side, w).addScaledVector(no, l); lp.push(q.x, .007, q.z); }
      li.push(k, k + 2, k + 1, k, k + 3, k + 2); }
    const lines = new THREE.BufferGeometry(); lines.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lines.setIndex(li); lines.computeVertexNormals();
    if (lines.attributes.normal.getY(0) < 0){ for (let i = 0; i < li.length; i += 3){ const t2 = li[i + 1]; li[i + 1] = li[i + 2]; li[i + 2] = t2; } lines.setIndex(li); lines.computeVertexNormals(); }
    // panels on the two side walls of the corridor (arch.panels, js/corridors.js; once arch.murals, the paintings). A painting followed
    // the curve of the vault, 3:1. A panel (D-086) is flat, on the chord of the curve, so that its letters stay upright seen from the
    // side, and 2.4:1. Each geometry keeps its length and height in userData for the canvas drawn on it
    const murals = {};
    if (A.murals || A.panels) for (const sd of [1, -1]){ const flat = !!A.panels, len = flat ? Math.min(8, L - T - 1.2) : Math.min(9, L - T - 1.2), hgt = flat ? Math.min(3, len / 2.4) : Math.min(2.5, len / 3), y0 = .38, y1 = y0 + hgt, l0 = T + (L - T - len) / 2, NI = 12, NJ = 24, pos = [], uv = [], idx = [];
      const wx = y => A.hw * Math.sin(Math.acos(Math.min(1, y / A.height))) - .04;
      for (let i = 0; i <= NI; i++){ const y = y0 + (y1 - y0) * i / NI, x = sd * (flat ? wx(y0) + (wx(y1) - wx(y0)) * i / NI : wx(y));
        for (let j = 0; j <= NJ; j++){ const f = j / NJ, q = pt(A.t, 1, 0).addScaledVector(side, x).addScaledVector(no, l0 + len * f); pos.push(q.x, y, q.z); uv.push(sd > 0 ? 1 - f : f, i / NI); } }
      for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++){ const a0 = i * (NJ + 1) + j, b0 = a0 + 1, c0 = a0 + NJ + 1, d0 = c0 + 1; idx.push(a0, b0, d0, a0, d0, c0); }
      const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); mg.setIndex(idx);
      mg.userData = { len, hgt }; murals[sd > 0 ? 'right' : 'left'] = mg; }
    passages.push({ vault:g, end:eg, arch:A, floor: fl, lines, murals }); }

  // ----- artwork slots: evenly spaced along the free wall, never inside an arch margin -----
  const free = []; { const marg = m.archMargin, ints = arches.map(A => [A.sc - A.hw - marg, A.sc + A.hw + marg]).sort((x, y) => x[0] - y[0]);
    let cur = ints[ints.length - 1][1] - P; for (const [s0, s1] of ints){ if (s0 > cur) free.push([cur, s0]); cur = s1; } }
  function slots(n){ const total = free.reduce((k, f) => k + f[1] - f[0], 0), gap = total / n, out = []; let acc = gap / 2;
    for (let i = 0; i < n; i++, acc += gap){ let rest = acc; for (const f of free){ const len = f[1] - f[0]; if (rest <= len){ out.push(f[0] + rest); break; } rest -= len; } }
    return out.map(s => ((s % P) + P) % P); }
  // a curved canvas that follows the wall: front, edges, soft contact shadow
  function artworkGeometry(sc, w, h, cy, depth){ const NK = 18, front = [], fuv = [], fidx = [], sides = [];
    for (let i = 0; i <= NK; i++){ const s = sc + (i / NK - .5) * w, t = lut.tAt(s), wp = pt(t, 1, 0), nIn = wallNormalOut(t).negate();
      for (const [j, y] of [[0, cy - h / 2], [1, cy + h / 2]]){ const p = wp.clone().addScaledVector(nIn, depth); front.push(p.x, y, p.z); fuv.push(i / NK, j); }
      sides.push({ wp, nIn }); }
    for (let i = 0; i < NK; i++){ const A = i * 2; fidx.push(A, A + 2, A + 1, A + 1, A + 2, A + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(front, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2)); g.setIndex(fidx); g.computeVertexNormals();
    // edges (top, bottom, left, right) from the wall to the canvas face
    const ep = [], eidx = []; const quad = (p1, p2, p3, p4) => { const k = ep.length / 3; ep.push(...p1, ...p2, ...p3, ...p4); eidx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); };
    for (let i = 0; i < NK; i++){ const A = sides[i], B = sides[i + 1];
      for (const y of [cy - h / 2, cy + h / 2]){ const a0 = A.wp.clone().setY(y), b0 = B.wp.clone().setY(y), a1 = a0.clone().addScaledVector(A.nIn, depth), b1 = b0.clone().addScaledVector(B.nIn, depth);
        if (y > cy) quad(a0.toArray(), b0.toArray(), a1.toArray(), b1.toArray()); else quad(a1.toArray(), b1.toArray(), a0.toArray(), b0.toArray()); } }
    for (const A of [sides[0], sides[NK]]){ const y0 = cy - h / 2, y1 = cy + h / 2, w0 = A.wp.clone().setY(y0), w1 = A.wp.clone().setY(y1), c0 = w0.clone().addScaledVector(A.nIn, depth), c1 = w1.clone().addScaledVector(A.nIn, depth);
      if (A === sides[0]) quad(w0.toArray(), c0.toArray(), w1.toArray(), c1.toArray()); else quad(c0.toArray(), w0.toArray(), c1.toArray(), w1.toArray()); }
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3)); eg.setIndex(eidx); eg.computeVertexNormals();
    // contact shadow: slightly larger, a touch lower, just off the wall
    const sp = [], su = [], sidx = []; const pad = .16;
    for (let i = 0; i <= NK; i++){ const s = sc + (i / NK - .5) * (w + pad * 2), t = lut.tAt(s), wp = pt(t, 1, 0), nIn = wallNormalOut(t).negate();
      for (const [j, y] of [[0, cy - h / 2 - pad - .05], [1, cy + h / 2 + pad - .05]]){ const p = wp.clone().addScaledVector(nIn, 0.006); sp.push(p.x, y, p.z); su.push(i / NK, j); } }
    for (let i = 0; i < NK; i++){ const A = i * 2; sidx.push(A, A + 2, A + 1, A + 1, A + 2, A + 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sg.setIndex(sidx);
    const tc = lut.tAt(sc), centre = pt(tc, 1, cy), nIn = wallNormalOut(tc).negate();
    return { front:g, edges:eg, shadow:sg, centre, nIn, t:tc }; }

  // the floor across an opening, from just inside the room's curved inner wall to the plane where a corridor that ends on the
  // centre of that wall stops. A room reached from someone else's corridor needs it: its own floor stops at the inner wall, which
  // curves away at the sides of the opening, and the corridor's floor ends straight, so a crescent of landscape showed between them
  function sill(A, out = 0.05){ const no = wallNormalOut(A.t), base0 = pt(A.t, 1, 0), side0 = new THREE.Vector3(-no.z, 0, no.x), NI = 16;
    const lIn = x => { let lo = -3, hi = 3; for (let k = 0; k < 40; k++){ const mid = (lo + hi) / 2, q = base0.clone().addScaledVector(side0, x).addScaledVector(no, mid); if ((q.x / a) ** 2 + (q.z / b) ** 2 < 1) lo = mid; else hi = mid; } return lo - .05; };
    const g = grid((i, j, p, n, sk) => { const x = (i / NI * 2 - 1) * (A.hw + .05), l0 = lIn(x), l = l0 + (out - l0) * j / 4; p.copy(base0).addScaledVector(side0, x).addScaledVector(no, l); p.y = 0.003; n.set(0, 1, 0); sk.set(1, 1, 1); }, NI + 1, 4, false, false);
    const ix = g.index.array, ps = g.attributes.position.array, A0 = new THREE.Vector3().fromArray(ps, ix[0] * 3), B0 = new THREE.Vector3().fromArray(ps, ix[1] * 3), C0 = new THREE.Vector3().fromArray(ps, ix[2] * 3);
    if (new THREE.Vector3().crossVectors(B0.sub(A0), C0.sub(A0)).y < 0) for (let i = 0; i < ix.length; i += 3){ const t2 = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t2; }
    return g; }
  return { m, lut, prof, arches, cols, inner, outer, reveals, rim, lid, coveGeo, glows, floor, passages, slots, artworkGeometry, daylight, pt, wallNormalOut, sill, top: prof.top };
}

// Sky irradiance attribute -> added to the indirect light of a standard material
// Optional dappled sunlight: the sun reaches the floor through a canopy above the sky openings. The leaf pattern is
// fixed in the world and projected along the sun direction, so the dapples stay put and agree with the sun.
// floorFx.terrazzo: a procedural terrazzo drawn in world space (stone chips in a warm white ground), no image files
// the museum's light through history (js/era.js) tints the sky light of every daylit material at once; white when switched off
// The far end of a corridor that leads into a room whose entrance is lower than the corridor (the Main Pavilion's corridors are 5.8 m
// high, the rooms' entrances 4.4 m): a wall across the corridor's end with the room's arch cut out of it, so that the gap above the room's
// opening no longer shows the sky (founder, 13 Dec 2026: "an empty space in the ceiling of the corridor"). In the corridor's frame:
// gal its building, A its arch, hole the room's entrance { hw, height }. Null when the room's opening fills the corridor.
export function corridorCap(gal, A, hole){ const L = A.length || 7.5, no = gal.wallNormalOut(A.t), hw = Math.min(hole.hw, A.hw - .02), hh = hole.height;
  if (hh >= A.height - .02 && hole.hw >= A.hw) return null;
  const sh = new THREE.Shape(); sh.moveTo(-A.hw - .02, 0); for (let i = 0; i <= 64; i++){ const ps = Math.PI * i / 64; sh.lineTo(-(A.hw + .02) * Math.cos(ps), (A.height + .02) * Math.sin(ps)); }
  const h = new THREE.Path(); h.moveTo(-hw, 0); for (let i = 1; i < 64; i++){ const ps = Math.PI * i / 64; h.lineTo(-hw * Math.cos(ps), hh * Math.sin(ps)); } h.lineTo(hw, 0); sh.holes.push(h);
  const g = new THREE.ShapeGeometry(sh, 32), c = gal.pt(A.t, 1, 0).addScaledVector(no, L - 0.03), M = new THREE.Matrix4().lookAt(new THREE.Vector3(), no.clone().negate(), new THREE.Vector3(0, 1, 0));
  g.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI)); g.applyMatrix4(M); g.translate(c.x, 0, c.z);
  // lit as the vault's far end is (the daylit material reads a 'sky' attribute: the light each point receives), facing back up the corridor
  const n = g.attributes.position.count, sk = new Float32Array(n * 3), nr = new Float32Array(n * 3), nb = no.clone().negate();
  for (let i = 0; i < n; i++){ sk.set([.82, .83, .87], i * 3); nr.set([nb.x, 0, nb.z], i * 3); }
  g.setAttribute('sky', new THREE.BufferAttribute(sk, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); return g; }

export const SKY_TINT = { value: new THREE.Vector3(1, 1, 1) };
export function daylitMaterial(params, gain, dapple, floorFx){
  const mat = new THREE.MeshStandardMaterial(params);
  mat.customProgramCacheKey = () => `daylit${dapple ? 'D' : ''}${floorFx && floorFx.terrazzo ? 'T' : ''}`;   // variants must not share one compiled program
  mat.onBeforeCompile = sh => { sh.uniforms.uSkyGain = gain; sh.uniforms.uSkyTint = SKY_TINT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 sky;\nvarying vec3 vSky;\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSky = sky;\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    let fs = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSky; varying vec3 vWP; uniform float uSkyGain; uniform vec3 uSkyTint; uniform vec3 uSunDir; uniform float uLeaf;
float lh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
float ln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(lh(i), lh(i + vec2(1., 0.)), f.x), mix(lh(i + vec2(0., 1.)), lh(i + vec2(1., 1.)), f.x), f.y); }
float leaves(vec3 w){ vec3 s = normalize(uSunDir); vec2 q = w.xz + s.xz / max(s.y, .2) * (16. - w.y);
  float n = .55 * ln(q * .42) + .28 * ln(q * 1.1 + 7.3) + .17 * ln(q * 2.7 + 3.1);
  return mix(1. - uLeaf, 1., smoothstep(.47, .6, n)); }`).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nirradiance += vSky * uSkyGain * uSkyTint;');
    if (floorFx && floorFx.terrazzo){   // chips are applied after lighting, so the bright daylight on the floor does not wash them out
      fs = fs.replace('#include <color_fragment>', `#include <color_fragment>
vec3 tzMul = vec3(1., .99, .975);
{ vec2 q = vWP.xz;
  for (int L = 0; L < 3; L++){ float S = L == 0 ? 20. : L == 1 ? 33. : 61.; float an = float(L) * 1.1; vec2 qr = mat2(cos(an), -sin(an), sin(an), cos(an)) * q + float(L) * 7.3; vec2 c = floor(qr * S), f = fract(qr * S); float fw = length(fwidth(q)) * S;
    float h = lh(c + 3.7), h2 = lh(c + 11.1), h3 = lh(c + 23.9);
    float on = step(L == 0 ? .55 : .62, h), rad = L == 0 ? .17 + .2 * h2 : .13 + .14 * h2;
    float d = length((f - (.2 + .6 * vec2(h2, h3))) * vec2(1., .7 + .6 * h));
    float m = on * (1. - smoothstep(rad - .05 - fw, rad + .05 + fw, d)) * (1. - smoothstep(.4, 1.3, fw));
    vec3 col = h3 < .3 ? vec3(.78, .76, .73) : h3 < .55 ? vec3(.86, .80, .70) : h3 < .72 ? vec3(.80, .62, .50) : h3 < .88 ? vec3(.55, .53, .50) : vec3(.70, .66, .60);
    tzMul *= mix(vec3(1.), col, m * (L == 0 ? .9 : .75)); } }`).replace('#include <opaque_fragment>', 'outgoingLight *= tzMul;\n#include <opaque_fragment>'); }
    if (dapple) fs = fs.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float lf = leaves(vWP); reflectedLight.directDiffuse *= lf; reflectedLight.directSpecular *= lf; }');
    sh.uniforms.uSunDir = { value: dapple ? dapple.sunDir : new THREE.Vector3(0, 1, 0) }; sh.uniforms.uLeaf = { value: dapple ? dapple.strength : 0 };
    sh.fragmentShader = fs; };
  return mat; }

// A corridor painting (arch.murals): the image, with a small bilingual line in its corner saying that it is a decorative
// illustration and not a historical record (founder's standing rule: no generated image presented as a historical record).
// F-025: the other gallery's walls, shown in its shell. A band just inside the wall carries one picture of the walls, unrolled from the
// centre of the room (drawn by tools/wall_strips.cjs, laid out as config "wallStrips" says). u follows the direction from the centre,
// 0 looking along -z; the picture's rows hold one gallery and language each, chosen with setRow.
export function wallStrip(m, W, id, lang, onload){ const seg = 192, pos = [], uv = [], idx = [], rows = W.rows, n = Object.values(rows).length * 2;
  for (let i = 0; i <= seg; i++){ const th = i / seg * Math.PI * 2, sx = Math.sin(th), cz = -Math.cos(th), r = m.a * m.b / Math.hypot(m.b * sx, m.a * cz) - .07;
    pos.push(sx * r, W.y0, cz * r, sx * r, W.y1, cz * r); uv.push(i / seg, 0, i / seg, 1); if (i < seg){ const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, visible: false }), H = W.rowHeight, all = H * n;
  const setRow = l => { const t = mat.map; if (!t) return; const r = (rows[id] || {})[l] ?? (rows[id] || {}).en ?? 0; t.repeat.set(1, (H - 1) / all); t.offset.set(0, 1 - (r + 1) / n + .5 / all); };
  const load = () => { if (mat.map || load.asked) return; load.asked = true; new THREE.TextureLoader().load(W.image, t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    mat.map = t; setRow(lang); mat.visible = true; mat.needsUpdate = true; onload && onload(); }, undefined, () => {}); };
  return { geo, mat, load, setRow: l => { lang = l; setRow(l); } }; }

// The "?" of a gallery (founder, 29 Nov 16:32: "the same in each gallery"): a card that says, with a sign for each, what the visitor will
// find in the room, and carries the credits of the pictures shown there. Gallery IV has its own card in gate2.html; this one serves the
// galleries of the main page. texts: { en, fr } with kick, title, lead, items [[sign, head, text]], go, credits.
const CARD_CSS = `
.gcard{position:fixed;inset:0;margin:auto;height:fit-content;border:0;border-radius:16px;color:#111111;font:14px/1.5 Outfit,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;overflow:auto;box-shadow:0 18px 60px rgba(0,0,0,.2)}
.gcard::backdrop{background:rgba(17,17,17,.28)}.gcard:focus-visible,.gcard button:focus-visible,.gcard a:focus-visible{outline:2px solid #111111;outline-offset:2px}
.gcard.guide{width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 60px);padding:22px 24px 20px;background:rgba(251,250,247,.86);backdrop-filter:blur(18px) saturate(1.15);-webkit-backdrop-filter:blur(18px) saturate(1.15)}
.gcard .kick{font-family:Outfit,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#49433b}.gcard h2{font:400 clamp(22px,2.8vw,32px)/1.1 'Playfair Display',Georgia,serif;margin:.25em 0 .3em}
.gcard.guide>p{font-size:clamp(13px,1.2vw,15px);line-height:1.5;margin:0}.gcard ul{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:9px}
.gcard ul li{display:grid;grid-template-columns:22px 1fr;gap:8px;font-size:clamp(12.5px,1.1vw,14px);line-height:1.45}.gcard ul li b{display:block;font-weight:600}.gcard ul .ic{font-size:15px;line-height:1.3;color:#7a6338}.gcard ul .ic svg{display:block;margin-top:1px}
.gcard .acts{position:sticky;bottom:-20px;margin:8px -24px -20px;padding:0 24px 14px;background:linear-gradient(rgba(251,250,247,0),#fbfaf7 14px);display:flex;flex-wrap:wrap;align-items:center;column-gap:12px}.gcard .acts .lk{margin-left:0}
@media (max-width:520px){.gcard.guide{padding:18px 18px 16px}.gcard .acts{bottom:-16px;margin:8px -18px -16px;padding:0 18px 10px;column-gap:6px}.gcard .acts .go{padding:9px 15px;font-size:13px}.gcard .acts .lk{font-size:12.5px;padding:9px 4px}.gcard .acts .lk:not(:first-child){margin-top:16px}}
.gcard .go{margin-top:16px;padding:9px 18px;min-height:40px;border:0;border-radius:999px;background:rgba(17,17,17,.86);color:#fff;font-size:13.5px;cursor:pointer}
.gcard .lk{margin:16px 0 0 12px;padding:9px 6px;min-height:40px;border:0;background:none;color:#111111;font-size:13px;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.gcard.credits{width:min(680px,calc(100vw - 24px));max-height:min(84vh,800px);padding:22px 24px 18px;background:#fbfaf7}
.gcard.credits h2{font-size:24px;margin:0 0 8px}.gcard.credits p{margin:0 0 10px;color:#49433b}.gcard.credits ol{margin:0;padding:0 0 0 22px}.gcard.credits li{margin:0 0 11px}.gcard.credits li .c{display:block;font-size:12.5px;color:#49433b}
.gcard.credits a{color:#111111}.gcard.credits .foot{margin:14px 0 0;font-size:12.5px}.gcard.credits .foot button{margin:0;padding:6px 2px;min-height:40px}
.gcard .x{position:sticky;top:0;float:right;margin:-8px -10px 4px 10px;min-width:44px;min-height:44px;border:0;border-radius:999px;background:rgba(17,17,17,.06);font-size:13px;cursor:pointer}`;
const cardCss = () => { if (!document.getElementById('gcard-css')){ const st = document.createElement('style'); st.id = 'gcard-css'; st.textContent = CARD_CSS; document.head.append(st); } };
const mk = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
// F-032 phase 5 (finding 14): the welcome card's signs drawn in the brand's line (the arch, the circle, the horizon; 1.6 stroke,
// round ends) instead of text glyphs, which every font drew differently. The texts keep their glyph as a key; an unknown key is shown as text.
const GUIDE_IC = {
  '▭': '<rect x="3.5" y="5" width="17" height="14" rx="1.2"/><path d="M7.5 9.5h9M7.5 13h6"/>',                                  // a wall with a label
  '◎': '<circle cx="12" cy="12" r="8.5"/><path d="M6.8 15.2l3.4-4.4 3 2.6 4-5"/><circle cx="17.2" cy="8.4" r="1.1" fill="currentColor" stroke="none"/>',   // a route on a map
  '▶': '<path d="M5.5 20V11a6.5 6.5 0 0 1 13 0v9"/><path d="M10.4 10.2v5.6l4.6-2.8z" fill="currentColor" stroke="none"/><path d="M3.5 20h17"/>',   // the gate, and a way on
  '♪': '<path d="M4.8 15.5V12a7.2 7.2 0 0 1 14.4 0v3.5"/><rect x="3.6" y="14" width="3.6" height="6" rx="1.3"/><rect x="16.8" y="14" width="3.6" height="6" rx="1.3"/>',   // listening
  '✥': '<path d="M12 3.5v17M3.5 12h17M9.4 6.1 12 3.5l2.6 2.6M9.4 17.9l2.6 2.6 2.6-2.6M6.1 9.4 3.5 12l2.6 2.6M17.9 9.4l2.6 2.6-2.6 2.6"/>',   // moving
  '→': '<path d="M3.5 12h16M14.5 7l5 5-5 5"/>',                                                                                  // going on
  '⌂': '<path d="M5.5 20V11a6.5 6.5 0 0 1 13 0v9"/><circle cx="12" cy="11" r="2.2" fill="currentColor" stroke="none"/><path d="M3.5 20h17"/>' };   // back to the room
const guideIcon = k => GUIDE_IC[k] ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${GUIDE_IC[k]}</svg>` : null;
export function roomGuide({ texts, lang, onCredits, onClose }){ cardCss(); let first = false; const dlg = mk('dialog', 'gcard guide'); dlg.setAttribute('aria-labelledby', 'gguide-h'); document.body.append(dlg);
  const draw = () => { const t = texts[lang] || texts.en; dlg.replaceChildren(); const h = mk('h2', '', t.title); h.id = 'gguide-h'; const ul = mk('ul');
    for (const [ic, hd, tx] of t.items){ const li = mk('li'), svg = guideIcon(ic), i = mk('span', 'ic', svg ? '' : ic), b = mk('span'); if (svg) i.innerHTML = svg; i.setAttribute('aria-hidden', 'true'); b.append(mk('b', '', hd), tx); li.append(i, b); ul.append(li); }
    const go = mk('button', 'go', first && t.goFirst || t.go); go.type = 'button'; go.onclick = () => dlg.close(); const acts = mk('div', 'acts'); acts.append(go); dlg.append(mk('div', 'kick', t.kick), h, mk('p', '', t.lead), ul, acts);
    if (onCredits){ const c = mk('button', 'lk', t.credits); c.type = 'button'; c.onclick = onCredits; acts.append(c); } };
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); dlg.addEventListener('close', () => onClose && onClose()); draw();
  return { open(asWelcome = false){ first = asWelcome; draw(); if (!dlg.open) dlg.showModal(); dlg.querySelector('.go').focus({ preventScroll: true }); },   // asWelcome: the first visit, when the card opens by itself
    close(){ if (dlg.open) dlg.close(); }, setLang(l){ lang = l; draw(); }, isOpen: () => dlg.open, dlg }; }

// F-030 (Compliance council, 29 Nov): the credits of the pictures must be within the visitor's reach on the page that shows them, the small
// views of the next gallery's walls included. Founder (29 Nov, 16:08 and 16:32): not over the view, but in each gallery's "?": the credits
// of that gallery's pictures, and no wording about pictures seen from a distance. So the list opens on the gallery's own pictures and says
// once that pictures are shown reduced; a line at its foot leads to the list of the gallery next door, whose walls can be seen from here. For each picture: what it is, who made it, its source and its licence, read from the same
// record as the wall plates. One piece of code for every gallery.
const PC_T = { en: { title: r => `Picture credits: ${r}`, lead: 'Every picture shown in this gallery, with its creator, its source and its licence. Each picture also carries its credit on its plate. The pictures are shown reduced in size.', also: 'Credits of the gallery next door:', back: r => `← ${r}`, close: 'Close', lic: 'Licence', src: 'Source',
    fail: 'The list could not be loaded. The same credits are on each plate in the gallery itself.' },
  fr: { title: r => `Crédits des images : ${r}`, lead: 'Toutes les images montrées dans cette galerie, avec leur auteur, leur source et leur licence. Chaque image porte aussi son crédit sur son cartel. Les images sont montrées en taille réduite.', also: 'Crédits de la galerie voisine :', back: r => `← ${r}`, close: 'Fermer', lic: 'Licence', src: 'Source',
    fail: 'La liste n’a pas pu être chargée. Les mêmes crédits figurent sur chaque cartel dans la galerie elle-même.' } };
export function pictureCredits({ own, others = [], lang }){ cardCss(); const T = () => PC_T[lang] || PC_T.en, all = [own, ...others], data = all.map(() => null), asked = all.map(() => false); let cur = 0;
  const dlg = mk('dialog', 'gcard credits'); dlg.setAttribute('aria-labelledby', 'gcred-h'); document.body.append(dlg);
  const load = k => { if (asked[k]) return; asked[k] = true; fetch(all[k].url, { cache: 'no-cache' }).then(r => r.json()).then(j => { data[k] = j; draw(); }).catch(() => { data[k] = false; draw(); }); };
  const name = k => all[k].room[lang] || all[k].room.en, show = k => { cur = k; load(k); draw(); dlg.scrollTop = 0; const f = dlg.querySelector('.foot button, .x'); f && f.focus({ preventScroll: true }); };
  function draw(){ const t = T(), d = data[cur]; dlg.replaceChildren(); const x = mk('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', t.close); x.onclick = () => dlg.close(); const h = mk('h2', '', t.title(name(cur))); h.id = 'gcred-h'; dlg.append(x, h, mk('p', '', t.lead));
    if (d === false) dlg.append(mk('p', '', t.fail)); else if (d){ const ol = mk('ol'); for (const v of [...Object.values(d.plates || {}), ...Object.values(d.portraits || {})]){ const li = mk('li', '', (v.shown && (v.shown[lang] || v.shown.en) || '').replace(/^(Shown|Montré)\s*:\s*/, '').replace(/^./, c => c.toUpperCase()));
        const lic = v.licence || '', cr = (v.credit || '').replace(new RegExp('\\s*·\\s*' + lic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'i'), ''), c = mk('span', 'c', cr + ' · ');   // some credits already end with the licence: it is said once, as a link
        if (v.licenceUrl){ const a = mk('a', '', t.lic + ': ' + lic); a.href = v.licenceUrl; a.target = '_blank'; a.rel = 'noopener'; c.append(a); } else c.append(t.lic + ': ' + lic);
        if (v.sourcePage){ const a = mk('a', '', t.src); a.href = v.sourcePage; a.target = '_blank'; a.rel = 'noopener'; c.append(' · ', a); } li.append(c); ol.append(li); } dlg.append(ol); }
    const foot = mk('p', 'foot', cur === 0 ? (others.length ? t.also + ' ' : '') : '');
    all.forEach((S, k) => { if (k === cur || (cur !== 0 && k !== 0)) return; const b = mk('button', 'lk', cur === 0 ? name(k) : t.back(name(0))); b.type = 'button'; b.onclick = () => show(k); foot.append(b, ' '); }); if (foot.childNodes.length) dlg.append(foot); }
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); draw();
  return { open(){ cur = 0; load(0); draw(); if (!dlg.open) dlg.showModal(); }, setLang(l){ lang = l; draw(); }, isOpen: () => dlg.open, dlg }; }

// F-026: pictures that belong to rooms the visitor has not reached yet can wait. later(fn, group) keeps fn until its group is released
// ('near': the corridor paintings, wanted as soon as the visitor is inside; 'far': everything further on); a page that never holds
// gets everything at once.
const HELD = { near: [], far: [] }; let holding = false;
export function holdPictures(){ holding = true; }
export function later(fn, group = 'far'){ if (holding && HELD[group]) HELD[group].push(fn); else fn(); }
export function releasePictures(group = 'far'){ HELD.near.splice(0).forEach(f => f()); if (group !== 'far') return; holding = false; HELD.far.splice(0).forEach(f => f()); }

export function muralMaterial(url, onload){ const c = document.createElement('canvas'); c.width = 2048; c.height = 683; const g = c.getContext('2d');
  g.fillStyle = '#efe9de'; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const im = new Image(); im.decoding = 'async'; im.onload = () => { g.drawImage(im, 0, 0, c.width, c.height);
    const txt = 'Illustration décorative générée par IA, pas un document historique · AI-generated decorative illustration, not a historical record';
    g.font = '500 17px Outfit, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'; const w = g.measureText(txt).width + 22;
    g.fillStyle = 'rgba(251,250,247,.78)'; g.fillRect(c.width - w - 14, c.height - 40, w, 28); g.fillStyle = '#4a4036'; g.fillText(txt, c.width - w - 3, c.height - 20);
    t.needsUpdate = true; onload?.(); };
  later(() => { im.src = url; }, 'near');
  return new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: new THREE.Color(.97, .965, .95), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }

// =====================================================================================================================
// The grounds (founder, 29 Nov): a lawn under the whole site and, through the Main Pavilion's middle gate, the park. The park is a
// picture the founder supplied (20:12: "use the image attached as background for the park. It will be more realistic"), shown as
// scenery, not as a record: it is laid on a curved screen far beyond the terrace, centred on the Pavilion, at its own angle of view,
// its horizon at eye height. In front of the screen the lawn is left out, so the picture's own path and flower beds are what one sees
// below the horizon; its edges melt into the panorama. Both draw raw colour like the panorama (no tone mapping), so they match it.
const NOISE = `
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ return .55 * vn(p) + .3 * vn(p * 2.3 + 7.1) + .15 * vn(p * 5.9 - 3.7); }`;
// the lawn: one disc under everything, darker towards the horizon so it meets the panorama's forest; cut: {az, half, r0}, the sector
// (azimuth round the Pavilion, radians, and the radius where it starts) left open for the park's picture
export function buildLawn(SC, { radius = 340, y = -0.03, cut = null } = {}){
  const mat = new THREE.ShaderMaterial({ uniforms: { uA: { value: new THREE.Color('#7da552') }, uB: { value: new THREE.Color('#5c8a3e') }, uFar: { value: new THREE.Color('#58784a') },
      uCut: { value: new THREE.Vector3(cut ? cut.az : 0, cut ? cut.half : -1, cut ? cut.r0 : 1e9) } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform vec3 uA, uB, uFar, uCut; ${NOISE}
      void main(){ float az = atan(vW.z, vW.x), da = abs(mod(az - uCut.x + 3.14159265, 6.2831853) - 3.14159265);
        if (da < uCut.y && length(vW.xz) > uCut.z) discard;   // the park's picture is seen there
        float n = fbm(vW.xz * .045), m = fbm(vW.xz * .6 + 3.);
        vec3 c = mix(uB, uA, smoothstep(.25, .75, n)) * (.9 + .2 * m);
        float d = length(vW.xz - cameraPosition.xz); c = mix(c, uFar, smoothstep(60., 260., d)); gl_FragColor = vec4(c * .92, 1.); }` });
  const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 96), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = -1; SC.add(m); return m; }

// the park's picture on a curved screen: az = direction it faces from the Pavilion's centre (radians), hfov = the picture's width
// in degrees, horizon = the picture's horizon from its top (0…1), eye = eye height, radius in metres
export function buildBackdrop(SC, { image, az, hfov = 100, horizon = .55, eye = 1.62, radius = 150, aspect = 1672 / 941, onLoad }){
  const H = hfov * Math.PI / 180, V = 2 * Math.atan(Math.tan(H / 2) / aspect * 1.0), NU = 64, NV = 32, P = [], UV = [], I = [];
  // a cylinder section: each column at its own azimuth; each row at the height that puts the picture's row at its own angle
  // (a pinhole picture: rows are evenly spaced in tan(angle), columns in tan(angle) across the centre)
  const tH = Math.tan(H / 2), tV = tH / aspect, top = horizon, bot = 1 - horizon;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++){ const u = i / NU, v = j / NV, xs = (u * 2 - 1) * tH, a = az + Math.atan(xs);
    const ys = (top - v) * 2 * tV, d = radius / Math.cos(Math.atan(xs)), y = eye + ys * radius;   // same height at every column: the screen is upright
    P.push(Math.cos(a) * radius, y, Math.sin(a) * radius); UV.push(1 - u, 1 - v); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++){ const k = j * (NU + 1) + i; I.push(k, k + 1, k + NU + 1, k + 1, k + NU + 2, k + NU + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  const tex = new THREE.TextureLoader().load(image, () => onLoad?.()); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { tP: { value: tex } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D tP;
      void main(){ vec3 c = texture2D(tP, vUv).rgb;
        float e = smoothstep(0., .07, vUv.x) * smoothstep(1., .93, vUv.x) * smoothstep(1., .9, vUv.y);   // the sides and the top melt into the panorama
        gl_FragColor = vec4(c, e); }` });
  const m = new THREE.Mesh(g, mat); m.renderOrder = -2; m.frustumCulled = false; SC.add(m); return m; }

// D-089 (founder, 13 Dec 2026: "some slight freeze in the images ... in corridor 2 ... corridor 1"): a picture or a program met for the first
// time is sent to the graphics card at the moment it is first drawn, which can hold a frame up. This sends every texture of the scene there and
// prepares every program, at a quiet moment chosen by the page (a texture whose picture has not arrived yet is sent at its first drawing).
export function warmGPU(R, SC, CAM){ try { R.compile(SC, CAM); } catch (e) {} const seen = new Set();
  SC.traverse(o => { const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of ms){ for (const k of ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'envMap', 'lightMap', 'bumpMap'])
        if (m[k] && m[k].isTexture) seen.add(m[k]);
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u && u.value && u.value.isTexture) seen.add(u.value); } });
  for (const t of seen){ const im = t.image; if (!im || (im.width === 0) || (im.complete === false)) continue; try { R.initTexture(t); } catch (e) {} } return seen.size; }
