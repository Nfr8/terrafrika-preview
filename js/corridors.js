// The corridors between rooms (founder, 12 Dec 2026; D-084): the paintings give way to two panels that answer to the visitor's steps.
//   map: a map of Africa that changes as one walks. Between two galleries it passes from the first gallery's atlas to the second's
//        (names, routes and spans as each atlas holds them, after the UNESCO volume); on the way to Gallery I its places appear,
//        from the youngest to the oldest, as the well takes the visitor back in time.
//   voice: a passage of a source of the period, in its own script, with Terrafrika's translation and its reference, lit letter by
//        letter as one passes; or, where the period has no writing, a sentence of Terrafrika's own, never shown as a quotation.
// What goes on each wall is read from config/museum.json (an arch's "panels": the data files, the map's caption and its source
// note) and the data files it names: nothing here is content.
import * as THREE from 'three';

// T.org.design (13 Dec 2026, founder: "the design is not the most beautiful one"): the panels are inscriptions set into the corridor's
// plaster, in the museum's own materials, the bronze of the floor's inlaid lines and engraved dates for lines and small capitals, ink
// for what is read; no paper, no frame, no photograph. Brand colours (css/brand.css): ink #111111, stone #5d574e, champagne text #7a6338.
const PAPER = '#ffffff', INK = '#1d1915', STONE = '#5d574e', BRONZE = '#a8854f', CUT = '#7d6036', CHAMP = '#7a6338', ROUTE = 'rgba(168,133,79,.75)', SERIF = '"Playfair Display", Georgia, serif', SANS = 'Outfit, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
const ARABIC = '"Noto Naskh Arabic", "Amiri", "Geeza Pro", "Al Bayan", "Traditional Arabic", "Times New Roman", serif';
const json = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
const smooth = k => k * k * (3 - 2 * k);

// wrap text into lines of at most w pixels (by words)
function lines(g, text, w){ const out = []; let cur = ''; for (const word of text.split(/\s+/)){ const t = cur ? cur + ' ' + word : word; if (g.measureText(t).width > w && cur){ out.push(cur); cur = word; } else cur = t; } if (cur) out.push(cur); return out; }

