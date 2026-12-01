// F-032 phase 5 (finding 13): one podcast player for every gallery, in the brand's voice, instead of the browser's own controls.
// Play and pause in ink, 15 seconds back and forward, the place in the episode on a bar in the room's colour (--room on #pod),
// time in Outfit. The <audio> element stays the one source of truth: the page's own handlers (chapters, keeping the place, fading
// out when the visitor leaves) keep working unchanged. ensure() gives the element its file the first time it is needed.
const T = {
  en: { play: 'Play the podcast', pause: 'Pause the podcast', back: 'Back 15 seconds', fwd: 'Forward 15 seconds', pos: 'Place in the podcast', of: 'of' },
  fr: { play: 'Écouter le podcast', pause: 'Mettre le podcast en pause', back: 'Reculer de 15 secondes', fwd: 'Avancer de 15 secondes', pos: 'Position dans le podcast', of: 'sur' } };
const mmss = t => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const skip = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M9 5.2A7.5 7.5 0 1 1 4.6 12' : 'M15 5.2A7.5 7.5 0 1 0 19.4 12'}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="${d < 0 ? 'M9.6 2.2 9 5.2l3 .9' : 'M14.4 2.2l.6 3-3 .9'}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="15.4" text-anchor="middle" font-size="6.6" font-family="Outfit, sans-serif" font-weight="500" fill="currentColor">15</text></svg>`;

export function mountPlayer(a, { lang = 'en', duration = () => 0, ensure = () => {} } = {}){
  a.removeAttribute('controls'); a.hidden = true;
  const el = document.createElement('div'); el.className = 'tfp';
  el.innerHTML = `<button type="button" class="pp" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8.5 5.6v12.8L19 12z"/><path class="i-pause" d="M7 5.5h3.4v13H7zm6.6 0H17v13h-3.4z"/></svg></button>
    <button type="button" class="sk" data-d="-15">${skip(-1)}</button>
    <div class="bar"><input type="range" min="0" max="1000" step="1" value="0"><div class="tm"><span class="cur">0:00</span><span class="dur"></span></div></div>
    <button type="button" class="sk" data-d="15">${skip(1)}</button>`;
  a.after(el);
  const pp = el.querySelector('.pp'), rg = el.querySelector('input'), cur = el.querySelector('.cur'), dur = el.querySelector('.dur');
  let L = T[lang] || T.en, dragging = false;
  const D = () => (isFinite(a.duration) && a.duration > 0 ? a.duration : duration()) || 0;
  const at = t => { ensure(); const go = () => { a.currentTime = Math.max(0, Math.min(D() - .5, t)); }; if (a.readyState >= 1) go(); else { a.addEventListener('loadedmetadata', go, { once: true }); a.load(); } };
  function ui(){ const d = D(), t = a.currentTime || 0, on = !a.paused;
    pp.setAttribute('aria-pressed', String(on)); pp.setAttribute('aria-label', on ? L.pause : L.play);
    el.querySelectorAll('.sk').forEach(b => b.setAttribute('aria-label', +b.dataset.d < 0 ? L.back : L.fwd));
    if (!dragging) rg.value = d ? Math.round(t / d * 1000) : 0;
    rg.style.setProperty('--p', (rg.value / 10) + '%');
    rg.setAttribute('aria-label', L.pos); rg.setAttribute('aria-valuetext', `${mmss(dragging ? rg.value / 1000 * d : t)} ${L.of} ${mmss(d)}`);
    cur.textContent = mmss(dragging ? rg.value / 1000 * d : t); dur.textContent = d ? mmss(d) : ''; }
  pp.onclick = () => { if (a.paused){ ensure(); a.play().catch(() => {}); } else a.pause(); };
  el.querySelectorAll('.sk').forEach(b => b.onclick = () => at((a.currentTime || 0) + +b.dataset.d));
  rg.addEventListener('input', () => { dragging = true; ui(); });
  rg.addEventListener('change', () => { dragging = false; at(rg.value / 1000 * D()); ui(); });
  ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'seeked'].forEach(e => a.addEventListener(e, ui));
  ui();
  return { el, setLang(l){ L = T[l] || T.en; ui(); } }; }
