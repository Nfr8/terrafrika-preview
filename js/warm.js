// F-025: the page change between Galleries III and IV (the founder's device test, 5 Dec: "Still a 4 s freeze from III to IV and
// 2 s freeze on the way back"). While the visitor walks to the other gallery, that page's files are asked for in the background:
// the page itself, its scripts (followed through their imports), its stylesheets and the data it reads at start. Each is asked
// again of the server (no-cache), so what the browser keeps is current. The next page then reads its data from the browser's
// cache without asking again (cacheFor), but only for files warmed in this tab in the last three minutes; anything else is
// asked of the server as before.
import { pic } from './gallery.js?v=202612132240';   // F-026: on a phone, the phone's copy of each picture
const KEY = 'tf-warm', FRESH = 180000;
const abs = u => new URL(u, location.href).href;
function remember(urls){ try { const o = JSON.parse(sessionStorage.getItem(KEY) || '{}'), now = Date.now();
  for (const u of urls) o[abs(u)] = now; for (const k in o) if (now - o[k] > FRESH) delete o[k]; sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
const get = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r; });
// warm('gate2.html', [json files]): resolves when everything asked for has arrived (or failed); never throws
export function warm(page, data = []){
  const seen = new Set(), done = [];
  const one = (u, follow) => { const a = abs(u); if (seen.has(a)) return; seen.add(a);
    done.push(get(a).then(r => follow ? r.text().then(t => follow(t, a)) : r.arrayBuffer()).then(() => remember([a])).catch(() => {})); };
  const js = (t, base) => { for (const m of t.matchAll(/(?:from\s*|import\s*\(\s*)'(\.{1,2}\/[^']+)'/g)) one(new URL(m[1], base).href, js); };
  one(page, t => { for (const m of t.matchAll(/<script[^>]+src="([^"]+)"/g)) one(m[1], js);
    for (const m of t.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"|<link[^>]+href="([^"]+)"[^>]+rel="stylesheet"/g)) one(m[1] || m[2]); });
  // a gallery's images.json names the pictures on its walls: those of this site are fetched too, so the walls are not bare on
  // arrival (never the links to where a picture comes from)
  const pics = (t, base) => { try { const seen2 = new Set(); JSON.stringify(JSON.parse(t), (k, v) => { if (typeof v === 'string' && /\.(webp|jpe?g|png)$/i.test(v) && !/^([a-z]+:)?\/\//i.test(v) && !seen2.has(v)){ seen2.add(v); one(new URL(pic(v), location.href).href); } return v; }); } catch (e) {} };
  for (const u of data) one(u, /images\.json$/.test(u) ? pics : null);
  // the page's own scripts are found only once it has arrived: wait for those too
  return (async () => { let n = 0; while (n < done.length){ const k = done.length; await Promise.all(done.slice(n, k)); n = k; } })();
}
// the fetch cache mode for a data file: 'force-cache' when it was warmed in this tab a moment ago, else 'no-cache' (as before)
export function cacheFor(u){ try { const t = JSON.parse(sessionStorage.getItem(KEY) || '{}')[abs(u)]; return t && Date.now() - t < FRESH ? 'force-cache' : 'no-cache'; } catch (e) { return 'no-cache'; } }
// the files each gallery's page reads at start (keep in step with js/gate2.js and js/main.js)
export const START_IV = ['config/museum.json', 'gates/gate-02-gha-iv/journeys.json', 'gates/gate-02-gha-iv/voice/voice.json', 'gates/gate-02-gha-iv/audio/cues.json',
  'gates/gate-02-gha-iv/notes/notes.json', 'gates/gate-02-gha-iv/stop-images.json', 'gates/gate-02-gha-iv/podcast.json',
  ...['plates', 'portraits', 'atlas', 'images'].map(f => `gates/gate-02-gha-iv/walls/${f}.json`), 'assets/gates/gate-01/atlas.jpg'];
export const startIII = X => ['config/museum.json', 'data/figures.json', 'data/africa-outline.json',
  ...['plates', 'portraits', 'podcast', 'atlas', 'images'].map(f => `${X.dir}/${f}.json`), ...(X.cues ? [X.cues] : [])];
