// Ribbon Loop — a "gate" exhibition laid out on a gallery module's wall.
// Wall lettering (titles, numbered plates, names) is painted on the white shell, as in museum wall graphics;
// the map is a mounted dark panel. Every station is a stop for the gliding director (centre, inward normal, focus point).
// Images are shown only when a rights-cleared file is listed for a plate; otherwise the wall carries its name.
import * as THREE from 'three';

import { GALLERY, symbolSVG } from './brand.js?v=202612061649';
import { pic, picFallback } from './gallery.js?v=202612061649';

// F-032 phase 4: the walls speak with the brand's voices — Outfit for kickers and places, Playfair for titles, the room's colour
// where the old gold was (its dark shade for text), the atlas board on a deep shade of the room's colour. The room is the page's
// to say (opts.room, a key of GALLERY in js/brand.js): the shared engine carries no room of its own (council P1, #104).
const INK = '#1a1714', INK2 = '#5d574e', SERIF = '"Playfair Display", Georgia, serif', SANS = 'Outfit, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
// the room's colours on the walls: its own colour for marks; for text, the same hue darkened to 7.7:1 on white (Gallery III: #0E5E4F,
// Gallery IV: #6E4C07, as in the brand book); for the atlas board, a near-black with a tenth of the colour (Gallery III: #14201C)
export function roomStyle(id = 'history'){ const G = GALLERY[id] || GALLERY.history, c = G.colour, v = rgb(c); let t = c;
  for (let f = 1; f > 0 && 1.05 / (lum(t) + .05) < 7.7; f -= .005) t = hex(v.map(x => x * f));
  return { id, colour: c, text: t, deep: hex(v.map(x => 21 + (x - 21) * .11)), svg: symbolSVG(id, c, 60) }; }
// the room's symbol drawn on a canvas from the brand's own markup (60-unit box): paths, circles, lines and rects
function roomSymbol(g, R, x, y, size){ const doc = new DOMParser().parseFromString(R.svg, 'image/svg+xml'); g.save(); g.translate(x, y); g.scale(size / 60, size / 60);
  for (const e of doc.documentElement.querySelectorAll('path,circle,line,rect,ellipse,polygon,polyline')){ const a = n => e.getAttribute(n), p = new Path2D();
    if (e.tagName === 'path') p.addPath(new Path2D(a('d')));
    else if (e.tagName === 'circle') p.arc(+a('cx'), +a('cy'), +a('r'), 0, 6.2832);
    else if (e.tagName === 'ellipse') p.ellipse(+a('cx'), +a('cy'), +a('rx'), +a('ry'), 0, 0, 6.2832);
    else if (e.tagName === 'line'){ p.moveTo(+a('x1'), +a('y1')); p.lineTo(+a('x2'), +a('y2')); }
    else if (e.tagName === 'rect') p.rect(+a('x') || 0, +a('y') || 0, +a('width'), +a('height'));
    else { const q = a('points').trim().split(/[\s,]+/).map(Number); for (let i = 0; i < q.length; i += 2) i ? p.lineTo(q[i], q[i + 1]) : p.moveTo(q[i], q[i + 1]); if (e.tagName === 'polygon') p.closePath(); }
    const fill = a('fill'), stroke = a('stroke');
    if (fill && fill !== 'none'){ g.fillStyle = fill; g.fill(p); } else if (!fill && !stroke){ g.fillStyle = R.colour; g.fill(p); }
    if (stroke && stroke !== 'none'){ g.strokeStyle = stroke; g.lineWidth = (+a('stroke-width') || 1) * 1.13; g.lineCap = a('stroke-linecap') || 'butt'; g.stroke(p); } }
  g.restore(); }
const LON0 = -20, LON1 = 60, LAT0 = -36, LAT1 = 40;   // map texture extent (tools/build_gate_map.py)

let ANISO = 8; export const setAniso = a => { ANISO = a; };
function canvasTex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; t.userData = { c, g, draw, w0: w, h0: h, hi: 1 }; return t; }
// re-render a lettering texture at a higher resolution while it is close, and back when it is far (keeps GPU memory low)
export function sharpen(t, f){ const u = t.userData; if (u.hi === f) return false; u.hi = f; u.c.width = Math.round(u.w0 * f); u.c.height = Math.round(u.h0 * f); u.g = u.c.getContext('2d'); t.dispose(); redraw(t); return true; }
function redraw(t, ...args){ const { c, g, draw } = t.userData; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, ...args); t.needsUpdate = true; }
function wrap(g, text, x, y, maxW, lh, maxLines = 99){ const words = String(text).split(/\s+/); let line = '', n = 0;
  for (const w of words){ const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line){ g.fillText(line, x, y); y += lh; line = w; if (++n >= maxLines - 1){ /* last line: ellipsis */ } } else line = t; }
  if (line){ g.fillText(line, x, y); y += lh; } return y; }
const pad2 = n => String(n).padStart(2, '0');

