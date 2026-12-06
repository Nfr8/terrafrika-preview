// Spoken clips joined into one file per journey and per run of wall notes (tools/join_audio.py; founder, 30 Nov 2026).
// Every card still names its clip by the clip's own path; cues.json says where that clip lies in a joined file. playClip()
// loads the joined file (once: the next clip of the same file starts at once), jumps to the clip's start and stops at its end,
// then sends the player an 'ended' event, as a single clip would. Start and end lie in silence, so seeking and stopping
// a few hundredths of a second early or late is never heard. A clip with no cue plays from its own file, as before.
const CUES = {};
export async function loadCues(url, cache = 'no-cache'){   // cache: 'force-cache' when the previous page has just fetched it (js/warm.js)
  try { const r = await fetch(url, { cache }); if (r.ok) Object.assign(CUES, (await r.json()).cues); } catch (e) {} }
export const hasCue = src => !!CUES[src];

const ST = new WeakMap();
function state(a){ let s = ST.get(a); if (s) return s;
  s = { end: Infinity, id: 0, go: null }; ST.set(a, s);
  const check = () => { if (s.end < Infinity && !a.paused && a.currentTime >= s.end){ s.end = Infinity; a.pause(); a.dispatchEvent(new Event('ended')); } };
  a.addEventListener('timeupdate', check);
  a.addEventListener('playing', () => { clearInterval(s.id); s.id = setInterval(check, 50); });   // timeupdate alone comes only every quarter second
  a.addEventListener('pause', () => clearInterval(s.id));
  return s; }

// play one clip on the player a; returns the play() promise (rejects as play() would)
export function playClip(a, src){ const s = state(a), c = CUES[src];
  if (s.go){ a.removeEventListener('loadedmetadata', s.go); s.go = null; }
  if (!c){ s.end = Infinity; a.src = src; a.currentTime = 0; return a.play(); }
  const [file, t0, t1] = c; s.end = t1;
  if (a.getAttribute('src') !== file) a.src = file;
  if (a.readyState >= 1) a.currentTime = t0;
  else { s.go = () => { s.go = null; a.currentTime = t0; }; a.addEventListener('loadedmetadata', s.go, { once: true }); }
  return a.play(); }
