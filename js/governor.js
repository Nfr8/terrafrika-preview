// F-009: one rule, on both gallery pages, for how sharp the picture is drawn. When a device cannot keep up, the page draws
// with fewer pixels (the pixel ratio comes down by .15, never below .75); when it keeps up again, the sharpness climbs back
// by .1 at a time, up to the page's top (DPR_TOP, js/gallery.js).
//
// What is measured: only the time between two frames that were both drawn, so the pages' habit of drawing only when
// something changes (Gallery IV) or of resting when the view is still (Gallery III) does not count as slowness.
// What it is compared with: the screen's own pace, learnt from the frames that were not drawn. A screen held at 30 frames a
// second (an iPhone in Low Power Mode) is then not mistaken for a struggling device, and a 120 Hz screen is not asked
// for more than 60 frames a second.
// A ratio that proved too slow is not tried again for 30 s (then 1, 2, 4 min… up to 5 min if it fails again), so the picture does not
// pulse between two sharpnesses. If drawing
// fewer pixels does not make the frames faster, the slowness lies elsewhere (the processor, not the graphics): the sharpness is
// given back and left alone for 30 s, then longer each time (up to 5 min).
// A small readout in a corner can show the measures, so they can be read off any device for F-009 (how to open it: below).
export function governor({ top, min = Math.min(top, .75), start = top, apply, hz60 = 1000 / 60 }){
  const G = { dpr: start, top, min, frameMs: 0, screenMs: hz60, lowered: 0, raised: 0, restored: 0, log: [] };
  let prev = 0, prevDrew = false, t0 = 0, good = 0, ceil = Infinity, ceilT = -1e9, seqAvg = 0, seqFrom = 0, holdT = -1e9, holdMs = 30000, raisedTo = 0, waitMs = 0;
  const idle = [], win = [], born = performance.now();
  // The readout can be opened three ways, because the preview host does not pass ?fps on to the page (founder, 6 Dec): ?fps in the
  // address; Option + Shift + F on a keyboard (Alt + Shift + F on Windows); or five taps within 4 s in the bottom-left corner on a phone
  // or iPad. Either gesture closes it again, and the choice is remembered on that device.
  let badge = null;
  const remember = on => { try { on ? localStorage.setItem('tf-fps', '1') : localStorage.removeItem('tf-fps'); } catch (e) {} };
  const badgeOn = on => { if (on && !badge){ badge = Object.assign(document.createElement('output'), { id: 'fpsBadge' });
      badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;font:12px/1.3 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.6);padding:4px 7px;border-radius:4px;pointer-events:none;white-space:pre'; document.body.append(badge); show(); }
    else if (!on && badge){ badge.remove(); badge = null; } remember(on); };
  const show = () => { if (badge) badge.textContent = `${G.frameMs ? Math.round(1000 / G.frameMs) + ' fps · ' + G.frameMs + ' ms' : 'move or walk to measure'}\nsharpness ${G.dpr} (top ${G.top}) · screen ${Math.round(1000 / G.screenMs)} Hz\nlowered ${G.lowered} · raised ${G.raised} · given back ${G.restored}`; };
  if (typeof document !== 'undefined'){
    let stored = false; try { stored = localStorage.getItem('tf-fps') === '1'; } catch (e) {}
    if (new URLSearchParams(location.search).has('fps') || stored) badgeOn(true);
    addEventListener('keydown', e => { if (e.code === 'KeyF' && e.altKey && e.shiftKey && !e.metaKey && !e.ctrlKey){ e.preventDefault(); badgeOn(!badge); } }, true);
    let taps = []; addEventListener('pointerdown', e => { if (e.clientX > 64 || e.clientY < innerHeight - 64){ taps = []; return; }
      const t = performance.now(); taps = taps.filter(x => t - x < 4000); taps.push(t); if (taps.length >= 5){ taps = []; badgeOn(!badge); } }, true); }
  const set = (d, now, why) => { G.dpr = d; G.log.push({ t: Math.round(now), dpr: d, frameMs: G.frameMs, screenMs: +G.screenMs.toFixed(1), why }); if (G.log.length > 40) G.log.shift(); apply(d); show(); };
  G.frame = (now, drew) => {
    const ft = prev ? now - prev : 0, both = drew && prevDrew, rest = !drew && !prevDrew; prev = now; prevDrew = drew;
    if (ft <= 0 || ft > 1000) return;                                        // a hidden tab, a pause, a page change
    if (rest){ idle.push(ft); if (idle.length > 61) idle.shift();              // the screen's pace, from frames with no drawing
      if (idle.length >= 15){ const s = idle.slice().sort((a, b) => a - b); G.screenMs = s[s.length >> 1]; } return; }
    if (!both) return;
    if (now - born < 2500) return;                                           // the first frames compile and upload: no verdict on them
    if (!t0) t0 = now; win.push(ft); const n = win.length;
    if (!((now - t0 >= 1000 && n >= 20) || (now - t0 >= 2000 && n >= 5))) return;   // a verdict a second from 20 drawn frames; on a very slow device, every 2 s from 5
    win.sort((a, b) => a - b); const keep = win.slice(0, n - Math.max(1, Math.round(n * .1)));   // the slowest tenth left out: one late picture is not a slow device
    const avg = keep.reduce((a, b) => a + b, 0) / keep.length, target = Math.max(G.screenMs, hz60); t0 = now; win.length = 0; G.frameMs = +avg.toFixed(1); show();
    if (avg > target * 1.15){ good = 0;
      // fewer pixels did not help: the slowness is elsewhere, so give the sharpness back and wait. Judged only once the pixels have been
      // halved (or the floor reached): frames keep to the screen's beat, so smaller steps can save work without saving a whole beat,
      // while halving the pixels of a frame that takes more than one beat always saves at least one (Codex council, #161)
      if (seqAvg && (G.dpr <= seqFrom / Math.SQRT2 + 1e-6 || G.dpr <= G.min) && avg > seqAvg * .95){ holdT = now; waitMs = waitMs ? Math.min(waitMs * 2, 300000) : 30000; const back = seqFrom; seqAvg = 0; if (back > G.dpr){ G.restored++; set(back, now, 'no gain'); } return; }
      if (G.dpr > G.min && now - holdT > waitMs){ if (!seqAvg){ seqAvg = avg; seqFrom = G.dpr; } if (G.dpr === raisedTo) holdMs = Math.min(holdMs * 2, 300000); raisedTo = 0; ceil = G.dpr; ceilT = now; G.lowered++; set(Math.max(G.min, +(G.dpr - .15).toFixed(2)), now, 'slow'); } }
    else if (avg < target * 1.05 && G.dpr < G.top && ++good >= 3){ good = 0;
      const d = Math.min(G.top, +(G.dpr + .1).toFixed(2));
      if (d >= ceil - 1e-6 && now - ceilT < holdMs) return;                  // that sharpness was too slow a moment ago (the wait doubles each time it proves too slow again, up to 5 min)
      G.raised++; raisedTo = d; set(d, now, 'kept up'); }
    else if (avg >= target * 1.05) good = 0;
    if (avg <= target * 1.15) seqAvg = 0;
  };
  show(); return G;
}