export async function loadGate(dir, opt = {}){
  const j = u => fetch(`${dir}/${u}`, { cache: opt.cacheFor ? opt.cacheFor(`${dir}/${u}`) : 'no-cache' }).then(r => r.json());   // F-025: from the browser's cache when warmed (js/warm.js)
  const [plates, portraits, podcast, atlas, images] = await Promise.all([j('plates.json'), j('portraits.json'), opt.noPodcast ? null : j('podcast.json').catch(() => null), j('atlas.json'),
    j('images.json').catch(() => ({ plates: {}, portraits: {} }))]);   // rights-cleared images only (see images.json)
  return { dir, plates: plates.plates, portraits: portraits.portraits, rules: portraits.rules, podcast, atlas, images }; }

// ---------- textures ----------
const T = {
  en: { kick: 'Terrafrika Museum · Gallery III', t1: 'Africa, 600–1100:', t2: 'Five formative centuries', sub: 'Faiths, trade, cities and states that shaped a continent', src: 'After UNESCO, General History of Africa, vol. III (abridged edition, 1992)', listen: 'Listen · the gallery in 10 minutes',
    mapT: 'A connected continent', mapS: 'Places of this gallery, 600–1100', mapP: 'Gold went north across the Sahara and salt went south; faith travelled with merchants; Nubia held the Nile by treaty; the ocean linked the East African coast to Arabia, India and China.', open: '▶  Touch a number to read its piece · the map, to open the atlas', legend: 'Dashed: main routes · Names as in the UNESCO volume; positions approximate · Relief: Natural Earth; colour: NASA Earth Observatory',
    leaders: 'Leaders of the age', leadersS: 'Written portraits. No portrait from the period is known for any of them, so no face is shown.', enWall: '', inBook: 'In the book, fig.', pending: 'The book’s image is not shown: rights not cleared', fig: 'Fig.' },
  fr: { kick: 'Musée Terrafrika · Galerie III', t1: 'Afrique, 600–1100\u202f:', t2: 'cinq siècles fondateurs', sub: 'Croyances, commerce, cités et États qui ont façonné un continent', src: 'D’après l’UNESCO, Histoire générale de l’Afrique, vol. III (édition abrégée, 1992)', listen: 'Écouter · la galerie en 10 minutes (en anglais)',
    mapT: 'Un continent relié', mapS: 'Les lieux de cette galerie, 600–1100', mapP: 'L’or traversait le Sahara vers le nord, le sel vers le sud\u202f; la foi voyageait avec les marchands ; la Nubie tenait le Nil par un traité\u202f; l’océan reliait la côte de l’Afrique de l’Est à l’Arabie, l’Inde et la Chine.', open: '▶  Touchez un numéro pour lire sa pièce · la carte, pour ouvrir l’atlas', legend: 'Pointillés\u202f: grandes routes · Noms du volume de l’UNESCO\u202f; positions approximatives · Relief\u202f: Natural Earth\u202f; couleur\u202f: NASA Earth Observatory',
    leaders: 'Figures de l’époque', leadersS: 'Portraits écrits. Aucun portrait d’époque n’est connu pour eux\u202f: aucun visage n’est montré.', enWall: 'Traduction française assistée par IA, relecture humaine en attente\u202f; notes lues en français, podcast en anglais.', inBook: 'Dans le livre, fig.', pending: 'Image du livre non montrée\u202f: droits non acquis', fig: 'Fig.' } };
const ROUTES = [[[-4.3, 31.3], [-6.5, 25], [-9.5, 19.5], [-10.4, 17.4], [-7.9, 15.3]], [[10.1, 35.7], [5.3, 31.9], [1.4, 23], [0.0, 16.3]], [[31.2, 30.0], [32.9, 24.1], [31.6, 22.2], [30.7, 18.2]],
  [[43.0, 11.6], [45.0, 2.0], [40.9, -2.3], [39.5, -8.9], [44.5, -12.2]], [[31.2, 30.0], [10.1, 35.7], [-4.97, 34.06]], [[39.8, 21.4], [38.7, 14.1]]];