export function corridorPanels(CFG, { lang, dirty = () => {} }){
  const L = { v: lang }, lz = o => typeof o === 'string' ? o : (o && (o[L.v] || o.en)) || '', panels = [];
  const atlases = {}, data = { voices: {}, sites: {}, outline: {} };
  const load = async () => {
    // every file the panels name: atlases, lists of places, voices, the outline of the continent
    const want = new Set(), sites = new Set(), voices = new Set(), outlines = new Set();
    for (const g of CFG.galleries) for (const a of (g.module && g.module.arches) || []) for (const k of Object.values(a.panels || {})){ (k.atlas || []).forEach(u => want.add(u)); if (k.sites) sites.add(k.sites); if (k.file) voices.add(k.file); if (k.outline) outlines.add(k.outline); }
    await Promise.all([...want].map(async u => { atlases[u] = await json(u); }));
    for (const u of sites) data.sites[u] = (await json(u))?.marks || [];
    for (const u of voices) data.voices[u] = (await json(u))?.voices || {};
    // the Arabic of the voices is set in Noto Naskh Arabic (SIL Open Font License, fonts/noto-naskh-arabic-OFL.txt), loaded only when a
    // voice is in Arabic: without it each device picked its own fallback, and one test browser drew the passage half in italics
    if (Object.values(data.voices).some(f => Object.values(f).some(x => x.lang === 'ar'))) try { const f = new FontFace('Noto Naskh Arabic', 'url(fonts/noto-naskh-arabic-arabic-400-normal.woff2)', { unicodeRange: 'U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC' }); document.fonts.add(await f.load()); } catch (e) {}
    for (const u of outlines){ const o = await json(u); if (o) data.outline[u] = { ...o, africaPath: new Path2D(o.africa.d), landPath: new Path2D(o.land || '') }; }
    panels.forEach(p => p.draw()); dirty(); };
  const ready = load();

  // a passage is watched once, whatever panels it carries: where its axis starts (o), where it points (no), how long it is (L)
  const watched = new Map();
  function watch(room, passage){ if (watched.has(passage)) return watched.get(passage); const A = passage.arch;
    const W = { room, passage, o: room.gal.pt(A.t, 1, 0), no: room.gal.wallNormalOut(A.t), L: A.length || 7.5, hw: A.hw, inside: false, from0: true, best: 0, panels: [] };
    watched.set(passage, W); return W; }

  function make(room, passage, side){ const spec = passage.arch.panels[side], geo = passage.murals[side], sz = geo.userData || { len: 9, hgt: 2.5 };
    const W = 2048, H = Math.round(W * sz.hgt / sz.len), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // k runs from 0 at the far side of spec.to to 1 at spec.to; for this passage, its room may be either end
    const toHere = spec.to && spec.to === room.G.id;
    const P = { spec, k: 0, toHere, canvas: c, room, passage, side, geo,
      draw(){ g.clearRect(0, 0, W, H); if (spec.kind === 'map') drawMap(g, W, H, spec, this.k); else drawVoice(g, W, H, spec, this.k); tex.needsUpdate = true; },
      set(k){ k = Math.round(k * 80) / 80; if (k === this.k) return false; this.k = k; this.draw(); return true; } };
    mat.userData.panel = P; watch(room, passage).panels.push(P); panels.push(P); P.draw(); return mat; }

  // ---------- drawing: the shared marks ----------
  // After the T.org.design council (13 Dec 2026, AI-assisted, independent of the crew): the wall gives one glance (kicker, years, the map,
  // one line) and the reading view the rest; the map shows the coasts facing Africa and the seas; the stop settles on one atlas; names keep
  // a halo of the ground they are set on, so the coastline never runs through them.
  const HS = String.fromCharCode(8202), spaced = t => t.toUpperCase().split('').join(HS), WALL = 'rgba(240,236,229,.92)';
  // inlaid bronze: a darker cut under the metal, as the floor's dates (era.js)
  const inlay = (g, draw, d = 2) => { g.save(); g.fillStyle = g.strokeStyle = CUT; g.translate(0, d); draw(); g.restore(); g.save(); g.fillStyle = g.strokeStyle = BRONZE; draw(); g.restore(); };
  const kicker = (g, t, x, y, px, maxW) => { g.font = `500 ${px}px ${SANS}`; g.textAlign = 'left'; let f = px, st = spaced(t); while (maxW && g.measureText(st).width > maxW && f > px * .6){ f -= 1; g.font = `500 ${f}px ${SANS}`; } g.fillStyle = CHAMP; g.fillText(st, x, y); };   // champagne text, #7a6338 (council F13)
  // the horizon: one fine bronze line
  const horizon = (g, x0, x1, y, wpx) => inlay(g, () => { g.lineWidth = wpx; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }, wpx * .6);
  // a line of type fitted to a width (the years never run off their column)
  const fitText = (g, t, x, y, px, weight, fam, maxW) => { let f = px; g.font = `${weight} ${f}px ${fam}`; while (g.measureText(t).width > maxW && f > 10){ f -= 2; g.font = `${weight} ${f}px ${fam}`; } g.fillText(t, x, y); };

  // ---------- the map ----------
  // data/africa-map.json: one equirectangular frame (x = (lon - x0) k, y = (y1 - lat) k) holding Africa's outline (at an offset) and the land around it
  function frame(spec, box){ const O = data.outline[spec.outline]; if (!O) return null; const [, , vw, vh] = O.viewBox, sc = Math.min(box.w / vw, box.h / vh);
    const ox = box.x + (box.w - vw * sc) / 2, oy = box.y + (box.h - vh * sc) / 2; return { O, sc, ox, oy, box, at: ll => [ox + (ll[0] - O.x0) * O.k * sc, oy + (O.y1 - ll[1]) * O.k * sc] }; }
  function continent(g, F, wpx, seas){ const { O, box } = F; g.save(); g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip(); g.translate(F.ox, F.oy); g.scale(F.sc, F.sc);
    // the facing coasts: a hairline, so that the routes reach land and Africa is not an island
    g.lineJoin = 'round'; g.lineWidth = wpx * .45 / F.sc; g.strokeStyle = 'rgba(125,96,54,.45)'; g.stroke(O.landPath);
    g.translate(O.africa.offset[0], O.africa.offset[1]); g.fillStyle = 'rgba(244,239,229,1)'; g.fill(O.africaPath); g.fillStyle = 'rgba(168,133,79,.08)'; g.fill(O.africaPath);
    g.lineWidth = wpx * 1.2 / F.sc; g.strokeStyle = CUT; g.save(); g.translate(0, wpx * .7 / F.sc); g.stroke(O.africaPath); g.restore(); g.lineWidth = wpx / F.sc; g.strokeStyle = BRONZE; g.stroke(O.africaPath); g.restore();
    // the seas, in spaced small capitals
    // the seas, in spaced small capitals of stone, set in open water (spec.seas may move a name), with a halo of the ground
    for (const sea of seas || []){ const [x, y] = F.at(sea.ll); g.save(); g.translate(x, y); if (sea.rot) g.rotate(sea.rot * Math.PI / 180); g.textAlign = 'center'; g.font = `400 ${wpx * 5.2}px ${SANS}`; const t = spaced(L.v === 'fr' && sea.fr ? sea.fr : lz(sea.name));
      g.lineJoin = 'round'; g.lineWidth = wpx * 1.8; g.strokeStyle = F.halo || WALL; g.strokeText(t, 0, 0); g.fillStyle = STONE; g.fillText(t, 0, 0); g.restore(); } }
  const rn = r => L.v === 'fr' && r.fr ? r.fr : lz(r.name);
  // a name on the map: small capitals in ink (large regions in champagne), with a halo of the ground, kept inside the map's frame
  function label(g, F, text, ll, big, alpha, u, halo){ if (alpha < .02) return; const [x0, y] = F.at(ll), fs = (big ? 14 : 11.5) * u, t = big ? spaced(text) : text.toUpperCase();
    g.save(); g.globalAlpha = alpha; g.font = `${big ? 400 : 500} ${fs}px ${SANS}`; const w = g.measureText(t).width, x = Math.min(F.box.x + F.box.w - w / 2 - 2, Math.max(F.box.x + w / 2 + 2, x0));
    g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = fs * .32; g.strokeStyle = halo; g.strokeText(t, x, y + fs * .35); g.fillStyle = big ? CHAMP : INK; g.fillText(t, x, y + fs * .35); g.restore(); }
  // the names of one atlas, African places first, then north to south; for the reading view
  function atlasNames(at, F){ const c = document.createElement('canvas').getContext('2d'), O = F && F.O;
    const inAfrica = r => { if (!O) return true; const x = (r.ll[0] - O.x0) * O.k - O.africa.offset[0], y = (O.y1 - r.ll[1]) * O.k - O.africa.offset[1]; if (r.ll[1] > 36 || (r.ll[0] > 42 && r.ll[1] > 12.5)) return false; for (const [dx, dy] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) if (c.isPointInPath(O.africaPath, x + dx, y + dy)) return true; return false; };   // Iberia and Arabia are not Africa; a coastal label may sit just off the coast
    const R = (at.regions || []).map(r => ({ n: rn(r), af: inAfrica(r), lat: r.ll[1] })); return R.sort((a, b) => (b.af - a.af) || (b.lat - a.lat)).map(r => r.n); }
  // two layouts: on the wall, the map on the left and the text beside it (U the strip's height); in the reading view the map above and
  // its years under it, larger (U then nearly the width), the names and notes following as text
  function drawMap(g, W, H, spec, k, halo = WALL, bare = false){ const tall = H > W * .7, U = tall ? W / 1.1 : H, pad = tall ? W * .05 : U * .06;
    const box = tall ? { x: pad, y: pad, w: W - 2 * pad, h: W * .86 } : { x: H * .05, y: H * .05, w: H * .9 * 1.06, h: H * .9 }, F = frame(spec, box);
    const tx = tall ? pad * 1.5 : box.x + box.w + H * .1, T0 = tall ? box.y + box.h + pad * .6 : 0, tw = tall ? W - 3 * pad : W - tx - H * .06, u = tall ? W / 320 : Math.max(1.4, U / 380), xr = tx + tw;
    const A = spec.atlas && atlases[spec.atlas[0]], B = spec.atlas && atlases[spec.atlas[1]];
    if (F){ F.halo = halo; continent(g, F, 1.7 * u, (spec.seas || (A || {}).seas || []).map(x => ({ ...x }))); }
    if (spec.atlas){ if (!A || !B || !F) return;
      // routes of one atlas give way to the other's; a name both atlases hold moves from its old place to its new one, drawn once in the
      // first atlas's spelling, and a name only one holds fades out or in
      const e = smooth(k), routes = (at, alpha) => { if (alpha < .02) return; g.save(); g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip(); g.globalAlpha = alpha; g.strokeStyle = ROUTE; g.lineWidth = 1.6 * u; g.setLineDash([2 * u, 4 * u]); g.lineCap = 'round';
        for (const r of at.routes || []){ g.beginPath(); r.forEach((pt, i) => { const [x, y] = F.at(pt); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); } g.restore(); };
      routes(A, 1 - e); routes(B, e);
      const kq = n => lz(n).toLowerCase().replace(/q/g, 'k'), mA = new Map((A.regions || []).map(r => [kq(r.name), r])), mB = new Map((B.regions || []).map(r => [kq(r.name), r]));
      for (const [kk, a] of mA){ const b = mB.get(kk); if (b) label(g, F, rn(a), [a.ll[0] + (b.ll[0] - a.ll[0]) * e, a.ll[1] + (b.ll[1] - a.ll[1]) * e], ((a.size || 1) + ((b.size || 1) - (a.size || 1)) * e) > 1.5, 1, u, halo); else label(g, F, rn(a), a.ll, (a.size || 1) > 1.5, 1 - e, u, halo); }
      for (const [kk, b] of mB) if (!mA.has(kk)) label(g, F, rn(b), b.ll, (b.size || 1) > 1.5, e, u, halo);
      const GA = CFG.galleries.find(x => x.id === spec.from), GB = CFG.galleries.find(x => x.id === spec.to), yrs = G => G.era && G.era.years ? G.era.years.join('–') : lz(G.theme);
      // the title and the span change in a short stretch round the middle of the change (one goes, then the other comes)
      const out = smooth(Math.min(1, Math.max(0, (k - .4) / .09))), inn = smooth(Math.min(1, Math.max(0, (k - .51) / .09))), twin = draw => { g.save(); g.globalAlpha = 1 - out; draw(0); g.restore(); g.save(); g.globalAlpha = inn; draw(1); g.restore(); };
      twin(i => kicker(g, lz([GA, GB][i].title) + ' · ' + lz(([A, B][i]).title || ''), tx, T0 + U * .16, Math.round(U * .038), tw));
      horizon(g, tx, xr, T0 + U * .22, 1.6 * u);
      twin(i => { g.fillStyle = INK; g.textAlign = 'left'; fitText(g, yrs([GA, GB][i]).split('').join(HS), tx - U * .01, T0 + U * .5, Math.round(U * (tall ? .17 : .23)), 200, SANS, tw); });
      if (!tall && !bare){ g.fillStyle = STONE; g.textAlign = 'left'; g.font = `400 ${Math.round(U * .042)}px ${SERIF}`; lines(g, lz(spec.caption), tw).slice(0, 2).forEach((ln, i) => g.fillText(ln, tx, U * .67 + i * U * .062));
        g.font = `400 ${Math.round(U * .028)}px ${SANS}`; lines(g, lz(spec.note), tw).slice(0, 2).forEach((ln, i) => g.fillText(ln, tx, U * .88 + i * U * .04)); }
      return; }
    // the places of Gallery I, from the youngest to the oldest as the visitor walks in: each an oculus, a small bronze ring, filled once reached
    const S = data.sites[spec.sites] || []; if (!S.length || !F) return; const ages = S.map(s => s.age), a0 = Math.log(Math.min(...ages)), a1 = Math.log(Math.max(...ages)), now = Math.exp(a0 + (a1 - a0) * k);
    const taken = [], free = r => !taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]), fs = 12.5 * u, rr = 4.2 * u;
    for (const s of [...S].sort((a, b) => a.age - b.age)){ const on = s.age <= now * 1.0001, [x, y] = F.at([s.ll[1], s.ll[0]]); g.save(); g.globalAlpha = on ? 1 : .35;
      g.lineWidth = 1.6 * u; g.strokeStyle = BRONZE; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.stroke(); if (on){ g.fillStyle = BRONZE; g.beginPath(); g.arc(x, y, rr * .55, 0, Math.PI * 2); g.fill(); }
      // the place, not the find: the map names where each was found (well-sites.json "place", else the first part of the name)
      if (on){ g.font = `500 ${fs}px ${SANS}`; const n = lz(s.place) || lz(s.name).split(',')[0], tw2 = g.measureText(n).width, gap = rr + 4 * u;
        const tries = [[x + gap, y + fs * .35, 'left'], [x - gap, y + fs * .35, 'right'], [x + gap * .6, y + fs * 1.5, 'left'], [x + gap * .6, y - fs * .9, 'left'], [x - gap * .6, y + fs * 1.5, 'right'], [x - gap * .6, y - fs * .9, 'right']];
        const bx = ([a, b, al]) => al === 'left' ? [a, b - fs, a + tw2, b + fs * .3] : [a - tw2, b - fs, a, b + fs * .3];
        const pick = tries.find(t => free(bx(t))) || tries[0]; taken.push(bx(pick)); g.textAlign = pick[2]; g.lineJoin = 'round'; g.lineWidth = fs * .32; g.strokeStyle = halo; g.strokeText(n, pick[0], pick[1]); g.fillStyle = INK; g.fillText(n, pick[0], pick[1]); } g.restore(); }
    const G1 = CFG.galleries.find(x => x.id === spec.to) || {};
    kicker(g, lz(G1.title) + ' · ' + lz(G1.theme), tx, T0 + U * .16, Math.round(U * .038), tw); horizon(g, tx, xr, T0 + U * .22, 1.6 * u);
    g.fillStyle = INK; g.textAlign = 'left'; const fy = fmtAge(now); g.font = `200 ${Math.round(U * .13)}px ${SANS}`; lines(g, fy, tw).slice(0, 2).forEach((ln, i) => fitText(g, ln, tx - U * .006, T0 + U * .42 + i * U * .15, Math.round(U * .13), 200, SANS, tw));
    if (!tall && !bare){ g.fillStyle = STONE; g.font = `400 ${Math.round(U * .042)}px ${SERIF}`; lines(g, lz(spec.caption), tw * .9).slice(0, 2).forEach((ln, i) => g.fillText(ln, tx, U * .74 + i * U * .062));
      g.font = `400 ${Math.round(U * .028)}px ${SANS}`; g.fillText(lz(spec.note), tx, U * .92); } }
  const grp3 = (n, sep) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const fmtAge = a => a >= 1e6 ? (L.v === 'fr' ? `il y a ${(a / 1e6).toLocaleString('fr', { maximumFractionDigits: 1 })} millions d’années` : `${(a / 1e6).toLocaleString('en', { maximumFractionDigits: 1 })} million years ago`)
    : (() => { const r = Math.round(a / (a < 2e4 ? 100 : 1000)) * (a < 2e4 ? 100 : 1000); return L.v === 'fr' ? `il y a ${grp3(r, ' ')} ans` : `${grp3(r, ',')} years ago`; })();

  // ---------- the voice ----------
  function drawVoice(g, W, H, spec, k){ const V = (data.voices[spec.file] || {})[spec.voice]; if (!V) return; const x0 = H * .08, w = W - 2 * x0, u = Math.max(1.4, H / 380);
    // the words light up as the visitor passes, word by word, by colour alone (ink, or a faint ink): never another style
    const lit = (text, x, y, font, frac, rtl) => { g.font = font; g.fillStyle = INK; g.globalAlpha = .22; g.fillText(text, x, y); let n = Math.round(text.length * frac); if (n > 0 && n < text.length){ const sp = text.indexOf(' ', n); n = sp < 0 ? text.length : sp; }
      if (n > 0){ g.save(); g.globalAlpha = 1; g.textAlign = rtl ? 'right' : 'left'; g.fillText(text.slice(0, n), x, y); g.restore(); } g.globalAlpha = 1; };
    if (V.kind === 'statement'){ const fs = Math.round(H * .095); g.font = `400 ${fs}px ${SERIF}`; const ls = lines(g, lz(V.text), w * .82), total = ls.join(' ').length, hB = H * .2 + ls.length * fs * 1.32 + H * .12, y0 = Math.max(0, (H - hB) / 2);
      kicker(g, lz(V.label), x0, y0 + H * .1, Math.round(H * .036), w); horizon(g, x0, W - x0, y0 + H * .15, 1.6 * u); let done = 0;
      ls.forEach((ln, i) => { const frac = Math.min(1, Math.max(0, (k * total * 1.15 - done) / ln.length)); g.textAlign = 'left'; lit(ln, x0, y0 + H * .3 + i * fs * 1.32, `400 ${fs}px ${SERIF}`, frac, false); done += ln.length + 1; });
      g.fillStyle = STONE; g.textAlign = 'left'; g.font = `400 ${Math.round(H * .028)}px ${SANS}`; g.fillText(lz(V.credit), x0, y0 + H * .3 + ls.length * fs * 1.32 + H * .02); return; }
    // the block (kicker, the original, the translation, the reference) is set in the middle of the wall's height
    const af = Math.round(H * .072), aFont = `normal 400 ${af}px ${ARABIC}`, tf = Math.round(H * .046), tFont = `400 ${tf}px ${SERIF}`;
    g.font = aFont; const nA = Math.min(3, lines(g, V.original, w).length); g.font = tFont; const nT = Math.min(4, lines(g, lz(V.translation), w * .92).length);
    const hB = H * .17 + nA * af * 1.35 + H * .04 + nT * tf * 1.45 + H * .05 + H * .07, y0 = Math.max(0, (H - hB) / 2) - H * .02;
    kicker(g, (L.v === 'fr' ? 'Les mots du temps · ' : 'In the words of the time · ') + V.author + ', ' + lz(V.when), x0, y0 + H * .1, Math.round(H * .032), w);
    horizon(g, x0, W - x0, y0 + H * .15, 1.6 * u);
    // the original, in its own script and direction: it lights from the right, where it begins
    g.font = aFont; g.direction = V.dir === 'rtl' ? 'rtl' : 'ltr';
    const al = lines(g, V.original, w); let done = 0; const tot = V.original.length;
    al.slice(0, 3).forEach((ln, i) => { const frac = Math.min(1, Math.max(0, (k * tot * 1.2 - done) / ln.length)), y = y0 + H * .27 + i * af * 1.35; if (V.dir === 'rtl'){ g.textAlign = 'right'; lit(ln, W - x0, y, aFont, frac, true); } else { g.textAlign = 'left'; lit(ln, x0, y, aFont, frac, false); } done += ln.length + 1; });
    g.direction = 'ltr'; g.textAlign = 'left';
    // the translation upright, in the reading face (D-053: no italic)
    const tl = (() => { g.font = tFont; return lines(g, lz(V.translation), w * .92); })(), tt = lz(V.translation).length; done = 0;
    const ty = y0 + H * .27 + Math.min(3, al.length) * af * 1.35 + H * .04;
    tl.slice(0, 4).forEach((ln, i) => { const frac = Math.min(1, Math.max(0, ((k - .15) * tt * 1.3 - done) / ln.length)); g.textAlign = 'left'; lit(ln, x0, ty + i * tf * 1.45, tFont, frac, false); done += ln.length + 1; });
    const cy = Math.min(H * .94, ty + Math.min(4, tl.length) * tf * 1.45 + H * .05);
    g.fillStyle = STONE; g.font = `400 ${Math.round(H * .027)}px ${SANS}`; lines(g, lz(V.credit), w).slice(0, 2).forEach((ln, i) => g.fillText(ln, x0, cy + i * H * .037)); }

  // ---------- reading (founder, 13 Dec 2026: "what if someone wants to read?") ----------
  // A walk through a corridor stops at its panels: the gaze turns to the map, then to the words, and the visitor can stop there to read
  // (a tap pauses the walk) or open either panel close up. Scrolling on hurries the walk, stops included, as it hurries any walk.
  const TURN_IN = 1.4, TURN_MID = 1.2, TURN_OUT = 1.2, HOLD = { map: 2.2, voice: 2.8 };
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), Yax = new THREE.Vector3(0, 1, 0), meshes = [];
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // where a walk path (at(d) gives a world point d metres along it, len its length) crosses a corridor with panels: where it enters and
  // leaves it, where it stops (abreast of the panels' middle), and each panel to turn to, the map first
  function stopOn(path){ let best = null;
    for (const W of watched.values()){ const g = W.room.grp; if (g) g.updateMatrixWorld(true);
      const loc = p => g ? g.worldToLocal(v.copy(p)) : v.copy(p), fOf = d => { const q = loc(path.at(d)), dx = q.x - W.o.x, dz = q.z - W.o.z; return { s: dx * W.no.x + dz * W.no.z, lat: Math.abs(dx * -W.no.z + dz * W.no.x) }; };
      let dA = -1, dB = -1; for (let d = 0; d <= path.len; d += .25){ const q = fOf(d); if (q.s >= 0 && q.s <= W.L && q.lat <= W.hw){ if (dA < 0) dA = d; dB = d; } }
      if (dA < 0 || (best && best.dA < dA)) continue;
      const looks = W.panels.map(P => { P.geo.computeBoundingBox(); const cL = P.geo.boundingBox.getCenter(new THREE.Vector3()), sC = (cL.x - W.o.x) * W.no.x + (cL.z - W.o.z) * W.no.z;
        const latS = Math.sign((cL.x - W.o.x) * -W.no.z + (cL.z - W.o.z) * W.no.x) || 1, nL = new THREE.Vector3(W.no.z * latS, 0, -W.no.x * latS);
        const c = g ? g.localToWorld(cL.clone()) : cL.clone(), n = g ? nL.clone().applyAxisAngle(Yax, g.rotation.y) : nL;
        // its tilt: the panel lies on the chord of the vault, its top nearer the corridor's axis than its foot
        const pa = P.geo.attributes.position, nRow = pa.count / 13, b0 = new THREE.Vector3().fromBufferAttribute(pa, 0), t0 = new THREE.Vector3().fromBufferAttribute(pa, pa.count - nRow);
        const tilt = Math.atan2(Math.abs((t0.x - b0.x) * nL.x + (t0.z - b0.z) * nL.z), t0.y - b0.y);
        return { P, c, n, sC, tilt, len: P.geo.userData.len || 9, hgt: P.geo.userData.hgt || 2.5, hold: HOLD[P.spec.kind] || 2.5 }; }).sort((a, b) => (a.P.spec.kind === 'map' ? 0 : 1) - (b.P.spec.kind === 'map' ? 0 : 1));
      if (!looks.length) continue;
      let d = dA, bd = 1e9; for (let x = dA; x <= dB; x += .1){ const e = Math.abs(fOf(x).s - looks[0].sC); if (e < bd){ bd = e; d = x; } }
      const f0 = Math.min(1, Math.max(0, fOf(dA).s / W.L)), f1 = Math.min(1, Math.max(0, fOf(dB).s / W.L));
      const H = TURN_IN + looks.reduce((t, l) => t + l.hold, 0) + TURN_MID * 2 * (looks.length - 1) + TURN_OUT;
      best = { W, dA, dB, d, f0, f1, looks, H }; }
    return best; }
  // the weight of each look at a time tau into the stop (0 to H): it turns in, holds, then turns out before the next turns in
  function weights(ST, tau){ let t = 0; return ST.looks.map((l, j) => { const tin = j ? TURN_MID : TURN_IN, tout = j < ST.looks.length - 1 ? TURN_MID : TURN_OUT, a = t, b = a + tin + l.hold;
    t = b + tout; return Math.min(ease((tau - a) / tin), 1 - ease((tau - b) / tout)); }); }
  // the view during a stop: from the point of the path abreast the panels (at), stepped back across the corridor from the panel looked
  // at, facing it, the field of view wide enough to hold it whole; blended with the walk's own view (yaw, pitch, fov) by the look's weight
  // The view during a stop: from the point of the path abreast the panels (at), stepped back across the corridor from the panel looked at,
  // facing it square: the eyes are raised by the panel's own tilt so that the picture's plane is parallel to the panel, and the panel is
  // moved up the screen by a shift of the lens, not by tilting the eyes (council F2: tilted eyes leaned the letters into a false italic).
  // It is framed whole between 78% and -32% of the screen's height (clear of the header and of the walk's buttons; on a tall screen, stepped
  // further back and wider, since a field of view distorts nothing that lies parallel to the picture) (clear of the walk's buttons) with a margin at the sides. Blended with
  // the walk's own view (yaw, pitch, fov) by the look's weight; shift is in the screen's units (2 = its height)
  function pose(ST, tau, at, base, aspect){ const w = weights(ST, tau), out = { pos: at.clone(), yaw: base.yaw, pitch: base.pitch, fov: base.fov, shift: 0, look: null };
    ST.looks.forEach((l, j) => { if (w[j] <= 0) return; const back = ST.W.hw * (aspect < 1 ? .82 : .45), cam = at.clone().addScaledVector(l.n, back * w[j]); out.pos.copy(cam);
      const full = at.clone().addScaledVector(l.n, back), dist = Math.max(1, v2.copy(full).sub(l.c).dot(l.n)), yaw = Math.atan2(-(l.c.x - full.x), -(l.c.z - full.z)), th = l.tilt || 0;
      const hh = l.hgt / 2, aT = Math.atan2(l.c.y + hh * Math.cos(th) - at.y, dist - hh * Math.sin(th)), aB = Math.atan2(l.c.y - hh * Math.cos(th) - at.y, dist + hh * Math.sin(th));
      const tT = Math.tan(aT - th), tB = Math.tan(aB - th), TOP = .78, BOT = -.32;
      let tf = Math.max((tT - tB) / (TOP - BOT), Math.tan(Math.atan(l.len * .56 / dist)) / aspect); const fov = Math.min(aspect < 1 ? 118 : 100, Math.max(30, 2 * Math.atan(tf) * 180 / Math.PI)); tf = Math.tan(fov * Math.PI / 360);
      const shift = (TOP + BOT) / 2 - (tT + tB) / 2 / tf;
      out.yaw = base.yaw + wrap(yaw - base.yaw) * w[j]; out.pitch = base.pitch + (th - base.pitch) * w[j]; out.fov = base.fov + (fov - base.fov) * w[j]; out.shift = shift * w[j]; if (w[j] > .85) out.look = l.P; });
    return out; }
  // the lens shift: an off-centre projection moving the picture up by s (screen units, 2 = its height); 0 restores the centred lens
  function lens(cam, s){ cam.updateProjectionMatrix(); if (s){ cam.projectionMatrix.elements[9] = -s; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } }
  // during a walk the panels follow the walk, not the camera: the map moves on while one looks at it, the words light up while one looks
  // at them (d: metres along the path; tau: time into the stop, below 0 before it, H after it)
  function drive(ST, d, tau, look = true){ const W = ST.W; W.driven = true; const im = ST.looks.findIndex(l => l.P.spec.kind === 'map'), iv = ST.looks.findIndex(l => l.P.spec.kind === 'voice');
    const span = (j, x) => { if (j < 0) return 1; let t = 0; for (let i = 0; i < j; i++) t += (i ? TURN_MID : TURN_IN) + ST.looks[i].hold + TURN_MID; return ease((x - t) / ((j ? TURN_MID : TURN_IN) + ST.looks[j].hold * .8)); };
    // the map barely moves on the way in, completes its change while the visitor looks at it, and is settled on the far atlas from then on
    // (council F3: the stop no longer shows both sets of names at once); without the stop (reduced motion) it changes at the stop's place
    const pre = Math.min(1, Math.max(0, (d - ST.dA) / Math.max(.5, ST.d - ST.dA))), q = !look ? (tau < 0 ? 0 : 1) : tau < 0 ? .18 * pre : tau >= ST.H ? 1 : .18 + .82 * span(im, tau);
    const lit = tau < 0 ? .6 * Math.min(1, Math.max(0, (d - ST.dA) / Math.max(.5, ST.d - ST.dA))) : tau >= ST.H ? 1 : .6 + .4 * span(iv, tau);
    W.best = Math.max(W.best, lit); let ch = false;
    for (const P of W.panels){ const kA = P.toHere ? 1 - ST.f0 : ST.f0, kB = P.toHere ? 1 - ST.f1 : ST.f1; ch = P.set(P.spec.kind === 'map' ? kA + (kB - kA) * q : W.best) || ch; }
    return ch; }
  const release = ST => { if (ST) ST.W.driven = false; };

  // the reading view: a panel close up, its text as text (the Arabic set right to left), the map with a slider through its centuries
  let rd = null, rdBack = null, rdClose = null;
  function css(){ if (document.getElementById('corrCss')) return; const st = document.createElement('style'); st.id = 'corrCss'; st.textContent = `
#corrRead{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;display:flex;align-items:center;justify-content:center;background:rgba(30,24,18,.55);opacity:0;transition:opacity .25s}#corrRead::backdrop{background:transparent}
#corrRead.on{opacity:1}#corrRead.wide .card{width:min(1180px,96vw)}#corrRead .card{position:relative;background:${PAPER};color:${INK};width:min(760px,94vw);max-height:92vh;overflow:auto;border-radius:12px;padding:clamp(18px,4vw,44px);box-shadow:0 18px 60px rgba(0,0,0,.35);font-family:${SERIF}}
#corrRead .x{position:absolute;top:14px;right:14px;width:36px;height:36px;border:1px solid #cfc8bb;border-radius:50%;background:#fff;font:400 18px/1 ${SANS};color:${INK};cursor:pointer}
#corrRead .lab{font:500 11px/1.4 ${SANS};letter-spacing:.16em;text-transform:uppercase;color:${CHAMP};margin:0 48px 0 0;padding-bottom:12px;border-bottom:1px solid ${BRONZE};margin-bottom:18px}
#corrRead .ar{font:400 clamp(22px,3vw,30px)/1.75 ${ARABIC};text-align:right;margin:0 0 6px}
#corrRead .tr{font:400 clamp(17px,2.1vw,21px)/1.55 ${SERIF};margin:0 0 16px}#corrRead .kk{font:500 11px/1.3 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${CHAMP};margin:14px 0 6px}#corrRead .nm{font:400 16px/1.6 ${SERIF};margin:0 0 6px}#corrRead .cx{font:400 15px/1.55 ${SERIF};color:${STONE};margin:18px 0 10px;padding-top:12px;border-top:1px solid #e3dccf}
#corrRead .st{font:400 clamp(26px,4vw,40px)/1.35 ${SERIF};margin:8px 0 20px}#corrRead .cr{font:400 13px/1.55 ${SANS};color:${STONE};margin:10px 0 0}
#corrRead canvas{display:block;width:100%;height:auto;border-radius:3px}#corrRead .sl{display:flex;align-items:center;gap:14px;margin:16px 0 6px;font:500 14px/1.3 ${SANS};color:${STONE}}
#corrRead input[type=range]{flex:1;accent-color:${CHAMP};height:28px}`; document.head.appendChild(st); }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function read(P, onClose){ if (rd) closeRead(); css(); const spec = P.spec, box = document.createElement('dialog'), fr = L.v === 'fr'; box.id = 'corrRead';
    let h = `<div class="card"><button class="x" aria-label="${fr ? 'Fermer' : 'Close'}">×</button>`;
    const nb = t => esc(t).replace(/ /g, '&nbsp;');
    const wide = spec.kind === 'map' && innerWidth >= 720 && innerWidth > innerHeight * .9; box.classList.toggle('wide', wide);
    if (spec.kind === 'map'){ const GA = CFG.galleries.find(x => x.id === spec.from), GB = CFG.galleries.find(x => x.id === spec.to) || {}, S = data.sites[spec.sites] || [];
      const ends = spec.atlas ? [GA, GB].map(G => G && G.era && G.era.years ? G.era.years.join('–') : lz(G && G.title)) : (() => { const a = S.map(x => x.age); return [Math.min(...a), Math.max(...a)].map(n => n >= 1e6 ? (fr ? `${n / 1e6} millions d’années` : `${n / 1e6} million years`) : (fr ? `${grp3(n, ' ')} ans` : `${n.toLocaleString('en')} years`)); })();
      // the map with its years above, at any width; then every name as text, both lists in full ink (council F1, F5, F15)
      // founder, 13 Dec 2026: on a wide screen the years and names stand to the right of the map, as on the wall, so that both are read as the
      // slider moves (the caption and the note follow as text below); on a narrow screen they stand below it, with room for two lines
      h += `<p class="lab">${fr ? 'La carte du temps' : 'The map of the time'}</p><canvas width="${wide ? 1800 : 1200}" height="${wide ? 760 : Math.round(1200 * .86 + 1200 / 1.1 * .7)}" role="img" aria-label="${esc(fr ? 'Carte de l’Afrique' : 'Map of Africa')}"></canvas>
        <div class="sl"><span>${esc(ends[0])}</span><input type="range" min="0" max="1000" value="${Math.abs(P.k - .5) < .12 ? 1000 : Math.round(P.k * 1000)}" aria-label="${fr ? 'Avancer dans le temps' : 'Move through time'}"><span>${esc(ends[1])}</span></div>`;
      if (spec.atlas){ const F = frame(spec, { x: 0, y: 0, w: 100, h: 100 });
        [0, 1].forEach(i => { const at = atlases[spec.atlas[i]], G = [GA, GB][i]; if (!at) return; h += `<p class="kk">${fr ? 'Sur la carte' : 'On the map'}, ${esc(ends[i])}</p><p class="nm">${atlasNames(at, F).map(esc).join(' · ')}</p>`; });
        if (spec.about) h += `<p class="cr">${esc(lz(spec.about))}</p>`; }
      else if (spec.caption) h += `<p class="nm">${esc(lz(spec.caption))}</p>`;
      h += `<p class="cr">${esc(lz(spec.note))}</p>`; }
    else { const V = (data.voices[spec.file] || {})[spec.voice]; if (!V) return;
      if (V.kind === 'statement') h += `<p class="lab">${esc(lz(V.label))}</p><p class="st">${esc(lz(V.text))}</p><p class="cr">${esc(lz(V.credit))}</p>`;
      else { const langs = { ar: 'العربية', en: 'English', fr: 'Français' }, first = L.v === 'fr' ? 'fr' : 'en', other = first === 'fr' ? 'en' : 'fr';
        // the three languages named and set alike; one line of context, kept apart from the quotation (council F9)
        h += `<p class="lab">${fr ? 'Les mots du temps' : 'In the words of the time'} · ${nb(V.author)}, ${esc(lz(V.when))}</p>
          <p class="kk">${langs.ar}</p><p class="ar" lang="${esc(V.lang)}" dir="${V.dir === 'rtl' ? 'rtl' : 'ltr'}">${esc(V.original)}</p>
          <p class="kk">${langs[first]}</p><p class="tr" lang="${first}">${esc(V.translation[first] || '')}</p><p class="kk">${langs[other]}</p><p class="tr" lang="${other}">${esc(V.translation[other] || '')}</p>
          ${V.context ? `<p class="cx">${esc(lz(V.context))}</p>` : ''}<p class="cr">${esc(lz(V.credit))}</p>`; } }
    // a modal dialog (Codex on #258): the page behind is inert and the keyboard stays inside until it closes
    box.innerHTML = h + '</div>'; box.setAttribute('aria-label', box.querySelector('.lab')?.textContent || ''); rdBack = document.activeElement; document.body.appendChild(box); rd = box; rdClose = onClose || null;
    try { box.showModal(); } catch (e) { box.setAttribute('open', ''); }
    const cv = box.querySelector('canvas'); if (cv){ const g = cv.getContext('2d'), rng = box.querySelector('input'), paint = () => { g.fillStyle = PAPER; g.fillRect(0, 0, cv.width, cv.height); drawMap(g, cv.width, cv.height, spec, rng.value / 1000, '#ffffff', cv.width > cv.height * 1.5); };
      rng.addEventListener('input', paint); paint(); }
    box.querySelector('.x').onclick = closeRead; box.addEventListener('pointerdown', e => { if (e.target === box) closeRead(); });
    box.addEventListener('cancel', e => { e.preventDefault(); closeRead(); }); box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape'){ e.preventDefault(); closeRead(); } }); box.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
    // closed from outside (another part of the page closing every open dialog), it still goes through its own cleanup
    box.addEventListener('close', () => { if (rd === box) closeRead(); });
    requestAnimationFrame(() => box.classList.add('on')); box.querySelector('.x').focus(); }
  // while it is open, no key reaches the page (Escape would otherwise also cancel the walk)
  addEventListener('keydown', e => { if (!rd) return; if (!rd.contains(e.target)){ e.stopImmediatePropagation(); if (e.key === 'Escape'){ e.preventDefault(); closeRead(); } } }, true);
  function closeRead(){ if (!rd) return; const box = rd, cb = rdClose; rd = null; rdClose = null; try { box.close(); } catch (e) {} box.remove(); try { rdBack && rdBack.focus && rdBack.focus(); } catch (e) {} if (cb) cb(); }

  // the button that offers the panels in view during a stop (or, with reduced motion, all along the corridor)
  let pr = null, prFor = '';
  function prompt(list, onRead){ const key = (list || []).map(P => panels.indexOf(P)).join(',');
    if (key === prFor) return; prFor = key;
    // hidden, the buttons leave the keyboard's path too (Codex on #258): inert, and the focus goes back to the picture if it was on them
    if (!list || !list.length){ if (pr){ if (pr.contains(document.activeElement)) document.querySelector('canvas')?.focus(); pr.classList.remove('on'); pr.inert = true; pr.setAttribute('aria-hidden', 'true'); } return; } css();
    if (!pr){ pr = document.createElement('div'); pr.id = 'corrPrompt'; document.body.appendChild(pr);
      const st = document.createElement('style'); st.textContent = `#corrPrompt{position:fixed;left:50%;bottom:calc(168px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:40;display:flex;gap:8px;opacity:0;pointer-events:none;transition:opacity .3s}
#corrPrompt.on{opacity:1;pointer-events:auto}#corrPrompt button{font:500 14px/1 ${SANS};color:#111;background:#fff;border:1px solid #111;border-radius:999px;padding:11px 18px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.18)}`; document.head.appendChild(st); }
    const fr = L.v === 'fr'; pr.innerHTML = list.map((P, i) => `<button data-i="${i}">${P.spec.kind === 'map' ? (fr ? 'Lire la carte' : 'Read the map') : (fr ? 'Lire le texte' : 'Read the text')}</button>`).join('');
    pr.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); onRead(list[+b.dataset.i]); }); pr.inert = false; pr.removeAttribute('aria-hidden'); pr.classList.add('on'); }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  return { ready, material: make, stopOn, pose, lens, drive, release, read, closeRead, prompt, get reading(){ return !!rd; },
    // the page registers each panel's mesh, so that a tap on it opens it close up
    // the panel is see-through (an inscription on the plaster), so it is drawn after the building's other see-through surfaces: on Gallery
    // IV's page the corridor's vault is itself drawn as see-through (it fades out under the sky), and drawn after the panel it covered it
    register(m){ if (m && m.material && m.material.userData && m.material.userData.panel){ m.renderOrder = 2; meshes.push(m); } return m; },
    // the panel under a tap or a click (event, camera, canvas), or null
    hit(e, cam, el){ if (!meshes.length) return null; const r = el.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
      const h = ray.intersectObjects(meshes.filter(m => m.visible), false)[0]; return h && h.distance < 30 ? h.object.material.userData.panel : null; },
    // call before each drawing with the camera's position: returns true when a panel changed (the frame must be drawn again)
    update(p){ let ch = false;
      for (const W of watched.values()){ if (W.driven) continue; const q = W.room.grp ? W.room.grp.worldToLocal(v.copy(p)) : v.copy(p), dx = q.x - W.o.x, dz = q.z - W.o.z;
        const s = dx * W.no.x + dz * W.no.z, side = Math.abs(dx * -W.no.z + dz * W.no.x), inside = s >= -.3 && s <= W.L + .3 && side <= W.hw + .3;
        if (!inside){ W.inside = false; continue; }
        const f = Math.min(1, Math.max(0, s / W.L));
        // the voice lights from the end one first came in by, and stays lit for the rest of the visit
        if (!W.inside){ W.inside = true; if (!W.best) W.from0 = f < .5; }
        W.best = Math.max(W.best, Math.min(1, 1.6 * (W.from0 ? f : 1 - f)));
        for (const P of W.panels) ch = P.set(P.spec.kind === 'map' ? (P.toHere ? 1 - f : f) : W.best) || ch; }
      return ch; },
    // D-088: walking freely, the panels the visitor is in front of: inside their corridor, within 10 m, and looked at (within 50 degrees)
    near(cam){ const out = [], p = cam.position, f = cam.getWorldDirection(v2).setY(0).normalize();
      for (const W of watched.values()){ const g = W.room.grp, q = g ? g.worldToLocal(v.copy(p)) : v.copy(p), dx = q.x - W.o.x, dz = q.z - W.o.z, s = dx * W.no.x + dz * W.no.z;
        if (s < -.5 || s > W.L + .5 || Math.abs(dx * -W.no.z + dz * W.no.x) > W.hw) continue;
        for (const P of W.panels){ if (!P._c){ P.geo.computeBoundingBox(); const c = P.geo.boundingBox.getCenter(new THREE.Vector3()); P._c = g ? g.localToWorld(c) : c; }
          const ex = P._c.x - p.x, ez = P._c.z - p.z, d = Math.hypot(ex, ez); if (d < 10 && (ex * f.x + ez * f.z) / (d || 1) > Math.cos(50 * Math.PI / 180)) out.push(P); } }
      return out; },
    relabel(l){ L.v = l; panels.forEach(p => p.draw()); prFor = '-'; },
    // for the QA pages: each watched corridor, with its axis
    get watched(){ return [...watched.values()]; } };
}
