// Ribbon Loop — the gate's atlas: a full-screen, landscape map of the period with clickable places and a story card
// that opens beside the map, so the visitor reads the story where the point is. Zoom (wheel, pinch, buttons), pan (drag).
const LON0 = -20, LON1 = 60, LAT0 = -36, LAT1 = 40, IW = 2400, IH = 2280;   // tools/build_gate_atlas.py
const X = lon => (lon - LON0) / (LON1 - LON0) * IW, Y = lat => (LAT1 - lat) / (LAT1 - LAT0) * IH;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = {
  en: { open: 'Atlas', close: 'Close the atlas', places: 'Places', people: 'People', listen: 'Listen', sv: 'Read by a synthetic voice.', wall: 'See it on the wall', wallP: 'Find the name on the wall', prev: 'Previous place', next: 'Next place',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Whole map', pick: 'Choose a point on the map to read its story.', routes: 'Main routes of the period', rivers: 'Rivers', fig: 'In the book, fig.', beyond: 'Beyond the book', recorded: 'What the sources record', uncertain: 'What remains uncertain', en: '' },
  fr: { open: 'Atlas', close: 'Fermer l’atlas', places: 'Lieux', people: 'Personnages', listen: 'Écouter', sv: 'Lu par une voix de synthèse (en anglais).', wall: 'Voir sur le mur', wallP: 'Trouver le nom sur le mur', prev: 'Lieu précédent', next: 'Lieu suivant',
    zoomIn: 'Agrandir', zoomOut: 'Réduire', reset: 'Carte entière', pick: 'Choisissez un point de la carte pour lire son histoire.', routes: 'Grandes routes de l’époque', rivers: 'Fleuves', fig: 'Dans le livre, fig.', beyond: 'Au-delà du livre', recorded: 'Ce que disent les sources', uncertain: 'Ce qui reste incertain', en: 'Traduction française assistée par IA, relecture humaine en attente\u202f; audio en anglais.' } };

export function createAtlas(root, data, opts){
  const { atlas, plates, portraits, notesDir, img } = data; let lang = opts.lang, sel = -1, Z = 1, PX = 0, PY = 0;
  const SS = opts.strings ? { en: { ...S.en, ...opts.strings.en }, fr: { ...S.fr, ...opts.strings.en, ...opts.strings.fr } } : S;   // another gate can pass its own labels
  const t = k => (SS[lang] || SS.en)[k];
  const lz = o => (lang === 'fr' && o && o.fr) ? { ...o, ...o.fr } : o;   // French texts live in each entry's "fr" object
  const plab = m => lz(m.items[0]).place.split(' (')[0];   // place label in the visitor's language
  // markers: plate places grouped like the wall map, then the people
  const groups = []; for (const p of plates){ const key = p.place.split(' (')[0].replace(/^Cairo.*/, 'Cairo').replace(/^Tegdaoust.*/, 'Tegdaoust'); let g = groups.find(x => x.key === key); if (!g){ g = { kind: 'place', key, ll: p.ll, items: [] }; groups.push(g); } g.items.push(p); }
  const people = atlas.people.map(a => ({ kind: 'person', key: a.id, ll: a.ll, off: a.off || [0, 0], place: a.place, placeFr: a.placeFr, p: portraits.find(q => q.id === a.id) })).filter(m => m.p);
  const marks = [...groups, ...people];
  root.innerHTML = `<div class="at-head"><div><h2 id="atT"></h2><p class="at-sub"></p></div><div class="at-tools"><button data-z="1" aria-label=""></button><button data-z="-1" aria-label=""></button><button data-z="0" class="at-reset"></button><button class="at-x" aria-label="">×</button></div></div>
    <div class="at-body"><div class="at-stage" tabindex="-1"><div class="at-map"><img alt="" draggable="false"><svg viewBox="0 0 ${IW} ${IH}" aria-hidden="true"></svg><div class="at-marks"></div></div></div><aside class="at-card" aria-live="polite"></aside></div>
    <p class="at-foot"></p>`;
  const stage = root.querySelector('.at-stage'), mapEl = root.querySelector('.at-map'), svg = root.querySelector('svg'), marksEl = root.querySelector('.at-marks'), card = root.querySelector('.at-card');
  (opts.later || (f => f()))(() => { root.querySelector('img').src = img; });   // F-026: the atlas picture may wait until the visitor enters
  const path = pts => 'M' + pts.map(([lo, la]) => `${X(lo).toFixed(1)},${Y(la).toFixed(1)}`).join('L');
  function drawSvg(){ const L = l => (l === 'fr' ? 'fr' : 'en');
    svg.innerHTML = `<g fill="#8fb3c4" opacity=".55">${atlas.lakes.map(k => `<ellipse cx="${X(k.ll[0])}" cy="${Y(k.ll[1])}" rx="${k.rx * IW / 80}" ry="${k.ry * IH / 76}" transform="rotate(${k.rot || 0} ${X(k.ll[0])} ${Y(k.ll[1])})"/>`).join('')}</g>
      <g fill="none" stroke="#5f8aa0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".8">${atlas.rivers.map(r => `<path d="${path(r.pts)}"/>`).join('')}</g>
      <g fill="none" stroke="#8a4b22" stroke-width="5" stroke-dasharray="16 13" stroke-linecap="round" opacity=".8">${atlas.routes.map(r => `<path d="${path(r)}"/>`).join('')}</g>
      <g font-family="'Playfair Display', Georgia, serif" text-anchor="middle">${atlas.seas.map(s => `<text x="${X(s.ll[0])}" y="${Y(s.ll[1])}" font-size="44" font-style="italic" fill="#4d6b78" letter-spacing="6" transform="rotate(${s.rot || 0} ${X(s.ll[0])} ${Y(s.ll[1])})">${esc(lang === 'fr' && s.fr ? s.fr : s.name)}</text>`).join('')}
      ${atlas.regions.map(r => { const fs = 30 + r.size * 16, nm = lang === 'fr' && r.fr ? r.fr : r.name, sub = r.sub ? r.sub[L(lang)] : '';
        return `<text x="${X(r.ll[0])}" y="${Y(r.ll[1])}" font-size="${fs}" fill="#5a3d22" letter-spacing="${fs * .22}" opacity=".88" style="font-variant:small-caps">${esc(nm.toUpperCase())}</text>` + (sub ? `<text x="${X(r.ll[0])}" y="${Y(r.ll[1]) + fs * .9}" font-size="26" font-style="italic" fill="#6f5333">${esc(sub)}</text>` : ''); }).join('')}</g>`; }
  function drawMarks(){ marksEl.innerHTML = marks.map((m, i) => { const x = X(m.ll[0]) / IW * 100, y = Y(m.ll[1]) / IH * 100, o = m.off || [0, 0];
      const lab = m.kind === 'place' ? `${esc(plab(m))} <b>${m.items.map(p => p.n).join(' · ')}</b>` : esc(lz(m.p).name);
      const left = (opts.left || ['Tegdaoust', 'Ife', 'Faras', 'Old Dongola', 'Nyaruhengeri, Rwanda']).includes(m.key);
      return `<button class="at-m ${m.kind}${left ? ' left' : ''}" data-i="${i}" style="left:${x}%;top:${y}%;--ox:${o[0]}px;--oy:${o[1]}px" aria-label="${m.kind === 'place' ? esc(plab(m)) + ', ' + m.items.map(p => esc(lz(p).title)).join('; ') : esc(lz(m.p).name) + ', ' + esc(lz(m.p).role)}"><span class="dot">${m.kind === 'place' ? m.items[0].n : '◆'}</span><span class="lab">${lab}</span></button>`; }).join('');
    marksEl.querySelectorAll('.at-m').forEach(b => b.onclick = e => { e.stopPropagation(); select(+b.dataset.i); }); }
  const ND = () => typeof notesDir === 'function' ? notesDir(lang) : notesDir;   // a gate may give its notes per language
  const listen = src => !ND() || (opts.hasNote && !opts.hasNote(src)) ? '' : `<div class="lsn"><button class="listen" aria-pressed="false" data-src="${src}"><span class="ic">▶</span><span>${t('listen')}</span></button><span class="sv">${t('sv')}</span></div>`;
  function cardFor(i){ const m = marks[i]; if (!m) return `<p class="at-pick">${t('pick')}</p>${legend()}`;
    const nav = `<div class="at-nav"><button data-d="-1" aria-label="${t('prev')}">‹</button><span>${i + 1} / ${marks.length}</span><button data-d="1" aria-label="${t('next')}">›</button></div>`;
    const en = t('en') ? `<p class="note">${t('en')}</p>` : '';
    if (m.kind === 'place') return `<div class="at-kick">${esc(plab(m))}</div>` + m.items.map(lz).map(p => `<article><div class="at-no">${String(p.n).padStart(2, '0')}</div><h3>${esc(p.title)}</h3>
        <p class="at-cap">${t('fig')} ${esc(p.fig)}${lang === 'fr' ? '\u202f' : ''}: ${esc(p.caption)}</p>${listen(`${ND()}/plate-${p.n}.mp3`)}${en}<p>${esc(p.note)}</p>${p.beyond ? `<div class="sec beyond"><h4>${t('beyond')}</h4><p>${esc(p.beyond)}</p></div>` : ''}
        <p class="at-cr">${esc(p.credit)}</p><button class="at-wall" data-plate="${p.n}">${t('wall')} →</button></article>`).join('') + nav;
    const p = lz(m.p); return `<div class="at-kick">${esc(lang === 'fr' && m.placeFr ? m.placeFr : m.place)}</div><article><div class="at-no">◆</div><h3>${esc(p.name)}</h3><p class="at-cap">${esc(p.dates)} · ${esc(p.role)}</p>${listen(`${ND()}/portrait-${p.id}.mp3`)}${en}
      <p><b>${esc(p.lead)}</b></p><div class="sec"><h4>${t('recorded')}</h4><p>${esc(p.recorded)}</p></div>${p.uncertain ? `<div class="sec"><h4>${t('uncertain')}</h4><p>${esc(p.uncertain)}</p></div>` : ''}${p.beyond ? `<div class="sec beyond"><h4>${t('beyond')}</h4><p>${esc(p.beyond)}</p></div>` : ''}
      <button class="at-wall" data-person="${p.id}">${t('wallP')} →</button></article>` + nav; }
  const legend = () => `<div class="at-legend"><p><i class="r"></i>${t('routes')}</p><p><i class="v"></i>${t('rivers')}</p><p><span class="dot">1</span>${t('places')}</p><p><span class="dot p">◆</span>${t('people')}</p><p class="note">${esc(atlas.note[lang] || atlas.note.en)}</p></div>`;
  function select(i, centre = true){ sel = i; marksEl.querySelectorAll('.at-m').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); card.innerHTML = cardFor(i); card.scrollTop = 0; root.classList.toggle('has-card', i >= 0);
    card.querySelectorAll('.listen').forEach(b => b.onclick = () => opts.listen(b.dataset.src, b));
    card.querySelectorAll('[data-plate]').forEach(b => b.onclick = () => { close(); opts.toWall({ plate: +b.dataset.plate }); });
    card.querySelectorAll('[data-person]').forEach(b => b.onclick = () => { close(); opts.toWall({ person: b.dataset.person }); });
    card.querySelectorAll('[data-d]').forEach(b => b.onclick = () => select((sel + +b.dataset.d + marks.length) % marks.length));
    if (i >= 0 && centre && Z > 1.05) centreOn(marks[i].ll); opts.stopVoice?.(); }
  // ---- zoom & pan ----
  const apply = () => { const r = stage.getBoundingClientRect(), mw = mapEl.offsetWidth * Z, mh = mapEl.offsetHeight * Z;
    PX = Math.min(0, Math.max(r.width - mw, PX)); PY = Math.min(0, Math.max(r.height - mh, PY)); if (mw < r.width) PX = (r.width - mw) / 2; if (mh < r.height) PY = (r.height - mh) / 2;
    mapEl.style.transform = `translate(${PX}px,${PY}px) scale(${Z})`; root.style.setProperty('--z', Z); root.classList.toggle('zoomed', Z > 1.5); };
  function zoomAt(f, cx, cy){ const z1 = Math.min(4, Math.max(1, Z * f)); PX = cx - (cx - PX) * z1 / Z; PY = cy - (cy - PY) * z1 / Z; Z = z1; apply(); }
  function centreOn(ll){ const r = stage.getBoundingClientRect(); PX = r.width / 2 - X(ll[0]) / IW * mapEl.offsetWidth * Z; PY = r.height / 2 - Y(ll[1]) / IH * mapEl.offsetHeight * Z; apply(); }
  function fit(){ const r = stage.getBoundingClientRect(), k = Math.min(r.width / IW, r.height / IH); mapEl.style.width = IW * k + 'px'; mapEl.style.height = IH * k + 'px'; Z = 1; PX = (r.width - IW * k) / 2; PY = (r.height - IH * k) / 2; apply(); }
  stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0025)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const P = new Map(); let pan = null, pin = null;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('.at-m')) return; stage.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 2){ const [a, b] = [...P.values()]; pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; pan = null; } else pan = { x: e.clientX, y: e.clientY, px: PX, py: PY, m: 0 }; });
  stage.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if (pin && P.size === 2){ const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = stage.getBoundingClientRect(); zoomAt(d / pin.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pin.d = d; return; }
    if (pan){ pan.m = Math.max(pan.m, Math.hypot(e.clientX - pan.x, e.clientY - pan.y)); PX = pan.px + e.clientX - pan.x; PY = pan.py + e.clientY - pan.y; apply(); } });
  const up = e => { P.delete(e.pointerId); if (P.size < 2) pin = null; if (!P.size) pan = null; };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('dblclick', e => { const r = stage.getBoundingClientRect(); zoomAt(1.8, e.clientX - r.left, e.clientY - r.top); });
  root.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const r = stage.getBoundingClientRect(); if (+b.dataset.z === 0) fit(); else zoomAt(+b.dataset.z > 0 ? 1.5 : 1 / 1.5, r.width / 2, r.height / 2); });
  root.querySelector('.at-x').onclick = () => close();
  root.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.stopPropagation(); close(); } else if (e.key === 'ArrowRight' && sel >= 0){ e.stopPropagation(); select((sel + 1) % marks.length); } else if (e.key === 'ArrowLeft' && sel >= 0){ e.stopPropagation(); select((sel - 1 + marks.length) % marks.length); } });
  addEventListener('resize', () => { if (root.classList.contains('on')) fit(); });
  function texts(){ root.querySelector('#atT').textContent = atlas.title[lang] || atlas.title.en; root.querySelector('.at-sub').textContent = atlas.subtitle[lang] || atlas.subtitle.en;
    const zb = root.querySelectorAll('[data-z]'); zb[0].textContent = '+'; zb[0].setAttribute('aria-label', t('zoomIn')); zb[1].textContent = '−'; zb[1].setAttribute('aria-label', t('zoomOut')); zb[2].textContent = t('reset');
    root.querySelector('.at-x').setAttribute('aria-label', t('close')); root.querySelector('.at-foot').textContent = (lang === 'fr' && atlas.credit_fr) || atlas.credit; drawSvg(); drawMarks(); }
  let lastFocus = null;
  function open(focus){ lastFocus = document.activeElement; root.hidden = false; requestAnimationFrame(() => { root.classList.add('on'); fit(); }); texts();
    let i = -1; if (focus?.plate) i = marks.findIndex(m => m.kind === 'place' && m.items.some(p => p.n === focus.plate)); if (focus?.person) i = marks.findIndex(m => m.kind === 'person' && m.key === focus.person);
    select(i, false); setTimeout(() => (root.querySelector('.at-m.on') || root.querySelector('.at-x')).focus({ preventScroll: true }), 80); opts.onOpen?.(); }
  function close(){ if (root.hidden) return; root.classList.remove('on'); opts.stopVoice?.(); setTimeout(() => { root.hidden = true; }, 350); opts.onClose?.(); lastFocus?.focus?.({ preventScroll: true }); }
  return { open, close, isOpen: () => !root.hidden, setLang(l){ lang = l; if (!root.hidden){ texts(); select(sel, false); } } };
}
