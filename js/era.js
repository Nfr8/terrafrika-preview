// The museum's time, for every room (founder, 12 Dec 2026). Two things, both read from config/museum.json, so a new gallery
// gets them from its entry alone, with no code:
//   1. dates in the floor: each gallery's span engraved in bronze at its doorway ("600–1100"), the year crossed between two
//      galleries engraved in the middle of the corridor ("1100"), an exhibition's name where its corridor ends;
//   2. light that follows history, not a clock: the museum's day runs from dawn in Gallery I to evening in Gallery VIII. Inside a
//      gallery the light moves from that room's start to its end as the visitor walks from one door to the other. The light
//      depends only on where the visitor stands, so a room always has the same light, in any order of visit, with nothing saved.
// The Main Pavilion and the exhibitions keep the initial daylight. Pictures on the walls are not lit by it: they keep their colours.
// To go back to the initial daylight everywhere: "eraLight": false under "light" in config/museum.json (or ?light=fixed).
import * as THREE from 'three';

// a gallery's era: { volume, years: [from, to] } in its museum.json entry; the day of volume n runs from (n - 1) / 8 to n / 8
export const eraOf = (CFG, id) => { const g = CFG.galleries.find(x => x.id === id); return g && g.era && g.era.volume ? g : null; };
const span = G => [(G.era.volume - 1) / 8, G.era.volume / 8];

// the museum's day: tint of the sky and the sun, and a gain, at dawn, morning, midday, afternoon and evening
// kept gentle: Gallery I is white marble and light (D-077), and the walls must stay white at every hour
const DAY = [[0, [1.06, .975, .91], .9], [.25, [1.07, .98, .89], .92], [.5, [1, 1, 1.03], 1], [.75, [1.05, .975, .9], .95], [1, [1.1, .92, .8], .86]];
const NEUTRAL = { tint: [1, 1, 1], gain: 1 };
export function lightOfDay(d){ d = Math.min(1, Math.max(0, d)); let i = 0; while (i < DAY.length - 2 && d > DAY[i + 1][0]) i++;
  const [d0, t0, g0] = DAY[i], [d1, t1, g1] = DAY[i + 1], k = (d - d0) / (d1 - d0), s = k * k * (3 - 2 * k);
  return { tint: t0.map((v, j) => v + (t1[j] - v) * s), gain: g0 + (g1 - g0) * s }; }
const mix = (A, B, k) => ({ tint: A.tint.map((v, j) => v + (B.tint[j] - v) * k), gain: A.gain + (B.gain - A.gain) * k });

// the arch a room is entered by (its entrance, or the passage back to the room it joins) and the arch it is left by, towards the next volume
function doors(CFG, G, gal){ const E = gal.arches.find(a => a.role === 'entrance') || (G.joins && gal.arches.find(a => a.to === G.joins.gallery)) || gal.arches[0];
  const v = G.era ? G.era.volume : 0, X = gal.arches.find(a => a !== E && a.to && (eraOf(CFG, a.to)?.era.volume || 0) > v) || gal.arches.find(a => a !== E && a.role === 'passage');
  return { E, X }; }

// rooms: [{ G, gal, grp }] as each page builds them (grp: the room's group in the scene, or null when the room sits at the origin)
// tint: the shared uniform of the daylit materials (SKY_TINT in js/gallery.js); skyGain: the page's own; sun: the page's sun, if any
export function eraLight(CFG, rooms, { tint, skyGain, sun = null, query = new URLSearchParams(location.search) } = {}){
  const off = (CFG.light && CFG.light.eraLight === false) || query.get('light') === 'fixed';
  const G0 = skyGain.value, S0 = sun ? { c: sun.color.clone(), i: sun.intensity } : null, v = new THREE.Vector3();
  const R = rooms.filter(r => r && r.gal).map(r => { const { E, X } = doors(CFG, r.G, r.gal), pE = r.gal.pt(E.t, 1, 0), pX = X ? r.gal.pt(X.t, 1, 0) : null;
    return { ...r, a: r.G.module.a, b: r.G.module.b, E, X, pE, pX }; });
  // the light of a room at its position u (0 at the door it is entered by, 1 at the door towards the next volume)
  const roomLight = (G, u) => { const g = G && G.era && G.era.volume ? G : null; if (!g) return NEUTRAL; const [d0, d1] = span(g); return lightOfDay(d0 + (d1 - d0) * u); };
  const at = p => {
    for (const r of R){ const q = r.grp ? r.grp.worldToLocal(v.copy(p)) : v.copy(p);
      if ((q.x / r.a) ** 2 + (q.z / r.b) ** 2 <= 1){ let u = .5; if (r.pX){ const dx = r.pX.x - r.pE.x, dz = r.pX.z - r.pE.z; u = Math.min(1, Math.max(0, ((q.x - r.pE.x) * dx + (q.z - r.pE.z) * dz) / (dx * dx + dz * dz))); }
        return roomLight(r.G, u); } }
    // a corridor: the light passes from the room it leaves to the room it leads to
    for (const r of R) for (const pa of r.gal.passages){ const q = r.grp ? r.grp.worldToLocal(v.copy(p)) : v.copy(p), A = pa.arch, no = r.gal.wallNormalOut(A.t), o = r.gal.pt(A.t, 1, 0);
      const s = (q.x - o.x) * no.x + (q.z - o.z) * no.z, side = Math.abs((q.x - o.x) * -no.z + (q.z - o.z) * no.x), L = A.length || 7.5;
      if (s < -.5 || s > L + .5 || side > A.hw + .3) continue;
      const T = CFG.galleries.find(g => g.id === A.to), here = roomLight(r.G, A === r.X ? 1 : 0), fwd = T && T.era && r.G.era ? T.era.volume > r.G.era.volume : true;
      return mix(here, roomLight(T, fwd ? 0 : 1), Math.min(1, Math.max(0, s / L))); }
    return NEUTRAL; };
  let last = '';
  return { off, at,
    // call before each drawing with the camera's world position; returns true when the light changed
    update(p){ if (off) return false; const Lt = at(p), key = Lt.tint.map(x => x.toFixed(3)).join() + Lt.gain.toFixed(3); if (key === last) return false; last = key;
      tint.value.set(...Lt.tint); skyGain.value = G0 * Lt.gain;
      if (sun){ sun.color.setRGB(S0.c.r * Lt.tint[0], S0.c.g * Lt.tint[1], S0.c.b * Lt.tint[2]); sun.intensity = S0.i * Lt.gain; }
      return true; } };
}