export function buildGate(data, gal, opts){
  const { add, tint, small, lang: L0 } = opts; let lang = L0;
  const R = roomStyle(opts.room), ROOM = R.colour, ROOMT = R.text, GOLD = R.text;   // the room this gate stands in
  // another gate passes its own wall texts, map routes and label placements (opts.texts, opts.routes, opts.mapLabels)
  const TT = opts.texts ? { en: { ...T.en, ...opts.texts.en }, fr: { ...T.fr, ...opts.texts.en, ...opts.texts.fr } } : T, ROUTES_ = opts.routes || ROUTES, ML = opts.mapLabels || {};
  const tx = k => (TT[lang] || TT.en)[k];
  const lz = o => (lang === 'fr' && o.fr) ? { ...o, ...o.fr } : o;   // French texts live in each entry's "fr" object
  const m = gal.m, P = gal.lut.P, S = small ? .6 : 1;
  // ---- layout along the wall, in the order a visitor meets it (the route turns right: perimeter s decreasing) ----
  const ent = gal.arches.find(a => a.role === 'entrance') || gal.arches[0], marg = m.archMargin;
  const blocked = gal.arches.map(A => [A.sc - A.hw - marg, A.sc + A.hw + marg]);
  const inBlock = (s0, s1) => { for (const [b0, b1] of blocked) for (const o of [-2 * P, -P, 0, P]) if (s1 > b0 + o && s0 < b1 + o) return b0 + o; return null; };
  // start where the route joins the loop (it turns right 0.62 rad after the entrance), so the title faces the arriving visitor
  let cursor = Math.min(ent.sc - ent.hw - marg - 0.4, gal.lut.sAt(ent.t - 0.62) + 3.4);
  // fit: the whole sequence must end before it wraps round to the entrance; plate spacing gives way first
  const endLimit = ent.sc + ent.hw + marg - P, blockedLen = blocked.filter(([b0, b1]) => b0 !== ent.sc - ent.hw - marg).reduce((k, [b0, b1]) => k + b1 - b0 + 0.6, 0);
  const avail = cursor - endLimit - blockedLen - 0.5, nP = data.plates.length, nL = data.portraits.length;
  const fixed = 6.4 + 1.8 + 6.6 + 1.3 + 1.4 + 0.4 + nL * 1.2;
  // The estimate above counts each arch's width but not the wall it wastes when a piece will not fit before it and jumps past it.
  // With a room's exit as well as its entrance (D-052; the founder, 6 Dec: "the portraits infos are mixed with the gallery title
  // details"), that waste pushed the portraits' row past the entrance and onto the title wall. So the sequence is now laid out dry
  // first, exactly as place() will lay it, and the plate spacing gives way until it ends before the entrance; a gallery that
  // already fits (Gallery III) keeps the spacing it had.
  const seq = st => { const gap = Math.min(0.32, st * 0.14), w = st - gap; return [[6.4, 0], [6.6, 1.8], ...data.plates.map(p => [w, p.n === 1 ? 1.3 : gap]), [nL * 1.2 + 0.4, 1.4]]; };
  const dry = (st, extra = []) => { let c = cursor, seg = 0; const segOf = [], slack = [];
    seq(st).forEach(([wd, gb], i) => { c -= gb + (extra[i] || 0); let s1 = c, s0 = c - wd, hit;
      while ((hit = inBlock(s0, s1)) !== null){ if (slack[seg] === undefined) slack[seg] = c - (hit + blockW); seg++; c = hit - 0.3; s1 = c; s0 = c - wd; }
      segOf[i] = seg; c = s0; });
    slack[seg] = c - endLimit; return { ok: c >= endLimit, segOf, slack }; };
  const blockW = 2 * (ent.hw + marg);   // every arch of a room has the same width (gallery.js)
  let plateStep = Math.max(1.75, Math.min(2.4, (avail - fixed) / nP));
  while (!dry(plateStep).ok && plateStep > 1.3) plateStep = Math.round((plateStep - 0.05) * 100) / 100;
  if (!dry(plateStep).ok) console.warn('gate: exhibition longer than the free wall, even with plates', plateStep, 'm apart');
  // opts.justify (Gallery IV): the wall left over on each stretch between two arches is shared out between the pieces on it,
  // so that no stretch ends in a bare patch before an arch (at most 0.8 m more between two pieces)
  const EXTRA = []; if (opts.justify){ const d = dry(plateStep), n = seq(plateStep).length;
    for (let k = 0; k < d.slack.length; k++){ const idx = []; for (let i = 2; i < n; i++) if (d.segOf[i] === k && d.segOf[i - 1] === k) idx.push(i);
      const e = Math.min(0.8, Math.max(0, d.slack[k] - 0.2) / (idx.length + 1)); for (const i of idx) EXTRA[i] = e; }
    if (!dry(plateStep, EXTRA).ok) EXTRA.length = 0; }
  const plateGap = Math.min(0.32, plateStep * 0.14), plateW0 = plateStep - plateGap;
  function place(w, gapBefore = 0.3){ cursor -= gapBefore; let s1 = cursor, s0 = cursor - w, hit;
    while ((hit = inBlock(s0, s1)) !== null){ cursor = hit - 0.3; s1 = cursor; s0 = cursor - w; }
    cursor = s0; used += w + gapBefore; return (((s0 + s1) / 2) % P + P) % P; }
  let used = 0;
  const stations = [], pick = [], textures = [];
  const mkWall = (sc, w, h, cy, tex, depth = 0.012) => { const geo = gal.artworkGeometry(sc, w, h, cy, depth); const base = tint(geo);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(base, base * .995, base * .985), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const o = add(geo.front, mat, false, false); o.renderOrder = 3; return { geo, o, mat, base }; };
  const station = (kind, d, geo, focus, label, w) => { if (opts.focusFor && w) focus = opts.focusFor(w, focus); const st = { kind, d, centre: geo.centre, nIn: geo.nIn, stop: 0, focusPos: geo.centre.clone().addScaledVector(geo.nIn, focus), label }; stations.push(st); return st; };

  // 1. title wall (the founder's image 1: large lettering on the white curve)
  const titleTex = canvasTex(2600 * S | 0, 1100 * S | 0, (g, W, H) => { const k = W / 2600; g.textBaseline = 'alphabetic';
    // a fine outline of Africa as the museum mark
    roomSymbol(g, R, 114 * k, 100 * k, 62 * k);
    g.font = `500 ${30 * k}px ${SANS}`; g.fillStyle = ROOMT; g.save(); g.letterSpacing = `${8 * k}px`; g.fillText(tx('kick').toUpperCase(), 190 * k, 150 * k); g.restore();
    g.fillStyle = ROOM; g.fillRect(120 * k, 185 * k, 140 * k, 6 * k);
    g.fillStyle = INK; g.font = `400 ${200 * k}px ${SERIF}`; g.fillText(tx('t1'), 110 * k, 420 * k);
    g.fillStyle = ROOMT; g.font = `400 ${200 * k}px ${SERIF}`; g.fillText(tx('t2'), 110 * k, 640 * k);
    g.fillStyle = INK2; g.font = `italic 400 ${62 * k}px ${SERIF}`; g.fillText(tx('sub'), 116 * k, 770 * k);
    g.fillStyle = GOLD; g.fillRect(120 * k, 830 * k, 160 * k, 3 * k);
    g.fillStyle = INK2; g.font = `400 ${34 * k}px ${SANS}`; g.fillText(tx('src'), 120 * k, 905 * k);
    if (tx('enWall')){ g.fillStyle = INK2; g.font = `italic 400 ${30 * k}px ${SERIF}`; g.fillText(tx('enWall'), 120 * k, 1070 * k); } });
  textures.push(titleTex);
  { const sc = place(6.4, 0), W = mkWall(sc, 6.4, 2.7, 2.15, titleTex); const st = station('title', null, W.geo, 5.6, () => tx('t1') + ' ' + tx('t2'), 6.0); W.o.userData.pick = () => stations.indexOf(st); pick.push(W.o); }

  // 2. the map (the founder's image 2: a dark mounted panel, satellite relief, text column on the left)
  const later = opts.later || (f => f());   // F-026: a page may hold the pictures back until the visitor enters (see later() in gallery.js)
  const mapImg = new Image(); later(() => { mapImg.src = opts.mapSrc; }); let mapHover = -1, seaCol = '#0c1a33';
  const MW = 2600 * S | 0, MH = 1400 * S | 0, mk = MW / 2600, mapBox = { x: 1180 * mk, y: 40 * mk, h: 1320 * mk }; mapBox.w = mapBox.h * (LON1 - LON0) / (LAT1 - LAT0) * Math.cos(5 * Math.PI / 180) * 1.0;
  const ll2px = ([lon, lat]) => [mapBox.x + (lon - LON0) / (LON1 - LON0) * mapBox.w, mapBox.y + (LAT1 - lat) / (LAT1 - LAT0) * mapBox.h];
  const groups = []; for (const p of data.plates){ const key = p.place.split(' (')[0].replace(/^Cairo.*/, 'Cairo').replace(/^Tegdaoust.*/, 'Tegdaoust');
    let gr = groups.find(x => x.key === key); if (!gr){ gr = { key, frKey: (p.fr?.place || '').split(' (')[0], ll: p.ll, ns: [] }; groups.push(gr); } gr.ns.push(p.n); }   // F-028: the French name from the plate's own French text
  const LEFT = ML.left ? new Set(ML.left) : new Set(['Faras', 'Old Dongola', 'Nyaruhengeri, Rwanda', 'Sanga', 'Tegdaoust', 'Niger valley', 'Ife', 'Aksum', 'Kairouan', 'Domoni, Anjouan']);
  const DY = ML.dy || { Tegdaoust: -20, Walata: 24, Faras: -14, 'Old Dongola': 14, Mecca: 10, Cairo: -6 };
  const FRN = ML.fr || { Cairo: 'Le Caire', 'Old Dongola': 'Vieux Dongola', 'Limpopo valley': 'Vallée du Limpopo', Mecca: 'La Mecque', Fez: 'Fès', Aksum: 'Aksoum' };
  const REG = (data.atlas?.regions || []).filter(r => r.size >= 1.1);
  const mapTex = canvasTex(MW, MH, (g, W, H) => { const k = mk;
    g.fillStyle = R.deep; g.fillRect(0, 0, W, H);
    if (mapImg.complete && mapImg.naturalWidth) g.drawImage(mapImg, mapBox.x, mapBox.y, mapBox.w, mapBox.h);
    g.save(); g.beginPath(); g.rect(mapBox.x, mapBox.y, mapBox.w, mapBox.h); g.clip();
    // region names, engraved style
    g.textAlign = 'center'; for (const r of REG){ const [x, y] = ll2px(r.ll), fs = (18 + r.size * 12) * k; g.font = `600 ${fs}px ${SERIF}`; g.fillStyle = 'rgba(90,61,34,.82)'; g.save(); g.letterSpacing = `${fs * .18}px`;
      g.fillText((lang === 'fr' && r.fr ? r.fr : r.name).toUpperCase(), x, y); g.restore(); } g.textAlign = 'left';
    // routes
    g.strokeStyle = 'rgba(138,75,34,.85)'; g.lineWidth = 5 * k; g.lineCap = 'round'; g.setLineDash([16 * k, 13 * k]);
    for (const r of ROUTES_){ g.beginPath(); r.forEach((q, i) => { const [x, y] = ll2px(q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); } g.setLineDash([]);
    // places
    for (const [i, gr] of groups.entries()){ const [x, y] = ll2px(gr.ll), on = i === mapHover, r = (on ? 15 : 11) * k;
      g.beginPath(); g.arc(x, y, r + 6 * k, 0, 6.283); g.fillStyle = on ? 'rgba(138,59,29,.35)' : 'rgba(255,250,240,.75)'; g.fill();
      g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = on ? '#a3461f' : '#7a3b1d'; g.fill();
      const lab = `${lang === 'fr' ? (FRN[gr.key] || gr.frKey || gr.key) : gr.key}  ${gr.ns.join(' · ')}`, dy = (DY[gr.key] || 0) * k; g.font = `${on ? 700 : 600} ${(on ? 34 : 29) * k}px ${SANS}`; const tw = g.measureText(lab).width, left = LEFT.has(gr.key), lx = left ? x - 22 * k - tw : x + 22 * k;
      g.fillStyle = on ? 'rgba(122,59,29,.92)' : 'rgba(255,250,240,.86)'; g.fillRect(lx - 8 * k, y + dy - 26 * k, tw + 16 * k, 38 * k);
      g.fillStyle = on ? '#fff6e6' : '#3b2a1c'; g.fillText(lab, lx, y + dy + 3 * k); gr.px = [x, y, lx, tw, dy];
      { const head = lab.slice(0, lab.length - gr.ns.join(' · ').length); gr.nx = gr.ns.map((n, j) => { const a = lx + g.measureText(head + gr.ns.slice(0, j).map(String).concat(j ? [''] : []).join(' · ')).width; return [a, a + g.measureText(String(n)).width, n]; }); } }   // where each number sits, so a click picks that very number
    g.restore();
    // text column
    g.fillStyle = '#f3eee4'; g.font = `400 ${92 * k}px ${SERIF}`; { const tw = g.measureText(tx('mapT')).width; if (tw > 1000 * k) g.font = `400 ${92 * k * 1000 * k / tw}px ${SERIF}`; } g.fillText(tx('mapT'), 90 * k, 190 * k);   // a longer title is set smaller, never over the map
    g.fillStyle = '#cfc6b5'; g.font = `italic 400 ${44 * k}px ${SERIF}`; g.fillText(tx('mapS'), 90 * k, 262 * k);
    g.fillStyle = '#e6dfd2'; g.font = `400 ${40 * k}px ${SANS}`; let yy = wrap(g, tx('mapP'), 90 * k, 360 * k, 960 * k, 58 * k);
    g.fillStyle = '#d9c38e'; g.font = `500 ${38 * k}px ${SANS}`; wrap(g, tx('open'), 90 * k, yy + 60 * k, 960 * k, 50 * k);   // a longer hint wraps inside the text column
    g.fillStyle = '#a99d8c'; g.font = `400 ${24 * k}px ${SANS}`; wrap(g, tx('legend'), 90 * k, 1290 * k, 960 * k, 32 * k);
    g.strokeStyle = 'rgba(214,150,90,.8)'; g.lineWidth = 4 * k; g.setLineDash([12 * k, 10 * k]); g.beginPath(); g.moveTo(90 * k, 1240 * k); g.lineTo(170 * k, 1240 * k); g.stroke(); g.setLineDash([]); });
  mapImg.onload = () => { if (false) try { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(mapImg, 0, mapImg.naturalHeight * .55, mapImg.naturalWidth * .12, mapImg.naturalHeight * .2, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4){ r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; seaCol = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`; } catch (e) {} redraw(mapTex); opts.dirty(); };
  textures.push(mapTex);
  let mapObj; { const sc = place(6.6, 1.8), geo = gal.artworkGeometry(sc, 6.6, 3.55, 1.98, 0.04), base = Math.min(1, tint(geo) * 1.06);
    const mat = new THREE.MeshBasicMaterial({ map: mapTex }); mapObj = add(geo.front, mat, false, false); add(geo.edges, new THREE.MeshLambertMaterial({ color: 0x15130f }), false, false);
    const sh = add(geo.shadow, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .22, alphaMap: opts.shadowTex, depthWrite: false }), false, false); sh.renderOrder = 1;
    const st = station('map', null, geo, 5.6, () => tx('mapS'), 6.6);
    mapObj.userData.pick = uv => { const i = mapHit(uv); return { map: stations.indexOf(st), plate: i >= 0 ? mapNum(groups[i], uv.x * MW) : null }; };
    mapObj.userData.hover = uv => { const i = mapHit(uv); if (i !== mapHover){ mapHover = i; redraw(mapTex); opts.dirty(); } return i >= 0; };
    pick.push(mapObj); }
  // the number on a place's label nearest the click (Timbuktu 3 · 7: a click on 7 is plate 7); a click on the dot is the first number
  function mapNum(gr, x){ if (!gr.nx || gr.ns.length < 2) return gr.ns[0]; let best = gr.ns[0], bd = Infinity; for (const [a, b, n] of gr.nx){ const d = x < a ? a - x : x > b ? x - b : 0; if (d < bd){ bd = d; best = n; } } return x < gr.nx[0][0] - 30 * mk ? gr.ns[0] : best; }
  function mapHit(uv){ const x = uv.x * MW, y = (1 - uv.y) * MH; let best = -1, bd = (40 * mk) ** 2;
    groups.forEach((gr, i) => { if (!gr.px) return; const [px, py, lx, tw, dy] = gr.px, d = (x - px) ** 2 + (y - py) ** 2; if (d < bd){ bd = d; best = i; } if (x > lx - 8 * mk && x < lx + tw + 8 * mk && Math.abs(y - py - dy + 4 * mk) < 22 * mk) best = i; }); return best; }

  // 3. numbered plates as wall lettering (the founder's image 3); a framed image appears only once rights-cleared
  // A rights-cleared image (images.json) is mounted inside the plate: wide images above the lettering, tall ones beside it.
  // The "Shown:" line says what the image is, so a substitute is never mistaken for the book's figure.
  const IMGS = (data.images && data.images.plates) || {}, imgCache = {}, texFor = {};
  // one Image per file: several plates can share a sheet, and all of them are redrawn when it arrives
  const plateImg = p => { const m = IMGS[p.n]; if (!m) return null; const src = m.file; let c = imgCache[src];
    if (!c){ const im = new Image(); c = imgCache[src] = { im, ns: new Set() }; im.decoding = 'async'; im.onload = () => { for (const n of c.ns){ const t = texFor[n]; if (t) redraw(t); } opts.dirty(); }; picFallback(im, src); later(() => { im.src = pic(src); }); }   // F-026: the phone's copy on a phone
    c.ns.add(p.n); return c.im; };
  // what a wall picture shows, always introduced as such; its credit with the licence when the credit does not already name it
  const shownLine = m => { const t = (lang === 'fr' && m.shown.fr) || m.shown.en; return /^(Shown|Montré|On voit)/.test(t) ? t : `${lang === 'fr' ? 'On voit\u202f:' : 'Shown:'} ${t}`; };
  const creditLine = m => m.licence && !m.credit.includes(m.licence) ? `${m.credit} · ${m.licence}` : m.credit;
  const mount = (g, im, m, x, y, bw, bh, k, alignLeft) => { const a = m.w / m.h; let w = bw, h = bw / a; if (h > bh){ h = bh; w = bh * a; }
    const ix = alignLeft ? x : x + (bw - w) / 2, iy = y + (bh - h) / 2, pad = 10 * k;
    g.save(); g.shadowColor = 'rgba(40,30,15,.28)'; g.shadowBlur = 22 * k; g.shadowOffsetY = 8 * k; g.fillStyle = '#fbf8f2'; g.fillRect(ix - pad, iy - pad, w + 2 * pad, h + 2 * pad); g.restore();
    g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1.5 * k; g.strokeRect(ix - pad, iy - pad, w + 2 * pad, h + 2 * pad);
    if (im && im.complete && im.naturalWidth){ const r = m.sheet, f = r ? im.naturalWidth / r.W : 1; if (r) g.drawImage(im, r.x * f, r.y * f, r.w * f, r.h * f, ix, iy, w, h); else g.drawImage(im, ix, iy, w, h); } else { g.fillStyle = '#ece6da'; g.fillRect(ix, iy, w, h); } };   // f: a phone's copy of a sheet is smaller
  const plateW = plateW0, plateTex = p => { let tex; tex = canvasTex(900 * S | 0, 840 * S | 0, (g, W, H) => { const k = W / 900, m = IMGS[p.n], im = m && plateImg(p), q = lz(p);
    if (m && m.w / m.h >= 1.1){   // wide image on top
      mount(g, im, m, 40 * k, 40 * k, 820 * k, 380 * k, k, true);
      g.fillStyle = GOLD; g.font = `400 ${84 * k}px ${SERIF}`; g.fillText(pad2(p.n), 30 * k, 540 * k);
      g.fillStyle = INK; g.font = `400 ${50 * k}px ${SERIF}`; let y = wrap(g, q.title, 150 * k, 520 * k, 720 * k, 56 * k, 2);
      g.fillStyle = INK2; g.font = `500 ${24 * k}px ${SANS}`; g.fillText(q.place.toUpperCase(), 152 * k, y + 8 * k); y += 50 * k;
      g.fillStyle = INK2; g.font = `italic 400 ${27 * k}px ${SERIF}`; y = wrap(g, `${tx('inBook')} ${q.fig}${lang === 'fr' ? '\u202f' : ''}: ${q.caption}`, 32 * k, Math.max(y, 620 * k), 836 * k, 35 * k, 2);
      g.fillStyle = '#6f5a3e'; g.font = `italic 400 ${24 * k}px ${SERIF}`; wrap(g, shownLine(m), 32 * k, y + 6 * k, 836 * k, 30 * k, 2);
      g.fillStyle = '#7d7062'; g.font = `400 ${20 * k}px ${SANS}`; g.fillText(creditLine(m), 32 * k, H - 24 * k, W - 64 * k);   /* never wider than its plate */ return; }
    if (m){   // tall image beside the lettering
      mount(g, im, m, 500 * k, 40 * k, 370 * k, 650 * k, k, false);
      g.fillStyle = GOLD; g.font = `400 ${130 * k}px ${SERIF}`; g.fillText(pad2(p.n), 30 * k, 160 * k); g.fillRect(36 * k, 196 * k, 60 * k, 3 * k);
      g.fillStyle = INK; g.font = `400 ${54 * k}px ${SERIF}`; let y = wrap(g, q.title, 30 * k, 280 * k, 430 * k, 60 * k, 3);
      g.fillStyle = INK2; g.font = `500 ${24 * k}px ${SANS}`; y = wrap(g, q.place.toUpperCase(), 32 * k, y + 8 * k, 430 * k, 30 * k, 2); y += 40 * k;
      g.fillStyle = INK2; g.font = `italic 400 ${28 * k}px ${SERIF}`; y = wrap(g, `${tx('inBook')} ${q.fig}${lang === 'fr' ? '\u202f' : ''}: ${q.caption}`, 32 * k, y, 430 * k, 36 * k, 5);
      g.fillStyle = '#6f5a3e'; g.font = `italic 400 ${24 * k}px ${SERIF}`; wrap(g, shownLine(m), 32 * k, y + 14 * k, 430 * k, 30 * k, 5);
      g.fillStyle = '#7d7062'; g.font = `400 ${20 * k}px ${SANS}`; g.fillText(creditLine(m), 32 * k, H - 24 * k, W - 64 * k);   /* never wider than its plate */ return; }
    g.fillStyle = GOLD; g.font = `400 ${150 * k}px ${SERIF}`; g.fillText(pad2(p.n), 30 * k, 180 * k);
    g.fillRect(36 * k, 222 * k, 70 * k, 3 * k);
    g.fillStyle = INK; g.font = `400 ${66 * k}px ${SERIF}`; let y = wrap(g, q.title, 30 * k, 320 * k, 840 * k, 76 * k, 3);
    g.fillStyle = INK2; g.font = `500 ${30 * k}px ${SANS}`; g.fillText(`${q.place.toUpperCase()}`, 32 * k, y + 14 * k); y += 70 * k;
    g.fillStyle = INK2; g.font = `italic 400 ${34 * k}px ${SERIF}`; y = wrap(g, `${tx('inBook')} ${q.fig}${lang === 'fr' ? '\u202f' : ''}: ${q.caption}`, 32 * k, y + 10 * k, 820 * k, 46 * k, 4);
    g.fillStyle = '#7d7062'; g.font = `400 ${24 * k}px ${SANS}`; wrap(g, tx('pending'), 32 * k, H - 40 * k, 840 * k, 30 * k, 2); });
    texFor[p.n] = tex; return tex; };
  data.plates.forEach((p, i) => { const sc = place(plateW, (p.n === 1 ? 1.3 : plateGap) + (EXTRA[i + 2] || 0)), tex = plateTex(p); textures.push(tex);
    const W = mkWall(sc, plateW, plateW * 840 / 900, 0.6 + plateW * 420 / 900, tex); const st = station('plate', p, W.geo, 2.7, () => `${pad2(p.n)} · ${lz(p).title}`, plateW); W.o.userData.pick = () => stations.indexOf(st); W.o.userData.station = st; pick.push(W.o);
    st.mesh = W; st.tex = tex; });

  // 4. the leaders' wall: names in a row under one heading (a dedication wall), each name a stop
  const pw = 1.2, n = data.portraits.length, rowW = pw * n, scRow = place(rowW + 0.4, 1.4 + (EXTRA[data.plates.length + 2] || 0));
  const PIMG = (opts.wallPortraitImages && data.images && data.images.portraits) || {}, pcache = {}; let rowTexRef = null;
  const pimg = id => { let im = pcache[id]; if (!im){ im = pcache[id] = new Image(); im.decoding = 'async'; im.onload = () => { if (rowTexRef){ redraw(rowTexRef); opts.dirty(); } }; picFallback(im, PIMG[id].file); later(() => { im.src = pic(PIMG[id].file); }); } return im; };
  let portraitHover = -1;
  const rowTex = canvasTex(Math.round(rowW * 420 * S), Math.round(2.5 * 420 * S), (g, W, H) => { const k = W / (rowW * 420), cw = pw * 420 * k;
    // heading at the right-hand end: the visitor walks in from that side and meets it first
    g.textAlign = 'right'; g.fillStyle = INK; g.font = `400 ${96 * k}px ${SERIF}`; g.fillText(tx('leaders'), W - 24 * k, 120 * k);
    g.fillStyle = INK2; g.font = `italic 400 ${36 * k}px ${SERIF}`; g.fillText(tx('leadersS'), W - 28 * k, 180 * k);
    g.fillStyle = GOLD; g.fillRect(W - 148 * k, 210 * k, 120 * k, 3 * k);
    if (tx('enWall')){ g.fillStyle = INK2; g.font = `italic 400 ${28 * k}px ${SERIF}`; g.fillText(tx('enWall'), W - 180 * k, 222 * k); }
    // the heading's left edge, so a picture in a column beneath it starts below the heading
    g.font = `400 ${96 * k}px ${SERIF}`; let headL = W - 24 * k - g.measureText(tx('leaders')).width; g.font = `italic 400 ${36 * k}px ${SERIF}`; headL = Math.min(headL, W - 28 * k - g.measureText(tx('leadersS')).width);
    if (tx('enWall')){ g.font = `italic 400 ${28 * k}px ${SERIF}`; headL = Math.min(headL, W - 180 * k - g.measureText(tx('enWall')).width); } g.textAlign = 'left';
    data.portraits.forEach((p0, i) => { const p = lz(p0), x = (n - 1 - i) * cw + 24 * k, on = i === portraitHover;   // the first name sits at the end the visitor reaches first
      const y0 = 420 * k;   // every name starts on the same line, with or without a picture
      // a picture of the person only when one exists, is free to use and is listed (images.json): it hangs above the name, in the
      // space the other columns leave empty, as large as fits between the top of the wall (or the heading) and the name
      { const m = PIMG[p0.id], im = m && pimg(p0.id); if (im && im.complete && im.naturalWidth){ const ar = im.naturalWidth / im.naturalHeight, bottom = 362 * k;
        let top = 48 * k; if (x + Math.min(cw - 50 * k, (bottom - top) * ar) > headL - 20 * k) top = 240 * k;
        let h = bottom - top, w = h * ar; if (w > cw - 50 * k){ w = cw - 50 * k; h = w / ar; }
        g.save(); g.shadowColor = 'rgba(40,30,15,.25)'; g.shadowBlur = 16 * k; g.drawImage(im, x, bottom - h, w, h); g.restore(); } }
      g.fillStyle = on ? '#7a5a33' : INK; g.font = `400 ${50 * k}px ${SERIF}`; let y = wrap(g, p.name, x, y0, cw - 50 * k, 58 * k, 3);
      g.fillStyle = GOLD; g.font = `500 ${25 * k}px ${SANS}`; y = wrap(g, p.dates.replace(/ \(ch\. \d+\)/g, ''), x, y + 8 * k, cw - 50 * k, 32 * k, 2);
      g.fillStyle = INK2; g.font = `400 ${26 * k}px ${SANS}`; y = wrap(g, p.role, x, y + 6 * k, cw - 50 * k, 34 * k, 3);
      g.fillStyle = '#6f6253'; g.font = `italic 400 ${27 * k}px ${SERIF}`; wrap(g, p.lead, x, y + 26 * k, cw - 50 * k, 37 * k, 7); }); });
  textures.push(rowTex); rowTexRef = rowTex;
  { const W = mkWall(scRow, rowW, 2.5, 1.75, rowTex), ps = [];
    for (let i = 0; i < n; i++){ const sc = scRow + (rowW / 2 - (n - 1 - i + .5) * pw) * -1, geo = gal.artworkGeometry(((sc % P) + P) % P, pw, 1, 1.6, 0.012);   // uv.x runs with perimeter s
      ps.push(station('portrait', data.portraits[i], geo, 2.9, () => lz(data.portraits[i]).name, pw * 1.4)); }
    const u2i = uv => n - 1 - Math.max(0, Math.min(n - 1, Math.floor(uv.x * n)));
    W.o.userData.pick = uv => stations.indexOf(ps[u2i(uv)]);
    W.o.userData.hover = uv => { const i = u2i(uv); if (i !== portraitHover){ portraitHover = i; redraw(rowTex); opts.dirty(); } return true; };
    W.o.userData.unhover = () => { if (portraitHover >= 0){ portraitHover = -1; redraw(rowTex); opts.dirty(); } };
    pick.push(W.o); }
  // the curved canvas runs with uv.x along +s, so the first name sits at the high-s end: order the stops the same way
  { const ps = stations.filter(s => s.kind === 'portrait'); }

  function setLang(l){ lang = l; for (const t of textures) redraw(t); opts.dirty(); }
  return { stations, pick, setLang, tx, mapHit, textures, titleTex, rowTex, mapTex, clearHover(){ if (mapHover >= 0){ mapHover = -1; redraw(mapTex); } if (portraitHover >= 0){ portraitHover = -1; redraw(rowTex); } opts.dirty(); } };
}