// ---------- dates in the floor ----------
const BRONZE = '#a8854f', BRONZE_DARK = '#7d6036';
const yearsText = G => { const y = G.era && G.era.years; return y && y[0] != null ? (y[1] != null ? `${y[0]}–${y[1]}` : null) : null; };
function plate(text, small, lang, w){ const c = document.createElement('canvas'), W = 1024, H = small ? 300 : 220; c.width = W; c.height = H; const g = c.getContext('2d');
  const draw = () => { g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const big = typeof text === 'function' ? text(lang.v) : text, sm = typeof small === 'function' ? small(lang.v) : small;
    const fit = (s, px, weight, family, maxW) => { let f = px; do { g.font = `${weight} ${f}px ${family}`; f -= 4; } while (g.measureText(s).width > maxW && f > 20); };
    // engraved: a darker cut a pixel under the bronze, so the letters read as set into the stone
    const cut = (s, x, y) => { g.fillStyle = BRONZE_DARK; g.fillText(s, x, y + 3); g.fillStyle = BRONZE; g.fillText(s, x, y); };
    if (sm){ fit(sm.toUpperCase().split('').join(String.fromCharCode(8202)), 52, 500, 'Outfit, Helvetica, Arial, sans-serif', W - 80); cut(sm.toUpperCase().split('').join(String.fromCharCode(8202)), W / 2, 70); }
    // the years in Outfit, whose figures stand on the line (Playfair's old-style figures read 1100 as "IIOO" on the floor)
    const isYear = /^[0-9–\s]+$/.test(big), fam = isYear ? 'Outfit, Helvetica, Arial, sans-serif' : '"Playfair Display", Georgia, serif', bigS = isYear ? big.split('').join(String.fromCharCode(8202)) : big;
    fit(bigS, sm ? 150 : 170, isYear ? 300 : 400, fam, W - 60); cut(bigS, W / 2, sm ? 240 : 170); tex.needsUpdate = true; };
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; draw();
  return { tex, draw, aspect: W / H, w }; }
// a flat plate on the floor: centre c, forward f (the way the visitor walks as they read it), width w
function floorQuad(c, f, w, aspect){ const h = w / aspect, r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), p = [], y = .009;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]){ const q = c.clone().addScaledVector(r, sx * w / 2).addScaledVector(f, sy * h / 2); p.push(q.x, y, q.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) g.setIndex([0, 1, 2, 0, 2, 3]); return g; }

// the engravings of one room, in its own frame: add each returned mesh to the room's group (or the scene); relabel() after a change of language
export function floorDates(CFG, G, gal, lang, { exits = true } = {}){ const L = { v: lang }, out = [], plates = [], lz = o => (o && (o[L.v] || o.en)) || '';
  const mat = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false });
  const put = (pl, c, f) => { const m = new THREE.Mesh(floorQuad(c, f, pl.w, pl.aspect), mat(pl.tex)); m.renderOrder = 1; out.push(m); plates.push(pl); };
  if (G.era && G.era.volume){ const { E } = doors(CFG, G, gal), nIn = gal.wallNormalOut(E.t).negate();
    // at the door it is entered by: the room's span, or its theme when it has no years, under its name
    const pl = plate(l => yearsText(G) || lz(G.theme), l => lz(G.title), L, Math.min(3.6, E.hw * 1.6));
    // inside the bronze double line that runs 1.7 to 1.8 m from the wall, with a clear margin: no line crosses the letters (founder, 13 Dec)
    put(pl, gal.pt(E.t, 1, 0).addScaledVector(nIn, 2.3 + pl.w / pl.aspect / 2), nIn); }
  if (exits) for (const pa of gal.passages){ const A = pa.arch, T = CFG.galleries.find(g => g.id === A.to), no = gal.wallNormalOut(A.t), Ln = A.length || 7.5; if (!T) continue;
    if (G.era && T.era && G.era.years && T.era.years){
      // the year crossed between two galleries, in the middle of the corridor, read in the order of the volumes. The room before
      // engraves it, so a corridor that two pages build from either end carries it once, at the same place
      const y = T.era.volume > G.era.volume && G.era.years[1] === T.era.years[0] ? G.era.years[1] : null;
      if (y != null) put(plate(String(y), null, L, Math.min(2.4, A.hw * 1.1)), gal.pt(A.t, 1, 0).addScaledVector(no, Ln / 2), no); }
    else if (!T.era && T.title && !(G.era)){
      // an exhibition: its name where its corridor ends
      put(plate(l => lz(T.title), l => lz(T.theme), L, Math.min(3.2, A.hw * 1.5)), gal.pt(A.t, 1, 0).addScaledVector(no, Ln - 2.2), no); } }
  return { meshes: out, relabel(l){ L.v = l; plates.forEach(p => p.draw()); } }; }
